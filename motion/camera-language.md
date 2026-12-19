---
id: motion/camera-language
type: motion
title: Camera Language
summary: "Film grammar for virtual cameras in 3D scenes, motion graphics and scroll narratives: shot sizes, move types, focal length, framing, cuts vs moves, and how to keep camera motion motivated and comfortable."
categories: [immersive-3d, motion-graphics, storytelling, marketing, portfolio]
intensity: [3, 5]
keywords: [camera move, dolly, orbit, focal length, cinematic camera, shot, framing, depth of field, parallax camera]
tasks: [motion, motion-production, design, specify, explore]
related: [techniques/three-d-scenes, motion/scroll-choreography, motion/deterministic-rendering, motion/easing-and-springs, motion/reduced-motion, methodologies/art-direction]
---

# Camera Language

The moment a scene has a camera, you inherit a hundred years of film grammar whether you use it or not. Viewers read a slow push-in as "pay attention", a pull-out as "here is the context", a handheld shake as "something is wrong". A camera that wanders because orbiting looked nice in the editor communicates nothing, and on the web it also makes people seasick. Every camera move needs a motivation.

This module applies to virtual cameras: three.js and WebGL scenes ([[techniques/three-d-scenes]]), 2.5D parallax compositions, and HTML-rendered motion graphics. It does not apply to functional interfaces; a dashboard has no camera.

## Core principles

**1. Every move has a motive.** Valid motives: _reveal_ (show what was hidden), _follow_ (keep a moving subject framed), _emphasise_ (push in on what matters), _orient_ (pull out to give context), _transition_ (carry the viewer from one scene to the next). If you cannot name the motive, lock the camera.

**2. Know the move vocabulary.**

| Move               | What it is                    | What it says                                             |
| ------------------ | ----------------------------- | -------------------------------------------------------- |
| Push-in / dolly in | Camera travels toward subject | Focus, intimacy, importance rising                       |
| Pull-out           | Camera travels away           | Context, isolation, ending                               |
| Truck / track      | Lateral travel                | Survey, parallel journey; strong parallax                |
| Pedestal / crane   | Vertical travel               | Reveal scale, arrival                                    |
| Pan / tilt         | Rotation in place             | Scanning, following a gaze                               |
| Orbit              | Circle around subject         | Inspection, object as hero (product shots)               |
| Zoom (FOV change)  | Lens change, no travel        | Flattens or deepens; feels artificial — use deliberately |
| Dolly-zoom         | Travel + opposite FOV change  | Unease, revelation; use once, if ever                    |

Translation creates parallax (near objects move faster than far ones), which is what sells depth. Pans and zooms do not create parallax, which is why a zoom on a 3D scene looks like a 2D scale.

**3. Shot size sets the relationship.** Wide shots establish place and scale; medium shots show the subject in context; close-ups isolate detail and texture. Sequences usually move wide → medium → close as understanding grows, then back out to resolve.

**4. Focal length is a design choice.** In three.js, `PerspectiveCamera` takes a _vertical_ field of view. Approximate full-frame equivalents: FOV 60° ≈ 21 mm (wide, distorted edges), 40° ≈ 33 mm (natural), 25° ≈ 54 mm (portrait-like), 15° ≈ 91 mm (compressed, product-shot flatness). Product hero shots look most premium at 20–30° with the camera pulled back; wide FOVs make products look cheap and bulbous.

**5. Frame with composition rules.** Place the subject on thirds or dead centre with intent, leave lead room in the direction of motion, keep horizons level unless the tilt is the point (Dutch angle = unease). Composition rules from [[disciplines/composition-hierarchy]] apply to every frame of a move, not just the first and last.

**6. Moves ease in and out, slowly.** Real cameras have mass. Use long, gentle curves — `cubic-bezier(0.45, 0, 0.55, 1)` or critically damped springs — over 1.5–4 s for narrative moves. Linear camera motion is acceptable only for constant drifts. Never overshoot a camera; bounce reads as a broken rig.

**7. Cut when the space changes; move when it continues.** A move implies continuous space and time. If the next idea is in a different place, cut (or use a match cut on shape or colour). Long chains of fly-throughs between unrelated scenes exhaust the viewer.

## Reference values

