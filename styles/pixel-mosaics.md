---
id: styles/pixel-mosaics
type: style
title: Pixel mosaics
summary: "Imagery reduced to visible square cells with limited palettes, from 8-bit sprites to large tile mosaics; reads as playful, digital-native and nostalgic, and doubles as a transition device."
categories: [marketing, portfolio, event-platform, motion-graphics, storytelling, mobile-app]
avoid: [corporate, dashboard]
intensity: [2, 5]
keywords: [pixel art, pixelated, mosaic, 8-bit, 16-bit, retro game, pixelate transition, blocky, tiles]
cost: low
role: image
material: [digital-retro]
a11y_risk: medium
conflicts: []
related: [styles/dot-matrix, styles/dithered-imagery, styles/ascii-art, styles/scanline-crt, styles/halftone, techniques/canvas-2d, techniques/image-treatment]
---

# Pixel mosaics

## Visual characteristics

The image is quantized in two dimensions: **space** (large square cells, typically 8–32 screen px each) and **color** (a palette of 4–32 colors). Hand-made pixel art adds deliberate decisions that pure downsampling lacks: clean outlines, consistent light direction, no orphan pixels, and selective anti-aliasing with intermediate colors. Large-cell mosaics (Roman tile, Lego, Chuck Close grid) vary cell color only; sprite-style work uses tight palettes and crisp edges with `image-rendering: pixelated`. Cell size must be uniform within a composition; mixing scales is the single fastest way to look amateur.

## Emotional effect

Pixels signal play, games and early computing, which reads as approachable, witty and slightly rebellious. Large mosaic cells also signal concealment and reveal — pixelation is a cultural shorthand for censorship and "not yet loaded", which makes the de-pixelate transition satisfying. For younger audiences it feels native rather than nostalgic. Overused, it reads as a theme costume rather than an identity.

## Suitable contexts

Game studios and indie-game marketing, creative-tool and developer-community launches, portfolios of illustrators who work in pixel art, event platforms for game jams and hackathons, motion graphics using pixel-dissolve transitions, mobile apps with playful onboarding or reward states, and storytelling pieces about internet culture.

## Unsuitable contexts

Corporate sites, where it undermines credibility. Dashboards, where blocky texture competes with bar and heatmap marks and can be mistaken for data. Luxury, healthcare and fine-food brands where the medium contradicts the promise of refinement or care. Product photography in ecommerce — buyers need detail, and pixelation reads as low-quality image loading.

## Implementation

**1. CSS nearest-neighbor upscale (lightest).** Export the asset at its true pixel resolution (e.g. 96×64) and scale it by an integer factor in CSS. The browser keeps edges sharp:

```css
.sprite {
  width: calc(96px * 6); height: calc(64px * 6);
  image-rendering: pixelated;           /* crisp-edges for Firefox legacy */
}
```

Always use whole multiples; a 6.5x scale produces uneven cell widths.

**2. Canvas pixelation with palette mapping.** Draw the source into a canvas sized `w/cell × h/cell` with `imageSmoothingEnabled = false`, then map each pixel to the nearest palette color (Euclidean in Oklab looks better than RGB), then draw that tiny canvas back up at full size. Animating `cell` from 48 to 1 over 400–600 ms produces the classic reveal; step through discrete sizes (48, 32, 16, 8, 4, 1) rather than continuous values to avoid shimmer. See [[techniques/canvas-2d]].

**3. Fragment shader.** `uv = (floor(uv * grid) + 0.5) / grid` before sampling, plus optional palette lookup via a 1D texture. Use for transitions on video or WebGL scenes. Pre-rendered sprite sheets remain best for character animation.

## Accessibility

Pixel-art text below ~16 px cap height has poor letter differentiation; keep pixel fonts for display and set UI in a readable face. Provide real text for any information inside pixel images. Small palettes often include low-contrast pairs (two mid-greens); verify UI-relevant pairs reach 4.5:1. Pixel-dissolve transitions should be replaced with a 150 ms opacity fade under `prefers-reduced-motion`. Rapid random cell flicker (glitch-style) can trigger photosensitivity; keep any flashing area small and below 3 flashes per second. Do not pixelate faces or sensitive content as decoration in contexts where pixelation implies censorship.

## Performance

Integer-scaled sprites are tiny (a 96×64 PNG is under 5 KB) and render at zero cost. Canvas pixelation of a 1080p source costs 2–6 ms per frame including the palette pass; precompute palette lookups or do it in a shader if animated. Shader pixelation is one texture fetch per pixel, effectively free. Avoid running large pixel reveals on scroll for every image on a page — trigger once per element.

## Combinations

Natural partners: [[styles/dithered-imagery]] (dithering is how pixel art fakes extra tones), [[styles/scanline-crt]] for an authentic monitor look, [[styles/dot-matrix]] and [[styles/ascii-art]] for a broader digital-artifact system — but choose one primary artifact per view. Works with flat bold color and chunky grotesk type. Clashes with [[styles/blurred-photography]] and [[styles/impressionist-paintings]] (soft versus quantized), and with [[styles/liquid-chrome]] unless the concept is explicitly Y2K collage.

## Failure modes

- **Non-integer scaling:** uneven cells and blurry edges from fractional scales or forgotten `image-rendering`.
- **Mixed pixel densities:** sprites at different cell sizes side by side.
- **Downsample-only art:** filter output without cleanup looks muddy; hand-correct key assets.
- **Theme costume:** pixel fonts and sprites everywhere with no concept linking them to the brand.
- **Shimmering transitions:** continuous cell-size animation produces jitter; step discrete sizes.
