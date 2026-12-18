---
id: templates/prompts/mobile-app
type: prompt
title: Mobile app screens
summary: "Prompt for native or cross-platform mobile screens and flows: platform conventions, thumb reach, 44-48 pt targets, spring-based motion matched to context, and offline, empty and error states."
tasks: [design, redesign, refine]
categories: [mobile-app, ai-assistant, event-platform, ecommerce]
parameters: [app_purpose, platform, primary_flow]
related: [disciplines/platform-conventions, disciplines/interaction-design, disciplines/accessibility, motion/interface-motion, motion/easing-and-springs, motion/reduced-motion, workflows/design-page-or-component]
---

# Mobile app screens

## Usage

Use for screens and flows of a phone or tablet app, native (SwiftUI, Jetpack Compose) or cross-platform (React Native, Flutter), and for mobile web apps that should feel installed. The template weights platform conventions, ergonomics and states over visual novelty, because users judge apps by how predictable they are under one thumb.

Parameters:

- `{{app_purpose}}` is what the app does for whom, in one sentence.
- `{{platform}}` is iOS, Android, both, or mobile web. It decides navigation patterns, type scale and motion system.
- `{{primary_flow}}` is the task path being designed, for example "book a session from the agenda in under 4 taps".

Size behavior: **micro** fixes one control or state. **small** designs one screen. **standard** designs a full flow with all its states. **major** designs the app shell, navigation model and several flows, with a flow map before any screen.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Design {{brief}} for {{platform}}: {{app_purpose}}. Category: {{category_name}}; intensity {{intensity}} ({{intensity_label}}).
Optimize for the flow "{{primary_flow}}": count the taps, remove any that do not carry a decision.
<!-- section: context | sizes: small, standard, major -->
Priorities:
{{priorities}}
Disciplines: {{disciplines}}
Follow the platform's conventions unless there is a stated reason not to: tab bar or navigation bar placement, back behavior (swipe-back on iOS, system back on Android), sheet and dialog patterns, system type scale and Dynamic Type or font scaling.
<!-- section: composition | sizes: standard, major -->
Design for a 360 x 780 pt baseline and check at 320 pt width and at the largest text size. Place frequent actions in the bottom 40 percent of the screen (thumb zone); destructive actions are never in the easiest reach.
One primary action per screen. Lists use consistent row heights and leading or trailing affordances; long forms are split by meaning, not by an arbitrary step count.
Design every state for each screen in the flow: loading (skeleton matching final layout), empty (explains and offers the first action), error (says what happened and how to recover), offline, partial data and success.
<!-- section: visual_system | sizes: standard, major -->
Use semantic tokens (surface, on-surface, primary, outline, error) with light and dark values; never hard-code hex values in components. Body text at least 16 pt (iOS 17 pt), all text scaling with the system setting up to 200 percent without truncating actions.
Icons come from one family at one stroke weight; pair every icon-only control with an accessibility label.
Techniques worth considering: {{techniques}}
<!-- section: interaction | sizes: standard, major -->
Touch targets at least 44 x 44 pt (iOS) or 48 x 48 dp (Android) with 8 dp between targets. Every gesture has a visible alternative (a swipe-to-delete row also exposes delete in a menu).
Give immediate feedback within 100 ms of a tap (pressed state, haptic where the platform expects it); operations over 1 s show progress; optimistic updates roll back visibly on failure.
Support screen readers fully: logical focus order, grouped elements announced as one, and custom actions for rows.
<!-- section: motion | sizes: standard, major -->
Motion profile: {{motion_profile}}
Use springs, not fixed-duration curves, for spatial movement. Spatial springs (position, size) may overshoot slightly; effect springs (color, opacity) must not. Expressive, bouncier settings suit playful or consumer contexts; for finance, health or other high-stakes contexts use the standard, well-damped set.
Transitions explain hierarchy: push for drilling in, sheet for temporary tasks, fade-through for tab switches. Under reduced motion replace movement with short cross-fades of 150 ms or less.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Resources: {{resources}}
Respect safe areas, the keyboard inset and the home indicator. Lists over 50 items virtualize; images are sized for the device pixel ratio.
At major size, before building screens: draw the navigation model and a flow map (screens, entry points, back paths, state branches), confirm it against the primary flow's tap count, then implement the shell before individual screens.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Banned moves: hamburger menus hiding primary destinations, custom back buttons that break system back, text smaller than 11 pt, gestures as the only way to act, modals stacked on modals, spinners on screens that could show skeletons, bouncy motion on financial confirmations.
Animations stay at 60 fps on a mid-range device; no layout work inside gesture handlers.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria:
{{acceptance}}
Also verify with the platform's accessibility inspector: every control labelled, targets at the minimum size, the flow completable with a screen reader and with the largest text size, and contrast at 4.5:1 for text in both light and dark themes. Record the tap count of the primary flow.
