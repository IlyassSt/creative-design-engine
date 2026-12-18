---
id: disciplines/optical-alignment
type: discipline
title: Optical alignment
summary: "Correcting mathematically aligned elements so they look aligned: icon centering, overshoot, hanging punctuation, cap-height alignment, and padding compensation for shapes and type."
categories: [all]
tasks: [design, refine, review, quick, audit, design-system]
keywords: [optical alignment, alignment, centering, icon alignment, overshoot, hanging punctuation, visual balance, cap height]
related: [disciplines/typography, disciplines/spacing-rhythm, disciplines/composition-hierarchy, methodologies/design-critique]
---

# Optical alignment

The box model aligns bounding boxes; people perceive mass. Whenever a shape's visual weight does not fill its box evenly — a triangle, a round letter, an icon with a tail, text with ascenders but no descenders — geometric alignment looks wrong. Optical alignment is the small, deliberate set of offsets that makes things look right. It is the difference between a layout that feels finished and one that feels assembled.

## Core principles

**Align to visual mass, not to bounding boxes.** A play triangle centered in a circle by its box looks shifted left because most of its area sits on the left. Nudge it right by roughly 5–10% of the icon width (about 1–2px at 24px). Asymmetric icons (arrows, chevrons, speech bubbles) need the same treatment along their axis of asymmetry.

**Overshoot for round and pointed shapes.** Type designers make O, C and S slightly taller than H and extend past the baseline, because curves touching a line look smaller than flat edges touching it. Apply the same rule to UI: a circular avatar beside a square thumbnail should be ~2–4% larger to look equal; a circle icon in an icon set is drawn larger than the square icon at the same nominal size. Good icon sets build this into their keyline grid; mixed sets do not, so check when combining libraries.

**Align text by cap height and baseline, not by line box.** A CSS line box includes half-leading above and below, so a 48px heading's box top sits well above its visible letters. When text aligns with an image, icon or card edge, the visible cap top should meet the edge. CSS `text-box: trim-both cap alphabetic` (supported in Chromium and Safari; progressive enhancement elsewhere) trims the box to cap height and baseline:

```css
.hero-title {
  text-box: trim-both cap alphabetic;   /* visible letters touch the box */
}
@supports not (text-box: trim-both cap alphabetic) {
  .hero-title { margin-block-start: -0.12em; } /* manual approximation per font */
}
```

**Hang punctuation and bullets into the margin.** Opening quotes, bullets and hyphens at a line start create a visual indent because they carry little mass. Large pull quotes should hang the opening mark outside the text column (`hanging-punctuation: first` in Safari, or a negative `text-indent` of about −0.4em). Very large display text with a leading "T", "W" or "A" may need −0.02 to −0.05em left offset so the stem, not the side bearing, aligns with body text below.

**Icon + label pairs center on x-height, not line box.** An icon placed with `align-items: center` beside a single line of text centers on the line box, which usually sits slightly below the visual center of lowercase letters. Shift the icon 0.5–1px up, or size the icon to cap height (about 0.7em) and align to the text's cap center.

**Padding compensation.** A button with text has more apparent space on top than bottom when cap height is centered by line box; designers often use 1px less padding on top. A button with a trailing icon looks heavier on the icon side; reduce that side's padding by 2–4px. Rounded containers with full-radius ends ("pills") need extra horizontal padding (roughly the radius/2) so text does not crowd the curve.

**Nested radii.** An inner element with the same border radius as its container looks pinched. Inner radius = outer radius − padding (never below 0). A card with 16px radius and 8px padding holds an image with an 8px radius.

```css
.card { --r: 16px; --p: 8px; border-radius: var(--r); padding: var(--p); }
.card > img { border-radius: max(0px, calc(var(--r) - var(--p))); }
```

**Optical size equalisation across logos.** Logo walls look uneven when every logo shares one height: wide wordmarks dominate and compact marks vanish. Normalise by area, approximately `height ∝ 1/sqrt(aspect ratio)`, then adjust by eye for density.

## Application by context

- **Dashboards and SaaS:** the highest-value targets are icon+label alignment in navigation, numeric column alignment (right-align and use tabular figures), and checkbox/radio alignment with the first line of multi-line labels rather than the label's vertical center.
- **Marketing and portfolio:** large display type exposes every side-bearing error; trim text boxes, hang punctuation, and align headline stems with the column below. Hero imagery with a strong subject should be positioned by its subject's mass, not centered geometrically.
- **Mobile apps:** tab bar icons from mixed sets need per-icon offsets; platform icon sets (SF Symbols, Material Symbols) already handle optical sizing and alignment to text baseline — prefer them.
- **Logos, brand and event platforms:** sponsor walls and partner strips need area normalisation.
- **Motion graphics:** pivot points for rotation and scale must sit at the visual centroid, otherwise a rotating play icon wobbles.
- **Functional/data contexts:** do not chase sub-pixel optical tweaks inside dense tables at the cost of predictable code; correct systematically in components once.

## Common mistakes

- Trusting `align-items: center` and `justify-content: center` as the final answer for icons, glyphs and play buttons.
- Matching radii between nested elements, producing pinched inner corners.
- Applying ad-hoc 1px nudges in page CSS instead of baking the correction into the icon component or token, so they drift and contradict each other.
- Mixing icon libraries with different keylines, stroke widths (1.5 vs 2px) and corner styles, then trying to fix it with alignment alone.
- Aligning a heading's line box, not its cap height, to adjacent imagery, leaving a visible gap of 8–20px at display sizes.
- Over-correcting: optical offsets beyond ~10% of the element size read as mistakes in the other direction.
- Centering text inside circles geometrically, where descender-free labels sit visibly high.

## Verification

- Screenshot at 2x and overlay a 1px grid: check that visible cap tops of headings meet adjacent image tops within 1–2px.
- Flip test: mirror the screenshot horizontally; misalignment that looked acceptable often becomes obvious.
- Blur test: blur the screenshot ~8px; each centered glyph's mass should sit at the container's center.
- Inspect nested radii: every inner radius ≤ outer radius − padding.
- Icons in one view share stroke width and visual size; measure stroke width in DevTools or the SVG source.
- Checkboxes/radios align to the first line of their labels when labels wrap (test with a 3-line label).
- Logo walls: compute each logo's ink area (non-transparent pixels) and keep variation within roughly ±20%.
- Changes live in shared components or tokens; search for isolated `top: 1px` / `margin-top: -1px` hacks and consolidate them.
