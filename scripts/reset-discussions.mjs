import fs from 'node:fs';

/**
 * Org discussion RESET: deletes every discussion thread in
 * HELIX-Origin-Dev/.github so the seed workflow can recreate the
 * correct set from scratch. Destructive by design — gated twice:
 *   1. DRY_RUN (default true in the workflow) only lists threads.
 *   2. Real deletion additionally requires
 *      RESET_CONFIRM=DELETE_ALL_DISCUSSIONS exactly.
 * Categories themselves are never touched (GitHub has no API to
 * create/delete them); only threads are deleted. After a reset,
 * run seed-discussions.yml to recreate seeded threads, then the
 * hub announcer (scheduled or dispatched) recreates release
 * announcement threads.
 */
const TOKEN = process.env.GH_TOKEN || process.env.PAT_TOKEN || process.env.GITHUB_TOKEN;
const OWNER = 'HELIX-Origin-Dev';
const NAME = '.github';
const DRY_RUN = String(process.env.DRY_RUN || 'true').toLowerCase() !== 'false';
const CONFIRM = String(process.env.RESET_CONFIRM || '').trim();
const EXECUTE = !DRY_RUN && CONFIRM === 'DELETE_ALL_DISCUSSIONS';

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
      'User-Agent': 'HELIX-Origin-Discussion-Reset/1.0',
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
  console.log(`Execute deletes   : ${EXECUTE}${!DRY_RUN && !EXECUTE ? ' (blocked: RESET_CONFIRM must be DELETE_ALL_DISCUSSIONS)' : ''}`);

  const discussions = await fetchAllDiscussions();
  const totalComments = discussions.reduce((sum, d) => sum + (d.comments?.totalCount || 0), 0);
  console.log(`Found ${discussions.length} discussion(s), ${totalComments} comment(s) total.`);

  const summary = [
    `## Org Discussions Reset (${OWNER}/${NAME})`,
    `- **Execute**: ${EXECUTE} (dry run: ${DRY_RUN})`,
    `- **Threads found**: ${discussions.length} (${totalComments} comments)`,
    '',
  ];

  let deleted = 0;
  for (const d of discussions) {
    const label = `#${d.number} "${d.title}" [${d.category?.name || '?'}] (${d.comments?.totalCount || 0} comments)`;
    if (!EXECUTE) {
      console.log(`  [dry-run] Would delete ${label}`);
      summary.push(`- [dry-run] Would delete ${label}`);
      continue;
    }
    await deleteDiscussion(d.id);
    deleted += 1;
    console.log(`  Deleted ${label}`);
    summary.push(`- Deleted ${label}`);
  }

  appendSummary(summary);
  console.log(
    EXECUTE
      ? `\nDone. Deleted ${deleted} discussion(s). Re-seed with seed-discussions.yml.`
      : '\nDone (dry run). Nothing deleted.'
  );
  if (!DRY_RUN && !EXECUTE) {
    console.error('Refusing to delete without RESET_CONFIRM=DELETE_ALL_DISCUSSIONS.');
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
