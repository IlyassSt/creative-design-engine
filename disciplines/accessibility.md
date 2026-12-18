---
id: disciplines/accessibility
type: discipline
title: Accessibility
summary: "WCAG 2.2 AA in practice: contrast, target size (2.5.8), focus visibility and appearance, reflow, reduced motion, semantics and keyboard support, verified with axe and manual keyboard testing."
categories: [all]
tasks: [all]
keywords: [accessibility, a11y, wcag, contrast, keyboard, screen reader, focus, aria, reduced motion, target size]
related: [disciplines/color, disciplines/interaction-design, disciplines/responsive-layout, motion/reduced-motion, core/principles]
---

# Accessibility

Accessibility is non-negotiable in this engine: no art direction, intensity level or deadline overrides it. Fortunately most of it is structural and cheap when designed in from the start — semantic HTML, sufficient contrast, visible focus, predictable keyboard behavior, and motion that can be turned down. Retrofitting is what makes it expensive.

## Core principles

The target is **WCAG 2.2 Level AA**. The criteria that most often affect visual and interaction design:

**Contrast (1.4.3, 1.4.11).** Text ≥ 4.5:1; large text (≥ 24px, or ≥ 18.66px bold) ≥ 3:1. UI component boundaries, states and meaningful graphics ≥ 3:1 against adjacent colors. Use APCA as an advisory second check for dark themes (see [[disciplines/color]]).

**Use of color (1.4.1).** Color is never the only means of conveying information: links in body text need an underline or a non-color cue; error fields need an icon or message; chart series need labels or patterns.

**Target size, minimum (2.5.8, new in 2.2).** Pointer targets are at least 24×24 CSS px, *or* are spaced so that a 24px-diameter circle centered on each target does not intersect another target or its circle. Exceptions: inline links in text, targets whose size is set by the user agent, an equivalent control elsewhere, and cases where the presentation is essential. Platform guidance is larger and worth following for touch: 44×44pt (Apple HIG), 48×48dp (Material).

```css
.icon-button { min-width: 24px; min-height: 24px; }          /* AA floor */
@media (pointer: coarse) { .icon-button { min-width: 44px; min-height: 44px; } }
```

**Focus visible (2.4.7) and not obscured (2.4.11, new in 2.2).** Every focusable element has a visible focus indicator, and the focused element is not entirely hidden by sticky headers, cookie banners or chat widgets. Use `scroll-padding-top` equal to sticky header height.

**Focus appearance (2.4.13, AAA — recommended target).** The AAA criterion asks for an indicator at least as large as a 2px-thick perimeter of the component with 3:1 contrast between focused and unfocused states. It is not required for AA, but it is a good concrete design target:

```css
:focus-visible {
  outline: 2px solid var(--color-focus);   /* ≥ 3:1 against the surrounding surface */
  outline-offset: 2px;
}
```

A two-tone ring (outline plus contrasting `box-shadow`) survives both light and dark backgrounds. Never `outline: none` without a replacement; use `:focus-visible` to avoid showing rings on mouse click.

**Reflow (1.4.10) and resize (1.4.4), text spacing (1.4.12).** Content works at 320 CSS px width without horizontal scrolling (except two-dimensional content like data tables and maps), text scales to 200%, and user overrides of line-height 1.5, letter-spacing 0.12em, word-spacing 0.16em and paragraph spacing 2em lose nothing. Avoid fixed heights on text containers.

