# Contour: art direction

A 4-second seamless loop for Isobar Type, a fictional type foundry. Route: `motion-graphics`, task `motion-production`, intensity 5 (experimental), production motion profile (see `route.json`).

## Governing idea

**Letterforms are landforms.** The word ISOBAR is not placed on top of a map. It is part of the ground. The type is an elevation field. It rises out of moving terrain as six mesas, holds for one beat, and erodes back into open ground. Every line on screen is an isoline of one scalar field, so the letters and the landscape are made of the same material.

Three words: **surveyed, tectonic, exact.**

## Typography

- **Display (in the film):** six original geometric letterforms (I, S, O, B, A, R) built from rounded rectangles minus counters, defined in `app.js`. They are not a font, so the mask is identical on every operating system. The type is never shown as type. It is drawn into an offscreen mask, blurred, and read only through its contours. Broad stems (about 75 px at 1080) leave room for four to six contours on each slope. Setting ISO over BAR, flush left, makes the letters large enough for the slopes to carry them.
- **Page:** the heaviest system grotesque (`"Arial Black"`, then Helvetica and Liberation fallbacks) for the single `h1`, matching the film's weight. A neo-grotesque stack for reading text. A monospace stack (`ui-monospace`, SF Mono, Cascadia Mono, Consolas, Liberation Mono) for specs and readouts on the page: the cartographer's voice. Inside the film, the sheet labels use a single-stroke plotter alphabet drawn as polylines, like a survey lettering guide. The page has no eyebrow kicker above the headline. The tagline opens the concept sentence, and the sheet labels sit in the masthead and the canvas corners like a map legend. All fonts are system fonts; there are no web fonts.

## Colour roles

| Role               | Hex       | Use                                                                                         | Contrast on paper                     |
| ------------------ | --------- | ------------------------------------------------------------------------------------------- | ------------------------------------- |
| Paper              | `#EEE7D8` | ground of the film and the page                                                             | n/a                                   |
| Ink                | `#161512` | every contour, all text                                                                     | 14.83:1                               |
| Ink 2              | `#5E584C` | secondary labels                                                                            | 5.73:1                                |
| Vermilion          | `#C23A17` | beat accents only: the beat-1 datum line, the beat-5 letter rim, the active accent beat pip | 4.36:1 (non-text marks, at least 3:1) |
| White on vermilion | `#FFFFFF` | numeral in the active accent pip                                                            | 5.37:1                                |

**Why paper, and not white or a dark ground.** The tone is a material reference, not a mood. Survey quadrangles and plotter sheets are printed on unbleached, slightly warm map stock. Black contours with one red survey overprint is the vocabulary of printed topographic maps. A cool white made the lines read as screen UI. A dark ground turned the contours into a neon wireframe, which is the generic glow aesthetic this piece bans. The brief fixed the hex `#EEE7D8`. What keeps it specific rather than "tasteful beige" is that everything around it is cartographic: one ink, one overprint colour, tick marks every 60 px, and corner sheet labels. There are no gradients, shadows or tinted cards. Any of those would turn it back into decorative cream.

**One accent, held for exactly one beat.** Vermilion appears only on the downbeat of each bar. On the next beat it cuts back to ink: a cut on the grid, not a fade.

## Motion character

The ground moves like weather: slowly, and all the time. The type moves like geology: it rises, holds and erodes.

- **Terrain:** four octaves of seeded value noise. Two layers circle in opposite directions at phase `2πt/4`, so the ground morphs instead of panning, and t = 4 returns exactly to t = 0. A tanh soft clamp keeps the ground free of flat terraces.
- **Contour tick:** on every beat the iso-levels step half a level, with a 160 ms exponential ease-out. Eight steps make 4 levels, exactly one index-contour period (every 4th line is heavier). Frame 120 is therefore identical to frame 0.
- **Uplift (beats 3–4):** a critically damped spring (ω = 5), normalised to land exactly on beat 5, with no overshoot.
- **Hold (beat 5):** ISOBAR is resolved and its rim contour strikes vermilion.
- **Erosion (beats 6–8):** low terrain eats into the letter mass first, so the letters break into islands. Meanwhile the mesas sink on a slower spring that starts at rest, so the hold reads as still.

| Beat | Time      | Event                                     | Meaning                    |
| ---- | --------- | ----------------------------------------- | -------------------------- |
| 1    | 0.0 s     | The datum index contour strikes vermilion | The survey begins          |
| 2    | 0.5 s     | Open ground; contours tick                | Unmapped land              |
| 3–4  | 1.0–2.0 s | Letters rise as mesas                     | Type emerges from the land |
| 5    | 2.0 s     | ISOBAR resolved; rim contour in vermilion | The name, surveyed         |
| 6–7  | 2.5–3.5 s | Erosion into islands                      | Type returns to land       |
| 8    | 3.5 s     | Plain terrain, then loop to beat 1        | The cycle closes           |

