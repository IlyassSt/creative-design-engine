---
id: styles/duotone-imagery
type: style
title: Duotone imagery
summary: "Photographs remapped to a two-color gradient, shadows to one brand color and highlights to another, unifying mixed imagery into a controlled system; broadly usable from restrained to bold."
categories: [marketing, corporate, portfolio, saas, event-platform, storytelling, ecommerce, mobile-app, motion-graphics]
avoid: [dashboard]
intensity: [1, 4]
keywords: [duotone, two tone, gradient map, color overlay, tinted photos, monotone, brand photography, image tint]
cost: none
role: image
material: [photographic, print]
a11y_risk: low
conflicts: []
related: [styles/risograph-print, styles/halftone, styles/monochrome-landscapes, styles/grainy-gradients, techniques/image-treatment, techniques/svg-filters, disciplines/color, disciplines/design-tokens]
---

# Duotone imagery

## Visual characteristics

A duotone maps image luminance onto a gradient between two colors: the darkest pixels take color A, the lightest take color B, and midtones interpolate. The result keeps the photograph's structure and light while discarding its original palette. Character depends on the pair: **high-contrast complementary pairs** (deep navy to hot coral) are bold and graphic; **analogous pairs** (forest to mint) are calm; **dark-to-paper** pairs (ink to cream) read as print. The gradient need not be linear — a tone curve that holds shadows dark preserves depth. A tritone adds a third stop for midtones.

## Emotional effect

Duotone imposes control: every image, whatever its source quality or original color, now speaks in the brand's voice. That reads as confident, designed and coherent. Bold pairs feel energetic and editorial; muted pairs feel considered and premium. It also abstracts subjects slightly, which helps when stock or user photography would otherwise feel generic. The cost is emotional distance — people and food lose skin tones and appetite cues.

## Suitable contexts

Corporate and SaaS marketing where photography comes from mixed sources (team photos, stock, event shots) and needs unifying; event platforms using speaker portraits; portfolio case-study covers; editorial storytelling with section-coded colors; campaign marketing; mobile app onboarding illustrations from photos; motion graphics using duotone footage as a consistent backdrop; ecommerce editorial banners (not product images). Restrained low-contrast duotones fit corporate at intensity 1–2.

## Unsuitable contexts

Dashboards, where tinted imagery has no role and colored photos would conflict with data palettes. Product photography in ecommerce, food, fashion and cosmetics — buyers need accurate color. Portraits where skin tone matters for representation and the duotone pair produces unflattering or dehumanizing tints (avoid green and grey-violet shadows on faces). Medical and journalistic imagery, where color alteration can misrepresent facts.

## Implementation

**1. SVG `feComponentTransfer` filter (lightest runtime, zero assets).** Desaturate, then map each channel from color A to color B:

```html
<svg width="0" height="0" aria-hidden="true">
  <filter id="duo-navy-coral" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values=".2126 .7152 .0722 0 0  .2126 .7152 .0722 0 0  .2126 .7152 .0722 0 0  0 0 0 1 0"/>
    <feComponentTransfer>
      <feFuncR type="table" tableValues="0.075 1"/>   <!-- #13 → #ff -->
      <feFuncG type="table" tableValues="0.106 0.494"/> <!-- #1b → #7e -->
      <feFuncB type="table" tableValues="0.259 0.408"/> <!-- #42 → #68 -->
    </feComponentTransfer>
  </filter>
</svg>
<img src="team.avif" alt="Team at the 2026 offsite" style="filter: url(#duo-navy-coral)">
```

Add more values per `tableValues` for a tritone or a tone curve. Define the two colors as design tokens so every filter derives from the same source ([[disciplines/design-tokens]]).

**2. CSS blend layering.** `filter: grayscale(1)` on the image plus a gradient overlay with `mix-blend-mode: color` or a two-layer `multiply`/`screen` stack (color A multiplies, color B screens). Easier to theme with custom properties, but less accurate than a true gradient map.

**3. Pre-rendered at build time or in the CDN.** Image services and build pipelines (sharp, ImageMagick `-colorspace gray +level-colors navy,coral`) produce duotones ahead of time, removing runtime filters and guaranteeing consistent output across browsers. Best for large galleries.

## Accessibility

Duotone images often become low-contrast internally (both colors similar in luminance), so detail can disappear; keep at least a 4:1 luminance ratio between the two endpoint colors so subjects stay recognizable. Text over duotone images must be tested against both endpoint colors; a dark endpoint with light text and a scrim near the light regions usually works. Do not rely on duotone hue to encode meaning (e.g. "blue images are customers, orange are partners") without a text label. Alt text should describe content, not the treatment. Pure duotone has no motion concerns; animated transitions between duotone and full color should be short (200–400 ms) and removable.

## Performance

SVG filters on static images rasterize once (a few ms per image) and are cached; 20–30 filtered images on a page are fine on desktop but can cost 100 ms+ cumulative first-paint on low-end phones — pre-render large galleries. CSS blend approaches create compositing layers per image. Pre-rendered duotones have no runtime cost and usually compress better than full color (fewer distinct hues). Cost: none to low.

## Combinations

Pairs with [[styles/halftone]] and [[styles/risograph-print]] for print-inspired systems, [[styles/grainy-gradients]] in the same two colors for connective backgrounds, and [[styles/monochrome-landscapes]] (a duotone is a tinted monochrome). Works with confident grotesk type and flat color blocks pulled from the endpoints. Clashes with [[styles/iridescent-3d]] (full-spectrum versus two-color discipline) and with full-color photography placed next to duotones in the same grid, which makes the treated images look faded rather than designed.

## Failure modes

- **Muddy midtones:** endpoint colors whose interpolation passes through grey-brown; test the midpoint and adjust with a third stop.
- **Flat images:** low-contrast source photos become featureless; boost contrast before mapping.
- **Unflattering faces:** green or grey shadows on portraits.
- **Partial adoption:** half the photos treated, half not.
- **Hard-coded colors:** filter values duplicated by hand instead of derived from tokens, drifting from the palette over time.
