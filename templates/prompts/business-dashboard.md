---
id: templates/prompts/business-dashboard
type: prompt
title: Business dashboard
summary: "Prompt for operational and analytics dashboards: decision-first information hierarchy, honest charts, dense but scannable layouts, real data states and keyboard-first interaction, with motion kept functional."
tasks: [design, redesign, refine]
categories: [dashboard, saas, desktop-app, corporate]
parameters: [users, key_decisions, data_sources]
related: [disciplines/data-visualization, disciplines/information-architecture, disciplines/grid-systems, disciplines/accessibility, disciplines/design-tokens, motion/interface-motion, workflows/design-page-or-component]
---

# Business dashboard

## Usage

Use for analytics, operations, monitoring, admin and back-office screens, where people return daily to notice change and decide. The template insists that layout follows decisions, not available metrics, and that cinematic effects stay out: a dashboard's quality is how quickly an anomaly is noticed and acted on.

Parameters:

- `{{users}}` is who uses the screen and how often (for example "dispatch supervisors on a 27-inch monitor during 8-hour shifts").
- `{{key_decisions}}` lists the 2 to 4 decisions the dashboard must support. Every widget must trace back to one of them.
- `{{data_sources}}` describes the data: refresh rate, latency, volume, and how often it is missing or late.

Size behavior: **micro** fixes a single widget, table column or state. **small** designs one panel or chart. **standard** designs a full dashboard view. **major** designs the navigation, the views and the shared component set, starting from a decision map.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Design {{brief}} as a {{category_name}} screen for {{users}}, at intensity {{intensity}} ({{intensity_label}}).
It must let them make these decisions quickly: {{key_decisions}}. A widget that supports none of them is removed.
<!-- section: context | sizes: small, standard, major -->
Data: {{data_sources}}
Priorities:
{{priorities}}
Disciplines: {{disciplines}}
List for each decision: the metric that triggers it, the threshold or comparison that makes it actionable, and the next action the user takes.
<!-- section: composition | sizes: standard, major -->
Order the screen by decision urgency: status and exceptions top-left, trends next, detail tables last. The first viewport at 1440 x 900 answers "is anything wrong, and where?"
Use a 12-column grid with an 8 px base unit; group related widgets with spacing before borders, and borders before cards. Density is a feature: 13 to 14 px table text with 32 to 40 px rows is acceptable when contrast holds.
KPIs show value, comparison (vs target or previous period) and direction in one glance; a number without context is not a KPI.
<!-- section: visual_system | sizes: standard, major -->
Color is reserved for meaning: one neutral ramp for structure, a status set (critical, warning, ok, info) that never relies on hue alone (add icon or label), and a categorical palette of at most 6 colors validated for color-vision deficiency.
Charts: start bar axes at zero, label directly instead of using distant legends, prefer lines for time, bars for comparison, tables for exact lookup. No 3D charts, no pie charts with more than 4 slices, no dual axes without explicit labels.
Use tabular figures for all numbers and align them right in tables.
<!-- section: interaction | sizes: standard, major -->
Filters and date range persist in the URL. Every chart has a keyboard-reachable data table or summary alternative. Tables support sorting, sticky headers and keyboard row navigation; bulk actions confirm their scope.
Hover tooltips also open on focus. Drill-down keeps context through breadcrumbs or a side panel instead of navigating away.
<!-- section: motion | sizes: standard, major -->
Motion profile: {{motion_profile}}
Motion is functional only: 120 to 200 ms for panel and filter transitions, value changes highlighted with a brief background flash rather than counting animations. Live updates must not move content under the cursor. Under reduced motion, transitions are instant.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Resources: {{resources}}
Design and build all data states: loading (skeletons with final dimensions), empty, partial, stale (show last-updated time), error with retry, and permission-denied.
Virtualize tables over 200 rows; debounce filters at 250 ms; render charts with SVG under roughly 1,000 marks and canvas above.
At major size, start with a decision map (decision, signal, view, component) and a component inventory, review it for duplicates, then implement shared components before views.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Banned moves: glowing neon charts on black for decoration, animated number counters, gradient-filled KPI cards, decorative sparklines without axes or values, color-only status, auto-rotating carousels of metrics, page-level shaders or particle backgrounds.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria:
{{acceptance}}
Also verify: an anomaly planted in test data is found within 5 seconds on first view; the screen works at 1280 px and at 200 percent zoom; all interactive elements are reachable by keyboard with visible focus; interaction responds in under 100 ms with 10,000 rows loaded.
