---
id: workflows/produce-motion-graphics
type: workflow
title: "Produce motion graphics"
summary: "Make a rendered film (launch video, explainer, kinetic type, showreel) from one governing concept through beat storyboard, contact sheet, deterministic seek(t) build, headless render and frame-level QA."
tasks: [motion-production]
size: major
related: [methodologies/procedural-motion-engineering, methodologies/art-direction, methodologies/creative-constraints, motion/deterministic-rendering, motion/camera-language, motion/audiovisual-sync, motion/kinetic-typography, templates/prompts/motion-showreel, templates/prompts/cinematic-transition]
---

# Produce motion graphics

Offline motion has no user to wait for and no input to respond to, so it can be held to a film standard: every frame composed, every cut motivated, every render reproducible. This workflow wraps [[methodologies/procedural-motion-engineering]] into the full major-size process.

## Activation

Use when the user asks for a launch film, product video, explainer, kinetic typography piece, animated chart for social, title sequence or showreel that will be rendered to a video file. For animation that lives in a website or app, use [[workflows/create-motion]].

## Steps

1. **Discover.** Collect the message, the audience and the platform (16:9 at 1920 by 1080, 9:16 at 1080 by 1920, square 1080 or 1440), the duration, music if any (tempo in BPM), and assets: product UI screenshots, logos, fonts.
2. **Understand.** Write what the viewer must know or feel at the end. One sentence.
3. **Art direct.** Write the governing concept in one sentence, three mood words and the type and palette stance ([[methodologies/art-direction]]).
4. **Constrain.** Fix resolution, fps, palette, typefaces and the banned list (for example crossfades, decorative glows, particle bursts, camera shake, overshooting text) per [[methodologies/creative-constraints]].
5. **Explore.** Write the beat storyboard: each bar or beat with on-screen content, change and meaning. Plan the shared element at every scene boundary.
6. **Specify.** Render a contact sheet (one still per beat at final resolution). Review legibility, composition and off-grid elements before animating. Fix stills first.
7. **Implement.** Build one HTML file or composition with a single deterministic `seek(t)` entry point. No unseeded randomness, no carried state, fonts loaded before first frame.
8. **Render.** Capture frames headlessly, with optional sub-frame motion blur, and encode with ffmpeg (H.264, yuv420p, CRF 16 to 20; keep a lossless master).
9. **Inspect.** Watch at full speed, then frame-step every transition. Check audio sync.
10. **Refine.** Fix the weakest beats, re-render only affected ranges where possible.
11. **Verify.** Run the determinism, legibility, loop and sync checks below.

## Outputs

- Concept, mood words, constraints and banned list.
- Beat storyboard table and transition plan.
- Contact sheet image.
- Source composition with `seek(t)`.
- Rendered video, poster frame and lossless master.

## Exit criteria

- Rendering the same time twice produces identical frames.
- No scene boundary uses a crossfade unless the constraints explicitly allow it; each boundary has a named shared element.
- Every text element stays still for at least its reading time and is at least 4 percent of frame height.
- Key events land within one frame of their beat when music is used.
- Loops have identical first and last frames.
- File plays in the target platform's player without re-encoding.
