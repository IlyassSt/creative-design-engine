---
id: patterns/scroll-exploded-product
type: pattern
title: Scroll-driven exploded product view
summary: "A product separates into its layers as the visitor scrolls, each part labelled as it moves apart, then reassembles. Shows how something is made, which is a claim no photograph makes."
related: [techniques/scroll-driven-animations, motion/scroll-choreography, techniques/three-d-scenes, disciplines/information-architecture]
categories: [marketing, ecommerce, storytelling, immersive-3d]
avoid: [dashboard, saas, ai-assistant, mobile-app]
intensity: [3, 5]
keywords: [exploded view, product layers, teardown, assembly animation, parts separating, scroll product, product anatomy, watch movement, device layers, how it is made]
cost: medium
material: [technical, metal-chrome]
composition: object-centred
motion_language: scroll-scrubbed
a11y_risk: medium
conflicts: []
uses: [techniques/scroll-driven-animations, motion/scroll-choreography, techniques/three-d-scenes, techniques/canvas-2d]
stack: [svg or layered images, css scroll-driven animations, js fallback, three.js for real 3d]
typography: "Technical labels with leader lines, set in a mono or small-caps face; one line of copy per layer, numbered in order of assembly."
assets: "The product drawn or rendered as separate, registered layers (or a 3D model with named parts), lit consistently."
tradeoff: "Communicates craft and engineering better than any copy; requires real layered assets and a careful phone version."
verification: synthesized
sources: ["own|examples/product-showcase (six-layer exploded watch movement, CSS view timeline with JS fallback, phone pin)|MIT|2026-12-19", "docs|ui.aceternity.com/components/macbook-scroll (image emerging from a laptop screen on scroll, credited to fey.com)|proprietary|2026-12-19", "source|textura-agency/ai-design-vault@f0cdc2b:.claude/skills/optimize-3d-scene/references/patterns.md (scroll writes one uniform, GPU interpolates per part)|Unlicense|2026-12-19"]
---

# Scroll-driven exploded product view

## Concept and effect

The product sits still at the centre of a tall section. As the visitor scrolls, it comes apart along one axis: the crystal lifts, the hands rise, the dial floats free, the movement and the case back separate, each layer gaining a label and a short line of copy as it reaches its place. Scrolling further brings the parts back together. Engineering drawings call this an exploded view; on the web it turns "two hundred parts" from a claim into something the visitor watches.

## Creative rationale

Use it when the product's value lies in its construction: mechanical watches, audio equipment, bicycles, furniture with joinery, devices with notable internals, packaging with layers. The pattern makes the inside visible, which builds trust and justifies price. It suits marketing and launch pages at intensity 3–5; at lower intensities, the same idea works as a static labelled diagram.

It is pointless for products without meaningful internals; separating a phone into glass, screen and "magic" is theatre without content.

## Visual anatomy

- **Stage**: one viewport, the product centred, generous empty space above and below for the separation.
- **Layers**: 4–8 parts, ordered as they are assembled; the axis is usually vertical (front to back seen at an angle) or along depth with an isometric tilt.
- **Labels**: each layer's name and one fact, connected by a hairline leader, entering as the layer reaches its separated position.
- **Progress**: numbered steps or a small assembly counter so the visitor knows how many layers remain.
- **Rest states**: assembled at the start and end, so the section opens and closes on the finished object.

## Implementation

Draw the product as separate SVG groups or layered images registered to the same origin. Wrap the stage in a tall track (about 175–250vh) and give it a view timeline; each layer animates `transform: translateY()` (and optionally a small scale for depth) across a range of the timeline, using offsets proportional to its order, so the separation stays even. Provide a JavaScript fallback that reads the track's progress for browsers without scroll-driven animations, and pin the stage with `position: sticky` so the whole object stays visible while it separates (on phones, too: a stage taller than the viewport hides the top layers).

For real 3D, load a model with named parts, and let scroll write a single progress uniform while each part's displacement is computed on the GPU from its own offset vector ([[techniques/three-d-scenes]]); pre-compile materials before the section becomes interactive.

## Assets

Layered drawings or renders of the real product, lit from one direction, with consistent perspective. Technical illustration (line and flat tone) reads more honestly than photorealism and is lighter. For 3D, a compressed glTF with parts named by layer, under 2 MB for mobile.

## Motion and interaction

Linear mapping to scroll for the separation, with labels fading in during the last 20 % of each layer's travel. Hold the fully separated state for a short stretch of scroll so labels can be read. Reassembly may be faster than separation. No pointer interaction is needed; a hover on a label may highlight its layer.

## Responsive alternatives

On phones, reduce the number of layers shown (merge minor ones), shorten the travel, and keep the stage pinned within the viewport so all layers stay visible during separation. Labels move below the object as a numbered list linked by number, instead of leader lines that would cross the product.

## Accessibility and performance

- The labels and copy are real text in a logical order (a list), readable without motion.
- Reduced motion: show the separated state as a static labelled diagram.
- Large vertical movement is moderate vestibular risk; avoid rotation and keep scale changes small.
- SVG with simple shapes is cheap; detailed SVG with many gradients can be slow to transform on low-end phones, so test, or rasterise heavy layers.

## Failure modes

- **Parts without facts**: layers separate but say nothing.
- **Top layers off screen on phones**: a tall unpinned stage means the visitor never sees the full separation.
- **Uneven spacing**: offsets not proportional to order, so layers bunch together.
- **Lost declaration**: a refactor drops the animation declaration and the view silently stops working on one breakpoint (this happened in the reference demo and is now covered by desktop and phone scrub tests).
- **Inconsistent lighting** across layers.

## Prompt fragments

- "Draw the product as six registered SVG layers in assembly order. In a 200vh track with a view timeline, translate each layer by order × 9vh across contain 0–80 %; labels fade in over the last 20 % of each layer's travel."
- "Keep the stage sticky so all six layers remain visible at 375 × 667 while separated."
- "Provide a JS fallback that computes the track's progress when animation-timeline is unsupported. Under reduced motion, show the separated diagram with labels."
- "Acceptance: at 50 % progress all layers are visibly separated, labelled and inside the viewport on desktop and phone."

## Provenance

Synthesized from our own reference implementation (`examples/product-showcase`, with e2e scrub tests on desktop and phone for both the CSS and JavaScript paths) and checked against two outside sources: Aceternity's MacBook-scroll page (proprietary; concept observed, no code read), which emerges an image from a device screen on scroll and credits the idea to an existing commercial site, and the textura-agency 3D optimisation patterns (Unlicense), which describe scroll writing one progress uniform while per-part interpolation runs in the vertex shader. The "lost declaration" failure mode is a real regression from this repository's history.
