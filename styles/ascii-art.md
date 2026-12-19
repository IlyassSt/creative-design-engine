---
id: styles/ascii-art
type: style
title: ASCII art
summary: "Images, motion and ornament built from monospaced text characters mapped by brightness, signaling developer culture, terminals and hacker craft; strongest as a single hero or accent."
categories: [marketing, portfolio, saas, event-platform, motion-graphics, storytelling, desktop-app]
avoid: [corporate, ecommerce]
intensity: [2, 5]
keywords: [ascii, ascii art, text art, terminal, monospace, character art, hacker, code art, cli aesthetic]
cost: low
role: image
material: [digital-retro, technical]
a11y_risk: medium
conflicts: []
related: [styles/dot-matrix, styles/pixel-mosaics, styles/scanline-crt, styles/dithered-imagery, techniques/canvas-2d, disciplines/typography, disciplines/accessibility]
---

# ASCII art

## Visual characteristics

ASCII art renders an image as a grid of monospaced glyphs, each chosen for its ink density: a ramp such as ` .:-=+*#%@` maps light to dark. Advanced versions also match glyph **shape** to local edges (`/ \ | _`) for crisper contours. The grid is defined by the font's cell — typically 0.6:1 width to height — so source images must be resampled with that aspect or they appear stretched. Character size of 8–14 px makes the image legible as a picture; 20 px+ makes individual glyphs readable and the image more abstract. Usually single color on dark or light ground; colored ASCII samples per-cell color from the source.

## Emotional effect

Text-as-image signals programmer culture, terminals and early internet BBS art, so it reads as technical, honest and insider. It implies "made by engineers who care about craft" and creates instant affinity with developer audiences. Animated ASCII (rotating objects, flowing fields) feels alive and generative. To non-technical audiences it can feel cold or cryptic, and overused it becomes a hacker cliché.

## Suitable contexts

Developer-tool and CLI product marketing, SaaS landing pages for infrastructure, databases and AI tooling (hero art, 404 pages, empty states), portfolios of creative coders, hackathon and dev-conference event sites, motion graphics with terminal-styled sequences, and terminal-native desktop apps where ASCII is the medium itself. In product UI it fits loading and empty states at intensity 2.

## Unsuitable contexts

Corporate sites for general audiences, where it signals obscurity. Ecommerce, where product imagery must be faithful. Content for screen-reader-heavy audiences if the art is rendered as real text without hiding it — a screen reader will read hundreds of punctuation marks. Children's and consumer lifestyle brands where the code connotation has no link to the product.

## Implementation

**1. Pre-generated text block in the DOM (lightest).** Convert an image offline and embed it in a `<pre>`. Hide it from assistive technology and provide a label:

```html
<figure role="img" aria-label="Terminal-style portrait of the founder">
  <pre aria-hidden="true" class="ascii">  .:-=+*#%@@%#*+=-:.  </pre>
</figure>
<style>
.ascii { font: 10px/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
         letter-spacing: 0; white-space: pre; color: #9fe870; background: #0c0f0a; }
</style>
```

Set `line-height: 1` and a fixed font stack; glyph widths vary across fonts and break alignment.

**2. Canvas 2D live conversion.** Draw the source (video, 3D render) into a small canvas sized `cols × rows`, read luminance per cell, index into the ramp, and `fillText` per character — or, faster, pre-render the ramp into a glyph atlas and `drawImage` each cell. 160×60 cells at 30 fps is comfortable. See [[techniques/canvas-2d]].

**3. Shader with glyph atlas.** Divide the screen into cells, compute cell luminance, and sample a glyph texture strip by index. This handles full-screen animated ASCII on 3D scenes at 60 fps; three.js includes an ASCII effect for prototypes but it builds DOM text and becomes slow above ~150 columns.

## Accessibility

Real-text ASCII is the biggest risk: screen readers announce every character. Always wrap decorative art in `aria-hidden="true"` and provide a concise `aria-label` or `alt` equivalent if it conveys meaning. Do not use ASCII for actual interface text or diagrams that users must understand without the image. Dim ramp characters (`.` and `:`) have little ink and reduce perceived contrast; ensure the overall image reads against the ground and that any real text nearby passes 4.5:1. Animated ASCII must pause under `prefers-reduced-motion` and avoid full-field character flicker faster than 3 changes per second — random glyph churn across a large area behaves like a flashing pattern.

## Performance

Static `<pre>` art is a few KB of text and costs one text layout. Large `<pre>` blocks updated per frame (rewriting `textContent` 30 times per second) trigger text layout each frame — 3–10 ms for 10,000 characters; use canvas instead. Canvas with a glyph atlas costs 1–3 ms per frame at 160×60. Shader-based ASCII costs under 1 ms but requires a WebGL context. Ensure the monospace font is a system font or preloaded; a late-loading webfont reflows the entire art.

## Combinations

Pairs with [[styles/scanline-crt]] for a full terminal concept, [[styles/dot-matrix]] for signage, and [[styles/dithered-imagery]] as a parallel graphic language. Works with a single accent color and monospace UI typography. Pick ASCII or [[styles/pixel-mosaics]] as the primary artifact; both together dilute each other. Clashes with [[styles/impressionist-paintings]], [[styles/cloudy-skies]] and [[styles/iridescent-3d]] — soft or glossy imagery undermines the austere text medium unless that contrast is deliberately the concept.

## Failure modes

- **Stretched image:** ignoring the 0.6:1 cell aspect when sampling.
- **Font fallback misalignment:** a proportional fallback font breaks every column.
- **Screen-reader noise:** decorative art exposed to assistive technology.
- **Mush ramp:** too many ramp characters at similar density; 8–12 well-separated glyphs beat 70.
- **DOM thrash:** animating `textContent` on huge blocks instead of using canvas.