**Signature moment:** t = 2.00 s. Six letter-mesas are outlined by packed ink contours, with one vermilion rim. This one frame is the poster, the `?still=1` frame and the reduced-motion frame.

## Construction

- The field is `H = T·(1 − 0.62k)·(1 − 0.78·k·M) + 0.96·k·M`. T is the terrain, k is the uplift envelope, and M is the text mask, precomputed once and blurred with three box-blur passes (σ ≈ 15 px). Marching squares runs on a 181×181 grid of 6 px cells, with 13 levels across the unit range. Saddle cells are resolved by their centre value.
- Segments go into three preallocated `Float32Array`s: thin (0.9 px), index (1.9 px) and accent. Each frame strokes three paths.
- Determinism: a mulberry32 PRNG with a fixed seed, run once at load. Rendering never calls `Date.now`, `performance.now` or `Math.random`, and carries no state between frames. Time is wrapped and snapped to 1 ms, so `seek(t)` and `seek(t + 4)` are bit-identical.
- Contract: `<canvas id="stage">` at 1080×1080 logical pixels. The backing store is multiplied by devicePixelRatio (capped at 2) for display only. The page exposes `window.DURATION = 4`, `window.FPS = 30`, `window.seek(t)` (synchronous, returns nothing) and `window.ready = true`.

## Banned moves

Glows, particles, bouncy or elastic easing, crossfades, decorative gradients, drop shadows, neon on dark, a second accent colour, linear noise drift (it would break the loop), type that exists only as a blur, and the eyebrow-over-headline hero.

## How the route informed the choices

- `methodologies/procedural-motion-engineering` and `workflows/produce-motion-graphics`: concept, then constraints, beat storyboard, a contact sheet (one frame per beat, reviewed before any UI work), `seek(t)` and QA.
- `motion/deterministic-rendering`: seeded randomness, no wall clock, closed-form springs instead of integration, out-of-order seek checks.
- `motion/audiovisual-sync`: at 120 BPM and 30 fps a beat is exactly 15 frames. Major events land on the bar downbeats (beats 1 and 5); the contour tick is the secondary event on every beat.
- `motion/kinetic-typography`: the word is fully legible from about 1.8 s to 2.6 s, which exceeds its reading budget. The unit of motion is the whole word, which rises as one landmass. The canvas has `role="img"` with a full description, and the headline and copy are real DOM text.
- `styles/topographic-lines`: index contours, spacing that varies with slope, closed peaks and lines that never cross. The module's recommended intensity is 1–3; this piece goes above that on purpose, because here the contours are the subject, not background texture.
- `methodologies/creative-constraints`: two inks on paper, one typeface per role, and the banned list above.
- `motion/reduced-motion`: nothing autoplays. The page shows a composed static frame at t = 2.0, and Play, the beat steppers and the scrubber all stay available.

## Trade-offs

- 6 px cells keep a frame at about 5 ms (average of 60 seeks in headless Chromium). The cost is slightly faceted curves under close inspection. Segments are drawn individually with round caps rather than joined into polylines.
- Frames contain no system text: letterforms and labels are geometry, so a given Chromium version renders the same frame on Windows, macOS and Linux (an e2e test hooks `fillText`, `strokeText` and `measureText` and requires zero calls). Pin the Playwright version to keep the rasteriser fixed. Different GPU back-ends can still differ in antialiasing by a few pixel values, so final masters should be rendered on one machine.
- The canvas corner labels are decorative at mobile sizes. The same information is available as DOM text.

## Acceptance criteria and verification

| Criterion                              | How it was verified                                                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| The same t always gives the same frame | Headless: `seek(2.5)`, `seek(0.3)`, `seek(2.5)` give identical `toDataURL()` output                                   |
| The loop is seamless                   | `seek(0)` equals `seek(4)`, and `seek(6.5)` equals `seek(2.5)`. Phase and terrain are periodic by construction        |
| No popping or single-frame flashes     | Contact sheet of all 8 beats plus t = 0.3 and 0.45. Accent cuts happen only on beat boundaries and hold for 15 frames |
| Playback is smooth                     | About 5 ms per `seek` at 1080, against a 33 ms budget                                                                 |
| Reduced motion and `?still=1`          | No rAF loop starts, and the t = 2.0 frame is drawn once                                                               |
| Offline and accessible                 | The Playwright demo suite: overflow at 320, 375 and 1440 px, visible focus, axe, reduced motion, screenshots          |
