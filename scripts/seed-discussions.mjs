import fs from 'node:fs';
import path from 'node:path';

/**
 * Idempotent org discussion seeder.
 *
 * Seeded threads are community data once created: there must only
 * ever be one thread per seeded title, and its comments must never
 * be lost. Therefore this seeder NEVER deletes discussions (the
 * separate reset-discussions workflow owns the destructive reset).
 * GitHub categories themselves cannot be created via any public API;
 * the org categories are exactly Announcements, General, Ideas,
 * Polls, Q&A, Show and tell, and seed entries must use those names.
 * For each seed entry it finds the existing thread by exact title
 * in the seed category:
 *   - found    -> updates the body in place only when it changed
 *                 (comments are preserved), pins when requested
 *   - not found -> creates exactly one thread
 *   - same title in a DIFFERENT category -> hard failure (no duplicate
 *                 is created; a human resolves the conflict)
 * Duplicate titles inside seed.json itself are rejected up front, and
 * the workflow concurrency group prevents parallel runs racing creates.
 */
const TOKEN = process.env.GH_TOKEN || process.env.PAT_TOKEN || process.env.GITHUB_TOKEN;
const SEED_FILE = path.resolve(process.cwd(), 'discussions/seed.json');
const UPDATE_EXISTING = String(process.env.UPDATE_EXISTING || 'true').toLowerCase() !== 'false';
const DRY_RUN = String(process.env.DRY_RUN || 'false').toLowerCase() === 'true';

if (!TOKEN) {
  console.error('ERROR: Missing GH_TOKEN / PAT_TOKEN / GITHUB_TOKEN environment variable.');
  process.exit(1);
}

