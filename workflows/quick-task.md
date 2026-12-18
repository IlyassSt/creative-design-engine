---
id: workflows/quick-task
type: workflow
title: "Quick task"
summary: "The lightweight path for micro changes such as a button tweak, spacing fix or hover state: understand, change inside the existing system, verify the one thing touched. No art direction, no exploration."
tasks: [quick]
size: micro
related: [workflows/refine-implementation, workflows/design-page-or-component, disciplines/design-tokens, disciplines/accessibility]
---

# Quick task

Most design requests are small. Running the full creative process on "make this button a bit bigger" wastes time and, worse, invites scope creep: the agent restyles neighbors, introduces new tokens and changes things nobody asked about. This path does the small thing well and stops.

## Activation

Use for micro requests: adjust a button, padding, margin or spacing; change a color or font size; fix a typo, alignment, border, icon size, hover state, tooltip or focus ring; nudge one component. `creative route` selects it when micro signals appear and no major signals do. If the change turns out to touch several components or needs a new visual decision, say so and switch to [[workflows/refine-implementation]] or [[workflows/design-page-or-component]].

## Steps

1. **Understand.** Locate the element and read its current styles. Read only the parts of `CREATIVE.md` that apply (tokens, constraints). Do not load methodologies.
2. **Implement.** Make the change using existing tokens. If the requested value is not in the scale, pick the nearest token and mention it; add a new token only if the user confirms.
3. **Verify.** Check just what was touched:
   - the element at mobile and desktop widths
   - its hover, focus-visible and disabled states if it is interactive
   - contrast if a color changed (4.5:1 for text, 3:1 for UI boundaries)
   - touch target at least 44 px if size changed
   - that no other component shares the changed rule unintentionally

## Outputs

- The minimal diff.
- One or two sentences on what changed and, if relevant, which token was used instead of a raw value.
- A mention of anything noticed nearby that might deserve attention, without changing it.

## Exit criteria

- Only the requested element (or the shared token the user agreed to change) was modified.
- The change uses the project's tokens or an explicitly approved new value.
- Interactive states and contrast still pass for the changed element.
- No art direction, exploration or prompt composition was run.
