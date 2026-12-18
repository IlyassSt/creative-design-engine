---
id: motion/reduced-motion
type: motion
title: Reduced Motion
summary: "Designing the reduced-motion version as a first-class experience: what to remove, what to keep, substitution patterns per motion type, JS and library handling, autoplay and pause controls, and how to test it."
categories: [all]
intensity: [0, 5]
keywords: [prefers-reduced-motion, reduced motion, vestibular, accessibility motion, pause animation, motion sensitivity, wcag animation]
tasks: [design, motion, refine, review, audit, design-system, quick]
related: [disciplines/accessibility, motion/interface-motion, motion/scroll-choreography, motion/camera-language, motion/easing-and-springs, techniques/scroll-driven-animations]
---

# Reduced Motion

Some people experience dizziness, nausea, migraines or disorientation from on-screen motion — vestibular disorders affect a significant share of adults, and many more are affected situationally (concussion, migraine, motion sickness on a train). `prefers-reduced-motion: reduce` is how they tell you. Treat the reduced version as a designed experience, not a degraded one: it should be complete, clear and still recognisably the same brand.

**Reduced does not mean none.** The goal is to remove motion that causes discomfort while keeping motion that carries information. A toggle that silently changes state with no transition at all can be *less* accessible than one with a 150 ms fade.

## Core principles

**1. Classify motion by risk.**

| Higher risk — remove or replace | Lower risk — usually keep, shorten |
|---|---|
| Parallax and multi-layer depth | Opacity fades and crossfades |
| Scroll-linked movement, pinned sequences | Colour and background changes |
| Large-scale zoom and scale (> ~20% of viewport) | Small transforms (< ~8 px) on feedback |
| Spinning, rotating surfaces, 3D camera moves | Focus rings, underline reveals |
| Smooth-scroll interpolation and scroll-jacking | Progress bars and determinate loaders |
| Autoplaying video and ambient loops | Skeleton shimmer (if slow and low contrast) |
| Bounce, shake, overshoot springs | Instant layout state changes |

**2. Substitute, don't delete.** For each risky animation, choose a replacement that preserves its *job* ([[motion/interface-motion]]):
- spatial continuity (slide, shared element) → crossfade of 150–200 ms;
- scroll-scrubbed story → static sections in their final state, stacked in reading order;
- parallax hero → single still layer;
- camera fly-through → cuts between key framings;
- autoplay background video → poster image with an optional play button;
- spring overshoot → critically damped spring or short ease-out;
- kinetic headline → text present immediately, or a 200 ms fade.

**3. Final states must be complete.** Content that is revealed by animation (opacity 0 until scrolled into view) must be visible in the reduced version. The most common reduced-motion bug is invisible content because the reveal was removed but the hidden initial state was not.

**4. Respect, then offer.** Honour the OS setting by default, and on motion-heavy sites (intensity 3–5) also offer an in-page toggle, since many people who would benefit do not know the OS setting exists. Store the choice in `localStorage`.

**5. Pause is a separate requirement.** WCAG 2.2.2 requires that anything moving automatically for more than 5 seconds, in parallel with other content, can be paused, stopped or hidden — for *all* users, not only those with the preference set. WCAG 2.3.3 (AAA) asks that interaction-triggered motion can be disabled.

## Implementation

**CSS: write motion as an enhancement.** Default to the reduced state; add motion only when the user has not asked otherwise:

```css
.reveal { opacity: 1; }                       /* safe default */
@media (prefers-reduced-motion: no-preference) {
  .reveal { animation: rise 600ms cubic-bezier(0.05, 0.7, 0.1, 1) both;
            animation-timeline: view(); animation-range: entry 0% entry 60%; }
  @keyframes rise { from { opacity: 0; translate: 0 3rem; } }
}
```

This structure makes it impossible to ship hidden content to reduced-motion users, and it also protects browsers without scroll-driven animation support.

A global safety net for legacy code (use as backup, not as the design):

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 1ms !important; animation-iteration-count: 1 !important;
    transition-duration: 1ms !important; scroll-behavior: auto !important;
  }
}
```

(`1ms` rather than `0` so `animationend`/`transitionend` listeners still fire.)

**JavaScript: one source of truth, reactive to changes.**

```js
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const stored = localStorage.getItem('motion');           // 'reduce' | 'full' | null
export const motionReduced = () => stored ? stored === 'reduce' : mq.matches;
mq.addEventListener('change', () => location.reload());  // or re-init animations
document.documentElement.dataset.motion = motionReduced() ? 'reduce' : 'full';
```

Then style with `[data-motion="reduce"]` so the in-page toggle and the OS setting share one code path.

**Libraries.**
- Motion (React): `<MotionConfig reducedMotion="user">` turns transform and layout animations into instant changes while keeping opacity; `useReducedMotion()` for custom cases.
- GSAP: `gsap.matchMedia()` with `{ reduce: '(prefers-reduced-motion: reduce)' }` conditions; revert ScrollTriggers and pins in the reduced branch.
- Lenis: no built-in handling — do not construct Lenis when reduced.
- three.js / canvas: render a single still frame (or very slow ambient change) and stop the loop; stop pointer parallax.
- Lottie/dotLottie: show a meaningful static frame (`goToAndStop` the final or key frame), not frame 0 if frame 0 is empty.
- Video: `autoplay` only when not reduced; otherwise show `poster` with controls.

**View transitions.** Wrap custom view-transition animations in the `no-preference` query; with reduce, let the default crossfade run or shorten it to ~150 ms ([[techniques/view-transitions]]).

**Pause controls.** For ambient loops, carousels and background video, render a visible button with an accessible name that toggles between "Pause animation" and "Play animation", and pause automatically when the element is off-screen (`IntersectionObserver`) or the tab is hidden (`visibilitychange`).

## Accessibility

This entire module is accessibility; the specific obligations:

- **WCAG 2.2.2 Pause, Stop, Hide (A):** auto-moving content > 5 s needs a pause mechanism.
- **WCAG 2.3.1 Three Flashes (A):** no more than three flashes per second above thresholds.
- **WCAG 2.3.3 Animation from Interactions (AAA):** motion triggered by interaction can be disabled unless essential.
- **WCAG 2.2.1 / 2.2.2 interplay:** do not make content time out while an animation plays.
- Reduced motion is not a dark pattern opportunity: do not hide features or content from people who set it.
- Communicate state through more than motion — text, icons, ARIA states — so nothing depends on seeing an animation.

## Verification

1. **Emulate.** Chrome DevTools → Rendering → "Emulate CSS media feature prefers-reduced-motion: reduce"; Playwright `page.emulateMedia({ reducedMotion: 'reduce' })`; macOS Accessibility → Display → Reduce motion; Windows Settings → Accessibility → Visual effects → Animation effects off; iOS/Android equivalents.
2. **Screenshot diff.** Capture every page at several scroll positions in both modes; in reduced mode, no content is missing or invisible.
3. **Motion inventory.** List each animation with its reduced substitute. Any "removed" entry must state why its information is not needed.
4. **Live change.** Toggle the OS setting with the page open; the page adapts (or reloads) without a broken half-state.
5. **Pause test.** Every element moving longer than 5 s has a working, keyboard-reachable pause control, in both modes.
6. **Library check.** Search for `new Lenis`, `ScrollTrigger.create`, `autoplay`, `requestAnimationFrame` loops; each is gated.
