---
id: techniques/photographic-collage
type: technique
title: Photographic collage and spatial depth
summary: "Composing cut-out photographs, paper, type and texture into layered collages with believable depth: cut quality, shadows, grading to unify sources, parallax planes and CSS 3D, with accessible reading order and controlled motion."
categories: [marketing, portfolio, storytelling, event-platform, ecommerce, motion-graphics]
intensity: [2, 5]
keywords: [collage, photo collage, cut-out, cutout, layered photography, spatial depth, parallax layers, paper cut, scrapbook, mixed media, depth planes]
cost: medium
role: composition
material: [photographic, print, craft]
a11y_risk: medium
conflicts: [styles/fluted-glass, styles/liquid-chrome]
related: [techniques/image-treatment, styles/paper-textures, styles/halftone, styles/risograph-print, motion/camera-language, motion/scroll-choreography, techniques/three-d-scenes, disciplines/composition-hierarchy]
---

# Photographic collage and spatial depth

Collage puts things that were photographed separately into one composed space: a person cut from one image, a skyline from another, a scrap of paper and a line of type, all arranged so they seem to share light and depth. Depth comes from overlap, scale, shadow, focus and, on screen, from planes that move at different rates.

## When to use

- **Stories that combine sources.** Archives, memories, places, journalism, cultural events and music. It suits subjects where "assembled from fragments" is part of the meaning.
- **When there is real photography but no single hero image.** Collage composes several modest images into one strong frame.
- **Expressive surfaces at intensity 2–5.** At 2, use a single cut-out overlapping a type block. At 4–5, a full multi-plane scene with scroll-driven depth.
- **Not for** product detail where accuracy matters (e-commerce colour fidelity, medical imagery), or for operational interfaces.

## Implementation

### Source preparation

- **Cut quality decides everything.** Mask at full resolution, refine hair and edges, and keep a 1–2 px soft edge, since hard aliasing reads as amateur. Export cut-outs as AVIF or WebP with alpha, or PNG for small elements, trimmed to the subject.
- **Unify the sources.** Photos from different cameras and lights look pasted. Pick one treatment and apply it to every layer:
  - Grade all of them to one palette (a shared duotone or tritone, see [[techniques/svg-filters]]).
  - Or convert them to monochrome with matched contrast.
  - Add one shared grain layer over the whole composition at 4–8% opacity.
- **Paper and torn edges.** Use a mask image with an irregular edge (`mask-image: url(torn-edge.svg)`), or an SVG `feTurbulence` + `feDisplacementMap` on the mask edge, so each piece gets a unique tear without new assets.

### Composition and depth cues

```css
.collage {
  position: relative;
  aspect-ratio: 4 / 5;
  isolation: isolate;
}
.collage > * {
  position: absolute;
}
.collage .sky {
  inset: 0;
  z-index: 0;
}
.collage .city {
  inset: auto 0 0 0;
  z-index: 1;
}
.collage .figure {
  left: 38%;
  bottom: 0;
  width: 34%;
  z-index: 3;
  filter: drop-shadow(0 18px 24px rgb(0 0 0 / 0.28)) drop-shadow(0 2px 3px rgb(0 0 0 / 0.35));
}
.collage .scrap {
  left: 8%;
  top: 12%;
  width: 30%;
  z-index: 2;
  rotate: -4deg;
}
.collage h1 {
  left: 6%;
  bottom: 8%;
  z-index: 4;
  mix-blend-mode: multiply;
}
```

- **Overlap** is the strongest depth cue. Every layer should overlap at least one other.
- **Two-part shadows.** A large soft shadow for distance (16–32 px blur, 20–30% opacity) plus a tight contact shadow (2–4 px blur, 30–40%). Use `drop-shadow`, which follows alpha, never `box-shadow` on cut-outs. Keep one light direction for every layer.
- **Scale and focus.** Far planes are smaller, lower in contrast, slightly blurred (1–3 px) and cooler. Near planes are sharp and warmer.
- **Type as a layer.** Headlines can sit between planes. Set a figure in front of part of the word with the word behind the figure's head, but keep at least 70% of every letter visible.

### Motion through depth

```css
@supports (animation-timeline: view()) {
  .collage > * {
    animation: drift linear both;
    animation-timeline: view();
  }
  .collage .sky {
    --d: -4%;
  }
  .collage .city {
    --d: -8%;
  }
  .collage .figure {
    --d: -14%;
  }
  @keyframes drift {
    to {
      translate: 0 var(--d);
    }
  }
}
@media (prefers-reduced-motion: reduce) {
  .collage > * {
    animation: none;
  }
}
```

- Parallax rates should grow with nearness, but keep total travel small: 4–15% of the element height. Large parallax causes nausea and exposes the edges of each cut.
- For a true 3D feel, use `perspective: 1200px` on the container with `translateZ` per plane, and move the camera (the container's `perspective-origin` or a transform), not each layer. See [[motion/camera-language]].
- Under reduced motion, show the composed still. It must work as a finished image on its own.

## Accessibility

- **Reading order is the DOM order, not the stacking order.** Put the headline and copy in a logical sequence. Decorative layers get `alt=""` and `aria-hidden="true"`. The meaningful image gets one descriptive `alt` for the whole composition.
- **Text over collage** needs a calm zone: 4.5:1 for body text and 3:1 for large display text against the layers directly behind it. Check this in the reduced-motion still and at every parallax position.
- **No essential information in decorative fragments.** Dates and names in scraps of paper must also appear as real text.
- **Vestibular safety:** small parallax ranges, no continuous drift without scrolling, and a reduced-motion still.

## Performance

- Each layer is an image decode and, when animated, a compositor layer. Keep to 4–7 animated planes on mobile and add `will-change: transform` only during motion.
- Budget the total image weight for a hero collage at about 400–700 KB on mobile, with responsive `srcset` for each layer.
- `drop-shadow` filters on large animated layers are costly, so bake the shadow into the asset for big planes.
- Avoid animating `filter: blur()`. Pre-blur far planes instead.

## Failure modes

- **Pasted look.** Mismatched light, colour and grain between sources. Fix it with one grade and one grain over everything.
- **Clip-art edges.** Hard, aliased cut lines or leftover halos.
- **Shadows that disagree.** Several light directions, or `box-shadow` rectangles around cut-outs.
- **Clutter without hierarchy.** Too many fragments of equal size. Give one element dominance and let the rest support it ([[disciplines/composition-hierarchy]]).
- **Parallax overload.** Large travel, every layer moving, and motion that continues without scrolling.
- **Unreadable copy** set over the busiest part of the composition.

## Combinations

- **Paper textures + risograph grade + collage.** A print-shop or zine voice; coherent at intensity 3–4.
- **Monochrome photography + one colour accent + collage.** An archival or documentary voice.
- **Halftone + collage.** Works when the halftone is applied to all layers as one grade, not to some.
- **Avoid** combining with glass surfaces or glossy 3D renders in the same frame: they belong to different material worlds.
