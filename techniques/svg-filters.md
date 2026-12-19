---
id: techniques/svg-filters
type: technique
title: SVG Filters
summary: "Using SVG filter primitives (feTurbulence, feDisplacementMap, feColorMatrix, feComponentTransfer, feGaussianBlur) for grain, distortion, duotone, gooey and edge effects on HTML and SVG, with cost control and fallbacks."
categories: [marketing, portfolio, storytelling, event-platform, ecommerce, motion-graphics]
intensity: [1, 5]
keywords: [svg filter, feturbulence, displacement map, duotone, grain, gooey effect, color matrix, distortion]
cost: medium
role: rendering
material: []
a11y_risk: low
conflicts: []
related: [techniques/image-treatment, techniques/shader-backgrounds, motion/shape-morphing, styles/duotone-imagery, styles/noise-textures, styles/halftone, styles/risograph-print]
---

# SVG Filters

SVG filters are a small image-processing graph built into every browser: noise generation, convolution, displacement, colour matrices, lighting and compositing, applied to any SVG element or — through CSS `filter: url(#id)` — to any HTML element. They are declarative, need no JavaScript, and stay resolution-independent. They are also one of the easiest ways to make a page slow, because several primitives run on the CPU in some browsers and recompute whenever the filtered content repaints.

## When to use

Use SVG filters for **static or rarely changing** treatments that CSS filters cannot express:

- grain and paper texture overlays (`feTurbulence`), see [[styles/noise-textures]];
- duotone and tritone image treatments (`feColorMatrix` + `feComponentTransfer`), see [[styles/duotone-imagery]];
- organic distortion of text or images (`feDisplacementMap`), e.g. a hand-printed or watery edge;
- "gooey" merging of shapes (blur + alpha threshold) for blobs and fluid menus;
- posterisation and threshold looks for [[styles/risograph-print]] or [[styles/halftone]] adjacent work;
- inner shadows, emboss and simple lighting on SVG illustration.

Prefer CSS `filter` functions (`blur()`, `grayscale()`, `contrast()`) for simple adjustments — they are GPU-accelerated almost everywhere. Prefer a shader ([[techniques/shader-backgrounds]]) for full-screen animated effects. Prefer baking the result into an image when the source is a static photo and the effect never changes. Avoid SVG filters on large, frequently repainting regions: scrolling feeds, video, or content that animates every frame.

## Implementation

Define filters once in a hidden SVG in the document, then reference them.

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <!-- 1. Grain overlay: monochrome noise with controlled alpha -->
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" seed="3"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.12"/></feComponentTransfer>
  </filter>

  <!-- 2. Duotone: luminance mapped between two brand colours -->
  <filter id="duotone" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values=".33 .33 .33 0 0  .33 .33 .33 0 0  .33 .33 .33 0 0  0 0 0 1 0"/>
    <feComponentTransfer>
      <feFuncR type="table" tableValues="0.05 0.98"/>  <!-- shadow #0d1b4a to highlight #fa8c5a -->
      <feFuncG type="table" tableValues="0.11 0.55"/>
      <feFuncB type="table" tableValues="0.29 0.35"/>
    </feComponentTransfer>
  </filter>

  <!-- 3. Organic edge distortion for display type -->
  <filter id="rough">
    <feTurbulence type="turbulence" baseFrequency="0.03" numOctaves="2" seed="8" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>
  </filter>

  <!-- 4. Gooey: blur, then sharpen alpha into a threshold -->
  <filter id="goo">
    <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="b"/>
    <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" result="g"/>
    <feComposite in="SourceGraphic" in2="g" operator="atop"/>
  </filter>
</svg>

<style>
  .photo { filter: url(#duotone); }
  .headline { filter: url(#rough); }
  .grain { position: relative; }
  .grain::after { content: ""; position: absolute; inset: 0; pointer-events: none;
    filter: url(#grain); background: #808080; mix-blend-mode: overlay; }
</style>
```

Notes that save hours:

- `color-interpolation-filters="sRGB"` makes colour values behave like design-tool hex values. The default (`linearRGB`) shifts duotones noticeably.
- The duotone `tableValues` are the two colours' channels divided by 255. Add a third value per channel for a tritone midtone.
- `baseFrequency` is in cycles per user unit: 0.6–0.9 for fine grain, 0.01–0.05 for slow warps. `numOctaves` above 3 costs a lot and adds little.
- `stitchTiles="stitch"` avoids seams when the filter region tiles.
- Set the filter region (`x`, `y`, `width`, `height`) deliberately. The default region extends 10% beyond the element on each side, which grows the pixel area by ~44%; displacement clips at the region edge if it is too tight.
- The `seed` attribute makes noise deterministic — important for video rendering and visual regression tests.

**Animating filters.** You can animate `baseFrequency` or `scale` with SMIL or JS, but every change recomputes the whole filter. Acceptable for a small element on hover (a 300 ms ripple on a headline); unacceptable for a full-viewport background. For animated grain, pre-render 3–4 noise tiles and cycle them with `steps()` keyframes on `background-position` instead.

## Accessibility

- Filters do not change the DOM, so text stays selectable and readable by assistive tech — an advantage over rasterising text.
- Displacement on body text harms legibility; limit `scale` to ≤ 4 px on display sizes and never apply it to paragraphs.
- Duotone and posterisation change contrast. Re-check text contrast over filtered images and check that meaningful image detail survives (faces, product features).
- Grain overlays reduce effective contrast by a few percent; keep grain alpha ≤ 0.15 over text regions and verify 4.5:1 with the grain applied.
- Animated distortion must respect `prefers-reduced-motion` (render static) and avoid flicker.
- In forced-colors mode, filters can hide or distort content: `@media (forced-colors: active) { .headline, .photo { filter: none; } }`.

## Performance

- Cost scales with filtered pixel area × primitive count × blur radius. `feGaussianBlur` with large `stdDeviation` and `feTurbulence` with several octaves are the most expensive.
- Chrome accelerates many primitives on the GPU; Safari and Firefox run several on the CPU. A filter that is smooth in Chrome can drop Safari to 20 fps. Always test Safari.
- Filters re-run whenever the filtered element repaints. A filter on a container with an animating child re-filters the whole container every frame. Isolate filters onto static layers.
- Grain over video or canvas re-runs every frame; bake it into the video or the shader instead.
- Bundle cost: zero JavaScript, a few hundred bytes of markup.
- For static images, bake the effect at build time (sharp, ImageMagick, or a design tool) and ship the result; the filter then costs nothing at runtime.

## Failure modes

- **Muddy duotone.** Default `linearRGB` interpolation or low-contrast sources produce grey mush. Fix: `sRGB` interpolation and a levels/contrast step before mapping.
- **Clipped effects.** Displacement or blur cut off at the element edge. Fix: expand the filter region by the displacement scale or blur radius × 3.
- **Safari slideshow.** Heavy filters on large areas stall scrolling. Fix: shrink the area, bake to an image, or move to a shader.
- **Filter id collisions.** Several inline SVGs with `id="noise"` on one page — the first wins. Fix: namespace ids per component.
- **Hidden SVG with `display:none`.** Filters defined inside a `display:none` SVG are ignored in some browsers. Fix: a zero-size, absolutely positioned SVG as above.
- **Grain as a crutch.** Noise over a weak composition is still a weak composition; grain is texture, not art direction.
