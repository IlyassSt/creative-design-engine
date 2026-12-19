---
id: techniques/webgpu
type: technique
title: WebGPU
summary: "WebGPU for compute-heavy visuals (GPU particles, simulations, large data) with WGSL: when it beats WebGL, feature detection and WebGL2 fallback, a minimal compute-plus-render example, three.js WebGPURenderer and TSL, device-loss handling."
categories: [immersive-3d, motion-graphics, portfolio, marketing, dashboard, storytelling]
intensity: [3, 5]
keywords: [webgpu, wgsl, compute shader, gpu particles, simulation, webgpurenderer, tsl, gpu compute]
cost: high
role: rendering
material: []
a11y_risk: medium
conflicts: []
related: [techniques/three-d-scenes, techniques/shader-backgrounds, techniques/canvas-2d, disciplines/data-visualization, motion/reduced-motion]
---

# WebGPU

WebGPU is the modern GPU API for the web: explicit pipelines, bind groups, command encoders, and — the reason most creative work reaches for it — **compute shaders**. Where WebGL can only compute through fragment-shader tricks, WebGPU runs general parallel programs over storage buffers. That turns 1 million particles, fluid and cloth simulations, and GPU-side data processing into practical browser features.

**Support (2026-12): not Baseline.** Chrome/Edge ship it on desktop and Android; Safari 26 enables it by default only on macOS 26+ (and corresponding iOS releases); Firefox 141+ enables it by default only on Windows. Always feature-detect `navigator.gpu` and provide a WebGL2 (or static) fallback.

## When to use

Use WebGPU when the visual depends on large parallel computation:

- particle systems beyond ~100k particles with per-particle behaviour (flocking, curl-noise flow, attraction to shapes);
- simulations: fluid, reaction-diffusion, cloth, cellular automata at high resolution;
- rendering huge datasets (millions of points) where positions are computed or filtered on the GPU ([[disciplines/data-visualization]]);
- heavy post-processing chains and image processing that benefit from compute;
- three.js projects already using `three/webgpu` and TSL node materials ([[techniques/three-d-scenes]]).

Do not choose WebGPU for a gradient background ([[techniques/shader-backgrounds]] in WebGL is simpler and universally supported), for fewer than ~20k simple marks ([[techniques/canvas-2d]] is enough), or for any experience that must look identical for every visitor without a fallback budget. Because support is partial, every WebGPU feature needs a designed fallback, which roughly doubles the work — the effect must be worth it.

## Implementation

**Detection and setup.** `requestAdapter()` can resolve to `null` even when `navigator.gpu` exists (blocklisted GPU), so check both:

```js
async function initGPU(canvas) {
  if (!navigator.gpu) return null;
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  device.lost.then(info => { if (info.reason !== 'destroyed') location.reload(); }); // or re-init
  const ctx = canvas.getContext('webgpu');
  const format = navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({ device, format, alphaMode: 'opaque' });
  return { device, ctx, format };
}
```

**Minimal compute + render: 200k particles in a flow field.** One storage buffer is written by a compute pass and read as a vertex buffer by a render pass.

