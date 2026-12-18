---
id: workflows/generate-specification
type: workflow
title: "Generate a visual specification"
summary: "Produce a build-ready spec from a design intent, comp or reference: frame, scaling, type metrics, assets, z-plan, motion and interaction tables, and objective acceptance criteria an implementer can test."
tasks: [specify]
size: standard
related: [methodologies/visual-specification-engineering, methodologies/prompt-engineering, methodologies/procedural-motion-engineering, disciplines/responsive-layout, disciplines/accessibility, workflows/recreate-reference]
---

# Generate a visual specification

A specification is the handoff artifact: another person or agent should be able to build the design from it without seeing the designer. This workflow produces one and stops; implementation is a separate step.

## Activation

Use when the user asks for a spec, handoff document, build instructions, a prompt for another builder, or "exact measurements" for a design. Also use before delegating a complex hero, showcase or motion sequence to another agent. Skip it for fluid, rule-based UI that the design system already covers.

## Steps

1. **Discover.** Gather the source: a comp, a screenshot, a prototype, or a written direction. Read `CREATIVE.md` for tokens and constraints so the spec references them rather than inventing new values.
2. **Understand.** Identify which regions are compositions (exact, measured) and which are systems (fluid, rule-based). Write that split at the top of the spec.
3. **Art direct.** Restate the direction and the signature moment in two or three lines so the implementer knows what must survive any compromise.
4. **Specify.** Follow [[methodologies/visual-specification-engineering]]:
   - frame and units
   - scaling model per element, with clamp() formulas
   - type metrics (cap height, baseline, tracking per size)
   - layout regions and responsive recomposition
   - asset list with crops, focal points, formats
   - z-plan with parallax factors
   - motion table with durations and curves
   - interaction table with keyboard and reduced-motion columns
5. **Write acceptance criteria.** Binary checks: diff thresholds, position tolerances, contrast pairs, breakpoints, performance budget.
6. **Package.** If the spec will be fed to an agent, also produce a sectioned prompt with `creative prompt <pattern> "<brief>" --size standard` and paste spec values into its sections ([[methodologies/prompt-engineering]]).
7. **Verify the spec itself.** Read it as the implementer: list every place you would have to guess. Resolve each guess or mark it as an implementer decision with a constraint.

## Outputs

- Spec document in Markdown with the sections above.
- Annotated reference image with measured guides, if a visual source exists.
- Optional sectioned prompt for agent handoff.
- A short list of open decisions left to the implementer, each bounded.

## Exit criteria

- Every element in the composition has a position rule, a size rule and a scaling model.
- Every animated element has duration, curve, trigger and reduced-motion behavior.
- Every interactive element has keyboard and focus behavior.
- Acceptance criteria are binary and include at least one visual diff or position check, one contrast check and one responsive check.
- A read-through finds no unbounded guesses.
