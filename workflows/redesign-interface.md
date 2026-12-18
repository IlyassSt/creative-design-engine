---
id: workflows/redesign-interface
type: workflow
title: "Redesign an interface"
summary: "Redesign an existing product or site through the full process, preserving what works and what users depend on, while replacing a weak identity and hierarchy with a directed, verified system."
tasks: [redesign]
size: major
related: [workflows/audit-project, workflows/explore-directions, workflows/establish-design-system, methodologies/art-direction, methodologies/design-critique, disciplines/information-architecture, disciplines/platform-conventions, core/process]
---

# Redesign an interface

A redesign is not a restyle. It starts from what the current design fails at and what users rely on, and changes only what serves those findings. Redesigns that skip the diagnosis usually trade old problems for new ones and break habits for no gain.

## Activation

Use when the user asks to redesign, revamp, modernize, overhaul or rebrand an existing interface across several screens. If the request concerns one screen or component, use [[workflows/design-page-or-component]]. If the user only wants to know what is wrong, use [[workflows/audit-project]].

## Steps

1. **Discover.** Run [[workflows/audit-project]] (or reuse a recent audit). Collect analytics or user feedback if available: which flows matter, where users drop off.
2. **Understand.** Write a "keep, change, remove" list. Keep: learned navigation, labels users search for, working flows, brand assets with equity. Change: failures from the audit. Remove: features or decoration nobody uses. Respect [[disciplines/platform-conventions]]; breaking familiar patterns costs usability.
3. **Art direct.** If identity is part of the problem, run [[workflows/explore-directions]]. Otherwise, sharpen the existing direction and write it down.
4. **Explore.** Redesign the two most important screens first (often the entry screen and the core task) in the chosen direction. Compare with the originals side by side.
5. **Specify.** Extend or create the system ([[workflows/establish-design-system]]). Write specs for new layouts, including responsive recomposition and interaction tables.
6. **Implement.** Migrate screen by screen behind a flag or on a branch, starting with shared foundations (tokens, layout shell, navigation). Keep URLs, form field names and keyboard shortcuts stable unless the change is intentional and communicated.
7. **Inspect.** Critique each migrated screen ([[methodologies/design-critique]]) at mobile and desktop widths.
8. **Refine.** Fix S0 and S1 findings and the two weakest rubric dimensions per screen.
9. **Verify.** Re-run the audit on the new version and compare scorecards and metrics with the baseline.

## Outputs

- Baseline audit and "keep, change, remove" list.
- Recorded direction and constraints in `CREATIVE.md`.
- Before and after screenshots for each migrated screen at two widths.
- Updated tokens and component specs.
- Comparison report: rubric scores and token counts before versus after.

## Exit criteria

- Every S0 and S1 finding from the baseline audit is resolved or explicitly deferred with a reason.
- No rubric dimension scored lower after the redesign than before on any migrated screen.
- Core flows complete with keyboard only, and contrast meets 4.5:1 for body text.
- Items on the keep list remain intact (navigation labels, URLs, critical flows).
- Reduced-motion state verified for every new animation.
