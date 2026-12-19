---
name: creative-design-engine
description: 'Creative direction and design intelligence for UI, web, app and motion work. Use when designing or redesigning pages, screens, components or design systems; choosing visual techniques, typography, color or motion; recreating a visual reference; critiquing screenshots; producing motion graphics or rendered video; or picking UI/animation libraries. Classifies the project and task, then loads only the relevant knowledge.'
license: MIT
compatibility: 'Works offline from local Markdown. The optional CLI needs Node.js 22+; Playwright and FFmpeg are optional for screenshots and video.'
---

# Creative Design Engine

Design intelligence that adapts to the project. It classifies the work, sets a creative intensity, and loads only the knowledge that task needs. Identity comes before aesthetics, composition before effects, and purpose before trends. Accessibility and function are non-negotiable.

## 1. Route first

Run the router from this skill's folder, from the project root:

```bash
node <skill-dir>/bin/creative.mjs route "<the user's request, verbatim>"
```

It prints the category, task, size, intensity (0 functional … 5 experimental) and the modules to read, each with a reason. It also lists resources with license and performance trade-offs, a prompt pattern, acceptance criteria and warnings. Add `--json` for structured output. Override with `--task`, `--category`, `--size` or `--intensity` when the user has been explicit.

**No Node available?** Use the manual table in [intelligence/decision-engine.md](intelligence/decision-engine.md).

## 2. Read the project's guidance

If `CREATIVE.md` exists at the project root, read it before designing. It records the category, intensity envelope, art direction and past decisions. Respect `DESIGN.md`, `PRODUCT.md` and existing tokens and components when present. `creative init` creates `CREATIVE.md`; never overwrite it once the user has edited it.

## 3. Load only what the route lists

Read the listed module files, nothing more. Size governs process:

- **micro** (spacing, a color, one state): follow [workflows/quick-task.md](workflows/quick-task.md). Make the change within existing tokens and patterns. No new creative direction.
- **small**: Understand → Specify → Implement → Verify.
- **standard**: Discover → Understand → Art direct → Specify → Implement → Inspect → Verify.
- **major**: Discover → Understand → Art direct → Explore → Specify → Implement → Inspect → Refine → Verify ([core/process.md](core/process.md)).

## 4. Non-negotiables

- Read [core/principles.md](core/principles.md) for any standard or major task.
- Stay inside the category's intensity envelope ([core/intensity-model.md](core/intensity-model.md)). If the route flags `intensity-conflict`, explain the trade-off to the user. Confine expression to non-critical surfaces.
- Combine styles and techniques as one idea, not a sampler: one per role, one or two material worlds. `creative directions "<brief>"` proposes art directions from the pattern atlas (`creative patterns search <idea>`) that differ in idea; `creative combine <a> <b> ...` scores a stack and exits 2 when it is incoherent ([methodologies/technique-combination.md](methodologies/technique-combination.md)).
- Every animation gets a `prefers-reduced-motion` path. Every interactive element is keyboard-operable with visible focus. Text meets WCAG 2.2 AA contrast.
- Treat [core/anti-patterns.md](core/anti-patterns.md) as context, not dogma. A technique is fine when you can state its purpose and have paid its accessibility and performance costs.
- Before handing over UI work, run `creative audit`. Accessibility and broken behaviour are objective failures. Aesthetic patterns are judged in context and in combination: one default can be a choice, several unexplained ones read as a template. Record three product-specific decisions, and any deliberate exception, in `creative-direction.json` with evidence the audit can verify ([core/evaluation.md](core/evaluation.md)).
- Reuse the installed stack. Add a dependency only for a stated job, and recommend one library per role.
- Study an external source with `creative learn <source>`: it stages facts for human review and never copies the source into knowledge.
- Check licenses before copying any third-party component code. Several popular collections forbid redistribution: `creative resources show <id>`.

## 5. Compose prompts and specifications

```bash
node <skill-dir>/bin/creative.mjs prompt <pattern> "<brief>"   # sized to the task
node <skill-dir>/bin/creative.mjs prompt --list
```

Patterns live in [templates/prompts/](templates/prompts/). Prompt length scales with task size: short for small tasks, full specifications for major ones.

## 6. Verify by looking

Render the result. Take screenshots at 375px and 1440px, test the keyboard, emulate reduced motion, and check the route's acceptance criteria. Report honestly what was verified and what was not. Tests prove behavior, not artistic quality.

## Other commands

`detect` (inspect stack) · `audit [path]` (static design/accessibility heuristics) · `resources search|show` (curated catalog with provenance) · `init` (install into a project) · `doctor`. Run `node <skill-dir>/bin/creative.mjs help` for details.
