---
id: core/evaluation
type: core
title: Contextual creative evaluation
summary: How creative audit separates objective failures from contextual aesthetic judgments, weighs generic defaults in combination, and verifies creative-direction.json decisions and exceptions against the code.
related: [core/anti-patterns, core/intensity-model, methodologies/design-critique, workflows/audit-project, workflows/review-screenshots]
---

# Contextual creative evaluation

A great designer knows when to follow a rule, when to break it, and why. The audit is built to behave the same way. No technique is banned: purple gradients, cream paper, glass, Inter, eyebrow labels, large radii and pulsing indicators all have legitimate uses. What it looks for is **unexplained defaults**, especially several together, and **claims of intent that the code does not back up**.

## Four tiers

| Tier | Examples | Can fail the audit? |
|---|---|---|
| **Objective** | Focus outline removed with no replacement, zoom disabled, image without alt, clickable div, animation with no reduced-motion path | Yes. These are errors and cannot be excepted. |
| **Engineering and content** | `transition: all`, placeholder copy left in | Warning |
| **Generic (contextual aesthetic)** | Template gradients, gradient text, glow, glass, radius inflation, emoji icons, default-only type, reveal-on-every-scroll, pulsing dots, hero eyebrow, cream default surface, template copy | Never on their own. One is an observation; a combination of unexplained ones is a warning. |
| **Maintainability** | z-index escalation, `!important` overuse, font sprawl, low token adoption | Observation |

## Combinations, not isolated techniques

Each generic hit is classified as **justified** or **unexplained** before anything is decided. A hit is justified when:

- **a technique explains it.** `background-clip: text` filled with a photograph or video is image-filled typography, not gradient text.
- **it is functional.** A pulse tied to an `aria-live` region, with a reduced-motion path.
- **it is well executed.** Glass with a `prefers-reduced-transparency` fallback.
- **the context calls for it.** Glow and narrative reveals at intensity 4–5, where emissive and cinematic treatments are expected.
- **it comes from the brand.** The colors are in the declared palette *and* a verified decision cites that token or hex. Declaring a palette alone is not enough.
- **an accepted exception covers it** (below).

Three or more *unexplained* generic signals together (four at intensity 4–5) produce a `generic combination` warning. Justified signals are still listed, so reviewers can judge the reasoning, and three or more justified departures produce a note to review them together as one direction.

## creative-direction.json

A version-controlled file at the project root. Schema: `intelligence/direction.schema.json`.

```json
{
  "identity": "Contour, a four-second specimen loop for Isobar Type in which letterforms are landforms",
  "palette": { "paper": "#eee7d8", "ink": "#161512", "accent": "#c23a17" },
  "surfaces": [{ "id": "marketing", "paths": ["src/app/(marketing)/**"], "intensity": 4 }],
  "decisions": [
    {
      "claim": "One vermilion survey overprint that strikes only on beats 1 and 5",
      "evidence": [{ "file": "styles.css", "contains": "--accent" }, { "selector": "h1", "property": "font-family", "includes": "Arial Black" }]
    }
  ],
  "exceptions": [
    {
      "rule": "cream-default-surface",
      "paths": ["styles.css"],
      "reason": "Unbleached survey map stock: black contours with one red overprint is the printed topographic vocabulary; cool white read as screen UI.",
      "evidence": [{ "file": "DIRECTION.md", "contains": "unbleached" }]
    }
  ]
}
```

### Exceptions must earn acceptance

An exception is **rejected** unless every condition holds:

1. The rule is contextual. Objective rules (accessibility, behaviour) cannot be excepted.
2. The scope names specific files or folders, never the whole project (`**`).
3. The reason carries at least six substantive words after filler such as "intentional", "brand", "by design" or "we like it" is removed.
4. Every evidence anchor resolves: the file exists and contains the text. Documentation such as DIRECTION.md counts.

An accepted exception whose rule no longer fires in its scope is reported as **stale**. Rejected exceptions are warnings, so a project cannot quietly silence findings by declaring intent.

### Decisions are verified, not trusted

The distinctiveness test asks for three decisions that make the design belong to this product and to no other. Each needs evidence:

- **Static anchors** (`file` + `contains`) are checked by `creative audit`. A custom property must also be *used* (`var(--x)` at least twice), not only defined.
- **Rendered anchors** (`selector` + `property` + `includes` or `min`) are checked in the browser against computed styles by the end-to-end tests.
- **Generic claims are rejected.** A claim made only of words like "clean", "modern", "minimal", "bold" or "premium" fails, whatever its evidence.

Presence is not prominence. A token can be used twice and still be invisible. The audit verifies that a decision exists in the implementation; the screenshot review ([[workflows/review-screenshots]]) judges whether it carries the design.

### Surfaces

`surfaces` maps paths to their own intensity, so a landing page at 4 and a dashboard at 1 in the same repository are judged against different envelopes. See [[core/intensity-model]].

## Verdicts

| Verdict | Meaning |
|---|---|
| `objective failures` | Fix accessibility or behaviour first. |
| `generic combination` | Several unexplained defaults together: revisit art direction before polishing. |
| `review` | Some unexplained defaults: each may be fine, so decide and record why. |
| `decisions verified` | No objective failures, no generic combination, and at least three decisions verified in code. |
| `no generic combination` | No defaults detected, which on its own says nothing about quality. Distinctiveness is unverified (no direction file, or decisions unverified). |

## Strengths and ambition

The verdict describes risks. Next to it, the audit lists **verified strengths**: evidence the code demonstrably contains. Examples are decisions verified in code, a palette cited by those decisions, a token system, a type scale with typographic detail, motion with custom easing and a reduced-motion path, designed interaction states, and authored SVG or sized images. Avoiding a pattern is never a strength.

From these it derives an **ambition ceiling**: the highest of the five quality levels the evidence does not rule out. Exceptional is never assigned by the audit. See [[core/quality-levels]] for the levels and for why quality is separate from intensity.

## Limits

These are static heuristics over source text, and they can be fooled. Evidence anchors prove that a string exists, not that a designer thought hard. A verdict of `decisions verified` is a necessary condition for good work, not a sufficient one. Pair the audit with rendered screenshots and critique ([[methodologies/design-critique]]).