```js
async function start(canvas) {
const gpu = await initGPU(canvas);
if (!gpu) return startWebGLFallback(canvas);          // your designed fallback
const { device, ctx, format } = gpu, N = 200_000;

const code = /* wgsl */`
struct P { pos: vec2f, vel: vec2f };
@group(0) @binding(0) var<storage, read_write> ps: array<P>;
@group(0) @binding(1) var<uniform> u: vec4f;               // x: time, y: dt
@compute @workgroup_size(64) fn step(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= arrayLength(&ps)) { return; }
  var p = ps[i];
  let a = sin(p.pos.y * 3.0 + u.x * 0.4) * 2.0 + cos(p.pos.x * 2.0);
  p.vel = mix(p.vel, vec2f(cos(a), sin(a)) * 0.15, 0.05);
  p.pos = fract((p.pos + p.vel * u.y + 1.0) * 0.5) * 2.0 - 1.0;   // wrap to [-1, 1]
  ps[i] = p;
}
@vertex fn vs(@location(0) pos: vec2f) -> @builtin(position) vec4f { return vec4f(pos, 0.0, 1.0); }
@fragment fn fs() -> @location(0) vec4f { return vec4f(0.93, 0.88, 0.78, 1.0); }`;
const mod = device.createShaderModule({ code });

const init = new Float32Array(N * 4);
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;  // seeded
for (let i = 0; i < N; i++) { init[i * 4] = rnd() * 2 - 1; init[i * 4 + 1] = rnd() * 2 - 1; }
const buf = device.createBuffer({ size: init.byteLength,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
device.queue.writeBuffer(buf, 0, init);
const ubo = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });

const compute = device.createComputePipeline({ layout: 'auto', compute: { module: mod, entryPoint: 'step' } });
const render = device.createRenderPipeline({ layout: 'auto',
  vertex: { module: mod, entryPoint: 'vs',
    buffers: [{ arrayStride: 16, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x2' }] }] },
  fragment: { module: mod, entryPoint: 'fs', targets: [{ format }] },
  primitive: { topology: 'point-list' } });
const bind = device.createBindGroup({ layout: compute.getBindGroupLayout(0),
  entries: [{ binding: 0, resource: { buffer: buf } }, { binding: 1, resource: { buffer: ubo } }] });

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 1 / 30); last = now;     // clamp after tab switches
  device.queue.writeBuffer(ubo, 0, new Float32Array([now / 1000, dt, 0, 0]));
  const enc = device.createCommandEncoder();
  const cp = enc.beginComputePass();
  cp.setPipeline(compute); cp.setBindGroup(0, bind); cp.dispatchWorkgroups(Math.ceil(N / 64)); cp.end();
  const rp = enc.beginRenderPass({ colorAttachments: [{ view: ctx.getCurrentTexture().createView(),
    clearValue: { r: 0.05, g: 0.05, b: 0.07, a: 1 }, loadOp: 'clear', storeOp: 'store' }] });
  rp.setPipeline(render); rp.setVertexBuffer(0, buf); rp.draw(N); rp.end();
  device.queue.submit([enc.finish()]);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
}
start(document.querySelector('#particles'));
```

Point-list primitives are always 1 px; for larger, soft particles draw instanced quads (6 vertices per instance, `stepMode: 'instance'`).

**three.js route.** `import * as THREE from 'three/webgpu'` provides `WebGPURenderer`, which uses WebGPU when available and falls back to a WebGL2 backend automatically. Materials and compute written in TSL (`three/tsl`, a JavaScript node language) compile to WGSL or GLSL, so one codebase covers both backends — the most practical path for production when you need the fallback anyway. Call `await renderer.init()` before the first render.

**Fallback strategy.** Decide per feature: scale the effect down (20k particles in WebGL2 via transform feedback or texture ping-pong), replace it with a pre-rendered video loop, or show a still frame. Design the fallback as a deliberate state, not an error.

## Accessibility

- The canvas is decorative or an image: `aria-hidden="true"`, or `role="img"` with an `aria-label`; any information it carries must exist in HTML.
- Reduced motion: run a fixed number of simulation steps to reach a pleasing state, render once, stop the loop.
- Large, fast-moving particle fields can be vestibular triggers and visually overwhelming; keep motion slow behind content and give a pause control if it runs longer than 5 seconds.
- Ensure text over the simulation meets contrast against its brightest possible state; dense particle regions brighten unpredictably.
- Device loss and fallbacks must never leave a blank area where content was expected.

## Performance

- WebGPU has lower CPU overhead than WebGL (pipelines are validated once, commands batched), so CPU-bound scenes with many draw calls gain the most.
- Compute cost: 200k particles with simple per-particle maths costs well under 1 ms on a discrete or recent integrated GPU; the same in JavaScript would take 5–15 ms of main-thread time.
- Avoid `mapAsync` read-backs from GPU to CPU each frame; they stall the pipeline. Keep data on the GPU.
- Create pipelines, buffers and bind groups once; re-creating them per frame is the most common WebGPU performance bug.
- Workgroup size 64 is a safe default; tune to 128/256 only after profiling.
- Cap canvas DPR at 2 and pause when hidden or off-screen.
- Bundle cost: the raw API is free; three.js with the WebGPU build is ~200 KB+ gzipped.

## Failure modes

- **No fallback.** Safari on older macOS or Firefox on macOS/Linux show a blank canvas. Fix: detect `navigator.gpu` and the adapter; ship a designed fallback.
- **Device loss.** Driver resets or backgrounding lose the device; without a `device.lost` handler the canvas freezes. Fix: handle and re-initialise.
- **Time-step explosions.** A large `dt` after a tab switch launches particles off-screen. Fix: clamp `dt`, as above.
- **Alignment errors.** WGSL struct alignment (a `vec3f` occupies 16 bytes) mismatched with the JS `Float32Array` layout corrupts data silently. Fix: use `vec4f` or explicit padding.
- **Spectacle without purpose.** A million particles that do not express the concept are a battery cost; define what the system represents first.
- **Validation errors swallowed.** WebGPU reports errors asynchronously; use `device.pushErrorScope('validation')` during development and read the console.
