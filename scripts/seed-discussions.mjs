#!/usr/bin/env node
/**
 * HELIX Origin — Idempotent GitHub Discussions Seeder
 * Zero-dependency Node.js 20+ script used by .github/workflows/seed-discussions.yml
 * to seed starter organization discussions without duplicating existing titles.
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
const STEP_SUMMARY = process.env.GITHUB_STEP_SUMMARY || '';

if (!TOKEN) {
  console.error('Missing GITHUB_TOKEN environment variable.');
  process.exit(1);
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
          nodes { number title url }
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
        discussion { number title url }
      }
    }
  `;
  const data = await graphql(mutation, { repositoryId, categoryId, title, body });
  return data.createDiscussion.discussion;
}

async function main() {
  const rawSeed = await readFile(SEED_PATH, 'utf8');
  const entries = JSON.parse(rawSeed);
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error(`No discussion entries found in ${SEED_PATH}.`);
  }

  console.log(`Inspecting discussions in ${REPOSITORY} (dry_run=${DRY_RUN})...`);
  const { repoId, hasDiscussionsEnabled, categories, existing } = await fetchRepoAndExistingDiscussions();

  if (!hasDiscussionsEnabled) {
    throw new Error(`Discussions are not enabled on ${REPOSITORY}. Enable Discussions in repository settings first.`);
  }

  const categoryBySlug = new Map(categories.map((c) => [c.slug.toLowerCase(), c]));
  const existingTitles = new Set(existing.map((d) => d.title.trim().toLowerCase()));

  const summaryLines = [
    `## HELIX Origin Discussions Seed Report`,
    '',
    `- **Repository**: \`${REPOSITORY}\``,
    `- **Mode**: \`${DRY_RUN ? 'dry-run' : 'apply'}\``,
    '',
    '| Category | Title | Action | Link |',
    '|---|---|---|---|',
  ];

  let createdCount = 0;
  let skippedCount = 0;

  for (const item of entries) {
    const slug = String(item.categorySlug || '').trim().toLowerCase();
    const title = String(item.title || '').trim();
    const body = String(item.body || '').trim();

    if (!slug || !title || !body) {
      throw new Error(`Invalid seed entry (missing categorySlug, title, or body): ${JSON.stringify(item)}`);
    }

    const cat = categoryBySlug.get(slug);
    if (!cat) {
      const available = categories.map((c) => c.slug).join(', ');
      throw new Error(`Unknown discussion category slug "${slug}". Available: ${available}`);
    }

    if (existingTitles.has(title.toLowerCase())) {
      const match = existing.find((d) => d.title.trim().toLowerCase() === title.toLowerCase());
      console.log(`[SKIP] Already exists: "${title}"`);
      summaryLines.push(`| ${cat.name} | ${title} | Skipped (exists) | ${match?.url ? `[#${match.number}](${match.url})` : '—'} |`);
      skippedCount += 1;
      continue;
    }

    if (DRY_RUN) {
      console.log(`[DRY-RUN] Would create [${cat.name}] "${title}"`);
      summaryLines.push(`| ${cat.name} | ${title} | Would create | — |`);
      createdCount += 1;
      continue;
    }

    const created = await createDiscussion(repoId, cat.id, title, body);
    console.log(`[CREATED] #${created.number} [${cat.name}] "${created.title}" -> ${created.url}`);
    summaryLines.push(`| ${cat.name} | ${created.title} | Created | [#${created.number}](${created.url}) |`);
    existingTitles.add(title.toLowerCase());
    createdCount += 1;
  }

  console.log(`Done. Created/planned: ${createdCount}, Skipped: ${skippedCount}`);

  if (STEP_SUMMARY) {
    await appendFile(STEP_SUMMARY, `${summaryLines.join('\n')}\n`, 'utf8');
  }
}

main().catch((err) => {
  console.error('Discussions seed failed:', err.message);
  process.exitCode = 1;
});
