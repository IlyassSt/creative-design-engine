---
id: styles/topographic-lines
type: style
title: Topographic Lines
summary: "Contour lines tracing equal elevations of a real or procedural terrain, used as a line-based background pattern that implies landscape, exploration, data and depth."
categories: [marketing, portfolio, storytelling, event-platform, saas, corporate]
avoid: [dashboard]
intensity: [1, 3]
keywords: [topographic, topography, contour lines, contours, terrain, elevation map, isolines, map pattern, expedition, hiking]
cost: low
role: structure
material: [technical, natural]
a11y_risk: low
conflicts: []
related: [styles/blueprint-grids, styles/monochrome-landscapes, techniques/svg-filters, techniques/canvas-2d, techniques/shader-backgrounds, disciplines/data-visualization]
---

# Topographic Lines

Topographic contours are isolines: every line connects points of the same height. Packed lines mean steep slopes; wide gaps mean flat ground; closed loops mark peaks and basins. As a design pattern they carry the authority of maps and the softness of organic curves at the same time.

## Visual characteristics

- **Nested, non-crossing curves.** Contour lines never intersect, which gives the pattern its calm, flowing order even when dense.
- **Variable spacing** encodes slope. This density variation is what makes contours look natural; evenly spaced wavy lines look like a generic pattern.
- **Index contours.** Every 5th line slightly heavier (for example 1.5px versus 0.75px), as on survey maps, adds rhythm and scale.
- **Thin strokes, low contrast.** Background use: 0.5–1.5px strokes at 10–25% contrast against the ground.
- **Optional cartographic details**: elevation labels along lines, a scale bar, grid ticks, spot heights.

## Emotional effect

Contours evoke the outdoors, exploration, surveying and careful measurement. They imply that there is terrain beneath the surface — depth and context that the product helps navigate. For outdoor brands they are literal; for software they are a metaphor for mapping complexity. They are calmer than most patterns because lines flow and never collide, which makes them suitable for professional contexts at low contrast. Overused, they have become a stock "adventure" cliché on outdoor gear and hackathon posters.

## Suitable contexts

- **Outdoor, travel, climate, geospatial and energy brands**, where terrain is the subject.
- **SaaS and corporate marketing** for analytics, observability or mapping products, as a subtle hero or section background.
- **Storytelling** with scroll-driven elevation changes or route narratives.
- **Event platforms** for races, expeditions and conferences tied to a place; use the real terrain of the venue.
- **Portfolio** pieces for cartographers, data designers and generative artists.

## Unsuitable contexts

- **Dashboards**: contour lines resemble isolines in real charts and map layers; decorative contours beside real data create ambiguity.
- **Real map interfaces**, where decorative contours would compete with actual elevation data.
- **Dense text areas** at visible contrast; curved lines crossing glyphs are distracting.
- **Brands with no relation to terrain, depth or navigation**, where the pattern becomes filler.

## Implementation

**1. Pre-generated SVG (lightest, recommended).** Generate contours once from a noise field or real elevation data (marching squares, or d3-contour), simplify the paths and ship as a static SVG background. A full-hero pattern is usually 20–60 KB gzipped after path simplification.

```css
.topo {
  background: #0f1a17 url("/topo.svg") center / cover no-repeat;
}
/* inside topo.svg: <path ... fill="none" stroke="#9fd3b8" stroke-opacity=".18"
   stroke-width="1" vector-effect="non-scaling-stroke"/> */
@media (forced-colors: active) { .topo { background-image: none; } }
```

**2. Shader contours (procedural, animatable).** Evaluate a height field `h` (fBm noise), then draw lines where `fract(h * levels)` is near zero, anti-aliased with `fwidth`:

```glsl
float h = fbm(uv * 2.0);
float f = fract(h * 18.0);
float w = fwidth(h * 18.0);
float line = 1.0 - smoothstep(0.0, w * 1.2, min(f, 1.0 - f));
```

The `fwidth` term keeps lines exactly ~1 pixel wide at any zoom. See [[techniques/shader-backgrounds]].

**3. Canvas marching squares.** Sample noise on a grid, run marching squares per level and stroke paths in canvas 2D; regenerate on resize. Good for interactive versions where the cursor raises terrain ([[techniques/canvas-2d]]).

## Accessibility

Keep decorative contours under 1.5:1 contrast with the ground so they do not read as boundaries, and keep them out of text blocks or behind a solid plate. If contours represent real data (an actual route elevation), provide a text summary or a data table. Animated terrain (drifting noise, cursor reactions) must stop under `prefers-reduced-motion`; slowly sliding contours fill the peripheral field with motion and are a vestibular trigger for some users. Hide in `forced-colors`.

## Performance

Static SVG is the cheapest: rasterized once, though SVGs with more than about 5,000 path segments can take 20–50 ms to rasterize on mobile; simplify paths (Douglas–Peucker tolerance 0.5–1px) before shipping. Avoid animating SVG path data, which forces full re-rasterization each frame. The shader version costs fBm evaluation per pixel — 4–6 octaves is around 1–2 ms per frame at 1× DPR on integrated GPUs; render at reduced DPR only if lines are thickened accordingly, since half resolution makes 1px lines shimmer. Canvas marching squares at 200×120 cells with 20 levels takes about 10–20 ms per regeneration.

## Combinations

- **[[styles/blueprint-grids]]**: grid plus contours equals survey sheet; keep the grid quieter than the contours.
- **[[styles/monochrome-landscapes]]**: contour overlays on a faded landscape link the photographic and the abstract.
- **[[styles/paper-textures]]**: printed-map feel for outdoor and editorial brands.
- **[[styles/grainy-gradients]]** under contours, with the gradient following elevation, gives a hypsometric tint.
- **Clashes with [[styles/halftone]], [[styles/fluted-glass]] and [[styles/dot-matrix]]**: overlapping periodic structures cause moiré or visual chatter.
- **Clashes with real charts** using isolines on the same page.

## Failure modes

- **Wavy stripes.** Evenly spaced offset curves with no density variation; they look like a fingerprint or a cheap pattern rather than terrain.
- **Crossing lines** from inconsistent generation; real contours never intersect.
- **Too much contrast**, turning a background into the loudest element on the page.
- **Aliased shader lines** shimmering when animated; use `fwidth`-based anti-aliasing.
- **Heavy SVGs** with unsimplified paths delaying first paint.
- **Fake geography** for a brand tied to a real place, where using the actual terrain would add meaning.
