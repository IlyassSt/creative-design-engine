---
id: patterns/pinned-cinematic-stage
type: pattern
title: Pinned cinematic stage with scroll windows
summary: "One viewport is pinned while a long scroll runway drives several layers through overlapping time windows, so a story unfolds as one continuous shot without cuts. Choreography is written as a table first."
related: [motion/scroll-choreography, techniques/scroll-driven-animations, motion/camera-language, techniques/photographic-collage, motion/reduced-motion]
categories: [marketing, storytelling, portfolio, ecommerce, immersive-3d, event-platform]
avoid: [dashboard, saas, desktop-app, mobile-app, ai-assistant]
intensity: [4, 5]
keywords: [pinned scene, sticky stage, scroll runway, scroll windows, continuous shot, scrollytelling, scene without cuts, cinematic scroll, scroll story, parallax layers]
cost: high
material: [photographic, atmospheric]
composition: pinned-stage
motion_language: scroll-scrubbed
a11y_risk: high
conflicts: [patterns/kinetic-editorial-layout]
uses: [motion/scroll-choreography, techniques/scroll-driven-animations, motion/camera-language, techniques/photographic-collage, motion/easing-and-springs]
stack: [css scroll-driven animations, css custom properties, vanilla js, gsap scrolltrigger (optional)]
typography: "One title that recedes as the story starts, then short chapter captions (one line each) that enter and leave inside their own windows."
assets: "Three to six transparent layers cut from one scene (sky, midground, subject, foreground halves), registered to the same canvas."
tradeoff: "The most memorable scroll experience available, at the price of a long runway, heavy assets and a mandatory static alternative."
verification: studied
sources: ["source|motionsites-web-builder@1.0.0:references/techniques/scroll.md#2 (sticky cinematic stage, segment helper, pixel windows)|no-license-study-only|2026-12-19", "prompt|motionsites-web-builder@1.0.0:examples/mostar-guide.md (cinematic scroll page specified as scroll ranges)|no-license-study-only|2026-12-19", "source|textura-agency/ai-design-vault@f0cdc2b:.claude/skills/motion-system/SKILL.md (scroll progress grammar, one shared loop)|Unlicense|2026-12-19", "docs|ui.aceternity.com/components/container-scroll-animation (3D rotate-in on scroll)|proprietary|2026-12-19"]
---

# Pinned cinematic stage with scroll windows

## Concept and effect

A section is much taller than the screen (a "runway"), and inside it one viewport-sized stage sticks to the top. Scrolling the runway does not move the page; it advances time inside the stage. Several layers (a backdrop, a midground, a subject, foreground pieces, captions) each move, scale, blur or fade within their own **windows** of scroll progress, and windows overlap so that one change hands over to the next. The result reads as a single continuous camera move: the title sinks away, the foreground parts like curtains, the subject rises toward the viewer, a chapter caption arrives and leaves, all without a cut.

The pattern's essential idea is that choreography is authored as **data** (a table of scroll ranges and target values) and rendered by one function, not hand-tuned per element.

## Creative rationale

Choose it when the product or place has a spatial story that is better *traversed* than described: arriving in a city, opening a device, descending into a material, moving from exterior to interior. The pin makes the visitor the camera operator, and the continuity creates the feeling of being somewhere rather than reading about it.

It is the opposite of a sequence of sections that each fade up. Where those feel assembled, a pinned stage feels directed. It is also expensive in attention: one per page, used for the moment that matters most, followed by calm, ordinary sections.

## Visual anatomy

- **Runway**: the outer section, height of 100vh plus the total scroll distance (typically 2–4 screens). Its height *is* the duration.
- **Stage**: `position: sticky; top: 0; height: 100vh` (with a minimum height for short screens), `overflow: clip` and its own stacking context.
- **Layers**: a z-ladder fixed in advance, for example backdrop 0, midground 1, tint 2, title 3, subject 4, close-up 5, foreground halves 6, captions 10.
- **Windows**: each layer change has a start and end in scroll progress (or pixels), an easing, and from/to values. Overlaps between neighbouring windows produce the "no cut" feel.
- **Constant drift** (optional): a slow change across the whole runway (a scale from 1 to 1.05) that keeps the stage alive between events.

## Implementation

Write the story as a table before any code:

| Window (progress) | Change |
|---|---|
| 0.00–0.18 | Title rises 20 % and fades; intro line sinks and fades |
| 0.15–0.35 | Foreground halves part to ±45 vw; backdrop blurs to 10 px and darkens |
| 0.30–0.55 | Subject grows from 60 to 100 vw and lifts; chapter caption 1 enters |
| 0.50–0.70 | Caption 1 leaves; close-up layer fades in |

