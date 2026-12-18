---
id: disciplines/design-tokens
type: discipline
title: Design tokens
summary: "Primitive, semantic and component token layers; naming conventions; CSS custom properties; the W3C DTCG format; and how theming, density and modes flow through them."
categories: [all]
tasks: [initialize, audit, design-system, redesign, design, specify, refine]
keywords: [design tokens, tokens, css variables, custom properties, theming, dtcg, style dictionary, semantic tokens, design system, dark mode]
related: [disciplines/color, disciplines/typography, disciplines/spacing-rhythm, disciplines/platform-conventions, workflows/establish-design-system, templates/prompts/design-system]
---

# Design tokens

Tokens are named design decisions stored as data: a color, a size, a duration, a radius. Their value is not in the variables themselves but in the indirection — components state *intent* ("danger text", "card padding") and the system decides the *value* per theme, brand, density and platform. A codebase with hundreds of hard-coded hex values has a palette; a codebase with tokens has a design system.

## Core principles

**Three layers.**
1. **Primitive (reference/core) tokens** hold raw values with no meaning: `color.blue.600`, `space.4`, `font.size.300`, `duration.200`. They describe *what exists*. Components never use them directly.
2. **Semantic (system/alias) tokens** assign purpose: `color.text.default`, `color.surface.raised`, `color.action.primary.bg`, `space.inset.md`, `motion.duration.short`. They reference primitives and change per theme. Most components should consume only this layer.
3. **Component tokens** scope decisions to one component when it needs independent control: `button.primary.bg`, `card.padding`. Create them sparingly — only when a component must vary independently of the semantic layer (e.g. a brand theme wants buttons fully rounded but cards not). Too many component tokens recreate hard-coding with extra steps.

**Naming describes role, not appearance.** `color.text.danger`, not `color.red-text`; `space.stack.lg`, not `space.32`. A useful order is *category → property → concept → variant → state*: `color.bg.action.primary.hover`. Keep a fixed vocabulary for variants (`subtle`, `default`, `strong`; `sm`, `md`, `lg`) and states (`hover`, `active`, `disabled`, `focus`). Never encode the value in a semantic name; it becomes a lie after the first rebrand.

**CSS custom properties as the runtime.** Semantic tokens become custom properties; themes override them by scope:

```css
:root {
  --color-blue-600: oklch(0.54 0.17 255);
  --color-neutral-50: oklch(0.98 0 0);
  --color-neutral-900: oklch(0.21 0.01 255);

  --color-surface: var(--color-neutral-50);
  --color-text: var(--color-neutral-900);
  --color-action-bg: var(--color-blue-600);
}
[data-theme="dark"] {
  --color-surface: var(--color-neutral-900);
  --color-text: var(--color-neutral-50);
}
.button-primary { background: var(--color-action-bg); color: var(--color-action-fg); }
```

Register animatable tokens with `@property` when they need interpolation (gradients, angles). Use `light-dark()` for two-mode values when the codebase targets current browsers only.

**DTCG as the interchange format.** The W3C Design Tokens Community Group format (stable specification published 2025) is the portable source of truth. Tokens are JSON objects with `$value`, `$type` and optional `$description`; groups nest; aliases use curly-brace references:

```json
{
  "color": {
    "blue": { "600": { "$type": "color", "$value": "oklch(0.54 0.17 255)" } },
    "action": {
      "bg": { "$type": "color", "$value": "{color.blue.600}", "$description": "Primary action fill" }
    }
  },
  "duration": { "short": { "$type": "duration", "$value": { "value": 150, "unit": "ms" } } }
}
```

Note that the stable spec defines color values as objects with a `colorSpace` and `components`; tooling still widely accepts strings. Check what your build tool expects. Tools such as Style Dictionary (v4+ supports DTCG), Tokens Studio and Figma variables export/import transform the JSON into CSS, Swift, Kotlin and other platform outputs.

**Modes multiply semantic values, not primitives.** Light/dark, high contrast, brand A/B and density compact/comfortable are modes; each mode remaps semantic tokens. Primitives remain one shared set.

**Tokens cover more than color.** Typography (family, size, weight, line-height, letter-spacing, or composite `typography` tokens), spacing, radius, border width, shadow/elevation, z-index layers, breakpoints, motion durations and easings, opacity. Motion tokens matter for consistency: e.g. `duration.short 150ms`, `duration.medium 250ms`, `easing.standard cubic-bezier(0.2, 0, 0, 1)`.

## Application by context

- **Small marketing sites and portfolios:** a single layer of ~20–40 CSS custom properties is enough; a full three-layer DTCG pipeline would be overhead.
- **SaaS and dashboards:** full three layers, light/dark and density modes, data-visualization tokens (categorical, sequential, status) separated from UI semantic tokens.
- **Corporate and multi-brand:** brand themes remap semantic tokens; components are brand-agnostic. DTCG JSON is the source shared with design tools.
- **Mobile and cross-platform:** the token build emits platform outputs (Swift asset catalogs, Android XML/Compose themes, CSS). Units translate (px → pt/dp); naming stays identical so specs are shared.
- **Desktop apps:** tokens map to OS accent and system colors where platform fit matters (see [[disciplines/platform-conventions]]).
- **Motion graphics:** tokens for palette, type and timing keep a series of videos consistent; they can be a plain JS/JSON object consumed by the render scene.

## Common mistakes

- Components consuming primitives (`--blue-600`) directly, so dark mode needs per-component overrides.
- Semantic names that encode values (`--text-gray-700`), or theme names inside tokens (`--dark-bg`).
- One token per usage (`--settings-page-header-left-icon-color`): explosion without reuse.
- Token sprawl with no deprecation path; old tokens linger and get used.
- Designers and developers maintaining separate token sets that drift. One source, generated outputs.
- Forgetting non-color tokens, so spacing and motion stay hard-coded.
- Dark-mode tokens that only swap backgrounds while borders, shadows and focus rings keep light-mode values.

## Verification

- Grep component code for raw values: hex/rgb/oklch colors, px spacing and ms durations outside the token source. Target zero, with documented exceptions.
- Every semantic token resolves in every mode (build step fails on unresolved `{alias}` references or missing mode values).
- Compute contrast for each semantic text/background pair in every mode (see [[disciplines/color]]).
- Toggle themes at runtime: no component retains a light-mode value in dark mode (screenshot diff both themes).
- The DTCG file validates as JSON, every token has `$type` (directly or inherited from its group), and aliases do not form cycles.
- Count component tokens: if they outnumber semantic tokens, the semantic layer is under-designed.
- Token names follow the documented grammar; lint with a regex such as `^(color|space|font|radius|shadow|motion)\.[a-z0-9.-]+$`.
