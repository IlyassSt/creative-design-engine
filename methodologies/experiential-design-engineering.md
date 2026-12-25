---
id: methodologies/experiential-design-engineering
type: methodology
title: 'Experiential design engineering'
summary: 'Build interactive 3D environments that respond to input and adapt to hardware: state maps, input models, quality tiers, asset pipelines, loading sequences, and fallback paths from WebGPU to a static image.'
tasks: [design, specify, motion, refine, review, learn-technique]
keywords: [3d experience, immersive, interactive 3d, webgl experience, spatial experience, experiential, real-time 3d, physics, simulation, adaptive quality, progressive loading]
related: [methodologies/visual-specification-engineering, methodologies/procedural-motion-engineering, methodologies/art-direction, techniques/three-d-scenes, techniques/webgpu, techniques/shader-backgrounds, motion/scroll-choreography, motion/camera-language, motion/reduced-motion, disciplines/accessibility, disciplines/responsive-layout]
---

# Experiential design engineering

An experience is a scene you are inside, not a page you are reading. It has a spatial state (where the camera is, what surrounds you), an input model (how you move through it), hardware constraints (whether the GPU can run it at all), and a loading sequence (what the visitor sees while the heaviest assets arrive). These four concerns are absent from a visual specification and irrelevant to procedural motion. This methodology covers them.

**Boundary against the other two methodologies.** Visual specification engineering ([[methodologies/visual-specification-engineering]]) answers "what does it look like at rest": coordinates, type metrics, z-plans, acceptance criteria. Use it for every static composition inside or around the experience. Procedural motion engineering ([[methodologies/procedural-motion-engineering]]) answers "how does it move through time": storyboards, seek(t), deterministic rendering, contact sheets. Use it for any pre-authored timeline, including cutscenes and baked simulations played back inside the experience. Experiential design engineering answers "how does the visitor move through the space, what happens when their hardware cannot keep up, and what do they see before the scene is ready". The three compose: a scroll-driven 3D journey uses visual specs for the HUD typography, procedural motion for the camera easing, and experiential engineering for the state map, tier table and loading sequence.

## When to use

- **Scroll-driven 3D storytelling** — the camera travels through a scene as the visitor scrolls; content is spatial, not sectional.
- **Physics-driven brand visuals** — particles, fluids, soft bodies or simulations that form or surround the product.
- **Interactive 3D showcases at intensity 4–5** — product configurators in full scenes, architectural walkthroughs, immersive portfolios.
- **Sensor-responsive environments** — accelerometer, gyroscope or pointer input drives the scene continuously rather than triggering discrete state changes.

Do not apply this methodology to functional interfaces (settings, dashboards, checkout), to flat marketing pages at intensity 1–3, or to motion graphics rendered to video (use procedural motion engineering alone). A 3D scene placed in one section of an otherwise flat page needs the technique ([[techniques/three-d-scenes]]) but not the full methodology unless the scene itself has multiple states, quality tiers or a loading sequence.

## Process

**1. Map the spatial states.** An experience is not a linear page; the visitor can be in different spatial states (approaching, inside, inspecting, leaving). Draw a state diagram: nodes are states, edges are transitions, each edge names the input that triggers it and the camera move or scene change that accompanies it. For a scroll-driven journey the states are sequential; for an interactive environment they can be a graph.

| State    | Camera                 | Scene content                 | Enters via               | Exits via                          |
| -------- | ---------------------- | ----------------------------- | ------------------------ | ---------------------------------- |
| Approach | dolly forward, FOV 40° | exterior, fog, title overlay  | page load / scroll start | scroll past 100 vh                 |
| Interior | orbit, FOV 30°         | room, product centred         | scroll past 100 vh       | scroll past 300 vh or click detail |
| Detail   | push-in, FOV 20°       | product close-up, annotations | click hotspot            | Escape or scroll back              |

Every state has: a camera position and FOV (from [[motion/camera-language]]), a list of visible objects, an input binding, a reduced-motion alternative, and an exit path back. Dead-end states (no exit) are bugs.

