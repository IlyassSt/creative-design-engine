---
id: patterns/fluid-interaction-canvas
type: pattern
title: Fluid interaction canvas
summary: 'A full-bleed fluid simulation driven by the pointer or device tilt: the visitor paints light, ink or smoke across the page, and the fluid settles into a branded palette when idle, so the surface remembers the visit.'
related: [techniques/shader-backgrounds, techniques/webgpu, techniques/three-d-scenes, motion/reduced-motion, methodologies/experiential-design-engineering, patterns/procedural-material-surface]
categories: [immersive-3d, portfolio, event-platform, storytelling]
avoid: [dashboard, saas, desktop-app, mobile-app, ai-assistant, corporate, ecommerce]
intensity: [4, 5]
keywords: [fluid simulation, interactive fluid, navier stokes, velocity field, ink, smoke, pointer fluid, tilt fluid, webgl fluid, ping pong buffer]
cost: high
material: [atmospheric]
composition: full-bleed-media
motion_language: pointer-reactive
a11y_risk: medium
conflicts: [patterns/procedural-material-surface, patterns/physics-particle-sculpture]
uses: [techniques/shader-backgrounds, techniques/webgpu, motion/reduced-motion]
stack: [webgl2 framebuffers or webgpu compute, glsl or wgsl, deviceorientationevent (mobile)]
typography: 'High-contrast text on a solid or frosted panel overlaying the fluid. Never place body text directly over the fluid; contrast is unpredictable when the surface changes colour.'
assets: 'No photographs or models. The simulation is seeded from a palette (3-5 colours as vec3 uniforms) and an initial dye pattern (a gradient or a brand shape mask). A captured still for fallback.'
tradeoff: 'The most tactile web surface: the visitor feels the page respond to their hand. High GPU cost, physics that can go wrong visually, and content that must float above the chaos.'
verification: synthesized
sources: ["docs|commarts.com/project/36283/lusion (studio names flip solver as a site feature; a separate paragraph describes a fluid simulation on the About page; accelerometer on mobile)|proprietary|2026-12-25", "docs|threejsresources.com/blog/webgl-fluid-simulation (Navier-Stokes ping-pong pipeline: add forces, advect, divergence, pressure solve 20-40 Jacobi iterations, subtract gradient)|unknown|2026-12-25", "docs|discourse.threejs.org/t/full-on-webgl-studio-website/7823 (single canvas, HTML UI, Three.js, 2019)|unknown|2026-12-25", "docs|github.com/pmndrs/detect-gpu README (GPU tier detection, MIT)|MIT|2026-12-25", "own|methodologies/experiential-design-engineering (input model, quality tiers, loading sequence)|MIT|2026-12-25"]
---

# Fluid interaction canvas

## Concept and effect

The page's background is a fluid: a velocity field and a dye field, simulated in real time on the GPU. Moving the pointer (or tilting the phone) injects velocity and colour into the field. The fluid advects, diffuses and curls according to the Navier–Stokes equations (simplified for 2D, incompressible). When the visitor moves their hand, trails of colour bloom and swirl behind the cursor. When they stop, the fluid settles into slow, ambient drift, the colours blending toward the brand palette.

The effect turns the page surface into a tactile instrument. The visitor does not just look at the design; they paint it.

## Creative rationale

Choose this pattern when the brand is about expression, gesture or materiality: a creative studio, a music artist, an art exhibition, a fashion show, a conference landing page. The fluid says "this space responds to you" in a way that no static or looping background can.

It is wrong for any page where the visitor works (forms, dashboards, text-heavy content), for commerce (the fluid distracts from product evaluation), and for pages at intensity 3 or below (a fluid background at low intensity looks like an accident). It conflicts with other full-bleed surfaces ([[patterns/procedural-material-surface]], [[patterns/physics-particle-sculpture]]) because the GPU and the visitor's attention cannot hold two.

The fluid is decorative, not informational. Nothing is communicated by its motion alone; all meaning is in the text and structure above it.

## Visual anatomy

