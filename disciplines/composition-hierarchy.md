---
id: disciplines/composition-hierarchy
type: discipline
title: Composition and hierarchy
summary: "Arranging elements so the eye reads them in the intended order: one focal point, contrast in few dimensions, grouping, scanning patterns and deliberate tension."
categories: [all]
tasks: [initialize, audit, explore, redesign, design, review, refine, recreate, specify]
keywords: [composition, hierarchy, visual hierarchy, focal point, layout, balance, emphasis, scanning, gestalt, whitespace]
related: [disciplines/typography, disciplines/spacing-rhythm, disciplines/grid-systems, disciplines/information-architecture, methodologies/art-direction, methodologies/design-critique, core/principles]
---

# Composition and hierarchy

Composition decides what is seen first, second and third. Hierarchy is the ordered result. Effects, color and motion can amplify a composition but cannot replace one: a page with weak hierarchy and strong effects reads as noise, while a strong composition in black and white already communicates. This is why the engine applies composition before effects.

## Core principles

**One primary focal point per view.** Each screen or viewport-sized section should have a single element that wins the first fixation: a headline, a key metric, a product image, a primary action. When two elements compete with equal weight, the viewer reads neither confidently. Secondary elements are deliberately quieter, not equally loud.

**Contrast in a small number of dimensions.** Emphasis comes from difference in size, weight, color, value (lightness), position, isolation or motion. Using one or two dimensions strongly beats using five weakly. A headline that is larger *and* bolder *and* colored *and* animated *and* underlined has spent its budget; there is nothing left to signal the next level. Aim for 3–4 clear levels: primary, secondary, tertiary, and background/meta.

**Value structure first.** Convert the design to greyscale and squint: the darkest/lightest contrast should land on the focal point. Color with similar lightness (a saturated blue next to a saturated red) has almost no hierarchical force once desaturated.

**Grouping by proximity and similarity.** Gestalt grouping is the cheapest structure available. Related items sit closer together than unrelated items — internal spacing should be clearly smaller than external spacing (a ratio of at least 1:2). Similar treatment implies similar function; using the same style for a link and a label creates false groups. Enclosure (cards, borders) is a stronger grouping signal but adds visual weight; use it only when proximity is insufficient.

**Reading patterns are defaults, not laws.** Text-heavy pages are scanned in an F-shape (left-aligned headings and first words carry the load); sparse marketing layouts follow a Z or zigzag between focal elements. Design so the important content lands where the pattern already looks, and break the pattern intentionally to create emphasis.

**Whitespace is an active element.** Isolation is emphasis: the most important element often has the most surrounding space. Empty space is not unused space; reducing it to fit more items lowers the hierarchy of everything.

**Balance and tension.** Symmetry communicates stability and formality (institutional, luxury, ceremonial). Asymmetry creates movement and interest (editorial, portfolio, campaign). Asymmetric balance pairs a large light mass against a small dark one. Deliberate tension — cropping off the edge, overlapping layers, an element breaking the grid — works only when the underlying structure is clear enough that the break reads as intent.

**Scale contrast creates drama.** A ratio of 3:1 or more between the largest and the next element signals a confident composition; ratios under 1.5:1 between levels produce flat pages where everything is "medium".

## Application by context

- **Dashboards:** the focal point is the answer to the user's primary question (the KPI that is off target, the alert). Hierarchy uses position (top-left), size of numbers and restrained color, while charts and tables sit at an even secondary level. Avoid hero-like emphasis; spread attention by task priority.
- **SaaS product screens:** the primary action is the focal point; one filled button per view, secondary actions as outline or text. Page title is a navigational anchor, not a hero.
- **Marketing and landing:** headline or product image wins; supporting proof (logos, quotes) stays quieter; the call to action repeats at decision points. Scale contrast and isolation are appropriate here.
- **Portfolio and storytelling:** composition can be the art direction — dramatic scale, asymmetric grids, full-bleed images, pacing across scroll. Each section still has one focus.
- **E-commerce:** product image and price/add-to-cart form the hierarchy; filters and secondary info recede.
- **Mobile apps:** a vertical stack means hierarchy comes from order and size; the primary action belongs in thumb reach (bottom area).
- **Motion graphics and immersive 3D:** hierarchy unfolds in time; one subject per beat, with camera framing and depth of field acting as emphasis. See [[motion/camera-language]].

## Common mistakes

- Everything bold, everything large: the "all primary" page where users cannot find the action.
- Multiple filled buttons of equal weight side by side.
- Cards for everything, so enclosure stops meaning anything and the page becomes a grid of identical boxes.
- Equal spacing everywhere, so groups dissolve.
- Decorative elements (gradients, 3D blobs, glow) taking the focal point away from the content.
- Centering every block on a long page, which removes the strong left edge that scanning relies on.
- Grid-breaking or overlap used without a clear base grid, which reads as broken layout.
- Using color alone for hierarchy, which collapses in greyscale and for color-blind viewers.

## Verification

- **Squint/blur test:** blur a screenshot by ~10px; the first element that stands out should be the intended focal point.
- **Greyscale test:** desaturate the screenshot; the hierarchy must survive.
- **5-second test:** show the view for five seconds; a reviewer (or a vision model asked "what is this page about and what should I do?") should name the intended message and action.
- Count filled primary buttons per view: target 1.
- Measure spacing: intra-group gaps should be at most half of inter-group gaps.
- List the hierarchy levels by computed font size/weight/color; more than 4–5 distinct text treatments in one view indicates diluted hierarchy.
- Check at 375px that the focal element remains first in DOM and visual order and above the fold.
- Compare against the art direction brief from [[methodologies/art-direction]]: does the focal point carry the governing concept?
