---
id: styles/scanline-crt
type: style
title: Scanline CRT
summary: "Horizontal scanlines, phosphor glow, screen curvature and occasional flicker that evoke cathode-ray monitors and analog video; potent nostalgia that carries real photosensitivity risk if flicker is animated."
categories: [marketing, portfolio, event-platform, motion-graphics, storytelling, immersive-3d]
avoid: [dashboard, saas, corporate, ecommerce, ai-assistant]
intensity: [2, 5]
keywords: [crt, scanlines, retro monitor, vhs, analog video, phosphor, terminal glow, vintage screen, broadcast]
cost: medium
role: texture
material: [digital-retro]
a11y_risk: high
conflicts: [styles/impressionist-paintings, styles/paper-textures]
related: [styles/ascii-art, styles/dot-matrix, styles/pixel-mosaics, styles/lens-distortion, styles/noise-textures, techniques/shader-backgrounds, motion/reduced-motion, disciplines/accessibility]
---

# Scanline CRT

## Visual characteristics

A cathode-ray tube draws the image line by line, leaving dark gaps between lines, so the core cue is **horizontal scanlines**: alternating bright and dim rows with a period of 2–4 screen px. Supporting cues, in order of subtlety: **phosphor glow** (bloom around bright elements, especially green or amber), **shadow mask or aperture grille** (fine RGB triads visible up close), **barrel curvature** with rounded corners and vignette, **chromatic fringing**, and **temporal artifacts** — rolling hum bars, flicker, VHS tracking noise. Authentic CRT imagery is slightly soft, not pixel-sharp. Restraint matters: scanlines at 10–20% darkness read as texture; at 50%+ they halve brightness and dominate.

## Emotional effect

CRT cues trigger nostalgia for arcade games, early computers, late-night television and VHS tapes. They read as retro, analog and slightly eerie — surveillance footage, lost broadcasts, found media. Green-phosphor terminals signal hacker culture; warm VHS signals home video and memory. The effect is emotionally strong and culturally specific, which makes it vivid for a concept and tiring for prolonged use.

## Suitable contexts

Game and indie-game marketing, retro-themed campaign sites, portfolios of motion designers and creative coders, event platforms for music, gaming and film festivals, motion graphics (broadcast-styled titles, music videos), storytelling pieces about media history or found footage, and immersive 3D scenes where a CRT is an in-world object.

## Unsuitable contexts

Dashboards and SaaS products: scanlines reduce text contrast and make values harder to read, and flicker in a tool used for hours is fatiguing. Corporate, ecommerce and AI assistant interfaces, where it reads as a gimmick and degrades product imagery or conversational text. Any context with an audience likely to include people with photosensitive epilepsy and no way to turn the effect off.

## Implementation

**1. CSS overlay (lightest, static scanlines).** A repeating gradient on a pseudo-element; no flicker, no runtime cost after paint:

```css
.crt { position: relative; background: #0a0d0a; color: #b6ffb0; text-shadow: 0 0 6px rgb(120 255 140 / .45); }
.crt::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(to bottom, rgb(0 0 0 / .18) 0 1px, transparent 1px 3px),
              radial-gradient(ellipse at center, transparent 60%, rgb(0 0 0 / .45));
}
```

Use device-pixel-aware periods (3 CSS px is safe); 1 px lines on fractional DPR cause moiré.

**2. Fragment shader post-process.** For canvas, video or 3D content: barrel distortion on `uv`, `sin(uv.y * lines * PI)` scanline modulation, a slight horizontal RGB offset, bloom from a blurred copy, and optional noise. See [[techniques/shader-backgrounds]]; curvature overlaps with [[styles/lens-distortion]].

**3. Pre-rendered or deterministic video.** For motion pieces, apply CRT treatment in the render pipeline ([[motion/deterministic-rendering]]) so artifacts are consistent and reviewable frame by frame.

## Accessibility

Photosensitivity is the primary risk. Flicker, rolling bars and brightness pulsing must stay below 3 flashes per second across any area larger than roughly a quarter of a 10° visual field (WCAG 2.3.1); safest is no full-screen flicker at all. Under `prefers-reduced-motion: reduce`, remove flicker, rolling bars and jitter entirely and keep only static scanlines — or remove scanlines too ([[motion/reduced-motion]]). Scanlines reduce average text luminance by their coverage; with 18% dark lines over one third of rows, contrast drops about 6%, so verify text after the overlay, not before. Glow (`text-shadow`) blurs letter edges; keep body text unglowed and above 4.5:1. Provide a visible toggle to turn the effect off on content-heavy pages. Never apply curvature to interactive text, since visual positions shift from hit targets.

## Performance

The CSS overlay is a single composited layer: effectively free when static. Animating the overlay's `background-position` to make lines roll forces repaints of a full-screen layer — 1–3 ms per frame on mobile; use `transform: translateY` on an oversized pseudo-element instead. A full-screen shader with bloom needs one extra blur pass at half resolution: 1–3 ms on integrated GPUs, plus the cost of rendering DOM content to a texture if applied to HTML (avoid; apply to canvas/video only). Large `text-shadow` glow on many elements increases paint cost during scroll.

## Combinations

Pairs with [[styles/ascii-art]] and [[styles/dot-matrix]] for terminal and signage concepts, [[styles/pixel-mosaics]] for game nostalgia, [[styles/noise-textures]] for analog grain, and [[styles/lens-distortion]] for curvature. Monospace type and a single phosphor color hold it together. Clashes with [[styles/cloudy-skies]], [[styles/impressionist-paintings]] and [[styles/felt-textures]] (organic softness against an electronic artifact) and with [[styles/iridescent-3d]], which reads as contemporary 3D and breaks the period illusion.

## Failure modes

- **Seizure-risk flicker:** full-screen brightness flicker at 8–15 Hz, the most dangerous configuration.
- **Moiré scanlines:** 1–2 px line periods on fractional zoom or DPR.
- **Halved contrast:** dark, dense scanlines over body text.
- **Everything glows:** text-shadow bloom on all copy, reducing legibility and adding paint cost.
- **Costume without concept:** CRT overlay on a modern layout with no narrative reason, reading as a filter.
