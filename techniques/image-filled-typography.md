---
id: techniques/image-filled-typography
type: technique
title: Image-filled typography and animated masks
summary: "Filling letterforms with photography, video or texture, and revealing content through animated masks (CSS mask, clip-path, SVG masks, scroll-linked mask position), with contrast, selection and reduced-motion handling."
categories: [marketing, portfolio, storytelling, ecommerce, event-platform, motion-graphics]
intensity: [2, 5]
keywords: [image-filled typography, image in text, video in text, text mask, knockout type, background-clip text, mask-image, animated mask, clip-path reveal, masked reveal]
cost: medium
role: type
material: [photographic]
a11y_risk: medium
conflicts: []
related: [disciplines/typography, techniques/image-treatment, techniques/svg-filters, techniques/scroll-driven-animations, motion/kinetic-typography, motion/scroll-choreography, styles/monochrome-landscapes, core/evaluation]
---

# Image-filled typography and animated masks

Letterforms become windows onto an image, a video or a texture, or a shape becomes the aperture through which content is revealed. Done well, the type and the image say one thing together. Examples: a place name filled with a photograph of that place, a product name filled with its material, a word revealed by the motion it describes. Done badly, it is a stock photo poured into a heavy font.

`creative audit` treats `background-clip: text` filled with an image or video as this technique. The same property filled with a decorative gradient counts as a generic default ([[core/evaluation]]).

## When to use

- **The image is the subject of the word.** Use it for a city name filled with that city, a material name filled with a macro shot of the material, or an event name filled with its venue. If you could swap the image for any other photo without loss, do not use the technique.
- **Display sizes only.** Use it at 64 px and above, with heavy or wide letterforms, stroke widths of at least 8–10 px at rendered size, and few words, usually one to three. Thin or small type turns the fill into noise.
- **Once per surface.** It is a signature move, used for one headline or one transition, never on body text or repeated across sections.
- **Expressive intensity (2–5).** At 0–1, prefer solid type.
- **Masked reveals** suit narrative transitions. A section opens through the shape of a letter, a product silhouette or a circle that grows from the cursor. Use them where the reveal carries meaning, for example going inside the product or arriving at a place.

## Implementation

### Static image fill (CSS, every modern browser)

```css
.place-name {
  font: 900 clamp(4rem, 14vw, 12rem) / 0.86 var(--display);
  letter-spacing: -0.02em;
  color: #1b2a33; /* fallback: readable when images or clipping fail */
  background: url('/img/lisbon-tram-1932.avif') 50% 40% / cover;
}
@supports (background-clip: text) or (-webkit-background-clip: text) {
  .place-name {
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
}
```

- Choose the image crop for the letters, not for the frame: the recognisable part of the photo must sit inside the counters and stems. Use `background-position` to put the subject behind the heaviest glyphs.
- Keep the element as real text. It stays selectable, translatable and readable by assistive technology.

### Video fill

`background-clip: text` does not accept video. Two reliable approaches:

```html
<!-- 1. SVG mask: text cuts a window in a layer above the video -->
<div class="vfill">
  <video src="/media/surf-loop.mp4" autoplay muted loop playsinline aria-hidden="true"></video>
  <svg viewBox="0 0 1200 300" aria-hidden="true">
    <mask id="word">
      <rect width="100%" height="100%" fill="#fff" />
      <text x="50%" y="78%" text-anchor="middle" font-size="260" font-weight="900">SURF</text>
    </mask>
    <rect width="100%" height="100%" fill="var(--page)" mask="url(#word)" />
  </svg>
  <h1 class="visually-hidden">Surf</h1>
</div>
```

- **SVG mask.** The SVG rectangle in the page color covers the video everywhere except inside the letters. The real heading is visually hidden but present.
- **`mix-blend-mode: screen` or `multiply`.** On a black or white text layer, this gives a similar result without SVG. It only works when the page color is pure black or white.
- Pause the video under `prefers-reduced-motion` and when it is offscreen (`IntersectionObserver`), and show a poster frame.

### Animated masks and reveals

