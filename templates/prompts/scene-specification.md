---
id: templates/prompts/scene-specification
type: prompt
title: Scene specification
summary: "Prompt that turns a creative direction into a buildable scene spec: a layer ladder, asset slots with focal points, a scroll-window table, a motion table, and an acceptance description of the first viewport. Precision instead of adjectives."
tasks: [design, redesign, explore]
categories: [marketing, portfolio, ecommerce, storytelling, event-platform, motion-graphics, immersive-3d]
parameters: [pattern, assets, scroll_length]
related: [workflows/create-motion, disciplines/composition-hierarchy, motion/scroll-choreography, motion/reduced-motion, disciplines/accessibility]
---

# Scene specification

## Usage

Use after a direction is chosen (from `creative directions` or a pattern in the atlas) and before building an expressive scene: a hero, a pinned story, a product reveal. Studying how strong scene prompts communicate showed one consistent lesson: they replace adjectives with numbers and named parts. "Elegant fade" is ambiguous; "opacity 0 to 1 and translateY 24 px to 0 over 600 ms, ease-out, 80 ms stagger, starting when the section is 20 % into the viewport" can be built and checked. This template asks for that precision in five artefacts.

Parameters:

- `{{pattern}}` names the atlas pattern(s) the scene realises, for example "pinned-cinematic-stage with monumental-type-behind-subject".
- `{{assets}}` lists the real media available: files, dimensions, what each shows.
- `{{scroll_length}}` is how long the scene lasts, in viewport heights (for example "300vh pinned"), or "none" for a single viewport.

Size behavior: **small** specifies one layer or one transition. **standard** writes the full spec for one scene. **major** writes specs for each scene plus the transitions between them, and a shared motion vocabulary.

## Template

<!-- section: direction | sizes: small, standard, major -->
Write a scene specification for {{brief}}, a {{category_name}} project at intensity {{intensity}} ({{intensity_label}}), realising {{pattern}}. Write the specification first; build only after it is complete and consistent.
No adjective may stand alone: every quality word is followed by the values that produce it (size, colour with opacity, duration, easing, offset).
<!-- section: layers | sizes: small, standard, major -->
1. Layer ladder. List every layer from back to front with its z-index, what it contains, how it is positioned (fixed, sticky, absolute within the stage), its blend mode if any, and whether it moves. Name which layer carries the text people must read, and confirm it is never covered by a moving layer.
<!-- section: assets | sizes: standard, major -->
2. Asset slots. Available media: {{assets}}
For each slot: the file, its aspect ratio and rendered size at 1440 and 375 px, its focal point (as percentages), the empty zone where text may sit, and its treatment (grade, grain, mask). If a slot has no real asset, say so and specify the placeholder honestly instead of inventing one.
<!-- section: scroll | sizes: standard, major -->
3. Scroll windows. Scene length: {{scroll_length}}. Give a table with one row per beat: progress window (for example 0.00-0.20), what enters, what exits, and the property ranges each element moves through. Windows may overlap; state the easing between them. A beat that changes nothing is removed.
<!-- section: motion | sizes: small, standard, major -->
4. Motion table. Motion profile: {{motion_profile}}
For every animated element: trigger (load, in-view threshold, scroll window, pointer, state change), delay, duration, easing or spring values, and the reduced-motion alternative. Pointer-driven elements state their smoothing factor and their keyboard or touch equivalent. One signature motion; everything else supports it.
<!-- section: context | sizes: standard, major -->
Priorities:
{{priorities}}
Techniques: {{techniques}}
Stack: {{stack}}
Resources: {{resources}}
<!-- section: consistency | sizes: standard, major -->
Consistency pass before building: every colour in the spec comes from one token list with hex values and opacity steps; every duration comes from one scale; every element named in the motion table appears in the layer ladder; every asset slot is used. Fix contradictions in the spec, not in code.
<!-- section: constraints | sizes: small, standard, major -->
Project constraints: {{constraints}}
Do not add effects the pattern does not call for. Do not paste text, code or prompts from reference sites; describe what the scene needs in your own terms.
<!-- section: verification | sizes: small, standard, major -->
5. Acceptance. Describe, in three to five sentences, exactly what a visitor sees in the first viewport at 1440 x 900 and at 375 x 800 before any interaction, and what they see at progress 0.5 of the scene. The build is accepted when screenshots match these descriptions.
Acceptance criteria:
{{acceptance}}
Also verify: with reduced motion the scene is complete and readable as a still composition; all text passes contrast against the layer behind it at every progress value; layout shift stays under 0.1; the scene stays above 50 fps on a mid-range phone or degrades to its still version.
