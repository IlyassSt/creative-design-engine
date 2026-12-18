---
id: methodologies/art-direction
type: methodology
title: "Art direction"
summary: "Derive a visual identity from brand, content and audience: three mood words, references read as technique, and a one-paragraph art direction statement that every later decision is checked against."
tasks: [explore, design, redesign, design-system, recreate, motion-production, specify]
keywords: [art direction, mood words, visual identity, creative direction, references, moodboard, look and feel, concept]
related: [methodologies/creative-constraints, methodologies/design-critique, methodologies/prompt-engineering, core/principles, core/intensity-model, intelligence/project-discovery, workflows/explore-directions, disciplines/typography, disciplines/color]
---

# Art direction

Art direction is the decision layer that sits between "what is this for" and "what does it look like". Without it, an agent picks whatever looks current: a dark hero, a purple gradient, a serif headline in italic, glass cards. Those choices are not wrong in themselves; they are wrong when nothing about the product asked for them. This methodology produces a short, testable direction that makes the visual layer a consequence of the brief instead of a fashion choice.

## When to use

Use it before any work where the visual layer carries meaning, which covers most standard and major tasks:

- A new product, page, campaign, portfolio or film with no established look.
- A redesign where the current identity is weak, generic or contradicts the product's position.
- A design system whose foundations (type, color, shape, motion) need a reason beyond "it is clean".
- Motion production, where one governing concept decides what moves, how fast and why.
- Recreating a reference, to decide which parts of the reference are technique you may learn and which parts are someone else's identity you must not copy.

Skip it, or reduce it to one sentence, when an identity already exists and the task works inside it: adding a settings screen to an app with a mature system, fixing a hover state, adjusting a chart. In those cases the art direction is the existing `CREATIVE.md` or design system, and re-deriving it wastes time and risks drift. For functional categories (dashboard, corporate, desktop-app) the direction is usually short and leans on clarity; that is still a direction, not an absence of one.

## Process

**1. Collect identity inputs.** Pull from [[intelligence/project-discovery]] or ask directly. You need three kinds of evidence:

- *Brand:* name, existing logo or marks, tone of voice, what the company refuses to be. A sentence like "we are not a fintech that shouts" is more useful than a list of adjectives.
- *Content:* what is actually on the page. Dense tables, long-form essays, product photography, code samples and 3D models each pull the visual system in a different direction. Content is the material; style must serve it.
- *Audience:* who reads it, on what device, in what state of mind. A procurement officer on a 1366px laptop and a designer on a phone at night need different density, contrast and pace.

**2. Name the job.** State in one line whether the interface must persuade, operate, inform or immerse. This sets the intensity envelope from [[core/intensity-model]]: operate-type work rarely exceeds 2, immerse-type work may reach 4 or 5.

**3. Choose three mood words.** Three is enough to triangulate and few enough to remember. Rules that make them useful:

- Each word must be able to *reject* something. "Modern" rejects nothing; "archival" rejects glossy gradients; "quiet" rejects autoplaying motion; "tactile" rejects flat vector fills.
- At least one word should describe material or physical quality (paper, metal, felt, glass, ink, concrete) so the surface treatment has an anchor.
- At least one word should describe pace or temperament (patient, brisk, deliberate, restless), which later becomes motion timing.
- Avoid pairs that cancel ("minimal" and "rich") unless the tension is the point and you write down how it resolves.

Example for a seed bank's donation site: *archival, botanical, unhurried*. For a developer-tool launch: *precise, mechanical, candid*.

**4. Gather references as technique, not as targets.** Collect 4 to 8 references from any medium: print, architecture, film, signage, packaging, product UI. For each, write one line naming the transferable technique and one line naming what you will not take.

| Reference | Technique to learn | Do not take |
|---|---|---|
| Swiss transit signage | Strict baseline grid, one sans at two weights, color as wayfinding code | Their pictograms, their exact red |
| A herbarium scan | Specimen-on-paper layout, generous margins, small precise captions | The scanned texture as wallpaper |
| A title sequence | One shape that persists across scenes as a through-line | Its typeface and color grade |

This turns borrowing into learning. A direction built from five techniques reads as original; a direction built from one screenshot reads as a copy.

**5. Write the art direction statement.** One paragraph of 60 to 120 words that a stranger could use to accept or reject a design. It names the job, the three mood words, the dominant material, the type stance, the color stance, the motion stance and one signature moment. Example:

> A donation site for a seed bank that must inform before it persuades. Archival, botanical, unhurried. Pages read like a specimen catalog: off-white paper ground, one humanist serif for text and a monospaced face for catalog numbers, ink-black type with a single chlorophyll green reserved for actions. Layout is a 12-column grid with wide outer margins. Motion is slow and rare: elements settle over 400 to 600 ms with no overshoot. Signature moment: each seed photograph sits on a measured plate with its accession number, like a museum label.

**6. Derive the identity system.** Translate the statement into decisions the implementer can apply without interpretation: type families and scale ratio, palette with roles, shape language (radius values, stroke weights), image treatment, grid, motion tokens. Each decision cites the mood word or content fact that caused it. If a decision cannot cite a cause, it is decoration; remove it or find the reason.

**7. Pair with constraints.** Hand the result to [[methodologies/creative-constraints]] to turn the direction into explicit limits and a banned-moves list.

## Outputs

- **Mood words** (three), each with the thing it rejects.
- **Reference table** with technique and exclusion per reference.
- **Art direction statement**, 60 to 120 words, stored in `CREATIVE.md` under a `## Direction` heading so later sessions inherit it.
- **Identity derivation table:** decision, value, cause. For example: "Body type, 18/28 px humanist serif, cause: long-form reading, archival".
- **Signature moment:** one interaction or composition that only this product would have. One, not five; a page of signatures has none.
- **Intensity setting** on the 0 to 5 scale with a one-line justification.

For exploration tasks ([[workflows/explore-directions]]) produce two or three statements that differ in at least two of: material, pace, type stance. Directions that differ only in palette are one direction in three colors.

## Verification

Check the direction before anyone builds on it, and check designs against it afterward.

- **Rejection test.** Show the statement alongside two plausible but wrong designs (for example a generic SaaS hero and a brutalist poster). A reader should be able to say which parts of each violate the statement. If neither is clearly rejected, the statement is too vague.
- **Swap test.** Replace the product name with a competitor's. If the statement still fits perfectly, it describes the category, not the identity. Add a content- or brand-specific fact.
- **Causality audit.** Every row in the derivation table has a cause. Count rows without one; the target is zero.
- **Constraint check.** Each mood word maps to at least one concrete token or rule (a duration, a radius, a typeface, a palette limit).
- **Accessibility floor.** The palette roles meet 4.5:1 for body text and 3:1 for large text and UI boundaries; the motion stance has a reduced-motion equivalent. A direction that only works with low-contrast gray text is not finished.
- **Screenshot check.** Once something exists, run [[methodologies/design-critique]] with the statement as the identity criterion. Score each mood word 0 to 2 on the screenshot; any 0 is a revision trigger.

Failure modes to watch: mood words that are all synonyms ("clean, minimal, simple"); references that are all from the same product category; a statement that describes effects ("glassmorphism with gradients") rather than intent; a signature moment that fights the primary task.
