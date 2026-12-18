---
id: core/anti-patterns
type: core
title: Contextual anti-patterns
summary: Recognisable template and generic-AI patterns, why they fail, when they are actually fine, and what to do instead; detectable ones are checked by creative audit.
related: [core/principles, methodologies/design-critique, disciplines/color, disciplines/typography]
---

# Contextual anti-patterns

An anti-pattern here is a *default*: a move made because it is easy or common, not because it serves this project. Each one below lists why it fails, when it is legitimate, and the alternative. Items marked **(audit)** are detected heuristically by `creative audit`.

| Pattern | Why it fails | Legitimate when | Instead |
|---|---|---|---|
| Purple/indigo-to-pink hero gradient **(audit)** | The most recognisable generated-site palette; signals "template" before content is read | It is genuinely the brand palette, applied with a system | Derive color from brand, content or audience; one accent with a defined role |
| Gradients on every surface **(audit)** | Nothing stands out when everything glows; text contrast varies across the gradient | A gradient-led identity with one documented role (see [[styles/grainy-gradients]]) | Flat surfaces; reserve gradients for atmosphere or data encoding |
| Three-up icon card grid | Equal weight for unequal ideas; icons chosen arbitrarily | Genuinely parallel, equal items such as plan tiers | Vary scale and composition to reflect importance; editorial layouts; prose |
| Glassmorphism everywhere **(audit)** | Expensive blur, low contrast over busy backgrounds, visual noise | One floating layer over imagery, with a solid fallback | Solid surfaces with elevation from spacing and tone |
| Large uniform radii on everything **(audit)** | Pillowy sameness; no shape language | A soft, friendly identity where radius is a token decision | A radius scale with meaning (e.g. sharp data, soft actions) |
| Emoji as interface icons **(audit)** | Platform-dependent rendering, ambiguous meaning, no labels | Conversational or playful voice where emoji are content | A consistent icon set with labels, or no icon |
| Fade-up-on-scroll for every block | Delays reading; repeats until it means nothing | Once, for a narrative reveal with purpose | Content visible by default; motion for state and continuity |
| `transition: all` **(audit)** | Animates layout by accident; janky and unpredictable | Never in production | Transition named properties (transform, opacity, color) |
| Decorative motion with no reduced-motion path **(audit)** | Excludes vestibular-sensitive users; WCAG 2.3.3 risk | Never | `prefers-reduced-motion` variant for every movement |
| Focus outline removed **(audit)** | Keyboard users lose their place | Never without a visible replacement | `:focus-visible` style with ≥3:1 contrast |
| Font sprawl (4+ families) **(audit)** | Diluted voice, slower loads | Editorial systems with roles per family | One or two families plus a mono for data |
| Generic stock imagery and 3D blobs | Communicates nothing about the product | Rarely | Real product, people, places, or a coherent illustrative system |
| Hero with headline + subhead + two buttons, centered | The most common composition on the web | Truly simple propositions | Composition derived from content: asymmetry, scale, image-led, type-led |
| Cinematic effects in functional UI | Slows repeated tasks; distracts under time pressure | Never on the operational path | Speed, clarity and predictable states are the delight |
| Visual complexity as proof of effort | Layers hide the absence of a decision | — | Remove until removal hurts |

## Using this list

- In **critique** ([[methodologies/design-critique]]), name the pattern, its cost here, and the alternative — not just "looks generic".
- In **specification**, put the relevant rows into the banned-moves list of the prompt.
- In **audit**, treat heuristic hits as prompts to look, not verdicts: the audit downgrades style findings to notes at high creative intensity, where some of these moves can be deliberate.
