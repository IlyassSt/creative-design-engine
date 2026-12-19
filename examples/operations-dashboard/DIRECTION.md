# Rivergate Water — Network Operations: art direction

## Governing idea

**An instrument panel on an engineering sheet.** A control room screen should read like a well-set technical form or a SCADA schematic print: cool steel-grey paper, graphite ink, hairline rules and labelled panels with codes (A1, A2, B1, B2). The only loud thing on the page is something actually going wrong. Calm is the default state, so an exception stands out on contrast alone, with nothing to compete against.

**Three words:** calm, dense, accountable.

## Route and how it shaped the work

`route.json`: category `dashboard`, intensity **1 (restrained)**, motion profile **functional**, prompt pattern `templates/prompts/business-dashboard`.

- **Business dashboard prompt.** Panels are ordered by decision urgency: exceptions first (alarms, top-left), then the trend (reservoir level), then detail (the pump table) and resources (crews). The first 1440 x 900 viewport answers "is anything wrong, and where?" Every KPI carries a comparison, such as "vs plan" or "vs last Friday". The banned moves were followed: no animated counters, no gradient KPI cards and no colour-only status.
- **data-visualization.** Time series are drawn as lines with a non-zero baseline (40 %), and both axes are labelled. The operating band and the alarm thresholds are labelled directly instead of in a legend. Every figure uses `tabular-nums`, and numeric columns are right-aligned with consistent decimals per column. The chart has a written summary (`figcaption`) and a keyboard-reachable hourly data table.
- **information-architecture.** In-page section nav and a skip link go to alarms. A state bar gives the count by severity. Panel codes provide wayfinding for radio calls ("check B1").
- **color.** One neutral ramp, one interaction blue, one data hue (teal-blue for the series) and a separate status set. Status red is never used as a series colour.
- **typography.** System UI sans with tabular figures for everything. A mono face for identifiers and clock times only (ALM-2291, PS-03, 14:32:08). Small uppercase labels are tracked at 0.06 em. Every bordered or tinted container has at least 8 px of horizontal inset: chips and panel codes use 2/8 px, table cells 12–16 px and panels 16 px.
- **accessibility / interface-motion.** See the acceptance criteria below.
- **core/principles 10 and 11.** No cinematic effects in a functional surface, and anything removable was removed.

## Why a cool surface

The surface comes from the domain, not from a default. Water network drawings, SCADA mimic panels and steel pipework all sit in cool blue-greys, so a cool steel-grey page (`#EDF0F2`) and near-white panels feel native to a control room. The cool grey also stays neutral beside the status scale: no warm cream competes with amber warnings or vermilion criticals, so those hues mean status and nothing else. A dark theme was considered and rejected. This dashboard is used in a daylit duty room alongside printed schematics, and a light, low-glare surface holds AA contrast for dense 13 px tables more comfortably.

## Typography

- UI: `"Segoe UI Variable Text", "Segoe UI Variable", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Roboto, "Noto Sans", sans-serif`
- IDs: `"Cascadia Mono", "Cascadia Code", Consolas, "SF Mono", ui-monospace, Menlo, "Roboto Mono", monospace`
- Scale: 11 / 13 / 14 / 16 / 24 / 28 px. Tables are set at 13 px with 44 px rows, KPIs at 28 px weight 600. `font-variant-numeric: tabular-nums` is set on `body`.

## Colour roles (contrast measured against page #EDF0F2 / panel #FAFBFC)

| Role                                                   | Hex                            | Contrast                                                   |
| ------------------------------------------------------ | ------------------------------ | ---------------------------------------------------------- |
| Paper (page)                                           | `#EDF0F2`                      | —                                                          |
| Panel surface                                          | `#FAFBFC`                      | —                                                          |
| Ink (text)                                             | `#1E2226`                      | 14.0 / 15.5                                                |
| Muted text                                             | `#565B62`                      | 6.0 / 6.6                                                  |
| Faint (axis ticks)                                     | `#686D73`                      | 4.6 / 5.0                                                  |
| Accent (interaction only)                              | `#1D4FB8`                      | 6.4 / 7.1                                                  |
| Data series                                            | `#1F6A86`                      | 5.3 / 5.9                                                  |
| Status OK: circle + check                              | `#17694F`                      | 5.8 / 6.4                                                  |
| Status Advisory: diamond + i, dashed rule              | `#5A4C9C`                      | 6.2 / 6.9                                                  |
| Status Warning: triangle + !, solid rule               | text `#8A5300`, icon `#B26B00` | 5.5 / 6.1 (icon 3.7 / 4.1, meets the 3:1 non-text minimum) |
| Status Critical: octagon + !, hatched rule, tinted row | `#B0261A` on wash `#FBE8E3`    | 5.9 / 6.5 (5.7 on the wash)                                |
| Hairlines                                              | `#C8CED4`                      | structural only                                            |