async function graphql(query, variables = {}) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'HELIX-Origin-Discussion-Seeder/1.0',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL HTTP ${res.status}: ${await res.text()}`);
  }
  const payload = await res.json();
  if (payload.errors?.length) {
    throw new Error(`GraphQL error: ${payload.errors.map((e) => e.message).join('; ')}`);
  }
  return payload.data;
}

async function fetchRepoAndDiscussions(owner, name) {
  const query = `
    query($owner: String!, $name: String!, $cursor: String) {
      repository(owner: $owner, name: $name) {
        id
        hasDiscussionsEnabled
        discussionCategories(first: 50) {
          nodes { id name slug }
        }
        discussions(first: 100, after: $cursor) {
          pageInfo { hasNextPage endCursor }
          nodes {
            id
            number
            title
            url
            body
            category { id name slug }
            comments { totalCount }
          }
        }
      }
    }
  `;

  let cursor = null;
  let repoId = null;
  let categories = [];
  const discussions = [];

  while (true) {
    const data = await graphql(query, { owner, name, cursor });
    const repo = data.repository;
    if (!repo) throw new Error(`Repository ${owner}/${name} not found.`);
    if (!repo.hasDiscussionsEnabled) {
      throw new Error(`Discussions are not enabled on ${owner}/${name}.`);
    }
    repoId = repo.id;
    categories = repo.discussionCategories.nodes;
    discussions.push(...repo.discussions.nodes);

    if (!repo.discussions.pageInfo.hasNextPage) break;
    cursor = repo.discussions.pageInfo.endCursor;
  }

  return { repoId, categories, discussions };
}

async function createDiscussion(repositoryId, categoryId, title, body) {
  const mutation = `
    mutation($repositoryId: ID!, $categoryId: ID!, $title: String!, $body: String!) {
      createDiscussion(input: {
        repositoryId: $repositoryId,
        categoryId: $categoryId,
        title: $title,
        body: $body
      }) {
        discussion { id number title url }
      }
    }
  `;
  const data = await graphql(mutation, { repositoryId, categoryId, title, body });
  return data.createDiscussion.discussion;
}

async function updateDiscussion(discussionId, title, body) {
  const mutation = `
    mutation($discussionId: ID!, $title: String!, $body: String!) {
      updateDiscussion(input: {
        discussionId: $discussionId,
        title: $title,
        body: $body
      }) {
        discussion { id number title url }
      }
    }
  `;
  const data = await graphql(mutation, { discussionId, title, body });
  return data.updateDiscussion.discussion;
}

async function pinDiscussion(discussionId) {
  // Best-effort only: GitHub's public GraphQL schema has NO pin
  // mutation for discussions (pinnedDiscussions is query-only), so
  // pinned seed entries warn until pinned in the web UI by a
  // maintainer (discussion "..." menu -> Pin discussion).
  const mutation = `
    mutation($discussionId: ID!) {
      pinDiscussion(input: { discussionId: $discussionId }) {
        discussion { id number }
      }
    }
  `;
  try {
    await graphql(mutation, { discussionId });
    return true;
  } catch (err) {
    console.warn(`  [warn] Could not pin discussion (${err.message})`);
    return false;
  }
}

function appendSummary(lines) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;
  fs.appendFileSync(summaryPath, `${lines.join('\n')}\n`, 'utf8');
}

const normalizeBody = (s) => String(s || '').replace(/\r\n/g, '\n').trim();
const titleKey = (t) => String(t || '').trim().toLowerCase();

async function main() {
  const seed = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
  const [owner, name] = String(seed.repository || 'HELIX-Origin-Dev/.github').split('/');
  const entries = Array.isArray(seed.discussions) ? seed.discussions : [];

  // Hard guarantee: seed.json itself can never request duplicates
  // within a category. Identical titles in DIFFERENT categories
  // are legitimate (e.g. every explainer thread is titled
  // "Instructions") and are matched per-category below.
  const seenTitles = new Set();
  for (const item of entries) {
    const key = `${titleKey(item.category || 'General')}::${titleKey(item.title)}`;
    if (seenTitles.has(key)) {
      throw new Error(
        `Duplicate entry in seed.json for category "${item.category}" title "${item.title}" — refusing to seed.`
      );
    }
    seenTitles.add(key);
  }

  console.log(`Target repository : ${owner}/${name}`);
  console.log(`Seed entries      : ${entries.length}`);
  console.log(`Update existing   : ${UPDATE_EXISTING}`);
  console.log(`Dry run           : ${DRY_RUN}`);
  console.log('Mode              : idempotent find-or-update (never deletes)');

  const { repoId, categories, discussions } = await fetchRepoAndDiscussions(owner, name);
  console.log(`Categories found  : ${categories.map((c) => c.name).join(', ')}`);
  const categoryByName = new Map();
  for (const cat of categories) {
    categoryByName.set(cat.name.toLowerCase(), cat);
    categoryByName.set(cat.slug.toLowerCase(), cat);
  }

  const summary = [
    `## Org Discussions Seed (${owner}/${name})`,
    `- **Dry run**: \`${DRY_RUN}\``,
    '- **Mode**: idempotent find-or-update — discussions are never deleted, comments are preserved',
    '',
    '### Seeded Discussions',
  ];

  const remaining = [...discussions];
  let failures = 0;

  for (const item of entries) {
    const catKey = String(item.category || 'General').toLowerCase();
    const cat = categoryByName.get(catKey);
    if (!cat) {
      throw new Error(
        `Category "${item.category}" not found in ${owner}/${name}. Available: ${categories.map((c) => c.name).join(', ')}`
      );
    }

    const sameTitle = remaining.filter((d) => titleKey(d.title) === titleKey(item.title));
    const existing = sameTitle.find(
      (d) => String(d.category?.name || '').toLowerCase() === String(cat.name).toLowerCase()
    );

    if (sameTitle.length && !existing) {
      failures += 1;
      const clash = sameTitle[0];
      const msg = `Title conflict: "${item.title}" already exists in category "${clash.category?.name}" (#${clash.number}), not "${cat.name}". Refusing to create a duplicate — resolve manually.`;
      console.error(`  ERROR: ${msg}`);
      summary.push(`- ERROR (title conflict, nothing created): ${msg}`);
      continue;
    }

    if (existing) {
      const commentCount = existing.comments?.totalCount ?? 0;
      const unchanged = normalizeBody(existing.body) === normalizeBody(item.body);
      if (UPDATE_EXISTING && !unchanged) {
        if (DRY_RUN) {
          console.log(`  [dry-run] Would update body of #${existing.number}: ${item.title} (${commentCount} comments preserved)`);
          summary.push(`- [dry-run] Would update body of [#${existing.number} — ${item.title}](${existing.url}) (${commentCount} comments preserved)`);
        } else {
          const updated = await updateDiscussion(existing.id, item.title, item.body);
          console.log(`  Updated #${updated.number}: ${updated.title} (${updated.url}) — ${commentCount} comments preserved`);
          summary.push(`- Updated [#${updated.number} — ${updated.title}](${updated.url}) (${commentCount} comments preserved)`);
        }
      } else {
        console.log(`  Unchanged #${existing.number}: ${item.title} (${commentCount} comments preserved)`);
        summary.push(`- Unchanged [#${existing.number} — ${item.title}](${existing.url}) (${commentCount} comments preserved)`);
      }
      if (item.pinned && !DRY_RUN) {
        await pinDiscussion(existing.id);
      }
      continue;
    }

    if (DRY_RUN) {
      console.log(`  [dry-run] Would create [${cat.name}] "${item.title}" (no existing thread with this title)`);
      summary.push(`- [dry-run] Would create **${item.title}** in \`${cat.name}\``);
    } else {
      const created = await createDiscussion(repoId, cat.id, item.title, item.body);
      remaining.push({ ...created, category: cat, body: item.body, comments: { totalCount: 0 } });
      console.log(`  Created #${created.number}: ${created.title} (${created.url})`);
      let pinnedNote = '';
      if (item.pinned) {
        const pinned = await pinDiscussion(created.id);
        if (pinned) pinnedNote = ' *(pinned)*';
      }
      summary.push(`- Created [#${created.number} — ${created.title}](${created.url}) in \`${cat.name}\`${pinnedNote}`);
    }
  }

  appendSummary(summary);
  if (failures > 0) {
    console.error(`\nDone with ${failures} conflict(s) — see summary. No duplicates were created.`);
    process.exit(1);
  }
  console.log('\nDone.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
