# Lusion research notes — 2026-12-25

Study of Lusion as a creative technology reference for the Experiential Design Engineering discipline.

## Sources consulted

| Source | Type | Access | Key findings |
|---|---|---|---|
| lusion.co | Homepage | Fetched | 12 projects; disciplines: 3D, motion, animation, AR, web3, game design; "scroll to explore" navigation |
| labs.lusion.co | Labs | Fetched (second attempt) | Experiment gallery; staged via creative learn |
| tympanus.net/codrops/…/lusion-… | Article | Robots.txt refused | Codrops blocked for Claude agents; recorded in staging |
| commarts.com/project/36283/lusion | Award page | Fetched | Firsthand studio comments: flip solver for fluids, ray marching, ray tracing; accelerometer on mobile; async loading and compression |
| discourse.threejs.org/t/…/7823 | Forum thread (2019) | Fetched | Confirmed: single background WebGL canvas, HTML for all UI/text; Three.js; no shader code shared |
| experiments.withgoogle.com/surface-floater | Google Experiments | Fetched | SDF + curl noise physics system surrounding a 3D model (2018) |
| experiments.withgoogle.com/particle-love | Google Experiments | Fetched | SDF particle physics, real-time metaball rendering, multi-directional motion blur |
| github.com/lusionltd/WebGL-Scroll-Sync | Repo README (MIT) | Fetched via gh + raw | Canvas position:absolute + per-frame offset; padding mitigates clipping; not contributions-open |
| github.com/lusionltd/ORYZO-1 | Repo (MIT) | gh API | Satirical AI coaster project; open-weight model |
| github.com/edankwan (30 repos) | Profile | gh API | Personal experiments: WebGL, physics, IBL converter, ibl-converter (MIT), PerspectiveTransform.js, pixi-custom; no Lusion production code found in the first 30 repos reviewed |
| github.com/pmndrs/detect-gpu | README (MIT) | Fetched | GPU tier detection: tier 0–3 based on benchmark fps; gfxbench data stopped Dec 2025; API: getGPUTier() |
| threejsresources.com/blog/webgl-fluid-simulation | Blog post | Not verified firsthand | Navier-Stokes ping-pong pipeline guide; license not verified |
| Juejin (Chinese tech blog) | Reconstruction article | Via web search | Claims the screen fluid is a texture-trail trick, not a full solver |

## Technical findings (by topic)

### Physics-driven visual compositions
- **Firsthand (CommArts):** Lusion studio names a flip solver as a general site feature. A separate paragraph describes "a fluid simulation at the bottom of the About Us page." **Inferred:** the flip solver likely powers the About-page fluid, but the text does not explicitly connect the two.
- **Firsthand (Google Experiments):** Surface Floater (2018) uses signed distance fields and curl noise to create a physics system where particles are confined to the implicit surface of a 3D model. Particle Love uses SDF particle physics with Leap Motion input.
- **Independent analysis (Juejin article):** A reconstruction author claims the screen fluid effect is a texture-trail trick using ping-pong render targets, not a full fluid solver. This may describe a different effect or a different version of the site.
- **Inferred:** The two claims (flip solver vs. texture trick) may describe different effects: the About page fluid (flip solver, stated by studio) vs. the screen-space trail effect (texture, reverse-engineered by third party). They should not be merged.

### Single-canvas architecture with HTML UI
- **Firsthand (Three.js forum, 2019):** Edan Kwan confirmed the site uses one WebGL canvas for all background visuals, with ordinary HTML for text and UI elements.
- **Firsthand (WebGL-Scroll-Sync, 2025):** The MIT repo demonstrates position:absolute canvas with per-frame scroll offset. The README acknowledges the rAF/scroll-thread desync problem and calls the solution "good enough." Mitigations: vertical padding (25% top/bottom in demo) or framebuffer + edge blending.

### Baked simulations and vertex animation textures
- **Search snippet (Three.js forum):** A forum post mentions Houdini VAT 3.0 ported to WGSL for WebGPU playback. We did not read the full post or inspect the code.
- **Search snippet (three-vat repo):** Repo exists on GitHub but the main README returned 404; we have not inspected the library.
- **Search snippet (Babylon.js docs):** Babylon.js has a built-in VertexAnimationBaker class. Data layout (from search result): each texel holds a vertex position (R=X, G=Y, B=Z) at one frame. Not verified firsthand.
- **Search snippet (OpenVAT/Blender):** A Blender add-on exports VAT; axis mapping note (from search): sample as xzy for Three.js (Y-up vs Z-up). Not verified firsthand.

