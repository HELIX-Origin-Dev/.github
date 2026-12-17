import fs from 'node:fs';

/**
 * Org discussion PRUNE: Discussions now serve announcements only.
 * The three standing purpose threads in the Announcements category
 * (Releases / Docs / General — the announcer's per-channel threads)
 * are kept; every other thread (seeded "Instructions" explainers in
 * unused categories, legacy per-release threads, guestbook) is
 * pruned. Categories themselves are never touched (GitHub has no
 * API to create/delete them) — unused categories are REPORTED for
 * manual removal in repo settings.
 *
 * Safety gates (same pattern as the retired reset workflow):
 *   1. DRY_RUN (default true in the workflow) only lists candidates.
 *   2. Real deletion additionally requires
 *      PRUNE_CONFIRM=PRUNE_UNUSED_DISCUSSIONS exactly.
 * The keep-list is matched on (category, title) exactly like the
 * announcer's purpose-thread resolution, so a prune can never
 * delete a thread the announcer posts into.
 */
const TOKEN = process.env.GH_TOKEN || process.env.PAT_TOKEN || process.env.GITHUB_TOKEN;
const OWNER = 'HELIX-Origin-Dev';
const NAME = '.github';
const DRY_RUN = String(process.env.DRY_RUN || 'true').toLowerCase() !== 'false';
const CONFIRM = String(process.env.PRUNE_CONFIRM || '').trim();
const EXECUTE = !DRY_RUN && CONFIRM === 'PRUNE_UNUSED_DISCUSSIONS';

const KEEP_CATEGORY = 'Announcements';
const KEEP_TITLES = new Set(['Releases', 'Docs', 'General']);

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
      'User-Agent': 'HELIX-Origin-Discussion-Prune/1.0',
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

async function fetchAllDiscussions() {
  const query = `
    query($owner: String!, $name: String!, $cursor: String) {
      repository(owner: $owner, name: $name) {
        discussions(first: 100, after: $cursor, orderBy: { field: CREATED_AT, direction: ASC }) {
          pageInfo { hasNextPage endCursor }
          nodes {
            id
            number
            title
            url
            category { name }
            comments { totalCount }
          }
        }
      }
    }`;
  const all = [];
  let cursor = null;
  for (;;) {
    const data = await graphql(query, { owner: OWNER, name: NAME, cursor });
    const conn = data?.repository?.discussions;
    all.push(...(conn?.nodes || []));
    if (!conn?.pageInfo?.hasNextPage) break;
    cursor = conn.pageInfo.endCursor;
  }
  return all;
}

async function fetchCategories() {
  const query = `
    query($owner: String!, $name: String!) {
      repository(owner: $owner, name: $name) {
        discussionCategories(first: 50) { nodes { id name } }
      }
    }`;
  const data = await graphql(query, { owner: OWNER, name: NAME });
  return data?.repository?.discussionCategories?.nodes || [];
}

async function deleteDiscussion(id) {
  const mutation = `
    mutation($id: ID!) {
      deleteDiscussion(input: { id: $id }) {
        discussion { id number }
      }
    }`;
  return graphql(mutation, { id });
}

function appendSummary(lines) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;
  fs.appendFileSync(summaryPath, `${lines.join('\n')}\n`, 'utf8');
}

async function main() {
  console.log(`Target repository : ${OWNER}/${NAME}`);
  console.log(`Dry run           : ${DRY_RUN}`);
  console.log(`Execute deletes   : ${EXECUTE}${!DRY_RUN && !EXECUTE ? ' (blocked: PRUNE_CONFIRM must be PRUNE_UNUSED_DISCUSSIONS)' : ''}`);
  console.log(`Keep-list         : [${KEEP_CATEGORY}] ${[...KEEP_TITLES].join(' / ')}`);

  const [discussions, categories] = await Promise.all([fetchAllDiscussions(), fetchCategories()]);
  const totalComments = discussions.reduce((sum, d) => sum + (d.comments?.totalCount || 0), 0);
  console.log(`Found ${discussions.length} discussion(s), ${totalComments} comment(s) total.`);

  const kept = [];
  const candidates = [];
  for (const d of discussions) {
    const category = d.category?.name || '';
    if (category === KEEP_CATEGORY && KEEP_TITLES.has(d.title)) kept.push(d);
    else candidates.push(d);
  }

  const summary = [
    `## Org Discussions Prune (${OWNER}/${NAME})`,
    `- **Execute**: ${EXECUTE} (dry run: ${DRY_RUN})`,
    `- **Kept**: ${kept.length} purpose threads (${kept.map((d) => `#${d.number} "${d.title}"`).join(', ') || 'none'})`,
    `- **Prune candidates**: ${candidates.length}`,
    '',
  ];

  let deleted = 0;
  for (const d of candidates) {
    const label = `#${d.number} "${d.title}" [${d.category?.name || '?'}] (${d.comments?.totalCount || 0} comments)`;
    if (!EXECUTE) {
      console.log(`  [dry-run] Would prune ${label}`);
      summary.push(`- [dry-run] Would prune ${label}`);
      continue;
    }
    await deleteDiscussion(d.id);
    deleted += 1;
    console.log(`  Pruned ${label}`);
    summary.push(`- Pruned ${label}`);
  }

  // Categories are report-only (no API to delete them): any category
  // with no kept threads is unused now that Discussions serve
  // announcements only — remove it manually in repo settings.
  const keptCategories = new Set(kept.map((d) => d.category?.name));
  const unused = categories.filter((c) => !keptCategories.has(c.name));
  if (unused.length) {
    summary.push('', '### Unused categories (remove manually in Settings → Community)',
      ...unused.map((c) => `- ${c.name} (\`${c.id}\`)`));
    console.log(`Unused categories (manual removal): ${unused.map((c) => c.name).join(', ')}`);
  }

  appendSummary(summary);
  console.log(
    EXECUTE
      ? `\nDone. Pruned ${deleted} thread(s); kept ${kept.length} purpose thread(s).`
      : '\nDone (dry run). Nothing deleted.'
  );
  if (!DRY_RUN && !EXECUTE) {
    console.error('Refusing to prune without PRUNE_CONFIRM=PRUNE_UNUSED_DISCUSSIONS.');
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
