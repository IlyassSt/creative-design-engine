---
id: styles/blurred-photography
type: style
title: Blurred photography
summary: "Photographs with heavy defocus, motion blur or frosted diffusion used as ambient color fields behind content; broadly usable at low intensity because it adds atmosphere without adding detail."
categories: [marketing, corporate, portfolio, ecommerce, saas, mobile-app, desktop-app, ai-assistant, event-platform, storytelling, motion-graphics, immersive-3d]
avoid: [dashboard]
intensity: [1, 4]
keywords: [blur, blurred background, bokeh, defocus, out of focus, motion blur, frosted, depth of field, soft focus]
cost: low
role: image
material: [photographic, atmospheric]
a11y_risk: low
conflicts: []
related: [styles/cloudy-skies, styles/grainy-gradients, styles/noise-textures, styles/lens-distortion, techniques/image-treatment, techniques/svg-filters, disciplines/color, disciplines/accessibility]
---

# Blurred photography

## Visual characteristics

A photograph is blurred until its subject is no longer the point and its color and light become the content. Three families exist: **defocus** (circular bokeh, highlights bloom into discs, depth-of-field falloff), **motion blur** (directional streaks that imply speed or time), and **diffusion** (frosted, Gaussian softening that keeps a recognizable silhouette). The working range for background use is a Gaussian radius of 24–80 px at 1x on a 1600 px image; below ~12 px the image just looks out of focus by mistake. Partial blur — sharp subject, blurred surround — is a different use: it directs attention like a lens.

## Emotional effect

Blur removes detail, which lowers cognitive load and makes a surface feel quiet, ambient and dreamlike. Defocused light feels warm and intimate (evening, candlelight, city lights). Motion blur adds energy and implies movement or time passing. Because the photo is still recognizably "real", the background keeps an authentic, human warmth that flat gradients lack, while staying neutral enough not to compete with the interface.

## Suitable contexts

Almost everywhere at intensity 1–2: marketing heroes, corporate about pages, portfolio case-study headers, ecommerce category banners derived from product shots, SaaS login and onboarding screens, mobile lock-style surfaces and media players (album art blurred as backdrop), desktop app sidebars using system materials, AI assistant welcome screens, event pages using venue photos. At intensity 3–4, motion blur and bokeh become expressive storytelling devices and transition material in motion graphics.

## Unsuitable contexts

Dashboards and data-dense views, where any varying background lowers chart and table legibility. Ecommerce product detail images — blur there hides what the buyer needs. Any case where the photo itself is the evidence (journalism, real estate, before/after results). Avoid blurring people's faces as decoration when the page context could imply anonymization.

## Implementation

**1. Pre-blurred asset (lightest and cheapest at runtime).** Blur in the export pipeline and ship a tiny image; heavy blur removes high frequencies, so a 64–200 px wide image upscaled by the browser is visually identical. A 120 px AVIF is often under 2 KB:

```css
.ambient {
  background: url(hero-120w.avif) center / cover, #3b2f2a; /* fallback = average color */
  /* optional: hide upscale artifacts */
  filter: saturate(1.15);
}
```

**2. CSS `filter: blur()` or `backdrop-filter`.** `filter: blur(40px)` on an `<img>` is convenient for dynamic sources (user album art). Set `transform: scale(1.1)` on the image inside an `overflow: hidden` wrapper to hide the transparent fringe blur creates at edges. `backdrop-filter: blur(24px)` creates frosted panels over existing content. See [[techniques/image-treatment]].

**3. Shader depth-of-field or motion blur.** For video or 3D scenes, use a separable Gaussian or a bokeh disc kernel with a depth buffer, or accumulate frames for motion blur. Reserve for [[techniques/three-d-scenes]] and motion production; see [[motion/deterministic-rendering]] for accumulated motion blur in rendered video.

## Accessibility

Blurred backgrounds still have luminance variation — a bright bokeh disc can sit behind a word. Test text against the brightest region under each text block and add a 30–60% tint scrim if needed; target 4.5:1 for body and 3:1 for large text. Frosted panels (`backdrop-filter`) change contrast as content scrolls beneath them; give panels a minimum background opacity (e.g. `rgb(255 255 255 / .72)`) so contrast holds when the content behind is dark. Animated focus pulls or blur-to-sharp reveals should become simple fades under `prefers-reduced-motion`. Users with low vision sometimes report blurred surfaces as "my eyes are failing" discomfort; keep blur off anything they need to read.

## Performance

Pre-blurred micro-images cost almost nothing and avoid runtime filters — prefer them. `filter: blur(40px)` on a static image costs one raster pass (5–20 ms on mobile) and is then cached; animating the blur radius forces re-rasterization every frame and drops frames on mobile. `backdrop-filter` re-samples the content beneath on every scroll frame; a full-width frosted header costs 1–4 ms per frame on mid-range phones and more when stacked. Limit to one or two backdrop-filtered layers per view and avoid large radii on low-end targets.

## Combinations

Pairs with almost anything at low intensity. [[styles/grainy-gradients]] and [[styles/noise-textures]] (2–4% grain) prevent banding in heavily blurred areas and add tactility. [[styles/cloudy-skies]] and blurred photography share a calm register. [[styles/lens-distortion]] uses blur at the frame edges as part of its optics. Clashes with [[styles/pixel-mosaics]] and [[styles/dot-matrix]] when combined on the same surface (soft versus quantized), and with [[styles/liquid-chrome]] when the chrome reflects sharp detail that the blurred background lacks.

## Failure modes

- **Muddy brown:** blurring a busy multi-colored photo averages it to grey-brown; pick sources with two or three strong color regions.
- **Edge halo:** transparent fringe from CSS blur at container edges; scale up and clip.
- **Animated blur radius:** jank from per-frame re-rasterization.
- **Frosted everything:** stacked backdrop filters across header, sidebar and modals cost frames and flatten hierarchy.
- **Accidental-blur look:** radius too small, so it reads as a bad photo instead of a deliberate field.