Then render it with one of two engines:

1. **CSS scroll-driven animations** ([[techniques/scroll-driven-animations]]): give the runway a `view-timeline`, and each layer an animation with `animation-range` matching its window. No JavaScript, compositor-friendly, but limited to keyframed properties and harder to coordinate when one layer needs several windows.
2. **One script, many custom properties**: compute progress once per frame from the runway's bounding box, smooth it (exponential follow with a frame-rate-independent factor `1 − (1 − k)^(dt·60)`), evaluate each window with a `smoothstep(a, b, p)` helper (and an `enter × (1 − exit)` product for windows that come and go), and write the results to CSS custom properties on the stage. CSS owns every transform, filter and opacity. Run the loop only while values are still changing.

Keep all per-frame reads in one place (one `getBoundingClientRect` per frame, not one per layer), and never animate layout properties ([[motion/scroll-choreography]]).

## Assets

The scene must be authored in layers that come from one image or one 3D render, so lighting and perspective agree: a sky or backdrop, a midground cut-out, the subject cut-out, foreground pieces split at the point where they will part, and optional close-up detail. Export each layer at the stage's maximum rendered size, registered to the same canvas, as WebP or AVIF with alpha. Budget: under 1.5 MB for the whole stage on mobile. A single photograph cannot be turned into this pattern without layer separation; that is the main production cost.

## Motion and interaction

Scroll is the only input. Pointer parallax can add life on desktop (each layer offset by a different small amount), but must not fight the scroll story. Windows should use ease-in-out for parting and rising, linear for blur and tint. Captions enter during calm moments, never while the biggest move is happening.

Provide progress cues: a thin bar, chapter numbers, or the caption itself, so that visitors know the section ends. Allow keyboard scrolling (Space, Page Down) to work exactly as with the mouse; never hijack wheel events.

## Responsive alternatives

On phones, reduce the runway (scroll distance roughly 60 % of desktop), drop the pointer parallax, use fewer layers (merge midground and backdrop), and re-crop with `object-position` so the subject stays centred in a portrait frame. Below about 600 px of viewport height, consider a non-pinned version: the same images as a vertical sequence with captions between them.

## Accessibility and performance

- **Reduced motion**: replace the stage with its key frames shown as a static sequence (three to four stills with their captions). Do not keep the pin with no motion, which leaves visitors scrolling past a frozen screen.
- **Content**: captions are real text in the DOM at all times; motion changes their appearance only. Screen readers get the story in reading order.
- **Vestibular risk**: large scale changes and parting layers are high-risk motion; keep total scale change moderate and avoid rotation.
- **Performance**: limit simultaneous blur filters (expensive on large layers); prefer pre-blurred backdrop variants crossfaded over live blur on mobile. Preload all layers before the stage becomes interactive to avoid pop-in mid-scroll.

## Failure modes

- **Scroll jail**: a runway so long that visitors think the page is broken. Keep it under four screens and show progress.
- **Effects without a story**: every layer moves, nothing is revealed. Each window must answer "what does the visitor learn here?"
- **Pop-in**: layers decoding mid-scroll. Preload and decode before the pin starts.
- **Mismatched layers**: cut-outs from different sources with different light; the depth illusion collapses.
- **Two stages on one page**: the second one always feels like a repeat.

## Prompt fragments

- "Build one pinned stage inside a runway of 100vh plus 3000 px. Write the choreography as a table of scroll windows first, then implement it by computing one smoothed progress value per frame and writing CSS custom properties; CSS owns all transforms."
- "Windows overlap by 10–15 % so there is never a cut. The title leaves first; the subject's rise is the climax at about 50 % progress; captions enter only during calm windows."
- "Under prefers-reduced-motion, render the stage as four stills with captions in normal flow, not a frozen pin."
- "Acceptance: at 0 %, 25 %, 50 % and 75 % progress the stage shows four clearly different compositions, and no layer pops in after first paint."

## Provenance

Studied: the MotionSites skill's scroll techniques (local copy, no declared license, read for study only) describe a sticky stage driven by roughly 25 CSS custom properties, a `smoothstep`/`segment` helper that produces enter and exit envelopes, and a choreography table written in scroll pixels; one of its example prompts specifies a whole city page as scroll ranges. The textura-agency ai-design-vault (Unlicense) contributes the single shared render loop and the "element edge, viewport edge" progress grammar. Observed: Aceternity's container-scroll demo page (proprietary; concept only, no code read). The window-table method, the frame-rate-independent smoothing formula, the reduced-motion alternative and the failure modes are generalised in our own words; no code was copied.
