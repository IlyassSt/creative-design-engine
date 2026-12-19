---
id: patterns/configurator-world-shift
type: pattern
title: Configurator with a world that shifts
summary: "Choosing a variant (flavour, colour, material) changes not just the product but its whole world: background, light, type colour and supporting imagery move together, so each option feels like a place."
related: [disciplines/interaction-design, disciplines/color, motion/interface-motion, techniques/three-d-scenes, disciplines/accessibility]
categories: [ecommerce, marketing, immersive-3d]
avoid: [dashboard, saas, desktop-app, ai-assistant, corporate]
intensity: [2, 5]
keywords: [product configurator, variant picker, colour switcher, flavour selector, world colour change, theme per product, product carousel colour, material picker, customise product, swatch]
cost: medium
material: [photographic]
composition: object-centred
motion_language: state-transition
a11y_risk: medium
conflicts: []
uses: [disciplines/color, motion/interface-motion, techniques/three-d-scenes, techniques/photographic-collage]
stack: [css custom properties per variant, radio group, view transitions or crossfade, three.js or image sets]
typography: "One type system throughout; only colour tokens change per variant, and every variant palette is contrast-checked in advance."
assets: "The product in each variant from one locked viewpoint (renders or photography), plus per-variant supporting elements (fruit, fabric, light)."
tradeoff: "Turns a dull option list into the most memorable part of a product page; every variant multiplies asset production and contrast checking."
verification: observed
sources: ["docs|getlayers.ai/layer/soda (public concept and preview: picking a flavour shifts the whole world colour)|proprietary|2026-12-19", "docs|getlayers.ai/layer/kova (public concept: each flavour floods the studio in its own colour)|proprietary|2026-12-19", "source|motionsites-web-builder@1.0.0:references/techniques/INDEX.md (depth carousel with role slots and colour crossfade)|no-license-study-only|2026-12-19"]
---

# Configurator with a world that shifts

## Concept and effect

A product comes in a few variants. Instead of a swatch row that recolours a thumbnail, choosing a variant transforms the whole stage: the background floods with the variant's colour, supporting elements change (cherries for one flavour, citrus for the next; walnut for one finish, steel for another), the light and shadow tones follow, and the headline colour adapts. The product stays fixed at the centre as the anchor while its world turns around it. Each option becomes a place the visitor visits rather than a value they set.

## Creative rationale

Use it for products sold in a small number of strongly characterised variants (two to eight): drinks, cosmetics, sneakers, headphones, cars, furniture finishes. It answers the brief "make choosing fun" without gimmicks: the delight comes from the coherence of each world. It also communicates the range at a glance, because each variant's world is its advertisement.

It is wrong for configurators with many independent options (size × colour × material), where a world per combination is impossible, and for functional purchasing flows where speed matters more than mood.

## Visual anatomy

- **Anchor**: the product, centred, same position and scale in every variant.
- **World layer**: background colour or gradient, supporting objects (cut-outs or particles), light tone.
- **Selector**: a real radio group shown as swatches or names, close to the product.
- **Text**: name and one line per variant; price and call to action in fixed positions.
- **Transition**: the world crossfades or wipes while the product swaps with a short turn or lift.

## Implementation

Define each variant as a set of design tokens (background, foreground, accent, supporting image set) and apply them by setting custom properties on the stage. The selector is a native radio group (arrow keys move between options), styled as swatches with visible labels. On change, update the tokens and swap the product image; animate with a crossfade (or the View Transitions API for a shaped wipe) and a small transform on the product to suggest a turn. With real 3D, keep one model and change materials, which is far lighter than loading a model per variant ([[techniques/three-d-scenes]]).

Preload the next and previous variant's assets once the first is visible, so switching is instant.

## Assets

The product photographed or rendered from one locked viewpoint in every variant, with consistent light; per-variant supporting elements as transparent cut-outs; a palette per variant with checked contrast for text. Production cost scales with variant count, which is the main practical limit.

## Motion and interaction

The world transition lasts 400–700 ms; the product swap is faster (200–300 ms) and lands first, so the anchor never looks unstable. Supporting elements may drift in with slight parallax. Auto-cycling variants is optional and must stop on interaction and under reduced motion.

## Responsive alternatives

On phones, keep the product large and the selector directly below it within thumb reach; supporting elements reduce in number. Swiping the product can step through variants, but the radio group remains the primary control.

## Accessibility and performance

- Variant choice uses a native radio group with names, not colour alone ("Cherry", "Lime"), and announces the change.
- Every variant palette passes text contrast; check them all, since bright worlds (yellow, lime) often fail with white type.
- Reduced motion: instant swaps or short crossfades, no drifting elements, no auto-cycle.
- Performance: preload neighbours, compress cut-outs, avoid loading every variant's assets up front when there are many.

## Failure modes

- **Recolour only**: the product changes but the world stays, so the pattern collapses into a swatch.
- **Contrast lottery**: some worlds make the headline unreadable.
- **Colour-only selector**: swatches without names.
- **Jumping anchor**: product shots not registered, so the product shifts on every change.
- **Asset bloat**: all variants loaded at start.

## Prompt fragments

- "Each flavour is a token set (--bg, --fg, --accent, supporting cut-outs). The selector is a native radio group shown as named swatches; changing it crossfades the world over 500 ms while the can swaps with a 6° turn in 250 ms."
- "The can stays at the same position and scale in every variant; preload neighbouring variants after first paint."
- "Check text contrast in every world; switch the headline to dark ink in the lime and lemon worlds."
- "Acceptance: with a keyboard alone, a visitor can cycle variants with arrow keys and hears each variant's name."

## Provenance

Observed (not studied in source): GetLayers' public pages for two templates describe this pattern in one sentence each (a cut-out can whose whole world shifts colour when a flavour is chosen; cans on a pedestal each flooding the studio in its own colour) with preview images; their prompts require an account and were not read. Studied: the MotionSites technique index lists a depth carousel with role slots and a colour crossfade for three to six products. The token-set implementation, the radio-group requirement and the contrast check are our synthesis; verification is therefore marked observed.
