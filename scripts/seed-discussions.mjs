import fs from 'node:fs';
import path from 'node:path';

const TOKEN = process.env.GH_TOKEN || process.env.PAT_TOKEN || process.env.GITHUB_TOKEN;
const SEED_FILE = path.resolve(process.cwd(), 'discussions/seed.json');
const DELETE_EXISTING = String(process.env.DELETE_EXISTING || 'false').toLowerCase() === 'true';
const CONFIRM_DELETE = String(process.env.CONFIRM_DELETE || '').trim();
const UPDATE_EXISTING = String(process.env.UPDATE_EXISTING || 'true').toLowerCase() !== 'false';
const DRY_RUN = String(process.env.DRY_RUN || 'false').toLowerCase() === 'true';

if (!TOKEN) {
  console.error('ERROR: Missing GH_TOKEN / PAT_TOKEN / GITHUB_TOKEN environment variable.');
  process.exit(1);
}

if (DELETE_EXISTING && CONFIRM_DELETE !== 'DELETE' && !DRY_RUN) {
  console.error('ERROR: delete_existing_discussions=true requires confirm_delete to be exactly "DELETE".');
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

async function deleteDiscussion(id) {
  const mutation = `
    mutation($id: ID!) {
      deleteDiscussion(input: { id: $id }) {
        discussion { number title }
      }
    }
  `;
  return graphql(mutation, { id });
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
  // Best-effort pin (GitHub GraphQL pinDiscussion requires admin/maintainer permission)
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

async function main() {
  const seed = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
  const [owner, name] = String(seed.repository || 'HELIX-Origin-Dev/.github').split('/');
  const entries = Array.isArray(seed.discussions) ? seed.discussions : [];

  console.log(`Target repository : ${owner}/${name}`);
  console.log(`Seed entries      : ${entries.length}`);
  console.log(`Delete existing   : ${DELETE_EXISTING}`);
  console.log(`Update existing   : ${UPDATE_EXISTING}`);
  console.log(`Dry run           : ${DRY_RUN}`);

  const { repoId, categories, discussions } = await fetchRepoAndDiscussions(owner, name);
  const categoryByName = new Map();
  for (const cat of categories) {
    categoryByName.set(cat.name.toLowerCase(), cat);
    categoryByName.set(cat.slug.toLowerCase(), cat);
  }

  const summary = [
    `## Org Discussions Reseed (${owner}/${name})`,
    `- **Dry run**: \`${DRY_RUN}\``,
    `- **Delete existing**: \`${DELETE_EXISTING}\``,
    '',
  ];

  let remainingDiscussions = [...discussions];

  // Step 1: Optional delete-all wipe of stale discussions
  if (DELETE_EXISTING) {
    console.log(`\nDeleting ${discussions.length} existing discussion(s)...`);
    summary.push(`### Deleted Existing Discussions (${discussions.length})`);
    for (const d of discussions) {
      if (DRY_RUN) {
        console.log(`  [dry-run] Would delete #${d.number}: ${d.title}`);
        summary.push(`- [dry-run] Would delete #${d.number}: ${d.title}`);
      } else {
        await deleteDiscussion(d.id);
        console.log(`  Deleted #${d.number}: ${d.title}`);
        summary.push(`- Deleted #${d.number}: ${d.title}`);
      }
    }
    remainingDiscussions = DRY_RUN ? remainingDiscussions : [];
    summary.push('');
  }

  // Step 2: Seed or update threads from discussions/seed.json
  console.log('\nSeeding discussions from discussions/seed.json...');
  summary.push('### Seeded Discussions');

  for (const item of entries) {
    const catKey = String(item.category || 'General').toLowerCase();
    const cat = categoryByName.get(catKey);
    if (!cat) {
      throw new Error(
        `Category "${item.category}" not found in ${owner}/${name}. Available: ${categories.map((c) => c.name).join(', ')}`
      );
    }

    const existing = remainingDiscussions.find(
      (d) => d.title.trim().toLowerCase() === String(item.title).trim().toLowerCase()
    );

    if (existing && !DELETE_EXISTING) {
      if (UPDATE_EXISTING) {
        if (DRY_RUN) {
          console.log(`  [dry-run] Would update #${existing.number}: ${item.title}`);
          summary.push(`- [dry-run] Would update #${existing.number}: ${item.title}`);
        } else {
          const updated = await updateDiscussion(existing.id, item.title, item.body);
          console.log(`  Updated #${updated.number}: ${updated.title} (${updated.url})`);
          summary.push(`- Updated [#${updated.number} — ${updated.title}](${updated.url})`);
        }
      } else {
        console.log(`  Skipped existing #${existing.number}: ${item.title}`);
        summary.push(`- Skipped existing #${existing.number}: ${item.title}`);
      }
      continue;
    }

    if (DRY_RUN) {
      console.log(`  [dry-run] Would create [${cat.name}] "${item.title}"`);
      summary.push(`- [dry-run] Would create **${item.title}** in \`${cat.name}\``);
    } else {
      const created = await createDiscussion(repoId, cat.id, item.title, item.body);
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
  console.log('\nDone.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
