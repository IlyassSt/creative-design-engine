---
id: styles/paper-textures
type: style
title: Paper Textures
summary: "Surfaces that carry the fibers, tooth, warmth and small imperfections of real paper, moving a screen toward print, editorial and handmade publishing without changing the layout."
categories: [storytelling, portfolio, marketing, ecommerce, event-platform, corporate]
avoid: [dashboard, desktop-app]
intensity: [1, 3]
keywords: [paper, paper texture, kraft, newsprint, recycled paper, stationery, print feel, deckled]
cost: low
role: surface
material: [print, craft]
a11y_risk: low
conflicts: []
related: [styles/noise-textures, styles/halftone, styles/risograph-print, styles/felt-textures, disciplines/typography, techniques/image-treatment]
---

# Paper Textures

Paper texture puts a sheet behind the content. Instead of a uniform #fff, the ground has fiber, tooth, slight tonal variation and sometimes folds, torn edges or the speckles of recycled stock. It is the material counterpart of editorial typography: the screen behaves a little more like a page.

## Visual characteristics

- **Warm, off-white or tinted ground.** Cream (around L 95–97 in OKLCH, low chroma toward yellow), kraft brown, newsprint gray or colored stock. Pure white defeats the effect.
- **Low-frequency mottling** (large soft tonal variation of 1–3% across hundreds of pixels) plus high-frequency fiber (1–2px). Both are needed; noise alone looks digital.
- **Inclusions.** Recycled and handmade stocks have specks and visible fibers at very low density.
- **Edge treatments**: deckled or torn edges, subtle fold lines, a soft shadow lifting a sheet off the canvas.
- **Ink behavior.** Text and images may appear printed into the paper using `multiply`, so paper texture shows through dark areas faintly.

## Emotional effect

Paper evokes reading, craft, slowness and trust in the written word. It suggests editorial care — a magazine, a letter, a book — and makes long-form content feel intended to be read rather than skimmed. Kraft and recycled stocks add sustainability and handmade connotations; fine cream stocks suggest stationery, invitations and luxury. The risk is skeuomorphic kitsch: heavy textures, coffee stains and torn edges read as theme-park nostalgia rather than material honesty.

## Suitable contexts

- **Editorial storytelling, long-form articles and digital magazines.**
- **Portfolios** of writers, illustrators, printmakers and studios with print heritage.
- **Ecommerce for stationery, books, coffee, crafts and sustainable goods.**
- **Event platforms** for weddings, cultural festivals, literary events — matching printed invitations.
- **Corporate annual reports, foundations and publishers**, at intensity 1: a barely visible stock behind a strong editorial grid.
- **Marketing** where a brand's packaging is printed on a distinctive stock.

## Unsuitable contexts

- **Dashboards and dense desktop applications**: texture behind tables and controls adds noise and contradicts the fast, utilitarian feel.
- **Technology brands built on precision or futurism**, unless used ironically and deliberately.
- **Dark mode**: paper is a light-surface metaphor; a dark "paper" usually looks like cardboard or dirt. Provide a separate dark surface without texture.
- **Heavy skeuomorphism in apps**: torn-edge modals and stained cards make interfaces look dated.

## Implementation

**1. SVG lighting filter (lightest, procedural).** Turbulence as a height map lit by `feDiffuseLighting` gives the embossed tooth of paper.

```css
.paper {
  background-color: oklch(96.5% .012 85);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.04 .6' numOctaves='4' stitchTiles='stitch'/%3E%3CfeDiffuseLighting lighting-color='%23fff' surfaceScale='1.2'%3E%3CfeDistantLight azimuth='45' elevation='60'/%3E%3C/feDiffuseLighting%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E");
  background-blend-mode: multiply;
}
@media (prefers-color-scheme: dark) { .paper { background-image: none; } }
@media (forced-colors: active) { .paper { background-image: none; } }
```

Anisotropic `baseFrequency` (.04 horizontal, .6 vertical) gives fibers a grain direction. Tune `surfaceScale` 0.8–2.

**2. Scanned stock (most authentic).** Scan real paper at 600 dpi, crop a tileable 1024px region, remove large-scale lighting gradients, and export as WebP (60–150 KB). For full-bleed pages, use one large non-tiled scan for the hero and a tile elsewhere to avoid repeat seams.

**3. Shader.** In a WebGL scene, generate fiber noise plus low-frequency mottling and light it with a normal derived from the height; useful when paper must fold or animate (page turns, 3D booklets). See [[techniques/three-d-scenes]].

## Accessibility

Paper's warm ground lowers contrast slightly compared to white: #222 on cream at L 96% is still around 14:1, but light-gray body copy that passed on white may fail. Measure against the darkest mottling under text. Keep the texture amplitude low (under 4% luminance variation) behind body copy; reserve visible fibers and edges for margins and covers. Under `forced-colors`, remove the texture. Page-turn or fold animations need a `prefers-reduced-motion` fallback (instant cut or fade). Never use paper effects to simulate disabled states — a faded "printed" look is easy to confuse with unavailable content.

## Performance

A static data-URI SVG tile is rasterized once per document: about 2–8 ms for a 300px lighting filter, then free. The danger is applying the filter directly to large elements (`filter: url(#paper)`), which re-runs lighting on every repaint at 20+ ms per frame on mobile. Scanned tiles cost 60–150 KB each; a large hero scan can reach 300 KB, so restrict it to the first viewport and lazy-load the rest. `background-attachment: fixed` on paper textures causes scroll repaint and should be avoided.

## Combinations

- **[[styles/halftone]]** and **[[styles/risograph-print]]**: paper is the substrate for print styles; together they form a complete print system.
- **[[styles/duotone-imagery]]** printed with `multiply` onto the stock.
- **[[styles/felt-textures]]**: craft-table collage, used with care.
- **[[styles/noise-textures]]**: redundant on top of paper; paper already includes grain.
- **Clashes with [[styles/liquid-chrome]], [[styles/iridescent-3d]] and [[styles/thermal-gradients]]**: emitted or reflective light contradicts a matte, reflected-light substrate.
- Typography: book serifs, editorial grotesques and generous measure (60–75 characters); see [[disciplines/typography]].

## Failure modes

- **Theme-park paper**: coffee rings, burnt edges and pins on a corporate site.
- **Visible tiling** of a small texture across a large viewport; use 300px+ procedural tiles or larger scans.
- **Paper in dark mode** that becomes muddy brown.
- **Pure white images on cream paper**, which look like stickers; multiply images or give them the same ground.
- **Contrast regressions** from gray text tuned for white.
- **Texture under inputs**, making fields look disabled or dirty.
