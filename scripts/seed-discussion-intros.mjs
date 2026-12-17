import fs from 'node:fs';

/**
 * Org discussion intros: seed one proper introduction post into each
 * community category of HELIX-Origin-Dev/.github (General, Ideas,
 * Polls, Q&A, Show and tell) so no category sits empty. The
 * Announcements category is untouched — the hub announcer owns it
 * (Releases / Docs / General purpose threads).
 *
 * Idempotent: a category that already has its intro thread (matched
 * on category + title exactly) is skipped, never duplicated.
 * Intros are prune-protected: scripts/prune-discussions.mjs keeps
 * this exact (category, title) set alongside the purpose threads.
 *
 * Safety gates (same pattern as prune-discussions.yml):
 *   1. DRY_RUN (default true in the workflow) only lists would-creates.
 *   2. Real seeding additionally requires
 *      SEED_CONFIRM=SEED_DISCUSSION_INTROS exactly.
 */
const TOKEN = process.env.GH_TOKEN || process.env.PAT_TOKEN || process.env.GITHUB_TOKEN;
const OWNER = 'HELIX-Origin-Dev';
const NAME = '.github';
const DRY_RUN = String(process.env.DRY_RUN || 'true').toLowerCase() !== 'false';
const CONFIRM = String(process.env.SEED_CONFIRM || '').trim();
const EXECUTE = !DRY_RUN && CONFIRM === 'SEED_DISCUSSION_INTROS';

const INTROS = [
  {
    category: 'General',
    title: 'Welcome to General — start here',
    body: [
      "Welcome to **General**, the front porch of HELIX Origin discussions.",
      '',
      'Announcements (releases, docs updates, news) live in the **Announcements** category — this space is for everything that doesn\'t fit a narrower home: introductions, general chat about the projects, and community conversation.',
      '',
      'New here? Say hello, tell us what you\'re working on, and check the project pages linked from [www.helix-origin.club](https://www.helix-origin.club/).',
      '',
      'For bug reports and support, please use the relevant project\'s own issue tracker so nothing gets lost.',
    ].join('\n'),
  },
  {
    category: 'Q&A',
    title: 'Welcome to Q&A — how to ask a good question',
    body: [
      'Ask questions about any HELIX Origin project here.',
      '',
      'A good question includes:',
      '',
      '- Which project (and version, if you know it)',
      '- What you expected to happen',
      '- What actually happened',
      '- The steps to reproduce it (plus relevant logs with secrets removed)',
      '',
      'Search first — your question may already be answered. Maintainers and community members answer as time allows; for confirmed bugs, please open an issue on the project repo instead.',
    ].join('\n'),
  },
  {
    category: 'Ideas',
    title: 'Welcome to Ideas — suggest features and improvements',
    body: [
      'Share proposals for new features, improvements, and directions for HELIX Origin projects.',
      '',
      'One idea per discussion keeps voting and follow-up clear. Explain the problem it solves and who it helps; small, concrete proposals land faster than wishlists.',
      '',
      "Well-received ideas get triaged into the relevant project's roadmap or issue tracker.",
    ].join('\n'),
  },
  {
    category: 'Polls',
    title: 'Welcome to Polls — community votes and questions',
    body: [
      'Polls live here: quick community votes on directions, defaults, and priorities for HELIX Origin projects.',
      '',
      'Polls are advisory — they help maintainers see what the community wants, and results feed into project planning.',
      '',
      'One question per poll, clear options, and feel free to explain your vote in the comments.',
    ].join('\n'),
  },
  {
    category: 'Show and tell',
    title: "Welcome to Show and tell — share what you've made",
    body: [
      'Built something with HELIX Origin projects — a theme, a setup, a workflow, a mod? Show it off here.',
      '',
      'Screenshots, short write-ups of how you did it, and links are all welcome.',
      '',
      'Please only share your own work (or credit the original author), and keep posts free of secrets, tokens, and private links.',
    ].join('\n'),
  },
];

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
      'User-Agent': 'HELIX-Origin-Discussion-Seed/1.0',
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

