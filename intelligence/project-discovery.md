---
id: intelligence/project-discovery
type: intelligence
title: Project discovery
summary: How to inspect a new or existing project before design work — stack, purpose, audience, identity, constraints, assets — with the automated and manual steps for each.
related: [intelligence/classification, intelligence/decision-engine, workflows/initialize-project, workflows/audit-project]
---

# Project discovery

Discovery replaces assumptions with evidence. Run it once per project (results persist in `.creative/profile.json` and `CREATIVE.md`) and refresh it when the project changes materially.

## Automated: `creative detect [path]`

Reads manifests and probes files without executing anything in the project. It reports:

| Signal         | Source                                                                | Why it matters                                                   |
| -------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Frameworks     | `package.json`, `pubspec.yaml`, `Package.swift`, Gradle, `index.html` | Decides which resources are compatible                           |
| Styling        | Tailwind, CSS-in-JS, Sass, `@import "tailwindcss"` in CSS             | Where tokens should live                                         |
| UI kits        | shadcn `components.json`, Radix, MUI, Chakra, React Aria              | Reuse primitives instead of adding new ones                      |
| Animation      | GSAP, Motion, Lenis, Anime.js, Lottie, three.js, Reanimated           | Reuse what is installed; flag duplicates and deprecated packages |
| Tokens         | CSS custom property count                                             | Maturity of the design system                                    |
| Fonts          | `font-family` declarations                                            | Existing typographic voice                                       |
| Design sources | `DESIGN.md`, `PRODUCT.md`, `CREATIVE.md`, token files, Storybook      | Existing decisions to respect                                    |
| Agent config   | `CLAUDE.md`, `AGENTS.md`, `.cursor/rules`, skills folders             | Where guidance should be installed                               |
| Category hint  | Dependencies and files matched against category signals               | Starting point for classification                                |

## Manual: what the code cannot tell you

Ask or infer from content, not from code:

1. **Purpose and business objective** — what must the user do or feel, and how is success measured?
2. **Audience and behavior** — who, on which devices, how often, in what conditions (one-handed on a congress floor, at a control-room desk, relaxed at home)?
3. **Existing identity** — logo, brand guidelines, photography, tone of voice. Is the identity fixed, evolving, or ours to create?
4. **Functional requirements** — critical tasks and flows that design must not slow down.
5. **Constraints** — accessibility obligations (public sector, health, finance often require WCAG 2.2 AA formally), regulatory content, localization and right-to-left scripts, offline use.
6. **Device and performance budget** — target devices, network conditions; a default budget is LCP ≤ 2.5s and INP ≤ 200ms at the 75th percentile, JavaScript for effects ≤ 100 KB gzip unless the category is immersive.
7. **Assets and dependencies** — what imagery, video, 3D models and fonts exist, and their licenses.

## Output

- `.creative/profile.json` — machine-readable detection results (regenerated on each `creative init`).
- `CREATIVE.md` — human-owned guidance: category, intensity envelope, priorities, acceptance criteria, art direction and a decision log. Generated once; never overwritten after you edit it.

## Existing projects

For existing products, discovery also includes running `creative audit` and taking screenshots of key screens at 375px and 1440px before proposing changes. The current state is evidence of what users already know; change it deliberately.