```css
/* Reveal a section through a growing circle centred on the trigger */
.reveal {
  clip-path: circle(0% at var(--x, 50%) var(--y, 50%));
  transition: clip-path 700ms cubic-bezier(0.2, 0, 0, 1);
}
.reveal.is-open {
  clip-path: circle(150% at var(--x, 50%) var(--y, 50%));
}

/* Scroll-linked: a soft-edged mask wipes across as the section scrolls */
@supports (animation-timeline: view()) {
  .wipe {
    mask-image: linear-gradient(90deg, #000 40%, transparent 60%);
    mask-size: 250% 100%;
    animation: wipe linear both;
    animation-timeline: view();
    animation-range: entry 10% cover 50%;
  }
  @keyframes wipe {
    from {
      mask-position: 100% 0;
    }
    to {
      mask-position: 0 0;
    }
  }
}
@media (prefers-reduced-motion: reduce) {
  .reveal,
  .wipe {
    transition: none;
    animation: none;
    clip-path: none;
    mask-image: none;
  }
}
```

- **`clip-path` shapes** (`circle`, `inset`, `polygon` with the same vertex count) animate on the compositor in modern engines and keep hard edges. **`mask-image` gradients** give soft edges.
- For letter-shaped apertures, scale an SVG `<text>` or `<path>` mask from 1 to 40–60× around a point inside a counter, so the camera seems to fly through the letter. Ease out and keep it under 1.2 s.
- Drive scroll-linked masks with `animation-timeline` where supported, with a JavaScript fallback through [[techniques/scroll-driven-animations]].

## Accessibility

- **Contrast is measured at the worst point**, not the average. Sample the image luminance behind the thinnest strokes. Large text needs 3:1 against the page color; if any region of the fill falls below that, darken or lighten the image (a `filter: brightness()` pass or a duotone), or add a 1–2 px outline in the page color.
- **Keep real text**: never bake words into images. Masked headings need a visually hidden copy when the visible letters live in SVG.
- **Forced colors** (Windows high contrast) removes background images. Under `@media (forced-colors: active)`, restore `color: CanvasText` and remove clipping.
- **Reduced motion**: video fills show a poster frame, and mask reveals show the end state immediately.
- Do not convey information only inside the image fill.

## Performance

- **Image fills** cost one decode. Serve AVIF or WebP sized to the rendered headline (rarely more than 2000 px wide), with `fetchpriority="high"` only when the headline is the LCP element.
- **Video fills** are expensive: keep loops to 3–8 s, 720p, H.264 or AV1 under about 1.5 MB, muted. Do not autoplay on save-data connections (`navigator.connection.saveData`).
- **Masks:** `clip-path` and `mask-position` animations are cheap. Animating SVG masks with many glyph paths, or `mask-image` on large layers every frame, can force repaints, so profile them at 4× CPU slowdown.
- **One masked element in motion at a time** on mobile.

## Failure modes

- **Arbitrary photo.** The image has no relationship to the word, so the effect reads as decoration.
- **Thin or small type.** The fill becomes speckle, and legibility drops below 3:1 in patches.
- **Busy image behind busy letters.** High-frequency detail fights the letterforms. Use calm images with large tonal areas, or blur and grade them first.
- **Repetition.** Every heading on the page is image-filled, so nothing is special.
- **Gradient fill mistaken for this technique.** A purple-to-pink gradient inside the type is not image-filled typography; it is the generic default this module is often confused with.
- **Lost selection or translation.** Text was rasterised, or only exists inside an SVG mask with no real heading.
- **Video that never stops.** It ignores reduced motion and keeps playing offscreen.

## Combinations

- **Monochrome photography + image-filled type + scroll scrubbing.** The photograph's tonal range carries the type, and scrolling slowly reveals the full image behind it. Coherent at intensity 3–4.
- **Editorial typography + one image-filled headline.** The rest of the page stays solid. The fill is the single signature moment.
- **Kinetic typography** ([[motion/kinetic-typography]]). Animate the mask or the fill position, not the letters' layout, so the text stays readable at every frame.
- **Avoid** stacking it with gradient text, glow or glass on the same headline. Each competes for the same job.
