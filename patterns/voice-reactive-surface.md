---
id: patterns/voice-reactive-surface
type: pattern
title: Voice-reactive interface surface
summary: "A visual surface (a form, a ring, a line, a type axis) that responds to live audio level and spectrum, so a voice assistant visibly listens, thinks and speaks. State, not decoration."
related: [disciplines/conversational-interfaces, motion/audiovisual-sync, techniques/canvas-2d, motion/reduced-motion, disciplines/accessibility]
categories: [ai-assistant, mobile-app, motion-graphics, immersive-3d]
avoid: [dashboard, ecommerce, corporate]
intensity: [2, 4]
keywords: [voice interface, audio reactive, listening state, voice assistant, waveform, microphone visualisation, speaking indicator, analysernode, audio level, conversational ui]
cost: medium
material: []
composition: conversational
motion_language: audio-reactive
a11y_risk: medium
conflicts: []
uses: [disciplines/conversational-interfaces, motion/audiovisual-sync, techniques/canvas-2d, techniques/variable-fonts]
stack: [web audio api analysernode, getusermedia, canvas 2d or svg, css custom properties]
typography: "Live transcript in a calm reading face beneath the surface; state labels (Listening, Thinking, Speaking) always present as text."
assets: "None beyond the drawn form; the visual is generated from audio data and a small set of state colours."
tradeoff: "Makes an invisible exchange legible and trustworthy; needs microphone permission, honest states and a text path for people who cannot or will not speak."
verification: synthesized
sources: ["own|disciplines/conversational-interfaces (turn states, transcript, interruption)|MIT|2026-12-19", "source|DavidHDev/react-bits@14b5503:src/content/TextAnimations/TextPressure/TextPressure.jsx (axis values driven by a continuous input, idle stop)|MIT+Commons-Clause (study only)|2026-12-19", "docs|developer.mozilla.org Web Audio API AnalyserNode (getByteFrequencyData, smoothingTimeConstant)|CC-BY-SA|2026-12-19"]
---

# Voice-reactive interface surface

## Concept and effect

A voice assistant has no screen layout to speak of: the conversation happens in sound. A voice-reactive surface gives it a visible body: a single form (a ring, a line, a soft blob, or the weight of a word) that moves with the audio. While the person speaks, the form follows their voice level; while the assistant thinks, it settles into a slow, distinct rhythm; while the assistant speaks, it follows the assistant's output. The visitor always knows who has the turn, and that the system is actually hearing them.

The effect is trust through feedback. It is state communication first and expression second.

## Creative rationale

Use it for voice-first products, in-car or kiosk assistants, accessibility tools, and AI products whose differentiator is conversation. The visual should carry the brand's character in its *shape and rhythm* rather than in ornament: a precise, thin line for a professional tool, a soft volume for a companion app, a typographic pulse for a product about language. One form, three or four states, is enough; the discipline is to make the states unmistakable.

It is wrong to add a reactive orb to a text chatbot that never listens to audio: then the motion lies about what the system is doing.

## Visual anatomy

- **The form**: one shape driven by two or three numbers derived from audio (overall level, low-band energy, high-band energy).
- **States**: idle (still, or a very slow breath), listening (follows input level), thinking (a regular, non-audio rhythm such as a slow rotation or a travelling highlight), speaking (follows output level), and error or muted (static, labelled).
- **Transcript**: the words, appearing as recognised, in a readable face; partial results visually distinct from final ones.
- **Controls**: mute, stop or interrupt, and switch to typing, always visible.

## Implementation

Get microphone input with `getUserMedia({ audio: true })` only after a clear user action, route it into an `AnalyserNode` (FFT size 256–1024, `smoothingTimeConstant` around 0.7), and each frame read `getByteFrequencyData` into a reused array. Reduce it to a few values: RMS level from time-domain data, and averaged energy in two or three bands. Smooth again with an attack/release follower (fast rise, slower fall) so the form breathes rather than jitters. Map values to custom properties (`--level`, `--low`, `--high`) and let CSS or a small canvas renderer draw the form. For the assistant's speech, analyse the output audio element the same way.

A typographic variant maps level to a variable-font axis of the assistant's name or a key word ([[patterns/variable-font-proximity]]). Stop the loop entirely in idle and muted states.

## Assets

No media. Define a state palette (three or four colours with clear contrast against the background), one shape, and timing constants for the thinking rhythm. If sound effects mark turn changes, keep them short and optional.

## Motion and interaction

Listening motion follows the voice with a small lag (30–60 ms attack, 150–300 ms release). Thinking motion must be visibly different from listening, so people do not keep talking into a system that has stopped listening. Transitions between states take 200–300 ms. Interrupting (tapping, or speaking over the assistant) must stop speech output and switch to listening immediately.

## Responsive alternatives

On phones the form sits above the transcript and below the controls, sized to about 40 % of the viewport width; on watches or small embedded screens, reduce it to a single bar or dot that still distinguishes the states by shape or rhythm, not by colour alone.

## Accessibility and performance

- Every state must also be announced as text and via a polite live region ("Listening", "Thinking", "Speaking"); colour and motion alone are not enough.
- Offer typing as an equal alternative, not a buried fallback; some people cannot speak or are in places where they cannot.
- Show captions of the assistant's speech for deaf and hard-of-hearing users.
- Reduced motion: keep state changes, but replace level-following motion with discrete steps (for example three level bars) or a static icon per state.
- Microphone access only after explicit action, with a visible recording indicator; stop the stream when listening ends.
- Cost: analysis is cheap; keep drawing to one small canvas or a few CSS properties at display refresh rate.

## Failure modes

- **Decorative orb**: motion that ignores the audio, so it lies about listening.
- **Indistinct thinking state**: people keep talking because nothing visibly changed.
- **Jitter**: raw FFT values mapped directly to size.
- **No text path**: voice-only interaction excludes users and noisy environments.
- **Always-on microphone**: the stream stays open after the turn ends.

## Prompt fragments

- "Drive one ring from the microphone: RMS level controls radius (±12 %), low-band energy controls stroke weight; smooth with 40 ms attack and 220 ms release."
- "Four states with distinct rhythms: idle still, listening follows the voice, thinking rotates a highlight once every 1.6 s regardless of audio, speaking follows the output level. Each state is also shown as a text label and announced politely."
- "Typing is always available beside the microphone button; interrupting stops speech immediately."
- "Acceptance: with sound muted and motion reduced, a visitor can still tell which state the assistant is in."

## Provenance

Synthesized: the state model (turn-taking, transcript, interruption, text alternative) comes from our existing conversational-interfaces discipline; the idea of driving variable-font axes from a continuous input, with an idle stop and a visibility pause, was studied in React Bits' TextPressure (MIT plus Commons Clause, study only); the audio analysis approach follows the Web Audio API AnalyserNode documentation on MDN. No external voice-interface implementation was studied in this pass, so the pattern is marked synthesized rather than studied.
