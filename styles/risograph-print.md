---
id: styles/risograph-print
type: style
title: Risograph print
summary: "Two- or three-color overprinted spot inks with grain, slight misregistration and transparent overlaps, giving a zine-like, independent and tactile character to imagery and layouts."
categories: [marketing, portfolio, event-platform, storytelling, ecommerce, motion-graphics]
avoid: [dashboard, desktop-app]
intensity: [2, 4]
keywords: [risograph, riso, zine, spot color, overprint, misregistration, screen print, indie print, two color print]
cost: low
role: texture
material: [print, craft]
a11y_risk: low
conflicts: []
related: [styles/halftone, styles/duotone-imagery, styles/grainy-gradients, styles/paper-textures, styles/noise-textures, techniques/image-treatment, techniques/svg-filters, disciplines/color]
---

# Risograph print

## Visual characteristics

A risograph is a stencil duplicator printing one spot ink per drum pass. Its look comes from four properties. **Limited spot inks** — commonly fluorescent pink, blue, yellow, teal, black — with fixed, slightly impure hues. **Transparent overprint:** inks multiply where they overlap, creating a third color (pink over blue gives a deep purple). **Grain and coverage variation:** solid areas are slightly mottled, with lighter specks and roller marks. **Misregistration:** layers shift 0.5–2 mm relative to each other, so edges show slivers of one ink beside another. Tones inside each ink are built from halftone or grain dither. Paper is visible — uncoated off-white.

## Emotional effect

Riso signals independent publishing, art schools, small studios and community events: hand-made, affordable, collaborative and a little imperfect. Fluorescent inks are joyful and loud without the slickness of digital gradients. Misregistration communicates "physical object, real process", which builds warmth and authenticity. Overused as a filter, it reads as a borrowed indie aesthetic with no print behind it.

## Suitable contexts

Event platforms for festivals, book fairs, talks and community gatherings; portfolios of illustrators and designers; marketing for publishers, record labels, breweries, coffee, bookshops and cultural venues; small ecommerce brands selling prints, zines or apparel (as brand imagery, not product photos); storytelling and editorial features; motion graphics with stepped, frame-by-frame layer jitter.

## Unsuitable contexts

Dashboards and desktop productivity apps, where overprinted color creates ambiguous mixed hues that cannot carry semantic meaning. Corporate finance and healthcare, where intentional imperfection undermines precision cues (usable at intensity 1 only as illustration). Ecommerce product photography where true color matters — riso remaps everything into spot inks. Any context needing many brand colors; riso's charm depends on two or three inks.

## Implementation

**1. Pre-rendered separations (lightest at runtime, most authentic).** Separate an image into two grayscale channels, print each as a spot color layer with grain, offset one layer, and export AVIF. Real riso scans give the best grain.

**2. CSS multiply layering with SVG grain.** Stack two duotone-mapped copies of the same image in spot inks with `mix-blend-mode: multiply`, offset one by a couple of pixels:

```css
.riso { position: relative; background: #f4efe6; isolation: isolate; }
.riso img { display: block; width: 100%; mix-blend-mode: multiply; }
.riso .ink-pink { filter: url(#to-pink); }
.riso .ink-blue { position: absolute; inset: 0; filter: url(#to-blue); transform: translate(2px, -1px); }
```

```html
<svg width="0" height="0" aria-hidden="true">
  <filter id="to-pink" color-interpolation-filters="sRGB">
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer>
      <feFuncR type="table" tableValues="1 1"/><feFuncG type="table" tableValues=".28 1"/><feFuncB type="table" tableValues=".69 1"/>
    </feComponentTransfer>
  </filter>
  <!-- #to-blue: same structure with tableValues mapping dark to #0078bf -->
</svg>
```

Each filter maps dark to the ink color and light to white, so multiplying the two layers over paper mimics overprint. Add [[styles/noise-textures]] grain on top at 6–10% opacity. See [[techniques/svg-filters]].

**3. Shader.** One pass computing two ink densities from luminance (or from separate channels), applying per-ink grain and offset, and multiplying onto paper color. Useful for video or for animated layer jitter in motion graphics (offsets change every 2–3 frames, stepped not smooth).

## Accessibility

Fluorescent inks are high in saturation but often low in luminance contrast: riso pink (#ff48b0) on off-white is about 2.7:1 — fine for large decorative shapes, failing for text. Set text in riso black or a dark overprint, and test any ink-on-paper text pair against 4.5:1. Misregistration offsets must never apply to body text; a 2 px offset on small type produces double-vision blur. Stepped layer jitter in animation should stop under `prefers-reduced-motion` and stay slower than 3 changes per second across large areas.

## Performance

Pre-rendered images cost nothing extra. Two stacked filtered images double image decode memory and add two filter rasterizations on first paint (5–15 ms each on mobile); acceptable for a few hero images, not for a 40-image grid — pre-render those. `mix-blend-mode` forces a separate compositing layer; many blended layers on one page add GPU memory. Shader approaches cost one pass, under 1 ms per frame.

## Combinations

Natural with [[styles/halftone]] (riso tones are usually halftoned), [[styles/paper-textures]] and [[styles/grainy-gradients]]. Closely related to [[styles/duotone-imagery]] — riso is duotone plus print artifacts; choose riso when the brand wants physicality, duotone when it wants clean digital control. Pairs with chunky grotesk or condensed display type. Clashes with [[styles/liquid-chrome]] and [[styles/iridescent-3d]] (glossy digital versus flat ink) and with [[styles/blurred-photography]] when blurred areas lose the grain that sells the print.

## Failure modes

- **Too many inks:** five-color "riso" loses the limited-palette tension that defines it.
- **No overprint:** opaque layers instead of multiply, so overlaps show no third color.
- **Offset text:** misregistration applied to readable type.
- **Uniform digital grain:** identical noise on every ink layer; vary seed and density per ink.
- **Off-palette inks:** arbitrary hex colors instead of actual riso ink hues, losing the recognizable look.
