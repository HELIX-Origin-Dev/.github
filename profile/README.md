<div align="center">

<a href="https://www.helix-origin.club/">
  <img src="https://www.helix-origin.club/assets/img/social-preview.png" alt="HELIX Origin — Organization Portal &amp; Live Status Hub" width="760">
</a>

<br>

<p align="center">
  <a href="https://www.helix-origin.club/"><img src="https://img.shields.io/badge/HELIX%20Origin-Portal%20%26%20Live%20Status-06b6d4?style=for-the-badge" alt="Portal &amp; Live Status" height="28"></a>
  <a href="https://github.com/orgs/HELIX-Origin-Dev/discussions"><img src="https://img.shields.io/badge/Community-Discussions%20Hub-818cf8?style=for-the-badge" alt="Discussions Hub" height="28"></a>
  <a href="https://github.com/HELIX-Origin-Dev"><img src="https://img.shields.io/badge/License-MIT-6366f1?style=for-the-badge" alt="License: MIT" height="28"></a>
  <a href="https://www.helix-origin.club/#releases"><img src="https://img.shields.io/badge/Releases-SHA--256%20Verified-10b981?style=for-the-badge" alt="CI Verified" height="28"></a>
</p>

</div>

---

## About HELIX Origin

**HELIX Origin** builds self-contained portable Windows developer toolchains, cross-agent AI workflow infrastructure, and native system utilities designed for zero-bloat reliability. Every flagship project emphasizes clean isolation, reproducible builds, automated CI verification, and clear documentation.

