---
id: styles/fluted-glass
type: style
title: Fluted Glass
summary: "Reeded glass panels that slice an image or gradient into repeating vertical refraction bands, implying a physical surface between viewer and content and adding depth without new content."
categories: [marketing, portfolio, ecommerce, event-platform, storytelling, saas]
avoid: [dashboard, desktop-app]
intensity: [2, 4]
keywords: [fluted glass, reeded glass, ribbed glass, glass refraction, frosted glass, glass panel, refraction]
cost: medium
role: material
material: [optical-glass]
a11y_risk: medium
conflicts: []
related: [styles/lens-distortion, styles/blurred-photography, styles/grainy-gradients, techniques/svg-filters, techniques/shader-backgrounds, techniques/image-treatment]
---

# Fluted Glass

Fluted (or reeded) glass is architectural glass with parallel convex ribs. Each rib acts as a cylindrical lens, so whatever is behind it is compressed, mirrored and shifted within every band. As a digital style it turns a photo, gradient or video into a rhythm of vertical slices — legible as "the same image, seen through something".

## Visual characteristics

- **Regular band rhythm.** Ribs are equal width, typically 12–48 CSS px. Narrower ribs read as texture; wider ribs read as a lens array and expose the distortion of each band.
- **Per-band displacement.** Inside each rib the image is horizontally offset and scaled — the edges of each band show a compressed or flipped sliver of the neighboring content.
- **Edge highlights and shading.** A thin bright line on one side of each rib and a soft shadow on the other sells the curvature. Without them the effect reads as a glitch rather than glass.
- **Softening.** Real reeded glass is slightly diffuse; a 2–8px blur behind the panel separates it from crisp UI in front.
- **Strong verticality.** The effect introduces a dominant vertical grain into the composition, which interacts with the grid (see [[disciplines/grid-systems]]).

## Emotional effect

Glass adds a layer of physical space: the viewer sits on one side of a surface, the content on the other. That separation feels architectural, considered and premium — interiors, hospitality, fragrance and design studios use it for exactly this reason. The partial concealment also creates curiosity: an image seen through reeds invites the user to look closer, which makes it effective as a teaser or a hover reveal. Overused, it feels like a template trend from 2023–2024 and can read as obscuring rather than revealing.

## Suitable contexts

- **Hero images** for interiors, architecture, beauty, fashion, hospitality and premium consumer products.
- **Hover and reveal interactions**, where the panel slides away to show the clear image (a transition, not a permanent filter).
- **Section dividers and cards** in SaaS marketing sites, as a background treatment over a brand gradient.
- **Event and portfolio pages** where one strong image needs abstraction to carry type on top.
- **Motion graphics transitions**, sweeping a reeded panel across a cut.

## Unsuitable contexts

- **Over anything the user must read or recognise**: product photos that need detail, faces in ID or profile contexts, maps, charts and UI screenshots.
- **Dashboards and desktop productivity apps**, where it is decoration in workspaces built for scanning.
- **Under body text**: the vertical banding creates rapidly alternating contrast behind letterforms.
- **Brands with no physical or architectural dimension**, where the material metaphor has nothing to attach to.

## Implementation

**1. SVG displacement filter (lightest, works on any HTML).** A horizontal sawtooth gradient used as a displacement map shifts pixels per band.

```html
<svg width="0" height="0" aria-hidden="true">
  <filter id="reeds" x="0" y="0" width="100%" height="100%">
    <feImage href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='10'%3E%3ClinearGradient id='g'%3E%3Cstop offset='0' stop-color='%23000'/%3E%3Cstop offset='1' stop-color='%23f00'/%3E%3C/linearGradient%3E%3Crect width='24' height='10' fill='url(%23g)'/%3E%3C/svg%3E"
             width="24" height="10" result="ramp"/>
    <feTile in="ramp" result="map"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale="30" xChannelSelector="R"/>
    <feGaussianBlur stdDeviation="1.5"/>
  </filter>
</svg>
<img class="hero" src="lobby.jpg" alt="Hotel lobby at dusk" style="filter:url(#reeds)">
```

Add rib highlights with an overlay: `repeating-linear-gradient(90deg, rgb(255 255 255/.18) 0 1px, transparent 1px 12px, rgb(0 0 0/.08) 22px 24px)`.

**2. Fragment shader.** Compute `band = fract(uv.x * ribs)`, derive a lens offset `(band - .5) * strength`, sample the texture at `uv + vec2(offset, 0)`, and add a Fresnel-like edge term. This allows animated rib angle, chromatic dispersion per channel and live video input. See [[techniques/shader-backgrounds]].

**3. Pre-rendered.** For a single hero image, bake the effect in an image editor or offline render and ship a WebP; zero runtime cost, but no interaction.

## Accessibility

Treat glass-covered images as decorative unless the underlying image is still recognisable; if the image carries meaning, the alt text must describe the image, not the effect. Text over the panel needs a solid or 80%+ opaque backing — banding creates contrast that changes every 12–48px, so a single measurement is meaningless; sample the worst band. Respect `prefers-reduced-transparency` by replacing the panel with a solid tinted surface, and `prefers-reduced-motion` by disabling animated sweeps or parallax of the panel against the image (relative motion between ribs and image is strong peripheral motion). Hide decorative overlays in `forced-colors`.

## Performance

SVG displacement runs on the CPU in Firefox and Safari and partly in Chrome: a 1440×800 image costs 8–25 ms per paint, so it is acceptable on a static image and unacceptable inside scroll-linked animation. CSS `backdrop-filter` cannot express displacement and costs a full re-render of the region behind it on every scroll frame. A shader version costs one texture sample per pixel plus edge terms — under 1 ms at 1× DPR on integrated GPUs — and is the right route for anything that moves. The baked image route costs only bytes (a 1600px WebP of a reeded image is usually 120–250 KB because the bands add high-frequency detail).

## Combinations

- **[[styles/grainy-gradients]]**: reeds over a soft gradient is the most forgiving pairing; color bands make the ribs legible.
- **[[styles/blurred-photography]]** under the glass doubles softness — good for type-led heroes.
- **[[styles/lens-distortion]]**: both are refractive; use one optical device per composition.
- **[[styles/noise-textures]]**: apply grain above the glass layer, not beneath it.
- **Clashes with [[styles/halftone]], [[styles/dithered-imagery]] and [[styles/pixel-mosaics]]**: periodic patterns behind periodic ribs produce moiré.

## Failure modes

- **Glitch, not glass.** Displacement without edge highlights or blur looks like a rendering error.
- **Moiré** when rib frequency beats against a patterned image or the display's pixel grid at fractional DPR.
- **Rib width tied to pixels**, not layout: ribs that do not align to the column grid look accidental. Make the rib count a function of container width.
- **Full-viewport live filters** on scroll, dropping to 20–30 fps on laptops.
- **Concealing the product.** The image the client paid for becomes unrecognisable.
- **Trend fatigue.** Used on every card, it stops meaning anything; reserve it for one moment per page.
