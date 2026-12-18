# Contributing

Thanks for helping make coding agents better designers. Every addition is checked automatically: run `npm run verify` before opening a pull request.

## Add a visual technique, methodology or discipline

1. Read [docs/module-format.md](docs/module-format.md) and copy a module of the same type (e.g. `styles/halftone.md`).
2. Write the required sections. For a visual style: characteristics, emotional effect, suitable contexts, unsuitable contexts, implementation, accessibility, performance, combinations and failure modes.
3. Set `categories`, `avoid`, `intensity`, `keywords` and `cost` carefully. They decide when the router loads your module. Avoid generic keywords ("modern", "editorial", "travel") that would trigger the module for unrelated briefs.
4. `node bin/creative.mjs validate styles/your-style` until it is clean, then `node bin/creative.mjs index`.

## Add a UI library or other resource

Add `resources/catalog/<id>.json` matching [resources/schema.json](resources/schema.json):

- `verified_facts` must come from a cited source in `provenance.sources`. Put your own judgments in `recommendations`.
- Record the exact license and restrictions. Libraries under "MIT + Commons Clause" or proprietary licenses are not open source; say so.
- Give it a `role` (one functional slot), so the router recommends one library per role and lists the rest as alternatives.
- To keep it fresh automatically, add an entry to [research/sources.json](research/sources.json).

## Add a research source adapter

Add a function to [lib/research/adapters.mjs](lib/research/adapters.mjs) that returns `{ hash, observation }` with plain structured fields, then add a fixture-based test in `tests/unit/research.test.mjs`. Adapters must not execute retrieved content, bypass access controls or ignore robots signals for crawled pages.

## Add an agent integration

Only add mechanisms that the agent's official documentation describes. Add `adapters/<agent>.json` matching [adapters/adapter.schema.json](adapters/adapter.schema.json) with source URLs and the verification date. The installer picks it up automatically, and `tests/integration/install.test.mjs` should cover any new file type.

## Add a prompt pattern

Add `templates/prompts/<name>.md` with `## Usage` and `## Template`. Tag each block with the sizes it belongs to, so micro tasks stay short. Declare custom parameters in `parameters`.

## Add a benchmark scenario

Add `benchmarks/scenarios/<id>.json` with a realistic brief and expectations (see [benchmarks/rubric.md](benchmarks/rubric.md)). Ambiguous and conflicting briefs are especially valuable. Mark new scenarios `"holdout": true` if you will not tune the router against them.

## Add a demo

Add `examples/<name>/` (offline, accessible, reduced-motion aware, with a `DIRECTION.md` and the `route.json` that informed it), then add its id to `DEMOS` in `tests/e2e/demos.spec.mjs` and `scripts/contact-sheet.mjs`.

## Style

- Prose: specific, reasoned and original. No filler adjectives, and no copied text from other skills or sites.
- Code: ES modules, no runtime dependencies in `lib/`, Prettier formatting (`npm run format`).
