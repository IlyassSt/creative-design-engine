# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.2.0] — 2026-12-19

From design rules to creative judgment. Release status: **stable**, tagged `v0.2.0`. CI is green on Linux, Windows and macOS (Node 22 and 24), including the clean install, the packaged tarball and the cross-OS frame comparison; see [docs/release-0.2.0.md](docs/release-0.2.0.md).

### Added

- **Creative pattern atlas** (`patterns/`, 19 modules). Each pattern is a complete creative idea with these sections:
  - concept, rationale, visual anatomy and implementation
  - assets, motion and interaction, responsive alternatives
  - accessibility and performance, failure modes
  - original prompt fragments, and provenance
  Validated facets cover composition, motion language, material, stack, conflicts and cost. Every source is written as `kind|reference|license|date`, with a verification status (studied, observed or synthesized). Restrained patterns (schematic sheets, wayfinding legibility) mean low-intensity work also gets real directions.
- **`creative patterns search|show`.** Search the atlas by idea, filtered by category, intensity, composition or motion.
- **Pattern-led `creative directions`.**
  - Each art direction is led by a pattern the brief asks for, and gives concept, visual language, typography, motion, patterns, stack, assets, trade-off and a rationale built from the facets.
  - Leads differ pairwise on at least two of material, composition and motion.
  - Supports share the lead's world, never compete with it in motion, and stay within the intensity's cost budget.
  - A brief that names nothing a pattern is for gets none.
- **`creative learn <source>`** (run from a clone of the engine). Studies a URL, a `github:owner/repo/path`, a file or stdin.
  - It stages facts for human review in `research/staging/learn/`: technique signals, dependencies, license, nearest modules, duplicate status, motion classification, compatibility notes and injection flags. Source text is never staged.
  - `learn draft` writes a skeleton outside the knowledge folders.
  - `learn promote` refuses unless a person removed the review marker and every TODO, the draft shares no 12-word run with the cached source (never skipped), and the module validates.
- **`templates/prompts/scene-specification.md`.** Asks for a layer ladder, asset slots with focal points, a scroll-window table, a motion table and a first-viewport acceptance: precision instead of adjectives.
- **Layout-stability e2e test.** CLS under 0.1 for every demo at 375 and 1440 px.
- **Linux visual baselines** for the four demos.

### Fixed in the release-verification pass

- CI actions moved to versions that run on Node 24 (checkout v5, setup-node v5, upload-artifact v6, download-artifact v7), removing the Node 20 deprecation warning.
- The robots check now honours Claude's agent tokens even when the engine's own user agent is allowed.
- Packaged validation under npm 10 and 11 (nested READMEs).
- Overflow at 320 px under wider Linux fonts.
- The second `init` is now a no-op in a project without AGENTS.md.
- Dashboard layout shift of 0.178. It was reproducible; an earlier report wrongly called it unconfirmed.

### Added (earlier in 0.2.0)

- **Contextual evaluation.** `creative audit` sorts findings into five tiers: objective, engineering, generic, maintainability and direction. Generic defaults are judged in combination, not one at a time.
- **`creative-direction.json`.** Records decisions and exceptions, and the audit checks each one against the code.
  - Rendered anchors are checked in the browser by e2e.
  - An optional `ambition` block holds a target, a human assessment and the assessor's name.
- **Positive intelligence.**
  - The audit reports **verified strengths** from evidence present in the code. Avoiding a pattern earns nothing.
  - It also reports an **ambition ceiling** from machine evidence. A machine never assigns art-directed or exceptional.
- **`core/quality-levels.md`.** Five ambition levels, taught as a separate axis from intensity.
- **Combination intelligence.**
  - Styles and techniques declare role, material, accessibility risk and conflicts.
  - New `creative directions` and `creative combine` commands score coherence, intensity overlap, cost, risk and conflicts.
- **Routing.**
  - Intensity can be set per surface, and a brief can belong to several categories.
  - A term-similarity fallback asks clarifying questions when it is unsure.
  - A context-size guard limits how much knowledge is loaded.
  - 17 new sealed holdout scenarios were written before this work began.
- **Knowledge.** 108 modules (was 99), including:
  - image-filled typography, photographic collage and editorial composition
  - visual QA, technique combination and conversational and voice interfaces
  - a visual-layer prompt pattern
  - reference values for motion, platform conventions and critique
- **Comparisons.** Two briefs (a watch launch and an operations dashboard), each built at three levels with equivalent content and assets, plus capture sheets.
- **Experiment.** `examples/experiments/meridian-type`: image-filled type with a masked reveal driven by scroll.
- **Research reports.**
  - `research/resource-intelligence.md` separates what was read, verified, inferred and not accessed.
  - `docs/evaluation-report.md` keeps measured results apart from judged ones.
- **Reliability.**
  - Playwright and axe versions are pinned.
  - Retries are off, and traces, screenshots and overflow culprits are kept when a test fails.
  - A clean-clone tarball install smoke test.
  - An offline test that blocks all network access.
  - Update and per-agent install tests.
  - A cross-OS frame-hash CI job and a manual Linux visual-baseline workflow.
  - `docs/platform-support.md`.

### Changed

- The procedural-motion piece draws original glyph geometry, with no system fonts, so its frames are deterministic.
- The audit verdict "distinct and verified" is now "decisions verified".
- The README was rewritten around measured evidence and stated limitations.

### Fixed

- The watch's exploded view on desktop: its scroll-driven animation declaration had been lost.
- On phones, the exploded watch is now pinned and the meridian hairline no longer crosses the hero copy.
- An intermittent axe contrast failure in the congress app. It came from measuring during the entrance fade; checks now wait for time-based animations to settle.
- Overflow at 320 px on the dashboard comparison pages.
- Packaged `validate` no longer fails on links to repository documents.

## [0.1.0] — 2026-12-18

First public release.

### Added

- **Skill:** `SKILL.md` router using only Agent Skills spec fields. Works offline, with a manual routing table for agents without Node.
- **Decision engine:** `creative route` classifies briefs into 13 project categories, 16 task kinds, 4 sizes and a 0–5 creative intensity. It explains every module it loads, flags ambiguity and intensity conflicts, recommends one resource per functional role and suggests technique candidates.
- **Generic-AI detection:** `creative audit` reports a _template likelihood_ from distinct generated-UI tells: purple gradients, gradient text, glow shadows, glass, radius inflation, emoji icons, default-only typefaces, reveal-on-every-scroll, template copy and placeholder content. Every full prompt bans these defaults and requires a distinctiveness test: three decisions that make the design belong to this product.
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
