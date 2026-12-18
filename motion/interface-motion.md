---
id: motion/interface-motion
type: motion
title: Interface Motion
summary: "Functional motion for product UI: durations scaled by distance and size, purposeful motion categories, enter/exit asymmetry, and the line between interface, cinematic and offline video motion."
categories: [saas, dashboard, mobile-app, desktop-app, ai-assistant, ecommerce, corporate, marketing, event-platform]
intensity: [0, 3]
keywords: [micro-interactions, ui animation, transition duration, enter exit, hover feedback, state change, motion tokens]
tasks: [design, design-system, refine, motion, review, quick]
related: [motion/easing-and-springs, motion/reduced-motion, disciplines/interaction-design, disciplines/design-tokens, techniques/view-transitions, motion/camera-language]
---

# Interface Motion

Interface motion exists to answer a question the user is already asking: *what just happened, where did it go, and what can I do now?* If an animation does not answer one of those questions, it is decoration, and decoration in a tool someone uses forty times a day becomes friction by the third use.

## Three kinds of motion

Keep these separate in your head and in your codebase. Most motion mistakes come from importing the rules of one into another.

| | Interface motion | Cinematic web motion | Offline video production |
|---|---|---|---|
| Purpose | Feedback, orientation, continuity | Atmosphere, narrative, brand | Storytelling with full authorial control |
| Trigger | User input, state change | Scroll, page load, time | The timeline |
| Typical duration | 80–400 ms | 600 ms – several seconds | Shots of 1–8 s, beat-locked |
| Interruptible | Always | Usually | Never (viewer is passive) |
| Frame budget | Must never block input | Can use GPU heavily | Unlimited: render offline |
| Rules module | this one | [[motion/scroll-choreography]], [[motion/camera-language]] | [[motion/deterministic-rendering]], [[motion/audiovisual-sync]] |

A settings panel is interface motion even on a cinematic marketing site. A product launch film is offline video even if it is built from HTML. Never force cinematic timing into a functional surface: a 900 ms modal entrance in a banking app is a bug, not a style.

## Core principles

**1. Every animation has a job.** Classify it before you write it. The useful categories:

- **Feedback** — confirms input was received (button press, toggle, drag pickup). 80–150 ms. Must start within one frame of input.
- **State change** — a component changes mode (accordion opens, checkbox ticks, tab switches). 150–250 ms.
- **Spatial continuity** — an element moves between places so the user can track it (list item expands into a detail view, card flies to a cart). 250–400 ms, shared-element where possible.
- **Hierarchy and attention** — a new toast, an inline validation error, a badge count. Short entrance, then stillness; never loop.
- **Loading and progress** — communicates that time is passing and roughly how much remains. Skeletons, determinate bars, never a spinner for under 300 ms of wait (it flashes).
- **Atmosphere** — ambient motion with no informational content. Rare in interfaces; belongs at intensity 3+ only and must be pausable.

If you cannot name the category, delete the animation.

**2. Duration scales with distance and size.** Small things moving short distances should be fast; large surfaces moving across the screen need longer so the eye can follow. A practical model:

```
duration_ms ≈ clamp(120, 150 + 0.25 × distance_px + 0.03 × area_kpx², 450)
```

Roughly: a 24 px icon flip is ~120 ms, a 320 px dropdown ~200 ms, a full-height side sheet ~300 ms, a full-screen route transition ~350–400 ms. On mobile, distances are smaller in CSS pixels but relative to the viewport they are larger, so the same token set works. Wearables run ~30% faster; large desktop and TV surfaces ~20–30% slower.

**3. Enter slower than exit.** Entering content needs to be noticed and parsed; leaving content is already understood. Use roughly 60–75% of the enter duration for the exit, and use different curves: enter with a decelerating curve (arrives and settles), exit with an accelerating curve (leaves under its own momentum). A dialog: enter 250 ms `cubic-bezier(0.05, 0.7, 0.1, 1)`, exit 150–180 ms `cubic-bezier(0.3, 0, 0.8, 0.15)`.

**4. Motion follows a consistent spatial model.** If a detail view slides in from the right, going back slides it out to the right. If a sheet rises from the bottom, it dismisses downward. Inconsistent directions break the user's mental map of where things live.

**5. Stagger sparingly.** Staggering list items by 20–40 ms each helps parse a group, but cap the total: the last item should start no later than ~150 ms after the first. A 30-item stagger at 50 ms makes the user wait 1.5 s for content they asked for.

