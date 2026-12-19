<p align="center">
  <img src="docs/media/logo.svg" width="72" height="72" alt="">
</p>

<h1 align="center">Creative Design Engine</h1>

<p align="center">
  <strong>Art direction for coding agents.</strong><br>
  A design intelligence skill that works out what your project <em>is</em> before deciding what it should look like.
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-it-decides">How it decides</a> ·
  <a href="#demonstrations">Demos</a> ·
  <a href="#supported-agents">Agents</a> ·
  <a href="#whats-inside">What's inside</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-161512" alt="MIT license">
  <img src="https://img.shields.io/badge/node-%E2%89%A522-161512" alt="Node 22 or later">
  <img src="https://img.shields.io/badge/runtime%20dependencies-0-161512" alt="Zero runtime dependencies">
  <img src="https://img.shields.io/badge/Agent%20Skills-spec%20compliant-E2502E" alt="Agent Skills spec compliant">
</p>

<p align="center">
  <img src="docs/media/contact-sheet-desktop.png" alt="Four demonstrations built with the engine: a cinematic chronometer launch page, a restrained water-utility operations dashboard, a medical congress app and a procedural contour-type motion piece." width="100%">
</p>

---

## The problem

Ask a coding agent for a "beautiful" interface and you usually get the same page: a purple gradient, a centred headline over two buttons, three icon cards, rounded glass panels and a fade-up on every scroll. Ask it for an operations dashboard and it may add the same effects there too.

The issue isn't skill. It's that **nothing tells the agent what kind of product it is designing.** A medical congress app, a luxury travel site and a control-room dashboard need different typography, color, density and motion, and different amounts of spectacle.

## What this does

