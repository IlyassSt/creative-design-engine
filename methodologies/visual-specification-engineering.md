---
id: methodologies/visual-specification-engineering
type: methodology
title: "Visual specification engineering"
summary: "Turn a visual intent into a measurable spec: design frame and coordinates, clamp()-based scaling, optical type metrics, asset prep, a z-plan, measured motion, interaction tables and objective acceptance criteria."
tasks: [specify, recreate, design, redesign, motion, refine, review]
keywords: [specification, spec, design frame, clamp, responsive scaling, pixel perfect, measurements, acceptance criteria, pixel diff, z-index, interaction table]
related: [methodologies/procedural-motion-engineering, methodologies/design-critique, methodologies/prompt-engineering, disciplines/optical-alignment, disciplines/responsive-layout, disciplines/typography, disciplines/accessibility, motion/easing-and-springs, motion/scroll-choreography, workflows/generate-specification, workflows/recreate-reference]
---

# Visual specification engineering

A specification is the contract between the person who decided how something should look and the person, or agent, who builds it. Prose like "the headline is big and the image floats" produces a different result every time. A good spec replaces adjectives with coordinates, ratios, curves and tests, so two independent implementations converge and a reviewer can say objectively whether the build matches.

## When to use

- Recreating a reference or a static comp where fidelity matters ([[workflows/recreate-reference]]).
- Handing a design to an agent that will implement it without seeing the original.
- Hero sections, product showcases and editorial spreads where position, scale and overlap *are* the design.
- Motion and scroll choreography, where timing and parallax ratios must be explicit to be reproducible.
- Any review loop that needs an objective pass or fail instead of taste.

Do not over-specify fluid, content-driven interfaces. A data table, a settings form or a long article should be specified with rules (column behavior, spacing tokens, max line length) rather than absolute coordinates. Absolute measurements belong to compositions; rules belong to systems. Mixing them up produces either brittle forms or mushy heroes.

## Process

**1. Fix the reference frame.** Declare one design frame and measure everything against it. A common choice is 1440 by 900 for desktop and 390 by 844 for mobile. State the origin (top-left of the viewport or of the section), the unit (px in frame space) and whether the frame is the viewport or a section. Every coordinate in the spec is then unambiguous: "headline cap-top at y=212, left edge at x=120".

**2. Choose a scaling model per element.** Three models cover most needs:

- *Fixed:* stays the same in px (icons, hairlines, focus rings, body text minimums).
- *Proportional:* scales with viewport width from the design frame. 64 px at 1440 is `64 / 1440 * 100 = 4.444vw`.
- *Clamped fluid:* proportional between two breakpoints, fixed outside them. Derive with the line through two points:

```
slope = (maxPx - minPx) / (maxVw - minVw)
intercept = minPx - slope * minVw
font-size: clamp(minPx, intercept + slope*100 vw, maxPx)
```

For 40 px at 390 and 96 px at 1440: slope = 56 / 1050 = 0.05333, intercept = 40 - 0.05333 * 390 = 19.2. Result: `clamp(2.5rem, 1.2rem + 5.333vw, 6rem)`. Use rem for the min and max so user font scaling still works; a pure vw font size breaks browser zoom and fails WCAG 1.4.4.

**3. Specify type optically, not by box.** Text boxes include line-height padding and side bearings, so aligning boxes misaligns letters. Specify:

- *Cap height and baseline positions*, not box tops. Most sans faces have cap height around 0.68 to 0.72 of font size; measure the actual face. CSS `text-box: trim-both cap alphabetic` (where supported) or a negative margin computed from metrics trims the box to ink.
- *Ink width* for large display lines: the measured distance from the first stem to the last, used to match a reference line length.
- *Optical margin adjustments:* round and pointed letters (O, A, V) overshoot the edge by 1 to 3 percent of size; quotes and hyphens may hang outside the measure. See [[disciplines/optical-alignment]].
- *Tracking per size:* display sizes often need -1 to -3 percent tracking; small caps and labels +4 to +8 percent.

