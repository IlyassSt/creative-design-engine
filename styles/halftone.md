---
id: styles/halftone
type: style
title: Halftone
summary: "Continuous tone rendered as a regular grid of dots whose size varies with darkness, borrowing the look of newspaper, comic and riso printing to give images graphic, printed character."
categories: [marketing, ecommerce, portfolio, storytelling, event-platform, motion-graphics]
avoid: [dashboard, desktop-app, ai-assistant]
intensity: [2, 4]
keywords: [halftone, halftone dots, zine, comic, newsprint, riso, screen print, ben-day]
cost: low
role: texture
material: [print]
a11y_risk: low
conflicts: []
related: [styles/risograph-print, styles/dithered-imagery, styles/duotone-imagery, styles/dot-matrix, techniques/image-treatment, techniques/svg-filters]
---

# Halftone

Halftone is how printing presses fake gray with one ink: an image is sampled on a regular grid, and each cell gets a dot whose area matches the local darkness. On screen it is a graphic translation of photography — it keeps the image recognisable while declaring that it has been processed, printed and owned by a point of view.

## Visual characteristics

- **Regular dot lattice at an angle.** Classic screens are rotated (45° for black, 15°/75° for color separations) so the grid does not align with image edges. Line frequency is expressed in cells: digital halftone typically uses 6–16 CSS px cells; finer than 4px becomes a gray blur, coarser than 20px becomes abstract pattern.
- **Dot area encodes tone.** Dots grow and touch around 50% gray, forming a checkerboard of ink and paper; shadows become paper dots in a field of ink.
- **Limited inks.** One ink on paper, or two to four overlapping color screens slightly misregistered (1–3px offset) for a printed feel.
- **Alternative shapes.** Lines, squares and crosses produce related looks; Ben-Day dots (uniform size, flat tint) are the comic-book variant.
- **Paper ground.** Off-white or kraft backgrounds instead of pure #fff strengthen the print reading.

## Emotional effect

Halftone carries the energy of independent publishing: zines, gig posters, comics, punk flyers and newspaper front pages. It feels handmade, opinionated and slightly loud; it makes stock photography look art-directed. Large-dot versions feel pop and playful; fine single-ink versions feel editorial and archival, signaling journalism or history. Because the process visibly removes information, it also communicates "this is an interpretation", which suits culture brands and storytelling more than products sold on fidelity.

## Suitable contexts

- **Landing pages and heroes** for indie shops, record labels, zine and riso studios, streetwear and festivals — the dot treatment ties disparate photos into one identity.
- **Ecommerce for print and culture goods**, applied to lifestyle and campaign imagery, not to product detail shots.
- **Editorial storytelling**, historical features and timelines, where halftone suggests archival print.
- **Event posters and social assets** that need to translate between screen and print.
- **Motion graphics**: dot size driven by audio or time makes a strong, cheap transition.

## Unsuitable contexts

- **Product detail images** where customers judge texture, color and finish.
- **Dashboards, desktop tools and AI assistants**: dot patterns compete with data marks and text.
- **Small images and avatars**: below about 20 cells across, faces become unreadable.
- **Long-form backgrounds behind text**: periodic dots under glyphs create moiré-like vibration and lower effective contrast.

## Implementation

**1. CSS radial-gradient mask (lightest, works on any image).** A tiled radial gradient used as a mask approximates a halftone of flat color; combined with a contrast-boosted image, it reads as printed.

```css
.halftone {
  --cell: 8px;
  background: #f3eee4;          /* paper */
}
.halftone img {
  filter: grayscale(1) contrast(1.4);
  -webkit-mask: radial-gradient(circle at center, #000 30%, transparent 72%) 0 0 / var(--cell) var(--cell);
          mask: radial-gradient(circle at center, #000 30%, transparent 72%) 0 0 / var(--cell) var(--cell);
  mix-blend-mode: multiply;
}
```

This gives uniform dots modulated by image tone through blending, not true variable dot size; use it for texture-level effects.

**2. Canvas or shader (true halftone).** For each cell, sample the average luminance `L`, then draw a circle with radius `cell * 0.5 * sqrt(1 - L) * 1.414` (area-proportional). In a fragment shader, rotate UVs by the screen angle, compute the cell-local distance and `smoothstep` against the radius for anti-aliased dots. Repeat per channel at different angles for CMYK. See [[techniques/canvas-2d]] and [[techniques/image-treatment]].

**3. Pre-rendered asset.** Process images in a build step (sharp, ImageMagick, or a design tool) to PNG or SVG. SVG halftones are resolution-independent but can reach thousands of circles; a 1200px image at 8px cells is 22,500 dots (around 600 KB of SVG) — prefer PNG/WebP for photos and SVG only for small illustrations.

## Accessibility

Provide alt text describing the image content, not the effect. Dot images lose fine detail, so never halftone images that convey information users must read (labels, diagrams, screenshots). Keep text off dotted areas, or give it a solid paper plate; measured contrast against a dot field is unreliable because it alternates every few pixels. Animated dot sizes must stop under `prefers-reduced-motion`. In `forced-colors` mode, ensure the underlying image remains visible or decorative halftone overlays are removed.

## Performance

The CSS mask approach is composited and costs about the same as an image with a mask: negligible after first paint. A canvas implementation processes each image once (5–20 ms for a 1200px image) and can be cached as a bitmap. A shader halftone is a few instructions per pixel and is effectively free at 60fps. Pre-rendered halftone PNGs compress poorly compared to photos (high-frequency edges), often 1.5–3× the size of the equivalent JPEG; use WebP lossless or 2–4 color indexed PNG to keep them under 150 KB. Always serve at 1:1 device pixels or with `image-rendering: pixelated` for coarse dots, since resampling smears dots into gray.

## Combinations

- **[[styles/risograph-print]]**: halftone is the tonal engine of riso; together they form a coherent print system with two or three spot colors.
- **[[styles/duotone-imagery]]**: a duotone base with a halftone screen in the shadow ink is a reliable editorial treatment.
- **[[styles/paper-textures]]** as the ground makes the print metaphor complete.
- **Clashes with [[styles/dithered-imagery]]**: two tonal-quantization systems fight; pick one per page.
- **Clashes with [[styles/fluted-glass]] and other periodic overlays**: moiré.
- **Clashes with [[styles/noise-textures]]** layered on top, which blurs dot edges.

## Failure modes

- **Moiré** from resampled images, CSS scaling by non-integer factors, or two dot grids at similar angles. Rotate screens 30° apart and render at device resolution.
- **Muddy midtones** from a low-contrast source; boost contrast before screening.
- **Unreadable faces** at small sizes.
- **Pattern without tone**: uniform dots that do not vary with the image, mistaken for halftone.
- **Pure white paper** that makes the effect look like a CSS demo instead of print.
- **Overuse** on every image including UI icons, flattening hierarchy.
