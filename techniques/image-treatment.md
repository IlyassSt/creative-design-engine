---
id: techniques/image-treatment
type: technique
title: Image Treatment
summary: "Making photography and imagery belong to one visual system: art-directed crops, colour grading, duotone and monochrome, grain, masking and blend modes in CSS, plus responsive formats, text-over-image contrast and alt text."
categories: [marketing, portfolio, ecommerce, corporate, storytelling, event-platform, saas]
intensity: [1, 5]
keywords: [image treatment, photo treatment, color grading, duotone, image overlay, art direction crop, blend mode, responsive images]
cost: low
role: rendering
material: []
a11y_risk: low
conflicts: []
related: [techniques/svg-filters, techniques/canvas-2d, styles/duotone-imagery, styles/halftone, styles/blurred-photography, styles/monochrome-landscapes, disciplines/color, methodologies/art-direction]
---

# Image Treatment

Images from different photographers, stock libraries and product shoots arrive with different colour temperatures, contrast, crops and grain. Placed side by side, they look like a collage of other people's work. Image treatment is the set of consistent rules — crop, grade, tone, texture, framing — that makes every image look like it was made for this brand. It is art direction applied to pixels ([[methodologies/art-direction]]).

## When to use

Use a deliberate treatment whenever a product shows more than a handful of images from mixed sources: editorial sites, portfolios, e-commerce category pages, corporate sites with stock photography, event sites with speaker headshots. A consistent treatment is often the cheapest way to raise perceived quality, because inconsistency is what reads as "template".

Choose the strength by intensity:

- **0–1** — normalise only: consistent crop ratios, exposure and white balance; no visible effect.
- **2–3** — a recognisable grade (warm shadows, lifted blacks, restrained saturation), consistent grain, signature crops.
- **4–5** — overt transformations: [[styles/duotone-imagery]], [[styles/halftone]], [[styles/blurred-photography]], high-contrast monochrome ([[styles/monochrome-landscapes]]).

Do not apply heavy treatments to images whose fidelity matters: product colours a buyer will compare with the delivered item, medical imagery, news photography, and user-uploaded content where alteration misrepresents the person.

## Implementation

**1. Bake when you can.** The best runtime treatment is none: grade images at build time (Lightroom presets, `sharp`, ImageMagick) so the browser ships finished pixels. Use runtime CSS treatment when images come from a CMS or users and must stay untouched at the source, or when treatment changes on interaction.

**2. Art-directed crops.** Define a small set of ratios (e.g. 4:5 portrait, 3:2 landscape, 1:1, 21:9 hero) and stick to them. Use `object-fit: cover` with `object-position` stored per image as a focal point, and `<picture>` for genuinely different crops per breakpoint:

```html
<picture>
  <source media="(max-width: 640px)" srcset="hero-4x5.avif 800w, hero-4x5@2x.avif 1600w" type="image/avif">
  <source srcset="hero-21x9.avif 1600w, hero-21x9@2x.avif 3200w" type="image/avif">
  <img src="hero-21x9.jpg" alt="Climber on a granite arête at dawn, valley in cloud below"
       width="1600" height="686" fetchpriority="high" decoding="async"
       style="object-fit: cover; object-position: 62% 40%">
</picture>
```

Width and height attributes reserve space and prevent layout shift; `fetchpriority="high"` only on the LCP image; `loading="lazy"` on everything below the fold.

**3. CSS grading.** A consistent grade from CSS filters, GPU-accelerated in all browsers:

```css
.graded { filter: saturate(0.85) contrast(1.05) brightness(1.02) sepia(0.08); }

/* Duotone via blend modes: monochrome image tinted by two colours */
.duo { position: relative; background: #f3a26b; isolation: isolate; }
.duo img { filter: grayscale(1) contrast(1.15); mix-blend-mode: multiply; display: block; }
.duo::after { content: ""; position: absolute; inset: 0; background: #1b1f4a;
              mix-blend-mode: lighten; pointer-events: none; }
```

The `multiply` layer maps highlights to the light colour; the `lighten` layer replaces the darkest tones with the shadow colour. For exact colour mapping use the SVG `feComponentTransfer` duotone in [[techniques/svg-filters]].

**4. Text over images.** Use a scrim rather than hoping the photo is dark enough:

```css
.hero { position: relative; }
.hero::before { content: ""; position: absolute; inset: 0;
  background: linear-gradient(to top, rgb(10 12 20 / .75) 0%, rgb(10 12 20 / .35) 40%, transparent 70%); }
.hero h1 { position: relative; color: #fff; }
```

A bottom gradient preserves the image's top half while guaranteeing contrast where text sits. Test against the *lightest* image the CMS could supply.

**5. Grain and texture.** A shared grain overlay (see [[techniques/svg-filters]] or a tiled 256 px PNG at 4–8% opacity with `mix-blend-mode: overlay`) unifies sources and hides compression artefacts. Keep grain the same scale across images.

**6. Masks and shapes.** `clip-path` and `mask-image` create signature frames (arched tops, angled cuts). Use one shape language across the site; mixing arches, blobs and diagonals dilutes it.

**7. Programmatic treatment.** For per-pixel effects (dithering, palette mapping, ASCII), process in a canvas ([[techniques/canvas-2d]]) or at build time — never per frame for static images.

## Accessibility

- Every meaningful image needs alt text that describes what matters in context; decorative images get `alt=""`. The treatment does not change the alt text unless it changes meaning.
- Text over images must meet 4.5:1 (or 3:1 for large text) at every pixel behind the text; measure against the lightest area, with the scrim applied.
- Heavy duotone, low-contrast grades and blur can make faces and product details unrecognisable; check that the image still communicates its content.
- Forced-colors mode removes background images and may ignore blends; ensure text remains legible without the image.
- Do not convey information only through colour in a graded image (e.g. "the red one") when grading shifts hues.

## Performance

- Images are usually the largest bytes on a page. Serve AVIF (with WebP/JPEG fallback), sized with `srcset`/`sizes`; a 1600 px AVIF hero is typically 80–200 KB.
- CSS `filter` and `mix-blend-mode` are cheap on static images but force a separate compositing layer; hundreds of filtered thumbnails in a scrolling grid can cost memory on mobile. Bake treatments for large grids.
- `mix-blend-mode` on elements over video or animated content recomposites every frame.
- Avoid animating `filter: blur()` on large images; animate opacity between a sharp and a pre-blurred version instead.
- Lazy-load offscreen images and use `decoding="async"`; prioritise only the LCP image.
- Runtime cost: zero JavaScript for everything in this module.

## Failure modes

- **The template look.** Untreated stock next to untreated product shots. Fix: a written grade (temperature, contrast, saturation, grain) applied to all images.
- **Treatment as disguise.** Heavy duotone over weak photography still reads as weak. Fix: better sourcing or art-directed shoots first.
- **Inconsistent crops.** Five different aspect ratios in one grid. Fix: a ratio system.
- **Unreadable hero copy.** Text on a busy sky without a scrim. Fix: gradient scrim, or move text off the image.
- **Misrepresenting products.** Graded product shots that do not match the delivered colour cause returns. Fix: keep product detail views ungraded.
- **Layout shift.** Images without width/height. Fix: intrinsic dimensions or `aspect-ratio`.
