---
id: workflows/refine-implementation
type: workflow
title: "Refine an implementation"
summary: "Improve an existing build in tight screenshot-critique-fix loops: fix blocking issues and the two weakest dimensions per round, keep changes inside the current system, and stop when criteria pass."
tasks: [refine]
size: small
related: [methodologies/design-critique, methodologies/visual-specification-engineering, disciplines/optical-alignment, disciplines/spacing-rhythm, workflows/review-screenshots, workflows/quick-task]
---

# Refine an implementation

Refinement turns a working build into a finished one. It is iterative and bounded: each round looks, picks the most important fixes, applies them and looks again. It does not change direction; if the direction is wrong, stop and route to [[workflows/explore-directions]] or [[workflows/redesign-interface]].

## Activation

Use when the user asks to polish, tighten, refine, clean up or "make it feel finished", or after an implementation step in another workflow when critique found issues. For one isolated tweak, use [[workflows/quick-task]].

## Steps

1. **Understand.** Read `CREATIVE.md` and any spec. Confirm the acceptance criteria the build should meet.
2. **Capture.** Screenshot at 390 and 1440 px with key states (hover, focus, reduced motion, an error or empty state if relevant).
3. **Critique.** Run [[methodologies/design-critique]] quickly. Record S0 and S1 findings and the two lowest-scoring dimensions.
4. **Fix.** Apply fixes in that order. Common refinements: snap spacing to the scale, align edges to grid columns, apply optical adjustments to large type and icons ([[disciplines/optical-alignment]]), tighten display tracking, balance headline line breaks (`text-wrap: balance`), unify radii and durations, fix focus styles, crop images on their focal point.
5. **Stay inside the system.** Use existing tokens. If a fix genuinely needs a new value, add it to the tokens with a reason instead of hard-coding it.
6. **Re-capture and compare.** Same widths and states. Confirm fixed findings and check for regressions.
7. **Loop or stop.** Run at most three rounds by default. Stop early when no S0 or S1 remains and the weakest dimensions score at least 1.

## Outputs

- Changed files with a short change log grouped by finding.
- Before and after screenshots per round.
- Remaining findings, if any, with severity, for the user to decide on.

## Exit criteria

- No S0 or S1 findings remain.
- No rubric dimension scores 0; the two previously weakest improved.
- No new hard-coded values outside the token set.
- Acceptance criteria from the spec or category pass.
- No regression at either width or in the reduced-motion state.
