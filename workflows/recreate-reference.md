---
id: workflows/recreate-reference
type: workflow
title: "Recreate a reference"
summary: "Learn from a reference design by measuring it into a spec, separating transferable technique from protected identity, rebuilding it with the project's own content and checking fidelity with objective diffs."
tasks: [recreate]
size: standard
related: [methodologies/visual-specification-engineering, methodologies/art-direction, methodologies/design-critique, disciplines/optical-alignment, workflows/learn-technique, workflows/generate-specification]
---

# Recreate a reference

Recreation is a way to learn technique by building it precisely. The ethical line and the craft line are the same: take the structure, measurements and methods; do not take someone else's brand, copy, imagery or proprietary assets.

## Activation

Use when the user shares a screenshot, video or URL and asks to recreate, replicate, match or build "something like this". Also use when converting a static comp into code with high fidelity. If the user only wants to understand how an effect works, use [[workflows/learn-technique]].

## Steps

1. **Discover.** Obtain the reference at a known size (for example a 1440 by 900 screenshot). Ask what the user owns: if the reference is their own design, full fidelity is the goal; if it belongs to someone else, the goal is technique on their own content.
2. **Understand.** Decompose the reference into layers: layout grid, type, color, imagery, effects, motion, interaction. For each, mark *technique* (learnable: a grid ratio, an easing, a masking method) or *identity* (protected: logo, copy, photography, distinctive illustration, exact brand palette).
3. **Art direct.** For third-party references, decide what replaces each identity element using the project's own direction ([[methodologies/art-direction]]).
4. **Specify.** Measure into a spec with [[methodologies/visual-specification-engineering]]: design frame, coordinates of key points, clamp() scaling, type metrics (cap height, tracking), z-plan, motion curves, interaction table. Note uncertain values as estimates with their measurement method.
5. **Implement.** Build the structure first with grey boxes positioned from the spec, then type, then imagery, then effects, then motion. Each layer is checked before the next.
6. **Inspect.** Overlay the build on the reference at the design frame (50 percent opacity or difference blend) and list deviations.
7. **Refine.** Fix deviations in order of visual weight: large positions and sizes first, then type metrics, then color, then micro-details.
8. **Verify.** Run a pixel diff and the responsive and accessibility checks.

## Outputs

- Layer decomposition with technique versus identity marked.
- Measured spec.
- The implementation, using the project's own content and assets for third-party references.
- Overlay and diff images with the final diff ratio.

## Exit criteria

- For own-design recreations: pixel diff at the design frame within 1 percent (2 to 4 percent if fonts or images differ legitimately), key points within 2 px.
- For third-party references: no protected identity elements remain; structure and technique are recognizable as learned, not copied.
- The build works at 390 px with a deliberate recomposition, not a squeezed desktop layout.
- Contrast, focus and reduced-motion checks pass even if the reference failed them.
