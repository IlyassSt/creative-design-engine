---
id: patterns/monumental-type-behind-subject
type: pattern
title: Monumental type behind the subject
summary: "A display word set at architectural scale sits behind a cut-out subject and in front of the backdrop, so the name and the object occupy one space. Depth comes from z-order, not effects."
related: [techniques/photographic-collage, techniques/image-treatment, disciplines/typography, disciplines/composition-hierarchy, motion/scroll-choreography]
categories: [marketing, ecommerce, portfolio, storytelling, event-platform]
avoid: [dashboard, saas, desktop-app, ai-assistant]
intensity: [3, 5]
keywords: [ghost word, product hero, giant word behind, monumental type, word behind product, mega type, type behind subject, cut-out over type, wordmark backdrop, depth sandwich]
cost: low
material: [photographic]
composition: monumental-type
motion_language: static
a11y_risk: medium
conflicts: []
uses: [techniques/photographic-collage, techniques/image-treatment, disciplines/typography]
stack: [css, html, svg]
typography: "One word at 18-40vw, tight tracking, line-height under 0.85; the word is real text, partly hidden behind the subject on purpose."
assets: "A subject cut-out with a clean alpha edge plus a backdrop whose edge colour becomes the page background."
tradeoff: "Strong first impression for one product or name; the word is occluded, so its legibility depends on which letters stay visible."
verification: studied
sources: ["source|motionsites-web-builder@1.0.0:references/techniques/INDEX.md (giant display type as image; cut-out showcase add-on)|no-license-study-only|2026-12-19", "source|motionsites-web-builder@1.0.0:references/techniques/scroll.md#2 (title layered between backdrop and subject)|no-license-study-only|2026-12-19", "docs|getlayers.ai/layer/soda (public concept and preview: cut-out can over script display type)|proprietary|2026-12-19"]
---

# Monumental type behind the subject

## Concept and effect

The product name or place name is set so large that it stops reading as a headline and becomes part of the set: a wall the subject stands in front of. A cut-out subject (a shoe, a bottle, a person, a watch) overlaps the middle letters, so the word passes *behind* the object while the backdrop sits behind both. The viewer reads three planes without any blur, shadow or 3D: backdrop, word, subject. The effect is that the name and the object are one thing: Meridian *is* the watch, the word is the room it is shown in.

This is a composition pattern first. It needs no motion to work; motion (a slow drift of the word against the subject, or a scroll that pulls the planes apart) is an optional second layer.

## Creative rationale

Use it when the brief has one hero object and one short, ownable name, and when the brand can carry confidence: a launch, a collection drop, a portfolio name, an event identity. The word's scale says "this is the only thing on the page"; the overlap says "the product lives in its own name". It is a strong alternative to the default hero (headline left, image right), because it fuses the two halves instead of placing them side by side.

Do not use it for products that need explaining before they impress, for long names (more than about nine characters at one line), or where the name is generic ("Pro", "Studio"): then the scale amplifies nothing.

## Visual anatomy

Four layers, bottom to top:

1. **Backdrop**: a photograph, a flat colour or a soft gradient whose edge colour equals the page background, so the stage has no visible boundary.
2. **The word**: real HTML text, one line, 18–40vw, weight chosen so that the letters left visible on each side of the subject still identify the word (the first and last letters matter most).
3. **The subject**: a transparent cut-out, centred or placed on a third, covering 30–50 % of the word's width. Its base sits on a ground line or floats with a contact shadow drawn in the image, not added in CSS.
4. **Quiet UI**: navigation, one line of copy and one call to action, placed in the corners away from the word, small enough not to compete.

The relationship to get right is the overlap: the subject should cover the word's *least* informative letters. Test by covering the subject: if the visible fragments still say the name, the overlap works.

## Implementation

Build it with plain stacking: a positioned stage, the backdrop as a background image or `<img>`, an `<h1>` absolutely centred, and the subject `<img>` above it with a higher `z-index`. Size the word with `clamp()` against viewport width and constrain it with `white-space: nowrap` and `overflow: clip` on the stage, so it can bleed off both edges without creating horizontal scroll ([[techniques/photographic-collage]] covers cut-out preparation and edge treatment).

