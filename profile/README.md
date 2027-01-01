# HELIX Origin

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../branding/banners/github-profile-banner-1280x320.png">
    <source media="(prefers-color-scheme: light)" srcset="../branding/banners/github-profile-banner-1280x320-light.png">
    <img src="../branding/banners/github-profile-banner-1280x320.png" alt="HELIX Origin" width="100%" />
  </picture>
</p>

<p>
  <a href="https://www.helix-origin.club/"><img src="https://img.shields.io/badge/Portal-www.helix--origin.club-f43f5e?style=plastic&amp;labelColor=090b12" alt="HELIX Origin Portal" height="22" /></a>
  <a href="https://store.helix-origin.club/"><img src="https://img.shields.io/badge/Store-store.helix--origin.club-22c55e?style=plastic&amp;labelColor=090b12" alt="App Store" height="22" /></a>
  <a href="https://docs.helix-origin.club/"><img src="https://img.shields.io/badge/Docs-docs.helix--origin.club-38bdf8?style=plastic&amp;labelColor=090b12" alt="Documentation" height="22" /></a>
  <a href="https://health.helix-origin.club/"><img src="https://img.shields.io/badge/Health-health.helix--origin.club-38bdf8?style=plastic&amp;labelColor=090b12" alt="System Health" height="22" /></a>
  <a href="https://github.com/HELIX-Origin-Dev/.github/discussions"><img src="https://img.shields.io/badge/Community-Discussions-818cf8?style=plastic&amp;labelColor=090b12" alt="Discussions" height="22" /></a>
</p>

