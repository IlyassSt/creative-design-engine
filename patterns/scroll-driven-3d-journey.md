---
id: patterns/scroll-driven-3d-journey
type: pattern
title: Scroll-driven 3D journey
summary: 'Scrolling moves a camera through a continuous 3D environment — approaching, entering, exploring — so the page is a place the visitor travels through, not a stack of sections they read.'
related: [techniques/three-d-scenes, motion/scroll-choreography, motion/camera-language, motion/reduced-motion, methodologies/experiential-design-engineering, methodologies/procedural-motion-engineering, patterns/pinned-cinematic-stage, patterns/scroll-scrubbed-sequence]
categories: [immersive-3d, storytelling, event-platform]
avoid: [dashboard, saas, desktop-app, mobile-app, ai-assistant, corporate, ecommerce]
intensity: [5, 5]
keywords: [3d scroll, scroll camera, scroll through scene, spatial scroll, 3d journey, scroll environment, webgl scroll, scroll driven 3d, three.js scroll, camera path scroll]
cost: high
material: [atmospheric, photographic]
composition: spatial-canvas
motion_language: scroll-scrubbed
a11y_risk: high
conflicts: [patterns/pinned-cinematic-stage, patterns/scroll-scrubbed-sequence]
uses: [techniques/three-d-scenes, motion/scroll-choreography, motion/camera-language, motion/reduced-motion, methodologies/experiential-design-engineering]
stack: [three.js with webgl2 or webgpu renderer, draco gltf, ktx2 textures, lenis or native scroll, detect-gpu for tiering]
typography: 'HTML overlays on solid or frosted panels at waypoints; one headline and one sentence per stop, entering and exiting with the camera, never during fast transitions.'
assets: 'A continuous 3D environment in .glb (Draco-compressed), broken into loadable sections. Lightmaps or baked ambient occlusion for indirect light. KTX2 textures. Total budget: 3-8 MB compressed.'
tradeoff: 'The most immersive scroll experience: the visitor is inside the design. Expensive to produce, heavy to load, and only right when the story is genuinely spatial.'
verification: synthesized
sources: ["docs|commarts.com/project/36283/lusion (astronaut follows scroll through portals, reverses on scroll-back, breaks glass at the end; accelerometer on mobile)|proprietary|2026-12-25", "source|github.com/lusionltd/WebGL-Scroll-Sync/README.md (canvas position:absolute with per-frame scroll offset; padding mitigates clipping; MIT)|MIT|2026-12-25", "docs|discourse.threejs.org/t/full-on-webgl-studio-website/7823 (single background canvas, HTML UI, 2019)|unknown|2026-12-25", "docs|github.com/pmndrs/detect-gpu README (GPU tier 0-3 by benchmark fps, MIT)|MIT|2026-12-25", "own|methodologies/experiential-design-engineering (spatial states, quality tiers, loading sequence)|MIT|2026-12-25", "own|motion/scroll-choreography (storyboard in vh, scrub vs trigger, pin behaviour)|MIT|2026-12-25", "own|motion/camera-language (motivated moves, shot size, focal length, ease)|MIT|2026-12-25"]
---

# Scroll-driven 3D journey

## Concept and effect

A three-dimensional environment fills the screen. As the visitor scrolls, the camera moves along a pre-authored path through the space: approaching from afar, entering through a doorway or portal, travelling through rooms, corridors, landscapes or abstract spaces, pausing at waypoints where text overlays deliver content, and arriving at a destination. Scrolling backward reverses the journey. Stopping holds the camera mid-path. The visitor is the camera operator — scroll is the throttle, and the environment is the page.

The pattern is a scroll-pinned scene ([[patterns/pinned-cinematic-stage]]) extended into the third dimension. Where the pinned stage choreographs 2D layers on a flat canvas, this pattern choreographs a camera through geometry. The essential difference is that the space is continuous: there are no cuts between sections, only camera travel.

## Creative rationale

Choose this pattern for a story that is genuinely spatial: arriving at a building, entering a product, descending into a material, moving through a landscape, touring a space. The journey makes the visitor feel present in a way that no flat section can. It is the highest-intensity scroll experience the engine knows (intensity 5 only), and it should be the centrepiece of the page — one per site, used once, surrounded by calm sections.

