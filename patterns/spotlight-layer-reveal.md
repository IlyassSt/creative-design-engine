---
id: patterns/spotlight-layer-reveal
type: pattern
title: Spotlight reveal of a hidden layer
summary: "Two registered images share one frame; a soft aperture that follows the pointer (or a finger, or a slider) uncovers the second. Works when the hidden image is the point: x-ray, night, strata, before and after."
related: [techniques/image-filled-typography, techniques/image-treatment, disciplines/interaction-design, motion/reduced-motion]
categories: [marketing, storytelling, portfolio, ecommerce, immersive-3d]
avoid: [dashboard, saas, desktop-app, ai-assistant]
intensity: [3, 5]
keywords: [spotlight reveal, cursor reveal, mask follows cursor, x-ray reveal, before and after, lens, reveal layer, peel back, hidden image, aperture]
cost: medium
material: [photographic]
composition: full-bleed-media
motion_language: pointer-reactive
a11y_risk: medium
conflicts: []
uses: [techniques/image-filled-typography, techniques/image-treatment]
stack: [css mask-image, radial-gradient, pointer events, requestAnimationFrame]
typography: "Large, calm display type placed where the aperture rarely goes (top band or a corner); body copy stays outside the reveal area."
assets: "Two images with identical framing and registration: the surface and what lies beneath (strata, night, interior, render)."
tradeoff: "Rewards curiosity on desktop; on touch and for keyboard users it needs a real alternative, or half the audience never sees the second image."
verification: studied
sources: ["prompt|motionsites-web-builder@1.0.0:examples/interactive-discovery.md (geology brand, cursor spotlight reveals a second image)|no-license-study-only|2026-12-19", "source|magicuidesign/magicui@1675105:apps/www/registry/magicui/lens.tsx (radial-gradient mask following the pointer)|MIT|2026-12-19", "source|ibelick/motion-primitives@120f64f:components/core/image-comparison.tsx (spring-driven divider between two images)|MIT|2026-12-19"]
---

# Spotlight reveal of a hidden layer

## Concept and effect

One frame holds two images that line up exactly. The visible one is the surface; the hidden one is what the product, place or idea lets you see beneath it: the strata under a landscape, the city at night under the city by day, the movement under the dial, the finished render under the sketch. A soft circular aperture follows the pointer and shows the hidden image inside it, so moving the mouse becomes the act of looking beneath. A slider version replaces the circle with a straight divider for literal before-and-after comparison.

The effect is discovery: the visitor feels they found something, and the brand's claim ("we show you what is underneath") is acted out rather than stated.

## Creative rationale

The pattern is only right when the *hidden* image carries the message. A geology or mapping brand peeling back the crust, an architecture studio revealing structure under a facade, a restoration service showing before and after, a watchmaker showing the movement: in each case the interaction is the value proposition. Used for decoration (a random second photo), it becomes a toy.

It is a quieter alternative to scroll spectacle: the page can stay still and composed while the interaction lives entirely under the visitor's hand.

## Visual anatomy

- **Base layer**: full-bleed image, often with a slow settle-in zoom at load.
- **Reveal layer**: the second image, same size and registration, above the base, clipped by a mask.
- **Aperture**: a radial gradient mask with a solid core and a long, soft falloff (fully opaque to about 40 % of the radius, fading to zero at the edge), sized 200–300 px on desktop.
- **Type**: above both layers, placed where the aperture is least likely to wander (a top band, a corner), with `pointer-events: none` so it never blocks the reveal.
- **Hint**: a resting aperture or a short instruction so the interaction is discoverable.

## Implementation

Use a CSS mask on the reveal layer: `mask-image: radial-gradient(circle R at X Y, #000 0 40%, transparent 100%)`, with X and Y set through custom properties. Track the raw pointer position on `pointermove`, then ease the aperture toward it in a `requestAnimationFrame` loop (`pos += (target − pos) × k`, with `k` around 0.1 adjusted for frame time) so it trails softly; stop the loop when the distance falls below a pixel. A canvas-generated mask (draw a gradient, export as a data URL) also works but costs an encode per frame: the CSS gradient is cheaper.

For the slider variant, clip the reveal layer with `clip-path: inset(0 0 0 P%)` and drive P from a real `<input type="range">` styled as the divider, so keyboard and screen-reader support come free.

## Assets

Two images rendered or photographed from the same viewpoint at the same focal length, aligned to the pixel. AI-generated pairs need explicit registration (generate the second image from the first with image-to-image at low strength, or composite). Mismatched pairs make the aperture look like a hole in a sticker. Each at about 1.5× the stage width; WebP or AVIF; preload the hidden image, since its first appearance is the moment that matters.

## Motion and interaction

Desktop: the aperture follows the pointer with easing, grows slightly when the pointer rests, and parks at a meaningful spot (the most interesting part of the hidden image) when the pointer leaves. Touch: dragging moves the aperture, and a tap on a "Reveal" toggle switches the whole frame to the hidden image with a crossfade. Keyboard: a visible toggle or the range-input slider; never leave keyboard users without a way to see the second image.

## Responsive alternatives

On phones, prefer the slider or a toggle over a free aperture: fingers cover what they reveal. Re-crop both images identically with the same `object-position`. If the hidden image only matters in one area, park a static aperture there and let a tap enlarge it.

## Accessibility and performance

- Both images need text alternatives that describe what each shows, and the relationship between them ("the same valley; beneath it, the sediment layers").
- The reveal must be reachable without a pointer (toggle or slider), and a toggle needs `aria-pressed`.
- Under `prefers-reduced-motion`, drop the trailing ease and the settle-in zoom; the aperture can jump to the pointer, or show a static split.
- Performance: mask repaint on every frame is cheap at hero size; avoid also blurring or filtering the reveal layer live. Stop the loop when idle.

## Failure modes

- **No reason for the second image**: interaction for its own sake.
- **Undiscoverable**: no hint, so most visitors never move the pointer over the image.
- **Copy under the aperture**: the reveal passes over the headline and makes it unreadable; keep type outside the main reveal zone or above the reveal layer.
- **Touch dead end**: no toggle or slider, so phone users see only half the story.
- **Misregistered pair**: edges jump inside the aperture.

## Prompt fragments

- "Stack two identically framed images. The top one is masked with a radial gradient (opaque to 40 % of a 260 px radius, transparent at the edge) centred on custom properties --x and --y, eased toward the pointer at 0.1 per frame."
- "Place the headline in the top band with pointer-events none; the aperture parks on the most informative area of the hidden image when the pointer leaves."
- "Provide a 'Reveal' toggle with aria-pressed for touch and keyboard, crossfading the whole frame to the hidden image."
- "Acceptance: with the keyboard alone, a visitor can see the hidden image; with reduced motion, nothing trails or zooms."

## Provenance

Studied: a MotionSites example prompt (local skill copy, no declared license, read for study only) for a geology brand pairs a landscape with its strata and reveals the second through a cursor spotlight with a smoothed follow and a multi-stop radial falloff; Magic UI's lens component (MIT) masks a zoomed copy with a radial gradient at the pointer position and closes on Escape; Motion Primitives' image comparison (MIT) drives a divider with a spring but, in the version read, supports only mouse and touch, with no keyboard path, which is why this pattern prefers a native range input. The registration advice, touch and keyboard alternatives and failure modes are our own synthesis. No code was copied.
