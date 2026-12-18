---
id: disciplines/typography
type: discipline
title: Typography
summary: "Type scales, measure, leading, optical sizing, x-height pairing, ink width and font loading — the decisions that make text readable first and expressive second."
categories: [all]
tasks: [initialize, audit, explore, design-system, redesign, design, review, refine, quick]
keywords: [typography, type scale, font, line height, leading, measure, font pairing, font loading, variable font, x-height]
related: [disciplines/optical-alignment, disciplines/spacing-rhythm, disciplines/composition-hierarchy, disciplines/design-tokens, techniques/variable-fonts, motion/kinetic-typography]
---

# Typography

Most interfaces are 80–95% text by area of attention. Typography is therefore the primary carrier of both identity and usability: a page with ordinary color and no imagery can still feel authored if its type is deliberate, and no amount of effects rescues type that is hard to read.

## Core principles

**A scale, not a list of sizes.** Pick a ratio and derive sizes from it so steps feel related. Compact product UI works with a tight ratio (1.125–1.2) because headings must not overpower dense content; editorial and marketing pages can use 1.25–1.333 for body-to-heading and break the scale deliberately for one display size. Keep the scale short: 6–8 steps cover nearly every interface. Fluid scales interpolate between a mobile and desktop ratio with `clamp()`:

```css
:root {
  --step-0: clamp(1rem, 0.96rem + 0.2vw, 1.125rem);      /* body */
  --step-1: clamp(1.2rem, 1.1rem + 0.5vw, 1.5rem);
  --step-2: clamp(1.44rem, 1.25rem + 0.95vw, 2rem);
  --step-4: clamp(2.07rem, 1.6rem + 2.4vw, 3.55rem);      /* display */
}
```

Always mix a `rem` term into fluid values so browser zoom and user font-size preferences still scale text (WCAG 1.4.4 Resize Text).

**Measure.** Comfortable line length for continuous reading is 45–75 characters, with ~66 as a centre. Set it with `max-width: 65ch` on the text container, not on the page grid. UI labels and table cells are not "reading" and can be shorter; long-form text wider than ~85ch causes return-sweep errors where the eye lands on the wrong next line.

**Leading tracks size and measure.** Body text: 1.4–1.6 unitless line-height. Leading must *decrease* as size grows — display text at 1.0–1.15, headings 1.15–1.3 — because the absolute gap becomes visually huge at 64px. Wider measures need slightly more leading to guide the return sweep. Always use unitless `line-height` so it inherits proportionally.

**x-height and cap height drive pairing and perceived size.** Two fonts at the same `font-size` can differ by 15% in visible height because x-height ratios differ (e.g. ~0.48 vs ~0.55 of the em). When pairing, match x-heights or compensate: CSS `font-size-adjust: 0.52` normalises the fallback or secondary face to the same x-height. Pair by contrast in one dimension (serif vs sans, geometric vs humanist) while keeping x-height and stroke weight compatible; pairing two faces that differ in everything reads as accidental.

**Ink width (color of the text block).** Weight, width and spacing together set the "grey value" of a paragraph. A light weight on a dark background looks thinner due to halation; increase weight by one step (e.g. 400 → 450 on a variable font) or add slight letter-spacing in dark mode. Body text below 400 weight is fragile on low-DPI Windows screens.

**Optical sizing.** Small text needs larger apertures, looser spacing and lower contrast between thick and thin strokes; display text wants tighter spacing and more contrast. Variable fonts with an `opsz` axis do this automatically when `font-optical-sizing: auto` (the default). Without `opsz`, apply manual tracking: roughly +0.01em at 12–14px, 0 at body, −0.01 to −0.03em at 40px and above. All-caps labels need +0.05–0.1em tracking.

**Font loading is a layout concern.** Web fonts cause layout shift and invisible text. Use `font-display: swap` for body text (or `optional` where brand fidelity matters less than stability), preload only the one or two files used above the fold, subset to needed glyph ranges, and tune the fallback so the swap does not move layout:

