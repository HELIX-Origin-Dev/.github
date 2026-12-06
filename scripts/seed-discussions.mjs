#!/usr/bin/env node
/**
 * HELIX Origin — Idempotent GitHub Discussions Seeder (Upsert & Deduplicate)
 * Zero-dependency Node.js 20+ script used by .github/workflows/seed-discussions.yml
 * to create missing starter discussions, update existing seeded discussions in-place
 * (matched by embedded seed ID marker or current/legacy titles), and deduplicate
 * duplicate threads deterministically while preserving the most active/oldest thread.
 */

import { appendFile, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SEED_PATH = resolve(__dirname, '..', 'discussions', 'seed.json');

const REPOSITORY = process.env.GITHUB_REPOSITORY || 'HELIX-Origin-Dev/.github';
const [OWNER, NAME] = REPOSITORY.split('/');
const TOKEN = process.env.GITHUB_TOKEN || '';
const DRY_RUN = String(process.env.DRY_RUN || 'false').toLowerCase() === 'true';
const DEDUPLICATE = String(process.env.DEDUPLICATE ?? 'true').toLowerCase() !== 'false';
const STEP_SUMMARY = process.env.GITHUB_STEP_SUMMARY || '';

const SEED_MARKER_RE = /<!--\s*helix-seed-id:\s*([a-z0-9-]+)\s*-->/i;

if (!TOKEN) {
  console.error('Missing GITHUB_TOKEN environment variable.');
  process.exit(1);
}

function normalizeText(value) {
  return String(value || '').replace(/\r\n/g, '\n').trim();
}

function normalizeTitle(value) {
  return normalizeText(value).toLowerCase();
}

function extractSeedId(body) {
  const match = String(body || '').match(SEED_MARKER_RE);
  return match ? match[1].toLowerCase() : null;
}

function buildSeededBody(body, seedId) {
  const cleaned = normalizeText(body).replace(SEED_MARKER_RE, '').trim();
  return `${cleaned}\n\n<!-- helix-seed-id: ${seedId} -->`;
}

function compareKeeperPriority(a, b) {
  const commentsDiff = (b.comments?.totalCount || 0) - (a.comments?.totalCount || 0);
  if (commentsDiff !== 0) return commentsDiff;
  return (a.number || 0) - (b.number || 0);
}

async function graphql(query, variables = {}) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'helix-origin-discussions-seeder',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`GraphQL HTTP ${res.status}: ${await res.text()}`);
  }

  const json = await res.json();
  if (Array.isArray(json.errors) && json.errors.length > 0) {
    throw new Error(`GraphQL error: ${json.errors.map((e) => e.message).join('; ')}`);
  }
  return json.data;
}

