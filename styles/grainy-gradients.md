---
id: styles/grainy-gradients
type: style
title: Grainy Gradients
summary: "Soft multi-stop or mesh color gradients overlaid with fine grain, giving large color fields a printed, atmospheric quality and eliminating the banding of smooth digital gradients."
categories: [marketing, saas, portfolio, ecommerce, event-platform, storytelling, mobile-app, ai-assistant]
avoid: [dashboard]
intensity: [1, 3]
keywords: [grainy gradient, gradient noise, mesh gradient, aura gradient, noisy gradient, soft gradient, blurred blobs]
cost: low
role: surface
material: [atmospheric]
a11y_risk: low
conflicts: []
related: [styles/noise-textures, styles/thermal-gradients, styles/stippled-gradients, disciplines/color, techniques/svg-filters, techniques/shader-backgrounds]
---

# Grainy Gradients

A grainy gradient is two decisions layered: a color field built from soft blended stops or blurred shapes, and a fine noise layer that breaks its smoothness. The grain is what separates it from the glossy default gradient — it turns a screen-perfect blend into something closer to a risograph print or an out-of-focus photograph.

## Visual characteristics

- **Low-contrast hue transitions.** Stops sit close in lightness (often within 15–25 L* in OKLCH) and travel through adjacent hues — peach to lilac, teal to indigo — rather than complementary jumps that pass through gray.
- **Organic, off-center geometry.** Radial blobs, mesh gradients or heavily blurred shapes (blur 80–160px) placed asymmetrically; no hard edges anywhere in the field.
- **Visible but fine grain.** 1–2px grain at 6–15% opacity, noticeably stronger than a pure [[styles/noise-textures]] finish because the grain is part of the look, not just an anti-banding measure.
- **Matte finish.** No specular highlights, no glass reflections. The surface reads like pigment, not light.
- **Usually static or drifting very slowly** (a 20–40 s loop of blob positions) when animated at all.

## Emotional effect

The blend says "atmosphere"; the grain says "physical". Together they communicate calm, approachability and a quiet creative confidence — the reason the look became common in consumer AI, wellness and fintech launch pages. The softness lowers perceived complexity, so dense product messaging set on top feels less demanding. Because the style has been widely used since around 2021, it now also signals "contemporary startup", which can make a brand feel generic unless palette and composition are specific to it. Saturated versions feel energetic and youthful; desaturated, warm versions feel editorial and grown-up.

## Suitable contexts

- **Hero and section backgrounds** on marketing and SaaS sites where the product UI or headline must carry the page and the background must only set mood.
- **AI assistant welcome and empty states**, where a calm color field implies presence without imagery.
- **Mobile onboarding, splash screens, wallet passes and cards** with large uninterrupted fields.
- **Event identities** where one gradient family can be varied per track or day while staying recognisable.
- **Covers and thumbnails** in storytelling and editorial contexts.

## Unsuitable contexts

- **Dashboards and data surfaces**: colored backgrounds interfere with categorical and sequential palettes, and grain behind chart marks reads as noise in the data.
- **Brands whose identity is precision or authority** (legal, banking core flows): soft blur signals informality there.
- **Behind long-form reading.** Text over a shifting hue field has changing contrast line by line.
- **When used as a substitute for an idea.** A gradient with no relation to the brand palette is the definition of decoration before art direction; see [[core/anti-patterns]].

## Implementation

**1. CSS gradients plus an SVG grain layer (lightest).**

```css
.aura {
  background:
    radial-gradient(60% 50% at 20% 30%, oklch(80% .12 40) 0%, transparent 70%),
    radial-gradient(50% 60% at 80% 70%, oklch(70% .14 300) 0%, transparent 70%),
    oklch(92% .03 80);
  position: relative; isolation: isolate;
}
.aura::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  opacity: .12; mix-blend-mode: soft-light;
  background: url("/grain-256.webp");
}
@media (forced-colors: active) { .aura::after { display: none; } }
```

Interpolating in OKLCH (`linear-gradient(in oklch, ...)`) avoids the muddy gray midpoint of sRGB interpolation between distant hues.

**2. SVG filter for grain inside the gradient.** An SVG with radial gradients and an `feTurbulence` composited via `feBlend` produces one self-contained asset that can be exported and reused; see [[techniques/svg-filters]].

**3. Fragment shader.** For slow animated drifts, compute blobs as distance fields in a shader, mix colors in a perceptual space, then add hash grain at the end ([[techniques/shader-backgrounds]]). Render at 0.5× DPR — the field is soft, so resolution loss is invisible, while the grain is added at full resolution in a CSS layer above.

## Accessibility

Check text contrast at the lightest and darkest point beneath each text block, including grain; on multi-hue fields, contrast can vary by 1.5:1 across a single headline. Large display type (24px+ or 18.66px bold) needs 3:1; body copy needs 4.5:1 and should usually sit on a solid or 85%+ opaque plate. If blobs animate, stop them under `prefers-reduced-motion` and show a static frame; also pause the loop when the tab is hidden. Avoid red-green pairs as the only differentiator between gradient-colored states. Hide grain under `forced-colors`.

## Performance

Static CSS gradients plus a tiled grain image cost almost nothing after first paint: one composited layer and a 10–25 KB WebP tile. CSS `filter: blur(120px)` on large shapes is expensive on mobile — each blurred element can take 5–15 ms to rasterize and must re-rasterize if transformed with non-composited properties — so prefer radial gradients, which give the same softness without a blur pass. Animating `background-position` repaints every frame; animate `transform` on separate pre-blurred layers instead. A shader version at 0.5× DPR costs roughly 0.3–1 ms per frame on integrated GPUs.

## Combinations

- **[[styles/noise-textures]]** is the grain layer; keep only one grain source.
- **[[styles/iridescent-3d]] or [[styles/liquid-chrome]]**: a grainy gradient backdrop under a single glossy object makes a strong material contrast. Keep the backdrop desaturated so the object owns the color.
- **[[styles/fluted-glass]]**: placing reeded glass over a grainy gradient is a common, effective pairing; the refraction makes the color bands visible.
- **[[styles/thermal-gradients]]**: a thermal palette is a louder, more saturated cousin; do not use both on one page.
- **Clashes with [[styles/blueprint-grids]]**: the soft field fights the precise linework unless the grid sits on its own solid band.

## Failure modes

- **Muddy midpoints** from sRGB interpolation between complementary hues. Use OKLCH interpolation or add an intermediate stop.
- **Banding anyway**, because the grain opacity was set so low it no longer dithers 8-bit steps. Grain at 6% or more on 1×1 device pixels fixes banding.
- **Template look.** Purple-to-blue blobs on every section with no relation to brand color. Derive stops from the palette in [[disciplines/color]].
- **Blur jank.** Large `filter: blur()` blobs animated with `left`/`top`, causing 30fps scrolling on phones.
- **Uneven contrast** where a headline crosses a dark blob and a light one.
- **Grain scaled up** on high-DPR screens until it looks like JPEG artifacts.
