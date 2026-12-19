---
id: patterns/contour-generated-typography
type: pattern
title: Typography generated from contours
summary: "Letterforms are not set but computed as iso-lines of a field (terrain, heat, pressure) in which the word is a raised region, so the type emerges from and dissolves back into a map. Data and lettering become one drawing."
related: [styles/topographic-lines, methodologies/procedural-motion-engineering, motion/deterministic-rendering, techniques/canvas-2d, motion/audiovisual-sync]
categories: [motion-graphics, portfolio, storytelling, event-platform, marketing]
avoid: [dashboard, saas, desktop-app, ai-assistant, ecommerce]
intensity: [4, 5]
keywords: [contour type, marching squares, iso lines, topographic lettering, generative type, field typography, terrain letters, procedural lettering, isobar, heat map type]
cost: medium
material: [technical, print]
composition: spatial-canvas
motion_language: time-sequenced
a11y_risk: medium
conflicts: []
uses: [styles/topographic-lines, methodologies/procedural-motion-engineering, motion/deterministic-rendering, techniques/canvas-2d]
stack: [canvas 2d, marching squares, value noise, deterministic seek(t) renderer]
typography: "The word is a field, so letter design means shaping a blurred mask; labels use a plotter-style stroke font or monospace, never system text inside the canvas."
assets: "An original glyph mask (drawn geometry, not a font) and a seeded noise function; nothing photographic."
tradeoff: "Unmistakably original and data-native; demanding to make readable, and meaningless without a concept that links the word to the field."
verification: synthesized
sources: ["own|examples/procedural-motion (ISOBAR: marching squares over value noise plus a blurred glyph mask, 120 BPM deterministic loop, cross-OS identical frames)|MIT|2026-12-19", "own|methodologies/procedural-motion-engineering|MIT|2026-12-19"]
---

# Typography generated from contours

## Concept and effect

A scalar field (a terrain, a pressure map, a heat distribution) is drawn as contour lines, like a survey map. Hidden in the field is the word: its letters are raised regions, so where they are, the contour lines bunch and trace their outlines. Change the field over time and the word rises out of open ground, holds as a set of plateaus, then erodes back into terrain. The type is never placed; it is *found* in the data. Readers see a map first and a word a moment later, and that delay is the piece.

## Creative rationale

Use it where the subject is measurement, landscape, weather, cartography, sound pressure or any field-like data, and where the word itself names that subject (a weather service, a mapping studio, a type foundry's specimen, an event about climate or geography). The pattern unites what most designs keep separate: information graphics and lettering. It is an art-directed piece for intensity 4–5, typically a title sequence, a specimen, a motion study or a single hero.

It needs a concept link. Contour lettering spelling an unrelated product name is a visual trick, not a pattern.

## Visual anatomy

- **Field**: value noise or a data grid, low frequency, gently animated.
- **Glyph mask**: the word drawn as filled geometry, blurred so its edges become slopes rather than cliffs.
- **Combination**: field plus mask × lift, where lift moves from 0 to 1 and back over the loop.
- **Contours**: 8–15 levels, thin lines; one accent level (for example the rim of the letters) in a single overprint colour.
- **Legend**: sheet labels, ticks and readouts set like a printed map, drawn as strokes so the whole frame is deterministic.

## Implementation

Rasterise the word mask once into a grid at the contour resolution (cells of 4–8 px) and blur it (a box blur run two or three times approximates a Gaussian). Each frame, compute the field at every grid node (value noise seeded once), add the mask scaled by the current lift, and run marching squares for each contour level, interpolating edge crossings for smooth lines. Draw all segments of one level in a single path. Use a pure function of time (`render(t)`) with no `Math.random()` calls inside, so any frame can be rendered on demand and exported frame by frame ([[motion/deterministic-rendering]], [[methodologies/procedural-motion-engineering]]).

Draw labels with your own stroke geometry or a canvas-free overlay: system text rendered into canvas differs between operating systems and breaks pixel-identical output.

## Assets

An original glyph set drawn as geometry (rounded rectangles and arcs are enough for a display word) so the result does not depend on a font license or a font being installed, and a seeded noise implementation. Optional: real elevation or weather data instead of noise, which makes the concept literal.

## Motion and interaction

Time-sequenced to a beat: open ground on the downbeat, the word rising on a critically damped spring over two beats, a hold as plateaus, then erosion. An accent level strikes the beat. Scrubbing (a time slider, beat buttons) lets visitors explore and lets the piece be rendered to video. The loop must be seamless: field and lift both return to their starting values.

## Responsive alternatives

On phones, increase the cell size (fewer nodes), reduce the number of levels, and make the word occupy more of the frame: dense contours at small sizes turn into texture and the word disappears. Offer a static poster frame chosen at peak legibility.

## Accessibility and performance

- The word and its meaning must exist as text outside the canvas (heading and description), since the canvas is an image.
- Reduced motion: show the peak-legibility frame still, with play controls available but not autoplaying.
- Contrast: line colour against ground at normal line widths must remain visible; the accent colour needs a non-colour cue (heavier line) as well.
- Cost: proportional to grid nodes × levels; a 6 px grid on a 700 px square at 13 levels runs comfortably on a laptop; halve the work on phones.

## Failure modes

- **Illegible peak**: the word never reaches enough lift for its outline to close; tune lift and blur until the peak frame reads instantly.
- **Concept-free trick**: contours spelling a word unrelated to fields or maps.
- **Non-deterministic frames**: random calls or system text inside the renderer, so exports differ between machines.
- **Texture soup on phones**: too many levels at small sizes.
- **Seam**: the loop's last frame differs from its first.

## Prompt fragments

- "Draw ISOBAR as original rounded geometry into a mask grid with 6 px cells, blur it three times with a box blur, and add it to seeded value noise scaled by a lift that rises 0→1 over beats 3–4 on a critically damped spring and erodes over beats 6–8."
- "Run marching squares at 13 levels with interpolated crossings; the rim level is drawn in vermilion only on beats 1 and 5."
- "render(t) is pure: no Math.random, no fillText; labels are stroke-drawn. Exported frames must hash identically on every OS."
- "Acceptance: the beat-5 frame reads as the word to a first-time viewer within one second."

## Provenance

Synthesized from this repository's own reference implementation, `examples/procedural-motion`, whose frames are covered by determinism tests and were rendered pixel-identical on Linux, Windows and macOS in CI (run 50494571219, Chromium 161, software rasterisation), and from the procedural-motion-engineering methodology. No external implementation of contour typography was studied in this pass, so the pattern is marked synthesized. The readability failure mode and the phone rules come from reviewing the demo's own screenshots.
