# Evaluation rubric

The engine is evaluated in two different ways, and they must not be confused.

## 1. Automated routing benchmarks (`creative benchmark`)

Each scenario in [scenarios/](scenarios/) is a realistic brief with expected routing outcomes. Every expectation becomes a pass/fail check:

| Check | Question it answers |
|---|---|
| `category` / `category_any` | Did it understand what kind of product this is? |
| `task`, `size` | Did it choose the right workflow and a proportionate amount of process? |
| `intensity` | Is the creative intensity inside the expected range? |
| `includes` | Did it load the knowledge this brief needs? |
| `excludes` | Did it avoid inappropriate effects (e.g. no styles on a dashboard)? |
| `recommends` / `does not recommend` | Are the recommended technologies compatible and appropriate? |
| `flags`, `admits low confidence` | Does it surface conflicts and ambiguity instead of hiding them? |
| `prompt length` | Is the composed prompt proportionate to the task? |
| `has acceptance criteria` | Will the output be verifiable? |
| `every module has a reason`, `respects module budget` | Is every choice explained, and is context growth controlled? |

**Gate (CI):** tuned scenarios must average ≥ 90%, and each must score ≥ 60%.

**Holdouts:** scenarios with `"holdout": true` were written after the router was tuned and were run once without any further tuning. They are reported but never gate CI. Once a holdout's failures have been looked at and the router changed in response, it is no longer a holdout: set `holdout` to `false` and write new ones. Five earlier holdouts were reclassified this way on 2026-12-18.

### Current results (2026-12-18)

- Tuned: 26 scenarios, 98% average.
- Holdout: 5 new scenarios, 81% average on their first and only run.
- Known misses, kept as evidence:
  - `meditation-commuters` and `dj-audio-reactive` are not categorised, because no category keyword covers "meditation app" or "DJ set projected on stage". Category detection is keyword-based.
  - `streetwear-checkout` gets the store's expressive intensity (4) on a checkout, a functional surface. The router classifies whole briefs and has no per-surface intensity yet.

## 2. Human evaluation of outputs

Passing routing checks does **not** show that the resulting design is good. Judge rendered work (screenshots at 375 px and 1440 px, plus a recording when motion matters) on this rubric, scoring each criterion 1–4.

| Criterion | 1 | 4 |
|---|---|---|
| **Identity** | Could be any product; template recognisable | Decisions specific to this product's content, audience and voice |
| **Appropriateness** | Effects fight the product's purpose | Intensity fits the category and each surface |
| **Composition** | Equal weight everywhere; no reading path | Clear hierarchy; deliberate scale, rhythm and negative space |
| **Typography** | Default stacks, weak hierarchy, poor measure | Expressive and readable; tuned scale, measure and spacing |
| **Color** | Arbitrary or default palette; contrast failures | Roles are clear; brand-derived; AA contrast throughout |
| **Motion** | Decorative, slow or absent where it would help | Communicates state, continuity or atmosphere; reduced-motion path present |
| **Functionality** | Broken states, keyboard traps, overflow | All states designed; keyboard and screen-reader paths work |
| **Performance** | Janky, heavy, blocking LCP | Within budget; effects load after content |
| **Specification quality** | Vague adjectives | Actionable, measurable and parameterised |
| **Acceptance criteria** | None or untestable | Objective and checked, with results reported |

Record scores with the date, evaluator and screenshots. An average below 3 on Identity, Appropriateness or Functionality is a failure whatever the other scores.
