---
id: templates/prompts/cinematic-transition
type: prompt
title: Cinematic transition
summary: "Prompt for page, route or state transitions that preserve continuity: shared-element morphs with the View Transitions API, timing derived from distance and meaning, interruption safety and reduced-motion fallbacks."
tasks: [motion, design, refine]
categories: [portfolio, storytelling, marketing, ecommerce, immersive-3d, saas]
parameters: [from_state, to_state, continuity_element]
related: [techniques/view-transitions, motion/interface-motion, motion/camera-language, motion/easing-and-springs, motion/shape-morphing, motion/reduced-motion]
---

# Cinematic transition

## Usage

Use when moving between two views should explain where the user went: a project thumbnail expanding into a case study, a product card becoming its detail page, a list item opening into an editor. A good transition keeps one element continuous so the eye never loses its place. Do not use it to add spectacle to routine navigation in functional tools; there, the same template at low intensity yields a fast, quiet morph.

Parameters:

- `{{from_state}}` and `{{to_state}}` describe the two views (for example "grid of project tiles" to "full-screen case study header").
- `{{continuity_element}}` is the element that persists across the cut: an image, a title, a card surface.

Size behavior: **micro** retimes or re-eases an existing transition. **small** builds one transition. **standard** designs a transition system for a site (forward, back, sibling). **major** adds choreography across many routes and needs a transition map first.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Design {{brief}}: a transition from {{from_state}} to {{to_state}} for a {{category_name}}, intensity {{intensity}} ({{intensity_label}}).
The continuity element is {{continuity_element}}; the viewer's eye should never have to search for it.
<!-- section: context | sizes: small, standard, major -->
Motion profile: {{motion_profile}}
State what the transition communicates (deeper into hierarchy, sideways to a sibling, back out) and choose direction and scale change to match.
<!-- section: composition | sizes: standard, major -->
Stage it in three beats: departure (outgoing content clears in 100 to 200 ms), continuity (the shared element morphs position, size and corner radius), arrival (incoming content settles with a 40 to 80 ms stagger). Total duration scales with travel distance: 250 to 400 ms for small moves, up to 700 ms for full-screen morphs at high intensity.
Back navigation reverses the same path so the spatial model holds.
<!-- section: visual_system | sizes: standard, major -->
Keep aspect ratio changes believable: crop the image with object-fit during the morph rather than stretching it. Text cross-fades instead of scaling when its size changes by more than 1.5x.
<!-- section: interaction | sizes: standard, major -->
Transitions must be interruptible: a second click or a back gesture mid-transition goes to the right final state without a jump. Focus moves to the new view's main heading after arrival; screen readers announce the new page title.
<!-- section: motion | sizes: standard, major -->
Use a decelerating curve for arrival (for example cubic-bezier(0.2, 0, 0, 1)) and an accelerating curve for departure; avoid linear and overshooting curves on large surfaces.
Under prefers-reduced-motion replace spatial movement with a 150 ms cross-fade, or an instant swap.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Resources: {{resources}}
Prefer the View Transitions API: same-document transitions via `document.startViewTransition()`, cross-document ones via the `@view-transition` rule; give the continuity element a unique `view-transition-name` on both sides. Feature-detect and fall back to an instant change.
Animate only transform, opacity and clip-path; preload the destination's hero image before starting so the morph does not land on a blank box.
At major size, write a transition map first (routes, relationship, continuity element, duration) and reuse a small set of transition types across the site.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Banned moves: crossfading entire pages with nothing continuous, whole-page zoom blurs, transitions over 1 s that block input, different transitions for the same relationship, motion that hides a slow network request instead of showing progress.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria:
{{acceptance}}
Also verify: no dropped frames in a performance trace at 4x CPU throttle; rapid repeated navigation leaves no orphaned layers; focus lands on the new heading; reduced motion yields no movement; the transition works with back and forward browser buttons.
