---
id: disciplines/platform-conventions
type: discipline
title: Platform conventions
summary: "Designing with iOS HIG, Material 3 (and when M3 Expressive fits), macOS/Windows desktop norms and web conventions so interfaces feel native and predictable on each platform."
categories: [all]
tasks: [initialize, audit, design-system, redesign, design, review, refine, specify]
keywords: [platform conventions, ios, human interface guidelines, material design, material 3, android, macos, windows, native, m3 expressive]
related: [disciplines/interaction-design, disciplines/accessibility, disciplines/design-tokens, disciplines/responsive-layout, motion/easing-and-springs]
---

# Platform conventions

Every platform teaches its users a vocabulary: where the back action is, how a sheet dismisses, what a long-press does, which corner closes a window. Following that vocabulary lets people transfer skill into your product for free. Breaking it costs learning time and trust, so deviations need a reason stronger than brand novelty. Express identity through typography, color, imagery, content and motion character — not by relocating the back button.

## Core principles

**iOS and iPadOS (Apple Human Interface Guidelines).**

- Navigation: tab bar at the bottom for 3–5 top-level destinations; navigation stacks with a back button at top leading; swipe from the left edge goes back and must not be overridden. Modal sheets for focused tasks, dismissible by swipe-down unless there is unsaved data.
- Typography: San Francisco system font with Dynamic Type text styles (Body is 17pt at default size); layouts must adapt to the largest accessibility sizes.
- Targets: at least 44×44pt.
- Controls: system controls (switches, segmented controls, pickers, menus, context menus via long-press) behave as users expect; SF Symbols align with text weights and sizes.
- Visual system: Apple's current design language (Liquid Glass, introduced with iOS 26) uses translucent, layered controls over content; system components adopt it automatically. Custom chrome should respect the same layering rather than imitating it with heavy blur on content.
- Safe areas, the home indicator and the Dynamic Island must not be covered by interactive content.

**Android (Material 3).**

- Navigation: navigation bar (3–5 destinations) on compact widths, navigation rail on medium, navigation drawer or rail on expanded; system back and predictive back gesture must work correctly.
- Targets: at least 48×48dp.
- Color: dynamic color (Material You) derives tonal palettes from the user's wallpaper; apps can adopt it or use a brand scheme. Roles such as `primary`, `onPrimary`, `surfaceContainer` map neatly to semantic tokens.
- Typography: type scale roles (display, headline, title, body, label) in sp units so user font scaling applies.
- Components: top app bars, FABs for the single primary action, bottom sheets, snackbars for brief feedback with optional action.

**Material 3 Expressive — when it fits.** M3 Expressive adds bolder shape morphing, emphasized type, more color contrast and spring-based motion. Its motion system splits springs into _spatial_ (position, size; may overshoot) and _effects_ (color, opacity; no overshoot). Reference values (damping ratio / stiffness): Expressive spatial fast 0.6/800, default 0.8/380, slow 0.8/200; Standard spatial 0.9/1400, 0.9/700, 0.9/300; effects 1.0 with 3800/1600/800. Expressive suits consumer, social, creative, media and playful utility apps where emotional engagement and moment-to-moment delight matter. Google's own research notes it is not right for every context: banking, healthcare, enterprise data tools and other trust- or precision-heavy products are better served by the Standard scheme or a restrained subset (e.g. expressive shape on a hero element only). Choose per product, not per trend.

**Desktop (macOS and Windows).**

- macOS: menu bar holds all commands with standard shortcuts (⌘C, ⌘, for Settings, ⌘W, ⌘Q); window controls top-left; toolbars and sidebars with source lists; sheets attached to windows; primary dialog button on the right.
- Windows (Fluent): title bar controls top-right; commands in the app's command bar or menus; Ctrl-based shortcuts; primary dialog button on the left of the pair ("Save" then "Cancel"); Mica/Acrylic materials for app backgrounds rather than content.
- Both: right-click context menus, keyboard-first operation, multi-selection with modifier keys, resizable windows with sensible minimum sizes, respect for system accent color, dark mode, high contrast and reduced motion. Cross-platform frameworks (Electron, Tauri) should adapt shortcuts (Cmd vs Ctrl) and button order per OS.

**Web.**

