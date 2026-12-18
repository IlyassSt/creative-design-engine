---
id: workflows/learn-technique
type: workflow
title: "Learn a technique"
summary: "Understand and reproduce a visual or motion technique from first principles: isolate the mechanism, build a minimal dependency-free version, add parameters, then document accessibility, performance and failure modes."
tasks: [learn-technique]
size: small
related: [workflows/recreate-reference, workflows/discover-resources, methodologies/procedural-motion-engineering, techniques/shader-backgrounds, techniques/svg-filters, techniques/canvas-2d]
---

# Learn a technique

Learning a technique means being able to rebuild it from nothing and to say when not to use it. Copying a snippet from a component site does neither. This workflow produces a minimal working version and the knowledge to adapt it.

## Activation

Use when the user asks "how is this effect made", "teach me", "how do I do X" for a visual or motion effect (grain, halftone, fluted glass, text reveal, scroll-pinned sequence, shader gradient), or when another workflow needs a technique the team has not built before. If the goal is a faithful rebuild of a specific design, use [[workflows/recreate-reference]].

## Steps

1. **Understand.** Name the effect and its perceptual purpose: what it makes the viewer feel or notice. Check whether a module already covers it (`creative route "<effect>"` or the `styles/` and `techniques/` folders) and read it first.
2. **Isolate the mechanism.** Reduce the effect to its core operation. Examples: grain is per-pixel noise blended at low opacity; fluted glass is a periodic horizontal displacement of the image; a word-by-word reveal is staggered opacity and blur per span. Name the platform primitive that implements it (CSS, SVG filter, Canvas 2D, WebGL fragment shader).
3. **Build minimal.** One HTML file, no dependencies, under roughly 80 lines, showing the mechanism alone.
4. **Parameterize.** Expose the 2 to 4 values that change the character (intensity, scale, speed, direction) and show two contrasting settings.
5. **Harden.** Add the reduced-motion path, a contrast check for any text over the effect, a fallback when the primitive is missing (feature-detect WebGPU and fall back to WebGL2, for example), and measure frame cost.
6. **Contextualize.** Write when the technique fits and when it does not, using the project's category and intensity.

## Outputs

- A minimal, runnable demo file.
- Parameter table with ranges and their visual effect.
- Notes on accessibility, performance cost and fallback.
- When-to-use and when-not-to-use guidance, ideally added to `CREATIVE.md` if the project will use the technique.

## Exit criteria

- The demo runs without external dependencies and demonstrates the mechanism in isolation.
- The user can change at least two parameters and see a predictable change.
- Reduced-motion behavior and a fallback are implemented, not just described.
- Measured frame cost is stated (for example, under 2 ms per frame at 1440 by 900 on the test machine).
- Failure modes are named (for example banding, moiré, unreadable text, battery drain on mobile).
