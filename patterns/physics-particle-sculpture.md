---
id: patterns/physics-particle-sculpture
type: pattern
title: Physics-particle sculpture
summary: "Thousands of GPU-driven particles confined to a signed-distance-field surface form a brand shape that breathes, reacts to the pointer and dissolves on transition, so the geometry itself is the identity."
related: [techniques/three-d-scenes, techniques/webgpu, techniques/shader-backgrounds, motion/camera-language, motion/reduced-motion, methodologies/experiential-design-engineering, patterns/procedural-material-surface]
categories: [immersive-3d, portfolio, event-platform]
avoid: [dashboard, saas, desktop-app, mobile-app, ai-assistant, corporate]
intensity: [4, 5]
keywords: [gpu particles, particle system, sdf, signed distance field, curl noise, brand geometry, physics particles, particle sculpture, fbo particles, compute particles]
cost: high
material: [metal-chrome, atmospheric]
composition: object-centred
motion_language: pointer-reactive
a11y_risk: high
conflicts: [patterns/procedural-material-surface, patterns/voice-reactive-surface]
uses: [techniques/three-d-scenes, techniques/webgpu, techniques/shader-backgrounds, motion/camera-language, motion/reduced-motion]
stack: [three.js gpucomputationrenderer or webgpu compute, glsl or wgsl, draco for base mesh, detect-gpu for tiering]
typography: "Title and body text sit on a solid or blurred panel outside the particle field. No text is placed over moving particles; contrast against a shifting cloud is unmeasurable."
assets: "A base mesh (the brand shape) in .glb with normals; the SDF is derived at runtime or baked as a 3D texture. No photographs. Particle sprites are procedural (circles or soft dots)."
tradeoff: "The most distinctive brand hero on the web: the shape lives and breathes. Expensive to run, inaccessible without a fallback, and easy to do badly (too many particles, too fast, too random)."
verification: synthesized
sources: ["docs|experiments.withgoogle.com/surface-floater (SDF + curl noise physics system surrounding a 3D model, by Edan Kwan / Lusion, 2018)|proprietary|2026-12-25", "docs|experiments.withgoogle.com/particle-love (SDF particle physics with real-time metaball rendering, by Edan Kwan)|proprietary|2026-12-25", "docs|commarts.com/project/36283/lusion (studio names flip solver, ray marching, accelerometer)|proprietary|2026-12-25", "docs|discourse.threejs.org/t/full-on-webgl-studio-website/7823 (single background canvas, HTML UI, Three.js, 2019)|unknown|2026-12-25", "docs|github.com/pmndrs/detect-gpu README (GPU tier 0-3 by benchmark fps)|MIT|2026-12-25", "own|methodologies/experiential-design-engineering (quality tiers, governor, input model)|MIT|2026-12-25"]
---

# Physics-particle sculpture

## Concept and effect

A cloud of particles — tens of thousands on a capable GPU — flows around and across the surface of a shape. The shape is the brand's mark, product silhouette, or a letterform. Particles are not scattered randomly; a signed distance field (SDF) derived from the mesh confines them to its surface, and curl noise gives them coherent, non-divergent motion along that surface. The result is a shape that appears to be made of living matter: smoke, sparks, light, or liquid metal hugging a form the viewer recognises.

The pointer pushes or attracts particles locally, so the visitor can touch the shape and watch it reform. On idle, the particles drift in a slow ambient loop. On a state transition (scroll past, click elsewhere), the SDF fades and the particles scatter into free fall before the next scene claims them.

The shape is the hero. It replaces a product photograph or a logo lockup. Because it is generated, it fills any aspect ratio, scales to any resolution, and cannot be screenshotted in a way that captures the motion.

## Creative rationale

Choose this pattern when the brand identity is spatial and the visit is an event: a product launch, a studio portfolio, a conference site, a creative agency homepage. The particle sculpture says "we build things" in a way that a gradient or a video loop does not, because it is built live in front of the visitor.

