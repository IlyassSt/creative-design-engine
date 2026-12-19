---
id: patterns/layered-panel-wipe
type: pattern
title: Layered panel wipes between scenes
summary: "Scenes change by sliding solid panels over one another, like set flats in a theatre, instead of fading. A panel rises over the hero, carries the next content, and fixed UI stays legible through blend modes."
related: [techniques/view-transitions, motion/camera-language, motion/scroll-choreography, motion/interface-motion]
categories: [marketing, portfolio, ecommerce, storytelling, motion-graphics]
avoid: [dashboard, saas, desktop-app, ai-assistant]
intensity: [3, 5]
keywords: [panel wipe, slide over, panel transition, scene change, curtain transition, section takeover, clip-path wipe, layered panels, blend mode ui, exclusion blend]
cost: low
material: []
composition: layered-depth
motion_language: state-transition
a11y_risk: medium
conflicts: []
uses: [techniques/view-transitions, motion/camera-language, techniques/scroll-driven-animations]
stack: [css clip-path, css transforms, view transitions api, scroll-driven animations, mix-blend-mode]
typography: "Fixed UI (wordmark, nav, price) in one weight and size that survives every background via exclusion or difference blending."
assets: "Each scene needs a full-bleed background (video, image or flat colour); panels are solid colour, never decorative."
tradeoff: "Gives a page the rhythm of edited film for very little cost; overused, it becomes a slideshow and hides where content is."
verification: studied
sources: ["prompt|motionsites-web-builder@1.0.0:examples/prompt-hero.md (black panel slides up over a video hero, fixed UI in exclusion blend, gallery inside the panel)|no-license-study-only|2026-12-19", "source|DavidHDev/react-bits@14b5503:src/content/Components/FlowingMenu/FlowingMenu.jsx (band revealed by clip-path inset from the entry edge)|MIT+Commons-Clause (study only)|2026-12-19", "source|ibelick/motion-primitives@120f64f:components/core/transition-panel.tsx (keyed panels with enter/exit variants)|MIT|2026-12-19"]
---

# Layered panel wipes between scenes

## Concept and effect

Instead of fading from one section to the next, a solid panel slides in from an edge and covers the previous scene, carrying the next one on its surface. Scenes are stacked like flats on a stage: the hero stays fixed while the next panel rises over it, then a third panel crosses from the side. Small fixed elements (wordmark, menu, a price or chapter number) stay on top and invert their colour automatically as panels pass behind them. The effect is edited and physical: the page has cuts, but they are deliberate wipes rather than dissolves.

## Creative rationale

Wipes suit brands with a strong sense of sequence: fashion collections, film and music, product chapters, case studies. They give each scene a clear beginning and end, which is something fade-ups never do, and they feel tactile because solid planes move rather than pixels dissolving. The pattern pairs naturally with full-bleed media (each panel holds one image or one video) and with restrained typography.

Avoid it when visitors need to compare or scan content across sections; covering the previous scene hides it.

## Visual anatomy

- **Base scene**: often a fixed, full-viewport video or image hero.
- **Panels**: full-width solid planes (black, white, a brand colour) that enter from one edge, each a container for one scene's content.
- **Edge**: straight, or with a large radius on the leading edge that relaxes to square as the panel settles.
- **Fixed UI**: a few elements with `mix-blend-mode: difference` or `exclusion` in white, which invert against whatever passes beneath.
- **Optional band reveal**: on hover in menus, a colour band wipes in from the edge the pointer entered, carrying a marquee.

## Implementation

Scroll version: the hero is `position: sticky` (or fixed within a container); the next section has a higher z-index and an opaque background, so normal scrolling slides it over the hero. Add `clip-path: inset(...)` or a translated leading edge driven by scroll-driven animation for shaped wipes. Navigation version: use the View Transitions API ([[techniques/view-transitions]]) with a `clip-path` keyframe on the new view's snapshot (`inset(100% 0 0 0)` to `inset(0)`), so the new page wipes over the old one. Menu band: compute which edge the pointer entered from (compare distance to the top and bottom edges of the item) and animate `clip-path: inset()` from that edge.

Fixed blended UI needs no JavaScript; test it over every scene, because blend results depend on what is beneath.

## Assets

One full-bleed asset per scene (or a flat colour), chosen so their edge colours make a deliberate sequence (dark, light, accent). Panels themselves carry no texture; their solidity is the point.

## Motion and interaction

Wipes last 500–900 ms with a strong ease-out (fast start, long settle) for navigation, or follow scroll exactly for section takeovers. One direction per page (usually bottom-to-top), with at most one contrasting horizontal wipe for a chapter break. Content inside an arriving panel may lag slightly (50–100 ms) behind the panel edge to suggest weight.

## Responsive alternatives

On phones, keep vertical wipes (natural with scrolling) and drop horizontal ones. Fixed blended UI still works, but test small text: difference blending over mid-grey makes text vanish. Replace it with a solid background chip if any scene has mid-tone areas behind the UI.

## Accessibility and performance

- Under reduced motion, use instant cuts or short opacity crossfades instead of moving panels.
- Covered content must remain reachable: the DOM order follows the visual order, and focus moves into the new panel after a navigation wipe.
- Blend-mode UI can fail contrast over mid tones; verify contrast against each scene, not just the hero.
- Cost is low: transforms and clip-path on opaque layers. Avoid wiping over live blur or video in other layers on mobile.

## Failure modes

- **Slideshow fatigue**: every section wipes; nothing feels like an event.
- **Lost orientation**: no indication of where the visitor is in the sequence; add chapter numbers.
- **Mid-grey blend failure**: fixed UI disappears over certain images.
- **Panel with no content**: a wipe that only reveals another wipe.
- **Fighting directions**: panels entering from three different edges on one page.

## Prompt fragments

- "The hero video is sticky; the next section is an opaque black panel with a 48 px radius on its top edge that relaxes to 0 as it reaches the top, sliding over the hero with normal scroll."
- "Wordmark, menu and price are fixed, white, with mix-blend-mode exclusion, and stay legible over the video, the black panel and the white outro; check contrast on each."
- "Navigation between case studies uses a view transition whose new snapshot wipes in with clip-path inset(100% 0 0 0) → inset(0) over 700 ms; reduced motion uses a 150 ms crossfade."
- "Acceptance: every scene change is a wipe or a cut, never a fade-up, and focus lands in the new scene."

## Provenance

Studied: a MotionSites example prompt (local skill copy, no declared license, read for study only) for a fashion archive specifies a full-viewport video hero, a black panel that slides up over it, a scattered gallery inside that panel and a white outro, with all fixed UI in exclusion blending; the same prompt also shows a recreation artefact (a developer note set as visible caption text), a reminder that reverse-engineered prompts carry mistakes. React Bits' FlowingMenu (MIT plus Commons Clause, study only) reveals a band with `clip-path: inset()` from the edge the pointer entered. Motion Primitives' transition panel (MIT) swaps keyed panels with enter and exit variants. The scroll and View Transitions implementations, the blend-contrast check and the failure modes are our synthesis.
