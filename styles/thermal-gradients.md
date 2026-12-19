---
id: styles/thermal-gradients
type: style
title: Thermal Gradients
summary: "False-color palettes borrowed from infrared and heat-map imaging, mapped onto blurred shapes, photos or shader fields to make heat, energy and presence visible."
categories: [marketing, portfolio, event-platform, storytelling, motion-graphics, immersive-3d]
avoid: [dashboard, corporate, desktop-app, ai-assistant, saas]
intensity: [3, 5]
keywords: [thermal, thermal camera, infrared, heat map, heat vision, false color, thermal gradient]
cost: medium
role: surface
material: [atmospheric]
a11y_risk: low
conflicts: []
related: [styles/grainy-gradients, styles/blurred-photography, styles/noise-textures, disciplines/color, techniques/shader-backgrounds, techniques/image-treatment, motion/reduced-motion]
---

# Thermal Gradients

Thermal styling reuses the visual language of infrared cameras: a scalar field (heat) mapped to a high-saturation ramp — black through violet, magenta, orange, yellow to white. Applied to design it turns any luminance or distance field into something that looks measured, alive and slightly surveillant.

## Visual characteristics

- **A single ordered ramp, not a free palette.** The classic "ironbow" ramp runs deep indigo → purple → red → orange → yellow → near-white. Hue order encodes intensity, so the eye reads the brightest region as "hottest".
- **Soft, continuous fields.** Shapes have no outlines; edges are defined by temperature falloff, typically a blur radius of 40–200px or a smooth distance function.
- **Hot cores.** Each blob has a small saturated-white center and broad cooler halos, which creates strong focal points.
- **Often applied as gradient mapping to photos.** A grayscale image's luminance is remapped to the ramp, so faces and bodies glow as if photographed by an IR sensor.
- **Optional sensor artifacts**: scanlines, a coarse pixel grid, a temperature scale bar, crosshair readouts.

## Emotional effect

Thermal imagery reads as energy, body heat, urgency and hidden information made visible. It suggests that the viewer is seeing something normally invisible — useful for brands about sensing, performance, music, nightlife or climate. The saturation makes it loud; it signals intensity and youth culture rather than trust. With sensor artifacts it tips into surveillance and unease, which is powerful for storytelling about tracking or climate but hostile in a product that needs reassurance.

## Suitable contexts

- **Campaign and launch heroes** for audio, sportswear, energy drinks, gaming hardware and festivals, where heat is a metaphor for performance.
- **Event platforms** for nightlife and music events, often with audio-reactive fields.
- **Editorial storytelling** about climate, cities at night or the human body, where the false-color metaphor carries real meaning.
- **Motion graphics** title cards and transitions; the ramp gives instant energy to abstract shapes.
- **Portfolio pieces** for studios demonstrating shader work.

## Unsuitable contexts

- **Dashboards and monitoring tools.** Users will read the ramp as data even when it is decorative; worse, a real heat-map chart beside it becomes ambiguous. The ER-triage-style brief where a client asks for "animated gradients" should get a functional design, not this style.
- **Corporate, banking, insurance and healthcare product surfaces**, where saturated orange-red signals alarm.
- **AI assistants and SaaS applications**, where a hot, pulsing background competes with the content the user is working on.
- **Anything with small text on the field.** The ramp passes through mid-luminance reds where neither black nor white text reaches 4.5:1.

## Implementation

**1. CSS gradient map on a grayscale image or blurred shapes (lightest).** An SVG `feComponentTransfer` with `table` values maps luminance to the ramp.

```html
<svg width="0" height="0" aria-hidden="true">
  <filter id="thermal" color-interpolation-filters="sRGB">
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer>
      <feFuncR type="table" tableValues="0.05 0.35 0.85 1 1 1"/>
      <feFuncG type="table" tableValues="0.02 0.05 0.15 0.55 0.9 1"/>
      <feFuncB type="table" tableValues="0.15 0.55 0.45 0.05 0.2 0.95"/>
    </feComponentTransfer>
  </filter>
</svg>
<img src="portrait.jpg" alt="Runner mid-stride" style="filter:url(#thermal)">
```

Increase contrast before mapping (`feComponentTransfer` linear slope 1.3) so the image uses the full ramp.

**2. Fragment shader field.** Sum several moving Gaussian or metaball contributions into a scalar `t`, then sample a 256×1 ramp texture or evaluate a cubic polynomial palette. Add hash grain to avoid banding in the dark end. See [[techniques/shader-backgrounds]].

**3. Pre-rendered video or image.** For a hero loop, render 6–10 seconds of the field offline (see [[motion/deterministic-rendering]]) and ship a seamless AV1/H.265 loop at 720p; the soft field compresses well, typically 400–900 KB.

## Accessibility

Never place body text directly on the field; use a solid plate or confine text to the cold (near-black) region and verify contrast at its hottest point. Do not use the ramp to encode real information without a legend and a non-color cue, and ensure no decorative ramp appears adjacent to a real data heat map. Animated fields must stop under `prefers-reduced-motion` (show a single frame); flickering hot spots above 3 flashes per second are a seizure risk — keep pulses slower than 1 Hz and avoid full-field luminance swings. Red-heavy ramps are poorly differentiated for protanopes, so meaning cannot rely on red versus orange.

## Performance

The SVG filter approach runs on the CPU in most engines: about 5–20 ms for a 1600px image, recomputed whenever the element repaints, so apply it to static images only, or pre-bake the result. A full-viewport shader with 4–8 blobs costs 1–3 ms per frame on integrated GPUs at 1× DPR; render at 0.5–0.75× DPR (the field is soft) and pause with IntersectionObserver and `visibilitychange`. The video route costs network instead of GPU and is the safest on low-end mobile. A 256×1 ramp texture is negligible.

## Combinations

- **[[styles/scanline-crt]] and [[styles/pixel-mosaics]]** reinforce the sensor metaphor; use one, not both.
- **[[styles/blurred-photography]]** as the input for gradient mapping keeps the effect soft and cinematic.
- **[[styles/noise-textures]]** for grain in the dark end of the ramp.
- **[[styles/grainy-gradients]]** is the calm relative; mixing the two dilutes both.
- **Clashes with [[styles/paper-textures]], [[styles/felt-textures]] and [[styles/monochrome-landscapes]]**: physical, quiet materials contradict the emitted-light energy of thermal color.
- Typographically pair with heavy grotesques or monospaced readouts; see [[disciplines/typography]].

## Failure modes

- **Rainbow mush.** A full-spectrum ramp (blue-green-yellow-red) instead of an ordered thermal ramp; it loses the "heat" reading and looks like a 2005 weather map.
- **Everything hot.** No cold areas, so there is no focal point. Keep 50–70% of the frame in the cold third of the ramp.
- **Fake-data confusion** on product pages that also contain real charts.
- **Battery drain** from an unthrottled full-resolution shader on a static marketing page.
- **Flat input.** Gradient-mapping a low-contrast photo yields a uniform orange wash.
- **Alarm signaling** in a context where red-orange already means error.
