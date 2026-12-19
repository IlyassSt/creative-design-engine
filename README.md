<p align="center">
  <img src="docs/media/logo.svg" width="64" height="64" alt="">
</p>

<h1 align="center">Creative Design Engine</h1>

<p align="center">
  Art direction for coding agents: an Agent Skill and a zero-dependency CLI that work out what a product <em>is</em> before deciding what it should look like.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#what-it-produces">Demos</a> ·
  <a href="#evaluation">Evaluation</a> ·
  <a href="#limitations">Limitations</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

<p align="center">
  <img src="docs/media/contact-sheet-desktop.png" alt="Four demos built with the engine: a chronometer launch page, a water-utility operations dashboard, a medical congress app and a contour-type motion study." width="100%">
</p>

## The problem

Asked for a "beautiful" interface, a coding agent tends to produce the same page every time:

- a gradient headline with an eyebrow pill above it
- glass cards and a soft glow
- everything fading up on scroll

The result is polished and carries no identity. The same moves show up on a control-room dashboard, where they get in the way.

The cause is not a lack of skill. Nothing tells the agent what kind of product it is designing, how much expression that product can carry, or how to tell a considered decision from a default. This engine supplies those three things and checks the result.

## How it works

Each brief goes through five steps. Each step either writes a file or prints its output, and you can inspect either one.

1. **Classify.** The brief is matched to project categories (13) and a task kind (16), and given a size: a padding fix never gets a creative workshop. Ambiguity is reported, not guessed away.
2. **Set intensity.** This is how expressive the surface should be, from 0 (functional) to 5 (experimental), within the range the category allows. It is set per surface: a congress can have a level-4 identity page above a level-1 schedule.
3. **Set ambition.** This is how well the work should be crafted, from 1 (functional) to 5 (exceptional). It is a separate axis: a restrained dashboard can still be art-directed. See [core/quality-levels.md](core/quality-levels.md).
4. **Load only what applies.** The engine selects from 108 validated knowledge modules and gives the reason for each one it loads. Visual techniques are combined with a coherence check: shared material, intensity overlap, cost budget, accessibility risk and known conflicts.
5. **Verify.** The static audit separates five kinds of finding:
   - objective failures
   - engineering issues
   - generic default combinations
   - maintainability issues
   - direction decisions recorded in `creative-direction.json`, each checked against the code

   The audit also reports **verified strengths**, but only from evidence present in the code; avoiding a pattern earns nothing. It then gives an **ambition ceiling**, the highest level that evidence allows. A machine never assigns art-directed or exceptional: those need a person looking at the rendered page.

## Install

Requires Node.js 22 or later for the CLI. The knowledge is plain Markdown, so an agent can read `SKILL.md` without Node.

```bash
git clone https://github.com/IlyassSt/creative-design-engine.git
cd creative-design-engine
npm install -g .
```

Add it to a project:

```bash
cd your-project
creative init --dry-run      # list every file it would write
creative init                # install the skill and write CREATIVE.md
creative uninstall           # remove only what init created; edited files are kept
```

Other options:

- `creative install --global` installs the skill for your user account.
- Cloning the repository straight into `~/.claude/skills/creative-design-engine` installs the skill only, without the CLI.

## Usage

All output below was captured on 2026-12-19 from the current code. Some of it is shortened.

**Routing a brief:**

```console
$ creative route "A mobile app for a 3-day medical congress: session schedule, room maps,
                  speaker bios and live alerts. Many users are senior clinicians."
Category   Event and congress platform (event-platform, confidence 0.57)
           evidence: "congress", "schedule"
           also: mobile-app
Task       design → workflows/design-page-or-component
Size       standard (default size for design tasks)
Process    Discover → Understand → Art direct → Specify → Implement → Inspect → Verify
Intensity  1/5 restrained (range 1–4; − "senior", "clinicians", "medical")
Ask first
  ? Which screens or moments matter most, and should any of them be more expressive than the rest?

Load these modules (~19558 tokens):
  • disciplines/accessibility.md
      accessibility is non-negotiable on every interface task
  • disciplines/information-architecture.md
      priority discipline for event-platform; serves design tasks
  …
```

**Pushing back on a brief:**

```console
$ creative route "Hospital triage dashboard, but the client wants a cinematic WebGL hero"
  ! The brief asks for more spectacle than an operational dashboard usually supports (range 0–2).
    Holding at 0; contain any expressive moment to a non-critical surface.
```

