---
id: techniques/shader-backgrounds
type: technique
title: Shader Backgrounds
summary: "Full-bleed GLSL fragment-shader backgrounds (gradients, noise fields, caustics, grain) rendered with a minimal WebGL setup, capped resolution, static fallbacks and pause-when-hidden behaviour."
categories: [marketing, portfolio, storytelling, event-platform, immersive-3d, motion-graphics]
intensity: [2, 5]
keywords: [shader, glsl, webgl background, fragment shader, animated gradient, noise background, mesh gradient, hero shader]
cost: medium
role: rendering
material: []
a11y_risk: medium
conflicts: []
related: [techniques/webgpu, techniques/three-d-scenes, styles/grainy-gradients, styles/thermal-gradients, styles/water-caustics, styles/noise-textures, motion/reduced-motion]
---

# Shader Backgrounds

A fragment shader computes the colour of every pixel independently on the GPU, as a function of position and time. That makes it the right tool for surfaces that CSS cannot express — flowing noise, organic gradients that never band, caustic light, film grain that moves — at a cost that is constant per pixel regardless of complexity in the image.

## When to use

Use a shader background when the surface itself carries the art direction: a brand built around light, liquid or atmosphere; a launch hero that needs to feel alive at intensity 3–5; a portfolio where the canvas is the signature. Good fits are [[styles/grainy-gradients]], [[styles/thermal-gradients]], [[styles/water-caustics]] and [[styles/noise-textures]].

Do not use one when a static image or a CSS gradient carries the same meaning. A slowly animated gradient that nobody notices after three seconds costs battery for the entire session. Avoid shader backgrounds behind dense text, in dashboards, settings, checkout flows or anywhere the user works rather than looks. At intensity 0–2, render the shader once to a still image (or bake it to an AVIF) instead of running it live.

Ask: would the page lose meaning if the background were frozen? If not, freeze it.

## Implementation

A dependency-free full-screen shader needs one triangle, one program and a uniform for time. No three.js required.

```html
<canvas id="bg" aria-hidden="true"></canvas>
<style>#bg{position:fixed;inset:0;width:100%;height:100%;z-index:-1;background:#0d0f1a}</style>
<script type="module">
const c = document.getElementById('bg');
const gl = c.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
const vs = `#version 300 es
layout(location = 0) in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const fs = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*n(p); p *= 2.02; a *= .5; } return s; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; vec2 p = uv * vec2(uRes.x/uRes.y, 1.) * 2.5;
  float t = uTime * .05;
  float f = fbm(p + fbm(p + t) * 1.5);                       // domain warp
  vec3 col = mix(vec3(.05,.06,.12), vec3(.95,.45,.25), smoothstep(.3,.8,f));
  col = mix(col, vec3(.35,.4,.95), smoothstep(.55,.95,fbm(p*1.7 - t)));
  col += (h(gl_FragCoord.xy + fract(uTime)) - .5) * .04;   // grain also kills banding
  o = vec4(col, 1.);
}`;
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
  if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(x); return x; };
const pr = gl.createProgram();
gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
gl.linkProgram(pr); gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const uRes = gl.getUniformLocation(pr, 'uRes'), uTime = gl.getUniformLocation(pr, 'uTime');

const SCALE = 0.5;                       // render at half resolution, upscale with CSS
function resize(){ const d = Math.min(devicePixelRatio, 1.5) * SCALE;
  c.width = innerWidth * d | 0; c.height = innerHeight * d | 0;
  gl.viewport(0, 0, c.width, c.height); gl.uniform2f(uRes, c.width, c.height); }
addEventListener('resize', resize); resize();

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let visible = true, raf = 0;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(performance.now()); }).observe(c);
document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(performance.now()); });
function loop(now){ cancelAnimationFrame(raf);
  gl.uniform1f(uTime, still ? 20 : now / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (!still && visible && !document.hidden) raf = requestAnimationFrame(loop); }
loop(performance.now());
</script>
```

