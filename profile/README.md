<p align="center">
  <img src="../branding/banners/github-profile-banner-1280x320.png" alt="HELIX Origin" width="100%" />
</p>

# HELIX Origin

<p>
  <a href="https://www.helix-origin.club/"><img src="https://img.shields.io/badge/Portal-www.helix--origin.club-f43f5e?style=plastic&amp;labelColor=090b12" alt="HELIX Origin Portal" height="22" /></a>
  <a href="https://www.helix-origin.club/status/"><img src="https://img.shields.io/badge/Status-www.helix--origin.club%2Fstatus-38bdf8?style=plastic&amp;labelColor=090b12" alt="System Status &amp; Live CI" height="22" /></a>
  <a href="https://github.com/HELIX-Origin-Dev/.github/discussions"><img src="https://img.shields.io/badge/Community-Discussions-818cf8?style=plastic&amp;labelColor=090b12" alt="Discussions" height="22" /></a>
</p>

**HELIX Origin** builds clean, open-source desktop, mobile, and Windows terminal applications focused on usability, privacy, and modern OS security standards.

---

## Flagship Applications

| Application | Platforms | Highlights | Links |
| --- | --- | --- | --- |
| **[LewdZone Launcher](https://github.com/HELIX-Origin-Dev/lewdzone-launcher)**<br />Account-free game storefront & library powered by [LewdZone.com](https://lewdzone.com/) | Windows (signed NSIS & Portable), macOS (DMG & ZIP), Linux (AppImage & DEB), Android 11–16+ (Capacitor APK) | 24,200+ catalog titles, automated `/go/` transfer resolver, Two-Tier Download Engine (native streaming + AdShield Safe Download View), SFW Cover Blur, save backup/restore, and Android Scoped Storage compliance. | [Repo](https://github.com/HELIX-Origin-Dev/lewdzone-launcher) · [Docs](https://lewdzone-launcher.helix-origin.club/) · [Releases](https://github.com/HELIX-Origin-Dev/lewdzone-launcher/releases) · [Roadmap](https://github.com/HELIX-Origin-Dev/lewdzone-launcher/blob/main/ROADMAP.md) · [Brand Kit](https://github.com/HELIX-Origin-Dev/lewdzone-launcher/blob/main/.github/branding/README.md) |
| **[NH Reader](https://github.com/HELIX-Origin-Dev/nh-reader)**<br />Desktop doujin reader & offline `.cbz` library for **nhentai.net** (`API v2`) | Windows (signed NSIS & Portable), macOS (DMG & ZIP), Linux (AppImage & DEB) | Two-layer hard-hide filtering & Named Filter Profiles, built-in AdShield (`/api/v2/zones*` & popunders), multi-mode Reader (`Single`, `Double Spread`, `Webtoon`), direct `.cbz` streaming, drag-and-drop Collections, Queue Drawer, and 12 locales. | [Repo](https://github.com/HELIX-Origin-Dev/nh-reader) · [Docs](https://nh-reader.helix-origin.club/) · [Releases](https://github.com/HELIX-Origin-Dev/nh-reader/releases) · [Roadmap](https://github.com/HELIX-Origin-Dev/nh-reader/blob/main/ROADMAP.md) · [Brand Kit](https://github.com/HELIX-Origin-Dev/nh-reader/blob/main/.github/branding/README.md) |
| **[R34V Player](https://github.com/HELIX-Origin-Dev/r34v-player)**<br />Desktop & Android video client and offline `.mp4` library for **rule34video.com** | Windows (signed NSIS & Portable), macOS (DMG & ZIP), Linux (AppImage & DEB), Android 8+ (Capacitor APK) | Built-in AdShield & VAST/popunder blocking, progressive `r34v-media://` stream proxy with HTTP `Range` recovery, non-blocking `worker_threads` engine, `360p`–`2160p` playback, timeline scrub previews, A-B loop, Theater & Fullscreen modes, two-layer hard filters + account sync, and Privacy Suite (SFW blur, Boss Key, PBKDF2 PIN). | [Repo](https://github.com/HELIX-Origin-Dev/r34v-player) · [Docs](https://r34v-player.helix-origin.club/) · [Releases](https://github.com/HELIX-Origin-Dev/r34v-player/releases) · [Roadmap](https://github.com/HELIX-Origin-Dev/r34v-player/blob/main/ROADMAP.md) · [Brand Kit](https://github.com/HELIX-Origin-Dev/r34v-player/blob/main/.github/branding/README.md) |

---

## Tools, Utilities & Standards

| Project | Platforms | Highlights | Links |
| --- | --- | --- | --- |
| **[Windows CFA Manager](https://github.com/HELIX-Origin-Dev/windows-cfa-manager)**<br />Windows Defender Controlled Folder Access TUI & CLI | Windows 10 (1709+) & Windows 11 (PowerShell 5.1 & 7+) | Multi-layer `SafetyScanner` (blocks 40+ LOLBins/script hosts, invalid PEs, volatile/UNC/removable paths, tampered signatures), optional `MpCmdRun.exe` scan, Event `1123`/`1124` recovery, bulk audit/cleanup, and JSON rollback snapshots. | [Repo](https://github.com/HELIX-Origin-Dev/windows-cfa-manager) · [Docs](https://windows-cfa-manager.helix-origin.club/) · [Releases](https://github.com/HELIX-Origin-Dev/windows-cfa-manager/releases) · [Roadmap](https://github.com/HELIX-Origin-Dev/windows-cfa-manager/blob/main/ROADMAP.md) · [Brand Kit](https://github.com/HELIX-Origin-Dev/windows-cfa-manager/blob/main/.github/branding/README.md) |
| **[Windows MKLink TUI](https://github.com/HELIX-Origin-Dev/windows-mklink-tui)**<br />Safe Windows `mklink` symlink, junction & hardlink manager | Windows 10 & Windows 11 (PowerShell 5.1 & 7+) | Full File Symlink, Directory Symlink (`/D`), Junction (`/J`), and Hardlink (`/H`) management, Admin & Developer Mode detection, pre-flight NTFS validation, target-preserving `RemoveDirectoryW` unlinking, and JSON manifests. | [Repo](https://github.com/HELIX-Origin-Dev/windows-mklink-tui) · [Docs](https://windows-mklink-tui.helix-origin.club/) · [Releases](https://github.com/HELIX-Origin-Dev/windows-mklink-tui/releases) · [Roadmap](https://github.com/HELIX-Origin-Dev/windows-mklink-tui/blob/main/ROADMAP.md) · [Brand Kit](https://github.com/HELIX-Origin-Dev/windows-mklink-tui/blob/main/.github/branding/README.md) |
| **[HELIX Standards](https://github.com/HELIX-Origin-Dev/helix-standards)**<br />Official Antigravity plugin & engineering guardrails bundle | Windows, macOS & Linux (Antigravity Plugin) | Always-on `rules/helix-standards.md`, 6 operational skills (`git-gh-ops`, `helix-platform`, `release`, `release-notes`, `research`, `verify`), configurable copy & junction/symlink installers, and CI hygiene checks. | [Repo](https://github.com/HELIX-Origin-Dev/helix-standards) · [Docs](https://helix-standards.helix-origin.club/) · [Roadmap](https://github.com/HELIX-Origin-Dev/helix-standards/blob/main/ROADMAP.md) · [Brand Kit](https://github.com/HELIX-Origin-Dev/helix-standards/blob/main/.github/branding/README.md) |

---

## Organization Resources

| Resource | Link |
| --- | --- |
| **Organization Portal** | [www.helix-origin.club](https://www.helix-origin.club/) |
| **System Status & Live CI** | [www.helix-origin.club/status](https://www.helix-origin.club/status/) |
| **Domain Edge Health Worker** | [health.helix-origin.club](https://health.helix-origin.club/) |
| **HELIX Origin Brand Kit** | [branding/README.md](../branding/README.md) |
| **Community Discussions** | [HELIX-Origin-Dev/.github Discussions](https://github.com/HELIX-Origin-Dev/.github/discussions) |

---

## Support & Security

- **Bug Reports & Feature Requests:** Open an issue in the relevant project repository.
- **Security Vulnerabilities:** Report privately via GitHub Security Advisories in the affected repository (see each repository's `SECURITY.md`).
- **Organization Questions:** Join our community thread in [HELIX-Origin-Dev/.github Discussions](https://github.com/HELIX-Origin-Dev/.github/discussions).

---

© **HELIX Origin** (`HELIX-Origin-Dev`)