- **Simulation grid:** a 2D texture at reduced resolution (256×256 to 512×512 regardless of screen size; the fluid is smooth by nature, so low resolution looks correct). Two pairs of ping-pong framebuffers: one for the velocity field (vec2 per texel) and one for the dye/colour field (vec3 per texel). An additional pair for divergence and pressure (float per texel).
- **Pipeline per frame:** (1) splat — inject velocity and dye at the pointer position; (2) advect — move the velocity field by itself (semi-Lagrangian, bilinear lookup at `pos - vel * dt`); (3) advect dye — move the colour field by the velocity field; (4) compute divergence; (5) pressure solve — 20–40 Jacobi iterations of the Poisson equation; (6) subtract pressure gradient from velocity to enforce incompressibility; (7) apply viscosity decay (multiply velocity by 0.98–0.995 per frame to prevent eternal motion).
- **Rendering:** a full-screen quad samples the dye texture and composites it. Optionally, the velocity field is visualised as refraction (offsetting a background image or previous frame by the velocity, creating a glass-like distortion) rather than as opaque dye. A vignette and subtle noise break banding.
- **Colour palette:** dye colours are injected from a palette of 3–5 brand colours. The idle state slowly injects dye at random positions at low velocity, maintaining colour presence when the visitor is not interacting. Over time (10–20 seconds of no input), the field settles to a branded ambient state.

## Implementation

**WebGL2 path (primary).** Each pipeline stage is a full-screen fragment shader writing to a framebuffer. The pattern requires at least 6 framebuffers (velocity × 2, dye × 2, divergence, pressure), plus one more for the output composite. Use `HalfFloatType` throughout: bilinear filtering of float textures requires `OES_texture_float_linear`, which is often absent on mobile GPUs; half-float filtering (`OES_texture_half_float_linear`) is universally available in WebGL2. Rendering to half-float framebuffers requires `EXT_color_buffer_half_float` (also universal in WebGL2). Half-float precision (16-bit) is sufficient for the velocity and pressure ranges in a decorative fluid.

**WebGPU path (tier 3).** Replace the fragment-shader ping-pong with compute shaders writing to storage textures. The pressure solve can use a faster multi-grid approach (halve the grid, solve, upsample, refine) for fewer iterations.

**Pointer input.** On `pointermove`, compute the velocity delta (current position minus previous position, scaled to simulation coordinates). Splat velocity and dye in a soft circular kernel (`exp(-dist² / radius²)`) at the pointer position. The splat radius is 5–15% of the grid size; the force magnitude is proportional to the pointer speed.

**Tilt input (mobile).** Listen to `DeviceOrientationEvent` for `beta` (front–back tilt) and `gamma` (left–right tilt). Request permission on iOS (`DeviceOrientationEvent.requestPermission()`). Map tilt angles to a continuous velocity injection at the screen centre, as though gravity were tilting the fluid. Clamp to ±15° from rest so the visitor does not need dramatic motion. If permission is denied, fall back to touch input alone.

**Key parameters:**

| Parameter           | Range               | Low value             | High value                        |
| ------------------- | ------------------- | --------------------- | --------------------------------- |
| Grid resolution     | 128–512             | Blurry, cheap         | Sharp curls, expensive            |
| Jacobi iterations   | 10–40               | Faster, less accurate | Slower, cleaner incompressibility |
| Viscosity decay     | 0.95–0.999          | Quickly still         | Perpetual motion                  |
| Splat radius        | 0.02–0.15 (of grid) | Fine trails           | Broad washes                      |
| Splat force         | 0.1–5.0             | Gentle ink            | Explosive splash                  |
| Dye diffusion       | 0.0–0.01            | Sharp colour edges    | Watercolour bleed                 |
| Idle injection rate | 0–0.3 splats/frame  | Still when idle       | Always alive                      |

## Assets

No photographs, models, or external textures. The pattern is fully procedural:

- A colour palette (3–5 hex values) passed as uniforms.
- An optional initial dye mask (a brand shape rasterised to the grid at startup, so the fluid begins in a recognisable form before the visitor disturbs it).
- A pre-captured still of the fluid at a chosen moment, exported as AVIF, for the reduced-motion and tier-0 fallback.

## Motion and interaction

- **Active input:** pointer or touch movement injects velocity and dye. The fluid responds within one frame (16 ms). Trails bloom, curl and merge. Colour choice cycles through the palette based on injection angle or elapsed time.
- **Idle (no input for >3 seconds):** random low-velocity splats maintain ambient drift. The field slowly contracts toward the brand palette's dominant colour. The effect is a gentle, meditative surface that keeps the page alive without demanding attention.
- **Scroll:** the fluid section can be a pinned hero (100–200 vh of runway) or a fixed background behind scrolling content. If pinned, scroll progress can inject velocity downward (simulating a breeze that pushes the fluid as the visitor scrolls), adding a tactile connection between scroll and the surface.
- **Reduced motion:** a single still of the fluid at a composed moment. No simulation, no input response. The still is the brand's ambient palette.

