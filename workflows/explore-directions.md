---
id: workflows/explore-directions
type: workflow
title: "Explore creative directions"
summary: "Produce two or three genuinely different art directions, each with mood words, references as technique, constraints and a rendered key screen, so the choice is made on evidence before full build."
tasks: [explore]
size: major
related: [methodologies/art-direction, methodologies/creative-constraints, methodologies/design-critique, core/intensity-model, workflows/design-page-or-component, workflows/establish-design-system]
---

# Explore creative directions

Exploration exists to make the identity decision once, on purpose, before code accumulates around an accidental look. The output is a small set of distinct directions rendered on the same real content, so they can be compared fairly.

## Activation

Use when the user asks for directions, concepts, a moodboard, "look and feel", visual identity options or creative direction, or when a new product or redesign has no recorded art direction in `CREATIVE.md`. Not for adjusting an established identity; that is refinement. Not for functional additions inside a mature system.

## Steps

1. **Discover.** Read `CREATIVE.md` and run `creative route "<brief>"` to confirm category and intensity range. Gather brand facts, real content and audience as in [[intelligence/project-discovery]].
2. **Understand.** Write the job (persuade, operate, inform, immerse) and the hard requirements every direction must satisfy: accessibility floor, performance budget, platform conventions, required content.
3. **Art direct.** Create two or three directions with [[methodologies/art-direction]]. Each gets three mood words, a reference table (technique to learn, element not to take), a 60 to 120 word statement and a signature moment. Directions must differ in at least two of: material, pace, type stance, intensity. Three palettes on one layout is one direction.
   3b. **Anchor each direction on one idea.** A direction built from a single reference, material or concept, transformed for this product, stays coherent; averaging several references produces the generic middle. Run `creative directions "<brief>"` for technique combinations that differ in role and material, scored for coherence, intensity fit, accessibility and performance ([[methodologies/technique-combination]]); treat them as starting points, not answers.
4. **Explore.** Push each direction far enough to be distinct: vary material, pace, type stance or intensity, and kill any direction that collapses into another.
5. **Specify.** For each direction, a compact constraint set and banned list from [[methodologies/creative-constraints]], plus the key-screen layout regions.
6. **Implement.** Render the same key screen (usually the hero plus one content section) for each direction at 1440 and 390 px with real copy. Keep these as lightweight prototypes: one HTML file or one route each, no shared component refactors.
7. **Inspect.** Critique each render with [[methodologies/design-critique]], scoring identity fit, hierarchy, accessibility and feasibility (build cost, performance risk). Show the directions side by side with statements, scores and trade-offs; recommend one with reasons, but let the user choose. Hybrids are allowed only if the user states which axis comes from which direction.
8. **Refine.** On the chosen direction, fix S0 and S1 findings in the key-screen render so the recorded direction is proven, not aspirational.
9. **Verify.** Check the exit criteria, then write the chosen direction into `CREATIVE.md` under Direction and Constraints and archive the others with a one-line reason for rejection.

## Outputs

- Two or three direction briefs (mood words, references, statement, signature moment, constraints, intensity).
- Rendered key screen per direction at two widths.
- Comparison table: identity fit, hierarchy, accessibility, performance risk, build effort.
- Updated `CREATIVE.md` with the chosen direction.

## Exit criteria

- Directions pass the swap test (they would not fit a competitor unchanged) and differ on at least two axes.
- Each render uses real content and meets 4.5:1 body contrast and visible focus.
- The user has chosen a direction, and it is recorded in `CREATIVE.md`.
- Rejected directions are archived with reasons, not deleted silently.