**Checking whether techniques combine:**

```console
$ creative combine fluted-glass thermal-gradients halftone --intensity 3
Combination at intensity 3: 0.6 (workable)
  coherence 0 · intensity 1 · complexity 1 (cost 5/5) · accessibility 1 · roles 1
  - Fluted Glass (optical-glass), Thermal Gradients (atmospheric), Halftone (print) share no material world with the rest.
```

**Auditing a polished but generic page** (the comparison baseline described below):

```console
$ creative audit examples/comparisons/watch-polished
  ! 4 unexplained generic defaults together (4)
      gradient-text
      reveal-on-scroll-everywhere
      hero-eyebrow
  …
Ambition ceiling from machine evidence: 1 functional
Verdict: generic combination · template likelihood high
```

**Auditing the page built with the engine:**

```console
$ creative audit examples/product-showcase
  …
  + Typographic system: 8 scale steps, 3 detail features
  + Motion with custom easing and a reduced-motion path
  + Interaction states designed: focus-visible plus 3 other states
  + Authored assets: 12 SVG drawing(s), 0 sized or responsive image(s)
Ambition ceiling from machine evidence: 4 art-directed · target 4 · human assessment 4 by demo author (self-assessment, not independent)
Verdict: decisions verified · template likelihood low
```

**Composing a prompt:**

```console
$ creative prompt landing-page "Landing page for an independent type foundry"
```

This prints a specification with these sections: direction, context, composition, visual system, interaction, motion, implementation, constraints and verification. The specification includes acceptance criteria and a list of banned moves. A micro task gets about 130 tokens.

## What it produces

There are four demos with deliberately different identities, intensities and ambition targets. Each has a direction statement and a `creative-direction.json`. They all work offline, use system fonts only, can be operated by keyboard and respect `prefers-reduced-motion`.

