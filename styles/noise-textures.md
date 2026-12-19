---
id: styles/noise-textures
type: style
title: Noise Textures
summary: "A low-amplitude monochrome noise layer that breaks up flat digital fills, removes gradient banding and gives surfaces a material tooth without adding content."
categories: [marketing, portfolio, ecommerce, storytelling, event-platform, mobile-app, corporate, ai-assistant]
avoid: []
intensity: [1, 3]
keywords: [noise, noise texture, grain, film grain, texture overlay, banding, tactile]
cost: low
role: texture
material: [atmospheric, print]
a11y_risk: low
conflicts: []
related: [styles/grainy-gradients, styles/paper-textures, styles/dithered-imagery, techniques/svg-filters, techniques/image-treatment, disciplines/color]
---

# Noise Textures

Noise is the quietest texture in the catalog: a field of random luminance variation, usually 2–8% opacity, laid over or blended into flat surfaces. It is less a style than a finishing material, which is why it is suitable almost everywhere and rarely the point of a design.

## Visual characteristics

- **Grain size of 1–2 CSS pixels.** Fine noise reads as material; coarse noise (4px+) reads as a deliberate effect and moves the work toward [[styles/dithered-imagery]] or [[styles/stippled-gradients]].
- **Low amplitude.** Typical luminance deviation is ±2–6% around the base color. Visible on close inspection, invisible at arm's length on a phone.
- **Monochrome or desaturated.** Chromatic noise (independent RGB channels) looks like sensor noise from a cheap camera and shifts the hue of the surface; luminance-only noise keeps brand colors intact.
- **Static, tiled, non-directional.** Uniform white or value noise has no orientation, so it does not compete with layout lines. Perlin or simplex noise at low frequency becomes a mottled cloud, which is a different, louder look.
- **Blend mode matters.** `overlay` and `soft-light` preserve the base hue and affect midtones most; `multiply` only darkens and works on light surfaces; `screen` only lightens and suits dark UI.

## Emotional effect

Perfectly flat fills signal "rendered by software". A faint grain introduces the irregularity of physical media — paper, film, matte paint — so the surface reads as made rather than generated. The effect is mostly subconscious: users describe noisy surfaces as warmer, calmer and more premium without being able to say why. It also has a functional benefit people do feel: gradients stop banding into visible steps on 8-bit displays, so large color fields look smooth instead of contoured. Overdone, the warmth flips into dirtiness or a "broken screen" impression.

## Suitable contexts

- **Marketing and portfolio surfaces** with large flat or gradient fields: hero backgrounds, section bands, cards on a colored canvas.
- **Brand systems that want analog warmth** without committing to a full paper or film aesthetic — a 3% grain is a cheap way to differentiate from default flat UI.
- **Dark mode backgrounds**, where large near-black gradients band most visibly.
- **AI assistant and corporate surfaces** at intensity 1: a barely visible grain on the canvas behind the conversation or document area, never on the reading surface itself.
- **Mobile apps** for onboarding, splash and empty states.

It can sit under dashboards and SaaS chrome as an anti-banding measure, but it should not be chosen there for expression; the router leaves those categories neutral rather than recommended.

## Unsuitable contexts

- **Directly behind small or dense text** — tables, code, legal copy, data labels. Noise raises perceived edge roughness of glyphs at 12–14px.
- **Product photography in ecommerce.** Grain over a product image misrepresents the product's surface finish; keep it to backgrounds.
- **Designs already carrying a strong texture** (halftone, dither, felt, paper). Stacking two noise sources produces mud.
- **Medical imaging, maps or charts** where any pixel variation could be read as signal.

## Implementation

**1. SVG `feTurbulence` as a data-URI background (lightest, no asset).** Generated once by the browser, tiled, and blended with CSS.

```css
.grain {
  position: relative;
  isolation: isolate;
}
.grain::after {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none;
  opacity: .06;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
@media (forced-colors: active) { .grain::after { display: none; } }
```

`stitchTiles='stitch'` makes the 160px tile seamless; `saturate 0` makes it luminance-only. Raise `baseFrequency` for finer grain.

**2. Pre-rendered tile.** Export a 256×256 grayscale PNG or WebP (typically 8–20 KB as WebP) from any image tool and tile it. This avoids per-paint filter work entirely and is the right choice for production on low-end Android.

**3. Shader noise.** In an existing WebGL background (see [[techniques/shader-backgrounds]]), add a hash-based grain term to the final color: `col += (hash(gl_FragCoord.xy) - .5) * .04;`. Essentially free when a shader already runs, and it doubles as dithering against banding.

## Accessibility

Measure text contrast against the lightest and darkest noise pixels, not the base color: a ±6% overlay can drop a 4.6:1 pair below 4.5:1 in the worst pixels. Keep noise off text containers or give text a solid plate. Do not animate grain by default; flickering full-screen noise is a known discomfort trigger, and if it is animated for a film-like mood it must stop under `prefers-reduced-motion: reduce` (see [[motion/reduced-motion]]). Hide the layer under `forced-colors: active`. Noise is decorative, so it never carries meaning and needs no text alternative; keep it on pseudo-elements so screen readers never see it.

## Performance

A static tiled pseudo-element costs one extra composited layer and near-zero paint after first render. The SVG-filter version rasterizes the tile once per document (roughly 1–3 ms for 160px); the danger is applying `filter: url(#noise)` to a full-viewport element, which re-runs `feTurbulence` on the CPU on every repaint and resize — 10–40 ms per frame at 1440p. `mix-blend-mode` forces the parent into a separate stacking context and blending pass; on a static page this is negligible, but under scroll-linked animations it can add 1–2 ms per frame on mobile GPUs. A 256px WebP tile is under 20 KB.

## Combinations

- **[[styles/grainy-gradients]]** is noise plus a gradient; this module is the grain half of it. Use noise alone when the surface is flat.
- **[[styles/monochrome-landscapes]], [[styles/blurred-photography]]**: grain unifies photos with UI surfaces and hides compression artifacts.
- **[[styles/paper-textures]]**: paper already contains noise; add more only if the paper asset is too clean.
- **Clashes with [[styles/halftone]] and [[styles/dithered-imagery]]**: their structure is a deliberate pattern, and random noise on top destroys the pattern's legibility.
- **With [[styles/fluted-glass]] or [[styles/lens-distortion]]**: apply noise above the distortion, otherwise the grain gets refracted into streaks.

## Failure modes

- **Dirty screen.** Opacity above about 10% on light surfaces reads as smudges. Fix: 3–6% and test on a bright phone screen.
- **Scaled tile blur.** A tile set with `background-size` that is not a whole multiple of its pixel size gets resampled, turning grain into soft blotches. Keep tiles at 1:1 device pixels or regenerate per DPR.
- **Repeating seam.** A 64px tile shows a visible grid on large fields. Use 160–256px tiles and stitched turbulence.
- **Animated full-screen grain** shipped as a default, burning battery and triggering motion sensitivity.
- **Color shift.** Chromatic noise on a brand color pushes it toward gray-green. Desaturate the noise.
- **Blend inversion in dark mode.** An `overlay` tile tuned for light mode almost disappears on near-black. Provide a separate opacity or switch to `screen` for dark themes.
