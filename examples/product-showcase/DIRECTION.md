# Meridian — art direction

A fictional launch page for **Meridian**, a hand-assembled mechanical chronometer from the fictional **Atelier Corvane** (Val de Lune). Route: `ecommerce`, intensity 4 (cinematic), motion profile `expressive`, prompt pattern `templates/prompts/product-showcase`.

## Governing idea

**A nocturnal observatory.** A meridian is the line a star crosses at the highest point of its night. The page is built on that line: a brass hairline runs vertically through the centre of the hero watch, two declination circles ring it, and in the exploded view the same line becomes the scroll-progress gauge. The object owns all the colour. The interface stays as dark and quiet as an observatory at night.

**Three words:** nocturnal, horological, exact.

**Statement:** Meridian is sold by showing how it is made. The page persuades, with one signature moment: the watch comes apart layer by layer as you scroll, from the sapphire down to the signed case back, while each layer is named and numbered. Everything else is restrained. There is an editorial serif, small-caps labels, tabular figures and hairline rules. Brass marks importance. One cool lume green marks the single thing that runs out. The buy path (price, CTA, availability) is visible in the first viewport at 375 px and stays in the masthead in every section.

## Typography

- **Display and text:** `"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif`. This is an old-style serif with calligraphic stress, the voice of an engraved case back. Display uses `clamp(3.4rem, …, 9rem)`, line-height 0.92 and −0.03em tracking. H2s mix roman and an italic brass clause ("Six layers, _one pair of hands._").
- **Labels:** the same serif in `font-variant-caps: all-small-caps`, tracked 0.12–0.16em. These are the eyebrows, nav, legends and table headers.
- **Figures:** a system sans (`ui-sans-serif, system-ui, "Segoe UI", Roboto…`) with `tabular-nums lining-nums` for prices, specs and quantities. Mono (`ui-monospace, "Cascadia Mono", Consolas…`) is used only for the layer numerals and magnification marks, as an instrument-readout voice.
- **Scale:** a perfect fourth anchored on 1.0625rem body (label 0.8125 → body 1.0625 → lede ~1.4 → h3 1.375 → h2 up to 3.75 → display up to 9rem). Measure is capped at 34ch for the lede and 46ch for captions (`disciplines/typography`).

## Colour roles (all text pairs measured, WCAG 2.2)

| Role                                 | Hex                   | On `--night` #0a0e17       |
| ------------------------------------ | --------------------- | -------------------------- |
| Night (ground, 70%+ of the page)     | `#0a0e17`             | —                          |
| Ink (primary text)                   | `#ede6d6`             | 15.5:1                     |
| Ink-2 (secondary text)               | `#bdb4a2`             | 9.4:1                      |
| Ink-3 (fine print, table headers)    | `#958d7c`             | 5.9:1 (5.6:1 on `#10151f`) |
| Brass (labels, rules, accents)       | `#c9a35c`             | 8.2:1                      |
| Brass-hi (italic clause, focus ring) | `#e6c98a`             | 12.0:1                     |
| CTA text: night on brass             | `#0a0e17` / `#c9a35c` | 8.2:1                      |
| **Lume** (the one signal)            | `#8ff0c0`             | 14.1:1                     |

The lume green has one meaning. It is the luminous material on the hands, and in the interface it appears only on the availability dot ("37 of 120 left"). The thing that glows at night is also the thing that runs out. The colours come from the object's materials: blue-black for the night and the Nocturne dial, gilt for the movement and indices, flame-blued steel for the screws, ruby for the jewels. Steel, titanium and red gold reach the page through the variant tokens. There are no decorative gradients. Gradients are used for one job only: rendering metal, glass and the guilloché (`disciplines/color`: one role per colour).

## The watch drawing

Every watch on the page is built from the same inline-SVG `<symbol>`s plus a handful of CSS layers:

- **Dial:** 720-groove sunburst guilloché via `repeating-conic-gradient` (0.5° period) over a key-lit radial base. The centre has concentric azurage. There are 60 minute ticks and 12 five-minute ticks, drawn exactly with one `stroke-dasharray` circle each. Twelve applied gilt batons, doubled at 12. The signature is in the serif.
- **Hands at 10:10:35** (hour 305°, minute 60°, seconds 210°): two-tone faceted dauphine hands with lume inlays, a counter-weighted seconds hand and a gilt cap.
- **Calibre C-21:** gilt plate with perlage, Côtes de Genève bridges (a rotated striped pattern), a polished steel ratchet wheel, a balance with an Archimedean hairspring, six ruby jewels in gold chatons, nine flame-blued screws and an engraved arc.
- **Case:** a polished conic bezel, tapered lugs, a fluted crown at three, and a case back engraved along a `textPath` ("SÉRIE DE 120 · No 037…").
- **One key light, upper left,** across every metal gradient. The hero adds a calf strap that runs out of frame, as in a still-life product shot.

The variant tokens (`data-dial`, `data-case` on `<html>`) recolour the hero, the exploded view and the configurator together, because CSS custom properties inherit into `<use>` shadow trees.

## Motion character

Weighted, precise and reader-controlled (`motion/scroll-choreography`).