It is wrong for content-heavy pages, for products where the visitor needs to read and compare (shops, SaaS, documentation), and for any page at intensity 3 or below. It is also wrong when the shape does not carry meaning: particles orbiting a generic sphere are a demo, not a design. The shape must be the brand or the product.

Do not combine with another full-bleed animated surface ([[patterns/procedural-material-surface]], [[patterns/voice-reactive-surface]]); the GPU budget and the visitor's attention cannot sustain two. Place it as a single hero, followed by calm, text-driven sections.

## Visual anatomy

- **SDF source mesh:** a low-to-mid-poly model (1k–10k faces) of the brand shape, loaded as a `.glb`. The SDF is computed at load time by sampling the mesh's signed distance on a 3D grid (64³ to 128³, stored as a `DataTexture3D` in WebGL2 or a `StorageTexture` in WebGPU). Alternatively, for simple shapes, write the SDF analytically (sphere, torus, rounded box, CSG operations).
- **Particle buffer:** 50k–200k particles stored in ping-pong framebuffers (WebGL2 `GPUComputationRenderer`) or storage buffers (WebGPU compute). Each particle has position (vec3), velocity (vec3), lifetime (float), and a random seed (float) for variation.
- **Curl-noise advection:** each frame, the compute pass samples the SDF at the particle's position, computes a confinement force toward the surface (proportional to the signed distance, like a spring), and adds curl noise for tangential drift. The curl of a 3D noise field is divergence-free, so particles neither clump nor scatter. Noise frequency controls scale: low frequency = broad flows, high frequency = turbulence.
- **Pointer interaction:** the pointer's screen-space position is unprojected to a ray in world space. Particles within a radius of the ray receive a radial force (repulsion or attraction, configurable). The force decays with distance² and is capped to prevent ejection.
- **Rendering:** each particle is drawn as a point sprite (a soft circle, `gl_PointSize` scaled by distance) or a small billboard quad. Colour is mapped from lifetime or surface normal (from the SDF gradient). Additive blending for sparks and light; alpha blending for smoke or mist. Optionally, draw connecting lines between nearby particles for a mesh-like look.
- **Background:** dark or blurred, never competing. A subtle vignette or atmospheric fog frames the sculpture.

## Implementation

The implementation splits into two paths by GPU capability:

**WebGPU path (tier 3).** A compute shader updates all particles in one dispatch. Storage buffers hold positions and velocities; the SDF is a 3D texture sampled in the compute pass. Rendering uses instanced quads or a custom vertex shader that reads particle positions from the storage buffer.

**WebGL2 path (tier 1–2).** `GPUComputationRenderer` from three.js addons manages two render targets (position and velocity). A fragment shader per target computes the update. Each texel represents one particle. The SDF is a `DataTexture3D` sampled with `texture(sdfTex, pos)` in the fragment shader. Rendering uses `THREE.Points` with a custom `ShaderMaterial` that reads from the position texture.

**Tier 0 fallback.** A static image of the sculpture (rendered at build time or captured once) with alt text describing the brand shape.

**Key parameters and their effect:**

| Parameter | Range | Low value | High value |
|---|---|---|---|
| Particle count | 10k–200k | Sparse, legible | Dense, solid-looking |
| Curl noise frequency | 0.5–4.0 | Broad, calm flows | Turbulent, chaotic |
| Curl noise speed | 0.01–0.2 | Still, meditative | Restless, energetic |
| Confinement stiffness | 0.5–5.0 | Loose halo around shape | Tight skin on surface |
| Pointer radius | 50–300 px | Precise, surgical | Broad, gestural |
| Pointer force | 0.1–2.0 | Gentle ripple | Explosive scatter |
| Point size | 1–6 px | Sand, dust | Orbs, blobs |

**Curl noise pseudocode (GLSL):**

