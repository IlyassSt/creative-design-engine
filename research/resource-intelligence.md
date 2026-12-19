# Resource intelligence: what was actually studied

Updated 2026-12-19. This report answers one question for each resource: **what did we actually look at, and what did we learn from it?** Listing a resource in the catalog is not the same as studying it. Where we did not read something, this report says so.

The method and access rules are in [coverage-report.md](coverage-report.md), and the raw findings in [notes/resources-deep-2026-12-19.md](notes/resources-deep-2026-12-19.md). Requests went through `lib/research/fetcher.mjs`, which respects robots.txt and content signals and rate-limits each host. Raw responses stay in the gitignored `.creative-cache/`. Nothing third-party is committed: no prompts, no component code, no media.

**Legend**

- **Inspected:** the artefacts that were read.
- **Verified:** facts checked against a primary source, with the date.
- **Learned:** a reusable technique, in our own words, and where it now lives in the engine.
- **Inferred:** our recommendation, not a fact about the resource.
- **Not accessed:** what we did not read, and why.

## GetLayers

- **Inspected:**
  - `/docs`, `/mcp`, `/terms-of-use`, robots.txt and the homepage, on 2026-12-19
  - in Phase 1: `/pricing`, `/tools`, `/sections`, one layer page and the sitemap
  - the GitHub API and READMEs of its two public repositories (`ai-design-vault`, `next16-claude-starter`)
- **Verified:**
  - The terms prohibit bulk extraction of the library, manual or automated, and redistribution of prompt templates.
  - The public repositories are Unlicense.
  - The docs say each prompt is a single self-contained HTML file, with heavy 3D and shader code loading after the page is usable.
  - The docs claim a median mobile PageSpeed Performance score of 98. That is their claim; we did not measure it.
- **Learned:**
  - *A visual effect specified as one self-contained, parameterised artefact* with named controls, a budget, a static state and stack-translation notes. This became `templates/prompts/visual-layer.md`.
  - *Progressive loading of heavy visual code* after the content renders. This went into `techniques/shader-backgrounds.md`.
  - *A design vault of conventions, decisions and playbooks*, which reinforced keeping `creative-direction.json` in version control.
- **Inferred:** specification by example, where the implementation is the spec, transfers better between stacks than prose descriptions do.
- **Not accessed:** **no prompt from the GetLayers library was read or extracted.** The terms forbid it, so we studied structure through documentation only.

## Prompt Motion

- **Inspected:** robots.txt and the response headers, on 2026-12-19.
- **Verified:** robots.txt disallows ClaudeBot and anthropic-ai by name. The content signals are `ai-train=no, use=reference`.
- **Learned:** nothing about its content.
- **Not accessed:** **all content.** We stopped automated reading even though our custom user agent was technically allowed. A person can review it by hand.

## MotionSites

- **Inspected:** the `Motionsites-AI/claude-skill` repository through the GitHub API: tree, README, and SKILL.md headings (2026-12-19).
- **Verified:** repository metadata. The license is undeclared (`NOASSERTION`).
- **Learned:** *one reference, made yours*. Decide rather than interrogate, pick a single reference, transform it, look once and fix. This shaped step 3b of `workflows/explore-directions.md` (anchor each direction on one idea) and `methodologies/technique-combination.md`.
- **Inferred:** averaging several references produces the generic middle. This is our reading of why the workflow converges.
- **Not accessed:** the paid design library. No skill text was adapted, given the missing license.

## Impeccable

- **Inspected:** the `pbakaus/impeccable` repository through the GitHub API: tree (5,302 files) and README sections (2026-12-19). In this working session the Impeccable hook also ran on files we wrote, and its findings appear in the build log.
- **Verified:** Apache-2.0. It has 24 commands in five groups. Its detector runs as an agent hook, a CLI and in CI (SARIF, failing only on new findings). Project intent lives in tracked files.
- **Learned:**
  - *Steering verbs* (bolder, quieter, distill, typeset, colorize) as a vocabulary for changing intensity without restarting. This is the "Steering vocabulary" in `methodologies/design-critique.md`.
  - *Intent and exceptions in version control.* This parallels our `creative-direction.json`, which now holds verified exceptions.
  - *Critique narrow targets.* `methodologies/design-critique.md` now says to critique one surface closely rather than a whole site at a glance.
