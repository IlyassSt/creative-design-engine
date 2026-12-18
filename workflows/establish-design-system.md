---
id: workflows/establish-design-system
type: workflow
title: "Establish a design system"
summary: "Turn an art direction and the existing UI into a token architecture, type and spacing scales, motion tokens and core component specs, verified by migrating real screens rather than by a showcase page."
tasks: [design-system]
size: major
related: [disciplines/design-tokens, disciplines/typography, disciplines/spacing-rhythm, disciplines/color, disciplines/accessibility, motion/easing-and-springs, methodologies/creative-constraints, methodologies/art-direction, workflows/audit-project]
---

# Establish a design system

A design system is the art direction made enforceable. Its success is measured by how many decisions it removes from everyday work, not by how many components it contains.

## Activation

Use when the user asks for a design system, tokens, a theme, a style guide or foundations, or when an audit shows heavy drift (for example more than 20 distinct grays or 15 font sizes). Requires a direction: if `CREATIVE.md` has none, run [[workflows/explore-directions]] first or at least a short [[methodologies/art-direction]] pass. Do not start a full system for a single landing page; a token file is enough there.

## Steps

1. **Discover.** Run `creative detect` and `creative audit` to inventory existing values: colors, sizes, spacing, radii, shadows, durations and where they are defined. Note the stack's token mechanism (CSS variables, Tailwind theme, platform tokens).
2. **Understand.** Cluster existing values. Most products already have an implicit system buried under drift; the goal is to find it, then cut the outliers.
3. **Art direct.** Confirm the direction and constraints. Decide the expressive axis and the limits per lever.
4. **Explore.** Before committing, try two candidate type-scale ratios (for example 1.2 and 1.25) and two neutral ramps on one real, dense screen. Pick by legibility and hierarchy, not by a showcase.
5. **Specify foundations.** Build three token tiers per [[disciplines/design-tokens]]: primitives (raw values), semantic (roles such as `text-primary`, `surface-raised`, `action`), component (only where a component truly needs its own). Define a type scale (5 to 7 steps, ratio 1.2 to 1.333 for UI) with line heights, a spacing scale on a 4 or 8 px base, radii, elevation (borders or shadows, chosen once), and motion tokens: 2 or 3 durations and named easings or springs, with a functional and an expressive set if the product needs both (see [[motion/easing-and-springs]]).
   Accessibility lives in the tokens: every text-on-surface pair in the semantic layer meets 4.5:1 (3:1 for large text and boundaries) in every theme; a focus ring token and a reduced-motion token set are defined.
6. **Specify core components.** Button, input, select, checkbox, card or container, navigation, dialog, toast. For each: anatomy, states (default, hover, focus-visible, active, disabled, loading, error), sizes, and touch target minimum of 44 px.
7. **Implement.** Write tokens in the stack's native form. Refactor components to consume semantic tokens only.
8. **Inspect by migration.** Migrate two or three real screens to the system. Screens reveal gaps that a showcase page hides.
9. **Refine.** Fill gaps found in migration, then record usage rules and the banned list in `CREATIVE.md`.
10. **Verify.** Run `creative audit` on the migrated screens against the system's limits and re-check the contrast matrix in every theme.

## Outputs

- Token files (primitive, semantic, component) in the stack's format.
- Type, spacing, radius, elevation and motion scales with rationale.
- Component specs with full state tables.
- Contrast matrix for all semantic pairs per theme.
- Migrated screens as proof, with before and after token counts.
- Updated `CREATIVE.md` constraints section.

## Exit criteria

- `creative audit` on migrated screens shows counts within the system's limits.
- All semantic text pairs pass contrast in every theme.
- Every core component has all states specified and implemented, including focus-visible.
- No component consumes primitive tokens directly.
- `creative validate` passes for any modules or templates added.