Key decisions in that code: a single oversized triangle instead of a quad (no diagonal seam, fewer vertices); `layout(location = 0)` pins the attribute slot so no lookup is needed; `alpha: false` so the compositor skips blending; resolution capped and halved because smooth fields do not need native resolution; grain added in the shader, which both adds texture and dithers away 8-bit banding.

Loss of context happens (GPU reset, mobile backgrounding). Listen for `webglcontextlost`, call `preventDefault()`, and rebuild on `webglcontextrestored`. If `getContext('webgl2')` returns null, keep the CSS background colour or a pre-rendered image as the fallback — design that fallback first, it is what slow devices and some users will see.

For heavier scenes or compute-driven fields, see [[techniques/webgpu]]; to integrate with a 3D scene, render the shader as a full-screen plane in [[techniques/three-d-scenes]].

## Accessibility

- Mark the canvas `aria-hidden="true"`; it is decoration. Any meaning must exist in HTML.
- Contrast: text over a moving field must meet 4.5:1 against the *brightest and darkest* values the shader can produce under that text, not the average. Constrain the palette in the text region, or add a scrim layer.
- Reduced motion: render one representative frame (pick a fixed `uTime`, as above) and stop the loop. Do not merely slow it down.
- Animated backgrounds visible for more than 5 seconds need a pause control under WCAG 2.2.2 unless they are purely decorative and subtle; a pause toggle is cheap, add it.
- Avoid luminance flicker: keep the per-frame change in brightness small and the temporal frequency of large-area changes well under 3 Hz.

## Performance

**Load the shader after the content.** Render real headings, copy and a static fallback image or CSS gradient first. Then import the WebGL code once the page is usable, for example on `requestIdleCallback` or when the section nears the viewport, and cross-fade the canvas in. The page is readable and indexable without the effect, and a failed context or slow GPU leaves the fallback in place.

Cost is `pixels × instructions per pixel`. A 2560×1440 display at DPR 2 is 14.7 million pixels per frame — 880 million shader invocations per second at 60 fps. Therefore:

- Cap DPR at 1.5 and render at 0.5 scale for soft fields: about 1/9 of the native pixel count.
- Keep fbm octaves to 4–5; each octave is another noise evaluation per pixel.
- Run at 30 fps for slow ambient motion (skip every other rAF) — viewers cannot distinguish 30 from 60 fps on a slow-moving gradient.
- Stop rendering when off-screen or tab-hidden (both handled above). An idle shader that keeps rendering at 60 fps can double laptop power draw.
- Use `powerPreference: 'low-power'` to keep laptops on the integrated GPU.
- Budget: under 4 ms GPU time per frame on a mid-range laptop and under 8 ms on a mid-range phone; check in the DevTools Performance panel's GPU track.
- Bundle cost is near zero (a few KB of GLSL); three.js adds ~150 KB gzipped if you only need a background.

## Failure modes

- **The screensaver hero.** A generic flowing gradient that says nothing about the brand. Fix: derive colour, speed and form from the art direction ([[methodologies/art-direction]]).
- **Banding.** Smooth dark gradients posterise in 8-bit output. Fix: add 1–2% grain or blue-noise dither in the shader.
- **Battery drain.** Full-resolution rendering, never paused. Fix: scale, cap DPR, pause off-screen.
- **Unreadable copy.** Bright regions drift under white text. Fix: mask the field around text, add a scrim, or limit palette luminance.
- **Mobile precision artefacts.** `mediump` floats and large `uTime` values cause stepping after minutes. Fix: `highp`, and wrap time (`mod(uTime, 1000.)`) with periodic motion.
- **Blank canvas on failure.** Shader compile error or context loss shows nothing. Fix: CSS background fallback and logged compile errors.
- **Resize stretching.** Forgetting to update `uRes` distorts the field after rotation.
