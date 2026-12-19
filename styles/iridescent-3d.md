---
id: styles/iridescent-3d
type: style
title: Iridescent 3D
summary: "Glossy 3D forms with thin-film color shifts that change with viewing angle, like soap bubbles or holographic foil; high intensity, best for launch moments and immersive scenes, not working interfaces."
categories: [marketing, portfolio, immersive-3d, motion-graphics, event-platform, storytelling]
avoid: [dashboard, saas, corporate, desktop-app, ai-assistant]
intensity: [3, 5]
keywords: [iridescent, holographic, thin film, pearlescent, soap bubble, rainbow sheen, chromatic 3d, holo foil, opal]
cost: high
role: material
material: [metal-chrome, optical-glass]
a11y_risk: medium
conflicts: []
related: [styles/liquid-chrome, styles/thermal-gradients, styles/grainy-gradients, techniques/three-d-scenes, techniques/shader-backgrounds, techniques/webgpu, disciplines/color]
---

# Iridescent 3D

## Visual characteristics

Iridescence is thin-film interference: color depends on the angle between the viewer and the surface normal, so hues shift continuously across a curved form — typically cycling through cyan, magenta, gold and green. In 3D it appears on smooth blobs, extruded logos, glass shards or fabric. Convincing renders combine three components: a dark or neutral base, a strong specular reflection of an environment map, and a Fresnel-weighted thin-film tint that intensifies toward silhouettes. Because the color comes from geometry and lighting, it only reads as iridescent when the form or camera moves; a still frame must still show at least three hues across the object.

## Emotional effect

Shifting rainbow surfaces signal novelty, futurism and premium technology — and also play, fashion and Y2K nostalgia. The motion-dependent color creates a sense of a living, precious object. It draws the eye harder than almost any other surface, which makes it effective for one focal object and exhausting when spread across a page. Overused, it now reads as generic "Web3 launch" or AI-startup visual language.

## Suitable contexts

Product-launch marketing heroes with one hero object, portfolio pieces for 3D artists, immersive 3D experiences, motion graphics title cards and logo reveals, event platforms for music, fashion and tech conferences, and storytelling scenes representing transformation. Works where the page has one clear focal moment and plenty of calm space around it.

## Unsuitable contexts

Dashboards, SaaS product surfaces, desktop apps and AI assistant interfaces: the constantly shifting color competes with status color, adds GPU load to tools people keep open for hours, and contradicts the calm expected of a working environment. Corporate and financial sites, where it reads as speculative. Health, legal and public-sector work. Brands with a strict color system — iridescence introduces the full spectrum and will clash with semantic brand colors.

## Implementation

**1. Pre-rendered asset (lightest and most reliable).** Render in Blender (thin-film node) or similar and ship a still AVIF or a short looping video (4–6 s, 720p, AV1/H.264, muted, `playsinline`). Provide a poster frame so LCP is the still image.

**2. CSS approximation for flat surfaces.** A conic gradient masked by the element and shifted by pointer position imitates holographic foil on cards or badges — not true 3D, but very cheap:

```css
.holo {
  --a: 0deg;
  background:
    linear-gradient(135deg, rgb(255 255 255 / .35), transparent 40%),
    conic-gradient(from var(--a), #8ff 0, #f8f 25%, #ff8 50%, #8f8 75%, #8ff 100%);
  background-blend-mode: soft-light, normal;
}
@property --a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
@media (prefers-reduced-motion: no-preference) { .holo { transition: --a .8s; } .holo:hover { --a: 120deg; } }
```

**3. Real-time WebGL/WebGPU material.** In three.js, `MeshPhysicalMaterial` exposes `iridescence`, `iridescenceIOR` (about 1.3) and `iridescenceThicknessRange` (e.g. [100, 400] nm), combined with an HDR environment map and `envMapIntensity`. Rotate the object slowly (0.1–0.3 rad/s) or tie rotation to pointer. See [[techniques/three-d-scenes]]; use `three/webgpu` with a WebGL2 fallback per [[techniques/webgpu]].

## Accessibility

Iridescent surfaces contain every hue and luminance, so text placed on them fails contrast somewhere; never put text on the object — place it on a solid or quiet area. Ensure the hero object has an accessible name if it represents the product, and `aria-hidden` if decorative. Under `prefers-reduced-motion`, stop rotation and pointer-driven color shifts and show a pre-chosen still angle. Rapidly cycling saturated color across large areas approaches red-flash territory; keep hue cycling slow (full cycle over several seconds) and the object under a quarter of the viewport when moving fast.

## Performance

This is the most expensive style family here. A three.js physical material with iridescence, an HDR environment (1–4 MB for a 2K .hdr; prefer a compressed KTX2 or prefiltered PMREM), and a transmission or bloom pass can cost 4–12 ms per frame on integrated GPUs and drains laptop batteries. Bundle cost: three.js core is roughly 150–180 KB gzipped. Mitigate: lazy-load the scene after LCP, cap DPR at 1.5, render on demand rather than continuously when the object is still, pause when off-screen, and ship the pre-rendered video to low-end devices (`navigator.hardwareConcurrency <= 4` or a failed GPU benchmark).

## Combinations

Pairs with [[styles/liquid-chrome]] for a Y2K/hyper-gloss direction (pick one as the hero material), [[styles/grainy-gradients]] for soft backgrounds that pick up two of the object's hues, and [[styles/thermal-gradients]] when the palette is aligned. Use restrained, large grotesk or geometric typography on neutral ground. Clashes with [[styles/paper-textures]], [[styles/felt-textures]], [[styles/stippled-gradients]] and [[styles/impressionist-paintings]] (synthetic gloss versus hand-made matte), and with a strict brand palette.

## Failure modes

- **Rainbow everything:** iridescent buttons, borders and text in addition to the hero object.
- **Static and flat:** a still render without visible hue shift reads as a cheap gradient.
- **Unlit material:** no environment map, so the surface looks like plastic with a gradient sticker.
- **Blank hero on slow devices:** the scene loads before any poster, leaving LCP empty for seconds.
- **Brand color loss:** semantic colors (error red, success green) become indistinguishable from the spectacle.
