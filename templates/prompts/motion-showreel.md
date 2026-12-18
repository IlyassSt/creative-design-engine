---
id: templates/prompts/motion-showreel
type: prompt
title: Motion showreel
summary: "Prompt for a rendered motion piece such as a showreel, launch film or title sequence: one concept, a banned list, beat-based edit, deterministic HTML frames, per-beat review stills and an ffmpeg encode."
tasks: [motion-production, motion]
categories: [motion-graphics, portfolio, marketing, storytelling]
parameters: [concept, duration, bpm, output_format]
related: [methodologies/procedural-motion-engineering, motion/deterministic-rendering, motion/audiovisual-sync, motion/camera-language, motion/kinetic-typography, workflows/produce-motion-graphics]
---

# Motion showreel

## Usage

Use for motion that ships as a video file: a studio or foundry showreel, a product launch film, a social clip, a conference opener. The approach is code-first and deterministic: an HTML document renders any frame from a time value, a headless browser captures frames, and ffmpeg encodes them with the audio. This makes the piece reviewable beat by beat and reproducible on re-render.

Parameters:

- `{{concept}}` is the one governing idea that all scenes express (for example "every letterform is assembled by a press").
- `{{duration}}` is the target length in seconds.
- `{{bpm}}` is the track tempo; it defines the beat and bar grid all cuts align to.
- `{{output_format}}` is resolution, frame rate, codec and aspect ratio (for example "1920x1080, 60 fps, H.264, plus 1080x1920 cut").

Size behavior: **micro** retimes a cut or fixes one scene. **small** builds a single 5 to 10 second scene. **standard** produces the full piece. **major** produces a piece with several deliverable formats and begins with a treatment and beat sheet.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Produce {{brief}}: a {{duration}}-second motion piece for a {{category_name}} at intensity {{intensity}} ({{intensity_label}}), cut to {{bpm}} BPM.
Governing concept: {{concept}}. Each scene is a variation on it; no scene introduces an unrelated visual idea.
<!-- section: context | sizes: small, standard, major -->
Output: {{output_format}}
Compute the grid: one beat = 60 / BPM seconds, one bar = 4 beats; list the bar count for the full duration and assign scenes to whole bars.
Write the banned list for this piece before designing (default below), and the 3 to 5 moves the piece will reuse.
<!-- section: composition | sizes: standard, major -->
Structure as hook (first 2 to 3 seconds carry the strongest frame), development (scenes escalate in density or scale), and resolve (logo or title held for at least 2 seconds). Each scene has one focal subject and a composition that hands the eye to the next cut.
Match cuts on shape, position or color between scenes so the edit feels continuous.
<!-- section: visual_system | sizes: standard, major -->
Limit the palette to 3 colors plus black and white, one typeface family, one texture treatment at most. Safe areas: keep text inside 90 percent of the frame and inside platform UI-free zones for vertical cuts.
Techniques suggested: {{techniques}}
<!-- section: motion | sizes: standard, major -->
Motion profile: {{motion_profile}}
Cuts land on beats, accents on off-beats, big moves resolve on the downbeat of a bar. Easing is firm and consistent across the piece (one ease-out and one ease-in-out family). Apply motion blur by sampling several sub-frames per output frame rather than a blur filter.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Resources: {{resources}}
Build one HTML file whose `render(t)` sets the entire scene for time t in seconds with no reliance on wall-clock timers, random values without a seed, or network loads during capture.
Capture with a headless browser at the exact frame rate (frame n at t = n / fps), write numbered PNGs, then encode with ffmpeg and mux the audio; verify the audio offset is zero.
Before the full render, output one still per beat (or per bar for long pieces) as a contact sheet and review it against the concept and banned list.
At major size, write a treatment (concept, mood, 6 to 10 key frames described) and a beat sheet (bar, scene, move, cut type) first, then build scenes in order.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Default banned list: lens flares and glows for their own sake, particle bursts, bouncy or elastic easing, plain crossfades between scenes, stock 3D transitions, text on screen for less than its reading time.
Flashing content must stay under 3 flashes per second to avoid seizure risk.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria:
{{acceptance}}
Also verify: duration exact to the frame; every cut within one frame of its beat; two renders of the same build are byte-identical or visually identical; contact sheet reviewed and approved before final encode; output plays in a standard player at the declared resolution and frame rate.