It is wrong for pages where the visitor needs to scan, compare, or work. It is wrong when the story is conceptual rather than spatial (use a pinned cinematic stage or scroll-scrubbed sequence instead). It is wrong at any intensity below 5. It conflicts with other full-scroll patterns ([[patterns/pinned-cinematic-stage]], [[patterns/scroll-scrubbed-sequence]]) because the runway is long and the visitor's scroll patience is finite.

Do not use this pattern to make an ordinary marketing page "look 3D." The environment must carry meaning: each space the camera passes through reveals something the visitor could not understand from a flat layout.

## Visual anatomy

- **Environment:** a continuous 3D scene composed of several zones (exterior, threshold, interior, detail, destination). Zones connect visually: a corridor leads from one room to the next, a fog lifts to reveal the next vista, geometry parts to show what is behind. No loading screens between zones.
- **Camera path:** a cubic Bézier spline or Catmull-Rom curve through the environment, authored in a DCC tool (Blender, Cinema 4D) or defined as an array of keyframe positions and targets. Scroll progress (0.0–1.0) maps directly to path progress. The path is the storyboard.
- **Waypoints:** named positions along the path where the camera slows or holds, and text overlays appear. At a waypoint the camera eases to a near-stop (critically damped spring, see [[motion/easing-and-springs]]) so text is readable, then resumes on further scroll. Each waypoint has: a scroll range (start–end in vh), a camera position and target, a text overlay (HTML, positioned absolutely over the canvas), and an enter/exit animation for the text (fade + slight vertical shift, 200–400 ms, triggered by scroll progress).
- **Lighting:** predominantly baked (lightmaps, ambient occlusion textures) for performance. One or two real-time lights for dynamic emphasis (a spotlight on the product at the detail waypoint, for example). Environment maps for reflections on key materials.
- **Fog and atmosphere:** distance fog or volumetric haze masks the far end of the path, so geometry does not pop in. The fog colour matches the brand palette and shifts subtly between zones.
- **Canvas:** a single full-screen canvas, `position: fixed`, rendered by three.js. HTML text overlays sit above it in the DOM. The WebGL-Scroll-Sync approach (canvas `position: absolute`, offset per frame) is an alternative when DOM elements need to scroll with the content below the journey section.

## Implementation

**Camera interpolation.** Define the path as a `THREE.CatmullRomCurve3` (positions) and a parallel curve for look-at targets. On each frame, compute scroll progress `p = scrollTop / (sectionHeight - viewportHeight)`, clamp to [0, 1], apply easing for each waypoint's hold zone (slow-in, slow-out using a remapped progress curve), then sample `camera.position = pathCurve.getPointAt(p)` and `camera.lookAt(targetCurve.getPointAt(p))`. Interpolate FOV between keyframes if the shot tightens at detail waypoints.

**Scroll binding.** Use native scroll (the section is tall, e.g. 600–1200 vh, and the canvas is `position: sticky` or `position: fixed` within it). Map `scrollTop` to `p`. Optionally use a smooth-scroll library (Lenis) at intensity 5 for a weighted feel, but document the accessibility cost ([[motion/scroll-choreography]] principle 6): keyboard scroll, find-in-page, and assistive tech may break. If using Lenis, set `smoothWheel: true` but `smoothTouch: false` (touch scrolling on mobile already has inertia; doubling it feels laggy).

**WebGL-Scroll-Sync integration.** If DOM elements (captions, CTAs) must scroll precisely with 3D positions, use the Lusion-published approach: the canvas is `position: absolute`, and each frame offsets it by the current scroll position. Add 25% vertical padding to the canvas to mitigate clipping during fast scrolls. This is an MIT-licensed technique from lusionltd/WebGL-Scroll-Sync.

**Scene segmentation.** Break the environment into sections that can be loaded progressively. At startup, load only the first zone (exterior); as the visitor scrolls toward 30% progress, begin loading zone 2; and so on. Use `THREE.LoadingManager` to track progress and display a subtle inline progress indicator (a thin line at the bottom of the viewport) for subsequent zones. The first zone must be under 1 MB compressed for a fast first paint.

**Quality tiers (from [[methodologies/experiential-design-engineering]]):**

