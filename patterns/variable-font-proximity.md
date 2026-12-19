---
id: patterns/variable-font-proximity
type: pattern
title: Variable-font proximity type
summary: "Letters respond to the pointer by moving along variable-font axes (weight, width, slant), so a headline swells and leans where the visitor's attention is. Typography itself becomes the interface."
related: [techniques/variable-fonts, motion/kinetic-typography, disciplines/typography, motion/reduced-motion]
categories: [portfolio, marketing, event-platform, motion-graphics, storytelling]
avoid: [dashboard, saas, desktop-app, ai-assistant, ecommerce]
intensity: [3, 5]
keywords: [variable font, type foundry, type designer, font variation, text pressure, proximity type, responsive weight, axis animation, wght axis, wdth axis, type reacts to cursor, typographic interaction]
cost: low
material: []
composition: monumental-type
motion_language: pointer-reactive
a11y_risk: medium
conflicts: [patterns/image-filled-type-displacement]
uses: [techniques/variable-fonts, motion/kinetic-typography]
stack: [variable font (wght, wdth, slnt or ital axes), css font-variation-settings, requestAnimationFrame]
typography: "A variable family with wide axis ranges; one line of display type where each letter is its own span, plus a plain-text copy for assistive technology."
assets: "A licensed variable font file with the needed axes, subset to the letters used, served locally."
tradeoff: "Cheap and expressive, entirely in type; the font license and axis range decide what is possible, and the effect means nothing on touch screens."
verification: studied
sources: ["source|DavidHDev/react-bits@14b5503:src/content/TextAnimations/TextPressure/TextPressure.jsx (per-letter distance mapped to wght, wdth, ital; idle stop; reduced motion)|MIT+Commons-Clause (study only)|2026-12-19", "source|DavidHDev/react-bits@14b5503:src/content/TextAnimations/VariableProximity/VariableProximity.jsx (radius falloff between two variation settings)|MIT+Commons-Clause (study only)|2026-12-19", "source|motionsites-web-builder@1.0.0:references/techniques/INDEX.md (editorial mega type add-on)|no-license-study-only|2026-12-19"]
---

# Variable-font proximity type

## Concept and effect

A display line is split into letters, and each letter's position on a variable font's axes depends on its distance from the pointer: close letters grow heavier, wider or more slanted, distant ones return to rest. Moving the mouse across the headline makes a wave of weight travel through it. Nothing is drawn or animated in the usual sense; the font's own design space is the animation. The effect is intimate and typographic: the page seems to lean toward the visitor.

A related, non-pointer variant drives the same axes from time (a slow breathing loop), scroll position, or audio level (see [[patterns/voice-reactive-surface]]).

## Creative rationale

Use it when typography is the brand: a type foundry, a design festival, a studio whose work is lettering, a magazine identity. The interaction demonstrates the very thing being offered (a living typeface) instead of decorating around it. It also suits briefs that need expression without imagery, since it costs one font file and no media.

It is wrong when the words must be read calmly (body copy, product information), when the font is not genuinely variable across a wide range, or on interfaces primarily used on touch devices, where there is no hover to respond to.

## Visual anatomy

- One line (two at most) of display type at 8–20vw.
- Each letter in its own inline-block span with `font-variation-settings` written per frame; the line's container has a fixed height so swelling letters never push layout.
- A falloff radius (roughly one to two letter widths) defining how many letters react at once.
- Optional colour shift on the most affected letters, used sparingly.
- A resting state that is itself well set (the effect is a modulation of good typography, not a rescue for weak typography).

## Implementation

Measure each letter's centre once (and on resize) rather than every frame. On `pointermove`, store the pointer position; in one `requestAnimationFrame` loop, compute each letter's distance, map it through a falloff (linear, or smoothstep for a softer edge) to a value between 0 and 1, and interpolate each axis between its rest and peak values: for example weight 300→900, width 75→125. Write the result as `font-variation-settings: 'wght' W, 'wdth' D`. Smooth the pointer position over time so the wave flows rather than jumps, and stop the loop once all values settle (count idle frames), restarting on the next pointer move. Pause when the element is off screen (IntersectionObserver) or the tab is hidden.

Width changes alter letter advance and can make the line wider than its box: either constrain the width axis, or let the line breathe inside generous side space and check for overflow at the peak state.

## Assets

A variable font whose license allows web embedding and whose axes cover the range you need (many families offer weight only; width and slant ranges vary widely). Subset it to the characters used in the display line to keep the file small, serve it locally, and set `font-display: swap` with a fallback whose metrics are close, to avoid a jump. Without a suitable font, choose another pattern; faking axes with `transform: scale` distorts letters and reads as cheap.

## Motion and interaction

Pointer proximity on desktop, with eased following. Optional idle animation: a slow wave that runs only when the pointer is away, and stops entirely under reduced motion. A click can send a ripple (an expanding ring of influence) for a single moment of delight. Never let the effect continue running at full rate when nothing is happening.

## Responsive alternatives

On touch devices, switch to a scroll-driven version (letters swell as the line crosses the viewport centre) or a single on-load sweep, then rest. On narrow screens reduce the falloff radius proportionally and check that the peak width still fits.

## Accessibility and performance

- Splitting a word into letter spans breaks how screen readers announce it: hide the spans with `aria-hidden="true"` and provide the word once as real text (visually hidden) or as the element's accessible name.
- Reduced motion: show the resting typography, with no idle wave and no pointer response, or a single static emphasis.
- Performance: variation changes trigger text re-shaping; keep the reacting line short (under about 20 characters) and update only letters whose values changed.

## Failure modes

- **Layout jitter**: swelling letters push neighbours and the whole line wobbles; fix the line box and constrain the width axis.
- **Fake axes**: a static font scaled with transforms.
- **Always running**: an idle loop that burns battery when nobody is interacting.
- **Unreadable peak**: maximum width plus maximum weight produces illegible blobs; tune the peak, not just the rest.
- **Wrong context**: proximity type on a pricing table or form label.

## Prompt fragments

- "Split the display word into letter spans (aria-hidden) and keep the word as visually hidden text. Map each letter's distance to the smoothed pointer through a smoothstep falloff of 1.5 letter widths to weight 300→850 and width 85→115."
- "Run one rAF loop that stops after 60 idle frames and restarts on pointermove; pause off screen."
- "On touch, letters swell once as the line crosses the viewport centre; under reduced motion, show the resting setting only."
- "Acceptance: at peak, the line never exceeds its container and nothing below it moves."

## Provenance

Studied (source read in full, not copied; React Bits is MIT with the Commons Clause, so its code cannot be redistributed): TextPressure maps each character's distance from the pointer to weight, width and italic values, runs its loop only while values change, pauses when invisible, honours reduced motion and adds click ripples; VariableProximity interpolates between two `font-variation-settings` strings within a radius using linear, exponential or Gaussian falloff. The MotionSites technique index frames large type as architecture in editorial layouts. The touch alternative, the layout-jitter fix and the context rules are our synthesis.