- **Not accessed:** we did not read the rule implementations line by line. We summarise the published design only.

## Material Design 3 and M3 Expressive

- **Inspected:**
  - `material-components/material-web` token sources, v0_192 (GitHub raw, 2026-12-19)
  - androidx spring token sources (Phase 1)
- **Verified:**
  - Motion durations come in four tiers: short 50–200 ms, medium 250–400 ms, long 450–600 ms, extra-long 700–1000 ms.
  - Easing: standard and emphasized `cubic-bezier(0.2, 0, 0, 1)`, emphasized-decelerate `(0.05, 0.7, 0.1, 1)`, emphasized-accelerate `(0.3, 0, 0.8, 0.15)`.
  - Expressive spatial springs damp at 0.6–0.8, Standard at 0.9, and effects springs are critically damped.
- **Learned:** a reference motion scale with physical springs for spatial movement and critical damping for colour and opacity. It now lives in `motion/easing-and-springs.md`.
- **Not accessed:** the prose on m3.material.io, which renders client-side. Values came from the source repositories.

## Component libraries

For each open registry we read the index. Then we read up to six component sources (evenly spaced) **in memory only**, checked them against 16 technique signals, and kept only the counts.

| Library | Inspected | Verified | Reduced-motion handling in sample | Learned |
|---|---|---|---|---|
| shadcn/ui | Registry index | 65 items; deps include Base UI, cmdk, sonner, recharts | Not sampled: item paths returned 404 at the generic path | Primitives-first composition. No sources were read |
| Magic UI | Index plus 6 sources | 258 items, mostly text effects and backgrounds; deps on motion | 3 of 6 | Effect libraries over-supply text and background effects |
| React Bits | Index plus 6 sources | 1,366 items; deps on motion, gsap, ogl, three, matter-js; MIT plus Commons Clause | 5 of 6 | Dependency weight varies widely (a WebGL runtime for one effect). Nothing adapted, given the license |
| Animate UI | Index plus 6 sources | 789 items, many icon variants | 0 of 6 | — |
| Motion Primitives | Index plus 6 sources | 33 items, all on Motion | 0 of 6 | Spring and in-view triggers are the dominant techniques |
| Cult UI | Index plus 5 sources | 307 items; deps include Paper Shaders | 0 of 5 | — |
| affectUI | Index plus 6 sources | 128 items | 5 of 6 | — |
| Aceternity UI | robots.txt and the `/licence` page | Proprietary license per item | Not read | Excluded from adaptation by license |
| 21st.dev | robots.txt, `/terms`, homepage; the MCP repository in Phase 1 | The terms prohibit automated collection and republishing metadata | Not read | Manual review only |
| libraries.dev | robots.txt, homepage metadata | robots.txt disallows AI crawlers by name; `use=reference` | Not read | Manual review only |

**What these samples justify** (inferred, from small samples):

- **Reduced-motion support is inconsistent** across popular collections. Adopting any component means checking its reduced-motion path, keyboard behaviour and ARIA yourself. That check is now step 4b of `workflows/discover-resources.md`.
- **Most effects are text, background or cursor effects.** These are the categories most often added without purpose, which is one reason the audit judges defaults in combination.

These are patterns from 5–6 samples per registry, not measured rates.

## What was not done

- **No rendered-browser inspection of library demo pages.** Registry sources were used instead.
- **No prompts from GetLayers or Prompt Motion were read.** No text from the MotionSites skill or any proprietary component was adapted.
- **Prompt Motion, libraries.dev and the 21st.dev marketplace remain manual-only.** A person can review them, but this engine's automated research will not.