## Responsive alternatives

- **Desktop (≥ 1024 px):** 512×512 grid, full pointer tracking, all pipeline stages.
- **Tablet (768–1023 px):** 256×256 grid, touch input, 20 Jacobi iterations (from 30).
- **Phone (< 768 px):** 128×128 grid, touch + optional tilt. Reduce dye resolution to `HalfFloatType`. If the device is tier 0, show the still.
- **Low-power mode (detected by sustained frame time > 20 ms):** halve the grid, reduce iterations to 10, disable the pressure solve (the fluid becomes compressible but visually acceptable for a decorative background).

## Accessibility and performance

**Accessibility.** The canvas is `aria-hidden="true"`. The fluid is decorative; screen readers see only the overlaid HTML content. No information is conveyed solely by the fluid's motion or colour. Text overlays use a solid or blurred panel (`backdrop-filter: blur(16px)` with a semi-opaque background) to guarantee contrast regardless of the fluid's state. Focus order skips the canvas entirely. The reduced-motion fallback is a static image with no animation.

**Performance.** The pipeline is entirely GPU-bound; main-thread cost is one uniform upload and one `drawArrays` call per stage. Target frame budget: under 16 ms at 512² with 30 Jacobi iterations on a tier-3 GPU; profile on target hardware to confirm. Memory: ~12 MB of GPU textures with half-float throughout (6 framebuffers × 512² × 4 channels × 2 bytes). Halving the grid to 256² reduces memory to ~3 MB.

Pause the simulation when off-screen (`IntersectionObserver`) and when the tab is hidden. On mobile, also pause when the device is locked (listen for `visibilitychange`).

## Failure modes

- **Velocity explosion.** If the splat force is too high or the pressure solve too few iterations, the velocity field diverges and produces visual noise (rapidly flickering colours). Cap velocity magnitude per texel (clamp to a max length in the advection step) and use at least 20 Jacobi iterations.
- **Colour mud.** If dye colours are too similar or diffusion is too high, everything blends to a brownish average. Use perceptually distinct palette colours (Oklch separation ≥ 40 on the hue axis) and keep diffusion near zero; the natural advection blending is enough.
- **Input lag on mobile.** Touch events on Android can arrive at 60–120 Hz but tilt events at a lower rate. Interpolate tilt between samples to avoid jerky fluid motion.
- **No WebGL2 float textures.** Extremely rare in 2026 (all major browsers support `EXT_color_buffer_float` with WebGL2), but if absent, fall back to the still. Do not attempt to simulate in 8-bit textures; the precision loss produces artifacts.
- **Battery drain.** A running fluid simulation on mobile draws significantly more power than a static page. Pause aggressively.

## Prompt fragments

When specifying a fluid interaction canvas, include:

- The palette (3–5 colours) and their emotional register (warm ink, cool fog, neon light).
- Fluid character: viscous and slow (decay 0.995, low force) or thin and splashy (decay 0.97, high force).
- Idle behaviour: still (no injection) or alive (slow random splats).
- Layer order: fluid behind all content, or fluid behind a hero image with refraction.
- Mobile input: tilt (if the brand wants a physical feel) or touch-only.

## Provenance

This pattern synthesises principles from published references and independent analysis. No proprietary code, shaders or assets are reproduced.

- **Firsthand (Lusion / CommArts):** The Communication Arts page quotes the studio naming a flip solver as a general site feature, and a separate paragraph describes "a fluid simulation at the bottom of the About Us page." The mobile version uses the accelerometer. **Inferred:** the flip solver likely powers the About-page fluid, but the text does not explicitly connect the two. The Three.js forum thread (2019) confirms the single-canvas architecture. No fluid shader code was found in the Lusion repos reviewed.
- **Independent (threejsresources.com):** A publicly available guide describes the standard Navier–Stokes ping-pong pipeline (add forces, advect, divergence, pressure solve, subtract gradient) and recommends 20–40 Jacobi iterations. License status of this guide was not verified.
- **Independent (Juejin):** A reconstruction author describes the screen fluid as a texture-trail trick rather than a full solver, which may refer to a simplified version or a different effect.
- **Inferred:** The ping-pong WebGL2 implementation, tilt input mapping, responsive grid sizing, viscosity tuning, and palette-based dye injection are our own engineering. The pipeline follows the standard Jos Stam "Stable Fluids" (1999) approach, which is a published and widely-implemented algorithm.