### Adaptive graphics quality
- **Firsthand (detect-gpu README, MIT):** @pmndrs/detect-gpu classifies GPUs into tiers 0–3 by benchmark fps. Tier 0: no WebGL or blocklisted. Benchmark data from gfxbench.com (stopped updating Dec 2025). README fetched and read directly.
- **Independent (Three.js forum):** Runtime governors should use smoothed frame-time averages, not single-frame spikes. Apple GPUs report as generic "Apple GPU" with coarse data. Compile-time stalls should be filtered.
- **Inferred:** Recommended stack: startup tier from detect-gpu, then a hysteresis-based runtime governor that scales pixel ratio and LOD.

### Progressive asset loading
- **Search snippet (Needle gltf-progressive):** 56 MB asset → 300 KB initial + 8 MB streamed. Draco for meshes, KTX2/Basis for textures, streaming layer on top. Source: web search result, not inspected firsthand.
- **Search snippet (Cesium blog):** Draco decoder has one-time WASM setup cost, then faster streaming. Source: web search result, not inspected firsthand.
- **Firsthand (CommArts):** Lusion names "asynchronous loading and data compression" as their performance strategy.

### Sensor-driven interactions
- **Firsthand (CommArts):** Mobile version uses the accelerometer for interaction (tilting the device).
- **Inferred:** DeviceOrientationEvent requires user gesture permission on iOS. Fallback to pointer on desktop, static on denied.

### Ray marching
- **Firsthand (CommArts):** Lusion studio names ray marching for real-time 3D scenes and ray tracing for lighting/reflections.
- **Search snippet (Codrops tutorials):** TSL-based ray marching in Three.js for metaball shapes; SDF operations (smooth union, subtraction). Note: the Codrops article about Lusion was blocked by robots.txt; this information comes from web search results about other Codrops content.

### Creative philosophy (from Codrops, via web search summaries — article itself refused by robots)
- Build from scratch; each project gets its own system.
- Monthly internal experiments via Labs.
- Output ranges from "polished and cinematic" to "weird on purpose."
- Parallel learning, designing, and building under tight deadlines.

## Coverage table

| Research topic | Existing modules | Verdict |
|---|---|---|
| Physics-driven visual compositions | techniques/three-d-scenes, techniques/webgpu | GAP: no pattern for physics-driven brand visuals |
| Real-time 3D storytelling | patterns/pinned-cinematic-stage (2D layers) | GAP: no 3D environment storytelling |
| Spatial scroll choreography | motion/scroll-choreography | COVERED |
| Cinematic camera paths | motion/camera-language | COVERED |
| Hybrid offline/real-time rendering | motion/deterministic-rendering | COVERED (extends to VAT concept) |
| Baked simulations / VAT | (none) | GAP |
| Interactive fluid simulations | techniques/shader-backgrounds (fragment only) | GAP |
| Procedural geometry and materials | patterns/procedural-material-surface (2D) | EXTEND: 3D procedural geometry is new |
| Environmental storytelling | (none for 3D) | GAP |
| Seamless scene transformations | motion/shape-morphing (2D) | GAP for 3D transitions |
| Interactive brand geometry | patterns/configurator-world-shift (product variants) | GAP for SDF/particle shapes |
| Sensor-driven interactions | (none) | GAP |
| Adaptive graphics quality | techniques/three-d-scenes (mentions DPR) | GAP for systematic tier management |
| Asset compression / progressive loading | techniques/three-d-scenes (mentions Draco) | EXTEND: brief mention only |

## Proposed additions

### Methodology
- **Experiential Design Engineering** — complements Visual Specification Engineering (what it looks like) and Procedural Motion Engineering (how it moves through time) with the discipline of building interactive 3D environments that respond to input, adapt to hardware, and degrade gracefully.

### Patterns (3)
1. **Physics-particle sculpture** — GPU particles confined to an SDF surface; the shape IS the brand. Covers: physics-driven compositions, interactive brand geometry.
2. **Fluid interaction canvas** — pointer/tilt-driven fluid field as a full-bleed creative surface. Covers: interactive fluids, sensor-driven input.
3. **Scroll-driven 3D journey** — scroll controls a camera path through a 3D environment; scenes transform seamlessly. Covers: real-time 3D storytelling, environmental storytelling, scene transformations.

### Experiments (2)
1. Baked simulation playback — mass-spring system computed at load time in JavaScript, stored as a VAT, vertex shader plays back, scrubbable.
2. Pointer field with quality governor — hysteresis-based tier scaling measuring work time, keyboard alternative and static fallback.

## Evidence classification

Each Provenance section in the patterns will label claims:
- **Firsthand**: stated by Lusion in their own publications or code
- **Independent**: third-party analysis or reconstruction
- **Inferred**: our own reasoning from the evidence
