# Evaluation report

This report covers the four demos, the three-level comparisons and the reference experiment. It was written on 2026-12-19, on Windows 11 with Chromium 161.

It has two kinds of finding, kept apart on purpose:

- **Measured.** Anyone can rerun these checks and get the same answer: layout overflow, accessibility (axe), console errors, offline loading, page weight, layout shift, and the static audit.
- **Judged.** These are opinions about the rendered pages. One person wrote them: the same author who built the demos and the engine. Nothing was reviewed blind, and no number in this report measures beauty.

## 1. Measured results

### Functional floor (Playwright, from `tests/e2e/demos.spec.mjs`)

Each demo is checked at 320, 375 and 1440 px wide. Each one must have no horizontal overflow, no serious or critical axe violations once animations settle, no console errors, and no requests to other hosts. The comparison pages and the experiment get the same floor checks. Latest run (2026-12-19, `node scripts/verify.mjs --e2e` on Windows): format, lint, validation, index, 55 of 55 unit and integration tests, benchmarks and e2e all pass. The e2e suite gave **35 passed, 8 skipped, 0 failed** on Windows and 39 passed, 4 skipped in Linux CI. It now includes a layout-shift test; section 4 classifies the skips.

### Performance, measured 2026-12-19

Page weight is the decoded size of the document plus every resource, from Resource Timing, after scrolling to the bottom so that lazy content loads. Local serving applies no compression. LCP and long-task time are Chromium figures from one cold load at 1440×900 on a local server. Read them as relative sizes, not field data.

| Page | Weight | LCP | CLS | Long tasks |
|---|---:|---:|---:|---:|
| product-showcase | 62 KB | 128 ms | 0.000 | 0 ms |
| operations-dashboard | 54 KB | 76 ms | 0.178 (see note) | 0 ms |
| congress-app | 66 KB | 80 ms | 0.000 | 50 ms |
| procedural-motion | 38 KB | 44 ms | 0.000 | 0 ms |
| watch, conventional | 119 KB | 60 ms | 0.000 | 0 ms |
| watch, polished-generic | 125 KB | 80 ms | 0.018 | 0 ms |
| ops, conventional | 15 KB | 32 ms | 0.037 | 0 ms |
| ops, polished-generic | 17 KB | 36 ms | 0.031 | 0 ms |
| experiments/meridian-type | 111 KB | 40 ms | 0.000 | 0 ms |

The watch baselines and the experiment each carry a 104 KB raster of the watch. The engine's watch page draws its watch in SVG and weighs less overall. LCP, CLS and long-task figures come from an earlier pass; an earlier weight column that missed image bytes was replaced.

**Correction on the dashboard's CLS.** An earlier version of this report called the 0.178 reading unconfirmed, because six traced reloads did not reproduce it. That conclusion was wrong. A dedicated e2e test (CLS for every demo at 375 and 1440 px) reproduced 0.178 at 1440 px every time: the empty shell painted before the script rendered the data. The script now loads with `defer blocking="render"`, every demo measures under 0.1, and the test guards it in CI.

### Static audit (`creative audit`)

The audit's ceiling is the highest level the code evidence allows, not a quality score. Next to it is the author's own judgment of the rendered page, recorded in each `creative-direction.json` as `ambition.assessed`.

| Demo | Verdict | Verified strengths | Machine ceiling | Author's judgment |
|---|---|---|---|---|
| product-showcase | decisions verified | 3 decisions verified, concept, brand palette, token system, type system (8 steps), motion craft, interaction states, authored assets (12 SVG) | 4 art-directed | 4 |
| operations-dashboard | decisions verified | 3 decisions verified, concept, brand palette, 3 rendered anchors, token system, type system (4 steps), interaction states | 4 art-directed | 3 |
| congress-app | decisions verified | 3 decisions verified, concept, brand palette, 1 rendered anchor, token system, motion craft, interaction states, authored assets (20 SVG) | 4 art-directed | **2** |
| procedural-motion | decisions verified, with one justified exception | 3 decisions verified, concept, brand palette, 2 rendered anchors | **1 functional** | 4 |

The machine ceiling and the human judgment disagree in both directions:

- **Congress app (ceiling too high).** The audit sees tokens, states, focus styles and verified decisions. It cannot see that the overall look is a familiar app pattern.
- **Procedural motion (ceiling too low).** Its craft lives in canvas code that a static scan cannot read.

This is why the engine never assigns the top levels automatically. Evidence can rule a level out, but it cannot confirm one.

## 2. Creative review of the four demos (judged)

Screenshots are in `docs/screenshots/*-{desktop,mobile}.png` and the contact sheets in `docs/media/`. Each verdict below lists what works, then what does not.