- **Signature: the exploded view.** It is scrubbed, never triggered. On desktop a 100svh stage is pinned for 150svh of scroll, inside the pattern's 1.5-viewport cap. On phones only the diagram pins, under the masthead and sized to the remaining height, for about 75svh of scroll; the heading stays above it and the captions follow once it releases. The stack first tilts to an isometric view (0–30%). Then the six layers separate in turn along their own normal in CSS 3D (`perspective`, `preserve-3d`, `translateZ`), crystal first and case back last. A numbered tag counter-rotates to face the camera on each layer. The meridian hairline fills top to bottom as visible progress, and each caption's rule fills as its layer lifts. Caption text is never faded, so it is legible at every scroll position (principle 3).
- **Implementation:** one registered custom property, `@property --p`, drives everything. Inside `@supports (animation-timeline: view())`, `--p` is animated by the section's own view timeline (`contain 0% → contain 100%` for the desktop stage; on phones a named `--x-track` timeline on the diagram's track, `contain 0% → contain 80%`, so the finished diagram holds before the pin releases). Browsers without support get a passive scroll listener that requests one rAF per scroll event and writes `--p`. There is no perpetual loop. `?fallback=1` forces this path for testing.
- **Hero:** a single 1.2 s ease-out settle of the watch. There are no other entrance animations and no fade-up on sections.

## Reduced motion (`motion/reduced-motion`)

Motion is an enhancement. `--p` defaults to `1`, so without JavaScript, under `prefers-reduced-motion: reduce`, with the in-page **Reduce motion** toggle (stored in `localStorage`, `aria-pressed`) or with `?still=1`, the exploded diagram is shown complete and still. Nothing is pinned, every layer is tagged and every caption is present. `app.js` loads in `<head>` and sets `data-motion` and the `still` class before first paint, so the OS setting and the toggle share one code path.

## How the route shaped it

- **core/principles:** identity before aesthetics. Take the logo away and the meridian line, engraved serif and lume signal still belong to this product only. For composition before effects, the asymmetric 5/7 hero still reads in grayscale. For purpose before trends, every effect has a job (the 3D shows the assembly order, which no photograph could).
- **methodologies/art-direction:** the three words and the statement above. Each token cites a material.
- **disciplines/composition-hierarchy:** one focal point per section. Materials use an off-grid 7/5/4 macro arrangement. Specs set a 4/8 head/table split.
- **disciplines/accessibility and responsive-layout:** real radio groups, a live total, a skip link and outline focus rings. Checked at 320, 375 and 1440.
- **prompt pattern product-showcase:** the buyer's questions run in order (what is it → how it is made → what it is made of → numbers → configure and buy). The masthead keeps the buy path one click away. The banned moves are respected.

## Banned moves

Purple or blue UI gradients, glass cards, three-icon feature grids, a centred hero with two pill buttons, uniform large radii (the radius token is 2px), emoji, fade-up on every section, "elevate/unlock/seamless" copy, fake reviews or star ratings, an auto-spinning product, scroll sequences longer than 1.5 viewports, and the price hidden below the fold.

## Trade-offs

- The product imagery is illustration, not photography. The brief requires no binary assets, so the drawing has to carry the craft. At ×14 the macro crops read as precise technical illustration rather than macro photography.
- The concentric azurage at the dial centre can show faint moiré at the smallest watch size.
- Animating a registered custom property runs on the main thread, not the compositor. The DOM is six layers, so the cost is small, and a single source of progress keeps the CSS and JS paths identical.
- On screens narrower than 60rem only the diagram pins. An earlier version did not pin on phones, and the watch separated while half of it was off screen. An e2e test now requires all six layers to be visible at once, for both the CSS and the JavaScript paths.

## Acceptance criteria and verification

| Criterion                                                                                         | How verified                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Price, product image and pre-order CTA visible at 375 px without interaction                      | Screenshot at 375×667 and 390×844: watch, €7,850 and "Reserve a number" are all above the fold; the masthead "Pre-order €7,850" is always visible                                                |
| Cinematic sequence never blocks the purchase path                                                 | The form sits outside the pinned scene; the masthead CTA works from every section; the pin is 150svh and can be scrolled or flung past                                                           |
| Explicit dimensions (CLS < 0.1)                                                                   | Watches are sized by `--w` with `aspect-ratio: 1`; macro SVGs carry `width`/`height`; no images load late                                                                                        |
| Variant selectors keyboard-operable and announced                                                 | Native `<fieldset>` radio groups (arrow keys), `<output aria-live="polite">` total, a `role="status"` confirmation; scripted check: gold + quantity 2 → €43,800, "6 of 20 left", recoloured case |
| Offline, no console errors, no overflow at 320/375/1440, visible focus, axe clean, reduced motion | `npx playwright test --grep "product-showcase"`: 4 passed, 2 skipped (no pixel baseline on this platform; screenshots run separately with `CAPTURE_SHOTS=1`: 1 passed)                           |
| Anti-slop static audit                                                                            | `node bin/creative.mjs audit examples/product-showcase`: 0 errors, 0 warnings, 0 notes, template likelihood low                                                                                  |
| JS fallback path                                                                                  | `?fallback=1` scrolled to mid-scene writes `--p: 0.5000` with no errors                                                                                                                          |
