---
id: methodologies/visual-quality-assurance
type: methodology
title: Visual quality assurance
summary: "A repeatable pass before handover: screenshots at fixed viewports, automated layout, accessibility and motion checks, performance budgets, platform-pinned visual regression, and human review of what tools cannot judge."
tasks: [review, audit, refine, design, redesign, motion-production]
keywords: [visual qa, quality assurance, visual regression, screenshot testing, playwright, baseline, contact sheet, lighthouse, axe, performance budget]
related: [methodologies/design-critique, core/evaluation, workflows/review-screenshots, workflows/audit-project, disciplines/accessibility, motion/reduced-motion, motion/deterministic-rendering]
---

# Visual quality assurance

Unit tests prove that code runs. They do not prove that a page looks right, reads well or moves well. Visual QA is the pass that does: render the real page, measure what can be measured, compare against a known-good state, and have a person judge the rest. It is the last step of every standard or major UI task in this engine.

## When to use

- **Before handing over** any standard or major interface task, and after any change to layout, typography, colour or motion.
- **When an agent reports "done".** Rendered evidence should accompany the claim. Screenshots and check results are more trustworthy than a description.
- **In CI**, for regressions: layout overflow, accessibility violations and visual diffs against baselines.
- **For motion pieces**, through deterministic frame rendering ([[motion/deterministic-rendering]]), where every frame can be checked.

## Process

1. **Render at fixed viewports.** At minimum 320, 375 and 1440 px wide, plus 768 px when a tablet layout exists. Render light and dark themes if both ship. Use a still state (`?still=1` or the reduced-motion end state) so screenshots are stable.
2. **Automated checks** (Playwright plus axe, for example):
   - no horizontal overflow at any width
   - no console errors
   - no external requests when the page must work offline
   - keyboard focus is visible and moves in a logical order
   - axe has no serious or critical violations
   - under `prefers-reduced-motion: reduce`, no infinite animations, and the main heading is visible
3. **Static audit.** Run `creative audit`: objective failures, generic combinations, and verification of `creative-direction.json` decisions ([[core/evaluation]]). Rendered decision anchors (computed font family, size or colour on a selector) are checked in the browser.
4. **Performance budgets.**
   - Largest Contentful Paint under 2.5 s, Interaction to Next Paint under 200 ms and Cumulative Layout Shift under 0.1, on a mid-range mobile profile.
   - JavaScript under 170 KB compressed for marketing pages unless a 3D scene justifies more.
   - Scroll without frames over 50 ms at 4× CPU slowdown for animated pages.
5. **Visual regression.**
   - Compare screenshots with baselines, allowing a small tolerance (for example a 2% pixel ratio, with animations disabled).
   - Baselines are platform-specific, because font rasterisation differs across operating systems. Generate and compare them on one pinned environment, such as the Linux image of the Playwright version in use.
   - Never regenerate baselines to make a failing test pass without looking at the diff.
6. **Contact sheet.** Tile the key screenshots (desktop and mobile, each demo or page) into one image. Look at them side by side: inconsistencies in spacing, type and colour stand out that are invisible one page at a time.
7. **Human review.** Use the design-critique rubric ([[methodologies/design-critique]]) on the rendered screenshots, not on code:
   - Is the hierarchy clear in three seconds?
   - Do the three claimed decisions carry the design?
   - Does anything look generic?
   - Does motion have a purpose?

   Record the findings with locations.

### What tools miss, and what to look for by eye

Automated checks catch overflow, missing labels and contrast on solid backgrounds. They routinely miss these:

| Problem                   | Why tools miss it                           | How to check                                                                                        |
| ------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Text over images or video | Contrast tools sample one background colour | Sample the worst region behind the thinnest strokes; check every parallax position                  |
| Orphans and rag           | Layout is valid, only ugly                  | Read every headline at 320 px and 1440 px; one-word last lines in display type need fixing          |
| Optical alignment         | Boxes align, glyphs do not                  | Overlay a 4 or 8 px grid on the screenshot; check icon-to-text baselines                            |
| Motion quality            | Tests see start and end states only         | Record at 60 fps and step through frames; look for jumps, overshoot, layout shift mid-animation     |
| Generic feel              | No rule fires on a single default           | Compare against [[core/evaluation]] combinations; ask whether the page could belong to a competitor |
| Inconsistent spacing      | Each value is a valid token                 | Contact sheet side by side; mark every gap that differs from its siblings                           |

### Frequency

- **On every change:** steps 1–3, which take seconds in CI.
- **Before a release:** add performance budgets, visual regression and the contact sheet.
- **For a new direction or redesign:** do the full pass, with a human review by someone who did not build the page, where possible.

## Outputs

- **Screenshots** at each viewport and theme, plus a contact sheet.
- **Automated check results** with exact counts (passed, failed, skipped, and why skipped).
- **Audit verdict** and decision verification.
- **Performance measurements** against budgets, stating the device profile used.
- **Visual regression report.** It lists the diffs found, the baselines updated (with a reason for each), and the platform the baselines belong to.
- **Human review notes.** These are kept separate from automated results and labelled as subjective.

## Verification

- Every claim of quality in a report is backed by an artifact: a screenshot path, a test count or a measurement. "Looks good" without a rendered image is not evidence.
- Skipped checks are reported as skipped, with the reason (for example "no baseline for win32"). They are never reported as passed.
- Baseline updates appear in version control with a reason in the commit message.
- The human review covers every page in the contact sheet, and each finding has a location and a proposed fix.
- Automated results and subjective evaluations are reported in separate sections.