**6. Interruptible by default.** Any animation triggered by input must be retargetable mid-flight. A user who opens and immediately closes a menu should see it reverse from where it is, not finish opening first. Springs and the Web Animations API handle this; chained `setTimeout` choreography does not.

**7. Motion never gates content.** Content is interactive and readable from the first frame of its entrance. Do not disable a button until its fade-in finishes.

## Implementation

Define motion as tokens, not magic numbers scattered through components ([[disciplines/design-tokens]]):

```css
:root {
  --dur-instant: 80ms;   /* press feedback */
  --dur-fast: 150ms;     /* hover, small state */
  --dur-medium: 250ms;   /* menus, accordions, dialogs enter */
  --dur-slow: 350ms;     /* sheets, route transitions */
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-enter: cubic-bezier(0.05, 0.7, 0.1, 1);
  --ease-exit: cubic-bezier(0.3, 0, 0.8, 0.15);
}

.menu {
  transition: opacity var(--dur-fast) var(--ease-exit),
              transform var(--dur-fast) var(--ease-exit);
  opacity: 0; transform: translateY(-4px) scale(0.98);
  transform-origin: top left; /* grow from the trigger */
}
.menu[data-open] {
  transition-duration: var(--dur-medium);
  transition-timing-function: var(--ease-enter);
  opacity: 1; transform: none;
}
```

Note the trick: the base state holds the *exit* timing, the open state holds the *enter* timing, so asymmetry falls out of CSS transitions without JavaScript.

Animate only `transform` and `opacity` (and `filter` sparingly) so work stays on the compositor. Animating `height` for accordions is acceptable with `interpolate-size: allow-keywords` or the `grid-template-rows: 0fr → 1fr` pattern, but test on a low-end Android device.

For enter/exit of elements that unmount, CSS now handles this natively with `@starting-style` and `transition-behavior: allow-discrete`:

```css
.toast { transition: opacity 200ms, translate 200ms, display 200ms allow-discrete; }
.toast:not([hidden]) { opacity: 1; translate: 0 0; }
@starting-style { .toast:not([hidden]) { opacity: 0; translate: 0 8px; } }
.toast[hidden] { opacity: 0; translate: 0 8px; }
```

For shared-element continuity across states or routes, prefer [[techniques/view-transitions]] over hand-rolled FLIP. In React, Motion (`motion`, MIT) gives `layout` animations and interruptible springs; see [[motion/easing-and-springs]] for spring tokens.

Hover motion should be subtle (≤ 4 px translation, ≤ 1.03 scale) and must not be the only affordance: touch devices have no hover. Gate hover effects with `@media (hover: hover) and (pointer: fine)`.

## Accessibility

- Respect `prefers-reduced-motion: reduce` by replacing spatial movement with opacity or instant changes, not by removing feedback entirely. Details in [[motion/reduced-motion]].
- Never flash content more than three times per second (WCAG 2.3.1).
- Anything that moves for more than 5 seconds and starts automatically needs a pause control (WCAG 2.2.2).
- Focus must move with spatial transitions: when a dialog opens, focus enters it immediately, not after the animation.
- Live regions (toasts, validation) announce on insertion; animation must not delay the DOM insertion that triggers the announcement.
- Vestibular triggers in UI: large-scale zooms, parallax, spinning. Keep interface motion to translation under ~1/3 of the viewport and opacity.

## Verification

1. **Name the job.** For each animation, write its category (feedback, state, continuity, hierarchy, progress, atmosphere). Anything unlabeled is removed.
2. **Token audit.** Search for raw `ms` and `cubic-bezier(` values outside the token file; each one is either promoted to a token or justified.
3. **Interrupt test.** Click a toggle twice within 100 ms. The element should reverse smoothly from its current position, never jump or queue.
4. **Repeat test.** Perform the most common action 20 times in a row. If you notice yourself waiting for an animation, shorten it.
5. **Throttled test.** In DevTools, set CPU 4× slowdown. Feedback must still begin within one frame; no layout properties should appear in the Performance panel's animation tracks.
6. **Reduced-motion test.** Emulate `prefers-reduced-motion: reduce` (Playwright: `page.emulateMedia({ reducedMotion: 'reduce' })`). Every state change must still be perceivable.
7. **Context check.** If the surface is functional (dashboard, settings, checkout), no animation exceeds 400 ms and nothing loops.
