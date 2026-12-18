---
id: methodologies/creative-constraints
type: methodology
title: "Creative constraints"
summary: "Choose deliberate limits (palette size, a single typeface, grid rules, a banned-moves list) so a design gains a recognizable voice and an agent stops reaching for generic defaults."
tasks: [explore, design, redesign, design-system, motion, motion-production, specify, refine]
keywords: [constraints, limited palette, single typeface, banned list, rules, grid rules, restraint, design rules]
related: [methodologies/art-direction, methodologies/prompt-engineering, core/anti-patterns, core/principles, disciplines/grid-systems, disciplines/color, disciplines/typography, disciplines/design-tokens]
---

# Creative constraints

An unconstrained agent produces the average of everything it has seen. Constraints are how a design acquires a voice: when you can only use one typeface, you have to make size, weight, case and spacing do the work, and the result reads as intentional. This methodology turns an art direction into a short set of rules and a banned-moves list that both a human and an agent can check mechanically.

Constraints here are *chosen for a reason*, not imposed as taste. Every constraint should trace back to the art direction, the content or the audience. A constraint with no reason is just a different default.

## When to use

- After [[methodologies/art-direction]] has produced mood words and a statement, to convert them into enforceable rules.
- When early drafts look generic: several typefaces, a rainbow of accent colors, every card with a shadow and an icon tile.
- When writing prompts for an agent, which needs explicit limits more than a human does because it will otherwise fill every gap with a common pattern ([[methodologies/prompt-engineering]]).
- In motion work, where a constraint such as "one shape persists across every scene" or "no crossfades" forces real transitions instead of dissolves.
- In design systems, where constraints become tokens and lint rules.

Avoid adding constraints to a micro task inside an existing system. The system already is the constraint set; a new rule for one button creates inconsistency. Also avoid constraints that conflict with accessibility: "gray text only" or "no focus outlines" are not creative limits, they are defects.

## Process

**1. List the levers.** For the current task, enumerate the dimensions that could vary: typefaces, weights, sizes, colors, radii, shadows, borders, image treatments, grid columns, spacing steps, durations, easings, transition types, layout patterns. Most generic designs vary all of them a little. Strong designs fix most and vary a few on purpose.

**2. Pick the expressive axis.** Decide which one or two levers carry the identity, and constrain the rest hard. Examples:

- Type-led editorial: expressive axis is type scale and case; color is limited to ink, paper and one accent.
- Color-led campaign: expressive axis is large fields of a 3-color palette; type is one family in two weights.
- Motion-led product film: expressive axis is one continuous camera move; palette and type are nearly fixed.

**3. Set the hard limits.** Write them as numbers. Useful defaults to start from, then adjust:

| Lever | Typical constraint | Why it helps |
|---|---|---|
| Palette | 1 neutral ramp + 1 accent, or 3 colors total plus tints | Forces hierarchy through value and size instead of hue |
| Typeface | 1 family (variable if possible), or 1 + a mono for data | Consistency; weight and size become the expressive tools |
| Type sizes | 5 to 7 steps on a ratio (1.2 for UI, 1.333 or 1.5 for editorial) | Prevents one-off sizes that blur hierarchy |
| Spacing | Steps from a 4 or 8 px base, max 8 values | Rhythm becomes visible; arbitrary gaps disappear |
| Radius | One value for containers, one for controls, or zero everywhere | Shape language reads as a decision |
| Elevation | Either borders or shadows, not both | Avoids muddy depth cues |
| Grid | 12 columns desktop, 4 mobile, content snaps to column edges | Alignment becomes the default |
| Motion | 2 or 3 durations, 1 or 2 easings, named by purpose | Timing feels like one system |

**4. Write the banned-moves list.** These are specific, contextual exclusions for *this* project, each with a reason. Banned lists work because they remove the agent's most probable choices. Examples for a calm editorial product:

- No gradients on text; reason: archival ink stance.
- No glass or blur panels; reason: content is photography, which blur would compete with.
- No icon in a rounded tile above headings; reason: the type scale carries hierarchy.
- No bouncy easing or overshoot; reason: mood word "unhurried".
- No crossfades between sections; reason: continuity should come from shared elements.
- No more than one animated element in the viewport at once.

The same item may be perfectly right on another project. A glass panel over a 3D scene in an immersive launch is a legitimate choice. Write the reason so future readers know which.

**5. Allow one deliberate break.** A constraint set with a single, planned exception gives a focal point: the one oversized number, the only photograph in color, the only element that moves continuously. Name it explicitly. Two breaks dilute; zero can feel inert.

**6. Encode.** Put limits into tokens ([[disciplines/design-tokens]]), CSS custom properties, a lint rule or a checklist in `CREATIVE.md`. A constraint that exists only in prose will erode within three sessions.

```css
:root {
  --font-sans: "Inter Tight", system-ui, sans-serif; /* the only family */
  --ink: oklch(22% 0.02 260);
  --paper: oklch(97% 0.01 90);
  --accent: oklch(62% 0.17 145); /* actions only */
  --radius: 0;                    /* no rounded corners anywhere */
  --dur-1: 160ms; --dur-2: 420ms; /* two durations total */
  --ease: cubic-bezier(.2, 0, 0, 1);
}
```

## Outputs

- **Expressive axis** statement: which levers carry identity and which are fixed.
- **Hard limits table** with numeric values per lever.
- **Banned-moves list**, 5 to 12 items, each with a one-line reason tied to the art direction or content.
- **The one break**, named and located.
- **Encoded form:** tokens, CSS variables or a lint configuration, plus a `## Constraints` section in `CREATIVE.md`.
- For prompts: a `<constraints>` block the composer can include verbatim.

## Verification

- **Count audit.** On a built page, count distinct font families, font sizes, colors (excluding tints of the same hue), radii, shadows and durations. Compare each count to its limit. In a browser console, a quick tally:

```js
const s = new Set();
document.querySelectorAll('*').forEach(el => s.add(getComputedStyle(el).fontFamily));
console.log(s.size, [...s]);
```

- **Banned-list scan.** Search source and screenshots for each banned item. A banned item that appears is either removed or the list is amended with a reason; silent exceptions are not allowed.
- **Reason check.** Every constraint and banned item has a cause. Strip those that do not.
- **Accessibility check.** Constraints must leave room for 4.5:1 body contrast, visible focus indicators, 44 by 44 px touch targets on touch devices and a reduced-motion path. If a palette limit makes contrast impossible, the palette changes, not the contrast rule.
- **Break check.** The planned break is visible on the screenshot and nothing else competes with it.
- **Monotony check.** If a reviewer cannot point to a focal point within 3 seconds, the constraints are too tight or the break is too weak; loosen the expressive axis rather than adding a new effect.
