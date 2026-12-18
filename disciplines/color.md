---
id: disciplines/color
type: discipline
title: Color
summary: "Building palettes in OKLCH, assigning semantic roles, balancing dominance (60/30/10 as a flexible guide), and meeting WCAG 2.2 contrast with APCA as an advisory check."
categories: [all]
tasks: [initialize, audit, explore, design-system, redesign, design, review, refine, quick]
keywords: [color, colour, palette, oklch, contrast, dark mode, theme, semantic colors, 60/30/10, apca, wcag contrast]
related: [disciplines/design-tokens, disciplines/accessibility, disciplines/data-visualization, disciplines/composition-hierarchy, methodologies/art-direction]
---

# Color

Color carries identity, hierarchy, state and meaning at the same time, which is why it fails in so many ways. Treat it as a system of roles with measurable relationships, not a list of favourite hex values. Choose the palette's character from the art direction; derive everything else with rules.

## Core principles

**Work in OKLCH.** OKLCH (lightness, chroma, hue) is perceptually uniform: equal steps in `L` look equally different, and changing hue at fixed `L` does not change perceived brightness the way HSL does (HSL yellow at 50% lightness is far brighter than HSL blue at 50%). This makes ramps, dark themes and contrast predictable. It is supported in all current browsers.

```css
:root {
  --brand-500: oklch(0.62 0.17 255);
  --brand-600: oklch(0.54 0.17 255);           /* darker step: lower L, same hue */
  --brand-100: oklch(0.95 0.03 255);           /* tint: high L, low chroma */
  --brand-hover: oklch(from var(--brand-500) calc(l - 0.06) c h);
}
```

Build each ramp (50–950) by stepping `L` roughly evenly, reducing chroma toward the light and dark ends (very light and very dark colors cannot hold high chroma and will clip out of sRGB). Keep hue nearly constant, or shift it slightly (a few degrees warmer in lights, cooler in darks) for a more natural ramp. Check gamut: high-chroma OKLCH values may be outside sRGB; browsers clip, which can shift the result. Provide an sRGB-safe fallback or keep chroma moderate for UI colors.

**Semantic roles, not raw colors.** Components should reference roles: `surface`, `surface-raised`, `text`, `text-muted`, `border`, `accent`, `accent-contrast` (text on accent), `focus`, `success`, `warning`, `danger`, `info`. Roles map to primitives per theme; that mapping is what makes dark mode and rebrands cheap (see [[disciplines/design-tokens]]).

**Balance dominance: 60/30/10 as a compositional guide.** A palette reads coherent when one color family dominates (roughly 60% of the visible area, usually neutral surfaces), a secondary supports it (~30%: secondary surfaces, imagery, large type), and an accent is scarce (~10% or less: primary actions, focus, key data). Treat the numbers as a ratio of attention, not a rule. Product UI often lands closer to 85/12/3, because accents must stay rare to keep signalling interactivity; a campaign page might flip to a dominant saturated brand field with neutral text as the secondary. The principle that holds is *clear dominance plus a scarce accent*; equal shares of three saturated colors almost always look chaotic.

**Contrast requirements (WCAG 2.2, AA).**
- Body text: ≥ 4.5:1 against its background (1.4.3).
- Large text (≥ 24px regular or ≥ 18.66px bold): ≥ 3:1.
- Non-text UI components and meaningful graphics (input borders, icons conveying meaning, focus indicators, chart lines): ≥ 3:1 against adjacent colors (1.4.11).
- Disabled controls and pure decoration are exempt, but do not dim placeholder text below 4.5:1 if it carries instructions.

**APCA as an advisory second opinion.** WCAG 2's ratio misjudges some pairs: it over-rates mid-tone text on dark backgrounds and under-rates light text on saturated colors. APCA (Accessible Perceptual Contrast Algorithm, candidate for WCAG 3) reports `Lc` values that account for polarity and font size. Useful guide points: Lc 90 preferred for body text, Lc 75 minimum for body text, Lc 60 for other content text, Lc 45 for large headings, Lc 30 for non-text elements and placeholder. APCA is not a legal conformance standard; pass WCAG 2.2 first, then use APCA to catch dark-mode pairs that pass the ratio but read poorly.

**Color never carries meaning alone (1.4.1).** Pair status color with an icon, text label, pattern or position. Around 8% of men have some form of color vision deficiency; red/green confusions are the most common.

**Dark themes are re-designed, not inverted.** Use dark grey surfaces (OKLCH L ≈ 0.15–0.25) rather than pure black for most UI, elevate with lighter surfaces instead of shadows, reduce chroma of accents (saturated colors vibrate on dark), and avoid pure white text on near-black for long reading (L ≈ 0.92–0.95 is calmer). Respect `prefers-color-scheme` and set `color-scheme: light dark` so form controls and scrollbars match.

## Application by context

- **Dashboards and SaaS:** mostly neutral (often 90%+), one brand accent for actions, a separate, reserved semantic palette for status, and a validated categorical palette for charts that does not reuse status colors. See [[disciplines/data-visualization]].
- **Corporate:** brand color as accent and in imagery; restrained neutrals for credibility. Accessibility compliance is often contractual.
- **Marketing and campaign:** a dominant brand field or gradient can carry the page; ensure text on brand color still hits 4.5:1 — test white and near-black text on every brand step.
- **Portfolio and storytelling:** palette is part of the art direction; a limited palette (two or three hues) usually conveys authorship better than many.
- **E-commerce:** product imagery supplies color; UI chrome stays neutral so products are true to life; sale/price highlights use the accent sparingly.
- **Mobile apps:** follow platform dynamic color where appropriate (Material You derives a scheme from wallpaper); system colors on iOS adapt to dark mode and increased contrast automatically.
- **Motion graphics and immersive 3D:** color grading and lighting create mood; keep on-screen text contrast checked frame by frame, especially over moving footage.

## Common mistakes

- Picking ramps in HSL so steps of "the same lightness" look uneven across hues.
- Accent color used for headings, icons, links, borders and badges at once, so it stops signalling action.
- Brand color that fails 4.5:1 with both white and black text, used as a button background anyway.
- Grey text on colored backgrounds (low chroma grey on saturated blue reads muddy); tint the text toward the background hue instead.
- Status conveyed only by red/green dots.
- Dark mode by inverting lightness, producing glowing saturated colors and lost elevation.
- Transparent overlays (`rgba` text) whose contrast changes with whatever is behind them.
- Gradients where text contrast passes at one end and fails at the other.

## Verification

- Compute WCAG contrast for every text/background token pair and every UI-component/adjacent pair; report failures (axe, Lighthouse, or a script over the token file).
- For text over gradients or images, sample the worst-case region, not the average.
- Run APCA on text pairs, especially dark-mode ones, and flag anything below Lc 60 for body content.
- Simulate deuteranopia, protanopia and tritanopia (Chrome DevTools > Rendering > Emulate vision deficiencies); status and chart series must stay distinguishable.
- Greyscale screenshot: hierarchy and states still readable.
- Measure accent area: count pixels within the accent hue range on a screenshot; if the accent exceeds ~15% in product UI, it is likely overused.
- Toggle `prefers-color-scheme` and `forced-colors: active`: no lost borders, focus rings or icons (use `CanvasText`, `Highlight` system colors where needed).
- Components reference only semantic tokens; grep for raw hex/oklch values outside the token source.
