---
id: disciplines/spacing-rhythm
type: discipline
title: Spacing and rhythm
summary: "A spacing scale on a 4/8px base, internal-before-external spacing, vertical rhythm and density modes that make layouts feel consistent and grouped."
categories: [all]
tasks: [initialize, audit, design-system, redesign, design, review, refine, quick]
keywords: [spacing, padding, margin, whitespace, rhythm, spacing scale, density, gap, vertical rhythm, 8px grid]
related: [disciplines/composition-hierarchy, disciplines/grid-systems, disciplines/design-tokens, disciplines/typography, disciplines/optical-alignment]
---

# Spacing and rhythm

Spacing is the most frequent design decision in any interface and the one most often made ad hoc. A consistent spacing system produces rhythm — a predictable cadence of intervals the eye learns quickly — and makes grouping legible without extra borders or color.

## Core principles

**Use a scale with meaningful steps.** Base 4px (fine control for dense UI) with an 8px-centric progression is the common default: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128`. Steps grow roughly geometrically at the top because the difference between 88 and 96px is invisible while the difference between 4 and 8px is large. Each step should be distinguishable from its neighbours; if two steps are interchangeable, remove one.

```css
:root {
  --space-1: 0.25rem;  /* 4  */
  --space-2: 0.5rem;   /* 8  */
  --space-3: 0.75rem;  /* 12 */
  --space-4: 1rem;     /* 16 */
  --space-5: 1.5rem;   /* 24 */
  --space-6: 2rem;     /* 32 */
  --space-7: 3rem;     /* 48 */
  --space-8: 4rem;     /* 64 */
  --space-9: 6rem;     /* 96 */
}
```

**Internal ≤ external.** Space inside a group (between a label and its input, an icon and its text, items in a card) must be smaller than space between groups. This single rule creates most perceived structure. Typical relationships: 4–8px label-to-control, 16–24px between form fields, 32–64px between sections in product UI, 96–160px between narrative sections on marketing pages.

**Spacing relates to type size.** Spacing derived from the type scale keeps text and layout in proportion: paragraph spacing ≈ 0.75–1× the line height, heading top margin ≈ 1.5–2× its bottom margin (a heading belongs to the content below it, so it sits closer to that content). Use `em` for spacing that should travel with component font size (button padding), `rem` for layout spacing.

**Vertical rhythm, pragmatically.** Strict baseline grids are rarely worth enforcing on the web; instead keep line heights and block spacing on multiples of the base unit (4px) so stacked components align approximately. Editorial and print-like layouts benefit from a stricter baseline; product UI does not.

**Use `gap` and stack primitives, not margins on children.** Layout-owned spacing (`gap` in flex/grid, or a "stack" utility using `> * + *`) prevents margin collapse surprises and keeps components context-free: a component should not carry outer margin, the parent decides.

```css
.stack { display: flex; flex-direction: column; gap: var(--stack-gap, var(--space-4)); }
```

**Density is a mode, not a mess.** Data-heavy products need compact, comfortable and spacious densities. Implement density by swapping semantic spacing tokens (e.g. `--control-padding-y: 4px | 8px | 12px`), not by editing components individually. Touch targets stay ≥ 24px (WCAG 2.5.8) even in compact density, and 44–48px on touch-first platforms.

**Fluid spacing for large layouts.** Section spacing can scale with viewport: `clamp(3rem, 2rem + 4vw, 8rem)`. Keep component-internal spacing fixed; only macro spacing should be fluid.

## Application by context

- **Dashboards and desktop apps:** compact density, 4px base, 8–16px card padding, 16–24px between panels. Whitespace is spent on separating data groups, not framing them. Offer a density toggle for power users.
- **SaaS settings and forms:** 24px between fields, 8px label-to-input, 48px between form sections; consistent widths reinforce rhythm.
- **Marketing and landing:** generous macro spacing (96–160px between sections) signals confidence and allows each section a single idea; tight internal spacing in headline/subhead pairs keeps them grouped.
- **Editorial and storytelling:** rhythm follows reading: consistent paragraph spacing, larger pauses before section breaks, full-bleed images with intentional breathing room.
- **Mobile apps:** 16px screen-edge margins (20px on larger iPhones per platform guidance), 8–12px list-item internal padding, ≥ 8px between adjacent touch targets.
- **E-commerce:** product grids need consistent gutters (16–24px) so images form a calm field; price and title stay tightly grouped with the image.
- **Motion graphics:** spacing is temporal as well — consistent beat intervals create rhythm in the same way equal spatial intervals do.

## Common mistakes

- Arbitrary values (13px, 17px, 22px) that came from nudging, producing near-misses that look like errors.
- Equal spacing between everything, so headings float between sections instead of attaching to their content.
- Components with built-in outer margins that break when reused in different contexts.
- Cramming content to fit "above the fold", removing the space that made hierarchy work.
- Padding that ignores optical weight, such as identical padding on all sides of a button with a trailing icon (see [[disciplines/optical-alignment]]).
- Implementing compact density by shrinking font size and touch targets below accessible sizes.
- Fluid spacing on tiny internal gaps, causing mismatched alignment between breakpoints.

## Verification

- Extract every computed `margin`, `padding` and `gap` value from the rendered page; values off the scale (beyond a few documented exceptions like 1px borders) indicate drift. A quick script over `document.querySelectorAll('*')` with `getComputedStyle` gives a histogram.
- For each heading, check top margin > bottom margin.
- For each group, intra-group gap ≤ 0.5 × inter-group gap.
- Components render correctly with zero outer margin in an isolated story/sandbox.
- Interactive targets measure ≥ 24×24 CSS px, or have enough spacing that a 24px circle centered on each does not overlap another target.
- Density modes switch by changing tokens only; diff the CSS to confirm no component overrides.
- At 375px, screen-edge margins are ≥ 16px and no content touches the viewport edge.
