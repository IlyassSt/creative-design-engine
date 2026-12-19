---
id: styles/lens-distortion
type: style
title: Lens distortion
summary: "Optical artifacts such as barrel and fisheye warping, chromatic aberration, refraction bulges and vignetting used to make the screen feel like a physical lens; high intensity, best for brief expressive moments."
categories: [portfolio, motion-graphics, immersive-3d, storytelling, event-platform, marketing]
avoid: [dashboard, saas, corporate, desktop-app, ai-assistant]
intensity: [3, 5]
keywords: [lens distortion, fisheye, barrel distortion, chromatic aberration, refraction, magnifier, bulge, warp, rgb split]
cost: medium
role: image
material: [optical-glass]
a11y_risk: high
conflicts: [techniques/image-filled-typography, motion/kinetic-typography]
related: [styles/fluted-glass, styles/water-caustics, styles/blurred-photography, styles/scanline-crt, techniques/shader-backgrounds, techniques/svg-filters, techniques/three-d-scenes, motion/reduced-motion]
---

# Lens distortion

## Visual characteristics

The style simulates what physical optics do to an image. **Barrel/fisheye distortion** bows straight lines outward with strength increasing toward the edges; **pincushion** pinches them inward. **Chromatic aberration** separates red, green and blue channels by 1–6 px, increasing radially. **Refraction bulges** locally magnify content under a cursor or moving lens shape. **Vignetting** darkens corners by 20–50%. Real lenses combine these with slight edge blur, so a convincing result layers two or three artifacts at modest strength rather than one at full strength. The distortion is usually tied to interaction (cursor, scroll velocity, transitions) rather than static.

## Emotional effect

Distortion makes the screen feel like a physical object with depth — a camera, a magnifying glass, a drop of water — which reads as immersive, experimental and cinematic. Chromatic aberration adds energy, edge and a sense of imperfection associated with film and music culture. Strong warping reads as disorientation, dream or intoxication. The same properties make it fatiguing over time: it is a spice for moments, not a surface for reading.

## Suitable contexts

Creative portfolios and agency sites using a cursor lens over a project grid, motion graphics transitions (a 300 ms barrel "punch" between shots), immersive 3D scenes as a post-processing layer, storytelling chapters representing altered perception, event platforms for music festivals and club nights, and marketing campaign microsites for fashion, music and entertainment at intensity 4–5.

## Unsuitable contexts

Dashboards, SaaS products, desktop apps and AI assistants: warping content that users must read or click moves hit targets visually away from their real positions and breaks trust in the interface. Corporate sites, where it reads as unstable. Ecommerce product images, where distortion misrepresents the product. Any long-form reading surface. Also avoid when the audience includes users prone to motion sickness and no reduced-motion fallback exists.

## Implementation

**1. SVG displacement filter (lightest, static or occasional).** A radial gradient used as a displacement map gives a bulge; separate channel offsets via `feOffset` give aberration:

```html
<svg width="0" height="0" aria-hidden="true"><filter id="ca" color-interpolation-filters="sRGB">
  <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/>
  <feOffset in="r" dx="3" result="r2"/>
  <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="gb"/>
  <feBlend in="r2" in2="gb" mode="screen"/>
</filter></svg>
<img src="still.avif" alt="" style="filter:url(#ca)">
```

Use on images, not text; see [[techniques/svg-filters]].

**2. Fragment shader post-process (standard for interactive work).** Barrel distortion in a few lines: `vec2 c = uv - 0.5; float r2 = dot(c, c); vec2 d = c * (1.0 + k * r2) + 0.5;` with `k` between 0.05 and 0.3, then sample R, G and B at `d` scaled by slightly different `k` values for radial aberration. Cursor lenses compute a falloff around the pointer and offset `uv` toward it. See [[techniques/shader-backgrounds]] and [[techniques/three-d-scenes]] for effect composers.

**3. Pre-rendered video.** For transitions in motion pieces, bake distortion in After Effects, Blender or a deterministic HTML render ([[motion/deterministic-rendering]]).

## Accessibility

Never distort live text or interactive controls; render distortion on an image or canvas layer and keep the DOM text and hit targets undistorted. Chromatic aberration lowers effective contrast at glyph edges; if display type is aberrated, the base layer must still pass 3:1 for large text, and body text must never be aberrated. Under `prefers-reduced-motion: reduce`, remove scroll- and cursor-driven warping entirely, not just slow it down — the motion of the image plane itself is the vestibular trigger ([[motion/reduced-motion]]). Rapid oscillating distortion or RGB-split flicker must stay under 3 flashes per second. Keep cursor lenses optional on touch devices, where they have no hover state.

## Performance

A full-screen distortion pass is one to three texture fetches per pixel: 0.5–2 ms at 1080p on integrated GPUs, but it requires rendering the page content into a texture first, which is the real cost — DOM-to-WebGL means duplicating content as textures (memory 8–33 MB per 1080p–4K layer). SVG displacement on large elements re-rasterizes whenever the element repaints; on animated elements expect 10–30 ms frames on mobile. Cap device pixel ratio at 1.5 for post-processing passes and stop the render loop when idle.

## Combinations

Fits with [[styles/scanline-crt]] (CRT curvature is a lens distortion), [[styles/fluted-glass]] and [[styles/water-caustics]] (all refraction-based), and [[styles/blurred-photography]] for edge softness. Pairs with bold grotesk display type placed outside the distorted plane. Clashes with [[styles/blueprint-grids]] and [[styles/dot-matrix]], whose meaning depends on straight, regular geometry, and with [[styles/liquid-chrome]] plus aberration together — the combined noise reads as an effects showcase rather than a direction.

## Failure modes

- **Distorted UI:** warped buttons and text whose visual position no longer matches the hit target.
- **Permanent aberration:** RGB split on every element at all times, which tires the eye in seconds.
- **Strength creep:** `k` values above ~0.4 that read as a broken image rather than a lens.
- **Texture memory blowout:** every page section uploaded as a full-resolution texture.
- **No calm state:** no reduced-motion path and no idle state; distortion should settle to zero when nothing is happening.
