---
id: patterns/image-filled-type-displacement
type: pattern
title: Image-filled type with scroll-linked displacement
summary: "A word is filled with the photograph or footage it names, and scrolling slowly moves or scales the image inside the letters, so the type becomes a window travelling over its subject."
related: [techniques/image-filled-typography, techniques/scroll-driven-animations, motion/scroll-choreography, disciplines/typography]
categories: [marketing, storytelling, portfolio, event-platform, ecommerce, motion-graphics]
avoid: [dashboard, saas, desktop-app, ai-assistant]
intensity: [3, 5]
keywords: [image in text, video in text, text mask, knockout type, background-clip text, scroll parallax inside text, masked type, window type, place name filled with place]
cost: medium
material: [photographic]
composition: monumental-type
motion_language: scroll-scrubbed
a11y_risk: medium
conflicts: [patterns/variable-font-proximity]
uses: [techniques/image-filled-typography, techniques/scroll-driven-animations, techniques/image-treatment]
stack: [css background-clip text, css mask-image, svg text mask, scroll-driven animations]
typography: "One to three heavy or wide words at 15vw or more, stroke widths of at least 10 px rendered; a thin outline keeps edges defined over pale areas."
assets: "A photograph or loop of the thing the word names, with texture that survives being seen only through letterforms."
tradeoff: "Ties name and subject into one image with almost no runtime cost; fails immediately if the fill could be any stock photo."
verification: studied
sources: ["source|magicuidesign/magicui@1675105:apps/www/registry/magicui/video-text.tsx (SVG text as a data-URL mask over video, sr-only fallback)|MIT|2026-12-19", "own|examples/experiments/meridian-type (background-clip text with scroll zoom and a masked aperture reveal)|MIT|2026-12-19", "source|motionsites-web-builder@1.0.0:references/techniques/INDEX.md (gradient-clipped and video-filled type entries)|no-license-study-only|2026-12-19"]
---

# Image-filled type with scroll-linked displacement

## Concept and effect

The letters of one word are cut out of a solid ground, and through them the visitor sees the image the word names: a city name filled with its rooftops, a material name filled with a macro shot of the material, a product name filled with the product's surface. As the page scrolls, the image moves inside the letters (it drifts, scales or pans), so the word behaves like a window carried over the subject. The type is the frame; the image is the world seen through it.

This builds on [[techniques/image-filled-typography]], which covers how to fill and mask type; the pattern adds the orchestration (what moves, how far, and why) and the conditions under which it earns its place.

## Creative rationale

It suits names that refer to something visual and specific: places, materials, natural phenomena, a product whose surface is its identity. The displacement adds a second layer of meaning: moving across a coastline name reveals more coast, scaling into a watch name pushes the dial closer. It works as an opening statement or a chapter title, never as a repeated device.

If the fill could be swapped for another photograph without loss, the pattern is decoration and should be replaced by solid type.

## Visual anatomy

- **Ground**: a solid colour taken from the image's darkest or lightest tone, so the letters feel cut from the same world.
- **Letters**: a heavy or wide face, large enough that each stroke shows recognisable image detail; a 1 px outline in the ground colour defines edges over pale parts of the image.
- **Fill**: the image, oversized (120–420 % of the word's box) so it has room to move.
- **Motion**: the fill's position or size changes with scroll progress through the word's own view timeline.
- **Optional aperture**: a second section that opens a circle or letter-shaped mask onto the full image, as a continuation.

## Implementation

Two robust routes:

1. **CSS `background-clip: text`**: the heading's background is the image, its text colour transparent; scroll-driven animation (`animation-timeline: view()`) changes `background-size` or `background-position` across a range. Always declare a solid `color` fallback first and switch to transparent only inside `@supports (background-clip: text)`, and give forced-colors mode solid text.
2. **SVG text as a mask** over a `<video>` or `<img>`: needed for video fills. When the mask is an SVG data URL, it renders with system fonts only (web fonts are not available inside the data-URL image), so either inline the SVG with a loaded font or convert the word to paths.

Keep the real heading in the DOM as text in both cases. For video, provide a poster and pause it when off screen.

## Assets

A high-resolution image with fine, legible texture at the scale the letters show it (bricks, foliage, fabric weave, dial guilloché), and a calm region where the heaviest strokes sit. Video fills need a slow, steady loop; fast motion inside small letters reads as flicker. Size to at least twice the word's rendered width so the displacement never reveals an edge.

## Motion and interaction

Displacement is slow and continuous: 5–15 % position change or a 1.2–1.6× scale across the time the word is on screen, linear or gently eased. The type itself does not move. Pair at most with one other motion in the viewport. Pointer interaction is unnecessary; scroll is enough.

## Responsive alternatives

On narrow screens the word gets small and the fill turns into noise. Break it into two lines at a larger size, or use a shorter form of the name; check the stroke width in a 375 px screenshot. If strokes fall below about 8 px, render solid type with the image beside it instead.

## Accessibility and performance

- Contrast: letters are the readable element, so the fill must keep sufficient contrast against the ground everywhere, or the outline must carry legibility. Check the lightest region of the image.
- Text remains selectable and translatable; the visible word equals the accessible name.
- Reduced motion: hold the fill at its most informative framing and remove the displacement.
- Performance: animating `background-size` repaints the heading on each frame; it is acceptable for one heading, not for many. For heavier cases, animate a transformed image inside an SVG mask instead.

## Failure modes

- **Stock fill**: an unrelated photo poured into heavy type.
- **Noise at small sizes**: thin strokes show texture without identity.
- **Invisible fallback**: transparent text where `background-clip` is unsupported or in forced-colors mode.
- **Data-URL font surprise**: the masked word renders in a system font, not the brand face.
- **Edge reveal**: the image runs out during displacement.

## Prompt fragments

- "Fill the place name with an aerial photograph of that place using background-clip text; solid fallback colour first, transparent fill only inside @supports. Add a 1 px outline in the ground colour."
- "Across the heading's view timeline, scale the fill from 260 % to 420 % so the image pushes closer as the visitor scrolls; under reduced motion, hold the 320 % framing."
- "If the fill is video, inline the SVG mask with the loaded brand font, or convert the word to outlines; never rely on a data-URL SVG with a web font."
- "Acceptance: at 375 px each letter's thinnest stroke still shows recognisable image detail, and the word reads in forced-colors mode."

## Provenance

Studied: Magic UI's video-text component (MIT) builds an SVG `<text>` mask as a data URL over a looping video and keeps a screen-reader-only copy of the word; reading it shows the font limitation of data-URL masks (its default family is a generic sans-serif) and that the video ignores reduced motion. The MotionSites technique index lists gradient-clipped and video-filled type as a "name as hero" move. Our own experiment in `examples/experiments/meridian-type` implements the background-clip route with a scroll zoom, an outline, forced-colors fallback and a masked aperture reveal, verified by e2e tests. The orchestration rules and failure modes are our synthesis.