| Tier         | Shadows              | Textures  | Post-processing  | Env map  |
| ------------ | -------------------- | --------- | ---------------- | -------- |
| 3 (high)     | Soft shadow map 2048 | Full KTX2 | Bloom, SSAO, fog | 512 cube |
| 2 (medium)   | Hard shadow map 1024 | 50% res   | Bloom only       | 256 cube |
| 1 (low)      | None                 | 25% res   | None             | None     |
| 0 (fallback) | —                    | —         | —                | —        |

Tier 0: a vertical sequence of still images (one per waypoint, rendered offline) with the same text overlays, laid out as a normal scrolling page. No canvas. This is the full alternative, not an afterthought.

**Key parameters:**

| Parameter             | Range        | Effect                                                                  |
| --------------------- | ------------ | ----------------------------------------------------------------------- |
| Path length (vh)      | 400–1200     | Shorter = faster journey, less content; longer = slower, more immersive |
| Waypoint count        | 3–6          | Fewer = pacing; more than 6 risks scroll fatigue                        |
| Waypoint hold range   | 50–150 vh    | How long the camera pauses for reading                                  |
| FOV at approach       | 50–60°       | Wide, establishing                                                      |
| FOV at detail         | 20–30°       | Tight, intimate                                                         |
| Fog start distance    | 50–200 units | Near fog = mysterious; far fog = panoramic                              |
| Camera ease stiffness | 0.03–0.1     | Lower = smoother, laggier; higher = snappier                            |

## Assets

- **Environment model:** one or more `.glb` files, Draco-compressed, with baked lightmaps as separate KTX2 textures. Total geometry under 3 MB compressed. Normals, UVs for lightmaps, and clean topology.
- **Lightmaps:** baked in Blender Cycles or similar, exported as 1024–2048 KTX2 (ETC1S). One per zone, ~200–500 KB each.
- **Environment map:** a single 512³ cube map (KTX2) for reflective surfaces.
- **Fallback stills:** one AVIF per waypoint (1440 × 900 desktop, 390 × 844 mobile), rendered offline from the camera path. Used for tier 0 and reduced motion.
- **Total download budget:** under 5 MB for the full journey (progressive loading means first paint under 1 MB).

## Motion and interaction

- **Scroll forward:** camera moves forward along the path. Speed is proportional to scroll velocity, with a maximum to prevent motion sickness (clamp camera travel to ≤ 2% of the path per second, so the full journey takes at least 50 seconds even with continuous fast scrolling).
- **Scroll backward:** the journey reverses identically. Text overlays reappear at their waypoints. The environment does not change state on reversal (no doors close, no objects despawn).
- **Idle (no scroll):** the camera holds its current position. A barely perceptible ambient sway (±0.5° rotation, 6-second period, critically damped) keeps the scene alive without suggesting the visitor should do something.
- **Pointer parallax (optional):** the camera's look-at target offsets slightly toward the pointer position (±2° from the path target), adding a subtle head-tracking effect. Desktop only; disable on mobile (tilt-based parallax is an alternative, see [[methodologies/experiential-design-engineering]] input model).
- **Waypoint transitions:** text overlays fade in over 10% of the waypoint's scroll range and fade out over the last 10%. During the hold zone (the middle 80%), the camera is nearly still and text is fully visible.
- **Reduced motion:** no camera travel, no ambient sway, no parallax. The page shows the fallback stills in a vertical layout, one per waypoint, with the same text overlays as static captions beneath each image.

## Responsive alternatives

- **Desktop (≥ 1024 px):** full 3D journey, all tiers, pointer parallax.
- **Tablet (768–1023 px):** 3D journey at reduced tier (cap at tier 2), no pointer parallax. Waypoint text uses larger touch targets.
- **Phone (< 768 px):** show the tier-0 fallback (still images in a vertical scroll) on all phones except tier 3 devices with ≥ 4 GB RAM (use `navigator.deviceMemory` where available). The 3D journey on a phone is a battery drain with limited screen real estate; the stills deliver the same story with better readability.

## Accessibility and performance

**Accessibility.** The tier-0 fallback is the accessible version and must deliver all content. The canvas is `aria-hidden="true"`; screen readers see only the HTML overlays and the fallback images. Each waypoint's text overlay is a semantic element (`<section>` or `<article>`) with a heading. Focus order follows the journey: Tab moves to the next waypoint's CTA or link. Keyboard scrolling (Space, Page Down, Arrow Down) advances the journey at a consistent pace. The reduced-motion version shows all content without any camera movement.

