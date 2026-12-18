---
id: disciplines/interaction-design
type: discipline
title: Interaction design
summary: "Affordances, feedback, states, response-time budgets, forms, errors and recovery: designing how an interface behaves, not only how it looks."
categories: [all]
tasks: [audit, design-system, redesign, design, review, refine, specify, quick]
keywords: [interaction design, ux, states, feedback, affordance, hover, loading, empty state, error, forms, microinteractions]
related: [disciplines/accessibility, disciplines/information-architecture, disciplines/platform-conventions, motion/interface-motion, motion/easing-and-springs]
---

# Interaction design

Interaction design defines what an interface does in response to people: what looks actionable, what happens on press, how long it takes, what it says when something fails, and how users undo it. Visual polish on a static mockup hides most of these decisions; they only surface when the product is used. A design is not specified until its states are.

## Core principles

**Affordance and signifiers.** Interactive elements must look interactive in their resting state, not only on hover. Buttons have a fill or border; links have underlines or clearly distinct color in body text; draggable items show a handle; editable fields look like fields. Flat text that turns out to be a button fails users on touch devices, which have no hover.

**Every component has a full state set.** At minimum: default, hover (pointer devices), focus-visible, active/pressed, disabled, loading, and where relevant selected, checked, error, success, read-only and empty. Specify each; states that are left out get invented inconsistently during implementation. Disabled controls should explain why when possible (a tooltip or adjacent hint), or remain enabled and validate on submit.

**Feedback within time budgets.** Perceived responsiveness thresholds:
- ≤ 100ms: feels instantaneous. Press states, toggles and typing must respond in this window (INP target ≤ 200ms).
- 100ms–1s: noticeable delay; keep context, show subtle progress (button spinner) after ~300ms to avoid flicker.
- 1–10s: show progress; skeletons for content, determinate progress bars when duration is known.
- > 10s: allow backgrounding, show percentage/time remaining, and notify on completion.

**Optimistic UI where failure is rare and reversible.** Liking, reordering, toggling settings: update immediately, reconcile with the server, roll back with a clear message on failure. Do not use optimism for payments, deletions or anything irreversible.

**Prevent errors, then make them recoverable.** Constrain inputs (date pickers, input masks with `inputmode`), confirm only destructive and irreversible actions (and name the consequence: "Delete 3 projects"), and prefer undo over confirmation for common reversible actions (a toast with "Undo" for 5–10 seconds). Error messages state what happened, why, and how to fix it, next to the field, in text.

**Forms.** Labels above fields (fastest to scan, robust when translated), one column, logical grouping, `autocomplete` attributes, correct `type`/`inputmode` for mobile keyboards. Validate on blur or submit, not on every keystroke (except for constraints like password rules shown as a live checklist). Keep entered data after errors. Mark optional fields rather than required ones when most are required.

**Empty, loading and error states are designed screens.** An empty state explains what will appear and offers the first action. A loading state preserves layout (skeleton matching final geometry) to avoid shifts. An error state offers retry and keeps whatever content is still valid.

**Motion explains change.** Use transitions to show where something came from and went (a sheet slides from the edge it lives on, an item animates into a list), at 150–300ms for UI with decelerating easing. Motion that only decorates and delays interaction is a cost. See [[motion/interface-motion]].

**Direct manipulation has alternatives.** Drag-and-drop, swipe and pinch need button or menu equivalents (WCAG 2.5.7) and visible affordances; gestures are invisible by default.

**Consistency and conventions.** Same action, same placement, same wording across the product. Users bring expectations from their platform (see [[disciplines/platform-conventions]]); deviate only when the gain is clear.

## Application by context

- **SaaS and dashboards:** keyboard shortcuts for frequent actions (with a discoverable list, e.g. `?`), bulk actions with selection state, inline editing with clear save/cancel, filters that show active state and count, undo for destructive bulk actions.
- **E-commerce:** add-to-cart feedback without navigating away, persistent cart count, address and payment forms with autocomplete, clear stock and delivery states.
- **Marketing and landing:** interactions are few, so each must be fast and obvious: CTA states, form submission feedback, accessible accordions. Scroll-driven effects must never block reading or navigation.
- **Mobile apps:** thumb-reachable primary actions, platform gestures (swipe back on iOS, predictive back on Android), haptics for confirmations, pull-to-refresh only where content is time-based.
- **Desktop apps:** right-click context menus, multi-select with Shift/Cmd/Ctrl, drag between windows, menu bar commands with shortcuts.
- **AI assistants:** streaming output with a stop control, visible progress for tool use, editable prompts, regenerate and copy actions, clear indication of uncertainty and sources, and preserved conversation state on error.
- **Immersive 3D and storytelling:** clear entry instructions, a way to skip or exit the experience, and controls that do not hijack the scroll wheel without an obvious escape.

## Common mistakes

- Designing only the happy path: no empty, loading, error or long-content states.
- Hover-dependent discovery on touch devices.
- Spinners for everything, including sub-300ms operations, producing flicker.
- Disabled submit buttons with no explanation of what is missing.
- Confirmation dialogs for routine actions, training users to click "OK" blindly, while truly destructive actions get no friction.
- Toasts used for errors that require action and then disappear before they are read.
- Clearing a form after a validation error.
- Custom controls (selects, sliders) that break keyboard behavior and native mobile pickers.
- Animations longer than 400ms on frequent interactions.

## Verification

- For each component, a state matrix exists and every cell is implemented (Storybook stories or a states page per component).
- Measure Interaction to Next Paint: p75 INP ≤ 200ms on mid-range mobile; press feedback appears within 100ms.
- Throttle network to "Slow 4G": loading states appear, layout does not shift (CLS < 0.1), and no blank screens last more than 1s.
- Force errors (offline mode, 500 responses, invalid inputs): every error has text, a recovery path, and preserves input.
- Test empty accounts and extreme content (very long names, 0 items, 10,000 items).
- Run through key tasks with keyboard only and touch only.
- Verify destructive actions either confirm with named consequences or provide undo.
- Check that every gesture or drag has a visible, operable alternative.
