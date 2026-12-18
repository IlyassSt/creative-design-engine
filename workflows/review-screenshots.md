---
id: workflows/review-screenshots
type: workflow
title: "Review screenshots"
summary: "Critique one or a few screenshots with the severity rubric and return a short, ordered list of located, actionable fixes, focusing on blocking issues and the two weakest dimensions."
tasks: [review]
size: small
related: [methodologies/design-critique, disciplines/composition-hierarchy, disciplines/accessibility, disciplines/typography, workflows/refine-implementation, workflows/audit-project]
---

# Review screenshots

A focused, fast critique of what the user can see. It answers "what is wrong with this and what should I change first" without redesigning or auditing the whole product.

## Activation

Use when the user shares one or more screenshots (or a recording) and asks for feedback, a review, a critique or "what would you improve". If they want a product-wide assessment, use [[workflows/audit-project]]. If they want the fixes applied, follow this with [[workflows/refine-implementation]].

## Steps

1. **Understand.** Identify what the screen is for, its category and, if `CREATIVE.md` exists, its recorded direction. If the purpose is unclear, state your assumption in one line rather than asking a round of questions.
2. **First read.** Note what draws the eye first, second and third, and whether that matches the screen's job.
3. **Rubric.** Apply [[methodologies/design-critique]]: hierarchy, composition, spacing, typography, color, accessibility, identity, content fit, and motion if a recording is provided. Score each 0 to 2.
4. **Measure where possible.** Estimate contrast for suspicious text pairs (light gray on white, text on images), line length, touch target sizes and spacing inconsistencies. Say when a value is estimated from pixels.
5. **Write findings.** Each with severity (S0 to S3), where, what, why and fix with concrete values.
6. **Prioritize.** Present S0 and S1 first, then the fixes for the two lowest-scoring dimensions. Keep the remaining polish items short or omit them.

## Outputs

- One-line statement of the screen's assumed job.
- First-read order.
- Scorecard (dimension and 0 to 2 score).
- Ordered findings, usually 5 to 10, each with severity, location, observation, reason and fix.
- Optional: a mock or code snippet for the single highest-impact fix.

## Exit criteria

- Every finding is actionable: it names a location and a concrete change.
- Accessibility was checked (contrast, focus visibility if shown, target sizes) even if the user did not ask.
- Findings are ordered by severity, and the list does not bury blocking issues under polish.
- Opinions not tied to a principle, criterion or recorded direction are left out.
