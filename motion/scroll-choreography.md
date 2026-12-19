---
id: motion/scroll-choreography
type: motion
title: Scroll Choreography
summary: "Designing motion driven by scroll position: storyboarding scroll as a timeline, pinned scenes, scrub vs trigger, pacing in viewport heights, smooth-scroll trade-offs and reduced-motion fallbacks."
categories: [marketing, storytelling, portfolio, event-platform, ecommerce, immersive-3d]
intensity: [2, 5]
keywords: [scroll animation, scrollytelling, scroll storytelling, scroll choreography, parallax, pinned section, pinned scene, scrolltrigger, scroll reveal, smooth scroll, lenis]
tasks: [design, motion, specify, redesign, refine, review]
role: motion
material: []
a11y_risk: medium
conflicts: []
related: [techniques/scroll-driven-animations, motion/camera-language, motion/reduced-motion, motion/kinetic-typography, disciplines/accessibility, techniques/three-d-scenes]
---

# Scroll Choreography

On a scroll-driven page the scrollbar *is* the timeline and the reader holds the playhead. That changes the design problem: you are not choreographing time, you are choreographing distance, and the reader can stop, reverse or skip at any moment. Good scroll choreography makes the reader feel in control of a story; bad choreography takes the scroll wheel hostage.

## Core principles

**1. Storyboard in viewport heights, not seconds.** Express every scene as a length in `vh` of scroll. A useful pacing baseline: one idea per 100–150 vh; a pinned scene of 200–300 vh for a sequence with 3–4 beats; never pin longer than ~400 vh without visible progress, or readers think the page is broken. Average wheel/trackpad scrolling moves ~100 vh per 1–2 seconds, so a 300 vh pin is roughly 4–6 seconds of attention.

**2. Decide scrub vs trigger per scene.**
- **Scrubbed** animation maps scroll progress directly to animation progress. Good for spatial explanations (an exploded product, a map zoom, a diagram that builds) because the reader controls the pace and can reverse to re-read.
- **Triggered** animation plays a fixed-duration timeline once an element crosses a threshold. Good for small reveals and emphasis. It must be fast (≤ 600 ms) because the reader keeps scrolling while it plays.
Mixing them in the same scene confuses the reader about who is in control.

**3. Content is readable at every scroll position.** Never let text sit mid-fade for a long stretch of scroll. Use short ramps: fade in over the first 10–15% of a scene's range, hold, fade out over the last 10–15%. A scrubbed headline that is 40% opaque for 80 vh is a contrast failure for 80 vh.

**4. Pins need an exit.** A pinned section must visibly progress (a counter, a step indicator, a moving element) so the reader knows scrolling is doing something. Unpin promptly when the sequence ends.

**5. Parallax is depth, not decoration.** Layer speed ratios should imply real distance: background 0.2–0.5× scroll speed, foreground 1.0–1.2×. More than three parallax layers or ratios beyond ~1.5× read as jitter, and vertical parallax on text harms reading.

**6. Do not hijack native scroll.** Smooth-scroll libraries (Lenis, package `lenis`; the old `@studio-freight/lenis` is deprecated) interpolate scroll for a weighted feel. They are acceptable at intensity 4–5 on narrative pages, but they break expectations for keyboard, find-in-page and assistive tech if misconfigured. Never use scroll-jacking that converts one wheel tick into a full-section jump on content pages.

**7. Choreography follows hierarchy.** The element that carries the message moves last and settles longest; supporting elements move first and less. If everything animates on entry, nothing is emphasised.

## Implementation

**Native first.** CSS scroll-driven animations reached Baseline in October 2026 (Chrome 115+, Firefox 159+, Safari 26+). They run on the compositor and need no JavaScript; see [[techniques/scroll-driven-animations]].

```css
/* A pinned 300vh scene whose inner stage scrubs through three beats */
.scene { height: 300vh; view-timeline: --scene block; }
.stage { position: sticky; top: 0; height: 100vh; overflow: clip; }

.beat-1 { animation: show linear both; animation-timeline: --scene;
          animation-range: contain 0% contain 33%; }
.beat-2 { animation: show linear both; animation-timeline: --scene;
          animation-range: contain 33% contain 66%; }

@keyframes show {
  0%, 100% { opacity: 0; translate: 0 2rem; }
  15%, 85% { opacity: 1; translate: 0 0; }   /* short ramps, long hold */
}
```

**GSAP ScrollTrigger** (GSAP is now free including all plugins, under Webflow's proprietary no-charge license) remains the most capable option for complex pins, snapping and timelines that also need non-CSS targets (canvas, WebGL uniforms):

```js
gsap.timeline({
  scrollTrigger: { trigger: '.scene', start: 'top top', end: '+=200%',
                   pin: true, scrub: 0.5, snap: { snapTo: 'labels', duration: 0.3 } }
})
  .addLabel('a').to('.product', { rotateY: 35 })
  .addLabel('b').to('.callout-b', { autoAlpha: 1, y: 0 })
  .addLabel('c');
```

`scrub: 0.5` adds a half-second catch-up that smooths wheel steps without the latency of a full smooth-scroll library. Snap to labels so the reader rests on a complete beat, not a half-animated frame.

**Driving WebGL from scroll.** Read progress once per frame into a uniform; never call `getBoundingClientRect()` per object per frame. With Lenis, drive both from one loop: `lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);`.

**Mobile.** iOS dynamic toolbars change `vh`; use `svh`/`lvh`/`dvh` deliberately (`100svh` for pinned stages so they never exceed the visible area). Reduce pin lengths by ~30% on touch devices, where scrolling is flick-based and long pins feel stuck.

## Accessibility

- Under `prefers-reduced-motion: reduce`, unpin scenes and render each beat as a normal stacked section in its final state. Lenis has no built-in reduced-motion handling — do not initialise it when the query matches.
- Keyboard users scroll with Space, Page Down and arrow keys; test that every beat is reachable and that focusable content inside a pinned stage is not hidden at the scroll position where it receives focus.
- Find-in-page (Ctrl+F) and anchor links must land on visible content. Hidden-until-scrolled text with `opacity: 0` is still found but invisible — set the final state when an element receives focus or is targeted by `:target`.
- Screen readers read DOM order, not visual order. The DOM sequence must tell the story on its own.
- Avoid scroll-linked zoom and rotation of large surfaces for vestibular safety; offer a page-level "reduce motion" toggle at intensity 4–5.

## Verification

1. **Storyboard table.** For each scene: range in vh, scrub or trigger, beats, the message each beat carries, and the reduced-motion fallback.
2. **Midpoint screenshots.** Capture every scene at 0%, 50% and 100% of its range (Playwright: `window.scrollTo` then screenshot). Text in each capture must meet contrast.
3. **Fling test.** On a phone, fling past a pinned section. The page must not trap or rubber-band, and content after it must render.
4. **Keyboard pass.** Tab through the whole page; every focused element is visible.
5. **Reduced-motion pass.** Emulate reduced motion; the page reads as a normal document with no pins.
6. **Performance trace.** Scroll the full page with a 4× CPU throttle; no long tasks over 50 ms during scroll, no layout thrash from scroll handlers.
