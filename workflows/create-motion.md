---
id: workflows/create-motion
type: workflow
title: "Create interface or web motion"
summary: "Add motion to an interface or web page that communicates state, hierarchy or continuity: classify the motion, define meaning and tokens, implement with the lightest tool, and verify timing, performance and reduced motion."
tasks: [motion]
size: standard
related: [motion/interface-motion, motion/easing-and-springs, motion/scroll-choreography, motion/reduced-motion, techniques/view-transitions, techniques/scroll-driven-animations, methodologies/procedural-motion-engineering, workflows/produce-motion-graphics]
---

# Create interface or web motion

Motion is information. In an interface it explains where something came from, what changed and what matters now. This workflow adds motion that does those jobs and leaves out motion that only decorates.

## Activation

Use when the user asks to animate, add transitions, micro-interactions, scroll effects, page transitions or hover motion to a live site or app. For rendered video (launch films, explainers, social clips) use [[workflows/produce-motion-graphics]]. For a single hover tweak, use [[workflows/quick-task]].

## Steps

1. **Discover.** Read `CREATIVE.md` for the motion stance and any motion tokens. Check installed libraries with `creative detect` (for example Motion, GSAP, Anime.js, Lenis) before adding a new one.
2. **Understand and classify.** Decide which kind of motion this is: interface (state change, 100 to 400 ms, interruptible), cinematic web (scroll or time driven story), or ambient (background loops). Functional categories (dashboard, corporate, desktop-app) stay mostly interface motion.
3. **Art direct.** Write one line of meaning per animation: "the panel slides from the button that opened it, so the user sees the relationship". Any animation without a meaning is cut.
4. **Specify.** For each animation: trigger, properties, from and to values, duration, easing or spring, stagger, interruption behavior, and the reduced-motion alternative. Prefer two or three durations and one or two easings. For springs, separate spatial (position and size, may overshoot slightly) from effects (color and opacity, no overshoot); see [[motion/easing-and-springs]].
5. **Choose the lightest tool.** CSS transitions for state changes; View Transitions for page and layout changes ([[techniques/view-transitions]]); CSS scroll-driven animations for scroll-linked progress ([[techniques/scroll-driven-animations]]), which are Baseline as of late 2026; a library only for sequencing, springs or physics CSS cannot express.
6. **Implement.** Animate `transform` and `opacity` where possible. Wrap motion in `@media (prefers-reduced-motion: no-preference)` or provide an explicit reduced path; libraries such as Lenis need to be disabled manually under reduced motion.
7. **Inspect.** Record the interaction, frame-step key transitions, check simultaneous motions do not compete, and test interruption (click again mid-animation).
8. **Verify.** Run a performance trace during the motion and check reduced-motion behavior.

## Outputs

- Motion spec table (element, trigger, meaning, values, timing, reduced-motion alternative).
- Implementation using existing tokens, or new motion tokens added to the system.
- A short recording or frame strip of key animations.

## Exit criteria

- Every animation has a recorded meaning and a reduced-motion alternative that leaves content fully visible.
- Interface transitions finish within 400 ms; nothing blocks input while animating.
- No long tasks over 50 ms during scroll or transition in a performance trace; layout-triggering properties are not animated on large elements.
- Animations are interruptible without jumps.
- No new animation library was added when CSS or an installed one sufficed.