async function fetchState() {
  const query = `
    query($owner: String!, $name: String!, $cursor: String) {
      repository(owner: $owner, name: $name) {
        id
        discussionCategories(first: 50) { nodes { id name } }
        discussions(first: 100, after: $cursor, orderBy: { field: CREATED_AT, direction: ASC }) {
          pageInfo { hasNextPage endCursor }
          nodes { title category { name } }
        }
      }
    }`;
  const discussions = [];
  let repository = null;
  let cursor = null;
  for (;;) {
    const data = await graphql(query, { owner: OWNER, name: NAME, cursor });
    repository = data?.repository;
    discussions.push(...(repository?.discussions?.nodes || []));
    if (!repository?.discussions?.pageInfo?.hasNextPage) break;
    cursor = repository.discussions.pageInfo.endCursor;
  }
  return {
    repositoryId: repository?.id,
    categories: repository?.discussionCategories?.nodes || [],
    discussions,
  };
}

async function createDiscussion(repositoryId, categoryId, title, body) {
  const mutation = `
    mutation($repositoryId: ID!, $categoryId: ID!, $title: String!, $body: String!) {
      createDiscussion(input: { repositoryId: $repositoryId, categoryId: $categoryId, title: $title, body: $body }) {
        discussion { id number title url category { name } }
      }
    }`;
  return graphql(mutation, { repositoryId, categoryId, title, body });
}

function appendSummary(lines) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;
  fs.appendFileSync(summaryPath, `${lines.join('\n')}\n`, 'utf8');
}

async function main() {
  console.log(`Target repository : ${OWNER}/${NAME}`);
  console.log(`Dry run           : ${DRY_RUN}`);
  console.log(`Execute creates   : ${EXECUTE}${!DRY_RUN && !EXECUTE ? ' (blocked: SEED_CONFIRM must be SEED_DISCUSSION_INTROS)' : ''}`);

  const { repositoryId, categories, discussions } = await fetchState();
  const categoryByName = new Map(categories.map((c) => [c.name, c]));
  const existing = new Set(discussions.map((d) => `${d.category?.name || ''}::${d.title}`));

  const summary = [
    `## Org Discussion Intros (${OWNER}/${NAME})`,
    `- **Execute**: ${EXECUTE} (dry run: ${DRY_RUN})`,
    '',
  ];

  let missing = 0;
  for (const intro of INTROS) {
    const cat = categoryByName.get(intro.category);
    if (!cat) {
      console.error(`ERROR: Category "${intro.category}" not found — refusing to guess.`);
      process.exit(1);
    }
    const label = `[${intro.category}] "${intro.title}"`;
    if (existing.has(`${intro.category}::${intro.title}`)) {
      console.log(`  Skip (already seeded) ${label}`);
      summary.push(`- Skip (already seeded) ${label}`);
      continue;
    }
    missing += 1;
    if (!EXECUTE) {
      console.log(`  [dry-run] Would seed ${label}`);
      summary.push(`- [dry-run] Would seed ${label}`);
      continue;
    }
    const data = await createDiscussion(repositoryId, cat.id, intro.title, intro.body);
    const d = data?.createDiscussion?.discussion;
    console.log(`  Seeded ${label} -> #${d?.number} ${d?.url || ''}`);
    summary.push(`- Seeded ${label} -> #${d?.number} ${d?.url || ''}`);
  }

  appendSummary(summary);
  console.log(
    EXECUTE
      ? `\nDone. Seeded ${missing} intro thread(s).`
      : '\nDone (dry run). Nothing created.'
  );
  if (!DRY_RUN && !EXECUTE) {
    console.error('Refusing to seed without SEED_CONFIRM=SEED_DISCUSSION_INTROS.');
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
