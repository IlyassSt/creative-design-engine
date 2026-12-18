# Architecture

The engine is a skill folder (Markdown knowledge) plus a small CLI that makes the knowledge *routable*. There is no server, no database and no runtime dependency.

```
                    ┌──────────────────────────── SKILL.md (router instructions, ~90 lines)
                    │
 brief ──► creative route ──► classify ──► category (13) · task (16) · size (4) · intensity (0–5)
   +                 │                         │
 .creative/          │                         ▼
 profile.json ───────┘                 select modules ── knowledge-index.json ◄── creative index
 (creative detect)                         │   (avoid lists, intensity gates, quotas, reasons)
                                           ├──► modules to read (workflow, principles, disciplines, motion, styles…)
                                           ├──► technique candidates (not loaded: progressive disclosure)
                                           ├──► resources (one per role, license + trade-off) ◄── resources/catalog/*.json
                                           └──► prompt pattern ──► creative prompt ──► sized <sections>
```

## Layers

| Layer | Folder | Responsibility |
|---|---|---|
| Principles | `core/` | Philosophy, intensity model, contextual anti-patterns, process |
| Intelligence | `intelligence/` | Taxonomy data (`categories.json`, `tasks.json`), discovery, classification, routing rules |
| Knowledge | `disciplines/`, `methodologies/`, `styles/`, `techniques/`, `motion/` | What to know, with activation metadata in frontmatter |
| Process | `workflows/` | What to do for each task kind, scaled by size |
| Prompts | `templates/prompts/` | Parameterised, size-aware prompt patterns |
| Resources | `resources/` | Curated catalog with provenance; JSON Schema |
| Research | `research/`, `lib/research/` | Source manifest, adapters, sanitizer, staging and review |
| Integration | `adapters/`, `lib/install.mjs` | Verified agent install locations; idempotent init/uninstall |
| Quality | `lib/validate.mjs`, `benchmarks/`, `tests/` | Structural validation, routing benchmarks, unit, integration and e2e tests |

## Key design decisions

- **Progressive disclosure.** SKILL.md stays small. The router loads at most 2/5/10/14 modules for micro, small, standard and major tasks, and decorative techniques are offered as candidates rather than loaded.
- **Deterministic, explainable routing.** Keyword and dependency signals with weights. Ties go to the calmer category, avoid lists beat explicit requests, and every module carries a reason. No model calls, so routes are testable and reproducible.
- **Strict frontmatter subset.** Flat keys and inline arrays only, parsed without dependencies, and still valid YAML for agents that read SKILL.md themselves.
- **Validator enforces substance.** Required sections with minimum content, filler-word caps, placeholder bans and reference and link checks. Because knowledge can be contributed by anyone (or drafted by agents), substance is checked mechanically.
- **Copy, don't link, on install.** Windows symlinks need elevation, so skill folders are copied, with a marker and a manifest for drift detection and rollback.
- **Untrusted research.** Web data is sanitized and staged; only whitelisted structured fields are promoted, and only by a human.
- **Offline first.** Everything except `resources sync` reads local files.

## Data flow for `creative init`

1. `detectProject(target, { ignoreOwn: true })` reads manifests and probes files without executing anything.
2. `planInstall` computes actions (create, update, unchanged, kept, conflict) for skill folders, `CREATIVE.md`, `.creative/profile.json`, the managed AGENTS.md block and optional rule files.
3. `applyInstall` writes them, backs up anything replaced with `--force`, and records every change in `.creative/install-manifest.json`.
4. `uninstall` replays the manifest in reverse. It restores backups, removes only blocks and files it created, keeps files edited since install, and restores the original trailing bytes of shared files.
