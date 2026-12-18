---
id: workflows/design-page-or-component
type: workflow
title: "Design a page or component"
summary: "The standard path for building a new page, section or component: understand the job, apply the recorded direction, specify layout and states, implement, then screenshot, critique and verify against acceptance criteria."
tasks: [design]
size: standard
related: [methodologies/art-direction, methodologies/prompt-engineering, methodologies/design-critique, disciplines/composition-hierarchy, disciplines/responsive-layout, disciplines/accessibility, workflows/quick-task, workflows/create-motion]
---

# Design a page or component

This is the workhorse workflow. It runs the standard process (Discover, Understand, Art direct, Specify, Implement, Inspect, Verify) at a scale that fits one page or one component. When the request is a small tweak, route to [[workflows/quick-task]] instead.

## Activation

Use for requests to design, build or create a page, landing page, screen, section, hero or component, when the work introduces new layout or a new component rather than adjusting an existing one. `creative route "<brief>"` selects it for most "make a" and "build a" requests and reports category, intensity and size.

## Steps

1. **Discover.** Read `CREATIVE.md` and `.creative/profile.json`. Find the existing tokens, components and a similar page to match. Collect the real content; if copy is missing, ask for it or write realistic copy and mark it as draft.
2. **Understand.** State the job of this page or component, the primary action, the audience and device, and the category acceptance criteria. Decide what the first read should be.
3. **Art direct.** Apply the recorded direction. If none exists and the page carries identity (a landing page, a portfolio), run a short [[methodologies/art-direction]] pass: three mood words and a statement. Choose the signature moment, if any, and the intensity.
4. **Specify.** Sketch the composition as regions on a grid with reading order. List components and their states. For heroes and showcases, add measurements and clamp() scaling ([[methodologies/visual-specification-engineering]]). For a pastable or delegated build, assemble a prompt with `creative prompt <pattern> "<brief>"`.
5. **Implement.** Build with existing tokens and components first. Semantic HTML, real headings, labels on inputs, focus-visible styles. Add motion only where it communicates; use [[workflows/create-motion]] if motion is substantial.
6. **Inspect.** Screenshot at 390 and 1440 px (plus 768 if there is a tablet layout), with hover, focus and reduced-motion states. Critique with [[methodologies/design-critique]].
7. **Verify.** Fix S0, S1 and the two weakest dimensions, re-capture, and check every acceptance criterion.

## Outputs

- The implemented page or component using project tokens.
- A short note of decisions: direction applied, signature moment, any new tokens introduced and why.
- Screenshots at the tested widths and states.
- Critique findings and what was fixed.

## Exit criteria

- All category acceptance criteria pass (for marketing, for example: proposition readable within 5 seconds at 375 to 390 px).
- No S0 or S1 critique findings remain open.
- Keyboard navigation reaches every control in a logical order with a visible focus indicator.
- Body text contrast is at least 4.5:1; touch targets are at least 44 px.
- Animated elements have a legible reduced-motion state.
- No values outside the token set were introduced without being added to the tokens.
