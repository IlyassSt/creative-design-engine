---
id: motion/easing-and-springs
type: motion
title: Easing and Springs
summary: "The physics and tokens behind motion feel: damped spring equation, damping ratio regimes, mapping stiffness and damping to duration, cubic-bezier tokens, Material 3 spring tokens and CSS linear() springs."
categories: [all]
intensity: [0, 5]
keywords: [easing, spring, cubic-bezier, damping, stiffness, bounce, overshoot, timing function, linear easing]
tasks: [design-system, motion, motion-production, refine, design, learn-technique]
related: [motion/interface-motion, motion/reduced-motion, motion/shape-morphing, disciplines/design-tokens, methodologies/procedural-motion-engineering]
---

# Easing and Springs

Easing is the part of motion users feel without noticing. Two animations with identical duration and distance read as "snappy", "lazy", "mechanical" or "alive" purely through their velocity profile. Choose curves on purpose and store them as tokens; never reach for `ease-in-out` by habit.

## Core principles

### The damped spring

A spring animation is the solution of a damped harmonic oscillator. With displacement `x` from the target, mass `m`, damping coefficient `c` and stiffness `k`:

```
m·x'' + c·x' + k·x = 0
ω₀ = √(k/m)                 natural angular frequency (rad/s)
ζ  = c / (2·√(k·m))          damping ratio (dimensionless)
```

The damping ratio decides the character:

- **Under-damped, ζ < 1** — overshoots and oscillates around the target:
  `x(t) = e^(−ζω₀t) · (A·cos(ω_d t) + B·sin(ω_d t))`, with `ω_d = ω₀·√(1−ζ²)`.
  Peak overshoot fraction = `exp(−πζ / √(1−ζ²))`: ζ 0.6 → ~9.5%, ζ 0.8 → ~1.5%, ζ 0.9 → ~0.15%.
- **Critically damped, ζ = 1** — the fastest approach with no overshoot:
  `x(t) = (A + B·t) · e^(−ω₀t)`.
- **Over-damped, ζ > 1** — slow, sluggish creep to the target. Rarely useful in UI.

Overshoot means _physical position_: use it for things that move (position, scale, size). For colour, opacity and blur, overshoot produces nonsense values (opacity 1.08, a colour past its target) — use ζ = 1 for those.

### Mapping stiffness and damping to duration

Springs have no fixed duration; they settle asymptotically. The practical duration is the **settling time** to within 2% of the target:

```
under-damped:     T_settle ≈ 4 / (ζ · ω₀)
critically damped: T_settle ≈ 5.8 / ω₀
```

Inverting it lets you design from a target duration (mass 1):

```
ω₀ = 4 / (ζ · T)      k = ω₀²      c = 2·ζ·√k
```

Example: you want a 300 ms move with slight life (ζ = 0.8). ω₀ = 4/(0.8·0.3) = 16.7, k ≈ 278, c ≈ 26.7. Perceived duration is shorter than settling time — the last 10% of travel is nearly invisible — so a spring with a 350 ms settle feels like a ~250 ms tween.

**Unit trap:** Material 3 specifies _damping ratio_ ζ. Motion (`motion`, MIT) and React Native Reanimated take _absolute_ damping `c`. Convert with `c = 2ζ√(k·m)`. Passing `damping: 0.8` to Motion produces a wildly bouncy spring. Motion also accepts `{ visualDuration, bounce }`, where `bounce` 0 is critical damping and ~0.25 is a gentle overshoot — the friendlier API when designers own the numbers.

### Material 3 spring tokens (damping ratio / stiffness)

Material 3 splits springs into **spatial** (position, size, rotation — may overshoot) and **effects** (colour, opacity — never overshoot):

| Token           | Expressive ζ / k | ~settle | Standard ζ / k | ~settle |
| --------------- | ---------------- | ------- | -------------- | ------- |
| Fast spatial    | 0.6 / 800        | 236 ms  | 0.9 / 1400     | 119 ms  |
| Default spatial | 0.8 / 380        | 257 ms  | 0.9 / 700      | 168 ms  |
| Slow spatial    | 0.8 / 200        | 354 ms  | 0.9 / 300      | 257 ms  |
| Fast effects    | 1.0 / 3800       | 94 ms   | same           |         |
| Default effects | 1.0 / 1600       | 145 ms  | same           |         |
| Slow effects    | 1.0 / 800        | 205 ms  | same           |         |

(Settling times computed from the formulas above.) Material's own research notes that the Expressive scheme does not suit every context — a bank or medical tool should use Standard. That maps directly to the intensity scale: Standard at intensity 0–2, Expressive at 3+.

### Cubic-bezier tokens

When you need fixed durations (CSS transitions, timelines, video), use a small named set:

| Token                 | Curve                             | Use                                          |
| --------------------- | --------------------------------- | -------------------------------------------- |
| standard              | `cubic-bezier(0.2, 0, 0, 1)`      | most on-screen moves                         |
| emphasized-decelerate | `cubic-bezier(0.05, 0.7, 0.1, 1)` | entrances, things arriving                   |
| emphasized-accelerate | `cubic-bezier(0.3, 0, 0.8, 0.15)` | exits, things leaving                        |
| standard-decelerate   | `cubic-bezier(0, 0, 0, 1)`        | small entrances                              |
| standard-accelerate   | `cubic-bezier(0.3, 0, 1, 1)`      | small exits                                  |
| linear                | `linear`                          | progress, rotation loops, scrubbed timelines |

