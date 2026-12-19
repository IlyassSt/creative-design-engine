---
id: core/quality-levels
type: core
title: Creative ambition levels
summary: "Five levels of design quality (functional, polished, distinctive, art-directed, exceptional), independent of creative intensity, with what each requires, what machines can verify and what only people can judge."
related: [core/intensity-model, core/evaluation, methodologies/design-critique, methodologies/art-direction, methodologies/visual-quality-assurance]
---

# Creative ambition levels

**Intensity** says how much expression a surface can carry: a checkout at 1, a launch page at 4. **Ambition** says how good the result must be. They are independent axes, and confusing them is the most common way creative work goes wrong.

- A restrained operational dashboard at intensity 1 can be **exceptional**. Its type sets a rhythm of dense figures. Status reads from shape before colour. Every state is designed, and nothing on screen is there for decoration.
- An experimental site at intensity 5 can be merely **functional**: every effect works, nothing breaks, and nothing is memorable, coherent or well made.

Raising intensity never raises quality. Quality comes from the idea and the craft spent on it.

## The five levels

| Level | Name | What it means | Typical evidence |
|---|---|---|---|
| 1 | Functional | Works, accessible, responsive, no broken states | Objective checks pass: contrast, focus, keyboard, reduced motion, no overflow |
| 2 | Polished | Consistent and careful, but could belong to many products | Token system, type scale, every interaction state designed, clean engineering |
| 3 | Distinctive | Recognisably this product: choices trace to the brand, content or domain | Product-specific decisions verified in code. Someone could name the product from a screenshot |
| 4 | Art-directed | One concept governs every decision, executed with craft across type, composition, assets and motion | Written concept, decisions visible in the rendered page, coherent materials, purposeful motion, no stray defaults |
| 5 | Exceptional | Original and memorable, with craftsmanship that holds up at every detail and breakpoint | Only human review of the rendered work can establish this, preferably by someone who did not build it |

Each level includes the ones below it. A level 4 page with a contrast failure is level 0 until fixed.

## Choosing a target

Set a target ambition per brief and per surface, alongside intensity, and record it in `creative-direction.json`:

```json
"ambition": { "target": 4, "assessed": 3, "assessor": "design review 2026-12-19", "notes": "Hero art-directed; specifications table still generic." }
```

- **Internal tools, prototypes and settings** usually target 2. Polish is the respectful choice, and spending more is waste.
- **Products with a brand to express** target 3 on every surface. The checkout is still distinctive, in its type, its copy and the precision of its states. It is not decorated.
- **Launches, portfolios, flagship pages and anything meant to be remembered** target 4. Level 5 is an aspiration you review for. It cannot be declared.

The target decides where effort goes. At level 4 that means a concept statement before any styling ([[methodologies/art-direction]]), original or carefully art-directed assets, and a screenshot review of every breakpoint.

## What a machine can and cannot verify

`creative audit` reports an **ambition ceiling**. Machine evidence can only rule levels out; it never awards one.

- **Functional** is capped by objective failures.
- **Polished** needs a token system, designed interaction states and clean engineering findings.
- **Distinctive** needs three product-specific decisions verified in the code, and no unexplained generic combination.
- **Art-directed** needs a concept, decisions checked in the rendered page, and broad evidence of craft.
- **Exceptional** is never machine-assigned.

The audit also lists **verified strengths**: evidence that is present, such as a brand-derived palette, a type scale with typographic detail, motion with custom easing and a reduced-motion path, designed states and authored assets. **The absence of generic patterns is never counted as a strength.** A page with no gradients, no glass and no Inter has avoided three defaults. It has not achieved anything yet.

Static evidence also has blind spots. Craft that lives in canvas, WebGL or shader code is invisible to a source scan. So are optical alignment, rhythm, the quality of a photograph and the feel of an interaction. The procedural-motion demo audits at "functional" for exactly this reason. Read the ceiling as a floor for review, not a grade.

## Judging levels 4 and 5 (human review)

Review rendered screenshots and live interaction against these questions ([[methodologies/design-critique]]):

1. **Concept.** Can you state the idea in one sentence, and does every element serve it?
2. **Identity.** Would the page still make sense with a competitor's logo? If it would, it is level 2.
3. **Composition.** Is there a clear dominant element, deliberate tension and optical balance? Look at the page as a thumbnail.
4. **Typography.** Is there a scale with a reason, a rhythm in dense passages, and details: figures, rag, hyphenation, optical sizes?
5. **Assets.** Are the images, illustrations and diagrams authored or art-directed for this product, or generic?
6. **Materials.** Do textures and surfaces belong to one world ([[methodologies/technique-combination]])?
7. **Motion.** Does each movement explain, guide or reward? Would removing it lose meaning?
8. **Restraint.** Is anything here only because it was possible?
9. **Breakpoints and states.** Does the concept survive at 320 px, in empty, error and loading states, and under reduced motion?

Write the assessment with locations, keep it separate from automated results, and record the assessor.

## Failure modes

- Treating intensity as ambition: adding motion and effects to "raise the level".
- Polishing a generic layout and calling it distinctive.
- Declaring level 5 in a direction file. The `assessed` value needs a named assessor and evidence.
- Rewarding avoidance: scoring a page highly because detectors found nothing.
- Under-targeting operational tools. Dense interfaces reward craft as much as marketing pages do.