Creative Design Engine is an [Agent Skill](https://agentskills.io) plus a small, dependency-free CLI. Before any design work, it:

1. **Classifies** the project (13 categories) and the task (16 kinds), and decides how much process the task deserves. A padding fix never gets a creative-direction workshop.
2. **Sets a creative intensity** from 0 _functional_ to 5 _experimental_, inside the envelope the category allows, and flags briefs that ask for more spectacle than the product can carry.
3. **Loads only the relevant knowledge** from 99 validated modules: disciplines, methodologies, motion, visual styles and techniques. Each module comes with the reason it was chosen.
4. **Recommends technology** from a curated catalog with license restrictions and performance trade-offs, one library per role, and never three animation engines at once.
5. **Composes prompts and specifications** sized to the task, with measurable acceptance criteria.
6. **Verifies by looking:** screenshot review workflows, a static audit and Playwright checks.

It is built on a few principles. Identity before aesthetics. Composition before effects. Purpose before trends. Accessibility is non-negotiable. And visual complexity should never be confused with design quality.

## Quick start

Requires **Node.js 22+** for the CLI. The knowledge itself is plain Markdown and works without Node.

```bash
git clone https://github.com/IlyassSt/creative-design-engine.git
cd creative-design-engine
npm install -g .                 # puts the `creative` command on your PATH
```

**Add it to a project** (Claude Code, Codex, Cursor, OpenCode, Antigravity, Gemini CLI, Copilot):

```bash
cd ~/code/your-project
creative init --dry-run          # see exactly what would change
creative init                    # install the skill and write CREATIVE.md
```

**Or install it for your user account**, for every project:

```bash
creative install --global        # ~/.claude/skills, ~/.agents/skills, ~/.gemini/config/skills
```

**Skill only, no CLI.** The folder name matches the skill name, so cloning straight into a skills directory works:

```bash
git clone https://github.com/IlyassSt/creative-design-engine.git ~/.claude/skills/creative-design-engine
```

Undo at any time with `creative uninstall` (project) or `creative uninstall --global`. Both remove only what the engine created; files you have edited since are kept.

## How it decides

```console
$ creative route "A mobile app for a 3-day medical congress: session schedule, room maps,
                  speaker bios and live alerts. Many users are senior clinicians."

Category   Event and congress platform (event-platform, confidence 0.57)
           evidence: "congress", "schedule"
           alternates: mobile-app
Task       design → workflows/design-page-or-component
Size       standard (default size for design tasks)
Process    Discover → Understand → Art direct → Specify → Implement → Inspect → Verify
Intensity  1/5 restrained (range 1–4; − "senior", "clinicians", "medical")

Load these modules (~18677 tokens):
  • core/principles.md                  design principles that govern every decision
  • disciplines/accessibility.md        accessibility is non-negotiable on every interface task
  • disciplines/information-architecture.md   priority discipline for event-platform
  • disciplines/platform-conventions.md       priority discipline for event-platform
  • disciplines/typography.md                 priority discipline for event-platform
  • motion/interface-motion.md          carries the functional motion profile
  …
Acceptance criteria:
  - Session time, room and status (live, upcoming, ended) are readable at arm's length on a phone.
  - Time zones are explicit wherever times are shown to remote attendees.
  …
```

The same engine pushes back when a brief fights the product:

```console
$ creative route "Hospital triage dashboard, but the client wants a cinematic WebGL hero"
  ! The brief asks for more spectacle than an operational dashboard usually supports (range 0–2).
    Holding at 0; contain any expressive moment to a non-critical surface.
```

…and stays out of the way for small things:

```console
$ creative route "fix the tooltip spacing"
Task       quick → workflows/quick-task
Size       micro (small, local change)
Process    Understand → Implement → Verify
```

### The creative intensity scale

|     | Level        | Feels like                                   | Typical surfaces                             |
| --- | ------------ | -------------------------------------------- | -------------------------------------------- |
| 0   | Functional   | Refined platform defaults, no ornament       | Data entry, settings, internal tools         |
| 1   | Restrained   | Considered type and spacing, semantic states | Dashboards, enterprise SaaS, desktop tools   |
| 2   | Considered   | Recognisable identity, selective accents     | Product marketing, corporate, mobile apps    |
| 3   | Expressive   | Art-directed composition, signature moments  | Brand sites, product pages, event identities |
| 4   | Cinematic    | Narrative pacing, scroll choreography        | Launches, portfolios, scrollytelling         |
| 5   | Experimental | The medium is the message                    | WebGL worlds, generative pieces, showreels   |

Intensity applies per surface: a conference can run a level-4 identity page above a level-1 schedule. See [core/intensity-model.md](core/intensity-model.md).

### Prompts that scale with the task

```bash
creative prompt landing-page "Landing page for an independent type foundry" --set product="Halden Type"
```

This produces a full specification in sections: `<direction>`, `<context>`, `<composition>`, `<visual_system>`, `<interaction>`, `<motion>`, `<implementation>`, `<constraints>` and `<verification>`. It includes a banned-moves list, performance budgets, reduced-motion rules and the category's acceptance criteria. The same command for "fix the button padding" renders about 130 tokens. There are 13 patterns: landing pages, editorial compositions, mobile apps, dashboards, product showcases, visual recreation, interactive 3D, cinematic transitions, kinetic typography, motion showreels, component refinement, design systems and screenshot critique.

## Demonstrations

Four working demos with deliberately different identities. Each started from `creative route` (its `route.json` is committed next to it) and has a [direction statement](examples/product-showcase/DIRECTION.md) explaining the decisions. All of them work offline, use system fonts only, are keyboard-accessible and respect `prefers-reduced-motion`.

|                                                                                                                                                                                                                   |                                                                                                                                                                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/product-showcase-desktop.png" alt="Meridian chronometer launch page">                                                                                                                  | <img src="docs/screenshots/operations-dashboard-desktop.png" alt="Rivergate Water operations dashboard">                                                                                      |
| **Cinematic product showcase** · intensity 4 · A chronometer launch with a scroll-choreographed exploded view of the movement, drawn entirely in CSS and SVG. [Direction](examples/product-showcase/DIRECTION.md) | **Operational dashboard** · intensity 1 · Dense, calm, status never encoded by color alone, live updates announced to screen readers. [Direction](examples/operations-dashboard/DIRECTION.md) |
| <img src="docs/screenshots/congress-app-desktop.png" alt="Congress attendee app">                                                                                                                                 | <img src="docs/media/procedural-motion.gif" alt="Contour: letterforms emerging from topographic lines">                                                                                       |
| **Congress mobile app** · intensity 1 · Built for senior clinicians: arm's-length legibility, 48px targets, explicit time zones. [Direction](examples/congress-app/DIRECTION.md)                                  | **Procedural motion** · intensity 5 · A deterministic `seek(t)` loop at 120 BPM, rendered frame by frame with Playwright and FFmpeg. [Direction](examples/procedural-motion/DIRECTION.md)     |

Run them locally with `node scripts/serve.mjs` and open http://localhost:4173. Render the motion piece with `npm run render:motion` (supports `--subframes 4` for temporal supersampling).

## Supported agents

Install locations come from each agent's official documentation, verified on 2026-12-18 ([research notes](research/notes/agent-conventions-2026-12-18.md)). `creative init` writes to these documented locations. The skill has not been exercised inside every agent listed.

| Agent                      | How the engine is installed                                                    | Option                        |
| -------------------------- | ------------------------------------------------------------------------------ | ----------------------------- |
| Claude Code                | `.claude/skills/creative-design-engine/`                                       | `--agents claude`             |
| OpenAI Codex               | `.agents/skills/` + managed block in `AGENTS.md`                               | `--agents agents`             |
| Cursor                     | `.agents/skills/` (+ optional `.cursor/rules/*.mdc`)                           | `--agents agents,cursor`      |
| OpenCode                   | `.agents/skills/` + `AGENTS.md`                                                | `--agents agents`             |
| Google Antigravity         | `.agents/skills/` (+ optional `.agents/rules/` with `trigger: model_decision`) | `--agents agents,antigravity` |
| Gemini CLI, GitHub Copilot | `.agents/skills/`                                                              | `--agents agents`             |

The default is `--agents claude,agents`. `SKILL.md` uses only the fields in the Agent Skills specification, so it also loads in claude.ai and through the Skills API.

## What's inside

```
SKILL.md            the router an agent reads first (~90 lines)
core/               principles · intensity model · contextual anti-patterns · process
intelligence/       categories.json · tasks.json · discovery · classification · decision engine
disciplines/        typography · optical alignment · composition · spacing · grids · color (60/30/10, OKLCH)
                    tokens · responsive · accessibility (WCAG 2.2) · interaction · IA · platforms · data viz
methodologies/      art direction · creative constraints · visual specification engineering
                    procedural motion engineering · design critique · prompt engineering
styles/             26 visual techniques: thermal gradients, fluted glass, water caustics, halftone,
                    blueprint grids, dithering, topographic lines, ASCII art, iridescent 3D, risograph …
techniques/         shaders · SVG filters · canvas · scroll-driven animation · view transitions
                    3D scenes · image treatment · variable fonts · WebGPU
motion/             interface motion · easing & springs · scroll choreography · kinetic type · morphing
                    camera language · deterministic rendering · audiovisual sync · reduced motion
workflows/          16 workflows, from quick fixes to full redesigns and showreel production
templates/prompts/  13 size-aware prompt patterns
resources/          37 curated resources with licenses, roles, trade-offs and provenance
research/           source manifest, dated research notes, staging for human review
adapters/           verified agent install locations
```

Every visual style documents its characteristics, emotional effect, suitable and unsuitable contexts, implementation approaches, accessibility, performance, combinations and failure modes. The validator rejects modules that skip any of them.

### Commands

| Command                                            | What it does                                                                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `creative route "<brief>"`                         | Classify and list the knowledge, resources and acceptance criteria to use                                                 |
| `creative prompt [pattern] "<brief>"`              | Compose a prompt or specification sized to the task                                                                       |
| `creative detect [path]`                           | Inspect stack, styling, UI kits, animation libraries, tokens, fonts and agent config                                      |
| `creative init` / `uninstall`                      | Install into a project or roll back (`--dry-run`, `--force`, `--agents`)                                                  |
| `creative audit [path]`                            | Design and accessibility heuristics weighted by intensity, plus a **template likelihood** verdict for generic-AI defaults |
| `creative resources search · show · sync · review` | Explore and refresh the resource catalog                                                                                  |
| `creative validate` · `benchmark` · `doctor`       | Quality checks                                                                                                            |

## Resource research

The catalog is curated, not scraped. Each entry separates **verified facts**, which cite their source, from **recommendations**, which are our judgment. Each records its retrieval method, verification date, confidence and limitations. Some findings matter in practice:

- GSAP is free but not OSI open source.
- React Bits and Animate UI are MIT + Commons Clause, so they cannot be redistributed.
- `@studio-freight/lenis` is deprecated.
- WebGPU is still not Baseline.

`creative resources sync` refreshes metadata from official APIs and registries (npm, GitHub, shadcn-format registries), then HTML metadata. It honors `robots.txt` and AI content signals, rate-limits, retries and caches. Everything retrieved is treated as **untrusted data**: it is sanitized, checked for prompt injection, and staged for **human approval** before anything reaches the catalog. Proprietary prompt libraries and component code are linked, never copied. Details: [research/README.md](research/README.md).

## Testing

```bash
npm ci
npm run verify            # format · lint · validate · index check · tests · routing benchmarks
npm run verify -- --e2e   # + Playwright demo checks (npx playwright install chromium)
```

- **Structural:** frontmatter, sections and minimum substance, ids, references, links, JSON schemas, adapters and the Agent Skills manifest.
- **Functional:** routing, prompt composition, project detection and audit. Also install, idempotency, conflict handling, global installs, and byte-exact uninstall in temporary projects.
- **Research:** robots parsing, retries and rate limiting, caching, deduplication, change detection, prompt-injection flagging and approval rules, all on local fixtures and mocked responses. The live check (`npm run research:live`) is separate.
- **Routing benchmarks:** 31 realistic scenarios across all categories, including ambiguous and conflicting briefs. Tuned scenarios gate CI; holdout scenarios are reported honestly ([rubric and current results](benchmarks/rubric.md)).
- **Demos:** overflow at 320/375/1440 px, keyboard focus, axe (WCAG 2.2 AA), reduced motion, no external requests and no console errors. The motion piece is also checked for frame determinism and seamless looping.

Passing tests shows the engine makes sound decisions. It does not show the resulting design is beautiful; [benchmarks/rubric.md](benchmarks/rubric.md) defines the human review for that.

## Known limitations

- **Keyword-based classification.** Briefs with unusual vocabulary (e.g. "a DJ set projected on stage") may not be categorised. The route then says so and uses conservative defaults; pass `--category` to override.
- **Intensity is per brief, not per surface.** A checkout inside an expressive store inherits the store's intensity unless you classify it separately.
- **Technique candidates** are ranked by simple word overlap and are suggestions, not decisions.
- **Agent support** follows official documentation; the skill has not been run end to end inside every listed agent.
- **Visual baselines** are platform-specific and compared only where a baseline exists. CI checks layout, accessibility and behavior, not pixels.

## Contributing

New visual techniques, research sources, agent adapters, prompt patterns and benchmark scenarios are all welcome, and the validator checks each addition. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/module-format.md](docs/module-format.md). Architecture notes: [docs/architecture.md](docs/architecture.md).

## License and attribution

[MIT](LICENSE) © IlyassSt.

The knowledge is original writing. Research into [Impeccable](https://github.com/pbakaus/impeccable), [Material 3 Expressive](https://m3.material.io), [GetLayers](https://www.getlayers.ai), [Prompt Motion](https://prompt-motion.com), [MotionSites](https://github.com/Motionsites-AI/claude-skill) and the UI and animation libraries in the [catalog](resources/catalog/) informed its methodology. No third-party prompts, component code or media are redistributed. Trademarks belong to their owners. The brands in the demos (Corvane and its Meridian watch, Rivergate Water, the Atlantic Cardiology Congress and Isobar Type) are fictional.
