# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.1.0] — 2026-12-18

First public release.

### Added

- **Skill:** `SKILL.md` router using only Agent Skills spec fields. Works offline, with a manual routing table for agents without Node.
- **Decision engine:** `creative route` classifies briefs into 13 project categories, 16 task kinds, 4 sizes and a 0–5 creative intensity. It explains every module it loads, flags ambiguity and intensity conflicts, recommends one resource per functional role and suggests technique candidates.
- **Generic-AI detection:** `creative audit` reports a *template likelihood* from distinct generated-UI tells: purple gradients, gradient text, glow shadows, glass, radius inflation, emoji icons, default-only typefaces, reveal-on-every-scroll, template copy and placeholder content. Every full prompt bans these defaults and requires a distinctiveness test: three decisions that make the design belong to this product.
- **Knowledge base:** 99 validated modules.
  - 4 core and 3 intelligence modules
  - 13 disciplines, 6 methodologies (including Visual Specification Engineering and Procedural Motion Engineering), 9 motion modules and 9 techniques
  - 26 visual styles (the 22 requested plus risograph print, duotone imagery, liquid chrome and scanline CRT)
  - 16 workflows and 13 prompt patterns
- **Prompt composer:** `creative prompt` renders size-aware templates with `<direction>…<verification>` sections and route-derived parameters.
- **Project tooling:**
  - `creative detect`: stack, styling, UI kits, animation, tokens, fonts, design files and agent config.
  - `creative init` / `uninstall` (project) and `install --global` / `uninstall --global`, with dry-run, idempotency, conflict handling, backups and a rollback manifest.
  - `creative audit`: contextual static heuristics.
  - `creative doctor`.
- **Agent adapters** (verified 2026-12-18): Claude Code (`.claude/skills`); the shared `.agents/skills` location used by Codex, Cursor, OpenCode, Antigravity, Gemini CLI and Copilot, plus an AGENTS.md block; optional Cursor `.mdc` and Antigravity rule files.
- **Resource catalog:** 37 curated entries with license restrictions, role, performance and accessibility notes, separated verified facts and recommendations, and provenance.
- **Research pipeline:**
  - Five adapters: npm, GitHub, shadcn registry, HTML metadata and sitemap.
  - Fetching honors robots.txt and content signals, with rate limiting, retries and caching.
  - Responses are sanitized and checked for injection, deduplicated and compared for changes.
  - New data is staged and needs human approval before it reaches the catalog.
- **Quality:**
  - Validator for frontmatter, sections, substance, references, links, schemas and the Agent Skills manifest.
  - 31 routing benchmark scenarios (26 tuned, 5 holdout) and an evaluation rubric.
  - Unit and integration tests, and a Playwright e2e spec for the demos.
  - `npm run verify` and GitHub Actions CI on Linux, Windows and macOS.
- **Demos:** cinematic product showcase, operations dashboard, congress mobile app and a deterministic procedural motion piece, with direction statements and screenshots.
