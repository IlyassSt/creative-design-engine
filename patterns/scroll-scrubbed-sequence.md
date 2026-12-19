---
id: patterns/scroll-scrubbed-sequence
type: pattern
title: Scroll-scrubbed image sequence
summary: "A pre-rendered sequence of frames (a product turning, a liquid pouring, a building assembling) is drawn to a canvas frame by frame as the visitor scrolls, giving film-quality motion under the visitor's control."
related: [techniques/canvas-2d, techniques/scroll-driven-animations, motion/scroll-choreography, techniques/image-treatment, motion/reduced-motion]
categories: [marketing, ecommerce, storytelling, immersive-3d]
avoid: [dashboard, saas, desktop-app, ai-assistant]
intensity: [4, 5]
keywords: [image sequence, scroll video, frame scrubbing, scroll scrub, canvas frames, product turntable, apple style scroll, sequence animation, scrollytelling video, frame cache]
cost: high
material: [photographic]
composition: object-centred
motion_language: scroll-scrubbed
a11y_risk: medium
conflicts: [patterns/pinned-cinematic-stage]
uses: [techniques/canvas-2d, techniques/scroll-driven-animations, techniques/image-treatment]
stack: [canvas 2d, image decode api, intersection observer, video with currentTime (alternative)]
typography: "Sparse captions placed in the frame's empty zone, entering at specific frame ranges; one headline at the start, one call to action at the end."
assets: "60-150 frames rendered or filmed with a locked camera and consistent light, exported at two sizes (desktop and phone) as compressed WebP or AVIF."
tradeoff: "The most cinematic product motion achievable on the web; heavy downloads, a long production pipeline and a mandatory still alternative."
verification: studied
sources: ["source|motionsites-web-builder@1.0.0:references/techniques/INDEX.md (scroll-scrubbed video with canvas frame cache, cost heavy; boomerang loop)|no-license-study-only|2026-12-19", "source|motionsites-web-builder@1.0.0:references/techniques/video-and-media.md (frame cache, framing and focal point guidance)|no-license-study-only|2026-12-19", "source|textura-agency/ai-design-vault@f0cdc2b:.claude/skills/optimize-3d-scene/references/patterns.md (prewarm before handoff; chunk long decodes; iOS URL-bar resize)|Unlicense|2026-12-19"]
---

# Scroll-scrubbed image sequence

## Concept and effect

A short film (an object rotating, a bottle filling, a garment unfolding, a building rising) is rendered as a numbered sequence of still frames. Inside a pinned section, scrolling chooses the frame: scroll down and the film plays forward, scroll up and it rewinds, stop and it holds. Because every frame is a finished render, the motion has the lighting, depth of field and detail of film, yet the visitor drives it. Captions appear at chosen frame ranges like subtitles.

## Creative rationale

Use it for physical products whose form, finish or mechanism is the selling point, when real renders or footage exist: hardware, vehicles, cosmetics, drinks, architecture. Compared with real-time 3D, it gives better image quality and predictable performance on weak devices, at the cost of interactivity (one path only) and download size. It is a single signature moment per page.

Avoid it when no high-quality frames can be produced; a scrubbed sequence of mediocre renders magnifies their flaws.

## Visual anatomy

- **Runway and pinned stage**: as in [[patterns/pinned-cinematic-stage]], a tall section with a sticky viewport.
- **Canvas**: full stage size, frame drawn with cover-fit and a defined focal point.
- **Frame index**: mapped from scroll progress, optionally smoothed.
- **Captions**: short lines tied to frame ranges, in the empty zone of the footage.
- **End state**: the last frame holds while a call to action appears.

## Implementation

Preload frames into `Image` objects (or `ImageBitmap`s via `createImageBitmap`) and wait for `decode()` before the section becomes interactive; drawing undecoded frames causes stutter. Load progressively: first every eighth frame (so scrubbing works coarsely at once), then fill in. On scroll, compute progress from the runway's bounding box, convert to a frame index, and draw only when the index changes, inside `requestAnimationFrame`. Size the canvas once for its device pixel ratio (capped at 2), and on phones avoid resizing on every `resize` event, since mobile browsers fire it when the address bar collapses and the redraw flickers.

A `<video>` with `currentTime` set from scroll is lighter to ship but seeks unreliably between keyframes; encode with a keyframe on every frame if you use it, and test on iOS.

## Assets

Render or film with a locked camera, consistent light and a neutral background that matches the page. 60–150 frames is typical; more frames make smoother slow scrolling but cost bandwidth. Export two sets: desktop (around 1600 px wide) and phone (around 800 px), WebP or AVIF at quality chosen by eye. Budget: aim under 4 MB for the phone set. Name frames with zero-padded indices.

## Motion and interaction

Map scroll to frames linearly; smoothing (exponential follow of the target index) hides uneven wheel input but must not lag far behind the scroll. Captions fade in over 6–10 frames. Keep the runway proportional to frame count (about 15–25 px of scroll per frame). Reverse playback should look as good as forward; avoid sequences with an obvious direction of time (liquid pouring up) unless that is the joke.

## Responsive alternatives

Phones load the smaller frame set and may use half the frames (every second frame) with a shorter runway. On slow connections (Save-Data, effective type 2g or 3g), skip the sequence and show three key frames as a static strip with captions. Portrait screens need a focal point set per frame range so the subject stays centred when the frame is cropped.

## Accessibility and performance

- Reduced motion: replace the scrub with a still (the most informative frame) or a short set of stills in normal flow.
- Captions are real text in DOM order; the canvas has a text alternative describing what the sequence shows.
- Downloads are large: lazy-start loading when the section approaches the viewport, never on initial page load, and respect Save-Data.
- Decode before interaction; keep drawing to one canvas; free bitmaps when leaving the page.

## Failure modes

- **Stutter**: frames decoded during scroll.
- **Page-weight blowout**: a 20 MB sequence on the home page.
- **Flicker on mobile**: canvas resized on every address-bar change.
- **No story**: a product rotating 360 degrees with nothing learned; tie frame ranges to features.
- **Lag**: heavy smoothing makes the film trail the scroll by a second.

## Prompt fragments

- "Pin a canvas stage inside a runway of 100vh plus 20 px per frame. Preload 120 WebP frames (phone set at 800 px), decode them before enabling the section, loading every eighth frame first."
- "Map scroll progress linearly to frame index; draw only when the index changes; cap DPR at 2 and do not resize the canvas on mobile resize events."
- "Captions enter at frames 20, 55 and 95 in the empty upper-left zone. Under reduced motion or Save-Data, show frames 1, 60 and 120 as a static strip."
- "Acceptance: scrolling at any speed never shows a blank or half-drawn frame."

## Provenance

Studied: the MotionSites technique index and its video-and-media recipes (local skill copy, no declared license, read for study only) cover scroll-scrubbed video through a canvas frame cache, boomerang loops for non-looping clips, and framing guidance (focal point, empty zone) that this pattern applies to captions; the textura-agency 3D optimisation notes (Unlicense) contribute prewarming before handoff, chunking long decodes and the mobile address-bar resize problem. The progressive loading order, the runway sizing rule and the Save-Data alternative are our synthesis.
