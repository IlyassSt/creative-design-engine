# Benchmark methodology

The routing benchmarks measure decisions: category, task, size, creative intensity, per-surface intensity, which modules load, which resources are recommended, and whether the engine admits uncertainty. They do not measure visual quality. A route can be perfect and the resulting page still mediocre; [rubric.md](rubric.md) covers human review of rendered work.

## Two sets

| Folder | Role | Gated in CI |
|---|---|---|
| `benchmarks/scenarios/` | **Tuned.** Used freely while developing the router. Failures are shown in full. | Yes: average ≥ 90%, each scenario ≥ 60% |
| `benchmarks/holdout/` | **Sealed.** Measures generalisation to briefs the router was not shaped around. Only the aggregate is printed. | No, reported only |

Any file in `benchmarks/holdout/` is treated as a holdout whatever its `holdout` field says.

## Rules that prevent leakage

1. **Write holdouts before router changes, and judge their expectations from design reasoning.** Do not run the router on a brief while writing its expectation. Commit holdouts in their own commit, before the router commit that follows them; git order is the evidence.
2. **Details stay sealed.** `creative benchmark`, `--verbose` and `--json` print only the holdout average. `--reveal-holdouts` prints each check.
3. **Revealing spends the scenario.** If you look at a revealed holdout and then change the router, routing data or module frontmatter in response, move that scenario to `benchmarks/scenarios/` and write a replacement holdout.
4. **Never edit module keywords or category signals to match a holdout brief's wording.** Signals must come from the domain, not from the test.
5. **Expectations are ranges and alternatives where designers would reasonably disagree** (for example `category_any`, `intensity: [2, 4]`). A holdout that only one exact answer passes measures the author's taste, not routing quality.

## History and known contamination

- **Phase 1 (2026-12-18).** Five holdouts were written. During that phase, a module author read the benchmark files and aligned some style frontmatter with them, which weakens those holdouts. After router changes made in response, all of them were moved to tuned.
- **Phase 1 result:** tuned 98% (26 scenarios), holdout 81% (5 scenarios). With five holdouts, each scenario is worth 20 points of the average, so the gap was large but statistically thin.
- **Why holdouts failed in Phase 1,** grouped by cause:
  - **Unfamiliar vocabulary.** "DJ set projected on stage" and "meditation app" matched no category keyword, so classification returned nothing and intensity fell back to 2.
  - **One intensity per brief.** A checkout inside a loud brand inherited the brand's intensity; there was no notion of a functional surface inside an expressive project.
  - **Task ambiguity.** "Checkout flow for…" routed to the quick-fix task because a short brief with no task keyword looked micro.
- **Phase 2 (2026-12-19).** All five Phase 1 holdouts became tuned scenarios, because their details had been seen. 17 new holdouts were written and committed before the Phase 2 router work. They cover unfamiliar briefs, several categories at once, intensity per surface, conflicting requirements and low-confidence fallback. The baseline on the new set before any Phase 2 router change was **75%**; tuned was 96% (31 scenarios).

## Phase 2 router changes and result

Changes, all domain-general:
- **Surfaces** (`intelligence/surfaces.json`). Each surface has its own intensity envelope. Mood words count in the clause that names a surface; brand mood lifts only expressive surfaces; audience constraints apply everywhere.
- **Multiple categories.** Alternates within half the top score, plus categories implied by named surfaces. Screen words are discounted when several screens are named.
- **Nested keywords** ("app" inside "mobile app") no longer double-count.
- **Term-similarity fallback** when no keyword matches, capped at confidence 0.35, plus clarifying questions when confidence is low.
- **Broader audience and time-critical constraint lists:** assistive technology, older and younger audiences, high-stakes professional roles.
- **Repository evidence:** route folders and `creative-direction.json` surfaces.

Result, from the same 17 sealed holdouts with no details revealed: **75% → 86%**. Tuned: 96% → 99% (31 scenarios).

**Author bias, stated plainly:** the person who wrote the new constraint lists had also written the holdout briefs, and some terms in those lists appear in holdout wording, such as words for older audiences, time-critical roles and assistive technology. The lists were written as general domain vocabulary, and holdout results stayed sealed throughout. Even so, treat 86% as optimistic. An independent holdout set written by someone else is the next step.

## Limits

- The same author wrote the router and the holdouts. Sealing prevents tuning on results; it does not remove author bias in which briefs come to mind. Holdouts contributed by other people are the best fix: see [CONTRIBUTING.md](../CONTRIBUTING.md).
- Keyword and term-similarity routing is deterministic and explainable, and it has a ceiling. Briefs that need world knowledge ("a set for a DJ" means projection-scale motion) will sometimes miss. When they do, the route says so with low confidence and asks clarifying questions rather than guessing confidently.
