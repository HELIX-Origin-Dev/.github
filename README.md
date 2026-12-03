# HELIX Origin — Organization Profile & Community Health Repository

This repository provides the public GitHub organization profile and default community health files for **HELIX Origin**.

## Contents

- [`profile/README.md`](profile/README.md) — Public landing page rendered on [github.com/HELIX-Origin-Dev](https://github.com/HELIX-Origin-Dev).
- [`SECURITY.md`](SECURITY.md) — Default organization-wide security and vulnerability reporting policy.
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — Default contribution standards and pull request workflow.
- [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) — Default community standards across organization repositories.
- [`SUPPORT.md`](SUPPORT.md) — Guidance on where to ask questions, report bugs, or request features.
- [`ISSUE_TEMPLATE/`](ISSUE_TEMPLATE/) & [`PULL_REQUEST_TEMPLATE.md`](PULL_REQUEST_TEMPLATE.md) — Default issue forms and pull request checklist used by repositories without local overrides.
- [`discussions/seed.json`](discussions/seed.json), [`scripts/seed-discussions.mjs`](scripts/seed-discussions.mjs), & [`.github/workflows/seed-discussions.yml`](.github/workflows/seed-discussions.yml) — Idempotent workflow for creating, updating in-place (via embedded seed ID markers & `legacyTitles`), and deduplicating starter discussions in the [HELIX Origin Discussions Hub](https://github.com/orgs/HELIX-Origin-Dev/discussions).
- [`labels/labels.json`](labels/labels.json), [`scripts/sync-labels.mjs`](scripts/sync-labels.mjs), & [`.github/workflows/sync-labels.yml`](.github/workflows/sync-labels.yml) — Canonical organization label taxonomy and idempotent label synchronizer across all active `HELIX-Origin-Dev` repositories.
- [`.github/workflows/reusable-pr-automation.yml`](.github/workflows/reusable-pr-automation.yml), [`.github/workflows/reusable-issue-triage.yml`](.github/workflows/reusable-issue-triage.yml), & [`.github/workflows/reusable-stale.yml`](.github/workflows/reusable-stale.yml) — Org-wide reusable workflows for path/size/title PR labeling, issue triage & first-timer welcomes, and weekly stale cleanup.
- [`.github/workflows/validate.yml`](.github/workflows/validate.yml) — Automated CI check validating `discussions/seed.json`, `labels/labels.json`, Node.js automation scripts, and relative Markdown links.

> Individual repositories may define their own community health files or templates to override these defaults where project-specific detail is needed.
