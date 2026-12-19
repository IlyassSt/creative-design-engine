---
id: styles/water-caustics
type: style
title: Water Caustics
summary: "Shifting networks of bright, focused light lines cast by a rippling water surface, used as an expressive, animated light layer for atmosphere, summer, calm and immersion."
categories: [marketing, portfolio, storytelling, motion-graphics, immersive-3d, event-platform]
avoid: [dashboard, saas, corporate, desktop-app, ai-assistant, mobile-app]
intensity: [3, 5]
keywords: [caustics, water caustics, pool light, underwater, light ripples, water reflection, refracted light]
cost: high
role: surface
material: [optical-glass, natural]
a11y_risk: medium
conflicts: []
related: [techniques/shader-backgrounds, techniques/three-d-scenes, styles/cloudy-skies, styles/lens-distortion, motion/reduced-motion, motion/deterministic-rendering]
---

# Water Caustics

Caustics are the bright webs of light you see on the floor of a swimming pool: a wavy water surface bends sunlight, concentrating it into thin, sharp lines that continuously merge and split. As a style it is light, not texture — an animated luminous layer that makes a surface feel submerged or sunlit.

## Visual characteristics

- **Cellular network of thin bright lines** with dark, broad cells between them. Lines are sharp (1–3px at the focus) and brighten where they intersect.
- **Continuous slow motion.** Cells drift and morph at roughly 0.1–0.4 cycles per second; nothing ever repeats exactly, which is part of the hypnotic quality.
- **Additive light.** Caustics only brighten; they are composited with `screen` or additive blending over a darker base (pool tiles, sand, a product, a skin tone).
- **Slight chromatic edge.** Real water disperses light weakly, so line edges can carry a faint cyan/amber split.
- **Projected onto geometry.** Convincing caustics wrap around objects and fade with depth; flat full-screen caustics read as an abstract pattern instead.

## Emotional effect

Caustics are deeply associated with summer, holidays, swimming pools and the ocean. They create calm, sensory absorption and a feeling of time slowing down — the user watches rather than scans. In fashion, beauty and drinks advertising they signal freshness, purity and luxury leisure. Because motion is constant, they also demand attention; in a task context that becomes irritation. They are an immersion device: right when the page is meant to be inhabited, wrong when it is meant to be used.

## Suitable contexts

- **Campaign heroes** for swimwear, hotels, skincare, beverages, travel, water technology and summer events.
- **Immersive 3D scenes** with a water plane, where caustics on the floor and objects make the scene physically plausible ([[techniques/three-d-scenes]]).
- **Storytelling sections** about oceans, climate or leisure, scroll-linked to depth.
- **Motion graphics** — product packshots, title sequences, ambient loops for screens at venues.
- **Portfolio pieces** demonstrating real-time lighting.

## Unsuitable contexts

- **Dashboards, SaaS tools, desktop apps and AI assistants.** Perpetual animated light in the periphery competes with every task and costs battery all session.
- **Corporate and institutional sites**, where the leisure connotation undermines seriousness.
- **Mobile apps in general**: continuous GPU load on a phone for decoration, with small screens that make the pattern noisy. A short, static or pre-rendered moment on a campaign landing page is the exception.
- **Behind any reading text**: moving bright lines under glyphs make reading physically tiring.

## Implementation

**1. Shader approximation (lightest believable live version).** Iterated domain-warped sine or Voronoi-style patterns produce caustic-like webs cheaply without simulating water. A compact core:

```glsl
// t = time in seconds, uv in 0..1 scaled by aspect
float caustic(vec2 uv, float t) {
  vec2 p = uv * 6.0;
  float c = 0.0;
  for (int i = 1; i < 5; i++) {
    float fi = float(i);
    p += vec2(sin(p.y * fi + t * 0.4), cos(p.x * fi - t * 0.3)) * (0.6 / fi);
    c += 1.0 / max(abs(sin(p.x) * cos(p.y)), 0.05);
  }
  return pow(c / 40.0, 2.2);   // sharpen lines, keep cells dark
}
```

Add the result to the base color with a cool tint, render at 0.5–0.75× DPR, and clamp brightness so highlights do not clip.

**2. Physically based in 3D.** In three.js, compute a water normal map, refract light rays to a floor plane and accumulate intensity (the classic "caustics texture" pass), then project it as a light cookie onto scene geometry. Correct, but several render passes.

**3. Pre-rendered loop or texture sequence.** Render a 4–8 s seamless loop offline ([[motion/deterministic-rendering]]) and either play it as a video or pack 32–64 frames into a grayscale atlas and blend it additively in CSS or a cheap shader. The most robust option on mobile and the only option for email or static images (use a single frame).

## Accessibility

Under `prefers-reduced-motion: reduce`, render one frame and stop — do not merely slow it down, since continuous drift is the trigger ([[motion/reduced-motion]]). Keep overall brightness modulation below 10% of the frame average to avoid perceived flicker, and never let line networks pulse faster than 3 times per second. Place text on solid plates or in dark regions that caustics cannot reach; measure contrast against the brightest possible line, not a still. Provide a pause control on loops longer than 5 seconds that sit near content (WCAG 2.2.2). The effect is decorative and hidden from assistive technology.

## Performance

The iterated shader above is 4 loop iterations of sin/cos per pixel: about 1.5–4 ms per frame at 1× DPR on integrated laptop GPUs for a full viewport, and 6–12 ms on mid-range phones — enough to cost frame budget alongside scroll animation. Halving resolution cuts cost to roughly a quarter. Physically based 3D caustics add 2–3 render passes and are high cost on any hardware. Pause rendering with IntersectionObserver when off-screen and on `visibilitychange`. Video loops: 720p AV1 caustic loops are 0.8–2 MB because the pattern is high-frequency and changes every frame; a grayscale atlas of 48 frames at 256px is around 300–600 KB.

## Combinations

- **[[styles/cloudy-skies]]** for a sunlit above-and-below-water narrative.
- **[[styles/lens-distortion]]** at the water line for underwater framing; keep it subtle.
- **[[styles/iridescent-3d]] or [[styles/liquid-chrome]]** product renders: caustics on glossy surfaces sell "wet" material.
- **[[styles/noise-textures]]**: a light grain prevents banding in dark cells.
- **Clashes with [[styles/blueprint-grids]], [[styles/dot-matrix]] and [[styles/halftone]]**: their regular, printed structure contradicts the fluid, emitted-light character.
- **Clashes with [[styles/thermal-gradients]]**: two competing light metaphors.

## Failure modes

- **Wallpaper caustics.** Flat, full-screen, uniform-intensity webs with no surface or depth read as a screensaver.
- **Too fast.** Motion above about 0.5 cycles/second feels anxious rather than calm.
- **Clipped highlights.** Additive blending blows out to pure white over light bases; use darker bases or tone-map.
- **Always on.** Shader keeps running behind modal dialogs and in background tabs.
- **Grid aliasing.** Lines thinner than a device pixel shimmer when downsampled; keep lines at least 1.5 device pixels wide.
- **Mismatched light.** Caustics cast in one direction while the product shadow falls in another.
