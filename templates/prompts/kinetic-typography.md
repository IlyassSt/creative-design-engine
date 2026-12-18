---
id: templates/prompts/kinetic-typography
type: prompt
title: Kinetic typography
summary: "Prompt for type in motion, on the web or rendered to video: a governing idea, beat-based timing, legibility windows, per-glyph choreography with split text or variable axes, and frame-by-frame review."
tasks: [motion, motion-production, design]
categories: [motion-graphics, marketing, portfolio, storytelling, event-platform]
parameters: [message, tempo, typeface]
related: [motion/kinetic-typography, techniques/variable-fonts, motion/audiovisual-sync, motion/deterministic-rendering, disciplines/typography, motion/reduced-motion]
---

# Kinetic typography

## Usage

Use when words are the image: a title sequence, a festival or launch hero, a lyric video, an animated manifesto, a typographic interstitial. The template treats type motion like editing: one governing idea, timing on a beat grid, and guaranteed moments when the text is still and readable.

Parameters:

- `{{message}}` is the exact text, split into phrases in reading order.
- `{{tempo}}` is the rhythm source: a BPM value, a voiceover script with timings, or "self-paced" for web interactions.
- `{{typeface}}` is the family and the axes or weights available, which decides what can animate (a variable font with weight and width axes allows morphing; a static font only transforms).

Size behavior: **micro** adjusts one phrase's timing or easing. **small** animates one headline or interstitial. **standard** builds a full sequence or hero system. **major** builds a long piece synced to audio and starts with a beat sheet.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Animate {{brief}} with the text "{{message}}" set in {{typeface}}, for a {{category_name}} at intensity {{intensity}} ({{intensity_label}}).
Pick one governing idea for how words behave (they stack like freight, they breathe, they are typed by a machine) and let every move derive from it.
<!-- section: context | sizes: small, standard, major -->
Tempo: {{tempo}}
Motion profile: {{motion_profile}}
Split the message into phrases and assign each a beat count. A phrase stays fully legible and still for at least 1.5 times its reading time (roughly 250 ms per word plus 500 ms) before it leaves.
<!-- section: composition | sizes: standard, major -->
Compose each phrase as a frame: scale contrast between the key word and the rest (at least 3:1), a consistent alignment axis, and negative space that the next phrase will occupy. Treat the frame edge as part of the layout; crops of large type are allowed, crops of the key word are not.
<!-- section: visual_system | sizes: standard, major -->
One typeface family, at most two colors plus background, and texture or effects only if the governing idea demands them. Use variable axes (weight, width, slant) as animation channels before adding transforms.
Techniques suggested: {{techniques}}
<!-- section: interaction | sizes: standard, major -->
On the web, the full text exists in the DOM as real text from the first frame (animated spans carry aria-hidden while a visually hidden copy is read once). Provide pause control for loops longer than 5 seconds.
<!-- section: motion | sizes: standard, major -->
Time every event to the beat grid: entrances on downbeats, accents on off-beats, holds on full bars. Stagger glyphs by 15 to 40 ms; stagger words by 60 to 120 ms. Use firm ease-out for arrivals and quick ease-in for exits; avoid elastic or bouncing easings unless the governing idea is playful.
Under prefers-reduced-motion, show each phrase as a static composition and swap phrases with a cut or 150 ms fade.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Resources: {{resources}}
For web, split text into spans for words and characters with a splitter that preserves ligatures where possible, animate transform, opacity and font-variation-settings, and re-split on resize.
For video, write a single HTML file where every frame is a pure function of time t; drive it with a deterministic clock, capture frames headlessly, and encode with ffmpeg. Render one frame per beat as a contact sheet for review before the full render.
At major size, write a beat sheet first (bar, beat, phrase, move, hold) and review it against the audio before animating.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Banned moves: every letter flying in from random directions, glows and particle bursts on words, bouncy easing on serious messages, continuous motion with no hold, text too small to read at the output size, more than 3 animation techniques in one sequence.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria:
{{acceptance}}
Also verify: each phrase passes its legibility hold; the contact sheet reads as a coherent sequence; web version holds 60 fps and is readable by a screen reader once; video output matches the requested resolution, frame rate and duration exactly.
