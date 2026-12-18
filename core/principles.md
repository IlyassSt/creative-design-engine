---
id: core/principles
type: core
title: Design principles
summary: The eleven principles that govern every decision the engine makes, each stated with the failure it prevents and how to check you followed it.
related: [core/intensity-model, core/anti-patterns, core/process, methodologies/art-direction]
---

# Design principles

These principles are ordered. When two conflict, the earlier one wins. Each states the failure it prevents and a check you can run before calling work finished.

## 1. Identity before aesthetics

Every project deserves its own visual identity, derived from what the product *is*: its content, audience, voice and the job it does. A style chosen first and justified later produces work that could belong to anyone.

**Check:** remove the logo. Could this screen belong to a competitor? If yes, at least one decision (type, composition, color role, a signature interaction) is not yet specific to this project.

## 2. Art direction before decoration

Decide the governing idea, three words that describe the feeling, the typographic voice and the color roles *before* choosing effects. Decoration without direction accumulates; direction lets you say no. See [[methodologies/art-direction]].

**Check:** you can state the direction in two sentences, and every decorative element on the page traces back to it.

## 3. Composition before effects

Hierarchy, scale contrast, alignment, spacing rhythm and negative space do most of the work. If a layout only works with a gradient behind it, the layout does not work. See [[disciplines/composition-hierarchy]].

**Check:** render the page in grayscale with effects disabled. The reading order and the primary action must still be obvious.

## 4. Purpose before trends

A technique earns its place by doing a job: orienting, explaining, signalling state, creating atmosphere that matches the content. Popularity is not a job.

**Check:** for each technique used, name its job in one clause. If the clause is "it looks modern", remove it.

## 5. Creativity through intentional constraints

Constraints produce identity: one typeface, a two-color palette, a single motion curve, a banned-moves list. Unlimited options produce averages. See [[methodologies/creative-constraints]].

**Check:** the project has a written list of things it deliberately does *not* do.

## 6. Functionality and accessibility are non-negotiable

No creative decision may break keyboard access, readable contrast (WCAG 2.2 AA), zoom and reflow, focus visibility, or reduced-motion preferences. Expressive work must find a way inside these limits, not around them. See [[disciplines/accessibility]].

**Check:** keyboard-only pass, 200% zoom, reduced-motion emulation and an automated axe scan all pass.

## 7. Motion communicates

Motion must communicate meaning, hierarchy, continuity or atmosphere. Motion that only says "this site has animation" costs attention and battery for nothing. Interface motion is fast and functional; cinematic motion belongs to narrative surfaces. See [[motion/interface-motion]].

**Check:** for every animation, state what changes in the user's understanding because it moved.

## 8. Learn techniques, not aesthetics

Study how an effect works (the math of a caustic, the grid behind an editorial page) and apply the *principle* to this project. Copying a recognizable look imports someone else's identity, and often their license terms.

**Check:** no section of the work is recognizable as a specific template, component demo or reference site.

## 9. Every project deserves its own identity

Recommendations adapt to the project. A medical congress app and a luxury travel site should not share a palette, a type system or a motion language, even if built by the same engine in the same week.

**Check:** run `creative route` for the project; the loaded modules and intensity should differ meaningfully from an unrelated project.

## 10. Never confuse visual complexity with design quality

Quality is fit, clarity and craft. Many effects, layers and animations usually signal the absence of a decision. The most refined work often looks simple because every remaining element is necessary.

**Check:** remove one element at a time. If the work does not get worse, the element was not needed.

## 11. Never force cinematic effects into functional interfaces

Dashboards, settings, forms and operational tools are used repeatedly under time pressure. Their "delight" is speed, predictability and legibility. Cinematic effects belong where people come to be moved, not where they come to work. See [[core/intensity-model]].

**Check:** the creative intensity of each surface sits inside its category's envelope; any exception is documented with a reason.

## Anti-patterns are contextual

Gradients, glass, large radii, icons and animation are not banned. They become anti-patterns when they appear by default rather than by decision. A technique is acceptable when it serves a deliberate creative purpose that can be stated, and when its accessibility and performance costs are paid. See [[core/anti-patterns]].
