# Security Policy

## Supported Versions

Security fixes are applied to the latest active `main` branch and latest published release of each **HELIX Origin** repository.

## Reporting a Vulnerability

**Do not open a public GitHub issue for a security vulnerability.**

Instead:

1. Use the repository's **Security → Advisories → Report a vulnerability** private reporting form on GitHub whenever enabled.
2. If private advisories are not enabled on a repository, consult [SUPPORT.md](SUPPORT.md) to contact maintainers and request a private reporting channel.

Please include:

- The affected repository, version/commit, and file path.
- A clear description of the vulnerability and its potential impact.
- Minimal reproduction steps (or `--dry-run` output where applicable).
- Expected versus actual behavior.

> **Secret Hygiene**: Never include real credentials, API keys, tokens, cookies, `.env` values, webhook URLs, or passwords in any report, log, or screenshot.

## Common In-Scope Security Concerns

- Path traversal, Zip Slip extraction bugs, or unintended writes outside user-configured installation directories.
- Checksum or signature verification bypasses when downloading upstream toolchains or packages.
- Unintended `PATH`, `HKCU` registry, or process cleanup outside exact directory boundaries.
- Credential or sensitive-file leakage into tracked artifacts, runtime release archives, or logs.

## Response Expectations

- Reports are acknowledged and triaged promptly.
- Confirmed issues are patched, verified with automated tests, and published with updated release checksums.
- Reporters receive a clear resolution summary once a fix is released or if a report is determined to be out of scope.