async function fetchRepoAndExistingDiscussions() {
  const query = `
    query($owner: String!, $name: String!, $cursor: String) {
      repository(owner: $owner, name: $name) {
        id
        hasDiscussionsEnabled
        discussionCategories(first: 25) {
          nodes { id name slug }
        }
        discussions(first: 100, after: $cursor) {
          pageInfo { hasNextPage endCursor }
          nodes {
            id
            number
            title
            body
            url
            createdAt
            category { id name slug }
            comments { totalCount }
          }
        }
      }
    }
  `;

  let cursor = null;
  let repoId = null;
  let hasDiscussionsEnabled = false;
  let categories = [];
  const existing = [];

  do {
    const data = await graphql(query, { owner: OWNER, name: NAME, cursor });
    const repo = data.repository;
    if (!repo) throw new Error(`Repository ${REPOSITORY} not found.`);
    repoId = repo.id;
    hasDiscussionsEnabled = repo.hasDiscussionsEnabled;
    if (categories.length === 0) {
      categories = repo.discussionCategories?.nodes || [];
    }
    for (const node of repo.discussions?.nodes || []) {
      existing.push(node);
    }
    const pageInfo = repo.discussions?.pageInfo;
    cursor = pageInfo?.hasNextPage ? pageInfo.endCursor : null;
  } while (cursor);

  return { repoId, hasDiscussionsEnabled, categories, existing };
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

async function updateDiscussion(discussionId, categoryId, title, body) {
  const mutation = `
    mutation($discussionId: ID!, $categoryId: ID!, $title: String!, $body: String!) {
      updateDiscussion(input: {
        discussionId: $discussionId,
        categoryId: $categoryId,
        title: $title,
        body: $body
      }) {
        discussion { id number title url }
      }
    }
  `;
  const data = await graphql(mutation, { discussionId, categoryId, title, body });
  return data.updateDiscussion.discussion;
}

async function deleteDiscussion(id) {
  const mutation = `
    mutation($id: ID!) {
      deleteDiscussion(input: { id: $id }) {
        discussion { number title }
      }
    }
  `;
  const data = await graphql(mutation, { id });
  return data.deleteDiscussion.discussion;
}

async function main() {
  const rawSeed = await readFile(SEED_PATH, 'utf8');
  const entries = JSON.parse(rawSeed);
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error(`No discussion entries found in ${SEED_PATH}.`);
  }

  console.log(`Inspecting discussions in ${REPOSITORY} (dry_run=${DRY_RUN}, deduplicate=${DEDUPLICATE})...`);
  const { repoId, hasDiscussionsEnabled, categories, existing } = await fetchRepoAndExistingDiscussions();

  if (!hasDiscussionsEnabled) {
    throw new Error(`Discussions are not enabled on ${REPOSITORY}. Enable Discussions in repository settings first.`);
  }

  const categoryBySlug = new Map(categories.map((c) => [c.slug.toLowerCase(), c]));
  const claimedIds = new Set();
  const deletedIds = new Set();

  const summaryLines = [
    '## HELIX Origin Discussions Seed Report',
    '',
    `- **Repository**: \`${REPOSITORY}\``,
    `- **Mode**: \`${DRY_RUN ? 'dry-run' : 'apply'}\``,
    `- **Deduplicate**: \`${DEDUPLICATE}\``,
    '',
    '| Seed ID | Category | Title | Action | Link |',
    '|---|---|---|---|---|',
  ];

  let createdCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;
  let deduplicatedCount = 0;

  for (const item of entries) {
    const seedId = String(item.id || '').trim().toLowerCase();
    const slug = String(item.categorySlug || '').trim().toLowerCase();
    const title = normalizeText(item.title);
    const rawBody = normalizeText(item.body);
    const legacyTitles = Array.isArray(item.legacyTitles)
      ? item.legacyTitles.map((t) => normalizeTitle(t)).filter(Boolean)
      : [];

    if (!seedId || !/^[a-z0-9-]+$/.test(seedId) || !slug || !title || !rawBody) {
      throw new Error(`Invalid seed entry (requires kebab-case id, categorySlug, title, body): ${JSON.stringify(item)}`);
    }

    const cat = categoryBySlug.get(slug);
    if (!cat) {
      const available = categories.map((c) => c.slug).join(', ');
      throw new Error(`Unknown discussion category slug "${slug}". Available: ${available}`);
    }

    const desiredBody = buildSeededBody(rawBody, seedId);
    const matchTitleSet = new Set([normalizeTitle(title), ...legacyTitles]);

    const matches = existing.filter((d) => {
      if (deletedIds.has(d.id) || claimedIds.has(d.id)) return false;
      const embeddedId = extractSeedId(d.body);
      if (embeddedId) return embeddedId === seedId;
      return matchTitleSet.has(normalizeTitle(d.title));
    });

    if (matches.length === 0) {
      if (DRY_RUN) {
        console.log(`[DRY-RUN] Would create [${seedId}] [${cat.name}] "${title}"`);
        summaryLines.push(`| \`${seedId}\` | ${cat.name} | ${title} | Would create | — |`);
        createdCount += 1;
        continue;
      }

      const created = await createDiscussion(repoId, cat.id, title, desiredBody);
      console.log(`[CREATED] #${created.number} [${seedId}] [${cat.name}] "${created.title}" -> ${created.url}`);
      summaryLines.push(`| \`${seedId}\` | ${cat.name} | ${created.title} | Created | [#${created.number}](${created.url}) |`);
      claimedIds.add(created.id);
      createdCount += 1;
      continue;
    }

    matches.sort(compareKeeperPriority);
    const [keeper, ...duplicates] = matches;
    claimedIds.add(keeper.id);

    const needsTitleUpdate = normalizeText(keeper.title) !== title;
    const needsBodyUpdate = normalizeText(keeper.body) !== desiredBody;
    const needsCategoryUpdate = keeper.category?.id !== cat.id;

    if (needsTitleUpdate || needsBodyUpdate || needsCategoryUpdate) {
      const reasons = [
        needsTitleUpdate ? 'title' : null,
        needsBodyUpdate ? 'body' : null,
        needsCategoryUpdate ? 'category' : null,
      ].filter(Boolean).join(', ');

      if (DRY_RUN) {
        console.log(`[DRY-RUN] Would update #${keeper.number} [${seedId}] (${reasons}) -> "${title}"`);
        summaryLines.push(`| \`${seedId}\` | ${cat.name} | ${title} | Would update (${reasons}) | [#${keeper.number}](${keeper.url}) |`);
        updatedCount += 1;
      } else {
        const updated = await updateDiscussion(keeper.id, cat.id, title, desiredBody);
        console.log(`[UPDATED] #${updated.number} [${seedId}] (${reasons}) -> ${updated.url}`);
        summaryLines.push(`| \`${seedId}\` | ${cat.name} | ${updated.title} | Updated (${reasons}) | [#${updated.number}](${updated.url}) |`);
        updatedCount += 1;
      }
    } else {
      console.log(`[SKIP] Up-to-date #${keeper.number} [${seedId}] "${keeper.title}"`);
      summaryLines.push(`| \`${seedId}\` | ${cat.name} | ${keeper.title} | Skipped (up-to-date) | [#${keeper.number}](${keeper.url}) |`);
      skippedCount += 1;
    }

    if (DEDUPLICATE && duplicates.length > 0) {
      for (const dup of duplicates) {
        deletedIds.add(dup.id);
        if (DRY_RUN) {
          console.log(`[DRY-RUN] Would delete duplicate #${dup.number} for [${seedId}] (keeping #${keeper.number}): "${dup.title}"`);
          summaryLines.push(`| \`${seedId}\` | ${dup.category?.name || cat.name} | ${dup.title} | Would delete duplicate (kept #${keeper.number}) | [#${dup.number}](${dup.url}) |`);
        } else {
          await deleteDiscussion(dup.id);
          console.log(`[DEDUPED] Deleted duplicate #${dup.number} for [${seedId}] (kept #${keeper.number}): "${dup.title}"`);
          summaryLines.push(`| \`${seedId}\` | ${dup.category?.name || cat.name} | ${dup.title} | Deleted duplicate (kept #${keeper.number}) | #${dup.number} |`);
        }
        deduplicatedCount += 1;
      }
    }
  }

  // Secondary pass: deduplicate any remaining unseeded discussions with identical (category, title)
  if (DEDUPLICATE) {
    const byKey = new Map();
    for (const d of existing) {
      if (deletedIds.has(d.id) || claimedIds.has(d.id)) continue;
      const key = `${(d.category?.slug || '').toLowerCase()}::${normalizeTitle(d.title)}`;
      if (!byKey.has(key)) byKey.set(key, []);
      byKey.get(key).push(d);
    }
    for (const group of byKey.values()) {
      if (group.length < 2) continue;
      group.sort(compareKeeperPriority);
      const [keeper, ...duplicates] = group;
      for (const dup of duplicates) {
        deletedIds.add(dup.id);
        if (DRY_RUN) {
          console.log(`[DRY-RUN] Would delete exact-title duplicate #${dup.number} (keeping #${keeper.number}): "${dup.title}"`);
          summaryLines.push(`| — | ${dup.category?.name || '—'} | ${dup.title} | Would delete duplicate (kept #${keeper.number}) | [#${dup.number}](${dup.url}) |`);
        } else {
          await deleteDiscussion(dup.id);
          console.log(`[DEDUPED] Deleted exact-title duplicate #${dup.number} (kept #${keeper.number}): "${dup.title}"`);
          summaryLines.push(`| — | ${dup.category?.name || '—'} | ${dup.title} | Deleted duplicate (kept #${keeper.number}) | #${dup.number} |`);
        }
        deduplicatedCount += 1;
      }
    }
  }

  console.log(
    `Done. Created: ${createdCount}, Updated: ${updatedCount}, Skipped: ${skippedCount}, Deduplicated: ${deduplicatedCount}`,
  );

  if (STEP_SUMMARY) {
    await appendFile(STEP_SUMMARY, `${summaryLines.join('\n')}\n`, 'utf8');
  }
}

main().catch((err) => {
  console.error('Discussions seed failed:', err.message);
  process.exitCode = 1;
});