- Links navigate, buttons act. Links open in the same tab unless there is a strong reason; middle-click and Cmd/Ctrl+click must work (use real `<a href>`).
- Logo top-left links home; primary navigation at top or left; footer for utility and legal links; search with a magnifier icon and `/` or Cmd/Ctrl+K shortcuts in apps.
- Back button works with client-side routing (update history); scroll position is restored; URLs are shareable states.
- Native form controls and browser features (autofill, password managers, spellcheck, find-in-page, text selection, zoom) are not disabled.
- Underlined text is a link; blue underlined text is still the most recognisable link treatment.

## Reference measurements

| Measure                   | iOS / iPadOS                               | Android (Material 3)                                 | Web and desktop                                                         |
| ------------------------- | ------------------------------------------ | ---------------------------------------------------- | ----------------------------------------------------------------------- |
| Minimum touch target      | 44 × 44 pt                                 | 48 × 48 dp                                           | 24 × 24 CSS px minimum (WCAG 2.2 SC 2.5.8); 44 px recommended for touch |
| Default body text         | 17 pt (Dynamic Type "Body")                | 16 sp (Body Large) / 14 sp (Body Medium)             | 16–18 px; never below 14 px for reading text                            |
| Top navigation            | 44 pt navigation bar (large titles taller) | 64 dp top app bar                                    | 56–72 px header on desktop web                                          |
| Bottom navigation         | 49 pt tab bar (plus home-indicator inset)  | 80 dp navigation bar                                 | —                                                                       |
| Spacing grid              | 8 pt rhythm, 16–20 pt side margins         | 4 dp base, 16 dp margins on phones, 24 dp on tablets | 4 or 8 px base; 16–24 px phone margins, 32–80 px desktop                |
| Pointer targets (desktop) | —                                          | —                                                    | 24–32 px rows and controls; shortcuts for every frequent action         |

Values support layout decisions; always respect the user's text-size setting (Dynamic Type, Android font scale, browser zoom to 200%) rather than locking sizes.

## Application by context

- **Mobile apps:** follow the platform closely; a single cross-platform visual style is fine, but navigation, gestures, back behavior, sheets and system typography should be native per OS. React Native and Flutter both expose platform-adaptive components.
- **Desktop apps:** menu bars, shortcuts, window management and context menus are expected; an app that is only a web page in a frame feels foreign.
- **SaaS and dashboards (web):** web conventions plus app conventions — keyboard shortcuts, command palette, deep-linkable views.
- **Marketing, portfolio and storytelling:** more freedom in layout and motion, but keep web conventions for links, scrolling, back navigation and text selection. Scroll-jacking that breaks native scrolling breaks a platform convention.
- **Immersive 3D:** provide familiar escape routes (visible close/skip, Escape key, standard scroll on non-3D sections).
- **AI assistants:** chat conventions have converged: input at bottom, Enter to send and Shift+Enter for newline on desktop, stop button during streaming, history in a sidebar.

## Common mistakes

- Android apps with iOS-style back chevrons and no system back handling, or iOS apps with Material FABs and snackbars.
- Overriding the iOS edge-swipe back gesture with a horizontal carousel.
- Fixed font sizes that ignore Dynamic Type or Android font scaling.
- Applying M3 Expressive bounce and shape morphing to a finance or health product where it reduces perceived reliability.
- Desktop apps without keyboard shortcuts or with web-style hamburger menus.
- Same dialog button order on macOS and Windows.
- Websites that open every link in a new tab, disable right-click or text selection, or break the back button in a single-page app.
- Custom scrollbars and scroll physics that feel wrong on each platform.

## Verification

- Platform checklist per target: back behavior (iOS swipe, Android predictive back, browser back), tab/nav pattern by width class, target sizes (44pt / 48dp / 24 CSS px minimum on web), system font scaling to the maximum setting.
- Run the app with OS dark mode, increased contrast, reduced motion and large text; nothing breaks or ignores the setting.
- Keyboard shortcuts on desktop match OS norms (Cmd on macOS, Ctrl on Windows/Linux); dialog button order follows the OS.
- Web: all navigation uses real links (inspect for `<a href>`), Cmd/Ctrl+click opens new tabs, back/forward restore state and scroll, zoom and text selection are not disabled.
- If M3 Expressive or custom springs are used, document why the product context warrants them and confirm effects springs do not overshoot.
- Compare screens against official references: Apple HIG (https://developer.apple.com/design/human-interface-guidelines), Material 3 (https://m3.material.io), Windows design guidance (https://learn.microsoft.com/windows/apps/design/).
