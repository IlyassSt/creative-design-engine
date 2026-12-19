---
id: techniques/three-d-scenes
type: technique
title: 3D Scenes
summary: "Real-time 3D on the web with three.js and React Three Fiber: when a scene earns its cost, a minimal renderer setup, lighting and materials, asset compression, on-demand rendering, WebGPU fallback and accessible equivalents."
categories: [immersive-3d, marketing, ecommerce, portfolio, storytelling, event-platform]
intensity: [3, 5]
keywords: [three.js, 3d, webgl, react three fiber, gltf, product configurator, 3d hero, r3f]
cost: high
role: scene
material: []
a11y_risk: medium
conflicts: []
related: [motion/camera-language, techniques/webgpu, techniques/shader-backgrounds, motion/scroll-choreography, motion/reduced-motion, styles/iridescent-3d, templates/prompts/interactive-3d-scene]
---

# 3D Scenes

A real-time 3D scene lets the viewer inspect form from any angle, which no image can do. That is its justification — and its test. If nobody rotates, configures or travels through the object, you have paid for a 3D engine to show what a well-lit render would show for a fraction of the cost.

## When to use

Use a live 3D scene when spatial understanding is the point:

- **Product inspection and configuration** — materials, colours, components the buyer wants to see from every side.
- **Spatial storytelling** — architecture, mechanical explanations, data in space, where camera movement reveals relationships ([[motion/camera-language]]).
- **Immersive brand experiences** at intensity 4–5 where the scene *is* the product of the visit.
- **Interactive art and games**.

Choose a pre-rendered alternative when the motion is fixed: a scrubbed image sequence or a video gives identical visuals for a non-interactive camera path at lower risk. Use [[styles/iridescent-3d]]-style renders as still images for heroes at intensity 2–3. Avoid live 3D in functional products, dashboards, and pages whose audience is mostly on low-end phones or metered data.

## Implementation

**Minimal three.js scene** (three 0.187, MIT). Import maps or a bundler; addons from `three/addons/`.

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;          // filmic highlight roll-off
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; // image-based lighting

const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100); // ~48mm: flattering for products
camera.position.set(0, 0.6, 5);

const draco = new DRACOLoader().setDecoderPath('/draco/');
const gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync('/models/product.glb');
scene.add(gltf.scene);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.enablePan = false;
controls.minDistance = 3; controls.maxDistance = 8;
controls.addEventListener('change', requestRender);         // render on demand

function resize() {
  const { clientWidth: w, clientHeight: h } = canvas;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); requestRender();
}
new ResizeObserver(resize).observe(canvas);

let pending = false;
function requestRender() { if (!pending) { pending = true; requestAnimationFrame(render); } }
function render() { pending = false; if (controls.update()) requestRender(); renderer.render(scene, camera); }
resize();
```

**On-demand rendering** (above) is the most important decision for product viewers: the scene renders only when the camera or state changes, so an idle page uses no GPU. `controls.update()` returns true while damping is still settling. In React Three Fiber (`@react-three/fiber` 9, MIT), the equivalent is `<Canvas frameloop="demand">` with `invalidate()`.

**Lighting and materials.** Image-based lighting (an HDR environment, or `RoomEnvironment` for a neutral studio) does most of the work for physically based materials; add one key directional light for shadows. Use `MeshStandardMaterial` / `MeshPhysicalMaterial` with real-world values: metalness 0 or 1 (rarely in between), roughness 0.2–0.6 for most manufactured surfaces. Bake ambient occlusion and static shadows into textures; real-time shadows are expensive.

**Assets.** Ship glTF binary (`.glb`) compressed with Draco or Meshopt geometry and KTX2 (Basis) textures. Tooling: `gltf-transform optimize in.glb out.glb --texture-compress ktx2`. Targets for a hero product: < 2–3 MB total, < 100k triangles, textures ≤ 2048². Show a poster image (a render of the first frame) until the model is ready, then fade the canvas in.

**WebGPU.** `import * as THREE from 'three/webgpu'` gives `WebGPURenderer`, which falls back to WebGL2 when `navigator.gpu` is absent. WebGPU is not Baseline (Chrome yes; Safari 26 only on macOS 26+; Firefox on Windows), so treat it as an enhancement ([[techniques/webgpu]]).

**Scroll-driven scenes.** Map scroll progress to the camera path and render on scroll change only; see [[motion/scroll-choreography]].

## Accessibility

- The canvas needs an accessible name (`role="img"` with `aria-label`, or a heading and description adjacent) and all product information in HTML: names, specs, prices, configuration options as real form controls.
- Configurators: drive the scene from accessible HTML controls (radio groups for colour, buttons for views); the 3D view reflects state, it is not the only input.
- Provide keyboard camera control or preset view buttons ("Front", "Side", "Detail") — orbit by drag alone excludes keyboard and switch users.
- Reduced motion: disable auto-rotation, camera fly-ins and damping inertia; cut between preset views.
- Do not trap scroll: on touch devices, a full-width canvas that captures one-finger drag blocks page scrolling. Require two fingers or an explicit "interact" toggle on mobile.
- Respect contrast for any text or hotspots rendered in the scene; prefer HTML overlays for labels.

## Performance

- Cost is high: three.js core is ~150–180 KB gzipped, plus loaders, decoders (Draco WASM ~300 KB), models and textures. Lazy-load the whole 3D bundle when the canvas approaches the viewport.
- GPU memory: a 4096² RGBA texture is 64 MB uncompressed (85 MB with mipmaps). KTX2 cuts GPU memory by 4–8×. Mobile Safari kills tabs that exceed memory limits.
- Draw calls: aim for < 100–200 per frame on mobile. Merge static meshes; use `InstancedMesh` for repeated objects.
- Cap DPR at 2 (or 1.5 on mobile); post-processing (bloom, depth of field, SSAO) multiplies fill cost — use at most one or two passes.
- Frame budget: 16.7 ms at 60 fps including JS; target < 10 ms GPU on a mid-range laptop. Use `renderer.info` and the browser's GPU profiler.
- Dispose geometries, materials and textures when unmounting; leaks accumulate across SPA navigations.

## Failure modes

- **3D for its own sake.** A slowly spinning logo that nobody interacts with. Fix: a video loop or still render.
- **Plastic look.** No environment lighting, default materials, no tone mapping. Fix: IBL + ACES/AgX tone mapping + correct colour space.
- **Blank canvas while loading.** Multi-megabyte model with no poster. Fix: poster image, progressive loading, fade-in.
- **Scroll hijack on mobile.** Canvas eats touch scroll. Fix: `touch-action: pan-y` on the canvas and two-finger orbit.
- **Battery drain.** Continuous render loop on a static product. Fix: render on demand.
- **Distorted products.** Wide FOV (60°+) close to the object bloats it. Fix: 20–30° FOV and pull the camera back.
- **Inaccessible configurator.** Options only clickable as 3D hotspots. Fix: HTML controls drive the scene.
