---
id: techniques/scroll-driven-animations
type: technique
title: CSS Scroll-Driven Animations
summary: "Native scroll-linked animation with animation-timeline scroll() and view(), named timelines and animation-range: compositor-run progress bars, reveals, parallax and pinned scenes without JavaScript, with safe defaults."
categories: [marketing, storytelling, portfolio, ecommerce, event-platform, saas, corporate]
intensity: [1, 5]
keywords: [scroll-driven animation, scroll-driven, scroll-linked, animation-timeline, scroll timeline, view timeline, animation-range, scroll progress, reveal on scroll, parallax css]
cost: low
role: motion
material: []
a11y_risk: medium
conflicts: []
related: [motion/scroll-choreography, motion/reduced-motion, techniques/view-transitions, motion/interface-motion, disciplines/accessibility]
---

# CSS Scroll-Driven Animations

CSS scroll-driven animations replace the time axis of a normal CSS animation with scroll progress. You write ordinary `@keyframes`; instead of playing over seconds, they advance as a scroller moves or as an element crosses the viewport. They became Baseline on 2026-10-27 (Chrome 115, Firefox 159, Safari 26), so for new work they are the default way to build scroll-linked motion; JavaScript libraries remain useful for snapping, complex pinning and non-CSS targets.

## When to use

Use them for:

- reading progress indicators and section progress;
- reveal-on-entry effects for content blocks (short, readable ramps);
- moderate parallax on decorative layers;
- pinned "sticky stage" scenes where beats change as the reader scrolls ([[motion/scroll-choreography]]);
- header shrink, shadow-on-scroll and other scroll-state styling;
- horizontal galleries driven by vertical scroll.

Prefer GSAP ScrollTrigger (free, Webflow no-charge license) or similar when you need snapping to timeline labels, scrubbing canvas/WebGL uniforms, or callbacks on enter/leave. Prefer an `IntersectionObserver` + class toggle when an effect should play once with a fixed duration rather than scrub. Do not use scroll-driven motion on functional surfaces such as dashboards, forms and settings pages, where content position must stay predictable.

## Implementation

**Two timeline types.**

- `scroll()` — progress of a scroll container from top to bottom (anonymous: `scroll(root block)`, `scroll(nearest)`).
- `view()` — progress of an element's visibility as it passes through its scrollport. Ranges: `cover` (first pixel enters to last pixel leaves), `contain`, `entry`, `exit`, `entry-crossing`, `exit-crossing`.

```css
/* 1. Reading progress bar */
.progress { position: fixed; inset: 0 0 auto; height: 3px; background: currentColor;
  transform-origin: 0 50%; animation: grow linear both; animation-timeline: scroll(root block); }
@keyframes grow { from { scale: 0 1; } }

/* 2. Reveal on entry, written as an enhancement so content is visible by default */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal { animation: reveal linear both; animation-timeline: view();
              animation-range: entry 10% entry 70%; }
    @keyframes reveal { from { opacity: 0; translate: 0 2.5rem; } }
  }
}

/* 3. Parallax on a decorative layer: drifts 20% of its height while crossing the viewport */
@media (prefers-reduced-motion: no-preference) {
  .hero-bg { animation: drift linear both; animation-timeline: view();
             animation-range: cover; }
  @keyframes drift { from { translate: 0 -10%; } to { translate: 0 10%; } }
}

/* 4. Header gains a shadow after 80px of scroll */
.site-header { animation: lift linear both; animation-timeline: scroll();
               animation-range: 0 80px; }
@keyframes lift { to { box-shadow: 0 1px 0 rgb(0 0 0 / .08), 0 8px 24px rgb(0 0 0 / .06); } }
```

**Named timelines** let one element's scroll drive another's animation. Use `view-timeline: --card block` on the tracked element and `animation-timeline: --card` on the animated one; if they are not ancestor/descendant, hoist the name with `timeline-scope: --card` on a shared ancestor.

**Pinned scenes** use `position: sticky` for the stage and a tall wrapper as the timeline subject, with per-beat `animation-range` (`contain 0% contain 33%`, and so on). See [[motion/scroll-choreography]] for pacing.

**Easing.** Use `linear` as the animation timing function (scroll is already the reader's input curve) and shape motion with keyframe offsets instead. Non-linear timing on scrubbed animations makes content feel like it lags behind the scrollbar.

**Fallback.** In the rare remaining browsers without support, the `@supports` gate leaves content in its final, visible state. For JavaScript-driven fallbacks, the `scroll-timeline` polyfill exists but adds main-thread cost; usually a static fallback is better.

**JS access.** `new ScrollTimeline({ source: document.documentElement, axis: 'block' })` and `new ViewTimeline({ subject: el })` work with the Web Animations API (`el.animate(keyframes, { timeline, rangeStart: 'entry 0%', rangeEnd: 'entry 100%' })`) for dynamic setups.

## Accessibility

- Write motion inside `@media (prefers-reduced-motion: no-preference)` so reduced-motion users get complete, static content by default ([[motion/reduced-motion]]).
- Reveal ranges must finish early: content should be fully opaque by the time it reaches the middle of the viewport, where people read. `entry 10% entry 70%` achieves this; `cover 0% cover 100%` keeps text half-transparent for a long distance.
- Parallax only on decorative layers, never on text, and keep displacement under ~15% of the element's height.
- Keyboard and find-in-page must land on visible content. Because these animations are driven by actual scroll position, focusing an element scrolls it into view and its animation advances — check that its visible state at that position is legible.
- Do not hijack scrolling; native scroll-driven animations do not, which is one of their advantages over scroll-jacking libraries.

## Performance

- Animations of `transform`, `opacity` and some `filter` values on scroll timelines run on the compositor in Chromium and do not touch the main thread — smooth even when JavaScript is busy. Firefox and Safari also offload common cases.
- Animating layout properties (`height`, `top`, `width`, `margin`) or paint-heavy properties (`box-shadow`, `background-position`) on a scroll timeline forces work on every scroll frame. The header shadow example is cheap because it applies to one small element; do not repeat it on hundreds of cards.
- Each animated element with `view()` adds a small amount of bookkeeping. Hundreds are fine; thousands on a long list are not — apply reveals to section containers, not every list item.
- Bundle cost: zero. Replacing a scroll library typically removes 20–70 KB of JavaScript.
- Large `will-change` usage to "help" can exhaust GPU memory on mobile; let the browser decide.

## Failure modes

- **Invisible content.** Initial state `opacity: 0` outside a supports/motion gate leaves content hidden in unsupported or reduced contexts. Fix: write the visible state as the default.
- **Half-faded reading.** Ranges that are too long keep text semi-transparent while being read. Fix: short ramps, early completion.
- **Wrong scroller.** `scroll()` resolves to the nearest scroll container; an `overflow: auto` wrapper you forgot about becomes the source and nothing animates. Fix: `scroll(root)` or name the timeline explicitly.
- **Timeline scope errors.** Named timeline used outside its subtree without `timeline-scope`; animation silently does nothing.
- **Easing lag.** `ease-in-out` on scrubbed animations feels disconnected from the scrollbar. Fix: `linear` plus keyframe offsets.
- **Over-choreography.** Every block sliding in from a different direction reads as noise and slows scanning. Reserve scroll motion for the few moments that carry the story.
