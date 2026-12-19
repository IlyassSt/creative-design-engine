---
id: styles/cloudy-skies
type: style
title: Cloudy skies
summary: "Soft volumetric clouds and open sky gradients used as calm, spacious backdrops that imply possibility, lightness and scale; effective at low intensity when text sits on clear sky."
categories: [marketing, ai-assistant, storytelling, portfolio, event-platform, mobile-app, immersive-3d]
avoid: [dashboard]
intensity: [1, 4]
keywords: [clouds, sky, cloudy, dreamy, heavenly, soft sky, sky gradient, volumetric clouds, atmosphere, aviation]
cost: low
role: surface
material: [natural, atmospheric]
a11y_risk: low
conflicts: []
related: [styles/impressionist-paintings, styles/blurred-photography, styles/grainy-gradients, styles/noise-textures, techniques/shader-backgrounds, techniques/image-treatment, disciplines/color]
---

# Cloudy skies

## Visual characteristics

The style uses sky as the primary surface: a vertical gradient from a deeper zenith to a paler horizon, with cumulus or stratus forms that have soft, self-shadowed volume. Real skies have a luminance gradient of roughly 2–3 stops top to bottom and warm/cool shifts near the horizon; that gradient is what makes clouds feel lit rather than pasted. Clouds have bright tops, cooler blue-grey undersides and diffuse edges — never hard outlines. Compositions leave large regions of clear sky as negative space, and the horizon (if present) sits low, under one third of the frame, to emphasize openness. Variations: pastel dawn skies, high-contrast storm fronts, top-down "above the clouds" views.

## Emotional effect

Open sky reads as freedom, calm and optimism; being above clouds reads as transcendence and perspective. This is why AI products, meditation apps and travel brands reach for it — it promises lightness and removes the sense of machinery. Storm skies invert the effect into tension and drama. Because skies are universal, the style carries little cultural baggage, but it is also heavily used, so it reads as generic unless the specific light (time of day, cloud type, crop) is chosen deliberately.

## Suitable contexts

Marketing heroes for consumer software, travel, airlines, outdoor and wellness brands; AI assistant onboarding and empty states where a calm, non-technical surface lowers anxiety; storytelling chapters about time and weather; event pages for open-air festivals; mobile app splash and onboarding screens; immersive 3D scenes where the camera flies through a cloud layer.

## Unsuitable contexts

Dashboards and data tools: a sky behind charts adds variance to the background luminance that interferes with reading values. Corporate finance and legal sites can use a sky photo once, but the "blue sky thinking" association easily reads as cliché there. Avoid in products where the cloud metaphor is literally confusing — a cloud-storage brand using sky imagery can blur the difference between product and illustration. Not for dark-UI developer tools, where the luminance clashes with the interface.

## Implementation

**1. Pre-rendered photo or painting (lightest).** Choose or render a sky with a clear zone where text will sit. Serve AVIF with a CSS gradient fallback that matches the dominant sky color so the page is never white during load:

```css
.sky {
  background: url(sky-1600.avif) center 30% / cover, linear-gradient(#6f9ccc, #cfe0ef 70%, #f2e6da);
  min-height: 80svh;
}
.sky h1 { color: #0e2238; } /* dark text on pale sky; verify against cloud highlights */
```

**2. Procedural fBm in a fragment shader.** Four to six octaves of value or simplex noise, thresholded with `smoothstep(0.45, 0.75, n)`, shaded by sampling the noise again offset toward the light direction for fake self-shadowing. Drift by adding `time * 0.01` to the coordinate — clouds should move slowly enough that motion is noticed only after several seconds. See [[techniques/shader-backgrounds]].

**3. Volumetric raymarch or 3D sprites.** For fly-through scenes, raymarch a 3D noise density (32–64 steps) or use layered billboard sprites in three.js; see [[techniques/three-d-scenes]]. Reserve for immersive pieces; it is the costliest option.

## Accessibility

Sky backgrounds are mid-to-high luminance with bright cloud highlights, so white text often fails. Prefer dark text on pale sky and test against the brightest cloud edge under the text box, or add a local scrim. Low-contrast pastel skies with light-grey UI text are a frequent WCAG failure. Drifting clouds must freeze under `prefers-reduced-motion: reduce`; parallax cloud layers on scroll are a vestibular trigger and should be disabled there. Time-lapse cloud video with rapid light changes can approach flash thresholds when lightning is involved; avoid lightning flashes entirely or keep them below 3 per second and small in area.

## Performance

A static AVIF sky (1600 px) is 60–150 KB because skies are low-detail. A 5-octave fBm shader at full resolution costs 1–3 ms per frame on integrated GPUs; render at 0.5x and upscale — clouds are soft, so the loss is invisible. Raymarched volumes at 64 steps can take 8–15 ms on laptops; cap device pixel ratio at 1 and stop rendering when off-screen (IntersectionObserver). Background video skies cost 1–4 MB; a looping 6-second 720p clip is usually sufficient.

## Combinations

Pairs with [[styles/grainy-gradients]] (grain prevents banding in large sky gradients), [[styles/impressionist-paintings]] for painted skies, and [[styles/blurred-photography]] for depth-of-field heroes. [[styles/noise-textures]] at 2–4% opacity prevents gradient banding on 8-bit displays. Clashes with [[styles/scanline-crt]] and [[styles/dot-matrix]] (digital grid versus organic air) and with [[styles/liquid-chrome]] unless the chrome reflects the same sky, which can be a deliberate pairing.

## Failure modes

- **Stock-photo cliché:** generic blue sky with fluffy cumulus and no specific light; choose time of day and cloud type with intent.
- **Banding:** smooth 8-bit gradients posterize on large displays; add 2–3% noise.
- **White text on white cloud:** contrast collapses where a cloud passes behind text, especially when drifting.
- **Fast drift:** clouds moving faster than ~1% of viewport width per second read as weather radar, not calm.
- **Bright horizon flash on dark-mode pages:** a sky hero dropped into a dark UI causes a luminance jolt; provide a dusk variant.