An `aria-live="polite"` region announces the current waypoint name when the camera arrives (e.g., "Arrived at: Product Detail"), so assistive tech users on the 3D version know their position in the journey.

**Performance.** The environment is primarily lightmapped, so the GPU cost is dominated by fragment shading (fill rate) and texture sampling, not vertex processing. Target: sustained 60 fps at tier 3, 30 fps at tier 1. The camera path visits each zone once, so off-screen zones can be culled (set `visible = false` on zone groups by scroll progress ± one zone of margin).

Scroll-driven rendering should be gated to `requestAnimationFrame`: update the camera only once per frame, even if scroll events arrive faster. Use `IntersectionObserver` to pause the renderer entirely when the journey section is not in the viewport. Release textures for zones the camera has passed and will not revisit (if the journey is strictly one-directional; if reversible, keep all loaded zones in memory).

**Loading performance.** First zone loads before first paint. Subsequent zones load in the background as the visitor approaches. Network waterfall on simulated 3G (1.6 Mbps) should show first paint (placeholder or zone 1) within 3 seconds, meaning the first zone must stay under ~500 KB compressed. Total scene loading time depends on asset size; at 1.6 Mbps, the full 5 MB budget takes ~25 seconds, so the progressive loading sequence is essential. The tier-0 fallback loads in under 2 seconds (a set of optimised still images, ~500 KB total).

## Failure modes

- **Motion sickness.** Fast camera travel, especially rotation, causes nausea. Clamp scroll-to-camera speed, avoid roll (rotation around the forward axis), and keep the horizon stable. If the visitor scrolls very fast, interpolate the camera position smoothly rather than jumping.
- **Scroll fatigue.** A journey longer than ~1000 vh exhausts the visitor's scroll patience. 600–800 vh with 3–5 waypoints is the sweet spot for most stories.
- **Pop-in.** If progressive loading is too aggressive (zones load only when the camera is very close), geometry and textures appear suddenly. Load one zone ahead of the camera. Use fog to mask the boundary.
- **Text unreadable during camera motion.** Text must only appear during waypoint holds, when the camera is nearly still. Text at full opacity on a moving camera is illegible and nauseating.
- **No fallback.** On a phone without WebGL2 or at tier 0, the visitor sees nothing. The tier-0 fallback (still images) must always exist and must contain all the content of the journey.
- **Huge download.** A poorly optimised 3D environment can be 20–50 MB. Budget strictly: Draco meshes, KTX2 textures, LOD, and progressive loading. If the total exceeds 8 MB compressed, simplify the environment or bake more of the detail into lightmaps.

## Prompt fragments

When specifying a scroll-driven 3D journey, include:

- The story: what does the visitor discover at each waypoint? (not "cool 3D scene", but "approach the building, enter the lobby, see the product on a pedestal, inspect its material, arrive at the CTA")
- The environment: architectural, natural, abstract? Indoor, outdoor, both?
- Waypoint count and content per waypoint (headline + one sentence).
- Mood: cinematic and slow (long path, low FOV, fog) or energetic and quick (short path, wide FOV, bright).
- Responsive strategy: 3D on all devices, or stills on phone?

## Provenance

This pattern synthesises principles from published references, Lusion's open-source work, and independent analysis. No proprietary code, shaders, models or assets are reproduced.

- **Firsthand (Lusion / CommArts):** The studio describes an astronaut character that follows the user's scroll through portals, with the journey reversible on scroll-back and a glass-breaking moment at the end. This is a firsthand description of a scroll-driven 3D journey, though the specific implementation is not published.
- **Firsthand (Lusion / WebGL-Scroll-Sync, MIT):** The open-source repo demonstrates canvas-DOM synchronisation without scroll-jacking: `position: absolute` canvas, per-frame scroll offset, 25% vertical padding. This technique is directly applicable to aligning HTML overlays with the 3D canvas during the journey.
- **Firsthand (Three.js forum, 2019):** Edan Kwan confirms the site uses a single background WebGL canvas with HTML for all text. This architecture is the foundation of the pattern: one canvas, HTML overlays.
- **Inferred:** The camera-path interpolation, waypoint hold mechanics, progressive zone loading, tier-based fallback, motion-sickness mitigations, and responsive breakpoint strategy are our own engineering, informed by the camera-language and scroll-choreography modules. The CatmullRomCurve3 usage is standard Three.js.
