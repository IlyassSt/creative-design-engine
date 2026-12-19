---
id: patterns/wayfinding-legibility
type: pattern
title: Wayfinding legibility system
summary: "An interface designed like good signage: content readable at arm's length and in motion, time and place always explicit, categories distinguished by shape as well as colour, and one live signal colour."
related: [disciplines/typography, disciplines/information-architecture, disciplines/platform-conventions, disciplines/accessibility, disciplines/color]
categories: [event-platform, mobile-app, corporate, saas]
avoid: [motion-graphics, immersive-3d]
intensity: [0, 2]
keywords: [wayfinding, signage, legibility, schedule app, event app, arm-length reading, time zone, venue map, transit style, senior users]
cost: none
material: []
composition: editorial-grid
motion_language: static
a11y_risk: low
conflicts: []
uses: [disciplines/typography, disciplines/information-architecture, disciplines/platform-conventions, disciplines/color]
stack: [system fonts, css grid, native platform components, svg maps]
typography: "Platform system type at large sizes with generous line height; times and rooms in heavier weights; nothing below 15 px on phones."
assets: "A simple venue map in SVG and a small set of category shapes; no imagery is required."
tradeoff: "Fast, inclusive and trustworthy for people on the move; visually modest, so identity must come from precise content and one signature colour."
verification: synthesized
sources: ["own|examples/congress-app (venue time zone on every view, live coral, shape-coded tracks, walking time to rooms)|MIT|2026-12-19", "own|disciplines/platform-conventions|MIT|2026-12-19", "own|disciplines/typography|MIT|2026-12-19"]
---

# Wayfinding legibility system

## Concept and effect

The interface behaves like the best airport or transit signage: what matters now is the largest thing on screen, time and place are always stated explicitly, categories are distinguished by shape and colour together, and one signal colour is reserved for "live" or "now". People glance at it while walking between rooms, in bright light, perhaps without their reading glasses, and still know where to go. The effect is relief: the app feels considerate rather than designed.

## Creative rationale

Use it for event apps, schedules, transport, hospitals and campuses, public services, and any product used on the move or by a broad age range. These contexts belong at intensity 0–2; spectacle would cost people their session. Identity comes from precision (the venue's real time zone, walking times, step-free routes) and from a single well-chosen signal colour tied to the brand's domain (cardiology coral for a heart congress, transit yellow for a mobility service).

In this repository's demos, the congress app built on this pattern was judged polished rather than distinctive: the pattern guarantees usefulness, and distinctiveness needs an additional owned element (a mark, a map style, a typographic detail), which the demo lacked.

## Visual anatomy

- **Now block**: what is live or next, at the top, largest type, with time remaining.
- **Time and place**: every time includes its zone label; every session its room and floor.
- **Category markers**: shape plus colour (circle, square, triangle, diamond), with names on first use.
- **Map**: a simplified SVG plan with the destination highlighted and walking time stated.
- **Signal colour**: one hue meaning "live/now", used nowhere else.

## Implementation

Use platform system fonts at large sizes ([[disciplines/typography]]): body at 17 px or more on phones, key times at 24 px or more, with tabular figures. Follow platform navigation conventions (bottom tab bar on phones, side rail on tablets) so nothing has to be learned ([[disciplines/platform-conventions]]). Store times in UTC with the venue's zone and render them with the zone label explicitly; never silently convert to the device zone for an in-person event. Category markers are inline SVG shapes beside the category name. The map is SVG with accessible labels for rooms.

## Assets

An SVG venue plan, a set of four to six category shapes, and the brand's signal colour. Photography is optional (speaker portraits), and must not displace schedule information.

## Motion and interaction

Minimal: time-remaining bars update; tapping a session opens its detail with a short, functional transition ([[patterns/spatial-morph-navigation]] at its most restrained). No decorative motion, no entrance animations on schedule lists.

## Responsive alternatives

Phone first. On tablets, the schedule and the selected session appear side by side. On large screens (venue displays), the now block grows and the list shows only the next hour.

## Accessibility and performance

- Touch targets of at least 48 px; contrast at AA or better outdoors (aim for AAA on key times).
- Shapes plus names for categories; the signal colour is accompanied by a text label ("Live now").
- Works offline after first load where possible (venues have poor connectivity).
- Performance is excellent by default; avoid heavy imagery in lists.

## Failure modes

- **Ambiguous time**: times without a zone, or converted to the visitor's device zone.
- **Colour-only categories**.
- **Small type for density**: fitting more sessions by shrinking text.
- **Signal colour overuse**: the live colour appears on buttons and decorations, so it stops meaning "now".
- **Generic look**: the pattern alone produces a correct but anonymous app; add one owned element.

## Prompt fragments

- "The top of the schedule shows what is live now at 24 px with time remaining as a bar; every time carries the venue zone label (WEST, UTC+1)."
- "Tracks are marked by shape plus colour plus name; coral is reserved for live sessions and appears nowhere else."
- "Body text at least 17 px, targets at least 48 px, bottom tab bar on phones; no decorative motion."
- "Acceptance: at arm's length on a 375 px screen, a reader can say which session is live, where it is, and how long remains."

## Provenance

Synthesized from this repository's congress app demo and its evaluation (judged polished, level 2, by its author: correct and humane but generic in form), together with the typography and platform-conventions disciplines. No external implementation was studied for this pattern in this pass.
