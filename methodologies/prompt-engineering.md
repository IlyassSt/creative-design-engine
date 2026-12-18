---
id: methodologies/prompt-engineering
type: methodology
title: "Prompt engineering for design work"
summary: "How the engine structures design prompts into direction, context, composition, visual system, interaction, motion, implementation, constraints and verification sections, scaled to task size, with banned lists and acceptance criteria."
tasks: [all]
keywords: [prompt, prompt engineering, brief, instructions, agent prompt, prompt template, acceptance criteria, banned list]
related: [methodologies/art-direction, methodologies/creative-constraints, methodologies/visual-specification-engineering, methodologies/procedural-motion-engineering, intelligence/decision-engine, intelligence/classification, core/process, templates/prompts/landing-page, templates/prompts/component-refinement]
---

# Prompt engineering for design work

A design prompt is a compressed specification. Its job is to make the agent's most likely output the *right* output, not the average one. Generic prompts ("build a modern landing page") produce the statistical center of the web. The engine's prompts are built from labeled sections that each answer one question, are sized to the task, and end with criteria the agent can check its own work against. `creative prompt <pattern> "<brief>"` assembles them from the templates in `templates/prompts/`.

## When to use

- Every time the engine hands work to an agent, including the agent you are running in. Writing the prompt is how you check that you know what you are building.
- When a user wants a prompt to paste into another builder (Lovable, v0, Bolt, Cursor) instead of code.
- When a previous attempt produced generic or off-target output: rewrite the prompt before rewriting the code.
- When composing a new template for `templates/prompts/`.

Keep prompts small for small tasks. A micro task ("increase the gap between these two buttons") needs two sections and under 80 words. Loading a full creative prompt onto a micro task causes scope creep: the agent restyles things it was not asked to touch.

## Process

**1. Classify and size.** Run `creative route "<brief>"` or apply [[intelligence/classification]] to get category, task, size and intensity. Size decides which sections appear:

| Size | Sections |
|---|---|
| micro | direction, constraints |
| small | direction, context, implementation, constraints, verification |
| standard | all nine |
| major | all nine, with longer composition, motion and verification blocks |

**2. Write each section to answer one question.**

- `direction`: *What are we making and why?* The job, the category, intensity on the 0 to 5 scale, the art direction statement or three mood words. One governing concept for motion work.
- `context`: *What exists already?* Stack, existing tokens, `CREATIVE.md` rules, the files to touch, the content that must appear, the audience and device.
- `composition`: *Where does everything go?* Layout regions, grid, reading order, the focal point, responsive recomposition. For recreations, measurements from a spec ([[methodologies/visual-specification-engineering]]).
- `visual_system`: *What does it look like?* Type families and scale, palette roles, shape language, image treatment, with values.
- `interaction`: *How does it respond?* States per element, keyboard behavior, the one signature interaction.
- `motion`: *What moves, when and why?* Durations, easings or spring parameters, triggers, meaning per movement, beats for cinematic work, reduced-motion behavior.
- `implementation`: *How is it built?* Stack target, file structure, libraries allowed, performance budget (for example LCP under 2.5 s, no more than 150 KB of JS for the hero), progressive enhancement and fallbacks such as WebGL2 when WebGPU is absent.
- `constraints`: *What must not happen?* Hard limits and the banned list from [[methodologies/creative-constraints]], each with a short reason.
- `verification`: *How do we know it is done?* Acceptance criteria and the review step.

**3. Replace adjectives with values.** "Smooth animation" becomes "opacity and translateY 16 px over 320 ms, cubic-bezier(0.2, 0, 0, 1)". "Big headline" becomes "clamp(2.5rem, 1.2rem + 5.33vw, 6rem), weight 600, tracking -2%". Every adjective left in the prompt is a decision delegated to the model's defaults.

**4. Write a banned list.** The most effective single addition to a creative prompt. Name the probable generic choices for this category and exclude them with reasons: "No purple-to-blue gradient (brand is ink and green). No icon tiles above headings (type carries hierarchy). No crossfades between scenes (continuity comes from the persisting line)." Banned lists are contextual; the same item may be required on another project.

**5. Write acceptance criteria.** Make them binary and checkable from a screenshot or a test:

- "At 390 px the headline and primary CTA are visible without scrolling."
- "Body text contrast is at least 4.5:1 on every background it appears on."
- "With prefers-reduced-motion, no element translates or scales; content is fully visible on load."
- "Only one typeface family is loaded."

Pull category defaults from `intelligence/categories.json` and add task-specific ones.

**6. Require a plan before code.** For standard and major tasks, instruct the agent to first reply with a short plan (structure, tokens, the signature moment, risks) and only then implement. Plans expose misunderstandings when they cost one message rather than one build. For pastable prompts for other builders, include an inputs block that tells the agent what to ask for if missing (brand colors, real copy, product images).

**7. Add a review loop.** End with an instruction to screenshot the result at mobile and desktop widths, check it against the acceptance criteria, fix failures and the two weakest areas, then report. See [[methodologies/design-critique]].

**8. State degradation.** If the work depends on capabilities that vary (WebGPU, scroll-driven animations, variable fonts), state the fallback tier explicitly so a weaker model or browser produces a working simpler version instead of a broken ambitious one.

A compact standard-size skeleton:

```
<direction>Marketing page for <product>. Job: persuade. Intensity 3. Mood: precise, mechanical, candid.</direction>
<context>Next.js + Tailwind v4. Existing tokens in app/tokens.css. Real copy in content/home.md.</context>
<composition>12-col grid, 1440 frame. Hero: headline cols 1-7, product render cols 7-12 overlapping by one column...</composition>
<visual_system>One family: Söhne (fallback system-ui). Scale 1.25. Ink #111, paper #F4F3EF, signal #FF4F00 for actions only.</visual_system>
<interaction>CTA hover: bg 8% darker, 120 ms. Focus ring 2 px signal, offset 2.</interaction>
<motion>Hero render rotates 12° on scroll over 600 px. Reduced motion: static at 6°.</motion>
<implementation>Server-render text first. Lazy-load the 3D canvas after LCP. JS budget 150 KB.</implementation>
<constraints>No gradients. No glass panels. No icon tiles. Max 2 durations: 120 ms, 400 ms.</constraints>
<verification>Plan first. Then build, screenshot at 390 and 1440, check criteria, fix, report.</verification>
```

## Outputs

- A sectioned prompt sized to the task, with every section answering its question in concrete values.
- A banned list with reasons.
- Binary acceptance criteria.
- For pastable prompts: an inputs block, a plan-before-code instruction and a fallback tier.
- For new templates: a file in `templates/prompts/` using `<!-- section: name | sizes: ... -->` markers and declared parameters, validated with `creative validate`.

## Verification

- **Section audit.** Each included section answers its question; no section is empty or a restatement of another. Micro prompts contain only direction and constraints.
- **Adjective count.** Count unquantified adjectives (modern, clean, smooth, bold, premium). Each one remaining should be either a mood word defined elsewhere in the prompt or replaced with a value.
- **Banned list present** for standard and major prompts, every item with a reason.
- **Criteria are binary.** A reader can answer yes or no for each from a screenshot or a test run.
- **Dry run.** Run `creative prompt <pattern> "<brief>" --size <size>` and read the output as if you were the agent. If you would have to guess about layout, type, color or motion, the prompt is incomplete.
- **Outcome check.** After use, compare the output to the criteria. Repeated failures on the same criterion mean the prompt section that governs it needs a value, not more emphasis; capitals and repeated "IMPORTANT" do not fix vague instructions.
