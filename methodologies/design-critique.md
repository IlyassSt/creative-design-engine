---
id: methodologies/design-critique
type: methodology
title: "Design critique"
summary: "Review screenshots with a severity-ranked rubric covering hierarchy, composition, typography, color, accessibility and identity, and turn every finding into an actionable, located fix."
tasks: [review, refine, audit, redesign, recreate]
keywords: [critique, review, screenshot review, feedback, design review, rubric, severity, polish]
related: [methodologies/art-direction, methodologies/visual-specification-engineering, core/anti-patterns, disciplines/composition-hierarchy, disciplines/typography, disciplines/color, disciplines/accessibility, disciplines/spacing-rhythm, workflows/review-screenshots, workflows/refine-implementation, workflows/audit-project]
---

# Design critique

Critique is how a design improves between "it renders" and "it is right". Unstructured feedback ("feels off", "make it pop") wastes iterations because the builder cannot act on it. This methodology gives a fixed rubric, a severity scale and a format for findings so that every comment names a location, a cause and a fix, and so the most important problems are fixed first.

## When to use

- After every implementation pass on standard and major tasks, as the Inspect step.
- When a user shares screenshots and asks what is wrong.
- During audits, to grade an existing product consistently across pages.
- Before shipping, as a final pass with the acceptance criteria.
- When comparing exploration directions, to make the choice on stated criteria rather than preference.

Critique requires an image of the real thing: a screenshot or a recording at real sizes, with real content. Critiquing code alone misses most visual problems, and critiquing a design with placeholder text misses the problems real content creates. For micro tasks, a single targeted look at the changed element is enough; do not run the full rubric on a padding fix.

## Process

**1. Capture.** Take screenshots at least at 390 px and 1440 px wide, full page and above the fold. Add 768 px for layouts with a tablet breakpoint. Capture interactive states (hover, focus, open menus, error states) and, for motion, a few frames or a short recording. Capture with reduced motion and, if supported, dark mode.

**2. Restate the target.** Before judging, write down what the design is supposed to achieve: the job, the art direction statement and mood words ([[methodologies/art-direction]]), the category acceptance criteria. Critique against the target, not against personal taste.

**3. First read (5 seconds).** Look at the above-the-fold screenshot for five seconds, then look away and write what you remember: the first thing you saw, the second, the action you would take. If the first thing is decoration rather than the proposition, hierarchy has failed regardless of how polished the parts are.

**4. Walk the rubric.** Score each dimension 0 (broken), 1 (works with issues) or 2 (strong), and record findings.

| Dimension          | What to check                                                                                                                                                                                                          |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hierarchy          | One clear entry point; reading order matches importance; primary action is the most prominent interactive element; no more than three visual levels competing per view                                                 |
| Composition        | Alignment to a grid; consistent edges; intentional asymmetry versus accidental misalignment; balance of mass; whitespace grouped, not scattered ([[disciplines/composition-hierarchy]])                                |
| Spacing and rhythm | Spacing values come from the scale; related items closer than unrelated ones; vertical rhythm consistent between sections ([[disciplines/spacing-rhythm]])                                                             |
| Typography         | Line length 45 to 75 characters for body; line height 1.4 to 1.6 for body, tighter for display; size steps distinct; no orphaned single words in headlines; tracking appropriate per size ([[disciplines/typography]]) |
| Color              | Roles consistent (accent means action); contrast sufficient; no unintended hue clashes; color not the only carrier of meaning ([[disciplines/color]])                                                                  |
| Accessibility      | Text contrast at least 4.5:1, large text and UI boundaries 3:1; focus visible; touch targets at least 44 px; reduced-motion state legible; heading order logical ([[disciplines/accessibility]])                       |
| Identity           | Each mood word visible; banned list respected; the signature moment present and not fighting the task; would not be mistaken for a template                                                                            |
| Content fit        | Real copy fits without truncation; images cropped on their focal point; empty, loading and error states designed                                                                                                       |
| Motion (if any)    | Each movement has a meaning; durations fit the context; no simultaneous competing animations                                                                                                                           |

**5. Assign severity.** Use four levels so the queue is ordered:

- **S0 Blocking:** broken function, unreadable text, failed contrast on primary content, layout broken at a supported width, missing focus, motion that cannot be disabled.
- **S1 Major:** hierarchy failure (wrong first read), identity contradiction (violates the art direction), primary action hard to find, content clipped.
- **S2 Minor:** misalignments of a few pixels, inconsistent spacing, a weak type pairing, an unbalanced section.
- **S3 Polish:** optical tweaks, micro-timing, refinements a careful viewer notices.

**6. Write actionable findings.** Each finding has four parts: _where_ (element, breakpoint, coordinates if useful), _what_ (observable fact, not opinion), _why it matters_ (which principle or criterion it breaks), _fix_ (a concrete change with values).

> S1 · Hero, 390 px · The illustration takes 70% of the first screen and pushes the headline below the fold. · The proposition must be readable within 5 seconds on mobile. · Move the illustration below the headline on screens under 600 px and cap its height at 40vh.

Weak: "The hero feels heavy." Strong: the example above. If you cannot name a fix, name the experiment that would find one.

**7. Prioritize.** Fix all S0, then S1. From S2 and S3, choose the two weakest rubric dimensions and fix those rather than spreading effort over every nit. One round of focused fixes followed by a new screenshot beats a long list applied blindly.

**8. Re-capture and compare.** Take the same screenshots after fixes and check that each finding is resolved and nothing regressed.

### Steering vocabulary

After critique, the user often wants to adjust rather than restart. Map plain requests to specific levers so the direction survives:

| Request  | Lever                                                                                      | Stays inside                           |
| -------- | ------------------------------------------------------------------------------------------ | -------------------------------------- |
| bolder   | +1 intensity: larger scale contrast, one stronger colour, a more decisive signature moment | the category envelope for that surface |
| quieter  | −1 intensity: fewer accents, calmer motion, more white space                               | the identity's three decisions         |
| distill  | remove elements until removal hurts; merge sections with the same job                      | the content the user needs             |
| typeset  | hierarchy, scale ratio, measure, leading, optical alignment                                | the chosen typefaces                   |
| colorize | introduce or strengthen a palette role (accent, surface, data)                             | contrast minimums                      |
| layout   | grid, rhythm, spacing scale, alignment                                                     | the information architecture           |

Critique one surface closely rather than a whole site at a glance; narrow targets produce better findings.

## Outputs

- Screenshot set with widths and states listed.
- First-read note (what was seen first, second, and the intended action).
- Rubric table with 0 to 2 scores per dimension.
- Findings list ordered by severity, each with where, what, why and fix.
- A short fix plan: all S0 and S1 items plus the two weakest dimensions.
- After the fix round, a before and after pair for each S0 or S1 finding.

## Verification

- Every finding has all four parts; findings without a fix are rewritten or removed.
- No finding is purely preference. Each cites a principle, acceptance criterion, art direction element or measured value.
- Severity is consistent: a contrast failure on body text is never ranked below a spacing nit.
- The critique checked both mobile and desktop, at least one interactive state and the reduced-motion state.
- After fixes, the first-read test returns the intended order, all S0 and S1 findings are closed, and rubric scores did not drop in any dimension.
- Automated checks back up visual judgment where possible: an axe or Lighthouse accessibility run for contrast and semantics, and a token count for spacing and color drift.
