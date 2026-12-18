---
id: templates/prompts/interactive-3d-scene
type: prompt
title: Interactive 3D scene
summary: "Prompt for a real-time WebGL or WebGPU scene with one governing concept, one interaction hook, a frame budget, feature detection with fallback, and a complete static and keyboard-accessible alternative."
tasks: [design, motion, explore]
categories: [immersive-3d, portfolio, storytelling, marketing]
parameters: [concept, interaction_hook, fallback]
related: [techniques/three-d-scenes, techniques/webgpu, techniques/shader-backgrounds, motion/camera-language, motion/reduced-motion, methodologies/art-direction, methodologies/creative-constraints]
---

# Interactive 3D scene

## Usage

Use for hero scenes, immersive portfolio pieces, data sculptures and explorable environments rendered in real time. The template keeps a 3D scene accountable: one concept, one interaction, a frame budget, and an alternative for people and devices that cannot run it. Do not use it to add 3D to functional interfaces such as dashboards or checkout.

Parameters:

- `{{concept}}` is the single idea the scene embodies, stated as subject, environment and atmosphere (for example "a paper city folding up from a map at dusk").
- `{{interaction_hook}}` is the one way the user affects the scene: pointer tilt, scroll-driven camera, drag to rotate, a toggle that changes state.
- `{{fallback}}` describes the non-3D experience: a still render, a video loop, an SVG illustration.

Size behavior: **micro** tunes one parameter such as lighting or camera easing. **small** builds a contained scene in one canvas. **standard** integrates the scene into a page with content and fallbacks. **major** builds a multi-stage experience and starts with a technical and visual plan.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Build {{brief}}: a real-time 3D scene for a {{category_name}} at intensity {{intensity}} ({{intensity_label}}).
Governing concept: {{concept}}. Every mesh, light and shader must serve this concept; cut anything that does not.
Interaction hook: {{interaction_hook}}
<!-- section: context | sizes: small, standard, major -->
Priorities:
{{priorities}}
Fallback experience: {{fallback}}
Describe the scene in three layers before coding: mood (light, time of day, palette in 3 to 5 colors), materials (roughness, translucency, texture scale), and the single motion that makes it feel alive.
<!-- section: composition | sizes: standard, major -->
Frame the scene like a shot: choose focal length (35 to 50 mm equivalent for natural, wider for spatial drama), a clear subject in a third or in the center by intent, and depth through atmospheric fog or value falloff rather than more objects.
Text and controls live in the DOM above the canvas, never rendered into it; leave a calm, low-detail area behind any text to keep 4.5:1 contrast.
<!-- section: visual_system | sizes: standard, major -->
Lighting: one key light with soft shadows, one fill, an environment map for reflections. Limit post-processing to what the concept needs (for example tone mapping plus subtle bloom); every pass costs frame time.
Techniques suggested: {{techniques}}
<!-- section: interaction | sizes: standard, major -->
The hook responds within one frame and eases toward its target (damped interpolation) so input never feels jittery. Pointer input has keyboard and touch equivalents; the canvas does not trap scroll or Tab. Provide a pause control for any continuous animation.
<!-- section: motion | sizes: standard, major -->
Motion profile: {{motion_profile}}
Camera moves on one axis at a time with ease-in-out over 1 to 3 s; idle motion is slow (under 0.2 rad/s). Under prefers-reduced-motion render a single composed frame, disable idle motion and camera drift, and keep the interaction as discrete steps.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Resources: {{resources}}
Feature-detect `navigator.gpu` before using WebGPU and fall back to WebGL2; if neither is available, or on a low-power device, show the fallback. Pause rendering when the canvas is off-screen (IntersectionObserver) or the tab is hidden.
Cap device pixel ratio at 2, compress geometry (Draco or Meshopt) and textures (KTX2), and lazy-load the scene after the page's main content.
At major size, before coding: write the concept in two sentences, a storyboard of the stages, an asset list with polygon and texture budgets, and the fallback plan; then build the fallback first.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Banned moves: floating random geometry with no relation to the concept, particle explosions on load, chromatic aberration on everything, an auto-orbiting camera with no subject, bloom so strong that text halos, scenes that block the content they introduce.
Budget: 16.7 ms per frame on a mid-range laptop, under 400 draw calls, scene payload under 5 MB.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria:
{{acceptance}}
Also verify: frame time measured in a performance trace on a throttled profile; the page is fully usable with WebGL disabled; reduced-motion shows a still frame; the canvas has an accessible name and a text description of what it shows; GPU memory stable after 2 minutes.
