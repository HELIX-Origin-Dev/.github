#!/usr/bin/env node
/**
 * HELIX Origin — Canonical GitHub Label Synchronizer
 * Zero-dependency Node.js 20+ script used by .github/workflows/sync-labels.yml
 * to idempotently create and update canonical labels across HELIX-Origin-Dev repositories.
 */

import { appendFile, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LABELS_PATH = resolve(__dirname, '..', 'labels', 'labels.json');

const ORG = process.env.HELIX_ORG_LOGIN || 'HELIX-Origin-Dev';
const TARGET_REPO = String(process.env.TARGET_REPO || '').trim();
const TOKEN = process.env.GITHUB_TOKEN || '';
const DRY_RUN = String(process.env.DRY_RUN || 'false').toLowerCase() === 'true';
const STEP_SUMMARY = process.env.GITHUB_STEP_SUMMARY || '';

if (!TOKEN) {
  console.error('Missing GITHUB_TOKEN environment variable.');
  process.exit(1);
}

async function ghRest(method, path, body = null) {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'helix-origin-label-sync',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    throw new Error(`GitHub API ${method} ${path} -> HTTP ${res.status}: ${await res.text()}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

async function listTargetRepos() {
  if (TARGET_REPO) {
    const repoName = TARGET_REPO.includes('/') ? TARGET_REPO.split('/')[1] : TARGET_REPO;
    const repo = await ghRest('GET', `/repos/${ORG}/${repoName}`);
    return [repo.name];
  }

  const repos = [];
  let page = 1;
  while (true) {
    const batch = await ghRest('GET', `/orgs/${ORG}/repos?type=all&per_page=100&page=${page}`);
    if (!Array.isArray(batch) || batch.length === 0) break;
    for (const r of batch) {
      if (r.archived || r.fork) continue;
      repos.push(r.name);
    }
    if (batch.length < 100) break;
    page += 1;
  }
  return repos.sort();
}

async function listRepoLabels(repoName) {
  const labels = [];
  let page = 1;
  while (true) {
    const batch = await ghRest('GET', `/repos/${ORG}/${repoName}/labels?per_page=100&page=${page}`);
    if (!Array.isArray(batch) || batch.length === 0) break;
    labels.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return labels;
}

async function syncRepoLabels(repoName, canonicalLabels) {
  const existing = await listRepoLabels(repoName);
  const byLowerName = new Map(existing.map((l) => [l.name.toLowerCase(), l]));

  let created = 0;
  let updated = 0;
  let unchanged = 0;

  for (const desired of canonicalLabels) {
    const name = String(desired.name || '').trim();
    const color = String(desired.color || '').replace(/^#/, '').trim().toLowerCase();
    const description = String(desired.description || '').trim();

    const current = byLowerName.get(name.toLowerCase());
    if (!current) {
      if (DRY_RUN) {
        console.log(`[DRY-RUN] ${repoName}: would create label "${name}" (#${color})`);
      } else {
        await ghRest('POST', `/repos/${ORG}/${repoName}/labels`, { name, color, description });
        console.log(`[CREATED] ${repoName}: "${name}" (#${color})`);
      }
      created += 1;
      continue;
    }

    const colorChanged = String(current.color || '').toLowerCase() !== color;
    const descChanged = String(current.description || '').trim() !== description;
    const nameChanged = current.name !== name;

    if (!colorChanged && !descChanged && !nameChanged) {
      unchanged += 1;
      continue;
    }

    if (DRY_RUN) {
      console.log(`[DRY-RUN] ${repoName}: would update label "${current.name}" -> "${name}" (#${color})`);
    } else {
      await ghRest('PATCH', `/repos/${ORG}/${repoName}/labels/${encodeURIComponent(current.name)}`, {
        new_name: name,
        color,
        description,
      });
      console.log(`[UPDATED] ${repoName}: "${name}" (#${color})`);
    }
    updated += 1;
  }

  return { repoName, created, updated, unchanged };
}

async function main() {
  const canonicalLabels = JSON.parse(await readFile(LABELS_PATH, 'utf8'));
  if (!Array.isArray(canonicalLabels) || canonicalLabels.length === 0) {
    throw new Error(`No labels defined in ${LABELS_PATH}.`);
  }

  const repos = await listTargetRepos();
  console.log(`Syncing ${canonicalLabels.length} canonical labels to ${repos.length} repo(s) in ${ORG} (dry_run=${DRY_RUN})...`);

  const summaryLines = [
    '## HELIX Origin Label Sync Report',
    '',
    `- **Organization**: \`${ORG}\``,
    `- **Mode**: \`${DRY_RUN ? 'dry-run' : 'apply'}\``,
    `- **Canonical Labels**: \`${canonicalLabels.length}\``,
    '',
    '| Repository | Created | Updated | Unchanged |',
    '|---|---:|---:|---:|',
  ];

  for (const repoName of repos) {
    const res = await syncRepoLabels(repoName, canonicalLabels);
    summaryLines.push(`| \`${res.repoName}\` | ${res.created} | ${res.updated} | ${res.unchanged} |`);
  }

  if (STEP_SUMMARY) {
    await appendFile(STEP_SUMMARY, `${summaryLines.join('\n')}\n`, 'utf8');
  }
}

main().catch((err) => {
  console.error('Label sync failed:', err.message);
  process.exitCode = 1;
});
