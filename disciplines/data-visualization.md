---
id: disciplines/data-visualization
type: discipline
title: Data visualization
summary: "Choosing charts by the question asked, color that encodes data (and status never by color alone), tabular figures, density, labelling and accessible alternatives for dashboards and reports."
categories: [dashboard, saas, corporate, ai-assistant, desktop-app, mobile-app, storytelling, marketing]
tasks: [audit, design-system, redesign, design, review, refine, specify]
keywords: [data visualization, charts, graphs, dashboard, kpi, sparkline, tabular numbers, chart colors, legend, data density]
related: [disciplines/color, disciplines/typography, disciplines/composition-hierarchy, disciplines/accessibility, templates/prompts/business-dashboard]
---

# Data visualization

A chart is an argument made with geometry. Its quality is measured by how quickly and accurately a reader can answer the question it exists for, not by how much it decorates the page. Start from the question, choose the encoding the eye reads most accurately, then remove everything that does not support the answer.

## Core principles

**Choose the chart from the question.**
- *Change over time:* line chart (continuous), column chart (few discrete periods). Sparklines for trend at a glance inside tables and KPI tiles.
- *Comparison between categories:* horizontal bar chart, sorted by value; horizontal bars fit long labels.
- *Part-to-whole:* stacked bar or a single 100% bar; a pie or donut only for 2–4 parts where one share is the story. Humans compare angles and areas poorly.
- *Distribution:* histogram, box plot, strip/dot plot.
- *Relationship:* scatter plot; add a trend line only when it is meaningful.
- *Single value against a target:* big number with delta and comparison period, or a bullet chart. Gauges spend a lot of space on one number.
- *Geography:* a map only when location matters to the question; otherwise a sorted bar chart is clearer.
- *Exact lookup:* a table. Many dashboard "charts" should be tables.

Encoding accuracy, most to least: position on a common scale > length > angle/slope > area > color intensity. Prefer position and length for the primary comparison.

**Honest scales.** Bar and column charts start at zero, because length is the encoding. Line charts may use a non-zero baseline when the variation is the point, with axes clearly labelled. Do not use dual y-axes unless both are labelled and scaled carefully; they suggest correlations that the data may not support. Avoid 3D effects, which distort length and angle.

**Color encodes data, roles stay separate.** Use three distinct palettes and do not mix them:
- *Categorical* for distinct series: 6–8 hues at similar lightness, colorblind-checked; beyond ~8 series, group into "Other" or use small multiples.
- *Sequential* (one hue, light to dark) for ordered magnitude; *diverging* (two hues around a meaningful midpoint) for above/below a reference.
- *Status* (success, warning, danger) reserved for state; never reuse status red as a categorical series color, or readers will read "series 3" as "bad".
Grey is the most useful chart color: context, comparison periods and non-focus series recede into grey while the focus series takes the accent. See [[disciplines/color]].

**Status never by color alone.** Pair status color with an icon (▲ ▼, check, warning), sign (+4.2%), text label ("Over budget") or position. Red/green deltas are the most common failure for color-vision-deficient readers. Chart series need direct labels, patterns, distinct markers or dash styles in addition to hue, and non-text contrast of at least 3:1 against the background (WCAG 1.4.11).

**Tabular figures and number formatting.** Numbers in tables, KPI tiles, axes and live-updating values use `font-variant-numeric: tabular-nums` so digits align and do not jitter. Right-align numeric columns, keep consistent decimals per column, use thousand separators and locale-aware formatting (`Intl.NumberFormat`), and abbreviate with intent (1.2M) while exposing exact values in tooltips or tables. Put units in headers, not every cell.

```js
const fmt = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 });
fmt.format(1234567); // "1.2M" in en-US
```

**Density: maximise data per attention, not data per pixel.** Remove heavy gridlines (use light, sparse ones or none), borders, backgrounds and redundant legends. Label directly at line ends instead of a separate legend. Dense is good for expert dashboards when alignment and typography stay calm; small multiples (same chart repeated with shared axes) beat one overloaded chart with 12 lines.

**Context makes numbers meaningful.** A KPI without a comparison (previous period, target, benchmark) is trivia. Show the delta, its direction, and the period ("+4.2% vs last week").

**Interactivity serves inspection.** Tooltips show exact values and are reachable by keyboard; hover crosshairs on time series; filters and time ranges visible and persistent. Animation on load should be short (≤ 400ms) or skipped, and respects reduced motion; animated transitions between states help track change (object constancy).

## Application by context

- **Business dashboards:** top row of 3–5 KPIs with deltas and sparklines, followed by trend charts and a detail table. Every chart answers a labelled question. Prioritise scanability over novelty. See [[templates/prompts/business-dashboard]].
- **SaaS analytics:** configurable charts need robust defaults: sorted bars, sensible scales, automatic "Other" grouping, empty and partial-data states.
- **Corporate and annual reports:** fewer, larger charts with clear annotations calling out the takeaway in a headline ("Revenue grew 18%, driven by EMEA").
- **Storytelling and marketing:** narrative charts can use scroll-driven reveals and annotation, still with honest scales; one message per chart.
- **Mobile apps:** one chart per screen width, simplified axes, horizontal bars over columns with long labels, tap for detail instead of hover.
- **Desktop apps:** high density, synchronised cursors across charts, keyboard navigation between data points.
- **AI assistants:** generated charts should include a one-sentence takeaway, data table fallback and source.

## Common mistakes

- Pie charts with 8 slices; donut charts used as decoration around a single number.
- Rainbow categorical palettes with uneven lightness, so one series dominates by accident.
- Status colors reused for series, or red/green as the only distinction.
- Truncated y-axes on bar charts exaggerating differences.
- Proportional figures in tables, causing misaligned columns and jittering live counters.
- Legends far from data, forcing back-and-forth matching.
- Dashboards where every tile is a chart, while users actually need to look up exact values.
- Tooltips as the only way to read values, inaccessible to keyboard and touch.
- Gratuitous load animations on every refresh.

## Verification

- For each chart, write the question it answers; if none, remove or replace it with a table or number.
- Bar/column charts: value axis includes zero.
- Simulate deuteranopia and protanopia: series and status remain distinguishable; status has an icon, sign or label in addition to color.
- Measure series line/mark contrast ≥ 3:1 against the chart background; text labels ≥ 4.5:1.
- Inspect numeric cells and KPIs: computed `font-variant-numeric` includes `tabular-nums`; numeric columns right-aligned with consistent decimals.
- Count categorical series per chart: ≤ 8, otherwise group or use small multiples.
- Each chart has an accessible alternative: a data table, `aria-label`/`figcaption` summary, or a linked CSV.
- Keyboard: tooltips and data points reachable; reduced motion disables load animations.
- Test with empty, single-point, extreme-outlier and very long label data.