| Choice               | Value                                                                                            | Effect                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| Wide lens            | 24–28 mm equivalent, about 65–75° vertical FOV in three.js                                       | Space, scale, slight distortion at edges; establishing shots |
| Normal lens          | 40–50 mm, about 40–47° FOV                                                                       | Neutral, closest to the eye; product and interface scenes    |
| Portrait / telephoto | 85–135 mm, about 15–25° FOV                                                                      | Compression, isolation of the subject, calm                  |
| Shot length          | 2–4 s for cuts in a loop or reel; 6–10 s for a slow establishing move                            | Shorter feels urgent, longer contemplative                   |
| Dolly speed          | Travel at most 10–20% of the frame per second for calm moves                                     | Faster reads as action and needs motion blur                 |
| Easing for moves     | Ease in-out with long tails (e.g. cubic-bezier(0.65, 0, 0.35, 1)), or a critically damped spring | Cameras have mass; linear moves feel robotic                 |

For converting lenses: vertical FOV = 2 · atan(sensor height / (2 · focal length)), with a 24 mm full-frame sensor height.

## Implementation

**Path-based moves.** Define a camera path and a separate look-at target path, both as curves, and sample them by eased progress. Moving the target separately from the camera is what makes moves feel authored rather than orbited.

```js
import * as THREE from 'three';
const camPath = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.2, 8), new THREE.Vector3(2.5, 1.6, 5), new THREE.Vector3(1, 1.1, 2.6)]);
const lookPath = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.8, 0), new THREE.Vector3(0.3, 0.9, 0), new THREE.Vector3(0.4, 1, 0)]);
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2); // cubic in-out

function placeCamera(camera, progress) {
  // progress 0..1 from time or scroll
  const p = ease(THREE.MathUtils.clamp(progress, 0, 1));
  camera.position.copy(camPath.getPointAt(p));
  camera.lookAt(lookPath.getPointAt(p));
}
```

Use `getPointAt` (arc-length parameterised), not `getPoint`, or speed will vary with control-point spacing.

**Scroll-driven cameras.** Map scroll progress to `progress` with damping so wheel steps do not jitter: `smoothed += (target - smoothed) * (1 - Math.exp(-dt * 8))`. Frame-rate-independent damping matters: a fixed `0.1` lerp per frame moves twice as fast at 120 Hz. See [[motion/scroll-choreography]].

**Pointer parallax.** Small camera offsets toward the pointer add life to hero scenes. Cap at ±2–3% of the frame and damp heavily; disable on touch and under reduced motion.

**Depth of field.** Shallow focus directs attention but costs a full-screen blur pass; use it on hero shots, not ambient backgrounds. Rack focus (shift focal distance) is a gentle alternative to a cut for shifting attention.

**Offline renders.** In motion graphics, compute the camera from time `t` only, so any frame can be rendered on its own ([[motion/deterministic-rendering]]). Add motion blur through subframe accumulation — camera moves without motion blur strobe noticeably at 24–30 fps.

**Camera shake.** If used, generate from smooth noise (sum of 2–3 sine waves at 3–9 Hz with small amplitudes, or Perlin noise), never `Math.random()` per frame. Amplitude under 0.5° rotation for subtle handheld feel.

## Accessibility

- Large camera motion is the strongest vestibular trigger on the web. Under `prefers-reduced-motion: reduce`, replace moves with cuts between still framings, or a crossfade, and disable pointer parallax and shake.
- Never move the camera without user input or a clear start at intensity below 4; autoplaying fly-throughs on load should be short (< 3 s) and skippable.
- Text placed in a 3D scene must stay readable through the move: keep it screen-aligned or render it as HTML overlay at rest positions.
- Provide equivalent content outside the canvas (headings, descriptions) for screen readers; the camera story is invisible to them.
- Avoid rapid rotation: keep angular velocity under ~30°/s for scroll-driven and autoplay moves.

## Verification

1. **Shot list.** For each move: motive, start and end framing, duration, easing, lens. Moves without a motive are removed.
2. **Keyframe stills.** Export start, middle and end frames; each one is a well-composed image on its own.
3. **Speed check.** Plot camera speed over time; it should ramp smoothly with no spikes (spikes reveal non-arc-length sampling).
4. **Refresh-rate check.** Run on 60 Hz and 120 Hz displays; damping must feel identical.
5. **Comfort test.** Watch the full sequence at full screen on a laptop; if anyone on the team feels discomfort, shorten or slow the moves.
6. **Reduced-motion pass.** The sequence becomes cuts or fades with all information preserved.
