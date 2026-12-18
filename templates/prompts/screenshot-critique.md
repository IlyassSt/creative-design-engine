---
id: templates/prompts/screenshot-critique
type: prompt
title: Screenshot critique
summary: "Prompt for a structured design critique of screenshots or a running UI: hierarchy, composition, typography, color, accessibility and fit to purpose, with prioritized and actionable findings."
tasks: [review, audit, refine]
categories: [all]
parameters: [screens, goal]
related: [workflows/review-screenshots, methodologies/design-critique, workflows/audit-project, core/anti-patterns, disciplines/composition-hierarchy, disciplines/accessibility]
---

# Screenshot critique

## Usage

Use to review screenshots, a recording or a running interface and return findings someone can act on. It judges the design against its purpose and category, not against the reviewer's taste: a dense operations dashboard and a portfolio hero need opposite verdicts on the same technique. It does not produce code; it produces a ranked list of problems with fixes.

Parameters:

- `{{screens}}` lists what is being reviewed (files, URLs, viewports, states captured).
- `{{goal}}` is what the screen must achieve for its user, which is the yardstick for every finding.

Size behavior: **micro** answers one question about one screen. **small** reviews one screen with context and a short ranked list. **standard** adds composition, visual-system and interaction lenses. **major** reviews a whole flow or product and adds a summary of systemic issues.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Critique {{screens}} for a {{category_name}} at intensity {{intensity}} ({{intensity_label}}). Brief: {{brief}}.
Judge everything against this goal: {{goal}}. Be specific, cite what you see, and do not praise without a reason.
<!-- section: context | sizes: small, standard, major -->
Priorities for this category:
{{priorities}}
Start with a 5-second test: describe what a first-time viewer notices first, second and third, and what they would think the screen is for. Compare that to the goal.
<!-- section: composition | sizes: standard, major -->
Hierarchy and composition: is there one clear entry point; does visual weight match importance; are alignments consistent; is spacing rhythmic or arbitrary; does the layout hold at the captured viewports. Name the exact elements involved.
<!-- section: visual_system | sizes: standard, major -->
Typography (scale steps, measure, weights), color (roles, contrast, meaning), imagery and effects. For each effect present, say whether it serves the goal at this intensity or competes with content, and why.
<!-- section: interaction | sizes: standard, major -->
From the evidence available: are states visible (hover, focus, disabled, error, empty, loading), do affordances look clickable, are targets large enough, and what states are missing from the captures that must be checked.
<!-- section: implementation | sizes: small, standard, major -->
For each finding give a concrete fix in design terms (values, tokens, layout change), not "improve spacing". At major size, group recurring findings into systemic issues (for example a missing type scale) and recommend the system fix that resolves them together.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Contrast estimates from screenshots are approximate; measure with a tool before declaring a failure, and say when you could not. Do not recommend effects the category does not support, and do not redesign the product inside a critique.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria used as the checklist:
{{acceptance}}
Output a table: severity (blocker, major, minor), location, observation, why it matters for the goal, fix. Order by severity, cap minors at 10, and end with the three changes that would improve the screen most.
