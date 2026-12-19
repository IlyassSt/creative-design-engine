---
id: techniques/canvas-2d
type: technique
title: Canvas 2D
summary: "The Canvas 2D API for generative graphics, particles, data-heavy drawing and pixel effects: DPR-correct setup, a time-based render loop, offscreen and worker rendering, pixel manipulation, and accessible fallbacks."
categories: [marketing, portfolio, storytelling, dashboard, motion-graphics, event-platform]
intensity: [1, 5]
keywords: [canvas, 2d canvas, generative art, particles, pixel manipulation, offscreencanvas, creative coding, dithering]
cost: low
role: rendering
material: []
a11y_risk: low
conflicts: []
related: [techniques/shader-backgrounds, techniques/image-treatment, motion/deterministic-rendering, disciplines/data-visualization, styles/dithered-imagery, styles/ascii-art, styles/dot-matrix]
---

# Canvas 2D

Canvas 2D is an immediate-mode drawing surface: you issue drawing commands, it produces pixels, and it forgets the shapes. That makes it the right tool when you have many simple marks (thousands of particles, points, glyphs, strokes) or need per-pixel control, and the wrong tool when you need individually interactive, accessible, crisp-at-any-zoom elements — those belong in DOM or SVG.

## When to use

Use Canvas 2D for:

- **Generative and procedural art** — flow fields, line drawings, stippling, [[styles/dot-matrix]] and [[styles/ascii-art]] renderings, where the image is the output of an algorithm.
- **Many marks** — beyond roughly 1,000–2,000 animated SVG/DOM nodes, canvas is faster; it handles 5,000–20,000 simple shapes per frame on a laptop.
- **Pixel effects** — dithering ([[styles/dithered-imagery]]), threshold, pixelation, palette mapping, reading image colours.
- **Dense charts** — scatter plots with 100k points, real-time telemetry, heatmaps ([[disciplines/data-visualization]]), with a DOM layer for axes and labels.
- **Offline frames** for video, because `draw(t)` is easy to make deterministic ([[motion/deterministic-rendering]]).

Move to WebGL/shaders ([[techniques/shader-backgrounds]]) when every pixel is computed each frame at full screen or you need more than ~20k moving marks. Stay in SVG when you need fewer than a few hundred shapes with hover, focus, and crisp scaling. Do not use canvas to draw UI text, buttons or forms.

## Implementation

**DPR-correct, time-based setup.** Two bugs appear in most canvas code: blurry output on high-DPI screens and speed that depends on frame rate. This template fixes both:

```html
<canvas id="c" role="img" aria-label="Flow field of 3,000 lines drifting left to right"></canvas>
<script type="module">
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d', { alpha: false });
let W = 0, H = 0;
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  W = r.width; H = r.height;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);           // draw in CSS pixels
}
new ResizeObserver(resize).observe(canvas);

function mulberry32(a){ return () => { a |= 0; a = a + 0x6D2B79F5 | 0;
  let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry32(42);
const pts = Array.from({ length: 3000 }, () => ({ x: rnd(), y: rnd(), s: 0.5 + rnd() }));

function draw(t) {                                    // pure function of time in seconds
  ctx.fillStyle = '#0e0e10'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(240, 232, 214, 0.55)'; ctx.lineWidth = 1;
  ctx.beginPath();                                    // one path, one stroke call
  for (const p of pts) {
    const x = ((p.x + t * 0.02 * p.s) % 1) * W, y = p.y * H;
    const a = Math.sin(y * 0.01 + t * 0.6) * 0.8;     // field angle
    ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 8 * p.s, y + Math.sin(a) * 8 * p.s);
  }
  ctx.stroke();
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(now) { draw(now / 1000); if (!reduce) requestAnimationFrame(frame); }
requestAnimationFrame(frame);
</script>
```

Batching all segments into one path and one `stroke()` is the biggest single speed win: state changes and draw calls cost more than geometry.

**Pixel manipulation.** Read with `getImageData`, edit the `Uint8ClampedArray`, write with `putImageData`. Ordered (Bayer) dithering to two colours:

```js
const B4 = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
function dither(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    const v = lum > (B4[(y & 3) * 4 + (x & 3)] + 0.5) * 16 ? 255 : 0;
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
}
```

Create contexts you read from frequently with `getContext('2d', { willReadFrequently: true })` so the browser keeps them on the CPU. Cross-origin images taint the canvas and make `getImageData` throw; serve images with CORS headers and set `img.crossOrigin = 'anonymous'`.

**Off the main thread.** `canvas.transferControlToOffscreen()` hands the canvas to a Web Worker; the worker runs its own `requestAnimationFrame` loop, so heavy simulation never blocks scrolling or input. Supported in all evergreen browsers.

**Caching.** Pre-render repeated sprites (a glow, a glyph, a dot) to a small `OffscreenCanvas` once and `drawImage` it thousands of times — far cheaper than recomputing gradients or shadows per mark. Avoid `shadowBlur` in loops; it is a per-draw blur.

## Accessibility

- A canvas is a single image to assistive tech. Give it `role="img"` and an `aria-label` that states what it shows, or `aria-hidden="true"` if purely decorative.
- For charts, the data must also exist as text: a visually hidden table, a summary, or a DOM layer of labels and focusable data points.
- Interactive canvas content (hit-tested regions) needs keyboard equivalents — real buttons or a focusable proxy list in the DOM.
- Reduced motion: draw a single representative frame and stop the loop, as in the template.
- Check contrast of meaningful marks (≥ 3:1 for graphical objects, WCAG 1.4.11). Thin 1 px lines at 55% alpha can drop below it.
- Canvas text is not resizable with browser text zoom; keep essential text in HTML.

## Performance

- Cost drivers: canvas pixel area (fill-rate), number of state changes, number of draw calls, and `getImageData` read-backs (which force GPU→CPU synchronisation).
- Cap DPR at 2. A full-screen canvas at DPR 3 on a phone is 9× the pixels of DPR 1 and rarely looks different for generative textures.
- Clear only what changed for mostly static scenes; redraw everything for full-scene motion (dirty-rect logic often costs more than it saves).
- Integer coordinates avoid anti-aliasing work for pixel-aligned sprites; use `Math.round`.
- Pause when off-screen (`IntersectionObserver`) and when the tab is hidden.
- Budget: under 8 ms of scripting + raster per frame on a mid-range phone. Profile in the Performance panel; if raster dominates, reduce area or move to WebGL.
- Bundle cost: zero; the API is native.

## Failure modes

- **Blurry canvas.** Backing store not scaled by DPR. Fix: the `resize()` above.
- **Speed tied to refresh rate.** Moving by a constant per frame runs twice as fast on 120 Hz displays. Fix: derive motion from time.
- **Stretched drawing.** Setting CSS size without updating `canvas.width/height`, or vice versa.
- **Accumulating transforms.** Calling `ctx.scale(dpr, dpr)` on every resize compounds. Fix: `setTransform`.
- **Tainted canvas.** `getImageData` throws on cross-origin images. Fix: CORS.
- **Invisible information.** Key data drawn only in pixels, with no text alternative.
- **Generative noise without intent.** Thousands of particles that do not express the brand or the content are a performance cost with no message; define what the system represents before tuning parameters.
