---
id: templates/prompts/component-refinement
type: prompt
title: Component refinement
summary: "Compact prompt for improving an existing component without redesigning it: diagnose against tokens and states, change the smallest set of properties, keep the API stable and verify visually."
tasks: [refine, quick, redesign]
categories: [all]
parameters: [component, problem]
related: [workflows/refine-implementation, workflows/quick-task, disciplines/design-tokens, disciplines/optical-alignment, disciplines/interaction-design, disciplines/accessibility]
---

# Component refinement

## Usage

Use for focused polish on one existing component: a button that looks off, a card with uneven spacing, a form field missing states, a navigation item with weak focus. It deliberately loads little context and asks for the smallest change that fixes the problem, because most refinement requests fail by turning into redesigns.

Parameters:

- `{{component}}` names the component and where it lives (file path or design-system name).
- `{{problem}}` is what is wrong, as observed ("icon and label look misaligned", "disabled state indistinguishable").

Size behavior: **micro** gives direction and constraints only, which is right for a single property fix. **small** adds diagnosis, implementation and verification for a full component pass. Standard and major sizes add nothing here; route larger work to the design-system or redesign templates.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Refine {{component}} in this {{category_name}} project: {{problem}}. Task: {{brief}}.
Change only what fixes the problem; the component should look like itself, done right.
<!-- section: context | sizes: small, standard, major -->
Read the component and the tokens it uses first. Diagnose in one list: which values are off-scale, which states are missing (hover, focus-visible, active, disabled, loading, error), and which alignments are mathematical but not optical.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Use existing tokens; add a token only if the scale truly lacks the value, and say so. Keep the public API (props, class names, slots) unchanged unless the problem is in the API.
Apply optical corrections where needed: icons nudged 1 px to center visually, padding on pill buttons slightly larger horizontally, cap-height alignment for icon and text.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Do not restyle neighbors, rename the component or introduce a new dependency. Text contrast stays at 4.5:1 or above, focus rings visible at 3:1, touch targets at least 44 px. Any added motion is under 200 ms and removed under prefers-reduced-motion.
<!-- section: verification | sizes: small, standard, major -->
Compare before and after screenshots at 1x and 2x, in light and dark themes, and in every state. Tab through it to check focus. Report the diff as a short list of property changes with the reason for each.