`ease-in` on an entrance is almost always wrong: the element starts slowly where the eye is looking and arrives at full speed, which reads as a crash. `ease-in-out` on UI makes everything feel delayed because nothing happens in the first 20% of the duration.

### Material duration and easing tokens (verified 2026-12-19)

From the Material Web token set v0_192 (Apache-2.0), for non-spring transitions:

| Tier       | Tokens                    | Use                                                   |
| ---------- | ------------------------- | ----------------------------------------------------- |
| short      | 50 / 100 / 150 / 200 ms   | hover, press, small state changes, icon swaps         |
| medium     | 250 / 300 / 350 / 400 ms  | component expand and collapse, cards, sheets entering |
| long       | 450 / 500 / 550 / 600 ms  | full-screen transitions, large surfaces               |
| extra-long | 700 / 800 / 900 / 1000 ms | rare, choreographed moments only                      |

Easing: standard and emphasized `cubic-bezier(0.2, 0, 0, 1)`, emphasized-decelerate `cubic-bezier(0.05, 0.7, 0.1, 1)` for elements entering, emphasized-accelerate `cubic-bezier(0.3, 0, 0.8, 0.15)` for elements leaving, and legacy `cubic-bezier(0.4, 0, 0.2, 1)`. Entering motion decelerates and leaving motion accelerates; leaving is usually shorter, around 70–80% of the entering duration.

## Implementation

**CSS springs with `linear()`.** Since 2023 every evergreen browser supports `linear()` easing with arbitrary stops, so you can bake a spring into CSS. Generate it once at build time:

```js
// Sample a unit spring (0 → 1) into a CSS linear() easing.
function springEasing({ zeta = 0.8, stiffness = 380, mass = 1 }, samples = 40) {
  const w0 = Math.sqrt(stiffness / mass);
  const T = zeta < 1 ? 4 / (zeta * w0) : 5.8 / w0; // settling time, s
  const pos = (t) => {
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
    }
    return 1 - (1 + w0 * t) * Math.exp(-w0 * t); // critical
  };
  const stops = Array.from({ length: samples + 1 }, (_, i) => +pos((i / samples) * T).toFixed(4));
  stops[samples] = 1;
  return { easing: `linear(${stops.join(', ')})`, duration: Math.round(T * 1000) };
}
// springEasing({ zeta: 0.8, stiffness: 380 }) → { easing: 'linear(0, 0.0566, …, 1)', duration: 257 }
```

Emit the result into tokens: `--spring-default-spatial: linear(...)` and `--spring-default-spatial-dur: 257ms`. A baked spring is not interruptible with velocity carry-over, so use it for state transitions; use a JS spring (Motion, Anime.js v5 springs, Reanimated) for drag release and gestures, where the initial velocity is the user's flick velocity.

**Gesture handoff.** When a drag ends, start the spring with the pointer's velocity (px/s, normalised by remaining distance). Without that, the element visibly "stops then restarts", which is the clearest tell of a non-physical animation.

**Fixed-frame contexts.** In offline rendering ([[motion/deterministic-rendering]]) evaluate the analytic solution at time `t` rather than stepping an integrator per frame; integration drifts with frame rate, while the closed form is exact for any `t`.

**Choosing per element.** Pair curves with the motion category from [[motion/interface-motion]]: feedback uses fast effects springs; spatial continuity uses default spatial; large sheets use slow spatial; anything opacity-only uses an effects spring or `standard`.

## Accessibility

- Overshoot and oscillation are vestibular triggers for some users. Under `prefers-reduced-motion: reduce`, swap spatial springs for ζ = 1 effects springs or a 150 ms opacity crossfade ([[motion/reduced-motion]]).
- Bounce on text blocks harms reading: the text is legible only after it settles. Keep ζ ≥ 0.9 on anything containing words.
- Long settle tails delay `transitionend`; never gate focus moves or announcements on animation completion.
- Springs with ζ < 0.5 visibly oscillate several times; reserve those for playful, opt-in moments at intensity 4–5.

## Verification

1. **Token inventory.** Every easing in the codebase resolves to a named token; grep for `cubic-bezier(` and `ease-in-out` outside the token file.
2. **Plot it.** Paste each `linear()` curve into a browser DevTools easing editor, or plot `pos(t)` — overshoot should match the table (ζ 0.8 → ~1.5%).
3. **Unit check.** For every library spring, confirm whether it takes ζ or absolute damping; log the computed ζ = c / (2√(k·m)).
4. **Effects never overshoot.** Assert opacity stays within [0, 1] across all frames (record with Playwright, or log values from `requestAnimationFrame`).
5. **Interrupt test.** Reverse a gesture mid-flight; velocity should carry over with no visible stop.
6. **Context match.** Functional products use Standard tokens; Expressive tokens appear only where the intensity profile is 3 or higher.
