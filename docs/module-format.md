# Knowledge module format

Every knowledge module is one Markdown file with strict frontmatter. `creative validate` checks shape **and substance**: missing sections, thin sections, placeholder text, filler vocabulary and unknown references all fail the build.

## Frontmatter subset

Frontmatter uses a deliberately small YAML subset so it can be parsed without dependencies:

- `key: value` scalars (strings, integers, `true`/`false`)
- `key: "quoted string"` — required when a value contains `: ` or ` #` or a comma
- `key: [a, b, "c d"]` — inline arrays on one line
- no nested maps, no block arrays (`- item`), no multi-line strings

## Common fields

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Path without `.md`, e.g. `styles/halftone`. Must match the file location. |
| `type` | yes | Derived from the folder: `core`, `intelligence`, `discipline`, `methodology`, `style`, `technique`, `motion`, `workflow`, `prompt`. |
| `title` | yes | Human title. |
| `summary` | yes | One sentence, ≤ 240 characters. Used by the router to explain choices — make it specific. |
| `related` | yes | Array of module ids (may be `[]`). Every id must exist. |
| `requires` | no | Modules that must be loaded alongside this one. |
| `categories` | per type | Category ids where the module is suitable (see below), or `all`. |
| `avoid` | styles | Category ids where the module is usually inappropriate. Must not overlap `categories`. |
| `tasks` | per type | Task ids the module serves (see below), or `all`. |
| `intensity` | per type | `[min, max]` on the 0–5 creative intensity scale. |
| `keywords` | per type | ≥ 3 lowercase terms a user might say when this module is relevant. |
| `cost` | styles, techniques | Runtime performance cost: `none`, `low`, `medium`, `high`. |
| `size` | workflows | Default task size: `micro`, `small`, `standard`, `major`. |
| `parameters` | prompts | Custom template parameters beyond the built-ins. |

**Category ids:** `marketing`, `corporate`, `portfolio`, `ecommerce`, `saas`, `dashboard`, `mobile-app`, `desktop-app`, `ai-assistant`, `event-platform`, `storytelling`, `motion-graphics`, `immersive-3d`.

**Task ids:** `initialize`, `audit`, `explore`, `design-system`, `redesign`, `design`, `motion`, `recreate`, `specify`, `motion-production`, `review`, `refine`, `discover-resources`, `learn-technique`, `refresh-resources`, `quick`.

**Intensity scale:** 0 functional · 1 restrained · 2 considered · 3 expressive · 4 cinematic · 5 experimental. See [the intensity model](../core/intensity-model.md).

## Required sections by type

Sections are `##` headings, matched by prefix. Each must contain at least the stated amount of real prose; the body has a minimum too.

| Type | Required `##` sections | Min/section | Min body |
|---|---|---|---|
| style | Visual characteristics · Emotional effect · Suitable contexts · Unsuitable contexts · Implementation · Accessibility · Performance · Combinations · Failure modes | 180 | 3500 |
| technique | When to use · Implementation · Accessibility · Performance · Failure modes | 200 | 2500 |
| discipline | Core principles · Application by context · Common mistakes · Verification | 250 | 3000 |
| motion | Core principles · Implementation · Accessibility · Verification | 250 | 3000 |
| methodology | When to use · Process · Outputs · Verification | 250 | 3500 |
| workflow | Activation · Steps · Outputs · Exit criteria | 120 | 1500 |
| prompt | Usage · Template | 80 | 1200 |

Characters are counted after collapsing whitespace. Additional sections are welcome.

## Writing standard

- **Reason, don't decorate.** Replace adjectives with causes and consequences: not "a stunning glass effect" but "vertical refraction bands imply a physical surface between viewer and image, which adds depth without adding content".
- **Be concrete.** Give numbers where they matter (durations in ms, contrast ratios, blur radii, frame budgets), working code where it clarifies (short, dependency-free where possible), and named failure modes.
- **Contextual, not dogmatic.** Anti-patterns are contextual. Say when a technique is right *and* when it is wrong, and why.
- **Accessibility and performance are first-class.** Every visual technique states contrast risks, reduced-motion behavior, and its frame/bundle cost.
- **Original writing only.** Do not copy text from other skills, prompt libraries or component sites. Cite official documentation by URL when a fact depends on it.
- **Cross-reference with `[[module-id]]`** (validated) or relative Markdown links (validated).
- Filler vocabulary (`stunning`, `sleek`, `cutting-edge`, `world-class`, `eye-catching`, …) is capped at 3 uses per module.
- No `TODO`, `TBD`, `lorem ipsum` or `coming soon`.

## Prompt templates

Prompt modules live in `templates/prompts/`. The `## Template` section contains section blocks the composer includes according to task size:

```markdown
## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Design {{brief}} for a {{category_name}} at intensity {{intensity}} ({{intensity_label}}).
<!-- section: composition | sizes: standard, major -->
...
```

- Section names: `direction`, `context`, `composition`, `visual_system`, `interaction`, `motion`, `implementation`, `constraints`, `verification`.
- The composer wraps each included block in `<name>…</name>`.
- **Built-in parameters** filled by the router: `brief`, `category`, `category_name`, `intensity`, `intensity_label`, `priorities`, `acceptance`, `techniques`, `motion_profile`, `stack`, `constraints`, `size`, `disciplines`, `resources`.
- Custom parameters must be declared in `parameters`. Unfilled custom parameters render as `‹name›` markers for the agent to resolve.
- **A line whose parameters all resolve to empty is dropped**, so optional lines vanish cleanly.

## Adding a module

1. Copy an existing module of the same type.
2. Write it to the standard above.
3. Run `node bin/creative.mjs validate` until it passes.
4. Add a benchmark scenario if the module should change routing (`benchmarks/scenarios/`).