Visit our primary hub at **[www.helix-origin.club](https://www.helix-origin.club/)** for live repository CI/CD health, latest releases, activity telemetry, and direct access to every documentation portal.

## Portable Windows Toolchains

Zero-admin **PowerShell 7.x** managers for downloading, checksum-verifying, isolating (`data\`), configuring (`.ini` profiles), updating, switching, and cleanly uninstalling portable Windows developer toolchains:

| Project | Toolchain | Highlights | Docs | Latest Release |
|---|---|---|---|---|
| **[portable-vscode-manager](https://github.com/HELIX-Origin-Dev/portable-vscode-manager)** | VS Code & VSCodium | Portable Mode editor installs, HKCU Explorer menus, INI profiles & auto-wired portable dependencies. | [Docs](https://portable-vscode-manager.helix-origin.club/) | <a href="https://github.com/HELIX-Origin-Dev/portable-vscode-manager/releases"><img src="https://img.shields.io/github/v/release/HELIX-Origin-Dev/portable-vscode-manager?style=flat-square&amp;color=06b6d4" alt="Release" height="20"></a> |
| **[portable-python-manager](https://github.com/HELIX-Origin-Dev/portable-python-manager)** | Python (CPython) | Official PSF standalone builds, PEP 514 HKCU integration, isolated `pip`/venvs & multi-version switching. | [Docs](https://portable-python-manager.helix-origin.club/) | <a href="https://github.com/HELIX-Origin-Dev/portable-python-manager/releases"><img src="https://img.shields.io/github/v/release/HELIX-Origin-Dev/portable-python-manager?style=flat-square&amp;color=06b6d4" alt="Release" height="20"></a> |
| **[portable-node-manager](https://github.com/HELIX-Origin-Dev/portable-node-manager)** | Node.js | Official `nodejs.org` ZIPs with SHA-256 checks, isolated npm/Corepack caches & version switching. | [Docs](https://portable-node-manager.helix-origin.club/) | <a href="https://github.com/HELIX-Origin-Dev/portable-node-manager/releases"><img src="https://img.shields.io/github/v/release/HELIX-Origin-Dev/portable-node-manager?style=flat-square&amp;color=06b6d4" alt="Release" height="20"></a> |
| **[portable-dotnet-manager](https://github.com/HELIX-Origin-Dev/portable-dotnet-manager)** | .NET SDK & Runtimes | Official Microsoft releases with SHA-512 checks, isolated NuGet caches, side-by-side SDKs & `DOTNET_ROOT` switching. | [Docs](https://portable-dotnet-manager.helix-origin.club/) | <a href="https://github.com/HELIX-Origin-Dev/portable-dotnet-manager/releases"><img src="https://img.shields.io/github/v/release/HELIX-Origin-Dev/portable-dotnet-manager?style=flat-square&amp;color=06b6d4" alt="Release" height="20"></a> |

> Looking for another Windows CLI toolchain? Suggest or upvote upcoming `portable-*-manager` repositories in the [HELIX Origin Discussions Hub](https://github.com/orgs/HELIX-Origin-Dev/discussions).

## Ecosystem, Utilities & Portal

| Project | Category | Description | Docs | Latest Release |
|---|---|---|---|---|
| **[agents-ecosystem](https://github.com/HELIX-Origin-Dev/agents-ecosystem)** | AI Agent Infrastructure | Portable source-of-truth rules, skills, subagents, commands & plugins synced across 6 coding agents via native PowerShell 7 & Bash installers. | [Docs](https://agents-ecosystem.helix-origin.club/) | <a href="https://github.com/HELIX-Origin-Dev/agents-ecosystem/releases"><img src="https://img.shields.io/github/v/release/HELIX-Origin-Dev/agents-ecosystem?style=flat-square&amp;color=06b6d4" alt="Release" height="20"></a> |
| **[windows-utilities-menu](https://github.com/HELIX-Origin-Dev/windows-utilities-menu)** | Windows System Utilities | Portable PowerShell 7.x & Batch Windows 11 system management CLI and compact TUI with 67 native utilities across 9 categories, live search, `--dry-run` previews & pluggable modules. | [Docs](https://windows-utilities-menu.helix-origin.club/) | <a href="https://github.com/HELIX-Origin-Dev/windows-utilities-menu/releases"><img src="https://img.shields.io/github/v/release/HELIX-Origin-Dev/windows-utilities-menu?style=flat-square&amp;color=06b6d4" alt="Release" height="20"></a> |
| **[HELIX-Origin-Dev.github.io](https://github.com/HELIX-Origin-Dev/HELIX-Origin-Dev.github.io)** | Organization Portal | Official HELIX Origin portal, live CI/CD status matrix, release changelog feed & documentation hub on GitHub Pages. | [Portal](https://www.helix-origin.club/) | <a href="https://www.helix-origin.club/#status"><img src="https://img.shields.io/badge/Status-Live-10b981?style=flat-square" alt="Live" height="20"></a> |

## Engineering Principles

- **Zero-Admin Portability**: Windows toolchains operate strictly within user-scoped paths and `HKCU` boundaries with clean, reversible uninstallation and zero system-wide pollution.
- **Verified Releases**: Automated release workflows audit strict runtime allowlists and publish deterministic archives paired with `.sha256` checksums.
- **Continuous Verification**: Repositories run syntax/AST validation, static analysis, isolated behavioral tests, and automated documentation builds via GitHub Actions.
- **Strict Secret Hygiene**: Tracked files, logs, and templates never contain credentials, tokens, or machine-specific local paths.

## Community & Resources

- **Discussions Hub**: [HELIX Origin Discussions](https://github.com/orgs/HELIX-Origin-Dev/discussions) — central Q&A, ideas, announcements, and community hub for all projects.
- **Portal & Live Status**: [www.helix-origin.club](https://www.helix-origin.club/)
- **Contributing**: See [CONTRIBUTING.md](../CONTRIBUTING.md) before opening a pull request.
- **Security**: Report vulnerabilities privately per [SECURITY.md](../SECURITY.md) — never open a public issue for security reports.
- **Support**: Review [SUPPORT.md](../SUPPORT.md) and each project's documentation portal for troubleshooting and issue guidelines.
