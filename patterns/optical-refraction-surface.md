---
id: patterns/optical-refraction-surface
type: pattern
title: Interactive optical refraction surface
summary: "A pane of virtual glass, water or lens bends the image behind it, and the bend responds to the pointer or scroll, so depth and material come from displacement of real content rather than from blur and glow."
related: [techniques/svg-filters, techniques/shader-backgrounds, styles/fluted-glass, styles/water-caustics, styles/lens-distortion]
categories: [marketing, portfolio, immersive-3d, motion-graphics, ecommerce]
avoid: [dashboard, saas, desktop-app, mobile-app, ai-assistant]
intensity: [3, 5]
keywords: [refraction, displacement, distorted glass, lens distortion, water ripple, grid distortion, fluted glass interactive, feDisplacementMap, warp image, pointer distortion]
cost: high
material: [optical-glass]
composition: full-bleed-media
motion_language: pointer-reactive
a11y_risk: medium
conflicts: [patterns/procedural-material-surface]
uses: [techniques/svg-filters, techniques/shader-backgrounds, styles/fluted-glass, styles/lens-distortion]
stack: [svg feTurbulence and feDisplacementMap, webgl fragment shader with displacement texture, canvas]
typography: "Type stays outside the distortion or above it, crisp and undistorted; the refracting pane distorts imagery, never text people must read."
assets: "A detailed image or video behind the glass (refraction needs structure to bend) and, for WebGL, a displacement field texture."
tradeoff: "Convincing material presence from real content; expensive on large areas, and distorting text is an accessibility failure."
verification: studied
sources: ["source|nolly-studio/cult-ui@d71b142:apps/www/registry/default/ui/distorted-glass.tsx (fractal-noise turbulence feeding a displacement map over a radial pattern)|MIT|2026-12-19", "source|DavidHDev/react-bits@14b5503:src/content/Backgrounds/GridDistortion/GridDistortion.jsx (pointer writes a decaying displacement field sampled by a fragment shader)|MIT+Commons-Clause (study only)|2026-12-19", "source|motionsites-web-builder@1.0.0:references/techniques/INDEX.md (animated shader backdrop including fluted glass; cost heavy)|no-license-study-only|2026-12-19"]
---

# Interactive optical refraction surface

## Concept and effect

The page shows an image through a material that bends light: reeded glass, a lens, a water surface, a warped grid. Where the material is, the image behind it is displaced, stretched or split into strips, and the displacement moves: a ripple spreads from the pointer, a lens follows it, glass flutes shift as the page scrolls. Because the distortion is applied to real content rather than painted on top, the material feels physically present. The visitor sees *through* something, which is a stronger depth cue than any shadow.

## Creative rationale

Refraction belongs to brands whose product involves light, liquid or optics: eyewear, glassware, water and drinks, cameras, architecture with glass facades, perfume. It can also signal transformation (an image "seen differently"). Its role is a single signature surface, usually a hero or a full-bleed transition, combined with calm, undistorted typography.

It does not fit interfaces where people read or compare information; distortion fights legibility by definition.

## Visual anatomy

- **Content layer**: the image or video being refracted, rich in edges and detail.
- **Material**: the refracting region (full frame, a panel, a lens disc, vertical flutes).
- **Displacement field**: the map of how far each pixel shifts (noise for frosted glass, a sine profile for flutes, a radial bump for a lens, a decaying ripple for water).
- **Interaction source**: pointer position and velocity, or scroll progress.
- **Crisp layer**: text and controls above the material, never inside it.

## Implementation

Two engines:

1. **SVG filters** ([[techniques/svg-filters]]): `feTurbulence` generates noise, and `feDisplacementMap` shifts the source graphic by that noise (scale 10–40). Animate `baseFrequency` or the turbulence seed sparingly, or move a displacement image with pointer position. Cheap to write, but filters on large or frequently repainted areas are slow, and applying them to video can be very slow in some browsers.
2. **WebGL** ([[techniques/shader-backgrounds]]): render the image as a texture on a full-screen quad and offset texture lookups by a displacement value. For interactive ripples, keep a small field texture (for example 32 × 32 cells): the pointer adds displacement proportional to its velocity near its position, and every frame the field decays by a relaxation factor (0.9–0.97), so distortion springs back. Sample the field with smooth interpolation, optionally separating red and blue offsets for a hint of chromatic aberration. Stop rendering when the field is at rest.

Use a static fallback image (a pre-rendered distortion) when WebGL is unavailable.

## Assets

A high-detail image or slow video: architecture, foliage, textiles, typography in the image itself; flat gradients show no refraction. For flutes, a displacement profile (a repeating vertical gradient). Keep source images at display size; refraction magnifies compression artefacts.

## Motion and interaction

Pointer: displacement grows with pointer speed and fades as it rests; a click can launch a single ripple. Scroll: flutes or lens strength change slowly with progress. Idle: either still, or a very slow drift of the noise field. Every interaction must settle back to rest so the image is readable between gestures.

## Responsive alternatives

On touch devices, replace pointer ripples with a gentle scroll-linked change or a single on-load ripple, and render at reduced resolution (field and canvas at 0.75–0.85 device pixel ratio for soft distortion). On low-power devices or with Save-Data, show the static pre-rendered frame.

## Accessibility and performance

- Never distort text, form controls or anything people must read.
- Reduced motion: show the material at rest (static flutes, still glass) with no ripples or drift.
- Strong, fast displacement can trigger discomfort; cap amplitude and avoid continuous full-screen wobble.
- Cost is high: limit the refracting area, render the WebGL canvas only while visible and while the field is moving, cap device pixel ratio, and pre-compile shaders before the hero appears.

## Failure modes

- **Nothing to refract**: glass over a gradient looks like a blur filter.
- **Distorted copy**: headings placed inside the material.
- **Wobble forever**: the field never relaxes, so the image is never readable.
- **Filter over video**: SVG displacement on a playing video drops frames badly.
- **Glassmorphism by another name**: blur and white borders, with no displacement, sold as refraction.

## Prompt fragments

- "Render the hero photograph through vertical reeded glass: a WebGL quad offsets texture lookups by a repeating sine profile, 24 flutes across the width, maximum offset 14 px."
- "The pointer adds displacement to a 32 × 32 field proportional to its speed; the field relaxes by 0.95 per frame (frame-time corrected) and rendering stops at rest."
- "All type sits above the glass, undistorted. Reduced motion shows static flutes. No WebGL: a pre-rendered still."
- "Acceptance: after the pointer stops, the image settles completely within one second."

## Provenance

Studied: Cult UI's distorted-glass component (MIT) feeds fractal-noise turbulence into a displacement map over a fine radial pattern; React Bits' GridDistortion (MIT plus Commons Clause, study only) writes pointer movement into a small displacement field with a relaxation decay, samples it in a fragment shader with optional chroma offset, stops when idle and respects reduced motion; the MotionSites technique index classes animated shader backdrops, fluted glass among them, as its heaviest category. Our existing fluted-glass and lens-distortion styles describe the aesthetic; this pattern adds the interactive orchestration and the rule that text never refracts.
