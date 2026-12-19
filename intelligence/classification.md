---
id: intelligence/classification
type: intelligence
title: Project and task classification
summary: The thirteen project categories, sixteen task kinds and four task sizes the router uses, how each is detected, and how ambiguity is surfaced instead of hidden.
related: [intelligence/project-discovery, intelligence/decision-engine, core/intensity-model]
---

# Project and task classification

Classification answers three questions: _what kind of product is this_ (category), _what is being asked_ (task), and _how much process does it deserve_ (size). Data lives in [categories.json](categories.json) and [tasks.json](tasks.json); this page explains the reasoning.

## Categories

| Id                | Intensity (default, range) | Motion profile | Defining concern                         |
| ----------------- | -------------------------- | -------------- | ---------------------------------------- |
| `marketing`       | 3, 1–5                     | expressive     | Proposition and conversion               |
| `corporate`       | 2, 1–3                     | functional     | Trust and findability                    |
| `portfolio`       | 4, 2–5                     | cinematic      | The site is evidence of craft            |
| `ecommerce`       | 3, 1–5                     | expressive     | Desire without slowing purchase          |
| `saas`            | 1, 0–2                     | functional     | Repeated task efficiency                 |
| `dashboard`       | 1, 0–2                     | functional     | Dense, changing data under time pressure |
| `mobile-app`      | 2, 0–3                     | functional     | Platform conventions, thumbs, small type |
| `desktop-app`     | 1, 0–2                     | functional     | Keyboard, windows, long sessions         |
| `ai-assistant`    | 2, 1–4                     | expressive     | Legible system state and trust           |
| `event-platform`  | 2, 1–4                     | functional     | Schedules, wayfinding, on-site mobile    |
| `storytelling`    | 4, 2–5                     | cinematic      | Narrative pacing and reading             |
| `motion-graphics` | 5, 3–5                     | production     | Time as the medium                       |
| `immersive-3d`    | 5, 3–5                     | cinematic      | Space, material, frame budget            |

Each category also lists its priority disciplines and acceptance criteria; those are loaded with the route.

## How a category is chosen

1. Keywords in the brief score each category (multi-word phrases weigh more).
2. Dependencies and files from `.creative/profile.json` add evidence (e.g. `recharts` → dashboard, `react-native` → mobile app, `three` → immersive).
3. **Ties go to the calmer category.** Misreading a functional product as a showcase harms users more than the reverse.
4. When the runner-up scores at least 75% of the winner, the route is flagged `ambiguous-category` and names the alternate. Ask the user if the difference changes the design.
5. With no evidence at all, the route is flagged `low-confidence` and uses conservative defaults (intensity 2).

Hybrid products are normal: a conference has a marketing identity and an operational schedule. Classify the surface being worked on, and record per-surface intensity in `CREATIVE.md`.

## Tasks

Sixteen task kinds each map to a workflow: initialize, audit, explore, design-system, redesign, design, motion, recreate, specify, motion-production, review, refine, discover-resources, learn-technique, refresh-resources and quick. The most specific matching phrase wins; the generic "design" task is the fallback.

## Sizes

| Size     | Signals                                                                                                   | Effect                                                        |
| -------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| micro    | short request with local signals ("padding", "button", "fix the", "tooltip")                              | quick-task workflow, ≤2 modules, no resources, minimal prompt |
| small    | review, refine, discover, learn tasks                                                                     | ≤5 modules                                                    |
| standard | design, motion, recreate, specify, audit                                                                  | ≤10 modules                                                   |
| major    | explore, redesign, design system, motion production, or scope words ("entire", "from scratch", "rebrand") | ≤14 modules, full process                                     |

Sizes keep context proportional: a spacing fix never loads art direction.
