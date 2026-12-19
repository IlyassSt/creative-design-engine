---
id: patterns/spatial-morph-navigation
type: pattern
title: Spatial morph navigation
summary: "Moving from a list to a detail view morphs the tapped element into the new screen (card to page, thumbnail to hero), so navigation feels like going closer rather than jumping somewhere else."
related: [techniques/view-transitions, motion/shape-morphing, motion/interface-motion, disciplines/information-architecture, disciplines/platform-conventions]
categories: [ecommerce, mobile-app, portfolio, saas, event-platform, corporate]
avoid: [motion-graphics]
intensity: [1, 4]
keywords: [shared element transition, morph navigation, card to detail, view transitions, layout animation, container transform, hero transition, expanding card, spatial navigation, continuity]
cost: low
material: []
composition: spatial-canvas
motion_language: state-transition
a11y_risk: low
conflicts: []
uses: [techniques/view-transitions, motion/shape-morphing, motion/interface-motion, motion/easing-and-springs]
stack: [view transitions api, motion layout animations, flip technique, native shared element transitions]
typography: "Titles keep their identity across the morph (same element, scaled and moved), so the reader's eye never loses its place."
assets: "Thumbnails and detail images must be the same picture at different crops; nothing extra."
tradeoff: "Makes navigation legible and calm at almost no cost; done wrong (slow, bouncy, everywhere) it delays every task."
verification: studied
sources: ["source|ibelick/motion-primitives@120f64f:components/core/morphing-dialog.tsx (shared layout ids between trigger and dialog, focus handling, Escape)|MIT|2026-12-19", "source|ibelick/motion-primitives@120f64f:components/core/transition-panel.tsx (keyed content swap with variants)|MIT|2026-12-19", "own|techniques/view-transitions|MIT|2026-12-19"]
---

# Spatial morph navigation

## Concept and effect

When the visitor taps a card, the card does not vanish while a new page loads; it grows into the page. Its image becomes the hero, its title moves to the heading position, its background expands to fill the screen, and the remaining content fades in around it. Going back reverses the motion and returns the card to its slot in the list. The interface behaves like a single continuous space in which detail views are *closer* rather than *elsewhere*.

## Creative rationale

This is the pattern for products people navigate many times: shops, galleries, apps, schedules, file browsers. It reduces disorientation (the visitor sees where the detail came from and where it will return) and lends quality through continuity rather than decoration, which is why it suits even restrained interfaces at intensity 1–2. Expressive brands can lengthen and soften it; functional tools keep it short.

It is wrong for long-form scrolling pages without list-to-detail structure, and wrong when motion would delay frequent actions (a morph on every row of a spreadsheet).

## Visual anatomy

- **Origin**: the tapped element in its list or grid.
- **Shared parts**: image, title, container shape: elements that exist in both views and morph between their positions and sizes.
- **New content**: everything only in the detail view, fading or sliding in after the shared parts land.
- **Exit**: the reverse morph on back, landing exactly in the origin slot, even if the list was scrolled.
- **Timing**: 250–400 ms in functional contexts, up to 600 ms in expressive ones.

## Implementation

For multi-page sites and frameworks with routing, use the View Transitions API ([[techniques/view-transitions]]): give the origin's image and title a `view-transition-name` (unique per page, so set it only on the tapped card just before navigating), and the matching elements on the detail page the same names. The browser captures both states and animates position and size; style the animation with `::view-transition-group()` rules. For single-page apps, layout animation libraries match elements by a shared layout id and animate with transforms (the FLIP technique: measure first, change, measure last, invert, play). Native platforms have container transforms and shared element transitions built in ([[disciplines/platform-conventions]]).

Morph position and size with transforms; crossfade content that changes shape (text reflow) rather than scaling text.

## Assets

The thumbnail and the detail image must be the same photograph, cropped differently, so the morph keeps identity. Define focal points so both crops keep the subject.

## Motion and interaction

Use a decelerating curve (or a critically damped spring) for opening, a slightly faster one for closing. Shared parts move first; new content follows by 50–100 ms. No overshoot in functional products; a small one is acceptable in playful ones. Interrupting (back during the morph) must reverse smoothly, not wait.

## Responsive alternatives

On phones the morph fills the screen; on desktop the detail may open as a large panel or dialog with the list still visible behind, morphing from the card into the panel. On very low-end devices, a plain crossfade is acceptable; the information architecture must not depend on the motion.

## Accessibility and performance

- Reduced motion: replace movement with an immediate swap or a 150 ms crossfade.
- Focus moves to the detail heading after opening and returns to the originating card on close; a dialog version traps focus and closes on Escape.
- The URL changes with the view, so back, share and refresh work.
- Cost is low; avoid morphing very large DOM subtrees, and never block input for the animation's duration.

## Failure modes

- **Slow and bouncy**: 800 ms springs on a shop's product grid make every visit feel sluggish.
- **Lost origin**: the reverse morph lands at the top of the list because scroll position was not restored.
- **Duplicate names**: two elements with the same transition name break the capture.
- **Scaled text**: titles stretched during the morph instead of crossfaded.
- **Focus left behind** on the list after opening.

## Prompt fragments

- "Tapping a product card morphs its image into the detail hero and its title into the page heading using view-transition-name set only on the tapped card; new content fades in 80 ms after the shared parts land."
- "Open in 320 ms with cubic-bezier(0.2, 0, 0, 1); close in 260 ms; under reduced motion, crossfade in 150 ms."
- "Back returns the card to its exact slot with scroll restored; focus returns to the card."
- "Acceptance: navigation works identically without the API (plain page load), and the reverse morph lands in place after the list was scrolled."

## Provenance

Studied: Motion Primitives' morphing dialog (MIT) matches the trigger and the dialog by shared layout ids so image, title and container animate between them, and handles Escape and focus; its transition panel (MIT) swaps keyed content with enter and exit variants. The View Transitions approach is documented in our existing technique module. Timing ranges are aligned with the motion tokens in our easing-and-springs module. The interruption, scroll-restoration and focus rules are our synthesis.
