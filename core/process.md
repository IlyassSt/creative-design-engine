---
id: core/process
type: core
title: The creative process, scaled to the task
summary: Discover → Understand → Art direct → Explore → Specify → Implement → Inspect → Refine → Verify, and the shorter paths used for standard, small and micro tasks.
related: [core/principles, intelligence/decision-engine, workflows/quick-task, workflows/design-page-or-component]
---

# The creative process, scaled to the task

Process is a tool, not a ritual. The router picks a task size, and the size decides how much process runs. Never force the full process onto a button, a spacing fix or a bug.

| Size | Typical task | Stages | Modules loaded |
|---|---|---|---|
| micro | Fix padding, change a color, adjust a hover state | Understand → Implement → Verify | ≤ 2 |
| small | Refine a component, review a screenshot, pick a library | Understand → Specify → Implement → Verify | ≤ 5 |
| standard | Design a page, a screen, a motion moment | Discover → Understand → Art direct → Specify → Implement → Inspect → Verify | ≤ 10 |
| major | New identity, redesign, design system, showreel | All nine stages | ≤ 14 |

## The nine stages

1. **Discover** — inspect the project (`creative detect`), existing design sources (`CREATIVE.md`, `DESIGN.md`, tokens, components), constraints and the people it serves. See [[intelligence/project-discovery]].
2. **Understand** — restate the goal, the audience, the category and the success criteria. Resolve ambiguity with one focused question rather than assumptions when the difference matters.
3. **Art direct** — set the governing idea, three words, typographic voice, color roles, motion character and banned moves. Record them in `CREATIVE.md`.
4. **Explore** — produce two or three genuinely different directions (not variations of one), each with its rationale and trade-offs. Choose with the user.
5. **Specify** — write the specification at the right precision: fluid rules for most interfaces, exact measurements for approved references. See [[methodologies/visual-specification-engineering]].
6. **Implement** — build with the existing stack; add dependencies only for a stated job. Accessibility and reduced motion are built in, not added later.
7. **Inspect** — render it. Take desktop and mobile screenshots, test keyboard and reduced motion, measure performance. Look at the result as a designer, not just a test runner.
8. **Refine** — fix the weakest two or three things first. Repeat inspection.
9. **Verify** — check the acceptance criteria, record decisions, and report honestly what was and was not verified.

## Lightweight paths

**Micro:** read the surrounding code, make the change consistent with existing tokens and patterns, check it at one mobile and one desktop width. Do not introduce new styles, dependencies or a creative direction.

**Small:** state the intent in one or two sentences, apply the relevant discipline module, verify against its checks.

## Exit discipline

A task is finished when its acceptance criteria are met and verified, not when the code compiles. Unit tests prove behavior, not artistic quality: visual work is verified by looking at rendered output.
