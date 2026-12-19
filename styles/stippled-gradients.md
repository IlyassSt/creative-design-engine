---
id: styles/stippled-gradients
type: style
title: Stippled gradients
summary: "Tone and gradients built from scattered dots of one ink whose density changes across the surface, giving engraved, hand-drawn depth to backgrounds, illustrations and shapes."
categories: [portfolio, storytelling, marketing, event-platform, corporate, motion-graphics]
avoid: [dashboard]
intensity: [1, 4]
keywords: [stipple, stippling, pointillism, dotwork, engraving, scattered dots, sand texture, dot gradient]
cost: low
role: surface
material: [print]
a11y_risk: low
conflicts: []
related: [styles/halftone, styles/grainy-gradients, styles/noise-textures, styles/dithered-imagery, styles/paper-textures, techniques/svg-filters, techniques/canvas-2d]
---

# Stippled gradients

## Visual characteristics

Stippling renders tone with many small dots of a single size and color whose density varies; unlike [[styles/halftone]], dots are not on a grid, and unlike [[styles/grainy-gradients]], the dots are individually visible and usually one flat ink on a flat ground. Good stippling uses blue-noise or Poisson-disc distribution so dots never clump or align, which is what gives it a hand-drawn, engraved character. Dot diameter is typically 1.5–3 px at 1x; density ranges from ~2% coverage in highlights to ~60% in shadows. Gradients can be linear, radial, or follow a shape's form (shading the side of a sphere or a product silhouette).

## Emotional effect

Stippling references scientific illustration, banknote engraving and botanical plates, so it reads as careful, authored and trustworthy — time-consuming work. Compared with smooth digital gradients, it feels tactile and analog without being messy. Dense dark stippling feels moody and nocturnal; sparse stippling on cream feels airy and editorial. Because it is monochrome by nature, it projects restraint.

## Suitable contexts

Portfolios and editorial storytelling, where illustrations and section backgrounds can carry dotwork; marketing for craft, publishing, science, outdoor and heritage brands; event platforms for conferences with an editorial identity; corporate sites at intensity 1–2 as a subtle texture on illustration or annual-report graphics (it reads as serious, unlike most textures); motion graphics where dots reorganize to form shapes.

## Unsuitable contexts

Dashboards, where scattered dots resemble scatter-plot data. Behind small text at any category, because dot edges create local contrast noise. High-energy consumer brands that want saturated color fields — stippling is fundamentally a one-ink technique and fights large multicolor surfaces. Mobile UI at small sizes, where 1.5 px dots alias into grey mush on non-retina screens.

## Implementation

**1. Pre-rendered SVG or PNG (lightest for illustration).** Generate stipples offline (Poisson-disc sampling with density from a tone map, or weighted Voronoi stippling for best quality) and export. Keep SVG under ~8,000 circles; beyond that export PNG/AVIF at 2x.

**2. SVG filter for a generic stipple texture.** Threshold fractal noise against a gradient: noise gives random dots, the gradient controls how many survive.

```html
<svg width="0" height="0" aria-hidden="true"><filter id="stipple" x="0" y="0" width="1" height="1">
  <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="1" seed="4"/>
  <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="n"/>
  <feComposite in="SourceAlpha" in2="n" operator="arithmetic" k2="12" k3="-12" result="dots"/>
  <feFlood flood-color="#1c1a17"/>
  <feComposite in2="dots" operator="in"/>
</filter></svg>
<div style="background: linear-gradient(#000, transparent); filter: url(#stipple)"></div>
```

The color matrix moves the noise into alpha; the arithmetic composite computes `12 × (sourceAlpha − noise)`, which clamps to a near-binary dot wherever the gradient's alpha exceeds the local noise value, so the gradient sets dot density and the flood sets ink color. Fractal noise clusters around 0.5, so map your intended tone range to roughly 0.3–0.7 alpha. White-noise dots will clump more than blue noise — acceptable for backgrounds, not for illustration. See [[techniques/svg-filters]].

**3. Shader with a blue-noise texture.** Compare a tiled 64×64 blue-noise texture against the target tone: `float on = step(blueNoise, tone);`. Cheap, stable and clump-free; animate tone, not noise, to keep dots from swimming.

## Accessibility

Keep stippling out from under body text; where display type overlaps a stippled area, compute contrast against the densest region (dots plus ground average at that density) and ensure 3:1 for large text. Dots near 1 px create aliasing that some users perceive as shimmer, particularly on scroll; use 2 px dots at 1x or pre-render at 2x. If dots animate (assembling into a shape), provide a static final state under `prefers-reduced-motion` and keep motion under 1 second. Stippled illustrations that convey information need text alternatives like any image.

## Performance

Static PNG/AVIF stipple textures are small because they are one color: a 1600×900 stipple compresses to 40–120 KB. SVG files with tens of thousands of circles cost significant parse and paint time (50–200 ms) — avoid. The SVG filter approach costs one raster pass on first paint (5–15 ms for a full-width section) and is cached; do not apply it to scrolling or animating elements. The blue-noise shader is one texture read per pixel, under 0.5 ms per frame.

## Combinations

Strong with [[styles/paper-textures]] (ink on paper), [[styles/topographic-lines]] (both read as cartographic engraving), and editorial serif typography. [[styles/noise-textures]] blends smoothly as a softer cousin. Use alongside [[styles/halftone]] only if one is clearly dominant; two dot systems in one view compete. Clashes with [[styles/iridescent-3d]] and [[styles/liquid-chrome]], whose specular, multicolor surfaces contradict one-ink restraint, and with [[styles/blurred-photography]] used on the same surface.

## Failure modes

- **Clumping:** white-noise distribution forms worms and gaps; use blue noise or Poisson-disc sampling for anything at focal size.
- **Grey mush:** dots too small for the display density, averaging to flat grey on 1x screens.
- **Swimming dots:** regenerating random positions per frame; keep positions fixed and vary threshold.
- **SVG bloat:** 50,000-circle inline SVGs that block rendering.
- **Gradient band edges:** density steps too coarse, producing visible stripes; use continuous tone input.
