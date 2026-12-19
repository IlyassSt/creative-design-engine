---
id: patterns/kinetic-editorial-layout
type: pattern
title: Kinetic editorial layout
summary: "Magazine-grade composition where typography is the main event and moves with reading: statements read word by word at scroll pace, oversized running lines drift with scroll velocity, and the grid stays strict."
related: [disciplines/editorial-composition, motion/kinetic-typography, disciplines/grid-systems, disciplines/typography, motion/scroll-choreography]
categories: [portfolio, storytelling, marketing, corporate, event-platform]
avoid: [dashboard, saas, desktop-app, ai-assistant]
intensity: [2, 4]
keywords: [editorial layout, kinetic editorial, kinetic type, scroll text reveal, manifesto scroll, word by word reveal, scroll velocity marquee, running headline, magazine layout, typographic storytelling, statement section]
cost: low
material: [print]
composition: editorial-grid
motion_language: scroll-scrubbed
a11y_risk: medium
conflicts: [patterns/pinned-cinematic-stage]
uses: [disciplines/editorial-composition, motion/kinetic-typography, disciplines/grid-systems]
stack: [css grid, css scroll-driven animations, intersection observer, motion library (optional)]
typography: "Two families at most: a display face with real character set very large and tight, and a reading face at comfortable measure; strict baseline and column alignment."
assets: "Mostly words. A few photographs cropped to the grid, captioned like a magazine; no decorative imagery."
tradeoff: "Expressive with almost no media cost; depends entirely on the writing and the type, and scroll-paced reading must never block reading."
verification: studied
sources: ["source|magicuidesign/magicui@1675105:apps/www/registry/magicui/text-reveal.tsx (sticky 200vh section, per-word opacity mapped to scroll ranges)|MIT|2026-12-19", "source|magicuidesign/magicui@1675105:apps/www/registry/magicui/scroll-based-velocity.tsx (marquee speed and direction from scroll velocity)|MIT|2026-12-19", "source|motionsites-web-builder@1.0.0:references/spec-template.md (editorial mega type add-on: vw display, 0.75-0.9 leading, mono micro labels)|no-license-study-only|2026-12-19"]
---

# Kinetic editorial layout

## Concept and effect

The page is composed like a printed magazine (strict columns, deliberate measure, folios and captions) but the type responds to reading. A manifesto paragraph sits pinned while its words brighten one by one as the visitor scrolls, so the reader's pace sets the text's pace. A running line of oversized type crosses the page and speeds up or reverses with scroll velocity. Section openers set a single statement at poster scale. Between these moments the layout is calm and dense, the way a good feature spread is.

The effect is authorship: the site reads as written and edited, not assembled from cards.

## Creative rationale

It fits brands whose product is ideas or voice (studios, publishers, cultural institutions, consultancies, founders' stories, event programmes) and any brief where the copy is strong. Typography-led motion is cheaper and calmer than media-led motion, so it can lift expression to intensity 3–4 without video or 3D. It also reads well in restrained contexts at intensity 2 if the kinetic moments are reduced to one.

It needs real writing. With generic copy, kinetic emphasis amplifies emptiness.

## Visual anatomy

- **Grid**: 12 columns (or a 6-column editorial grid) with a visible logic: text blocks start on column lines, captions hang in margins, folios and section numbers in a mono micro-label system.
- **Statement sections**: one sentence at 6–12vw, tight leading (0.85–0.95), negative tracking.
- **Scroll-read paragraph**: a sticky block inside a taller section; words at about 20 % opacity rise to full as progress passes their share of the range.
- **Running line**: a repeated phrase at 10–20vw in a single band, moving horizontally.
- **Pictures**: few, large, cropped to columns, with real captions.

## Implementation

Build the grid with CSS Grid and named lines; keep measure at 60–75 characters for reading text ([[disciplines/editorial-composition]]). For the scroll-read paragraph, give the section a height of about 200vh, make its inner block sticky, and map each word's opacity to a slice of the section's progress: CSS scroll-driven animations with per-word `animation-range` work without JavaScript, or a single progress value can be distributed across words. For the running line, translate a duplicated track by a base speed plus a factor of scroll velocity, wrapping with modulo so it is seamless; reverse direction when scroll reverses.

Animate only opacity and transform. Keep the full text in the DOM at all times.

## Assets

Words first: a statement, a short manifesto (60–120 words), section titles. A handful of photographs with captions and credits. Optional: a mono face for labels. Avoid icon sets and illustration packs; they break the editorial voice.

## Motion and interaction

Scroll only. One scroll-read paragraph per page, one running line per page, statement openers with at most a short line-mask rise on entry. The running line pauses on hover and under reduced motion. Never animate reading text that the visitor needs to scan (lists, prices, forms).

## Responsive alternatives

Collapse 12 columns to 4 with the same hierarchy; statements drop to about 12vw on phones and may wrap to three lines. Replace the sticky scroll-read with a simple fade-up of the whole paragraph on short screens, where a sticky block covers most of the viewport. The running line can shrink but should keep at least two repetitions visible.

## Accessibility and performance

- A known defect to avoid: implementations that render each word twice (a faint copy and an animated copy) make screen readers announce every word twice. Render one copy per word and animate its opacity, or hide the decorative copy with `aria-hidden`.
- Low-opacity words must still meet contrast once revealed; while unrevealed they are decoration, so the paragraph must also be available fully revealed (reduced motion, or reading mode).
- Marquees must be pausable (WCAG 2.2.2) if they move for more than five seconds; provide a pause control or stop on hover and focus.
- Cost: tiny, if motion stays on transform and opacity.

## Failure modes

- **Reading held hostage**: the paragraph only becomes readable after a long scroll.
- **Duplicate announcements** from doubled word spans.
- **Marquee as filler**: a running line of clichés ("Design · Build · Grow").
- **Grid on paper only**: elements that ignore the columns, so the layout reads as random rather than edited.
- **Too many kinetic moments**: every heading animates and nothing is emphasised.

## Prompt fragments

- "Compose on a 12-column editorial grid; captions hang in the outer margin; folios and section numbers use a mono micro-label at 11 px, tracking 0.08em."
- "One manifesto paragraph in a 200vh section with a sticky inner block; each word's opacity rises from 0.2 to 1 across its share of the progress. One DOM node per word."
- "One running line at 14vw whose speed is 40 px/s plus 0.4 × scroll velocity, reversing with scroll direction, paused on hover, focus and reduced motion."
- "Acceptance: with reduced motion the manifesto is fully readable on arrival, and a screen reader announces each word once."

## Provenance

Studied: Magic UI's text-reveal (MIT) pins a block inside a 200vh section and maps each word's opacity to an equal slice of scroll progress; in the version read, each word is rendered twice (a faint copy and an animated copy), which a screen reader would announce twice, and there is no reduced-motion branch. Magic UI's scroll-based-velocity (MIT) drives marquee rows from smoothed scroll velocity. The MotionSites spec template's editorial add-on fixes display size in vw, leading between 0.75 and 0.9, strong negative tracking and a mono micro-label system. The grid rules come from our existing editorial-composition discipline; the combination rules and failure modes are our synthesis.