**Motion.** 2.2.2 (Pause, Stop, Hide, Level A) requires that auto-moving content lasting more than 5 seconds can be paused. 2.3.1 forbids flashing more than 3 times per second. 2.3.3 Animation from Interactions is AAA, but honoring `prefers-reduced-motion` is standard practice: replace large spatial motion, parallax, scroll-jacking and zoom with fades or instant changes, and keep autoplay video pausable. See [[motion/reduced-motion]].

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```

The blanket reset is a safety net; better is designing a reduced variant per animation that keeps the meaning (a fade instead of a slide).

**Semantics and names (1.3.1, 4.1.2, 2.5.3).** Use native elements (`button`, `a`, `label`, `input`, `dialog`, `details`) before ARIA. Every control has an accessible name; when there is a visible label, the accessible name contains it (2.5.3 Label in Name). Headings form a logical outline; landmarks (`header`, `nav`, `main`, `footer`) are present. Icon-only buttons get `aria-label`.

**Keyboard (2.1.1, 2.4.3).** Everything operable by mouse is operable by keyboard; focus order follows reading order; no keyboard traps; modals trap focus while open and return it on close; skip link to main content.

**Other 2.2 additions worth knowing:** 2.5.7 Dragging Movements (provide a non-drag alternative such as buttons or a menu), 3.3.7 Redundant Entry (don't ask for the same info twice in a process), 3.3.8 Accessible Authentication (allow password managers and paste; no cognitive puzzles without alternatives), 3.2.6 Consistent Help (Level A).

## Application by context

- **Marketing and portfolio:** the usual failures are text over imagery/gradients, autoplaying motion without pause, scroll-jacked narratives, and custom cursors hiding focus. High intensity is allowed; inaccessible intensity is not.
- **Dashboards and SaaS:** dense tables need proper `th`/`scope`, sortable column state via `aria-sort`, chart alternatives (data table or summary), status not by color alone, and keyboard-operable drag-and-drop alternatives.
- **E-commerce:** accessible forms (labels, error messages linked with `aria-describedby`), checkout without timeouts or with extension, product images with useful alt text.
- **Mobile apps:** support Dynamic Type/font scaling to 200%, VoiceOver/TalkBack labels, 44pt/48dp targets, and no gesture-only actions.
- **Desktop apps:** full keyboard navigation and shortcuts, respect OS high-contrast and reduced-motion settings.
- **AI assistants:** streamed responses announced politely (`aria-live="polite"` on a summary, not every token), stop-generation control keyboard-accessible, code blocks with copy buttons that have names.
- **Motion graphics and immersive 3D:** captions for audio, no flashing hazards, a static or reduced alternative, and controls for pausing. WebGL canvases need text alternatives and keyboard-equivalent controls.

## Common mistakes

- `outline: none` with no replacement, or a focus ring with < 3:1 contrast against the background.
- `div` and `span` click handlers instead of `button`; links used as buttons and vice versa.
- Placeholder text used as the only label.
- Icon buttons smaller than 24px with no spacing, especially close buttons and table row actions.
- Sticky headers hiding focused elements when tabbing.
- ARIA overuse: `role="button"` on a button, `aria-label` that contradicts visible text, `aria-hidden` on focusable content.
- Modal dialogs without focus management, or that cannot be closed with Escape.
- Reduced motion ignored for smooth-scroll libraries (Lenis must be disabled manually).
- Error states communicated only by red borders.

## Verification

- **Automated:** run axe-core (via `@axe-core/playwright`, the browser extension, or Lighthouse accessibility audit) on each key page and state (open menus, dialogs, error states). Zero serious/critical violations. Automated tools catch roughly 30–40% of issues; they are a floor, not proof.
- **Keyboard pass:** unplug the mouse. Tab through every page: focus always visible, never obscured, order logical, every action reachable, Escape closes overlays, focus returns to the trigger.
- **Screen reader smoke test:** VoiceOver (macOS/iOS) or NVDA (Windows): headings list makes sense, controls announce name/role/state, live updates are announced.
- **Zoom and reflow:** 320px width and 400% zoom without horizontal scrolling; 200% text-only zoom; text-spacing bookmarklet.
- **Target size:** script to list interactive elements with a bounding box under 24×24 and check spacing exceptions.
- **Motion:** enable reduced motion in the OS; confirm large motion stops, parallax is removed, and nothing flashes > 3 times/sec.
- **Contrast:** check every text/background and focus/background pair, including hover, disabled and dark mode states.
- **Forced colors:** Windows High Contrast (`forced-colors: active`) keeps borders, icons and focus visible.