```css
@font-face {
  font-family: "Brand Fallback";
  src: local("Arial");
  size-adjust: 104%;
  ascent-override: 92%;
  descent-override: 24%;
  line-gap-override: 0%;
}
body { font-family: "Brand", "Brand Fallback", system-ui, sans-serif; }
```

Self-host WOFF2, ship one variable file instead of four static weights when more than two weights are used, and keep the total font payload under ~100 KB for product UI.

**Numbers are typography too.** Use `font-variant-numeric: tabular-nums` wherever numbers align in columns or update live (tables, timers, prices in lists); use proportional figures in running prose. See [[disciplines/data-visualization]].

## Application by context

- **Dashboard and SaaS:** one family, usually a neutral sans with a large x-height and tabular figures; scale ratio 1.125–1.2; base 14–16px; weight and color carry hierarchy more than size. Heading sizes rarely exceed 24–28px.
- **Marketing and landing pages:** a display face can carry identity; one oversized headline (5–9vw, clamped) creates the focal point while body remains 17–20px. Limit to two families. Headline leading 0.95–1.1, tighten tracking.
- **Editorial and storytelling:** serif or humanist body at 18–21px, 1.5–1.65 leading, strict 60–70ch measure, real typographic details (proper quotes, en dashes, hanging punctuation where supported via `hanging-punctuation`, small caps through `font-variant-caps`).
- **Portfolio:** typography is often the art direction itself; expressive scales (1.5+) and a single distinctive face are appropriate, provided navigation and case-study body text stay conventional.
- **Mobile apps:** respect the platform text system — Dynamic Type on iOS, sp units and font scaling on Android. Body ≥ 16px/17pt. Layouts must survive 200% text scaling without truncating essential labels.
- **Desktop apps:** denser base (13–14px), system UI fonts are acceptable and often preferable for platform fit.
- **Motion graphics and kinetic type:** sizes are set against frame height, not viewport width; legibility windows depend on on-screen duration (roughly 0.3s per word minimum). See [[motion/kinetic-typography]].
- **AI assistants:** streamed responses are long-form reading; set 65–72ch measure, comfortable leading, and monospace for code with clear distinction from prose.

## Common mistakes

- Too many sizes: ten near-identical sizes (15, 16, 17px) produce noise without hierarchy. Collapse to the scale.
- Fluid type using only `vw`, which disables zoom scaling and makes text tiny on narrow phones or huge on ultrawide monitors.
- Identical line-height for body and display text, producing gaping headlines.
- Full-width paragraphs on desktop (120+ characters per line).
- Pairing two display personalities, or a serif and sans with mismatched x-heights so one looks a size smaller.
- Thin weights (100–300) for body text or on dark backgrounds.
- Preloading every weight, or loading fonts from a third-party CDN that blocks rendering, causing CLS > 0.1 on swap.
- Letter-spacing lowercase body text to look "premium", which damages word shapes.
- Centered multi-line paragraphs longer than three lines; ragged left edges slow reading.
- Proportional figures in tables, so columns of numbers jitter and misalign.

## Verification

- Count distinct computed `font-size` values on a page (via `getComputedStyle` over all text nodes); more than 8 signals a missing scale.
- Measure characters per line of the main text container: target 45–75 (`container width / average char width`, or count a rendered line).
- Body `line-height` between 1.4 and 1.65; display text ≤ 1.2.
- Zoom to 200%: no clipped or overlapping text, no horizontal scroll at 1280px viewport (WCAG 1.4.4); text spacing override (line-height 1.5, letter 0.12em, word 0.16em, paragraph 2em) causes no loss of content (WCAG 1.4.12).
- Lighthouse or WebPageTest: CLS attributable to font swap < 0.05; font bytes reported; no render-blocking font CSS.
- Numeric table columns use `tabular-nums` (inspect computed `font-variant-numeric`).
- Body text contrast ≥ 4.5:1 (see [[disciplines/color]]).
- Visual check at 375px and 1440px that the heading-to-body size ratio still produces a clear first read.
