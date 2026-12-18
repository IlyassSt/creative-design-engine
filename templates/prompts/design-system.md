---
id: templates/prompts/design-system
type: prompt
title: Design system foundations
summary: "Prompt for building or extending a design system: brand-derived primitives, semantic and component tokens, type and space scales, motion tokens, core components with every state, and documentation."
tasks: [design-system, initialize, refine]
categories: [all]
parameters: [brand_traits, platforms, existing_assets]
related: [workflows/establish-design-system, disciplines/design-tokens, disciplines/typography, disciplines/color, disciplines/spacing-rhythm, disciplines/accessibility, motion/easing-and-springs]
---

# Design system foundations

## Usage

Use when a project needs shared foundations: a new product, a rebrand, or a codebase whose ad-hoc values have drifted. The template produces a three-layer token architecture (primitive, semantic, component), the scales derived from it, and core components with complete states. It values a small system that is actually used over a large one that is not.

Parameters:

- `{{brand_traits}}` are 3 to 5 adjectives or tensions the system must express (for example "precise but warm, quiet, dependable").
- `{{platforms}}` lists targets: web, iOS, Android, email, slides. It decides token output formats.
- `{{existing_assets}}` describes what already exists (logo, brand colors, a font license, an old component library) so the system extends rather than replaces it.

Size behavior: **micro** adds or fixes one token or rule. **small** builds one foundation (for example the color system). **standard** builds all foundations plus 6 to 10 core components. **major** includes an audit of existing usage, migration mapping and documentation, and starts with a plan.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Build {{brief}} as design system foundations for a {{category_name}}, intensity {{intensity}} ({{intensity_label}}).
The system must express {{brand_traits}}; every scale choice should be traceable to one of these traits or to an accessibility need.
<!-- section: context | sizes: small, standard, major -->
Platforms: {{platforms}}
Existing assets to respect: {{existing_assets}}
Priorities:
{{priorities}}
Audit existing values first: collect every color, font size, spacing value, radius and shadow in use, count occurrences, and identify clusters to collapse.
<!-- section: composition | sizes: standard, major -->
Space: a 4 px base with a scale such as 4, 8, 12, 16, 24, 32, 48, 64, 96. Layout: breakpoints chosen from content (where lines get too long), plus container widths and grid columns per breakpoint.
Document composition rules, not only values: when to use which spacing step between siblings, groups and sections.
<!-- section: visual_system | sizes: standard, major -->
Color: primitives as perceptual ramps (OKLCH, 10 to 12 steps per hue); semantic tokens by role (surface, text, border, accent, status) with light and dark values; every text and surface pairing validated at 4.5:1 and UI boundaries at 3:1.
Typography: a modular scale with 6 to 8 steps, fluid between two viewport widths with clamp, line heights that tighten as size grows, and named roles (display, heading, body, label, code).
Elevation, radius and border tokens kept to 3 to 5 steps each.
<!-- section: interaction | sizes: standard, major -->
Define state tokens (hover, pressed, focus ring width and color, disabled opacity, selected) once and apply them across components. Every component lists keyboard behavior and ARIA pattern; follow established patterns for menus, dialogs, tabs and comboboxes.
<!-- section: motion | sizes: standard, major -->
Motion profile: {{motion_profile}}
Motion tokens: 3 to 4 durations (for example 100, 200, 300, 500 ms), 2 to 3 easing curves or spring presets with stated use, and a reduced-motion rule that maps spatial motion to opacity or none.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Resources: {{resources}}
Author tokens in one source format (for example the W3C design tokens JSON format) and generate CSS custom properties and platform outputs from it. Components consume only semantic or component tokens, never primitives directly.
Build core components with all states: button, input, select, checkbox and radio, switch, dialog, tooltip, tabs, card, toast.
At major size, before building: deliver the audit, the proposed token tree and a migration map (old value to new token), get it reviewed, then implement foundations, then components, then documentation.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Banned moves: tokens named after values (blue-500 used directly in components), more than one way to express the same role, scales with steps too close to distinguish, dark mode produced by inverting colors, components without focus and disabled states.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria:
{{acceptance}}
Also verify: an automated contrast check across all semantic pairings in both themes; no raw hex or px values in component code (lint or grep); each component renders every state on one documentation page; keyboard tests pass for interactive components.
