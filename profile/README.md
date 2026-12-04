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

**HELIX Origin** builds Windows developer toolchain management, cross-agent AI workflow infrastructure, and native system utilities designed for zero-bloat reliability. Every flagship project emphasizes clean isolation, reproducible builds, automated CI verification, and clear documentation.

Visit our primary hub at **[www.helix-origin.club](https://www.helix-origin.club/)** for live repository CI/CD health, latest releases, activity telemetry, and direct access to every documentation portal.

## Windows Developer Toolchains

Unified **PowerShell 7.x** tooling giving you complete control over Windows developer installations — official silent installers targeting your chosen directory, optional self-contained Portable mode (`data\`), universal uninstallation across every Windows source, and modular per-tool `.ini` configs & profiles:

| Project | Scope | Highlights | Docs | Status / Release |
|---|---|---|---|---|
| **[toolchain-manager](https://github.com/HELIX-Origin-Dev/toolchain-manager)** | 51+ IDEs, SDKs, Compilers, Databases & AI Runtimes | Flicker-free PowerShell 7 TUI & headless CLI (`--list`, `--search`, `--install`, `--update`, `--uninstall`, `--profiles`), official silent custom-dir installers + optional Portable mode (`M` toggle), Visual Studio `[Workloads]`, universal uninstaller & safe config migration. | [Docs](https://toolchain-manager.helix-origin.club/) | <a href="https://github.com/HELIX-Origin-Dev/toolchain-manager/releases"><img src="https://img.shields.io/github/v/release/HELIX-Origin-Dev/toolchain-manager?style=flat-square&amp;color=06b6d4" alt="Release" height="20"></a> <a href="https://github.com/HELIX-Origin-Dev/toolchain-manager/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/HELIX-Origin-Dev/toolchain-manager/ci.yml?style=flat-square&amp;label=CI" alt="CI Status" height="20"></a> |

> Looking for another Windows toolchain, IDE, SDK, database, or local AI runtime that supports silent custom-directory installation? Suggest or upvote additions in the [HELIX Origin Discussions Hub](https://github.com/orgs/HELIX-Origin-Dev/discussions).

## Ecosystem, Utilities & Portal

| Project | Category | Description | Docs | Latest Release |
|---|---|---|---|---|
| **[agents-ecosystem](https://github.com/HELIX-Origin-Dev/agents-ecosystem)** | AI Agent Infrastructure | Source-of-truth rules, skills (GitHub Pages, mdBook, hub, org profile & release standards), subagents, commands & plugins synced across 6 coding agents via native PowerShell 7 & Bash installers. | [Docs](https://agents-ecosystem.helix-origin.club/) | <a href="https://github.com/HELIX-Origin-Dev/agents-ecosystem/releases"><img src="https://img.shields.io/github/v/release/HELIX-Origin-Dev/agents-ecosystem?style=flat-square&amp;color=06b6d4" alt="Release" height="20"></a> |
| **[windows-utilities-menu](https://github.com/HELIX-Origin-Dev/windows-utilities-menu)** | Windows System Utilities | Portable PowerShell 7.x & Batch Windows 11 system management CLI and compact TUI with 67 native utilities across 9 categories, live search, `--dry-run` previews & pluggable modules. | [Docs](https://windows-utilities-menu.helix-origin.club/) | <a href="https://github.com/HELIX-Origin-Dev/windows-utilities-menu/releases"><img src="https://img.shields.io/github/v/release/HELIX-Origin-Dev/windows-utilities-menu?style=flat-square&amp;color=06b6d4" alt="Release" height="20"></a> |
| **[cfa-manager](https://github.com/HELIX-Origin-Dev/cfa-manager)** | Windows Defender CFA | Portable PowerShell 7.x TUI and CLI for Windows Defender Controlled Folder Access, with signed-executable scanning, JSON backups, import diffs, policy reporting, and scheduled scans. | [Docs](https://github.com/HELIX-Origin-Dev/cfa-manager/tree/main/docs) | <a href="https://github.com/HELIX-Origin-Dev/cfa-manager/releases"><img src="https://img.shields.io/github/v/release/HELIX-Origin-Dev/cfa-manager?style=flat-square&amp;color=06b6d4" alt="Release" height="20"></a> <a href="https://github.com/HELIX-Origin-Dev/cfa-manager/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/HELIX-Origin-Dev/cfa-manager/ci.yml?style=flat-square&amp;label=CI" alt="CI Status" height="20"></a> |
| **[HELIX-Origin-Dev.github.io](https://github.com/HELIX-Origin-Dev/HELIX-Origin-Dev.github.io)** | Organization Portal | Official HELIX Origin portal, live CI/CD status matrix, release changelog feed & documentation hub on GitHub Pages. | [Portal](https://www.helix-origin.club/) | <a href="https://www.helix-origin.club/#status"><img src="https://img.shields.io/badge/Status-Live-10b981?style=flat-square" alt="Live" height="20"></a> |

## Engineering Principles

- **Clean, Reversible Installations**: Windows toolchains support official silent custom-directory installers and optional self-contained Portable mode (`data\` + `HKCU` boundaries) with universal discovery and clean uninstallation.
- **Verified Releases**: Automated release workflows audit strict runtime allowlists and publish deterministic archives paired with `.sha256` checksums.
- **Continuous Verification**: Repositories run syntax/AST validation, static analysis, isolated behavioral tests, and GitHub Actions-deployed mdBook documentation with enforced HTTPS across `*.helix-origin.club`.
- **Strict Secret Hygiene**: Tracked files, logs, and templates never contain credentials, tokens, or machine-specific local paths.

## Community & Resources

- **Discussions Hub**: [HELIX Origin Discussions](https://github.com/orgs/HELIX-Origin-Dev/discussions) — central Q&A, ideas, announcements, and community hub for all projects.
- **Portal & Live Status**: [www.helix-origin.club](https://www.helix-origin.club/)
- **Contributing**: See [CONTRIBUTING.md](../CONTRIBUTING.md) before opening a pull request.
- **Security**: Report vulnerabilities privately per [SECURITY.md](../SECURITY.md) — never open a public issue for security reports.
- **Support**: Review [SUPPORT.md](../SUPPORT.md) and each project's documentation portal for troubleshooting and issue guidelines.