**2. Define the input model.** Name every input the experience consumes: scroll position, pointer position, click/tap, keyboard, device orientation (accelerometer/gyroscope), voice level, gamepad. For each input state:

- **Desktop:** pointer position in viewport coordinates; scroll delta or position; keyboard focus and arrow keys; Escape to exit pinned or modal states.
- **Mobile touch:** touch position (single-finger); scroll via touch-drag; pinch is reserved for zoom unless explicitly captured (and then document why).
- **Mobile tilt:** `DeviceOrientationEvent` for alpha/beta/gamma. Requires a user-gesture permission prompt on iOS 13+. If denied, fall back to pointer or static. Clamp tilt to a comfortable range (±15° from resting position) so the visitor does not have to wave the phone around.
- **Keyboard:** every spatial state reachable by keyboard alone (Tab to focusable anchors inside the scene, arrow keys for navigation, Enter for actions, Escape for back). A 3D scene that traps focus without keyboard navigation is an accessibility failure.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, the scene shows composed stills at each state with instant cuts (no camera travel, no particle motion, no fluid). Content must be legible in this mode.

Document each input as a row in an interaction table (see [[methodologies/visual-specification-engineering]] step 8). Two inputs must never fight for the same gesture (scroll and pinch-zoom; pointer-move for parallax and for a slider).

**3. Build a quality-tier table.** Not every device can run the experience. Decide in advance what each tier gets, so degradation is designed rather than discovered.

| Tier         | Condition                     | Resolution scale | Shadows | Particles  | Post-processing | Fallback               |
| ------------ | ----------------------------- | ---------------- | ------- | ---------- | --------------- | ---------------------- |
| 3 (high)     | WebGPU or WebGL2 + tier 3 GPU | 1.0              | soft    | full count | bloom, SSAO     | —                      |
| 2 (medium)   | WebGL2 + tier 2 GPU           | 0.75             | hard    | 50% count  | bloom only      | —                      |
| 1 (low)      | WebGL2 + tier 1 GPU           | 0.5              | none    | 25% count  | none            | —                      |
| 0 (fallback) | No WebGL or tier 0            | —                | —       | —          | —               | static image + caption |

Detection at startup: use a GPU tier library (e.g. `@pmndrs/detect-gpu`, MIT, tier 0–3 by benchmark fps) for the initial tier, then apply a runtime governor. The governor compares the smoothed `requestAnimationFrame` delta (exponential moving average, window ~30 frames, ignoring the first 60 frames for shader compilation stalls) against the display's measured refresh interval (median of the first ~20 rAF deltas). If the smoothed delta exceeds 1.25× the refresh interval for 2 consecutive seconds of elapsed time, drop one tier. If it stays under 1.05× the refresh interval for 5 seconds, promote one tier as a trial; if the trial triggers a demotion soon after, double the wait before the next promotion attempt. When detect-gpu's result was a real benchmark (result type `BENCHMARK`), do not promote above the startup tier; when it was a blocklist fallback (`FALLBACK`), the runtime governor may promote freely; a `BLOCKLISTED` result must not promote. Hysteresis (different thresholds and windows for demotion and promotion) prevents oscillation.

Tier changes affect: pixel ratio (`renderer.setPixelRatio`), shadow map resolution, particle count, post-processing passes, LOD bias, and texture resolution. Each change is a single function call, not a scattered set of if-statements.

**4. Plan the asset pipeline.** 3D assets are heavy. Plan compression and delivery:

