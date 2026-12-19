---
id: styles/felt-textures
type: style
title: Felt Textures
summary: "Soft, fibrous, matte surfaces modeled on wool felt and fabric, giving shapes and scenes a handmade, toy-like, tactile warmth with soft edges and muted color."
categories: [ecommerce, portfolio, storytelling, marketing, motion-graphics, event-platform]
avoid: [dashboard, corporate, saas, desktop-app, ai-assistant]
intensity: [2, 4]
keywords: [felt, fabric, wool, textile, fuzzy, stop motion, handmade, craft, tactile]
cost: low
role: surface
material: [craft, natural]
a11y_risk: low
conflicts: []
related: [styles/paper-textures, styles/noise-textures, styles/grass-textures, techniques/three-d-scenes, techniques/image-treatment, disciplines/color]
---

# Felt Textures

Felt is pressed wool: a dense matte surface of tangled fibers with soft, slightly frayed edges. As a style it makes digital shapes look cut from fabric — the world of craft tables, stop-motion animation and children's picture books — and is one of the most direct ways to signal "made by hand" on screen.

## Visual characteristics

- **Fibrous micro-texture.** Short, randomly oriented fibers at 1–3px, visible as directional noise rather than round grain.
- **Fuzzy silhouettes.** Edges are not anti-aliased cleanly; stray fibers break the outline by 1–4px.
- **Matte, low-gloss lighting.** No specular highlights; shading is soft and broad, with ambient occlusion where pieces overlap.
- **Layered cut-outs.** Shapes stack like appliqué with soft drop shadows (blur 6–16px, low opacity) showing thickness of 1–3mm at scene scale.
- **Muted, dyed palette.** Saturation sits lower than digital primaries; colors look like dyed wool — mustard, rust, forest, dusty pink, felt gray.
- **Stitching details** — dashed running stitches along edges — as an optional cue.

## Emotional effect

Felt feels safe, warm, childlike and patient. It recalls toys, crafts, stop-motion films and winter. It lowers perceived stakes, which makes it effective for onboarding friendly consumer products, family brands and seasonal campaigns. It also signals labor and care: a felt scene implies someone made it. In serious or high-stakes contexts it can read as infantilizing or unserious.

## Suitable contexts

- **Ecommerce for handmade goods, toys, kids' products, homeware and seasonal gifts.**
- **Campaign storytelling** — holiday campaigns, charity appeals, explainers aimed at families.
- **Motion graphics** in stop-motion style (frames held for 2 frames at 24fps), title cards and mascots.
- **Portfolios** of illustrators, set designers and 3D artists.
- **Event platforms** for craft fairs, children's festivals and community events.
- **Empty states and illustrations** in consumer mobile apps, used sparingly.

## Unsuitable contexts

- **Dashboards, SaaS tools, desktop applications and AI assistants**: fuzzy edges and decorative texture undermine precision and add noise to working surfaces.
- **Corporate, financial, legal and medical contexts**, where toy-like softness reads as unserious.
- **UI controls themselves**: buttons and inputs with fuzzy edges have unclear boundaries and weaker focus visibility.
- **Fast-paced or high-tech brands** where tactility contradicts the message.

## Implementation

**1. SVG filter on vector shapes (lightest).** Roughen the edge with displacement and add fiber texture with directional turbulence.

```html
<svg width="0" height="0" aria-hidden="true">
  <filter id="felt" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9 0.35" numOctaves="3" seed="4" result="fibers"/>
    <feDisplacementMap in="SourceGraphic" in2="fibers" scale="4" result="fuzzy"/>
    <feColorMatrix in="fibers" type="saturate" values="0" result="mono"/>
    <feComposite in="mono" in2="fuzzy" operator="in" result="tex"/>
    <feBlend in="tex" in2="fuzzy" mode="multiply"/>
  </filter>
</svg>
<svg viewBox="0 0 200 200" role="img" aria-label="Felt star ornament">
  <path filter="url(#felt)" fill="#c9783f" d="M100 15l24 58 61 4-47 39 15 60-53-33-53 33 15-60-47-39 61-4z"/>
</svg>
```

The anisotropic `baseFrequency` (0.9 0.35) gives fibers a slight direction, which is what separates felt from generic noise.

**2. 3D with fiber materials.** In three.js, use a rough (roughness 0.9–1.0) material with a sheen term (`MeshPhysicalMaterial.sheen`) and a fiber normal map, plus soft area lighting. Shell texturing (8–16 offset shells with alpha noise) adds visible fuzz on silhouettes. See [[techniques/three-d-scenes]].

**3. Photographed or scanned felt.** Photograph real felt swatches flat under diffuse light, make them tileable (512px), and use as `background-image` fills or masks for vector shapes. The most authentic result and cheap at runtime.

## Accessibility

Fuzzy edges reduce the perceived boundary of shapes, so never apply the effect to interactive controls or focus indicators. Text should sit on clean surfaces or large flat felt areas with measured 4.5:1 contrast; felt's muted palette often lands in mid-luminance, so check carefully. Stop-motion animation must respect `prefers-reduced-motion` — the deliberate frame jitter is exactly the kind of persistent motion that bothers sensitive users. Illustrations that convey meaning need alt text; purely decorative scenes get empty alt.

## Performance

The SVG filter above runs on the CPU for every repaint of the filtered element: roughly 2–6 ms for a 400px shape, 15–40 ms for a full-screen scene. Use it on small illustrations or rasterize once to an image. Tiled photographic textures cost 30–80 KB per 512px WebP swatch and nothing at runtime. Shell-textured 3D fuzz multiplies fragment work by the shell count (12 shells is roughly 12× overdraw on the silhouette), so reserve it for hero objects.

## Combinations

- **[[styles/paper-textures]]**: paper cut-outs and felt share a craft vocabulary; mixed carefully they suggest a collage table.
- **[[styles/grass-textures]]**: felt or fuzzy grass in a stylized toy world.
- **[[styles/noise-textures]]**: unnecessary — felt already contains grain.
- **Clashes with [[styles/liquid-chrome]], [[styles/iridescent-3d]] and [[styles/blueprint-grids]]**: gloss and precision against fiber undermine both.
- **Clashes with [[styles/scanline-crt]]**: screen artifacts contradict the handmade object.

## Failure modes

- **Generic noise mistaken for felt.** Isotropic grain without fibers or edge fuzz just looks dirty.
- **Over-saturated digital color** that breaks the dyed-wool reading.
- **Felt UI controls** with blurry boundaries and invisible focus.
- **Uniform shadows** that ignore layering order, flattening the appliqué depth.
- **Full-screen live filters** causing slow scrolling on phones.
- **Tone mismatch**: felt mascots in a context where users expect seriousness, such as billing errors.
