---
id: intelligence/decision-engine
type: intelligence
title: Decision engine and manual routing
summary: How the router selects knowledge modules and resources with reasons and trade-offs, and a manual routing table for agents that cannot run Node.
related: [intelligence/classification, core/intensity-model, workflows/discover-resources, methodologies/prompt-engineering]
---

# Decision engine and manual routing

`creative route "<brief>"` is deterministic and explainable: the same brief and profile always produce the same route, and every loaded module carries a reason.

## Selection rules

1. **Workflow** for the task is always loaded; `core/principles` is added for standard and major tasks.
2. **Avoid lists win.** A module whose `avoid` includes the category is excluded even when the brief names it; the route then carries a warning explaining the trade-off. (Asking for "animated gradients" on a triage dashboard yields a warning, not a gradient module.)
3. **Intensity gates.** Modules outside their `intensity` range are excluded, except an explicit mention one level below range.
4. **Scoring.** Explicit keyword mentions score highest; then the category's priority disciplines (in order); then task fit; then category fit.
5. **Decoration needs a reason.** Styles and techniques load only when explicitly mentioned, or for creative tasks at intensity ≥ 3 in a suitable category.
6. **Quotas by size** cap each module type, so context grows with the task, not with the size of the knowledge base.
7. **Reduced motion travels with motion.** Any route that loads motion modules at intensity ≥ 2 also loads `motion/reduced-motion`.

## Resource selection

Resources are filtered by category, intensity range and framework compatibility (from the detected profile), then scored by technique overlap with the selected modules and by explicit mention. **One resource per functional role** is recommended (one animation engine, one smooth-scroll library, one 3D engine); the others are listed as alternatives, so the engine never recommends GSAP, Motion and Anime.js together. Each recommendation shows its license and performance trade-off.

## Output contract

The route (also available as `--json`) contains: category with confidence, evidence and alternates; task and workflow; size and process stages; intensity with adjustments; modules with reasons; excluded modules with reasons; resources with trade-offs and alternatives; a suggested prompt pattern; category acceptance criteria; flags (`ambiguous-category`, `low-confidence`, `intensity-conflict`) and warnings.

## Manual routing (no Node available)

Use this table when the CLI cannot run. Load the workflow, then the listed modules, and stop there unless the task demands more.

| Situation                            | Load                                                                                                                                                                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tiny fix (spacing, color, one state) | [workflows/quick-task](../workflows/quick-task.md) only                                                                                                                                                                  |
| Dashboard or operations UI           | [data-visualization](../disciplines/data-visualization.md), [color](../disciplines/color.md), [information-architecture](../disciplines/information-architecture.md), [interface-motion](../motion/interface-motion.md)  |
| SaaS screens, settings, forms        | [interaction-design](../disciplines/interaction-design.md), [design-tokens](../disciplines/design-tokens.md), [accessibility](../disciplines/accessibility.md)                                                           |
| Mobile app                           | [platform-conventions](../disciplines/platform-conventions.md), [interaction-design](../disciplines/interaction-design.md), [typography](../disciplines/typography.md), [accessibility](../disciplines/accessibility.md) |
| Marketing / landing page             | [art-direction](../methodologies/art-direction.md), [typography](../disciplines/typography.md), [composition-hierarchy](../disciplines/composition-hierarchy.md), one or two styles that fit the identity                |
| Portfolio, luxury, storytelling      | add [scroll-choreography](../motion/scroll-choreography.md), [kinetic-typography](../motion/kinetic-typography.md), [reduced-motion](../motion/reduced-motion.md)                                                        |
| Immersive 3D                         | [three-d-scenes](../techniques/three-d-scenes.md), [shader-backgrounds](../techniques/shader-backgrounds.md), [camera-language](../motion/camera-language.md)                                                            |
| Showreel / rendered video            | [procedural-motion-engineering](../methodologies/procedural-motion-engineering.md), [deterministic-rendering](../motion/deterministic-rendering.md), [audiovisual-sync](../motion/audiovisual-sync.md)                   |
| Recreate a reference exactly         | [visual-specification-engineering](../methodologies/visual-specification-engineering.md)                                                                                                                                 |
| Critique screenshots                 | [design-critique](../methodologies/design-critique.md), [core/anti-patterns](../core/anti-patterns.md)                                                                                                                   |
| Design system                        | [design-tokens](../disciplines/design-tokens.md), [color](../disciplines/color.md), [typography](../disciplines/typography.md), [spacing-rhythm](../disciplines/spacing-rhythm.md)                                       |
