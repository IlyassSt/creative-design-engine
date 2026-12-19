---
id: patterns/photographic-depth-collage
type: pattern
title: Photographic collage with spatial depth
summary: "Cut-out photographs are arranged on separate depth planes and drift at different rates with pointer or scroll, building a physical, paper-like space from flat images. Collage as architecture."
related: [techniques/photographic-collage, techniques/image-treatment, disciplines/composition-hierarchy, motion/camera-language, styles/paper-textures]
categories: [marketing, portfolio, storytelling, event-platform, ecommerce]
avoid: [dashboard, saas, desktop-app, ai-assistant]
intensity: [3, 5]
keywords: [collage, handmade, craft studio, cut-out photos, parallax layers, depth planes, paper collage, scattered gallery, pointer parallax, layered photography, scrapbook, editorial collage]
cost: medium
material: [photographic, craft]
composition: layered-depth
motion_language: pointer-reactive
a11y_risk: medium
conflicts: []
uses: [techniques/photographic-collage, techniques/image-treatment, styles/paper-textures, motion/camera-language]
stack: [css transforms, pointer events, scroll-driven animations, layered images]
typography: "A strong display face placed on one of the planes, often partly overlapped, with captions set like labels on the collage."
assets: "Six to twelve cut-out photographs with clean edges and consistent treatment (grade, grain, paper edge), plus a ground texture."
tradeoff: "Rich, handmade depth without 3D; demands careful cut-outs and art direction, and turns chaotic quickly."
verification: studied
sources: ["source|motionsites-web-builder@1.0.0:references/techniques/depth-and-interaction.md (pointer parallax depth layers, magnetic hover)|no-license-study-only|2026-12-19", "source|motionsites-web-builder@1.0.0:references/techniques/scroll.md#3 (viewport-scaled scattered gallery inside a sliding panel)|no-license-study-only|2026-12-19", "source|DavidHDev/react-bits@14b5503:src/content/Components/CircularGallery/CircularGallery.jsx (frame-rate-independent smoothing, bend and focus per slot)|MIT+Commons-Clause (study only)|2026-12-19"]
---

# Photographic collage with spatial depth

## Concept and effect

Instead of photographs in a grid, the page is a collage: cut-out images of objects, people, places and textures overlap at different scales, with a headline tucked between them. Each image sits on a depth plane, and as the pointer moves or the page scrolls, planes shift by different amounts, so the flat collage opens into a shallow space. It feels like a set built from paper: tactile, editorial and human, the opposite of a polished product grid.

## Creative rationale

Use it for brands with a story of many parts: a festival line-up, a travel destination, a craft maker, a museum exhibition, a magazine issue, a personal portfolio. Collage communicates abundance and curation at once, and depth adds a sense of entering the world. It fits mid-to-high intensity and pairs naturally with print materials (paper texture, halftone, risograph) and editorial type.

It does not fit when the visitor must evaluate items individually (pricing, specifications) or when photography is inconsistent; a collage exposes mismatched grades immediately.

## Visual anatomy

- **Ground**: paper, flat colour or a subtle texture.
- **Planes**: three to four depth levels; far planes hold smaller, softer images; near planes larger, sharper ones.
- **Images**: cut-outs with deliberate edges (clean alpha, torn paper, white border) treated consistently.
- **Type**: the headline on a middle plane, partly overlapped by a near image; captions on small tags.
- **Negative space**: one clear area for reading, protected from images.

## Implementation

Position images absolutely within a stage using percentages so the composition scales. Assign each a depth value (0 far to 1 near). On pointer move, compute normalised offsets (−1 to 1) from the stage centre and set a custom property; each image translates by depth × maximum offset (for example 6–30 px). Smooth with a frame-rate-independent follow (`1 − (1 − k)^(dt × 60)`) so movement feels weighted. For scroll, use view timelines so planes translate vertically at different rates as the section passes. Keep transforms on the images only, never on the text that people read.

Prepare cut-outs carefully ([[techniques/photographic-collage]]): consistent colour grade, matching grain, and edges chosen for the material (paper edges suit craft; clean edges suit fashion).

## Assets

Six to twelve images, each with a purpose (subject, context, texture, detail), cut out at 1.5× their rendered size, graded together; optional ground texture; optional paper edge masks. Licensing must allow derivative use, since cut-outs alter the photographs.

## Motion and interaction

Small, physical, and damped: near planes move most, far planes barely. On scroll, planes separate slightly as the section enters and settle as it centres. One image may respond to hover (lift, sharpen). No rotation loops, no floating bob.

## Responsive alternatives

On phones, reduce to five or six images, enlarge them, and keep the headline clear; pointer parallax becomes scroll parallax or device-orientation-free stillness (do not request motion sensor permission for decoration). Recompose rather than scale: a vertical collage with the headline at the top.

## Accessibility and performance

- Images that carry meaning have alt text; decorative cut-outs have empty alt.
- The headline is real text on a calm area with sufficient contrast.
- Reduced motion: a still collage, no parallax.
- Performance: transforms only, images sized correctly, `will-change` only during interaction; avoid live filters on many layers.

## Failure modes

- **Chaos**: too many images, no hierarchy, nowhere to rest the eye.
- **Mismatched photography**: different grades and light sources break the set.
- **Seasick parallax**: offsets too large or undamped.
- **Text on a moving plane**: reading becomes chasing.
- **Grid in disguise**: rectangles scattered at angles without cut-outs.

## Prompt fragments

- "Compose nine cut-out photographs on four depth planes inside a 100vh stage; far planes at 60 % scale and slight softness, near planes sharp and large; the headline sits on plane 2, overlapped by one near image."
- "Pointer offsets from −1 to 1 translate each image by depth × 24 px with frame-rate-independent smoothing (k = 0.08); reduced motion keeps the collage still."
- "Grade every cut-out to one palette with matching grain; edges are torn paper for craft items, clean for products."
- "Acceptance: the headline remains readable and still while the collage moves, and the composition holds at 375 px with six images."

## Provenance

Studied: the MotionSites depth-and-interaction recipes (local skill copy, no declared license, read for study only) describe pointer parallax with per-layer factors and magnetic hover; its scroll recipes describe a scattered gallery scaled to the viewport inside a sliding panel. React Bits' CircularGallery (MIT plus Commons Clause, study only) shows frame-rate-independent smoothing and per-slot bend and focus maths. Our existing photographic-collage technique covers cut-out preparation. The plane hierarchy, phone recomposition and failure modes are our synthesis.