When the word must sit *in front of* part of the subject (a strap passing over a letter, a hand holding the word), split the subject into two images (behind and in front) rather than masking text. Use `mix-blend-mode` only when the backdrop is uniform enough that the blend result is predictable.

For responsive type, measure the word once (`getBoundingClientRect` on the `<h1>`) and adjust `font-size` so it spans a target fraction of the stage, or simply pick a vw size per breakpoint after looking at each. Keep the subject's position in the same units as the word (vw), so the overlap holds at every width.

## Assets

- **Subject cut-out**: PNG or WebP with alpha, at least 1.5× its largest rendered size, edges cleaned (no halo from the original background). Hair, glass and smoke need careful masks; prefer products with hard edges.
- **Backdrop**: an image whose dominant edge colour you can sample for the page background, or no image at all.
- **Optional front piece**: the part of the subject that should overlap the word, exported separately at identical scale and registration.

Without a usable cut-out, use a different pattern: placing a rectangular photo behind giant type gives the default layout this pattern exists to avoid.

## Motion and interaction

Static is the honest default. If motion is added, give each plane its own rate: the word drifts 2–4 % horizontally over the first viewport of scroll while the subject rises slightly, or pointer movement offsets the planes by different amounts (backdrop least, subject most). Never animate the word's letters individually here; the pattern's strength is its stillness.

Respect `prefers-reduced-motion` by removing the drift entirely, not shortening it.

## Responsive alternatives

On narrow screens a single 30vw word becomes small. Options, in order of preference: stack the word on two lines and place the subject across the line break; rotate the composition to a vertical word set along one edge (only for short names, and only with `writing-mode`, so it stays text); or keep the word at full width above the subject and lose the overlap. Decide by looking at a 375 px screenshot, not by formula.

## Accessibility and performance

The word is the page's `<h1>` and must remain selectable, translatable text. Because the subject deliberately hides letters, never rely on the visible fragment alone: the full name must also appear in readable form elsewhere (the title, the first line of copy or an accessible name). Check contrast where the word meets the backdrop, not where it meets the subject. Performance cost is one large image; preload the cut-out, give it explicit dimensions to avoid layout shift, and serve modern formats.

## Failure modes

- **The word is unreadable**: the subject covers the first or last letters. Move the subject or choose a weight with more distinctive extremities.
- **Generic hero in disguise**: a rectangular photo instead of a cut-out; the overlap that makes the pattern disappears.
- **Competing type**: a second large headline or a feature grid inside the first viewport. The word must be the only display type.
- **Horizontal scroll on phones**: the bleeding word without `overflow: clip` on its stage.
- **Wrong subject scale**: a subject smaller than the word's x-height reads as a sticker on a poster.

## Prompt fragments

- "Set the product name as one line of real text at about 30vw with tracking around −0.05em, centred behind a transparent cut-out of the product that covers the middle third of the word; the first two and last two letters stay visible."
- "Stack three planes only: backdrop, word, subject. No shadows, glows or glass. The page background equals the backdrop's edge colour."
- "On phones, break the word across two lines and place the subject across the break; check that no horizontal scroll appears at 320 px."
- "Acceptance: covering the subject with your hand, the visible letters still identify the name."

## Provenance

Studied in the MotionSites Web Builder skill (local install, version 1.0.0, no declared license, read for study only, nothing copied): the technique index describes a "giant display type as image" recipe and a cut-out showcase add-on that places a ghost word behind the subject, and the scroll techniques file layers a title between the backdrop and the subject inside a pinned stage. Observed on GetLayers' public Soda page: a cut-out can over large script type with a colour world (concept sentence and preview image only; the prompt itself requires an account and was not read). The overlap test, the responsive options and the failure modes are our own synthesis, checked against the Corvane demo in this repository, which uses a related but distinct composition (large serif name beside the object, not behind it).