- **Geometry:** Draco compression for static meshes (decode cost: ~50 ms WASM init, then fast). Meshopt for animated meshes (smaller decoder, supports morph targets). Both produce `.glb` with extensions.
- **Textures:** KTX2 with Basis Universal (ETC1S for small, UASTC for quality). Transcodes to the GPU's native format (BC7 on desktop, ASTC on mobile, ETC2 on older Android). A 2048² RGBA texture compresses from ~16 MB raw to ~1–2 MB KTX2.
- **Progressive delivery:** Load a low-resolution placeholder first (blurred, low-poly, or a poster image), then stream detail. Document the two-stage budget: initial download (target: under 500 KB for first paint) and total download (target: under 5 MB for a typical scene). Use `GLTFLoader` with `DRACOLoader` and `KTX2Loader` from three.js addons.
- **Baked simulations:** For complex physics that cannot run in real time (cloth, fluid, destruction), bake the simulation offline into Vertex Animation Textures (VAT): one texture encodes position per vertex per frame; a vertex shader samples it by time. The asset cost is the texture size (vertices × frames × channels × precision): a 10k-vertex mesh at 300 frames × 3 channels × 2 bytes (half-float) is ~18 MB raw, compressible to ~2–6 MB with KTX2. Shorter clips (60–120 frames) or fewer vertices bring this into the 1–4 MB range. The runtime cost is one texture sample per vertex, which is negligible.

**5. Design the loading sequence.** The visitor sees the loading state for 1–10 seconds on a typical connection. This is part of the experience, not an interstitial to endure.

- Show a meaningful placeholder immediately (a blurred still of the first scene, or a simplified 2D version of the brand shape, or the page's text content).
- Indicate progress honestly. A spinner with no progress bar is acceptable for <2 s; above that, show bytes or percentage. Never fake progress.
- Reveal the scene with a designed transition (fade from the placeholder, or a camera move from an abstract state into the full environment), not a pop. The transition covers the moment when the first frame renders with partially loaded textures.
- If the experience fails to load (WebGL context lost, asset 404, timeout), show the tier-0 fallback (a static image with alt text and a brief explanation), not a blank screen or a cryptic error.

**6. Specify with the other methodologies.** The spatial state map, input model, tier table and loading sequence are this methodology's outputs. The scene's visual composition (layout of text overlays, type metrics, z-plan) uses visual specification engineering. The camera paths and animation timelines use procedural motion engineering. Write all three specs for one experience; they cross-reference.

## Outputs

- Spatial state diagram (states, transitions, inputs, camera at each state).
- Input model table (every gesture, its desktop/mobile/keyboard/reduced-motion mapping).
- Quality-tier table (what each tier shows, detection method, governor thresholds).
- Asset pipeline specification (formats, compression, download budgets, progressive stages).
- Loading sequence description (placeholder, progress indicator, reveal transition, failure fallback).
- Cross-references to visual specs and motion specs for the same experience.

## Verification

- **Tier sweep.** Force each tier (by overriding the detection result) and verify that the experience is usable: tier 3 at full quality, tier 0 as a static image with alt text and keyboard navigation. Every tier must load, render, and allow the visitor to reach all content.
- **Governor stability.** On a mid-range device, the governor must settle within 10 seconds and not oscillate (switch tiers more than twice per 30-second window). Log tier transitions during a full scroll-through.
- **Input coverage.** Walk the input model table: every spatial state is reachable by pointer, by touch, by keyboard, and by tilt (if applicable). Every state has an exit. The reduced-motion version shows all content.
- **Loading budget.** Measure the initial download (network waterfall, first content paint) on a throttled connection (simulated 3G: 1.6 Mbps, 300 ms RTT). The placeholder must appear within 2 seconds; the first zone must be interactive within 5 seconds (meaning the first zone should stay under ~800 KB). Total scene loading time depends on asset size; at 1.6 Mbps, 5 MB takes ~25 seconds, so progressive loading is essential to avoid blocking the visitor.
- **Asset validation.** Every `.glb` loads without console errors, every KTX2 texture transcodes on the target platforms (test at least Chrome desktop, Chrome Android, Safari iOS).
- **Context loss.** Simulate WebGL context loss (`WEBGL_lose_context` extension) during the experience. The fallback must appear, not a frozen or black canvas.
- **Performance.** Sustained 60 fps at tier 3 on a laptop with a mid-range discrete GPU; sustained 30 fps at tier 1 on a 3-year-old phone. No frame over 100 ms during scroll at any tier.
- **Accessibility audit.** Screen reader announces spatial state changes (via `aria-live` or route announcements). Focus is never trapped inside the canvas. Contrast of text overlays meets 4.5:1 against the worst-case scene background. Touch targets are ≥ 44 × 44 px.