## Motion character

Functional and nearly still. The only animation is a 200 ms opacity fade of a pale-blue wash behind a value that just changed (`::after`, opacity only). It does not count up and nothing moves. Under `prefers-reduced-motion` the flash is removed, and values still update. `?still=1` renders a frozen snapshot with no timers and hides the pause control.

## Signature moment

**The critical tag.** A critical alarm gets a hatched vermilion rule down its left edge, a tinted wash, an octagon glyph, an uppercase CRITICAL label and bold type, and it always sorts to the top. The rules form a pattern scale (hatched = critical, solid = warning, dashed = advisory), so severity still reads in grayscale and at a glance across the room. The KPI tile echoes it with a 3 px top rule and "1 CRITICAL".

## Banned moves

Gradients for decoration (the only `repeating-linear-gradient` is the hatch pattern, which encodes severity), shadows beyond hairlines, rounded "pillow" cards, glassmorphism, sparkles, emoji, animated number counters, decorative sparklines, pie or donut charts, colour-only status, and motion that moves content under the cursor.

## Trade-offs

- The chart re-renders on each tick and on resize. With 25 points this costs very little, and it keeps axis text at true pixel size instead of a scaled `viewBox`.
- The 640 px minimum width of the pump table means that at 375 px it scrolls inside its own labelled, focusable region. The caption stays visible and adds a "scroll sideways" hint, and the page itself never overflows.
- The simulation is deterministic (seed 20261218). It injects a warning on tick 4 and a critical alarm on tick 9 to demonstrate the polite and assertive live regions.

## Acceptance criteria and verification

| Criterion                                                                    | Implementation                                                                                                                                                                                                                          | Verified by                                                                                                                                            |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Status never by colour alone                                                 | Every status has a distinct shape glyph and a text label. Alarms add the pattern rule. Crew states use text in outlined tags (dashed for available).                                                                                    | Screenshot review in grayscale terms: shape, label and rule survive.                                                                                   |
| Tabular figures, right-aligned                                               | `tabular-nums` on body. `.n` columns use `text-align: right` with fixed decimals per column.                                                                                                                                            | Visual inspection of the table and KPIs in screenshots.                                                                                                |
| Critical distinguishable in under 2 s and announced                          | Critical sorts first, with hatch, wash, octagon, bold label and the KPI top rule. New critical alarms go to the `aria-live="assertive"` region. Other events (new warnings, acks, sorting, dispatch, pause) go to `aria-live="polite"`. | Scripted run: after 16 s the polite region read "Warning alarm ALM-2294: Pressure transient, Northgate DMA 3, +1.9 bar." and the list grew to 6 items. |
| No decorative motion; updates animate only the changed value, 200 ms or less | One 200 ms opacity keyframe on changed `.num` cells. Disabled under reduced motion and `?still=1`.                                                                                                                                      | Playwright reduced-motion test (no infinite animations). Code review.                                                                                  |
| Sortable table, keyboard-operable                                            | `<button>` elements in `<th>`, with `aria-sort` kept on the header cells.                                                                                                                                                               | Keyboard focus test. axe.                                                                                                                              |
| Reflow at 375 px                                                             | Single column, 2-up KPIs, table scrolls in its own region.                                                                                                                                                                              | Overflow test at 320, 375 and 1440 px. Mobile screenshots.                                                                                             |
| Offline, visible focus, AA contrast, no console errors                       | System fonts, inline SVG, `data:` favicon, 2 px accent outline.                                                                                                                                                                         | Playwright: overflow/offline/console, focus, axe (wcag2a/aa, 21aa, 22aa) all pass. `creative audit`: 0 errors, 0 warnings, 0 notes.                    |