### Product showcase: Corvane "Meridian" watch

- **Concept and identity: strong.** One idea runs through the page. The name refers to the line a star crosses at the highest point of its night. A hairline meridian crosses the hero, the caption defines the word, and the dial carries it. Night blue and brass come from the dial and the movement.
- **Composition and typography.** An old-style serif, set large and alone, against a centred, cropped watch and strap. The specification line is in brass italic. The hierarchy is clear at both widths.
- **Assets and materials.** The watch is authored SVG, with sunburst guilloché, faceted indices and lume. That makes it the strongest asset across the demos.
- **Motion.** The exploded movement is driven by scroll and has a purpose: it shows the six layers the copy describes. Reduced motion gets a static stack.
- **Weaknesses.**
  - Dark luxury with gold accents is itself a convention of watch marketing. The page executes it with care but does not escape it.
  - The hairline crossed the hero copy on phones until this phase (now fixed).
  - Accessibility, responsive behaviour and performance pass the floor checks.

### Operations dashboard: Rivergate Water

- **Concept.** A schematic print for a water network. Panels carry sheet codes (A1, A2, B1, B2), and warm hues mean status only.
- **Information design: the demo's main strength.**
  - Severity is encoded by shape and line pattern (hatched, solid, dashed) as well as colour.
  - The reservoir chart labels its operating band and alarm lines, gives a text summary, and offers the hourly readings as a table.
  - The sortable table shows its sort state.
- **Rhythm.** Dense but legible. A KPI strip leads to two working panels and then two tables.
- **Weaknesses.**
  - Visually restrained to the point of being ordinary at a glance. That restraint is deliberate, but a casual viewer could mistake the page for a competent template.
  - The KPI tile row is the standard pattern.
  - On phones the alarm list pushes the chart a long way down. Consider a jump bar.

### Congress app: Atlantic Cardiology Congress

- **Product reasoning: good.**
  - The venue time zone is stated on every schedule view.
  - Coral is reserved for live sessions.
  - Track markers differ by shape (dot, square, triangle, diamond).
  - Session cards show the time remaining. The map preview gives walking time and step-free access.
- **Typography.** Platform system type, large enough to read at arm's length. This is a defensible choice for a phone used while walking between rooms.
- **Weaknesses.** This is the least distinctive demo.
  - Pills, rounded cards and a bottom tab bar are the most familiar app vocabulary there is.
  - The mark is a stock pulse glyph.
  - The identity comes from the content, not the form.
  - It meets the requirements (level 2, polished) but does not reach the target of 3. It is the clearest example of an engine-guided result that is correct and still generic in its form.

### Procedural motion: Isobar Type, "Contour"

- **Concept: the most original of the four.** The letterforms are landforms. ISOBAR rises out of a noise terrain as marching-squares contours, holds for one beat, then erodes.
  - The layout reads as a survey sheet, with a monospace legend, tick marks and sheet labels.
  - A single vermilion overprint strikes on beats 1 and 5.
  - The glyphs and the label lettering are original geometry; no font is drawn.
- **Motion has a purpose.** Motion is the whole piece. It runs as a 4-second loop at 120 BPM, timed to the beat, and each frame can be scrubbed and reproduced (pixel hashes match from run to run).
- **Weaknesses.**
  - The rounded letter shapes are close to a common "bubble" display style.
  - At phone width the 13 contour levels crowd together into texture.
  - The cream surface is a default, accepted here as a recorded exception.

## 3. Three-level comparisons (judged, with measured audit)

![Watch launch page at three levels: conventional white page, polished dark page with gradient text and pills, and the engine version with a serif, brass and the strap.](evaluation/watch-levels-desktop.png)

![Operations dashboard at three levels: conventional light dashboard, dark glass dashboard, and the engine version with sheet codes, shape-coded status and labelled alarm bands.](evaluation/ops-levels-desktop.png)

The middle version in each sheet is deliberately the generic look tools tend to produce; it is the baseline, not a mistake. Mobile sheets: `docs/evaluation/{watch,ops}-levels-mobile.png`. Single captures are named `{watch,ops}-{1,2,3}-*.png`.

Each brief was built at three levels:

1. **Conventional:** a careful default build.
2. **Polished-generic:** the attractive, current look that tools tend to produce.
3. **Engine-guided:** the demo.

The levels share:

- the same copy, data and requirements
- the same watch asset (`comparisons/shared/meridian.webp`, captured from the demo watch) and the same shared form and data scripts
- the same accessibility floor

The baselines were not sabotaged. Both pass the floor checks, and the polished level had its contrast fixed.

