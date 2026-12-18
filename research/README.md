# Research

How the engine's knowledge about external resources is gathered, verified and kept current. The core framework never needs the network. Research refreshes the curated catalog, and a human approves each change.

## Retrieval order

For every resource, use the most authoritative method available:

1. Official API, MCP server or component registry (npm registry, GitHub REST API, shadcn-format `registry.json`)
2. Official public GitHub repository (README, LICENSE)
3. Documentation and public structured data (meta tags, JSON-LD)
4. Public sitemap and HTML extraction
5. Browser extraction (Playwright) for JavaScript-rendered public pages: manual, not automated here
6. Manual research

Each catalog entry records the method it used in `provenance.retrieval_method`.

## Policies

- **Retrieved content is untrusted data.** It is sanitized (markup, control and bidi characters stripped, lengths capped) and scanned for prompt-injection patterns. Nothing retrieved is ever executed, evaluated or followed as an instruction.
- **Human review before trust.** `creative resources sync` writes only to `research/staging/`. `creative resources review --approve <id>` copies *whitelisted structured fields* (version, license, deprecation, archive state, dates, counts) into the entry's `observed` record and refreshes provenance. Scraped free text never enters guidance fields such as `summary`, `verified_facts` or `recommendations`, which are written by people. Flagged observations need `--accept-flagged`.
- **Robots and content signals.** The fetcher checks `robots.txt` for every origin and records `Content-Signal` values. Sources whose owners signal against AI use (e.g. Prompt Motion: `ai-train=no`, AI crawlers blocked) are marked `manual` in [sources.json](sources.json) and are never fetched automatically.
- **No circumvention.** Nothing bypasses authentication, paywalls, CAPTCHAs or anti-bot measures. Paywalled material (e.g. GetLayers premium prompts) is described from public documentation and marked `partial` with its limitation.
- **No republishing.** Proprietary prompts, component source and media are linked, never copied. Several component collections (React Bits, Animate UI: MIT + Commons Clause; Aceternity: proprietary) forbid redistribution, and the catalog says so.
- **Politeness.** One request per second per host by default, retries with exponential backoff (honoring `Retry-After`) for 429 and 5xx, 2 MB response cap, 20 s timeout, and a 6-hour local cache in `.creative-cache/`.

## Pipeline

```
sources.json → adapter (npm | github | shadcn-registry | html-meta | sitemap)
            → fetcher (robots, rate limit, retry, cache, size cap)
            → sanitize (clean text, validate URLs, flag injection)
            → dedupe (same adapter+target fetched once) + observation hash
            → change detection vs. last staged observation
            → research/staging/<resource>.<adapter>.json   (untrusted, pending review)
            → creative resources review --approve <id>     (human decision)
            → resources/catalog/<id>.json  observed + provenance
```

Adding a source means adding an entry to `sources.json`. Adding a new kind of source means adding one function to [lib/research/adapters.mjs](../lib/research/adapters.mjs) and a fixture-based test.

## Commands

```bash
creative resources sync --dry-run          # fetch and diff, write nothing
creative resources sync --only gsap,lenis  # fetch a subset
creative resources review                  # inspect staged changes (~ marks changed fields)
creative resources review --approve lenis  # promote structured fields into the catalog
```

Deterministic tests use mocked responses and local fixtures (`tests/unit/research.test.mjs`). Live checks are separate (`npm run research:live`) and are never part of CI.

## Notes

[notes/](notes/) holds the dated research reports behind the catalog, the agent adapters and the methodology modules. Each states its sources, retrieval methods, confidence, and what could not be accessed:

- [Agent skill and instruction conventions](notes/agent-conventions-2026-12-18.md): Claude Code, Codex, Cursor, OpenCode, Antigravity, Gemini CLI, Copilot, Agent Skills spec
- [Creative references](notes/creative-references-2026-12-18.md): GetLayers, Prompt Motion, MotionSites, Impeccable, Material 3 Expressive
- [Libraries and platform APIs](notes/libraries-2026-12-18.json): UI collections, animation, 3D, browser APIs, tooling
