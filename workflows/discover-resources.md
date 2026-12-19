---
id: workflows/discover-resources
type: workflow
title: "Discover resources"
summary: "Find the right library, component source or reference for a need using the engine's curated catalog, weighing license, maintenance, bundle cost, accessibility and fit with the existing stack."
tasks: [discover-resources]
size: small
related: [workflows/learn-technique, workflows/refresh-resources, intelligence/decision-engine, techniques/three-d-scenes, motion/interface-motion]
---

# Discover resources

Choosing a library or component source is a design decision with long consequences: bundle size, license obligations, accessibility and maintenance. This workflow answers "what should I use for this" from the curated catalog instead of from whatever is popular this week.

## Activation

Use when the user asks which library, component kit, animation tool, 3D engine or reference site to use, or asks for alternatives to a tool. Also use inside other workflows when implementation needs a capability the project lacks (springs, 3D, Lottie playback, smooth scroll).

## Steps

1. **Understand the need.** Write the capability in one line ("spring-based layout animation in React", "play designer-made vector animations", "3D product viewer with orbit controls") and the constraints: stack from `.creative/profile.json`, bundle budget, license requirements (open source only, commercial allowed, redistribution needed), accessibility needs.
2. **Check what is installed.** Run `creative detect`. Prefer an installed library that already covers the need; adding a second animation library for one effect is rarely justified.
3. **Search the catalog.** Run `creative resources search <query>` and open candidates with `creative resources show <id>`. Each entry lists license, maintenance status, cost, accessibility notes and suitable categories.
4. **Weigh.** Compare two or three candidates on: fit with the stack, license (for example MIT versus licenses with Commons Clause or proprietary terms that forbid redistribution), maintenance (some older players are barely maintained while newer runtimes are active), bundle and runtime cost, reduced-motion and keyboard support, and whether a platform feature (CSS scroll-driven animations, View Transitions, Web Animations API) already does the job.
   4b. **Check the component, not just the library.** Effect collections are uneven: in a 2026-12-19 sample of registry sources, reduced-motion handling ranged from 5 of 6 components in some collections to none in others (see `research/coverage-report.md` in the engine repository). Before adopting any component, read it for a reduced-motion path, keyboard behaviour and ARIA, the runtime it pulls in (Motion, GSAP, OGL, three.js), and its license (MIT + Commons Clause and proprietary licenses forbid redistribution).
5. **Recommend.** One primary choice with reasons and one fallback. Include install command and the minimal integration snippet.
6. **Respect terms.** For commercial prompt or design libraries, link to them as opt-in external resources; never copy their prompts or assets into the project.

## Outputs

- Need statement and constraints.
- Comparison table of two or three candidates.
- Recommendation with reasons, license note, install command and a minimal usage example.
- Note on accessibility handling required (for example disabling smooth scroll under reduced motion).

## Exit criteria

- The recommendation fits the detected stack and the stated license constraints.
- A native platform alternative was considered and rejected with a reason, or chosen.
- License and maintenance status come from the catalog entry, not memory, and the entry's verification date is mentioned.
- No duplicate library was recommended for a capability already installed.
