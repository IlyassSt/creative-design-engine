---
id: styles/dot-matrix
type: style
title: Dot matrix
summary: "Images, type and data rendered on a fixed grid of uniform round dots, evoking LED boards, receipts and departure displays; precise, mechanical and legible when the grid is coarse enough."
categories: [marketing, portfolio, event-platform, motion-graphics, storytelling, saas]
avoid: [corporate]
intensity: [1, 4]
keywords: [dot matrix, led display, led board, departure board, dot grid, pixel dots, receipt printer, matrix font]
cost: low
role: texture
material: [digital-retro, technical]
a11y_risk: medium
conflicts: []
related: [styles/halftone, styles/pixel-mosaics, styles/ascii-art, styles/scanline-crt, styles/dithered-imagery, techniques/canvas-2d, disciplines/typography]
---

# Dot matrix

## Visual characteristics

A dot matrix places identical circular dots on a strict orthogonal grid; each dot is either on or off (or one of a few brightness levels). Unlike [[styles/halftone]], dot size does not vary — tone comes from which dots are lit and, on LED-style boards, from brightness. The grid pitch is the defining parameter: 4–6 px pitch reads as texture, 8–16 px reads as an LED panel, 20 px+ reads as signage. Unlit dots are usually still visible at 5–12% opacity, which is what separates a dot matrix from a plain pixel font. Typical palettes: amber or red on near-black (LED), black on off-white (impact printer), white on deep blue (transit). Type uses 5×7 or 7×9 cell glyphs with one-dot gaps.

## Emotional effect

The grid reads as machine output: timetables, scoreboards, ticket printers, server status. That carries connotations of real-time information, utility and slight nostalgia, without the irony that CRT or ASCII effects often bring. Lit dots on dark feel live and urgent; printed dots on paper feel archival and receipt-like. Because the system is so constrained, it communicates discipline and engineering confidence when used sparingly.

## Suitable contexts

Event platforms (schedules, live countdowns, gate-style announcements), marketing pages for hardware, developer tools and transport brands, portfolios with a systematic identity, motion graphics where text scrolls across a board, and storytelling pieces about travel or industry. In SaaS it works at intensity 1–2 as a single status ticker, a hero numeral, or a loading indicator — never as the main text face.

## Unsuitable contexts

Corporate sites where it reads as gimmick and undermines institutional calm. Body copy anywhere: 5×7 glyphs have poor letter differentiation (O/0, I/1, S/5) and become unreadable below ~14 px cap height. Dense dashboards where a dot texture behind charts would be confused with data points. Contexts that need fine imagery: faces and products lose identity below roughly 80×80 dots.

## Implementation

**1. CSS radial-gradient mask (lightest).** Mask any element — image, gradient, video — through a dot grid. The unlit-dot layer is a second background:

```css
.dot-matrix {
  --pitch: 10px; --r: 3.5px;
  background: radial-gradient(circle, rgb(255 176 0 / .08) var(--r), transparent calc(var(--r) + .5px)) 0 0 / var(--pitch) var(--pitch), #0b0b0b;
  position: relative;
}
.dot-matrix > .content {
  -webkit-mask: radial-gradient(circle, #000 var(--r), transparent calc(var(--r) + .5px)) 0 0 / var(--pitch) var(--pitch);
          mask: radial-gradient(circle, #000 var(--r), transparent calc(var(--r) + .5px)) 0 0 / var(--pitch) var(--pitch);
}
```

This keeps continuous tone inside each dot; for true on/off, threshold the source first (contrast filter or a pre-thresholded image).

**2. Canvas 2D quantization.** Draw the source into an offscreen canvas at grid resolution (e.g. 96×54), read pixels, and draw one `arc` per cell with brightness quantized to 2–4 levels. 5,000 dots redraw in under 2 ms; animate scrolling text by shifting the source, not the dots. See [[techniques/canvas-2d]].

**3. Fragment shader or pre-rendered asset.** For full-screen animated boards, compute `fract(uv * gridSize)`, distance to cell center, and sample the source at the cell center. For static marketing art, pre-render SVG or PNG; an SVG with thousands of circles is heavy — prefer PNG/AVIF above ~2,000 dots.

## Accessibility

Never render essential text only as dot-matrix pixels in a canvas: keep real DOM text (visually hidden or as the source) so screen readers, translation and zoom work. Use dot-matrix type for display sizes only (cap height ≥ 24 px) and pair it with a legible text face for detail. Unlit dots lower contrast between glyph and background; check lit-dot color against the unlit-dot blend, targeting 4.5:1 for any informational text and 3:1 for large display numerals. Scrolling marquees must pause on hover/focus, offer a pause control if they run longer than 5 seconds (WCAG 2.2.2), and become static under `prefers-reduced-motion`. Avoid flashing lit/unlit transitions faster than 3 per second.

## Performance

The CSS mask approach is composited once and costs effectively nothing for static content; masking a playing video adds a mask pass per frame, fine on desktop, measurable on low-end Android (2–4 ms). Canvas redraws of ~5,000 arcs cost 1–2 ms; batch them into one path per brightness level. Shaders are trivial (one texture read per pixel). The main cost risk is DOM: building the grid out of thousands of `<span>` elements causes layout and memory overhead — never do that.

## Combinations

Works with [[styles/scanline-crt]] for a broadcast-terminal concept, with [[styles/blueprint-grids]] for engineering identities (shared grid logic), and with [[styles/ascii-art]] for developer audiences. Pairs cleanly with a strict monospace or grotesk text face. Clashes with [[styles/halftone]] in the same viewport — two different dot logics read as a mistake — and with soft organic styles such as [[styles/impressionist-paintings]] or [[styles/felt-textures]] unless the contrast is the concept.

## Failure modes

- **Moiré:** grid pitch near the device pixel pitch or scaled by fractional zoom; snap pitch to whole device pixels and test at 125% and 150% zoom.
- **Mushy glyphs:** dot radius too large so dots merge; keep radius at 30–40% of pitch.
- **Fake text:** headlines baked into canvas with no DOM equivalent.
- **Everything is a board:** applying the grid to all imagery flattens hierarchy; reserve it for one signal element per view.
- **Endless marquee:** auto-scrolling content with no pause control.
