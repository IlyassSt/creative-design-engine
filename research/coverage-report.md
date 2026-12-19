# Research coverage report

Last updated 2026-12-19. This report states exactly what was inspected, how, what was extracted, what was independently verified, and what remains inaccessible and why. Detailed findings: [notes/resources-deep-2026-12-19.md](notes/resources-deep-2026-12-19.md) and the Phase 1 notes in [notes/](notes/).

**Method.** Automated requests go through the engine's own fetcher (`lib/research/fetcher.mjs`). It checks robots.txt for our user agent and records AI content signals, rate-limits each host (1.5–2 s between requests), retries politely and caches responses. The run is reproducible with `node scripts/research-deep.mjs`. Raw responses stay in the gitignored `.creative-cache/`. Only aggregate observations (counts, dependency names, technique frequencies, policy facts) and our own summaries are committed.

**Judgment calls on access.** Where a site's robots.txt names Anthropic's crawlers and disallows them, we did not continue automated reading even though our custom user agent was technically allowed. Where a site's terms prohibit automated collection, we stopped automated collection. In both cases the resource is marked manual-only in `research/sources.json`.

## Summary table

| Resource | Inspected (method) | Extracted | Independently verified | Inaccessible, and why |
|---|---|---|---|---|
| **GetLayers** | robots.txt, `/terms-of-use`, `/docs`, `/mcp`, homepage (HTML, 2026-12-19); Phase 1: `/pricing`, `/tools`, `/sections`, one layer page, sitemap | Product structure (templates, 3D scenes, sections, backgrounds, gradients, 13 tools, live tuning, Figma plugin, MCP); the single-HTML-file prompt format and its rationale; progressive loading of heavy code; terms | Terms text (re-read, dated); robots rules; docs statements quoted as GetLayers' claims (PageSpeed medians are theirs, not ours) | **Prompt library content: not extracted.** The terms prohibit bulk duplication or extraction, manual or automated, and redistribution of prompt templates. We inspected structure through documentation only and wrote original patterns. |
| GetLayers open-source repos (`textura-agency/ai-design-vault`, `next16-claude-starter`) | GitHub API and READMEs (Phase 1) | Vault structure (conventions, decisions, playbooks), spring-based motion contract, QA scripts and targets | License (Unlicense) via GitHub API | — |
| **Prompt Motion** | robots.txt (2026-12-19); Phase 1 manual notes | Access policy only | robots rules and content signals | **Content not extracted.** robots.txt disallows ClaudeBot and anthropic-ai by name; Content-Signal ai-train=no, use=reference. |
| **MotionSites** (`Motionsites-AI/claude-skill`) | GitHub API, tree, README and SKILL.md headings (2026-12-19) | Workflow shape: decide rather than interrogate, one reference, make it theirs, look once and fix | Repository metadata | The full library is a paid product, not inspected. The license is not declared (NOASSERTION), so no text was adapted. |
| **Impeccable** (`pbakaus/impeccable`) | GitHub API, tree (5,302 files), README sections (2026-12-19) | 24-command taxonomy, three detector modes (agent hook, CLI, CI with SARIF), tracked project files (design.json, surfaces, audit ignores) | Apache-2.0 via GitHub API; last push 2026-12-19 | Rule implementations were not read line by line; we summarize the published design only. |
| **Material 3 / M3 Expressive** | `material-components/material-web` tokens v0_192 (GitHub raw, 2026-12-19); Phase 1: androidx spring tokens | Motion durations (16 steps) and easing curves; spring damping and stiffness (Phase 1) | Token values read from Apache-2.0 sources | m3.material.io is rendered client-side, so its prose was not extracted; tokens come from source repositories. |
| **libraries.dev** | robots.txt, homepage metadata (2026-12-19) | Access policy; that it catalogs focused effect libraries with agent prompts | robots rules | **Further reading stopped.** robots.txt disallows AI crawlers by name; Content-Signal use=reference. |
| **shadcn/ui** | Registry index `ui.shadcn.com/r/index.json` (2026-12-19) | 65 items and their dependencies | Index contents | Item JSON is served under style-specific paths; the generic path returned 404, so no component sources were sampled. |
| **21st.dev** | robots.txt, `/terms`, homepage (2026-12-19); Phase 1 MCP repository | MCP endpoint and CLI (Phase 1); access policy | Terms text; robots content signals | **Marketplace not collected.** The terms prohibit automated collection and republishing of metadata or media. Manual only. |
| **Animate UI** | Registry index and 6 sampled sources (2026-12-19) | 789 items (many icon variants), technique signals | Index contents | — |
| **Magic UI** | Registry index and 6 sampled sources | 258 items, families, dependencies, technique signals | Index contents | — |
| **Aceternity UI** | robots.txt, `/licence` (2026-12-19) | License terms: a proprietary license for each item | License page text | No public registry index; components were not read, given the license. |
| **React Bits** | Registry index and 6 sampled sources | 1,366 items, families, dependencies (Motion, GSAP, OGL, three.js, matter-js) | Index contents | MIT + Commons Clause: nothing adapted. |
| **Motion Primitives** | Registry index (`/c/`) and 6 sampled sources | 33 items, all on Motion | Index contents | — |
| **Cult UI** | Registry index and 5 sampled sources | 307 items, dependencies including Paper Shaders | Index contents | — |
| **affectUI** | Registry index and 6 sampled sources | 128 items, technique signals | Index contents | — |

## What sampling component sources means here

For each open registry, up to six component sources were read in memory and tested against 16 technique signals: masks, clip-path, conic gradients, `background-clip: text`, spring physics, scroll-linked and in-view triggers, layout animation, rAF loops, canvas, WebGL, SVG filters, pointer tracking, reduced-motion handling, ARIA and keyboard handling. Only the counts were kept. No component code was stored, copied or adapted. Samples are small (5–6 per registry, evenly spaced through the index). They indicate patterns, not rates.

## Gaps and next steps

- Rendered-page inspection of library demos (with a browser) was not done. Registry sources were used instead.
- shadcn/ui component sources can be sampled from the style-specific paths in a future run.
- Prompt Motion, libraries.dev and the 21st.dev marketplace can only be reviewed by a person, by hand.
