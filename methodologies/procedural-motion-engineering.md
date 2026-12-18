---
id: methodologies/procedural-motion-engineering
type: methodology
title: "Procedural motion engineering"
summary: "Build motion as a pure function of time: concept, constraints, storyboard, contact sheet, seek(t) implementation, render and QA, with continuous transformations between scenes and a clear split between interface, cinematic and offline work."
tasks: [motion, motion-production, specify, learn-technique]
keywords: [motion graphics, procedural animation, seek, storyboard, contact sheet, render, camera, beats, deterministic, launch film, explainer]
related: [methodologies/visual-specification-engineering, methodologies/art-direction, methodologies/creative-constraints, motion/deterministic-rendering, motion/camera-language, motion/audiovisual-sync, motion/kinetic-typography, motion/shape-morphing, motion/interface-motion, motion/reduced-motion, workflows/produce-motion-graphics, workflows/create-motion]
---

# Procedural motion engineering

Procedural motion treats every frame as the output of a function: `frame = render(t)`. Nothing depends on what happened in the previous frame, no random numbers drift, no timers race. This makes motion reproducible, scrubbable, reviewable frame by frame and renderable offline at any resolution. It also forces the important design decisions to happen up front, in a concept and a storyboard, rather than emerging from tweaking easing curves at random.

## When to use

First classify the work, because the method differs:

- **Interface motion** (state changes, menus, toasts, page transitions in a product). Short, 100 to 400 ms, interruptible, driven by user input. Use [[motion/interface-motion]] and springs. This methodology applies only lightly: specify durations and meaning, skip the storyboard.
- **Cinematic web motion** (scroll-driven stories, hero sequences, product reveals on a marketing page). Timeline is driven by scroll or by time, runs live in the browser, must stay interactive and respect reduced motion. Use the full process up to implementation, with `t` mapped from scroll progress.
- **Offline motion** (launch films, explainers, social clips, showreels). Rendered to video with no live user. Use the full process including render and frame QA; performance only matters for render time.

Never import cinematic choreography into functional interfaces. A 1.2 s camera move on a settings page is a defect regardless of its craft.

## Process

**1. Concept.** One governing idea in one sentence. "A single line draws the product's data path from sensor to dashboard" is a concept. "Cool transitions showing features" is a tour of effects. Every scene must express the concept; a scene that does not is cut.

**2. Constraints.** From [[methodologies/creative-constraints]]: palette, one or two typefaces, resolution and fps (for example 1920x1080 at 60 fps, or 1080x1920 for vertical), total duration, tempo if there is music (for example 120 BPM, so one beat is 500 ms and one 4/4 bar is 2 s), and a banned list. A typical banned list for product films: crossfades, lens flares, glows used as decoration, particle bursts, camera shake, bouncy overshoot on text, stock HUD corners.

**3. Storyboard by beats.** Divide the duration into beats or bars. For each beat write: what is on screen, what changes, what the change means. Each major beat gets one visible change; dead time exists only when there is text to read (roughly 200 ms per word for short labels, never under 1.2 s for a full sentence).

| Bar | Time | Event | Meaning |
|---|---|---|---|
| 1 | 0.0 to 2.0 s | Dot appears, extends into a line | Sensor reading begins |
| 2 | 2.0 to 4.0 s | Line bends into chart axis | Raw data becomes insight |
| 3 | 4.0 to 6.0 s | Axis becomes dashboard frame, camera pulls back | Context: the product |

**4. Design continuous transformations.** Scenes should grow out of each other through a shared element: a shape morphs into the next layout, a word's letters rearrange into the next word, a card zooms to become the full screen. Shared elements carry the viewer's attention across the cut; crossfades drop it. Plan which element persists through each boundary. For 2D to 3D transitions, keep the element's screen-space position and size identical at the hand-off frame, then let the camera reveal depth (see [[motion/camera-language]]).

**5. Camera.** Decide whether there is a camera at all. If yes, give it motivated moves only: push in to focus, pull out to reveal context, track to follow. Specify position, target and field of view at keyframes, and ease camera moves more gently than object moves (for example spring damping ratio 1.0 for camera, 0.8 for objects) so the frame does not wobble.

**6. Contact sheet.** Before full implementation, render or draw one still per beat at final resolution and lay them out in a grid. Review composition, legibility, off-grid elements and cramped text here; fixing a still is ten times cheaper than fixing an animation.

**7. Implement seek(t).** Write one pure function that sets the whole scene for a given time.

```js
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
// progress of a segment [a, b] at time t
const seg = (t, a, b) => clamp01((t - a) / (b - a));

function seek(t) {
  const draw = easeOut(seg(t, 0.0, 2.0));
  line.style.strokeDashoffset = String(1 - draw);
  const bend = easeOut(seg(t, 2.0, 4.0));
  line.setAttribute('d', lerpPath(straight, axis, bend));
  camera.scale = 1 - 0.35 * easeOut(seg(t, 4.0, 6.0));
}
```

Rules: no `Math.random()` without a seeded generator, no state carried between calls, no `setTimeout` or CSS transitions inside the scene, fonts and images loaded before the first seek. For live playback, call `seek(performance.now() / 1000 - start)` in `requestAnimationFrame`; for scroll, call `seek(progress * duration)`; for render, call `seek(frame / fps)` per captured frame. Libraries that expose a seekable timeline (GSAP timelines with `.seek()`, Anime.js v5 with `engine.update(time)` for external loops, Remotion's frame-based model) fit this pattern. See [[motion/deterministic-rendering]].

**8. Render.** Capture frames with a headless browser (Playwright) and encode with ffmpeg. For motion blur, render N sub-frames per frame (for example 8) at `t + i / (fps * N) * shutter` and average them. Encode H.264 with `-pix_fmt yuv420p` for compatibility, CRF 16 to 20; keep a lossless master if the film will be re-edited.

**9. QA.** Review the contact sheet of the final render, then the full video at speed, then frame-step through every transition.

## Outputs

- Concept sentence and constraint list with banned items.
- Beat storyboard table with meaning per beat.
- Transition plan naming the shared element at every scene boundary.
- Camera keyframe table if a camera exists.
- Contact sheet image (one frame per beat).
- Source with a single `seek(t)` entry point, deterministic.
- Rendered output: video file plus poster frame, or for live web, the scroll or time binding and a reduced-motion static fallback.

## Verification

- **Determinism.** Render the same time twice and pixel-compare; the result must be identical. Seek to times out of order (5.0, 1.0, 3.2) and compare with in-order playback.
- **Concept coverage.** Every storyboard beat cites the concept. Cut any that do not.
- **Transition audit.** No crossfade at any scene boundary unless the constraint list explicitly allows one; each boundary has a named shared element.
- **Legibility.** Every text element is on screen, still, for at least its reading time, at a size of at least 4 percent of frame height for video.
- **Loop seam.** For loops, the first and last frames are identical.
- **Beat alignment.** With music, key events land within one frame of their beat.
- **Reduced motion** (live web only): with `prefers-reduced-motion: reduce`, the piece shows a composed static state or a sequence of stills with no camera movement or parallax. See [[motion/reduced-motion]].
- **Performance** (live web only): sustained 60 fps on a mid-range laptop; no frame over 50 ms during scroll.
