---
id: techniques/variable-fonts
type: technique
title: Variable Fonts
summary: "Using variable font axes (weight, width, optical size, slant, custom axes) for responsive typography, fine hierarchy, performance and motion: loading, subsetting, font-variation-settings vs high-level properties, and animation cost."
categories: [all]
intensity: [0, 5]
keywords: [variable font, font axes, wght, opsz, font-variation-settings, responsive typography, font loading, variable type animation]
cost: low
role: type
material: []
a11y_risk: low
conflicts: []
related: [disciplines/typography, motion/kinetic-typography, disciplines/responsive-layout, disciplines/design-tokens, disciplines/accessibility]
---

# Variable Fonts

A variable font stores a continuous design space instead of separate static styles. One file can contain every weight from 100 to 900, widths from condensed to extended, and an optical-size axis that adjusts letterforms for small and large sizes. For design, that means hierarchy with finer steps and typography that adapts to its container. For performance, it often means one request instead of four to eight.

## When to use

Use variable fonts:

- **Almost always for UI and editorial text** when the chosen family offers a variable version: one file replaces regular, medium, semibold and bold, and enables intermediate weights (e.g. 450 for body on dark backgrounds, where text looks heavier).
- **For optical sizing** (`opsz`): small text gets wider spacing, larger x-height and sturdier strokes; display sizes get tighter spacing and finer detail. This is a legibility feature, not an effect.
- **For responsive width** (`wdth`): a headline can condense on narrow screens instead of wrapping into four lines.
- **For motion** ([[motion/kinetic-typography]]): weight or width transitions on hover, beat-synced weight pulses in motion graphics, scroll-linked axis changes for display type.
- **For dark-mode compensation**: reduce weight by 20–50 units on light-on-dark text to counter irradiation.

Use static fonts when you need only one or two styles and the variable file is much larger (variable files with many axes can reach 300–500 KB), or when a specific face only exists as statics. Avoid custom-axis gimmicks (animated "wonky" axes) in functional UI.

## Implementation

**Loading.** Declare the axis ranges in `@font-face` so the browser can map high-level properties to the variable file:

```css
@font-face {
  font-family: "Inter Var";
  src: url("/fonts/inter-var-latin.woff2") format("woff2-variations"),
       url("/fonts/inter-var-latin.woff2") format("woff2");
  font-weight: 100 900;          /* declares the wght range */
  font-stretch: 75% 125%;        /* declares the wdth range, if present */
  font-style: oblique 0deg 10deg;
  font-display: swap;
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+2000-206F, U+20AC, U+2212;
}
```

Subset to the scripts you need (`pyftsubset` from fonttools, or `glyphhanger`) and serve WOFF2. Preload only the primary text face: `<link rel="preload" href="/fonts/inter-var-latin.woff2" as="font" type="font/woff2" crossorigin>`.

**Prefer high-level properties.** Registered axes map to standard CSS properties, which cascade and inherit correctly:

| Axis | CSS property | Example |
|---|---|---|
| `wght` | `font-weight` | `font-weight: 560` |
| `wdth` | `font-stretch` (`font-width`) | `font-stretch: 85%` |
| `opsz` | `font-optical-sizing` | `auto` (default) follows `font-size` |
| `slnt` / `ital` | `font-style` | `font-style: oblique 8deg` |

Use `font-variation-settings` only for custom axes (uppercase tags like `GRAD`, `CASL`), because it is a single property: setting `'GRAD' 50` on a child silently resets every other axis set via `font-variation-settings` on the parent. Work around it with custom properties:

```css
:root { --grad: 0; --casl: 0; }
.text { font-variation-settings: "GRAD" var(--grad), "CASL" var(--casl); }
@media (prefers-color-scheme: dark) { :root { --grad: -25; } }  /* grade: weight change without reflow */
```

The grade axis (`GRAD`), where available, changes stroke weight without changing glyph widths, so hover and dark-mode weight changes cause **no layout shift**. Plain `wght` changes widths and reflows text.

**Fluid typography with axes.** Tie width to container size so headlines adapt:

```css
.headline-wrap { container-type: inline-size; }
.headline { font-size: clamp(2.5rem, 8cqi, 7rem);
            font-stretch: clamp(75%, 60% + 3cqi, 110%); line-height: 0.95; }
```

**Tokens.** Express weights as semantic tokens (`--weight-body: 420; --weight-strong: 620; --weight-display: 760`) in [[disciplines/design-tokens]], rather than the static-era 400/700 pair.

**Animation.** Interpolate axes with a transition on the high-level property or a registered custom property:

```css
.nav a { font-weight: 450; transition: font-weight 200ms cubic-bezier(0.2, 0, 0, 1); }
.nav a:hover, .nav a:focus-visible { font-weight: 650; }
```

Reserve width/weight changes on hover for short, isolated labels where reflow does not move neighbours, or use `GRAD`, or fix the box width.

## Accessibility

- Optical sizing improves small-text legibility; leave `font-optical-sizing: auto` on.
- Body text weights below ~350 lose contrast on low-DPI and Windows screens; keep body at 400–450 on light backgrounds and do not go below 350 on dark.
- Condensed widths below ~85% reduce reading speed for long text; use them for display only.
- Weight-only distinctions (e.g. 450 vs 500) are invisible to many readers; hierarchy steps need ≥ 150 weight units or a size/colour change too.
- Animated axes respect `prefers-reduced-motion`: switch instantly or not at all.
- Respect user font-size settings: size in `rem`, and let `opsz` follow.

## Performance

- One variable WOFF2 for a Latin subset is typically 30–120 KB, versus 20–40 KB per static style. With three or more styles, variable usually wins; with one style, statics win.
- Every extra axis adds data; a font with five axes can be several hundred KB. Use an instance with only the axes you use (fonttools `varLib.instancer` can pin or limit axes).
- Animating axes re-shapes and re-rasterises glyphs each frame; fine for a few words, expensive for paragraphs. Animating `wght` also triggers layout. Keep animated text short.
- `font-display: swap` plus a size-adjusted fallback (`size-adjust`, `ascent-override`) minimises layout shift on font arrival.
- Avoid loading both variable and static versions of the same family by accident through a CSS framework or font service.

## Failure modes

- **Faux bold.** Missing `font-weight: 100 900` in `@font-face` makes the browser synthesise bold over the regular instance. Fix: declare ranges.
- **Axis reset.** A child's `font-variation-settings` wipes the parent's custom axes. Fix: custom-property pattern.
- **Layout jitter on hover.** Weight changes reflow neighbours. Fix: `GRAD`, fixed widths, or no weight animation.
- **Oversized font file.** Shipping every axis and every script. Fix: subset and instance.
- **Mud hierarchy.** Eight nearly identical weights because "we can". Fix: three or four weight tokens with clear steps.
- **Invisible text flash.** `font-display: block` on a slow network hides text for up to 3 s. Fix: `swap` with a metric-matched fallback.