```glsl
vec3 curlNoise(vec3 p, float freq, float time) {
  float e = 0.001;
  vec3 dx = vec3(e, 0.0, 0.0);
  vec3 dy = vec3(0.0, e, 0.0);
  vec3 dz = vec3(0.0, 0.0, e);
  vec3 pf = p * freq + time;
  // Three decorrelated noise fields (offset seeds) prevent planar collapse.
  vec3 off1 = vec3(31.416, 47.853, 12.679);
  vec3 off2 = vec3(89.213, 15.647, 63.721);
  float n1a = snoise(pf + dy + off1) - snoise(pf - dy + off1);
  float n1b = snoise(pf + dz + off2) - snoise(pf - dz + off2);
  float n2a = snoise(pf + dz)        - snoise(pf - dz);
  float n2b = snoise(pf + dx + off1) - snoise(pf - dx + off1);
  float n3a = snoise(pf + dx + off2) - snoise(pf - dx + off2);
  float n3b = snoise(pf + dy)        - snoise(pf - dy);
  return vec3(n1a - n1b, n2a - n2b, n3a - n3b) / (2.0 * e);
}
```

**SDF confinement:**

```glsl
float dist = texture(sdfTex, (pos - sdfOrigin) / sdfScale).r;
vec3 grad = normalize(vec3(
  texture(sdfTex, (pos + dx - sdfOrigin) / sdfScale).r - dist,
  texture(sdfTex, (pos + dy - sdfOrigin) / sdfScale).r - dist,
  texture(sdfTex, (pos + dz - sdfOrigin) / sdfScale).r - dist
));
vec3 confinement = -grad * dist * stiffness;
```

## Assets

- Base mesh in `.glb`, Draco-compressed, under 200 KB. Normals and topology matter more than polycount; the SDF is computed from the mesh.
- No textures required beyond the computed SDF. Optionally, a matcap or environment map (256² KTX2) for metallic particle shading.
- A pre-rendered still of the sculpture for the tier-0 fallback and `prefers-reduced-motion`, exported as a single AVIF.

## Motion and interaction

- **Idle:** curl noise drifts particles along the surface at a slow base speed (0.02–0.05 units/frame). The camera holds still or performs a barely perceptible orbit (< 1° per second). No abrupt changes.
- **Pointer hover:** particles near the pointer ray receive a radial force. The deformation is local and smooth; the shape reforms within 1–2 seconds after the pointer moves away.
- **Scroll transition:** when the visitor scrolls past the section, the SDF confinement stiffness ramps to zero over 60–100 vh of scroll, and gravity takes over. Particles drift downward and fade out by distance from the original centre. The effect reads as "the shape releases its matter."
- **State enter:** on first view or return, particles start scattered and converge on the SDF surface over 1.5–3 seconds. Stagger arrival by particle index for a "forming" effect, not an instant pop.
- **Reduced motion:** a single composed still of the fully formed sculpture, with no particle movement, no pointer interaction, and no ambient drift.

## Responsive alternatives

- **Desktop (≥ 1024 px):** full particle count, pointer interaction, orbit camera.
- **Tablet (768–1023 px):** 50% particle count, pointer interaction (touch-move), fixed camera.
- **Phone (< 768 px):** 25% particle count or a 2D projected version (particles in screen space around a silhouette, using canvas 2D or a 2D shader). Touch interaction optional. If the device is tier 0 or 1, show the static fallback.
- **Tilt on mobile:** if `DeviceOrientationEvent` is available (and permitted), map device beta/gamma to a subtle camera offset (±3° from centre), so the sculpture appears to have physical presence. If denied, the camera stays fixed.

## Accessibility and performance

**Accessibility.** The particle canvas is `aria-hidden="true"`. The brand shape's meaning is conveyed by adjacent text (the brand name and tagline in HTML, not inside the canvas). The tier-0 fallback image has descriptive alt text. Focus never enters the canvas; the next focusable element after the hero is the page's primary CTA or navigation. Pointer interaction is decorative and has no informational consequence; nothing is revealed only by hovering.

