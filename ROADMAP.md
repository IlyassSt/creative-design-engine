# Roadmap

The engine passes its own tests. The open question is whether it makes real coding agents produce better work on projects it has never seen. The next releases aim to answer that question honestly before adding more knowledge or commands.

## Priority 1: independent evaluation with real agents

**Question.** On unfamiliar projects, does an agent with the skill produce interfaces that are more distinctive and better suited to their context, without losing implementation quality, accessibility or performance?

**Design.**
- **Paired runs.** The same agent, model and task, with and without the skill. Each pair gets a comparable implementation budget: the same time or token limit and the same number of iterations.
- **Unfamiliar projects.** Real repositories and briefs the engine's authors did not write or see while developing it. They should span categories (marketing, dashboard, mobile, event, editorial) and intensities, including briefs where restraint is the right answer.
- **Several agents.** At least two of Claude Code, Codex, Cursor and Gemini CLI. This also tests whether each agent actually discovers and follows the skill.
- **Sealed briefs.** Evaluation briefs are held by someone other than the person changing the engine. The engine is never tuned against them. If a finding leads to a change, that brief is retired and replaced, the same rule the routing holdouts follow.

**Evidence collected for every run.**
- Screenshots at 375 and 1440 px, and a short recording of the key interaction.
- Scripted interaction tests: keyboard path, reduced motion, form and error states.
- Automated measures: axe violations, overflow, layout shift, Lighthouse performance, bundle size.
- The agent transcript, for instruction adherence and context use.

**Measures.**

| Measure | How |
|---|---|
| Instruction adherence | Did the agent route, load what was listed, respect the intensity range and record decisions? Read from the transcripts. |
| Design distinctiveness | Blind reviewers rate whether the result would survive swapping the logo, and rank the pairs. |
| Contextual appropriateness | Blind reviewers judge fit to the product, audience and surface, including penalties for unwanted spectacle. |
| Implementation quality | Code review against a fixed checklist, plus interaction tests. |
| Accessibility | axe results, keyboard and reduced-motion checks, contrast. |
| Performance | Lighthouse, layout shift, JavaScript weight. |
| Context efficiency | Tokens spent on engine context against the quality gained. |

**Review.** At least three reviewers who did not build the engine, blind to the condition. Ratings are published with their spread, not only the averages. Results where the skill made things worse are reported as prominently as wins.

**Output.** A public report with briefs, screenshots, ratings, transcripts (where licenses allow) and the analysis, plus a list of engine changes the evidence justifies.

## Priority 2: act on what the evaluation shows

Only after the evaluation reports:
- fix routing or knowledge that agents misread or ignored
- remove modules that cost context and changed nothing
- tighten the audit where it disagreed with reviewers, as it did on the congress app

## Priority 3: maintenance

- Re-verify agent install locations against official documentation each release.
- Keep resource catalog facts dated, and re-check licenses before relying on them.
- Add pixel baselines for Windows and macOS only if a concrete regression needs them.

## Not planned

- More styles, techniques or patterns for their own sake. The atlas grows only through `creative learn` with human review, or when the evaluation shows a gap.
- Claims of artistic quality based on automated benchmarks.
- Publishing to npm or other registries until the maintainer decides to.
