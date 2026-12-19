---
id: disciplines/conversational-interfaces
type: discipline
title: Conversational and voice interfaces
summary: "Designing chat, voice and agent interfaces: turn-taking, the states between turns (listening, thinking, streaming, acting), interruption, confirmation, errors and recovery, transcripts, latency budgets and accessible speech."
categories: [ai-assistant, mobile-app, saas]
tasks: [design, redesign, refine, review, specify]
keywords: [voice interface, voice assistant, voice ui, conversational, chat interface, chatbot, assistant ui, agent ui, speech, turn-taking, streaming response, wake word]
related: [disciplines/interaction-design, disciplines/information-architecture, disciplines/accessibility, motion/interface-motion, motion/reduced-motion, core/quality-levels]
---

# Conversational and voice interfaces

A conversation is an interface whose layout is time. The design work is less about screens than about turns and the states between them. Who is speaking, what the system is doing right now, how to interrupt it, and how to recover when it misunderstands. Visual craft still matters, but it serves legibility of state, not decoration.

## Core principles

- **Always show whose turn it is.** Every moment is in exactly one state: idle, listening, thinking, responding (streaming or speaking), acting (running a tool or task), waiting for confirmation, or error. Each state needs a distinct, non-colour cue: shape, label, motion pattern or sound.
- **Latency is a design material.** Acknowledge input within 100 ms (a visual or audible receipt). Show a thinking state from about 300 ms. Stream partial output as early as it is useful. Past about 2 s, say what is happening ("Checking three recipes…") instead of only animating.
- **Interruption is a first-class action.** Users must be able to stop speech, cancel generation and correct mid-turn. Barge-in on voice and a visible Stop control in chat are the same principle.
- **Confirm in proportion to consequence.** Reading a recipe needs no confirmation. Sending a message, buying or deleting needs an explicit summary and a yes. Irreversible actions need a summary the user can hear or read in full before agreeing.
- **The transcript is the source of truth.** Voice output should be mirrored as text, and actions taken should appear in the transcript as events ("Timer set: 12 min"). That gives recall, accessibility and a way to correct.
- **Personality comes from language and timing, not mascots.** Word choice, brevity, how the system handles not knowing, and the rhythm of its turns carry the identity. A logo that pulses is not a character.

## Application by context

| Context | Priorities | Typical decisions |
|---|---|---|
| Hands-busy voice (cooking, driving, workshop) | Short turns, barge-in, glanceable state | One step per turn, "next" and "repeat" commands, large step number on screen, earcons for listening start and stop, no reliance on reading |
| Chat assistant in a product | Streaming legibility, actions as events, editable prompts | Message width 60–75 characters, code and tables rendered properly, tool calls shown as collapsible events, regenerate and edit controls |
| Agent running long tasks | Progress, control, trust | A plan the user can see and change, step-by-step status, pause and stop, a final report with evidence and links |
| Support and transactional bots | Escalation and accuracy | Visible handoff to a person, a summary before any account change, never invent policy, quote sources |
| Accessibility-first (screen reader, low vision) | Predictable announcements | `aria-live="polite"` for streamed text in sentence-sized chunks, no announcement per token, focus kept in the composer, speech rate controls |

**Motion and sound.**

- Use a listening indicator that responds to input level (an amplitude meter, not a decorative loop).
- Thinking states should be calm and stop when the system is idle. Under reduced motion, replace motion with a text label.
- Earcons should be short (under 300 ms), distinct for start, stop and error, and optional.

**Visual hierarchy.**

- The user's turns and the system's turns differ by alignment or treatment, not only by colour.
- System actions (events) read differently from system speech.
- The composer, the Stop control and the current state are always visible.

## Common mistakes

- An animated orb or gradient blob as the only state indicator. It says "AI" but not "listening" versus "thinking".
- Token-by-token screen reader announcements, or streaming that reflows the page so the user loses their place.
- No way to stop a long spoken answer, or to correct a misheard word without starting over.
- Confirming everything (friction) or nothing (risk), instead of scaling with consequence.
- Hiding what an agent did. Actions without a visible record break trust and make errors impossible to undo.
- Persona copy ("I'd be delighted to help!") instead of useful brevity. Filler costs seconds in voice.
- Treating the empty state as a marketing hero. It should offer three concrete starting points drawn from real tasks.

## Verification

- Walk every state (idle, listening, thinking, streaming, acting, confirmation, error, offline) and check that each has a distinct non-colour cue and a text equivalent.
- Measure the time to first acknowledgement (under 100 ms) and to first useful output, and check the copy shown past 2 s.
- Interrupt in every state: stop speech, cancel generation, edit the last prompt. Nothing should be lost.
- With a screen reader, stream a long answer and confirm announcements arrive in sentence-sized chunks, with focus staying in the composer.
- Under `prefers-reduced-motion`, no state depends on animation.
- Check that the transcript shows every action taken, with enough detail to undo it.
