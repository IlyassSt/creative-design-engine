---
id: core/intensity-model
type: core
title: Creative intensity model
summary: A 0–5 scale from functional to experimental that sets how far creative expression may go for a project or surface, with category envelopes and rules for conflicts.
related: [core/principles, intelligence/classification, intelligence/decision-engine, motion/interface-motion]
---

# Creative intensity model

Creative intensity is how much of the experience is carried by expression (art-directed composition, atmosphere, motion, novel interaction) rather than by convention. It is not a quality score: a level-1 dashboard can be as finely crafted as a level-5 installation.

## The scale

| Level | Name | What it looks like | Motion | Typical surfaces |
|---|---|---|---|---|
| 0 | Functional | Platform defaults refined; no ornament; density and speed first | State feedback only, ≤150ms | Internal tools, data entry, settings |
| 1 | Restrained | Considered type and spacing, a quiet accent color, semantic states | Functional transitions 150–250ms | Dashboards, enterprise SaaS, desktop tools |
| 2 | Considered | A recognisable identity through type, color roles and imagery; selective accents | Purposeful transitions, one or two signature micro-interactions | SaaS marketing, corporate sites, mobile apps, assistants |
| 3 | Expressive | Art-directed compositions, editorial type, distinctive imagery treatment | Choreographed reveals, scroll-linked moments, page transitions | Brand marketing, product pages, event identities |
| 4 | Cinematic | Narrative pacing, full-bleed imagery or rendering, sequence design | Scroll choreography, camera moves, continuous scene transitions | Launches, luxury, portfolios, scrollytelling |
| 5 | Experimental | The medium is the message: WebGL/WebGPU worlds, generative systems, audio-reactive work | Time-based, procedural, often deterministic | Installations, showreels, immersive 3D, art projects |

## Category envelopes

Each category in `intelligence/categories.json` declares `{default, min, max}`. For example: dashboards 0–2 (default 1), SaaS 0–2, mobile apps 0–3, marketing 1–5 (default 3), portfolios 2–5 (default 4), motion graphics 3–5, immersive 3D 3–5.

The router starts at the category default and moves it by signals in the brief: words such as *cinematic*, *luxury*, *editorial* or *experimental* raise it; *accessible*, *clinical*, *enterprise*, *dense*, *seniors* or *triage* lower it (at most ±2). The result is clamped to the envelope.

## Surfaces, not just projects

Intensity applies per surface. A conference has a level-4 public identity page and a level-1 schedule. An e-commerce site may run a level-4 launch sequence above a level-2 product grid and a level-1 checkout. Record per-surface levels in `CREATIVE.md` when they differ.

## Conflicts

When a brief asks for more than the envelope allows ("an ER triage dashboard with a cinematic WebGL hero"), the router flags `intensity-conflict`, holds the level at the envelope maximum, and warns. The right response is to discuss the trade-off and, if expression is still wanted, confine it to a non-critical surface (a login screen, an about page, an empty state), never the operational view.

An explicit `--intensity` override is honored but flagged when it exceeds the category envelope, so the decision is visible in review.

## How intensity gates knowledge

- Styles and techniques declare an intensity range; outside it they are not loaded unless explicitly requested.
- Without an explicit request, decorative styles load only at intensity ≥ 3 and only for creative tasks.
- Motion modules follow the category's motion profile: functional, expressive, cinematic or production.
- The number of style modules loaded scales with intensity (0 at ≤1, 1 at 2, 2 at 3, up to 3 at 4–5).

## Verification

- The chosen level and its reason are written in `CREATIVE.md`.
- Each surface's actual effects match its level: no level-4 techniques on a level-1 surface.
- At levels ≥ 3, a reduced-motion variant and a static fallback exist and have been screenshot-tested.

## Surfaces inside one project

Intensity applies per surface, not per brief. `creative route` identifies the surfaces a brief names, using `intelligence/surfaces.json`, and gives each its own envelope. A launch page runs at 3–5, an operational dashboard at 0–2, onboarding at 1–3, a checkout at 0–2, settings at 0–1. Mood words ("bold", "cinematic") lift only the surface they describe. Brand-level mood lifts expressive surfaces, never functional ones. Audience constraints, such as clinicians, children or users of assistive technology, lower every surface. Repositories declare surfaces through route folders, for example `app/(marketing)` or `app/dashboard`, or in `creative-direction.json`, and `creative audit` judges each path against its own surface.
