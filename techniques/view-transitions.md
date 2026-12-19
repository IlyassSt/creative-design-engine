---
id: techniques/view-transitions
type: technique
title: View Transitions
summary: "Same-document and cross-document View Transitions: snapshot-based crossfades and shared-element morphs with view-transition-name, custom ::view-transition pseudo-element animations, types, and reduced-motion handling."
categories: [saas, ecommerce, portfolio, marketing, mobile-app, corporate, event-platform, storytelling]
intensity: [1, 4]
keywords: [view transitions, page transition, shared element transition, startviewtransition, view-transition-name, mpa transition, route animation]
cost: low
role: motion
material: []
a11y_risk: low
conflicts: []
related: [motion/interface-motion, motion/shape-morphing, motion/reduced-motion, motion/easing-and-springs, techniques/scroll-driven-animations]
---

# View Transitions

The View Transitions API animates between two states of a page by taking a snapshot of the old state, updating the DOM, and animating from the old snapshot to the new live rendering. Elements given the same `view-transition-name` in both states are matched and morphed — position, size and appearance — which gives you shared-element continuity (a thumbnail becoming a hero image, a card becoming a detail page) without manual FLIP measurements.

Status (2026-12): same-document transitions have been Baseline since October 2025; cross-document (multi-page) transitions became Baseline on 2026-12-08.

## When to use

Use view transitions when a state change has **spatial continuity** worth showing:

- list → detail navigation where an item expands into its page;
- tab or filter changes where items reorder (each item keeps its name, so it slides to its new position);
- route changes in a multi-page site that should feel connected (a persistent header stays put while content crossfades);
- theme switches with a circular reveal from the toggle;
- gallery → lightbox.

Avoid them for high-frequency interactions (typing, sliders, every keystroke filter) — each transition blocks rendering for a moment and captures snapshots. Avoid long, cinematic transitions in functional apps: 200–350 ms is the range from [[motion/interface-motion]]. Do not use them to disguise slow navigation; the transition waits for the new page and cannot hide a 2-second server response.

## Implementation

**Same-document (SPA or any DOM update):**

```js
function go(update) {
  if (!document.startViewTransition) return update();   // graceful fallback
  return document.startViewTransition(update);           // update may be async
}
// example: open a product detail
card.addEventListener('click', () => {
  card.querySelector('img').style.viewTransitionName = 'product-hero';
  go(async () => {
    card.querySelector('img').style.viewTransitionName = '';
    await renderDetail(card.dataset.id);                 // detail <img> has view-transition-name: product-hero
  });
});
```

Every `view-transition-name` must be unique among rendered elements at capture time; duplicates abort the transition. Assign names just before the transition (as above) when many elements could match.

**Cross-document (MPA):** opt in on both pages with CSS; no JavaScript needed.

```css
@view-transition { navigation: auto; }
.site-header { view-transition-name: header; }        /* stays fixed across pages */
.article-hero { view-transition-name: hero; }          /* morphs if present on both pages */
```

Both pages must be same-origin. Use `pageswap` and `pagereveal` events to set names dynamically (e.g. name only the clicked card), and `<link rel="expect" href="#hero" blocking="render">` to avoid transitioning before the hero is parsed.

**Customising the animation.** The browser builds a pseudo-element tree: `::view-transition-group(name)` (animates position and size), containing `::view-transition-old(name)` and `::view-transition-new(name)` (crossfade by default). Style them like any animation:

```css
@media (prefers-reduced-motion: no-preference) {
  ::view-transition-group(product-hero) {
    animation-duration: 320ms;
    animation-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }
  ::view-transition-old(root) { animation: 160ms cubic-bezier(0.3, 0, 0.8, 0.15) both fade-out; }
  ::view-transition-new(root) { animation: 240ms cubic-bezier(0.05, 0.7, 0.1, 1) 60ms both fade-in; }
}
@keyframes fade-out { to { opacity: 0; } }
@keyframes fade-in  { from { opacity: 0; } }
```

Note the enter/exit asymmetry: the old view leaves quickly, the new one arrives a little later and settles. Use `view-transition-class` to style groups of names at once, and transition **types** (`document.startViewTransition({ update, types: ['forward'] })`, or `@view-transition { types: forward }` / `:active-view-transition-type(forward)`) to make "back" slide the opposite way from "forward", keeping the spatial model consistent.

**Aspect-ratio changes.** When a 4:3 thumbnail becomes a 16:9 hero, old and new snapshots are stretched by default. Fix with `::view-transition-old(product-hero), ::view-transition-new(product-hero) { height: 100%; object-fit: cover; overflow: clip; }`.

**Frameworks.** React has an experimental `<ViewTransition>` component; Astro and Next.js provide integrations. They all compile to the same browser API.

## Accessibility

- Wrap custom animations in `prefers-reduced-motion: no-preference`. With reduce, the default root crossfade is gentle; you can shorten it further: `::view-transition-group(*) { animation-duration: 150ms; }` or disable with `animation: none`.
- Focus management is unchanged by the API: after a same-document navigation, move focus to the new main heading or content, and update `document.title`.
- Announce route changes in SPAs with a polite live region; the visual transition is not announced.
- During the transition, the page is not interactive (pointer events hit the pseudo-elements). Keep durations short so input is not swallowed.
- Morphing large elements across the screen is a vestibular risk at full intensity; keep travel moderate and the duration short.

## Performance

- Capture renders the old state into textures; cost scales with the number of named elements and their pixel area. A few named elements plus the root is cheap; naming 200 list items is not.
- Rendering is paused between capture and the update callback resolving. A slow async update (network fetch) freezes the screen; fetch data *before* starting the transition.
- The animations themselves run on the compositor (transform/opacity on snapshots), so they stay smooth even under main-thread load.
- Cross-document transitions add no JavaScript; same-document transitions add a few lines. No library needed.
- Large full-viewport snapshots on low-memory phones can fail; the browser then skips the transition. Design so a skipped transition is acceptable.

## Failure modes

- **Duplicate names.** Two visible elements share a `view-transition-name`; the transition is skipped with a console error. Fix: assign names only to the active element.
- **Stretched images.** Aspect-ratio change without `object-fit` rules.
- **Frozen UI.** Starting the transition before data is ready. Fix: await data first, then call `startViewTransition` with a synchronous DOM update.
- **Everything morphs.** Naming too many elements produces a swarm of independent movements. Fix: one or two shared elements; crossfade the rest.
- **Directionless navigation.** The same slide for forward and back breaks the spatial model. Fix: transition types.
- **Cinematic timing in tools.** 800 ms page transitions in an admin interface. Fix: 200–350 ms.