**4. Decide exact versus fluid layout per region.** Write it down: "hero: exact composition, scaled proportionally from 1440 frame between 1024 and 1920, re-composed (not scaled) below 1024. Body: fluid 12-column grid, 72ch max measure." The recomposition below a breakpoint is a separate spec, not an afterthought.

**5. Prepare assets.** For each image or graphic, specify: source resolution (at least 2x display size), crop box in source coordinates, focal point as percentages (for `object-position`), mask shape (SVG path or alpha PNG), format (AVIF or WebP with fallback), and for animation, sprite sheet layout (frame size, columns, frame count, fps). Example: "portrait.avif, 1600x2000, focal 52% 34%, mask: rounded rect r=24 at 1440 frame".

**6. Write the z-plan.** List layers from back to front with their z-index, parallax factor and blend mode. A clear plan prevents the common bug where a sticky header slides under a transformed card.

| Layer | z | Content | Parallax | Notes |
|---|---|---|---|---|
| 0 | 0 | Background field | 0.2 | Static under reduced motion |
| 1 | 10 | Product image | 0.6 | `will-change: transform` only while in view |
| 2 | 20 | Headline | 1.0 | Never overlaps product face |
| 3 | 100 | Navigation | fixed | Creates its own stacking context |

**7. Measure motion.** For every animation: trigger, property, from and to values, duration in ms or scroll distance in px, easing as cubic-bezier or spring (stiffness, damping), delay and stagger. Parallax is a ratio of element travel to scroll travel: 0.5 means 50 px of movement per 100 px of scroll. See [[motion/easing-and-springs]] and [[motion/scroll-choreography]].

**8. Tabulate interaction.** One row per element and state.

| Element | Trigger | Response | Duration | Keyboard | Reduced motion |
|---|---|---|---|---|---|
| Primary CTA | hover | bg darkens 8% L | 120 ms | focus-visible: 2px ring, offset 2 | color only |
| Card | press | scale 0.98 | 90 ms | Enter or Space | none |
| Gallery | swipe | snap to next | spring 0.9/700 | Arrow keys | instant |

**9. State responsive and accessible variants.** Breakpoints, what reflows, what hides (never primary content), minimum touch target of 44 by 44 px, focus order, contrast per color pair, and the reduced-motion version of every animated element.

**10. Write acceptance criteria.** Objective, checkable statements (see Verification).

## Outputs

A spec document (Markdown is fine) with these sections: frame and units, scaling model table, type metrics, layout regions (exact or fluid), asset list, z-plan, motion table, interaction table, responsive and a11y variants, acceptance criteria. For recreation tasks also attach the reference screenshot at frame size and an overlay image with measured guides. Keep values in one place so tokens and code can be generated from them.

## Verification

- **Pixel diff.** Render the build at the frame size with the same content and fonts, then compare with the reference using a perceptual diff (for example Playwright's `toHaveScreenshot` with `maxDiffPixelRatio`). Reasonable thresholds: 0.5 to 1 percent for static recreations with identical fonts; 2 to 4 percent when fonts or images legitimately differ. A diff above threshold is a review trigger, not an automatic failure; inspect the heatmap.
- **Position tolerance.** Measured key points (cap-top of headline, image edges, CTA center) within 2 px at the design frame, within 1 percent of viewport width at other sizes.
- **Scale check.** Screenshot at 390, 768, 1024, 1440 and 1920. Clamped elements hit their min and max at the stated breakpoints.
- **Zoom check.** At 200 percent browser zoom, text grows and nothing is clipped or overlaps.
- **Motion check.** Record the animation; frame-step to confirm durations within 1 frame (16.7 ms at 60 fps) and that the reduced-motion variant shows the final state with no movement.
- **Interaction check.** Walk the interaction table with mouse, keyboard and touch emulation; every row passes.
- **Contrast check.** Every text and boundary pair in the spec meets 4.5:1 or 3:1 as applicable.