**Performance.** Target frame budget: under 8 ms at tier 3 on a laptop with a discrete GPU at 1080p, under 12 ms at tier 2. Actual timings depend on the GPU and must be measured, not assumed. The SDF 3D texture is the largest GPU allocation (~8 MB at 128³ R32F, ~1 MB at 64³); particle buffers are ~6 MB at 100k particles × 8 floats × 4 bytes. Use `R16F` for the SDF when half-float precision suffices. Main-thread cost is near zero (one uniform upload per frame). Note: `OES_texture_float_linear` may be absent on mobile GPUs; prefer `R16F` with explicit nearest-neighbour sampling and manual bilinear interpolation in the shader if needed.

Pause the simulation when the section is not visible (`IntersectionObserver`) and when the tab is hidden (`visibilitychange`). Release the WebGL context on route changes in a SPA.

## Failure modes

- **Too many particles, too fast.** Looks like a screensaver or a particle physics demo, not a brand. Keep the particle count just high enough to read the shape, and the noise speed low enough to feel deliberate.
- **Shape not recognisable.** If the SDF is too coarse or the confinement too loose, the cloud is abstract mush. Test by showing the still to someone who has not seen the mesh: can they name the shape?
- **Pointer force too strong.** Particles fly off-screen and the shape empties. Cap the force and add drag so particles always return.
- **No fallback.** On a phone without WebGL2 (rare in 2026 but possible), the visitor sees a black rectangle. Always serve the static fallback at tier 0.
- **Battery drain.** A continuously running GPU compute pass on mobile drains battery even when the visitor is reading below the fold. Pause aggressively.
- **Context loss.** `webglcontextlost` fires under memory pressure. Catch it, show the fallback image, and optionally attempt restoration after a delay.

## Prompt fragments

When specifying a physics-particle sculpture, include in the prompt:
- The brand shape (product, logo, letterform) and its `.glb` asset path.
- Particle character: sparks (additive, warm colours), mist (alpha, cool), liquid metal (high confinement, metallic shading), sand (small, gravity-biased).
- Idle mood: meditative (low noise speed, 0.02) or restless (higher speed, 0.1).
- Pointer behaviour: repel (the visitor disturbs the shape) or attract (the visitor draws particles toward the cursor).
- Transition: scatter on scroll, morph into the next shape, or freeze into a still.

## Provenance

This pattern synthesises principles from multiple sources. No proprietary code, shaders, or assets from any source are reproduced.

- **Firsthand (Lusion / Edan Kwan):** Surface Floater (2018) demonstrated SDF-confined curl-noise particles surrounding a 3D model, published as a Google Experiment. Particle Love demonstrated SDF particle physics with real-time metaball rendering. The studio's Communication Arts page (undated, describes the third version of the studio site) names a flip solver for fluid dynamics and ray marching for 3D scenes. The Three.js forum thread (2019) confirms the single-canvas + HTML architecture.
- **Firsthand (Lusion open source):** WebGL-Scroll-Sync (MIT, 2025) demonstrates canvas-DOM sync. ORYZO-1 (MIT) is an unrelated satirical project. Edan Kwan's personal GitHub includes Icicle-Bubbles (MIT), a particle experiment; production Lusion site shaders are not published in the repos reviewed.
- **Independent:** A Juejin tutorial reconstructs the screen fluid as a texture-trail trick (ping-pong render targets), which may describe a different effect from the About-page fluid. An unaffiliated reconstruction repo (EchoXigua/webgl-motion-lab) studies Lusion effects but states it is unaffiliated and assets are not reusable.
- **Inferred:** The curl-noise confinement technique, quality-tier governor, and responsive particle-count scaling are our own engineering based on the observed principles. The GLSL pseudocode is original. Curl noise follows Bridson et al., "Curl-Noise for Procedural Fluid Flow" (2007, public paper). SDF computation from a mesh is a standard computer-graphics technique (voxelise and compute signed distance per cell).
