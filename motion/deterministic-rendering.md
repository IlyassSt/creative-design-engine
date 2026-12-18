---
id: motion/deterministic-rendering
type: motion
title: Deterministic Rendering
summary: "Rendering browser-built motion to video frame by frame: a window.seek(t) contract, seeded randomness, Playwright capture, temporal supersampling and velocity motion blur, FFmpeg encodes, seamless loops and frame-level QA."
categories: [motion-graphics, storytelling, marketing, portfolio, immersive-3d]
intensity: [2, 5]
keywords: [render to video, frame capture, headless render, motion blur, ffmpeg, playwright, seamless loop, mp4 export, gif export]
tasks: [motion-production, motion, review, learn-technique]
related: [motion/audiovisual-sync, motion/camera-language, motion/kinetic-typography, motion/easing-and-springs, methodologies/procedural-motion-engineering, workflows/produce-motion-graphics]
---

# Deterministic Rendering

Real-time browser animation and offline video are different media. In a browser, a dropped frame is skipped and nobody notices; in a video, every frame is a permanent artifact. Screen-recording an animated page produces stutter, inconsistent timing and compression mush. The reliable method is to make the page a **pure function of time** and photograph it one frame at a time, then encode the frames.

This is the offline-video branch of motion described in [[motion/interface-motion]]: no user input, no interruption, unlimited render time per frame, and a fixed frame rate.

## Core principles

**1. Every frame is `render(t)`.** The visual state at time `t` must depend only on `t` (and fixed inputs: assets, seed, resolution). Not on how long the page has been open, not on the previous frame, not on the machine's speed. If `render(4.2)` is called before `render(1.0)`, both frames must still be correct. This is what lets you render out of order, in parallel, and re-render a single bad frame.

**2. Ban wall-clock time.** `Date.now()`, `performance.now()`, `requestAnimationFrame` timestamps, `setTimeout` choreography, CSS animations left running, and video elements left playing all tie output to real time. Replace each with the seek time.

**3. Ban unseeded randomness.** `Math.random()` gives a different particle field every run and every frame. Use a seeded PRNG and derive per-element randomness from stable keys (element index), not from call order.

**4. No integration across frames.** Physics stepped per frame (`v += a; x += v`) depends on frame history. Use closed-form solutions (analytic springs, see [[motion/easing-and-springs]]), or pre-simulate once at a fixed step into a lookup table and sample it by `t`.

**5. Review cheaply before rendering fully.** Render one frame per beat or per scene first and inspect them as stills. A full 60-second 1080p render at 30 fps is 1,800 frames; finding a typo at frame 1,640 is expensive.

## Implementation

### The page contract

Every renderable page exposes three things:

```js
window.__duration = 12;            // seconds
window.__ready = false;            // true once fonts, images, shaders are loaded
window.seek = async (t) => { /* set the whole scene to time t, then resolve */ };
```

A minimal implementation that controls CSS animations, the Web Animations API, canvas and video together:

```js
function mulberry32(seed) {        // seeded PRNG, ~2^32 period
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
const rand = mulberry32(1337);
const stars = Array.from({ length: 300 }, () => ({ x: rand(), y: rand(), phase: rand() * Math.PI * 2 }));

window.seek = async (t) => {
  for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; }  // CSS + WAAPI
  drawCanvas(t);                                                  // your pure draw(t)
  for (const v of document.querySelectorAll('video')) {
    v.pause(); v.currentTime = t;
    await new Promise(r => v.addEventListener('seeked', r, { once: true }));
  }
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); // flush paint
};

await document.fonts.ready;
await Promise.all([...document.images].map(i => i.decode()));
window.__ready = true;
```

Library notes: GSAP timelines can be paused and set with `tl.seek(t)` (also call `gsap.ticker.lagSmoothing(0)`); Anime.js v5 exposes `engine.update(time)` for external clocks; Remotion bakes this contract into React components through `useCurrentFrame()`; the HyperFrames toolchain follows the same model.

### Playwright capture loop

```js
import { chromium } from 'playwright';
const fps = 30, W = 1920, H = 1080;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.goto(new URL('./scene.html', import.meta.url).href);
await page.waitForFunction(() => window.__ready === true);
const dur = await page.evaluate(() => window.__duration);
for (let f = 0; f < Math.round(dur * fps); f++) {
  await page.evaluate(t => window.seek(t), f / fps);
  await page.screenshot({ path: `frames/${String(f).padStart(5, '0')}.png` });
}
await browser.close();
```

Use `deviceScaleFactor: 2` with half the viewport for crisp text at the same output size. For alpha, set `omitBackground: true` and keep the page background transparent. To parallelise, split frame ranges across several browser pages — safe only because of principle 1.

### Motion blur

Without motion blur, fast movement at 24–30 fps strobes. Two approaches:

**Temporal supersampling** (accurate, expensive). Render N subframes inside each frame's shutter interval and average them. With a 180° shutter (film standard) the shutter is open for half the frame: sample `t = f/fps + (i/N) × 0.5/fps` for `i = 0…N−1`. For canvas/WebGL, accumulate inside `seek`:

```js
// inside a canvas renderer; ctx draws to an offscreen buffer, acc is the visible canvas
accCtx.globalCompositeOperation = 'source-over';
accCtx.clearRect(0, 0, W, H);
for (let i = 0; i < N; i++) {
  drawScene(off, t + (i / N) * shutter / fps);
  accCtx.globalAlpha = 1 / (i + 1);        // running average: keeps weights equal
  accCtx.drawImage(off.canvas, 0, 0);
}
accCtx.globalAlpha = 1;
```

For DOM pages, capture at `fps × N` and let FFmpeg average: `-vf "tmix=frames=8,select='eq(mod(n\,8)\,7)',setpts=N/(30*TB)"` turns 240 fps captures into 30 fps with 8-sample (360°) blur. Use N = 8 for typical motion, 16–32 for very fast moves. Do not average in 8-bit sRGB if you can avoid it: averaging in linear light gives brighter, more physical streaks for light-on-dark elements.

**Velocity-based blur** (cheap, approximate). Compute each object's on-screen velocity `v` in px/frame from its analytic position at `t` and `t − 1/fps`, then blur along that direction with length `|v| × shutterFraction`. In canvas, draw the object 4–8 times along the vector with alpha `1/k`; in SVG use `feGaussianBlur stdDeviation="${len/2} 0"` inside a group rotated to the velocity angle; in shaders, sample along a velocity buffer. It fails on rotation and overlapping objects, where supersampling remains correct.

### Encoding with FFmpeg

```bash
# Master: H.264, broad compatibility. yuv420p is required for most players; dimensions must be even.
ffmpeg -framerate 30 -i frames/%05d.png -c:v libx264 -preset slow -crf 18 \
  -pix_fmt yuv420p -movflags +faststart -r 30 out.mp4

# Web delivery, smaller: crf 23-28. Lower crf = higher quality (18 is visually lossless for most content).
# Alpha master for editors: ProRes 4444
ffmpeg -framerate 30 -i frames/%05d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le out.mov

# GIF with a generated palette (two passes, far better than direct GIF encoding)
ffmpeg -i out.mp4 -vf "fps=15,scale=720:-1:flags=lanczos,palettegen=stats_mode=diff" palette.png
ffmpeg -i out.mp4 -i palette.png -lavfi \
  "fps=15,scale=720:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=4" out.gif
```

`-framerate` (before `-i`) declares the input frame rate; `-r` (after) sets output rate. Mismatched values silently duplicate or drop frames. For odd dimensions add `-vf "scale=trunc(iw/2)*2:trunc(ih/2)*2"`. Gradients band in 8-bit H.264; add subtle grain or dither in the scene, or encode 10-bit (`-pix_fmt yuv420p10le`) where the player supports it.

### Seamless loops

For a loop of period `T`, every time-varying value must be periodic in `T`:

- Use `t mod T` for timelines, and make all oscillation frequencies integer multiples of `1/T`: `sin(2π·k·t/T)`.
- For noise, sample along a circle in noise space so the path returns to its start: `noise(r·cos(2πt/T), r·sin(2πt/T), z)`.
- Render frames `0 … T·fps − 1`. Frame `T·fps` equals frame 0; rendering it creates a one-frame hitch at the loop point.
- Particles: give each a phase offset and compute its position from `(t/T + phase) mod 1`.

### Frame-by-frame QA

```bash
# Contact sheet: one frame every 15 (every 0.5 s at 30 fps), 6x5 grid
ffmpeg -i out.mp4 -vf "select='not(mod(n\,15))',scale=320:-1,tile=6x5" -frames:v 1 -update 1 sheet.png
# Determinism check: identical per-frame hashes across two renders
ffmpeg -i run1.mp4 -f framemd5 run1.md5 && ffmpeg -i run2.mp4 -f framemd5 run2.md5
```

Review the contact sheet for composition, then scrub the first and last second frame by frame (loop seams, fades), then inspect every cut point.

## Accessibility

- Burn-in captions are artwork; deliver a separate WebVTT or SRT caption file for any spoken content, and keep on-screen text within the title-safe area (inner 90%).
- Check flashes: no more than three general flashes per second, and no saturated red flashing (WCAG 2.3.1). Tools such as PEAT can analyse the encoded file.
- When the video is embedded on a page, autoplay must be muted, have a visible pause control, and respect `prefers-reduced-motion` by showing a poster frame instead of autoplaying.
- Provide a text description or transcript for informational videos.
- Keep text on screen long enough to read (see [[motion/kinetic-typography]]).

## Verification

1. **Purity test.** Call `seek(5)`, then `seek(1)`, then `seek(5)` and screenshot each `seek(5)`; the images must be byte-identical (CPU rendering) or visually identical (GPU).
2. **Grep test.** The scene source contains no `Date.now`, `performance.now`, `Math.random`, or unmanaged `setTimeout`/`setInterval`.
3. **Beat stills first.** Render one frame per beat or scene and approve them before the full render.
4. **Frame count.** Frames on disk = `duration × fps`; `ffprobe -count_frames` on the output agrees.
5. **Loop seam.** Play the loop for 3 cycles; no hitch, no pop, no duplicated frame.
6. **Encode check.** Output opens in QuickTime, a browser `<video>` and a phone; colours match the PNGs; no banding on gradients.
7. **Contact sheet review** for composition, and frame-step through every cut.