| Demo | Intensity | Ambition (author's assessment) |
|---|---|---|
| [Chronometer launch](examples/product-showcase/DIRECTION.md): an exploded movement driven by scroll, drawn in CSS and SVG | 4 | 4 art-directed |
| [Water operations dashboard](examples/operations-dashboard/DIRECTION.md): status shown by shape, hatching and colour, live updates announced to screen readers | 1 | 3 distinctive |
| [Congress app](examples/congress-app/DIRECTION.md): legible at arm's length, explicit time zones, 48 px targets | 1 | 2 polished |
| [Contour motion study](examples/procedural-motion/DIRECTION.md): a deterministic `seek(t)` loop at 120 BPM, rendered frame by frame | 5 | 4 art-directed |

<p align="center">
  <img src="docs/media/procedural-motion.gif" alt="Letterforms rising out of topographic contour lines and eroding back into terrain." width="60%">
</p>

To run the demos, start `node scripts/serve.mjs` and open http://localhost:4173.

### Same brief, three levels

Two briefs were each built three ways, with the same copy, data, assets and accessibility floor:

1. a careful conventional build
2. the polished-generic look tools tend to produce
3. an engine-guided build

<p align="center">
  <img src="docs/evaluation/watch-levels-desktop.png" alt="Watch launch page at three levels: conventional white page, polished dark page with gradient text and pills, and the engine version with a serif, brass and the strap." width="100%">
</p>

On the watch brief the engine's gain is identity: its version is the only one that would not survive swapping the logo. The polished baseline is attractive, which is exactly why it is a fair test.

<p align="center">
  <img src="docs/evaluation/ops-levels-desktop.png" alt="Operations dashboard at three levels: conventional light dashboard, dark glass dashboard, and the engine version with sheet codes, shape-coded status and labelled alarm bands." width="100%">
</p>

On the dashboard brief the conventional build is already usable, and the engine adds less. Its gain there is information design, not looks. Its version also has more features, so the budgets were not equal.

The full write-up, including where the engine did not help, is in [docs/evaluation-report.md](docs/evaluation-report.md).

## Knowledge and methodologies

| Folder | Contents |
|---|---|
| `core/` (6) | Principles, the intensity model, quality levels, contextual anti-patterns, evaluation and process |
| `disciplines/` (15) | Typography, composition, colour, tokens, accessibility (WCAG 2.2), data visualisation, platform conventions, conversational interfaces and more |
| `methodologies/` (8) | Art direction, creative constraints, technique combination, visual specification, procedural motion, critique, visual QA and prompt engineering |
| `styles/` (26), `techniques/` (11) | Visual materials (risograph, fluted glass, topographic lines…) and the techniques behind them (shaders, SVG filters, scroll-driven animation, 3D, image-filled type…). Each one records role, material, accessibility risk and conflicts |
| `motion/` (9) | Interface motion, easing and springs, scroll choreography, kinetic type, deterministic rendering and audiovisual sync |
| `workflows/` (16), `templates/prompts/` (14) | Task procedures from quick fixes to showreels, and size-aware prompt patterns |
| `resources/catalog/` (37) | Libraries and tools, each with license, role, trade-offs, dated verified facts and separate recommendations |

The validator rejects a module that skips a required section, has too little content, or references something that does not exist.

## Resource intelligence

Listing a resource is not the same as studying it. [research/resource-intelligence.md](research/resource-intelligence.md) records, for each resource:

- what was actually read
- what was verified, and against which source
- what is our inference
- what we did not access, and why

The resources covered are GetLayers, Prompt Motion, MotionSites, Impeccable, Material 3 and the component registries.

Some resources were not read at all:

- **GetLayers prompts:** its terms forbid extraction.
- **Prompt Motion:** its robots.txt names AI crawlers.
- **Several marketplaces:** these are marked as manual review only.

Fetching respects robots.txt, content signals and rate limits. Everything fetched is treated as untrusted data and staged for human approval before it reaches the catalog. No third-party prompts, component code or media are redistributed.

## Evaluation

The engine keeps three kinds of evidence apart:

- **Measured:** overflow at 320, 375 and 1440 px; axe accessibility checks after animations settle; console errors; offline loading; frame determinism; and the static audit.
- **Routing benchmarks:** these test decisions, not looks. There are 31 tuned scenarios and 17 sealed holdouts that are never used for tuning.
- **Judged:** creative quality of the rendered pages. This is opinion, labelled as opinion, with the assessor named. No score in this repository claims to measure beauty.

Results from 2026-12-19, Windows 11, Node 24, Chromium 161:

| Check | Result |
|---|---|
| `npm run verify -- --e2e` | All stages pass |
| Unit and integration tests | 47 passed, 0 failed |
| E2E (Playwright) | 31 passed, 8 skipped, 0 failed, with retries off. Skipped: 4 screenshot captures (opt-in) and 4 visual-regression checks (no committed baselines) |
| Routing benchmarks | Tuned 99% (gate 90%); holdout 86%. The holdout figure is optimistic, because one author wrote both the router and the scenarios |
| Validation | 108 modules and 37 resources, 0 errors |
| Linux and macOS CI, cross-OS frame hashes | Configured. **Not yet confirmed** from these results |

## Agent support

`creative init` writes to the install locations each agent documents. These locations were checked against official documentation on 2026-12-18.

| Adapter | Location | Used by |
|---|---|---|
| `claude` | `.claude/skills/creative-design-engine/` | Claude Code, claude.ai and the Skills API (spec fields only) |
| `agents` | `.agents/skills/` plus a managed block in `AGENTS.md` | Codex, OpenCode, Gemini CLI, Copilot, Cursor, Antigravity |
| `cursor` | `.cursor/rules/*.mdc` (optional) | Cursor |
| `antigravity` | `.agents/rules/` (optional) | Antigravity |

The integration tests check installing, upgrading, adding an agent and uninstalling byte for byte. **The skill has not been exercised end to end inside each agent.** See [docs/platform-support.md](docs/platform-support.md).

## Limitations

- **Classification is lexical.** Briefs with unusual vocabulary may land in the wrong category. The route says when it is unsure; `--category` overrides it.
- **The static audit sees code, not pixels.**
  - It overrated the congress app: its ceiling is 4, against a human judgment of 2.
  - It underrated the canvas motion study: its craft lives in code the scan cannot read.
  - It missed the glow filter on one baseline.
- **Every comparison and creative judgment was made by the same author**, without blind review, on two briefs.
- **Cross-platform reproducibility is unverified.** It is configured in CI, but the results have not been checked.
- **Visual regression baselines are not committed yet.**

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), [docs/module-format.md](docs/module-format.md) and [docs/architecture.md](docs/architecture.md). Run `npm run verify` before opening a pull request.

## License

[MIT](LICENSE) © IlyassSt. The knowledge is original writing. Trademarks belong to their owners. The brands in the demos are fictional: Corvane, Rivergate Water, the Atlantic Cardiology Congress and Isobar Type.
