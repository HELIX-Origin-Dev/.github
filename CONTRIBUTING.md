# Contributing to HELIX Origin

Thank you for your interest in contributing to **HELIX Origin** repositories!

## Before You Start

- Review the target repository's `README.md`, `CONTRIBUTING.md` (if present), and documentation portal at [www.helix-origin.club](https://www.helix-origin.club/#ecosystem).
- Check existing issues and pull requests to avoid duplicate work.
- For larger changes or new features, open an issue first to align on design and scope.

## Pull Request Workflow

1. Fork the repository and create a focused branch from `main` (for example `feat/...`, `fix/...`, or `docs/...`).
2. Keep changes minimal, well-structured, and consistent with the repository's existing conventions.
3. Run the repository's local validation checks, linters, and behavioral tests before opening a pull request.
4. Ensure all GitHub Actions CI checks pass cleanly.
5. Keep commits descriptive and follow the repository's branch/signing rules.

## Engineering Standards

- **No Secrets or Local Paths**: Never commit API keys, tokens, credentials, `.env` files, personal logs, or machine-specific absolute paths.
- **Safe Boundaries**: Any filesystem, `PATH`, or registry manipulation must enforce strict directory-boundary checks and remain reversible.
- **Documentation**: Update user/developer docs and `CHANGELOG.md` (`Unreleased`) when behavior, CLI flags, or configuration options change.
- **Verification**: Summarize what checks or tests you ran—and anything not verified—in your pull request description.

## Code of Conduct

All contributors and maintainers are expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
