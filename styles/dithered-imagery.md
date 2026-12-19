---
id: styles/dithered-imagery
type: style
title: Dithered Imagery
summary: "Images reduced to a tiny palette, often 1-bit, with tone simulated by ordered or error-diffusion pixel patterns, evoking early computers, e-ink and low-bandwidth web graphics."
categories: [portfolio, marketing, storytelling, event-platform, motion-graphics, ecommerce]
avoid: [dashboard, corporate, ai-assistant]
intensity: [2, 4]
keywords: [dither, dithering, 1-bit, bayer, atkinson, floyd-steinberg, retro computer, low-fi, e-ink, pixel]
cost: low
role: image
material: [digital-retro, print]
a11y_risk: medium
conflicts: []
related: [styles/halftone, styles/pixel-mosaics, styles/ascii-art, styles/scanline-crt, techniques/image-treatment, techniques/canvas-2d]
---

# Dithered Imagery

Dithering is the technique of simulating more tones than a display has by arranging the few available colors in patterns. A gray becomes a checkerboard of black and white pixels; a gradient becomes a texture. Used as a style, it is a statement about constraint — the image is honest about being made of pixels.

## Visual characteristics

- **Tiny palette.** 1-bit (two colors) is the classic; 4–16 colors for richer versions. The two colors need not be black and white — ink on cream, brand color on near-black.
- **Visible pixel structure.** Pixels are deliberately large, usually 2–4 CSS px per dither pixel, rendered with nearest-neighbor scaling so edges stay hard.
- **Pattern family identifies the era.** Ordered (Bayer) dithering produces a regular crosshatch grid, associated with early PC graphics; error diffusion (Floyd–Steinberg, Atkinson) produces organic worm-like textures, associated with the early Macintosh and newspaper photos online. Atkinson loses some shadow detail and gives higher contrast.
- **Crushed highlights and shadows**, with most texture in the midtones.

## Emotional effect

Dithering reads as nostalgic, nerdy, honest and lo-fi. It recalls early personal computers, Game Boy screens, fax machines and e-readers. For technical audiences it signals craft and an understanding of computing history; for design audiences it signals an anti-polish stance. Because it removes realism, it gives a whole image set a single strong identity and hides inconsistencies between source photos. It can also feel austere or cold when used on emotional imagery such as people.

## Suitable contexts

- **Portfolios and personal sites** of developers and designers.
- **Marketing for developer tools, hardware, e-ink devices and indie software.**
- **Storytelling** about computing history, low-tech or sustainability, where small file size is part of the message (low-tech magazines use dithering to cut image weight).
- **Event identities** for hacker, demoscene or electronic music events.
- **Motion graphics** with dithered transitions and fades.
- **Ecommerce for streetwear or merch** in campaign imagery, not product detail.

## Unsuitable contexts

- **Dashboards**: dither patterns look like data texture and interfere with chart fills.
- **Corporate and institutional sites**, and **AI assistants**, where the lo-fi signal conflicts with trust or calm.
- **Product photography** that must show real color and detail.
- **Medical, real estate or any context where image fidelity is the content.**
- **Tiny images**: below about 120 pixels across, the dithered subject is illegible.

## Implementation

**1. Canvas ordered dither (lightest true dither).** A 4×4 Bayer matrix compared against luminance; process once and cache.

```js
function bayerDither(img, scale = 3, dark = [20,20,20], light = [240,235,220]) {
  const w = Math.floor(img.naturalWidth / scale), h = Math.floor(img.naturalHeight / scale);
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  const M = [0,8,2,10, 12,4,14,6, 3,11,1,9, 15,7,13,5];
  for (let i = 0; i < w * h; i++) {
    const L = (0.2126*p[i*4] + 0.7152*p[i*4+1] + 0.0722*p[i*4+2]) / 255;
    const t = (M[(i % w % 4) + ((Math.floor(i / w) % 4) * 4)] + 0.5) / 16;
    const col = L > t ? light : dark;
    p[i*4] = col[0]; p[i*4+1] = col[1]; p[i*4+2] = col[2];
  }
  x.putImageData(d, 0, 0);
  c.style.cssText = `width:${w*scale}px;image-rendering:pixelated`;
  return c;
}
```

**2. Shader.** The same threshold test in a fragment shader with a Bayer texture works on video and live 3D scenes at no measurable cost; quantize after tone mapping. Error diffusion is sequential and does not map to a single-pass shader — use ordered dither or blue-noise thresholds instead. See [[techniques/shader-backgrounds]].

**3. Build-time assets.** Dither images in the pipeline and ship 1-bit or indexed PNGs (often 15–40 KB for a 800px image versus 120 KB as JPEG), with `image-rendering: pixelated` and dimensions set to an integer multiple of the source.

## Accessibility

Dithering destroys fine detail, so meaningful images still need descriptive alt text and should not be the only way to convey content. Large pixel patterns behind text are hostile to legibility; keep text on solid areas of the two-color palette, and check contrast between those two colors (they become the effective text and background). Animated dither (crawling patterns, dissolve transitions) must be disabled or replaced with instant cuts under `prefers-reduced-motion`. High-contrast 1-bit checkerboards at large scale can cause visual discomfort for some users; keep dither pixels under 4 CSS px for large areas.

## Performance

Processing a 1200×800 image on canvas with ordered dither takes about 10–30 ms on a laptop and 40–100 ms on mid-range phones; do it once, off the main thread with OffscreenCanvas if processing many images, or at build time. Error diffusion costs roughly twice as much. A shader version is effectively free. Pre-dithered indexed PNGs are often smaller than the original photo, which makes this one of the few styles that reduces page weight. Never let the browser resample a dithered image by a non-integer factor; it blurs the pattern into gray and costs nothing to avoid.

## Combinations

- **[[styles/pixel-mosaics]]** and **[[styles/ascii-art]]**: the same lo-fi family; dithered photos with ASCII headings form a coherent system.
- **[[styles/scanline-crt]]** for a monitor framing, used sparingly.
- **[[styles/blueprint-grids]]**: technical-paper pairing for developer brands.
- **Clashes with [[styles/halftone]]**: two different quantization grammars; pick one.
- **Clashes with [[styles/noise-textures]] and [[styles/grainy-gradients]]**: random grain over a structured pattern destroys it.
- **Clashes with [[styles/fluted-glass]] and [[styles/lens-distortion]]**: refraction resamples pixels and produces moiré.

## Failure modes

- **Bilinear blur.** Missing `image-rendering: pixelated` or non-integer scaling turns crisp patterns into gray haze.
- **Low-contrast source** producing uniform 50% checkerboard everywhere; boost contrast and adjust gamma before dithering.
- **Mixed pixel scales** between images on one page.
- **Re-compressed as JPEG**, which smears the pattern and inflates file size.
- **Faces at small size** becoming unrecognisable noise.
- **Dithering text or UI icons**, reducing legibility for no expressive gain.