**HELIX Origin** builds clean desktop applications and Windows terminal tools focused on usability, privacy, and modern OS security standards. Most of our source code lives in public repositories on GitLab; this GitHub organization hosts our public profile, community health files, and the open projects below. Everything we ship is catalogued on the [HELIX Origin Portal](https://www.helix-origin.club/), and every app's release notes are mirrored publicly on the **[Release Hub](https://github.com/HELIX-Origin-Dev/Release-Hub)** — our GitHub display + support home.

---

## 🚀 Flagship Open Projects

- **[XPlat Lab](https://github.com/HELIX-Origin-Dev/XPlat-Lab)** — Fetchable, checksum-verified Linux test environments (QEMU VMs, Docker/Podman containers; three-pane TUI) · Windows · macOS · Linux (hosts)
  <sub>[Repo](https://github.com/HELIX-Origin-Dev/XPlat-Lab)</sub>
- **[HELIX Forge](https://github.com/HELIX-Origin-Dev/HELIX-Forge)** — Cross-platform test gate: reusable three-OS CI workflows & org tooling · CI (Windows · macOS · Linux)
  <sub>[Repo](https://github.com/HELIX-Origin-Dev/HELIX-Forge)</sub>
- **[Edge Services](https://gitlab.com/HELIX-Origin/edge-services)** — Public Cloudflare Workers, release catalogue proxy, SVG release cards, declarative zone sync, and `cf-admin` CLI/TUI powering `helix-origin.club`
  <sub>[Repo](https://gitlab.com/HELIX-Origin/edge-services) · [Docs](https://docs.helix-origin.club/developer/edge-services)</sub>
- **[Site Content](https://github.com/HELIX-Origin-Dev/Site-Content)** — Public Markdown docs, hub/store copy, ITCSS stylesheets, and client scripts synced to Cloudflare KV for `www`, `store`, and `docs`
  <sub>[Repo](https://github.com/HELIX-Origin-Dev/Site-Content) · [Docs](https://docs.helix-origin.club/)</sub>
- **[HELIX Standards](https://github.com/HELIX-Origin-Dev/HELIX-Standards)** — Public engineering standards, agent rules/skills, automation templates, cross-OS installers, and TUI browser
  <sub>[Repo](https://github.com/HELIX-Origin-Dev/HELIX-Standards) · [Docs](https://docs.helix-origin.club/developer/standards)</sub>

---

## 🧰 Applications & Tools

Our desktop apps — **Gemini**, **LZ Launcher**, **NH Reader**, **Pandora**, **R34V Player**, **R34G Player**, **YouTube**, and **YouTube Music** — along with our Windows tools and the **Taurifier** framework (plus its open companion crate and plugin ecosystem: `adshield`, `archive`, `cache`, `metadata`, `process`, `vault`, `worker`, `compat`, `discord-rpc`, `download-engine`, `mpris`, and `tray`), are developed in public repositories on GitLab and distributed through the [App Store](https://store.helix-origin.club/). Taurifier generates both pure webwrappers and custom-shell apps directly from declarative profiles (`taurifier.json`, `styles/`, `shell/inject/`, `shell/frontend/`, and `shell/backend/`); downloads live on the store, documentation lives on its portal card, and each app's release notes are mirrored publicly on the [Release Hub](https://github.com/HELIX-Origin-Dev/Release-Hub).

---

## 🌐 Website & Services

Our website is the public front door for everything HELIX Origin ships, powered by the open **[Edge Services](https://gitlab.com/HELIX-Origin/edge-services)** Cloudflare Workers ([developer guide](https://docs.helix-origin.club/developer/edge-services)):

- **App Store** — [store.helix-origin.club](https://store.helix-origin.club/): download released builds for Linux, Windows, Android, macOS, and iOS; only apps with published releases appear, and every release carries `SHA256SUMS.txt` checksums.
- **Store** — [store.helix-origin.club](https://store.helix-origin.club/): the online store front end for the catalogue, serving the same released apps and their per-app pages.
- **Release Hub (GitHub)** — [HELIX-Origin-Dev/Release-Hub](https://github.com/HELIX-Origin-Dev/Release-Hub): the public display of every app's release notes (slug-prefixed tags, release cards) and the official support hub — file bug reports, feature requests, and app requests there.
- **Documentation** — [docs.helix-origin.club](https://docs.helix-origin.club/): multi-page user and developer documentation covering setup, applications, developer tools (including the Taurifier framework), security, and troubleshooting.
- **System Health** — [health.helix-origin.club](https://health.helix-origin.club/): real-time status dashboard monitoring every active site and service in the ecosystem, plus the machine-readable surface behind the portal — catalogue release/icon APIs, diagnostics (`/diag`), and the OpenAPI spec (`/openapi.json`).

---

## 🌐 Organization Resources

- **Organization Portal** — [www.helix-origin.club](https://www.helix-origin.club/)
- **Store** — [store.helix-origin.club](https://store.helix-origin.club/)
- **Release Hub** — [github.com/HELIX-Origin-Dev/Release-Hub](https://github.com/HELIX-Origin-Dev/Release-Hub)
- **Documentation** — [docs.helix-origin.club](https://docs.helix-origin.club/)
- **System Health & APIs** — [health.helix-origin.club](https://health.helix-origin.club/)
- **HELIX Origin Brand Kit** — [branding/README.md](../branding/README.md)
- **Community Discussions** — [HELIX-Origin-Dev/.github Discussions](https://github.com/HELIX-Origin-Dev/.github/discussions)

---

## Support & Security

- **Bug Reports, Feature Requests & App Requests:** Open an issue in the [Release Hub](https://github.com/HELIX-Origin-Dev/Release-Hub) — the official support hub for all apps, with templates for each — or start a thread in [Discussions](https://github.com/HELIX-Origin-Dev/.github/discussions).
- **Security Vulnerabilities:** Report privately via GitHub Security Advisories in the affected repository or the [Release Hub](https://github.com/HELIX-Origin-Dev/Release-Hub/security/advisories/new) (see each repository's `SECURITY.md`).
- **Questions & Community:** Use [Discussions](https://github.com/HELIX-Origin-Dev/.github/discussions) — **Q&A** for project questions, **Ideas** for suggestions, **Polls** for community votes, **Show and tell** for your creations, and the **Announcements** category for release/docs/news posts. Each category has a short intro post to get you started.

---

© **HELIX Origin** (`HELIX-Origin-Dev`)