### Watch brief

| Level | Audit verdict | Judgment |
|---|---|---|
| 1 Conventional | no generic combination, ceiling 1 | Clean, honest and usable. A white page, blue buttons and feature cards. It reads as any product. |
| 2 Polished-generic | **generic combination** (gradient text, reveal on every section, pill eyebrow, default typeface) | Attractive and competent. Purple-to-magenta gradient text, chips and glass. It could sell any premium product, which is the problem. |
| 3 Engine-guided | decisions verified, ceiling 4 | Specific to this watch: a serif, brass, the strap, the meridian line and the caption that defines the name. |

**Gain:** identity. The engine version is the only one that could not be moved to another brand by swapping the logo.

**Disclosure:**

- Levels 1 and 2 use a raster watch without the strap, while the engine demo has extra authored SVG detail and the strap. Part of the visible gap comes from those assets, not from the direction.
- The engine level also has the exploded-movement scene, which the baselines do not.

### Operations brief

| Level | Audit verdict | Judgment |
|---|---|---|
| 1 Conventional | no generic combination, ceiling 1 | **Usable.** Clear alarms, a readable chart and a plain table. An operator could run a shift on it. |
| 2 Polished-generic | review (default typeface only) | Dark glass panels and green pill deltas. It looks modern but has lower density, and the contrast on secondary text is the weakest of the three. |
| 3 Engine-guided | decisions verified, ceiling 4 | Status shown by shape as well as colour, sheet codes, labelled alarm bands, reservoir tabs, axis times and sortable columns. |

**This is the case where the engine adds the least.** The conventional dashboard is already fit for purpose. The engine's gain is in information design rather than look: redundant status encoding, labelled thresholds and a text alternative.

**Disclosure:**

- The engine version has more features (reservoir switching, sorting, the crew states). Its budget was not equal.
- The audit missed the polished level's glow filter and radial gradients. It flagged only the default typeface. That is a measured blind spot.

### Limits of the comparisons

- One author built all three levels, knowing which was which.
- Nobody ranked them blind.
- There are only two briefs.

Treat the comparisons as illustrations of what the engine changes, not as proof that it is better.

## 4. Verification gaps

### The congress-app flake

**Root cause found.** axe could run during the entrance fade (220 ms). It then measured partly transparent text at contrast ratios of 3.6–4.2:1, on 5–16 nodes.

**Fix.** A `settle()` helper now waits for finite, time-based animations before any measurement. It skips scroll-driven ones, which never finish.

**Evidence:**

- Before the fix, stress runs failed intermittently: 1 of 92, then 5 of 92.
- After it, three stress rounds (4 workers, each test repeated 4 times) passed 92 of 92 each: 276 runs, 0 failures.

**Not proven.** The original CI failure was reported under the overflow test and was never captured, so it is not proven to have the same cause. Overflow failures now record which elements overflow. Retries remain 0, and traces and screenshots are kept on failure. No timeouts were raised.

### Skipped tests

| Test | Count | Class | Reason |
|---|---:|---|---|
| Screenshot capture | 4 | Optional by design | Runs only with `CAPTURE_SHOTS=1`; it produces docs images, not assertions |
| Visual regression | 4 on Windows and macOS, 0 on Linux | Platform-dependent | **Linux baselines are now committed** (from `visual-baselines.yml` run 50493812846, reviewed by eye) and the checks pass in CI. Other operating systems have no baselines, so the checks skip there |
| Claimed-decision checks for the dashboard and motion demos | 0 (was 2) | Missing coverage | **Resolved this phase**: rendered anchors were added and the tests now run |

### Cross-platform reproducibility

- **Local result.** Procedural-motion frame hashes at five times are identical from run to run on Windows.
- **CI.** The `frames` job renders the same frames on Linux, Windows and macOS, and `frames-compare` diffs them. **Verified in Actions** (runs 50492399812, 50494571219, 50496258323): hashes were identical on all three at all five sample times, under Chromium 161 with software raster. That does not prove GPU raster or other browsers.
- **Install.** The packed-tarball install smoke test (`scripts/smoke-install.mjs`) passes in CI on Linux, Windows and macOS, Node 22 and 24.

## 5. What this evaluation cannot tell you

- **Whether the engine helps other people.** The demos were made by the same agent that wrote the guidance.
- **Holdout routing accuracy.** It is 86% on 17 sealed scenarios. The same author wrote the scenarios and the router, so that figure is optimistic.
- **The hero eyebrow on the polished watch was found by the author's own grep, not by the engine.** The audit learned the pattern afterwards.
- **Field performance.** The figures above come from one local machine.
