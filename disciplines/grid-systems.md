---
id: disciplines/grid-systems
type: discipline
title: Grid systems
summary: "Column, modular, baseline and content-out grids in CSS Grid and subgrid: choosing column counts, gutters and margins, and breaking the grid intentionally."
categories: [all]
tasks: [initialize, audit, design-system, redesign, design, review, refine, recreate, specify]
keywords: [grid, layout grid, columns, gutters, css grid, subgrid, 12 column, modular grid, alignment, container]
related: [disciplines/spacing-rhythm, disciplines/composition-hierarchy, disciplines/responsive-layout, disciplines/typography, styles/blueprint-grids]
---

# Grid systems

A grid is a shared set of alignment lines. Its job is to make many independent decisions (where does this image start, how wide is this text) reduce to a few, so layouts stay coherent across pages and contributors. A grid is a tool for consistency and speed, not a visual style; it should be felt more than seen.

## Core principles

**Choose a grid type for the content.**
- *Column grid* (4/8/12 columns): the default for web layouts. 12 divides into halves, thirds, quarters and sixths, which suits varied marketing and editorial layouts.
- *Modular grid*: columns plus rows, forming cells. Suits galleries, dashboards with tiles, and bento layouts where items have consistent aspect ratios.
- *Manuscript grid*: a single text column with margins. Suits long-form reading and documentation; most good article pages are a manuscript grid with occasional wide breakouts.
- *Content-out (intrinsic) grid*: tracks sized by content using `minmax()`, `auto-fill` and `fit-content`. Suits card collections and component internals where the number of items is unknown.
- *Baseline grid*: horizontal lines aligned to the type's line height; valuable in editorial and print, usually too rigid for interactive product UI.

**Margins, gutters, columns.** Typical web values: 4 columns with 16px gutters and 16–20px margins on phones; 8 columns with 24px gutters on tablets; 12 columns with 24–32px gutters and a max content width of 1200–1440px on desktop. Gutters should relate to the spacing scale (16, 24, 32). Outer margins should be at least as large as gutters so the layout does not feel like it is leaking off screen.

**Named lines make intent explicit.** A full-bleed + content + breakout pattern covers most editorial and marketing layouts without wrappers:

```css
.page {
  display: grid;
  grid-template-columns:
    [full-start] minmax(1rem, 1fr)
    [wide-start] minmax(0, 8rem)
    [content-start] min(65ch, 100% - 2rem) [content-end]
    minmax(0, 8rem) [wide-end]
    minmax(1rem, 1fr) [full-end];
}
.page > * { grid-column: content; }
.page > .wide { grid-column: wide; }
.page > .bleed { grid-column: full; }
```

**Subgrid aligns nested content.** `grid-template-rows: subgrid` (Baseline since 2023) lets card internals (title, body, footer) align across sibling cards, so titles of different lengths do not push buttons out of line:

```css
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); gap: 1.5rem; }
.card { display: grid; grid-row: span 3; grid-template-rows: subgrid; }
```

**Intrinsic collections over breakpoint-counted columns.** `repeat(auto-fill, minmax(min(16rem, 100%), 1fr))` creates as many columns as fit, with no media queries, and the inner `min()` prevents overflow on very narrow screens.

**Break the grid with a reason.** Offsetting an image, letting a headline span into the margin, or overlapping a card onto a hero creates emphasis precisely because the rest obeys the grid. One or two breaks per view; each break should reinforce the focal point (see [[disciplines/composition-hierarchy]]).

**Align to the grid, not inside boxes.** Text inside a card with 24px padding no longer sits on the column line. In editorial layouts, align text edges to columns and let backgrounds extend into gutters instead.

## Application by context

- **Corporate and SaaS marketing:** 12-column grid, 1200–1280px container, consistent section alignment. Predictability supports credibility.
- **Dashboards:** modular grid with fixed-height rows or a 12-column grid with tiles spanning 3/4/6/12 columns; align chart plot areas, not only card edges. Allow user-resizable tiles to snap to the grid.
- **Editorial and storytelling:** manuscript grid with wide and full-bleed breakouts; asymmetric column splits (5/7, 4/8) for image-text pairs.
- **Portfolio:** expressive asymmetric or modular grids; deliberate overlaps and offsets are part of the art direction. Keep project metadata and navigation on a stable structure.
- **E-commerce:** content-out product grids (2 columns on phone, 3–5 on desktop) with consistent image aspect ratios; subgrid keeps prices aligned.
- **Mobile apps:** 4-column logic with 16px margins; most screens are single column, and the grid matters mostly for alignment of edges and icons.
- **Desktop apps:** grids are often panel-based (sidebar, list, detail) with resizable splitters rather than columns.
- **Visual styles:** a visible grid can itself be an aesthetic ([[styles/blueprint-grids]]), but that is a style choice layered on top of a functional grid.

## Common mistakes

- Using a 12-column grid for a layout that only ever needs a single reading column, adding wrapper complexity with no benefit.
- Fixed pixel column widths that overflow at intermediate viewport sizes (768–1024px).
- Gutters off the spacing scale, or different gutters on adjacent sections.
- Nesting grids with their own independent gutters so inner content misaligns with outer columns (use subgrid or shared tokens).
- Breaking the grid everywhere, which destroys the reference that makes a break meaningful.
- Card internals that do not align across a row because each card is laid out independently.
- Max-width containers so wide (1920px+) that line lengths and scan distances become unusable.
- Showing the grid visually (lines, dots) in functional products where it only adds noise.

## Verification

- Turn on DevTools grid overlays: section and component edges should fall on column lines; list elements that do not and confirm each is intentional.
- Resize continuously from 320px to 1920px (not just at breakpoints): no overflow, no horizontal scroll, no columns narrower than their minimum content.
- In card rows, titles, bodies and action buttons align horizontally across cards with different content lengths.
- Gutter and margin values exist in the spacing token set.
- Body text columns stay within 45–75 characters at every width.
- Count grid breaks per view: if more than two, check each against the composition intent.
- Check `document.documentElement.scrollWidth <= window.innerWidth` at 320px.
