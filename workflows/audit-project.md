---
id: workflows/audit-project
type: workflow
title: "Audit a project"
summary: "Assess an existing interface for hierarchy, consistency, accessibility, identity and motion debt, and return a severity-ranked report with located, actionable fixes instead of a redesign."
tasks: [audit]
size: standard
related: [methodologies/design-critique, disciplines/accessibility, disciplines/design-tokens, core/anti-patterns, workflows/refine-implementation, workflows/redesign-interface, workflows/review-screenshots]
---

# Audit a project

An audit tells the team what is wrong, how badly and in what order to fix it. It is diagnostic: it changes no code. Its value comes from consistency (every page judged the same way) and from separating defects from preferences.

## Activation

Use when the user asks to audit, assess, health-check or "find what's wrong with" a site or app, or when a redesign is proposed and nobody has stated what the current design actually fails at. Also useful before establishing a design system, to measure token drift. For one screen or a handful of screenshots, use [[workflows/review-screenshots]] instead; an audit covers a product.

## Steps

1. **Discover scope.** List the key routes or screens (typically 5 to 12): home or dashboard, a primary task flow, a dense content page, a form, an empty or error state. Read `CREATIVE.md` if present so identity is judged against the recorded direction.
2. **Automated pass.** Run `creative audit [path]`. It reports token drift (distinct colors, font sizes, spacing values, radii, durations), banned-list hits, missing reduced-motion handling and other static signals. Run an accessibility scanner (axe or Lighthouse) on each route for contrast, labels and landmarks.
3. **Capture.** Screenshot every route at 390 and 1440 px, plus focus and hover states for primary controls and the reduced-motion state of animated sections.
4. **Critique.** Apply the rubric from [[methodologies/design-critique]] to each screen. Score hierarchy, composition, spacing, typography, color, accessibility, identity, content fit and motion from 0 to 2.
5. **Find patterns.** Group findings that share a cause. "Twelve different grays" is one finding with a token fix, not twelve findings. Patterns are what make an audit cheaper to act on than a list of nits.
6. **Rank.** Order by severity (S0 blocking to S3 polish) and, within a severity, by reach (how many screens are affected).
7. **Recommend.** For each pattern, propose the smallest fix that resolves it and name the workflow that would carry it out: [[workflows/refine-implementation]] for local fixes, [[workflows/establish-design-system]] for token drift, [[workflows/redesign-interface]] only when hierarchy and identity both fail broadly.

## Outputs

- Audit report in Markdown: scope, method, scorecard per screen, findings grouped by pattern with severity, location, evidence (screenshot reference or metric), and fix.
- Metrics table from `creative audit`: counts of distinct colors, sizes, spacings, radii and durations against their targets.
- A prioritized fix plan split into "this week" (all S0, high-reach S1) and "later".
- Screenshots stored alongside the report so findings are verifiable.

## Exit criteria

- Every in-scope screen has a scorecard at both widths.
- Every finding has where, what, why and fix; none is purely preference.
- All S0 findings are listed first with a concrete fix.
- Automated metrics are included with their thresholds.
- No source files were changed; the user decides what to act on.
