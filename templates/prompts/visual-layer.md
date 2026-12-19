---
id: templates/prompts/visual-layer
type: prompt
title: Parameterised visual layer
summary: "Prompt for one self-contained, stack-agnostic visual layer (background, hero effect, 3D scene, transition) with named parameters, a performance budget, static and reduced-motion states, progressive loading and stack translation notes."
tasks: [design, explore, learn-technique, specify]
categories: [marketing, portfolio, storytelling, ecommerce, event-platform, motion-graphics, immersive-3d]
parameters: [layer, subject, controls]
related: [methodologies/visual-specification-engineering, techniques/shader-backgrounds, techniques/three-d-scenes, techniques/image-filled-typography, motion/reduced-motion, methodologies/visual-quality-assurance]
---

# Parameterised visual layer

## Usage

Use when the work is one visual effect rather than a page: an animated background, a hero treatment, a 3D scene, a masked transition or a generative texture. The pattern produces the effect as **one self-contained HTML file** with named controls. It runs with no build step and no dependencies beyond what the file declares, so it can be reviewed in a browser before anyone integrates it, then translated into the project's stack.

The structure is original to this engine, generalised from studying how effect libraries and prompt marketplaces package visual ideas (see `research/notes/resources-deep-2026-12-19.md`). No third-party prompt text is used.

Parameters:

- `{{layer}}` names the effect in plain words ("slow caustic light on a pool floor behind the hero").
- `{{subject}}` is what the layer is about in this product, the reason it exists ("swimwear made from recycled nylon").
- `{{controls}}` lists the parameters a designer will want to tune ("speed, light colour, distortion strength, grain").

Size behavior: **small** renders the direction, implementation and verification for a quick effect. **standard** and **major** add the control contract, the performance budget, fallbacks and translation notes.

## Template

<!-- section: direction | sizes: small, standard, major -->

Build {{layer}} as a single self-contained HTML file for {{brief}}. It exists because of {{subject}}; if a viewer cannot connect the effect to that, simplify it. Creative intensity {{intensity}} ({{intensity_label}}).
<!-- section: controls | sizes: standard, major -->

Expose these controls as CSS custom properties or a small config object at the top of the file, each with a default, a range and a one-line description: {{controls}}. Changing a control must not require editing code elsewhere. Add a `?still=1` URL parameter that renders one composed frame with all motion stopped.
<!-- section: implementation | sizes: small, standard, major -->

Use the lightest technique that achieves the look: CSS first, then SVG filters, then Canvas 2D, then WebGL. Declare any dependency in a comment at the top with its license. Render real content (headings, copy) as HTML above or around the layer; the layer is decoration and must never contain the only copy of information.
Stack: {{stack}}
<!-- section: performance | sizes: standard, major -->

Budget: under 16 ms per frame on a mid-range phone (target 60 fps; degrade to 30 fps rather than drop frames), under 150 KB of script and assets for the layer, and no work while the layer is offscreen or the tab is hidden. Load heavy code (WebGL, large textures) after the page is usable, behind a static first frame that matches the animated look.
<!-- section: fallbacks | sizes: standard, major -->

Under prefers-reduced-motion show the static composed frame. When WebGL or the required CSS feature is missing, show the same static frame. Text over the layer keeps 4.5:1 contrast at every frame; measure the worst frame, not the average.
<!-- section: translation | sizes: standard, major -->

End the file with translation notes for the project's stack: where the layer mounts, how controls map to props or tokens, how to pause it on route changes, and what to delete if the project already has a renderer.
<!-- section: constraints | sizes: small, standard, major -->

Project constraints: {{constraints}}
<!-- section: verification | sizes: small, standard, major -->

Verify by opening the file directly: the still frame is composed and readable, every control changes the look within its range, reduced motion stops all movement, there are no console errors, and a performance profile at 4× CPU slowdown shows no long frames.
{{acceptance}}
