---
id: motion/kinetic-typography
type: motion
title: Kinetic Typography
summary: "Moving type that stays readable: reading-time budgets, splitting text by line/word/glyph, variable-axis animation, beat-locked type for video, and accessible markup for split text."
categories: [marketing, storytelling, motion-graphics, event-platform, portfolio]
intensity: [2, 5]
keywords: [kinetic typography, kinetic type, text animation, split text, animated headline, title sequence, lyric video, typographic motion]
tasks: [design, motion, motion-production, explore, specify]
role: type
material: []
a11y_risk: medium
conflicts: []
related: [disciplines/typography, techniques/variable-fonts, motion/audiovisual-sync, motion/easing-and-springs, motion/reduced-motion, motion/deterministic-rendering]
---

# Kinetic Typography

Kinetic type is typography with a time axis. The words still have to be read, so every decision trades expression against legibility. The rule that keeps it honest: **motion may delay reading, but never prevent it.** A headline that animates for 600 ms and then sits still is fine; a headline that only exists as a blur is a poster nobody can read.

## Core principles

**1. Budget reading time.** Adults read roughly 4–5 words per second for short display text. Every phrase must be on screen, still and fully formed, for at least `0.3 s + 0.25 s × words` (about 1.3 s for four words) — longer for unfamiliar words, numbers and non-native audiences. In video, this hold time is the constraint that sets your cut rhythm, not the other way round.

**2. Choose the unit of motion deliberately.**
- **Line** — calm and editorial. Each line slides or unmasks in; reads like a page turning.
- **Word** — the natural unit of meaning. Best for emphasis and spoken rhythm; pairs with voiceover and beats.
- **Glyph** — maximal texture, minimal legibility. Use for short words (≤ 8 letters) or for a single hero moment. Never glyph-animate body copy.

**3. One idea moves at a time.** If the headline, the subhead and the background all animate together, the eye has no entry point. Sequence them: primary message first and with the most distinctive motion, then supporting text with a quieter treatment.

**4. Motion should mean something about the word.** "Expand" can track out; "fall" can drop; a list of features can stack like objects. When motion contradicts or ignores semantics, it becomes generic — the same rise-and-fade applied to every phrase in a template.

**5. Respect the type's construction.** Do not squash and stretch text with non-uniform `scale`; it distorts stroke contrast the designer built into the face. Animate weight, width or optical size through variable axes instead ([[techniques/variable-fonts]]), or animate position, masking and opacity.

**6. Keep a stable baseline grid.** Words that land at slightly different positions after animating make the composition look broken. Animate *to* the laid-out position, and animate transforms, not layout properties.

## Implementation

**Accessible splitting.** Splitting text into spans for animation breaks screen-reader pronunciation (letters read individually) unless you keep the original string available:

```html
<h1 class="kinetic" aria-label="Built for the long haul">
  <span aria-hidden="true"><!-- split spans injected here --></span>
</h1>
```

```js
function splitWords(el) {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  const wrap = document.createElement('span');
  wrap.setAttribute('aria-hidden', 'true');
  text.split(/\s+/).forEach((w, i) => {
    const mask = document.createElement('span');      // clips the rising word
    mask.style.cssText = 'display:inline-block;overflow:clip;vertical-align:top';
    const word = document.createElement('span');
    word.textContent = w;
    word.style.cssText = `display:inline-block;--i:${i}`;
    mask.append(word);
    wrap.append(mask, ' ');
  });
  el.replaceChildren(wrap);
}
```

```css
.kinetic span span {
  animation: rise 700ms cubic-bezier(0.05, 0.7, 0.1, 1) both;
  animation-delay: calc(var(--i) * 60ms);
}
@keyframes rise { from { translate: 0 105%; } }
@media (prefers-reduced-motion: reduce) {
  .kinetic span span { animation: fade 200ms both; }
  @keyframes fade { from { opacity: 0; } }
}
```

GSAP's SplitText (free since GSAP's licensing change) handles line detection, nested masks, `aria` and re-splitting on resize; prefer it over hand-rolled splitting when you need line units, because lines depend on layout and change with viewport width.

**Re-split on resize.** Line splits are only valid for one layout. Debounce `resize` (or use `ResizeObserver` on the container) and re-split, otherwise lines overflow after rotation on mobile.

**Font loading.** Split after `document.fonts.ready`; splitting against a fallback font measures the wrong line breaks and produces a visible jump when the web font arrives.

**Variable-axis motion.** Animating `font-variation-settings` triggers text re-shaping every frame — affordable for a headline, expensive for paragraphs. Use registered custom properties so the value interpolates:

```css
@property --wght { syntax: '<number>'; inherits: true; initial-value: 400; }
.pulse { font-variation-settings: 'wght' var(--wght); transition: --wght 300ms; }
.pulse:hover { --wght: 720; }
```

**Beat-locked type for video.** In motion graphics, place word entrances on beats or half-beats ([[motion/audiovisual-sync]]) and compute every glyph's state from time `t`, so frames can be rendered deterministically ([[motion/deterministic-rendering]]). Entrances of 6–12 frames at 30 fps (200–400 ms) feel punchy; holds come from the reading budget above.

**Composition at rest.** Design the final frame first, as a static typographic layout with hierarchy, alignment and spacing resolved ([[disciplines/typography]]). Kinetic type animates *into* a good composition; it does not substitute for one.

## Accessibility

- Keep the full text available as a single accessible name (`aria-label` on the container, split spans `aria-hidden`), or animate without splitting (masking a whole line).
- Under reduced motion, replace movement with a short opacity fade or show text immediately. Never hide content that only appears via motion.
- Looping or marquee text must have a pause control and stop after 5 seconds unless the user starts it (WCAG 2.2.2).
- Do not flash or strobe text faster than 3 per second; beat-synced flashes on fast tempos (≥ 180 BPM) can break this.
- Contrast is measured on the resting state *and* on any state held longer than ~500 ms (e.g. a dimmed word waiting for its beat).
- Captions in video must be separate from kinetic type: animated type is artwork, not a caption track.

## Verification

1. **Reading test.** Watch at 1× without prior knowledge of the copy. Every phrase can be read aloud before it leaves. If not, extend holds by 30%.
2. **Screen-reader check.** VoiceOver/NVDA reads the headline as words, once, not letter by letter.
3. **Resize test.** Rotate a phone mid-animation; lines re-split and land on the correct baseline.
4. **Font-swap test.** Throttle network to Slow 3G; no visible jump when the web font loads.
5. **Frame review.** For video, export one frame per beat and check each as a standalone poster: legible, aligned, intentional.
6. **Reduced-motion pass.** All text visible within 200 ms, no movement.
