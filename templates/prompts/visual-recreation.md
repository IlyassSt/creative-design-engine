---
id: templates/prompts/visual-recreation
type: prompt
title: Visual recreation
summary: "Prompt for rebuilding a reference such as a screenshot, Figma frame or live page faithfully: measure first, extract tokens, rebuild structure, then compare side by side with stated tolerances."
tasks: [recreate, specify]
categories: [all]
parameters: [reference, fidelity, adaptations]
related: [workflows/recreate-reference, methodologies/visual-specification-engineering, disciplines/design-tokens, disciplines/optical-alignment, disciplines/responsive-layout, workflows/review-screenshots]
---

# Visual recreation

## Usage

Use when the user supplies a reference and wants it rebuilt in code: a Figma frame, a screenshot of their own product, a mockup from a designer, or a page whose layout technique they want to learn. The template enforces measurement before implementation and a numeric comparison at the end. When the reference belongs to someone else, it rebuilds techniques and structure, never brand assets, logos or copy.

Parameters:

- `{{reference}}` identifies the source (file path, URL, frame name) and what it shows.
- `{{fidelity}}` is "pixel" (match within 2 px), "structural" (same layout and hierarchy, own tokens) or "technique" (learn the effect, new content).
- `{{adaptations}}` lists intended differences: new copy, brand colors, a responsive breakpoint the reference lacks.

Size behavior: **micro** recreates one detail such as a button or card. **small** recreates one component or section. **standard** recreates a full screen with responsive behavior. **major** recreates a multi-screen flow and builds a token set from it first.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Recreate {{reference}} as {{brief}} at {{fidelity}} fidelity, for a {{category_name}}.
Intended differences from the reference: {{adaptations}}
Measure before you build; do not guess values you can measure.
<!-- section: context | sizes: small, standard, major -->
Write a specification first: canvas size, grid and margins, every distinct spacing value, type styles (family, size, weight, line height, tracking), colors with their roles, radii, shadows and border widths. Snap near-duplicates to a scale and note where you snapped.
If the reference is a third-party site, keep the structure and technique and replace logos, imagery and copy with the project's own.
<!-- section: composition | sizes: standard, major -->
Rebuild structure before style: landmarks, then layout containers on the measured grid, then components. Reproduce alignment relationships (shared edges, baselines, optical centering of icons) rather than absolute positions.
Infer responsive behavior the reference does not show: state the rule for each container below and above the reference width.
<!-- section: visual_system | sizes: standard, major -->
Express measured values as tokens (color, space, radius, type, shadow) and build components from tokens only. Where the reference is inconsistent (13 px and 14 px gaps for the same relationship), pick one and list the decision.
Fonts: use the same family if licensed, otherwise the closest metric-compatible alternative, and adjust size-adjust or line height so line breaks match.
<!-- section: interaction | sizes: standard, major -->
A static reference does not show states; design hover, focus-visible, active, disabled and loading states consistent with its language, and list them as additions.
<!-- section: motion | sizes: standard, major -->
If the reference includes motion (a video or live page), record durations and easing by stepping frames; reproduce with transform and opacity, and provide a reduced-motion variant.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Resources: {{resources}}
Use semantic elements even where the reference implies divs; real text, not images of text.
At major size, extract the shared token set and component inventory across all screens first, then build screens from them.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Do not copy third-party logos, illustrations, photography or body copy. Do not use absolute positioning to fake layout. Do not ship a recreation that only works at the reference width.
<!-- section: verification | sizes: small, standard, major -->
Capture the build at the reference viewport and compare side by side and as an overlay at 50 percent opacity. Tolerances: pixel fidelity within 2 px on positions and sizes and exact token colors; structural fidelity with identical hierarchy and reading order.
Acceptance criteria:
{{acceptance}}
List every deviation with its reason (snapped value, font substitution, accessibility fix such as raising contrast to 4.5:1).
