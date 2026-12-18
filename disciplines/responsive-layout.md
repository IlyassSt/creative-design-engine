---
id: disciplines/responsive-layout
type: discipline
title: Responsive layout
summary: "Content-driven breakpoints, intrinsic layout, container queries, fluid sizing, viewport units and input-aware adaptation so a design holds from 320px phones to ultrawide desktops."
categories: [all]
tasks: [initialize, audit, design-system, redesign, design, review, refine, quick]
keywords: [responsive, mobile, breakpoints, container queries, fluid, viewport, media queries, adaptive, reflow, mobile first]
related: [disciplines/grid-systems, disciplines/typography, disciplines/spacing-rhythm, disciplines/accessibility, disciplines/platform-conventions]
---

# Responsive layout

Responsive design is not three mockups at fixed widths; it is a set of rules that hold at every width, height, zoom level and input type in between. The most robust layouts adapt intrinsically from content and container size, and reserve media queries for genuine changes in structure.

## Core principles

**Breakpoints come from content, not devices.** Resize the design until it breaks (line lengths too long, items cramped, navigation wrapping) and add a breakpoint there. Device-width breakpoints (375, 768, 1024) are reasonable starting points but are not law; the space between them is where layouts usually fail.

**Intrinsic first, media queries second.** Flexbox wrapping, `auto-fill` grids, `minmax()`, `clamp()` and `min()` handle most adaptation without explicit breakpoints:

```css
.cluster { display: flex; flex-wrap: wrap; gap: var(--space-3); }
.grid    { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr)); }
.sidebar-layout { display: flex; flex-wrap: wrap; gap: var(--space-5); }
.sidebar-layout > aside { flex: 1 1 16rem; }
.sidebar-layout > main  { flex: 999 1 30rem; }  /* wraps below when main would be < 30rem */
```

**Container queries for components.** A card in a sidebar and the same card in a main column face different space at the same viewport width. Container queries (Baseline since 2023) let a component respond to its own container:

```css
.card-wrap { container-type: inline-size; }
@container (min-width: 32rem) {
  .card { display: grid; grid-template-columns: 12rem 1fr; }
}
```

Use media queries for page-level structure (navigation pattern, number of panels) and container queries for component-level adaptation.

**Fluid values with limits.** `clamp(min, preferred, max)` for type and macro spacing; always include a `rem` component in the preferred value so zoom still works. Cap content width (`max-width: 75rem`) so ultrawide screens do not produce unreadable line lengths.

**Viewport units on mobile.** `100vh` on mobile browsers includes the area behind the dynamic toolbar, causing content to be cut off. Use `100svh` (smallest viewport) for elements that must fit fully, `100dvh` only when you want the size to track toolbar changes (it can cause layout jumps), and `100lvh` rarely. Respect safe areas on notched devices: `padding: env(safe-area-inset-top) ...` with `viewport-fit=cover`.

**Adapt to input, not only size.** `@media (hover: hover) and (pointer: fine)` targets mouse users for hover-reveal patterns; `(pointer: coarse)` enlarges targets. Never hide essential actions behind hover. A 1024px-wide tablet is a touch device; a 1366px laptop may have a touchscreen.

**Reflow is an accessibility requirement.** WCAG 1.4.10 requires content to reflow without two-dimensional scrolling at 320 CSS px width (equivalent to 1280px at 400% zoom), except for content that needs two dimensions (data tables, maps, complex diagrams). This makes the narrowest layout non-optional.

**Responsive images and media.** Use `srcset`/`sizes` or `<picture>` with art-directed crops (different focal crop for portrait phones), set `width`/`height` or `aspect-ratio` to prevent layout shift, and `loading="lazy"` for below-the-fold media.

**Priority, not just reflow.** On small screens, content order and disclosure change: secondary navigation collapses, tables transform or scroll within a labelled region, filters move into a sheet. Visual order must match DOM order for keyboard and screen reader users; avoid `order` and `grid-area` reordering that diverges from source order for interactive content.

## Application by context

- **Marketing and landing:** mobile-first; the value proposition and CTA must fit in the first 375×667 viewport. Large display type uses clamp; art-directed hero crops per orientation.
- **Dashboards:** desktop-first is legitimate, but define a deliberate mobile story: a prioritised summary (key metrics, alerts) rather than a shrunken grid of charts. Data tables scroll horizontally inside a focusable, labelled container with a sticky first column.
- **SaaS apps:** multi-panel layouts collapse progressively: three panes → two (list + detail) → one with navigation between views.
- **E-commerce:** product grids 2-up on phones, sticky add-to-cart on product pages, filters in a bottom sheet.
- **Mobile apps (native):** handle size classes (iOS compact/regular), foldables and tablets (Android window size classes: compact < 600dp, medium 600–840dp, expanded > 840dp), landscape and split-screen.
- **Desktop apps:** windows resize freely; define minimum window sizes and collapse sidebars rather than overflow.
- **Immersive 3D and motion:** scale the camera framing and particle counts to viewport size and device capability; provide a lighter mobile scene.

## Common mistakes

- Designing only at 375 and 1440, leaving 600–1000px broken.
- `100vh` heroes that hide the CTA behind mobile browser chrome.
- Horizontal overflow from a single fixed-width element (an image, a long URL, a `pre` block, a `min-width` table).
- Hover-only menus and tooltips that touch users cannot reach.
- Hiding content on mobile that users need ("mobile users don't need this"), creating parity gaps.
- Media-query component variants that break when the component is placed in a narrow sidebar on desktop.
- Visual reordering with CSS that makes keyboard focus jump around the screen.
- Fixed headers plus fixed footers eating 40% of a landscape phone screen.

## Verification

- Sweep widths from 320 to 1920px in steps of ~40px (Playwright can automate screenshots); at each width assert `document.documentElement.scrollWidth <= innerWidth`.
- Test at 320×256 (landscape reflow) and with 400% browser zoom at 1280px.
- Check heights too: 375×667 and 360×640 viewports keep the primary action visible.
- Emulate touch (`pointer: coarse`) and confirm no feature depends on hover.
- Measure CLS < 0.1 across widths; all images have dimensions or aspect-ratio.
- Tab through the page at mobile width: focus order follows visual order.
- Test a component in a narrow container on a wide viewport to confirm container queries, not media queries, govern it.
- Real device check on at least one iOS Safari and one Android Chrome for viewport units and safe areas.
