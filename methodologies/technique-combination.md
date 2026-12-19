---
id: methodologies/technique-combination
type: methodology
title: Technique combination and creative directions
summary: "How to judge whether styles and techniques belong together (role, material, intensity, complexity, accessibility and performance cost, conflicts) and how to build two or three directions that differ in idea, not just in colour."
tasks: [design, refine, explore, review]
keywords: [combine techniques, technique combination, style combination, compatibility, coherent, creative directions, design directions, explore directions, mix styles, stack effects]
related: [core/evaluation, core/intensity-model, workflows/explore-directions, methodologies/design-critique, techniques/image-filled-typography, techniques/photographic-collage, styles/paper-textures, styles/blueprint-grids]
---

# Technique combination and creative directions

Any single technique can be right. Problems appear when techniques are stacked: each was chosen for its own appeal, and together they make a page with no single idea. Grainy gradient, glass cards, glow, gradient text and a bento grid are each defensible. Together they are the generic default ([[core/evaluation]]). This methodology judges a combination as a whole, then uses that judgment to produce directions that are meaningfully different from each other.

`creative directions "<brief>"` applies this model to the engine's modules. It reads `role`, `material`, `intensity`, `cost`, `a11y_risk` and `conflicts` from each style and technique, and its scores are a starting point for judgment, not a verdict.

## When to use

- Before committing to a visual direction that uses more than one style or technique.
- When a page "has a lot going on" and nobody can say what it is about.
- When exploring: you need two or three directions that a client could choose between, and they must differ in idea, not in accent colour.
- When reviewing a design that passes every individual check but still feels generic or noisy.

## Process

### 1. Name the idea in one sentence

Write what the direction is about, tied to the product: "A printed field guide to the island", "The control room of a power grid", "A record sleeve you can scroll". If the sentence fits any product, it is not an idea yet. Every technique you pick must serve this sentence. If one serves only "looking good", it is a candidate for removal.

### 2. Give every technique one role

Each style or technique occupies a role:

| Role        | Examples                                                     |
| ----------- | ------------------------------------------------------------ |
| surface     | paper, grainy gradient, felt, cloudy sky, water caustics     |
| texture     | halftone, noise, riso, scanlines, dot matrix                 |
| material    | fluted glass, liquid chrome, iridescent 3D                   |
| image       | duotone, dithered, monochrome landscape, blurred photography |
| structure   | blueprint grid, topographic lines                            |
| type        | variable fonts, kinetic typography, image-filled typography  |
| composition | photographic collage                                         |
| motion      | scroll choreography, view transitions, shape morphing        |
| rendering   | canvas, SVG filters, shaders, WebGPU (how, not what)         |

**One technique per role.** Two surfaces or two textures compete, the eye cannot tell which is the page. Rendering techniques are implementation means and do not count against the role limit.

### 3. Check that materials belong to one world

Every technique implies a physical or cultural material:

- print
- craft
- photographic
- digital-retro
- optical glass
- metal / chrome
- natural
- technical
- atmospheric
- painterly

Coherent directions share one or two families: paper + riso + halftone are all print, and blueprint + topographic lines are both technical. Mixing three or more unrelated families (glass + halftone + CRT) reads as a sampler. A deliberate clash is allowed when the idea is the clash, for example "a 1990s terminal inside a museum vitrine". Then write that reason down.

### 4. Check intensity overlap

Each module declares the intensity range where it works. The combination works only where those ranges overlap. If the overlap is empty, one technique is pulled outside its range: halftone at intensity 1 becomes a smudge, and kinetic type at 1 becomes nervous. Per-surface intensity ([[core/intensity-model]]) applies here: a marketing page at 4 can hold a combination that a checkout at 1 cannot.

### 5. Spend a complexity and risk budget

- **Cost**: low = 1, medium = 2, high = 3. Budget by intensity: about 3 points at intensity 1–2, 5 at 3, and 7 at 4–5. Over budget means a slow first load, more failure modes and more QA.
- **Accessibility risk**: two or more high-risk techniques (lens distortion, scanlines, heavy motion) on one surface multiply vestibular and legibility problems. Allow one at most, each with its reduced-motion and contrast path.
- **Declared conflicts**: some pairs fight directly. Lens distortion wrecks image-filled letters, and scanlines over painterly images destroy the brushwork. Modules list these in `conflicts`. Treat a conflict as a stop unless the brief explains it.

### 6. Build directions that differ in idea

When exploring, produce two or three directions. Each one gets a different one-sentence idea, a different primary material family, and a different signature move. The following pairings are illustrations of coherence, not templates to copy:

- **Editorial typography + paper texture + restrained kinetic type.** Print world; the signature is a headline that sets itself like type on a press. Intensity 2–3.
- **Monochrome photography + image-filled typography + scroll scrubbing.** Photographic world; the signature is one word that slowly becomes a window onto the place. Intensity 3–4.
- **Blueprint grids + precise SVG diagrams + functional microinteractions.** Technical world; the signature is a diagram that annotates itself as you use it. Intensity 1–3.
- **Fluted glass + controlled refraction + iridescent material.** Optical world; the signature is one object seen through ribbed glass. Intensity 3–5, high cost.
- **Topographic lines + cartographic typography + deterministic morphing.** Technical and natural world; the signature is contours that morph between two terrains. Intensity 2–4.

Two directions that share a primary material and differ only in palette are one direction. Replace one of them.

## Outputs

- One sentence per direction stating its idea.
- For each direction: chosen modules with their role and material, the intensity at which it works, the cost against budget, accessibility risks with their mitigation, and any declared conflict with its written reason.
- The signature move: the one thing someone would remember and describe.
- What each direction deliberately does not use.
- For the chosen direction: three decisions with evidence in `creative-direction.json`, so `creative audit` can verify that the idea reached the implementation.

## Verification

- Every technique maps to a role, and no role is filled twice (rendering excluded).
- The material families in each direction number two or fewer, or the clash is justified in writing.
- The intensity ranges overlap at the surface's intensity.
- The cost sum is within budget for that intensity, and at most one high accessibility risk is present, with a mitigation.
- No unexplained declared conflicts.
- Directions differ in primary material family and signature move, not only in colour or font.
- `creative directions "<brief>"` was run and its warnings were either fixed or answered in writing.
- After building, the rendered page shows the signature move. Check it in screenshots, not in the plan ([[methodologies/visual-quality-assurance]]).
