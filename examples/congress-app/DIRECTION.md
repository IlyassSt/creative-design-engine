# Congress app — art direction

**Product:** the attendee app for the _Atlantic Cardiology Congress 2027_, Lisbon, Thu 17 – Sat 19 June. The congress, venue, faculty and sessions are all invented.
**Route:** `event-platform`, intensity 1 (restrained), functional motion profile, prompt pattern `templates/prompts/mobile-app`. Modules applied: platform-conventions, information-architecture, typography, accessibility, interface-motion, responsive-layout (see `route.json`).

## Governing idea

**Clinical precision, one warm accent.** The app should read like a well-run ward board: calm, dense, and unambiguous at arm's length. One human colour, a deep coral, appears only where something needs attention now: sessions that are live, the "now" line, and the primary action.

Three words: **legible, located, calm.**

## Typography

- System UI stacks only. Text uses `-apple-system, "Segoe UI Variable Text", "Segoe UI", Roboto, …` and display uses the `Display` optical cut where it exists. Nothing is downloaded, and every platform gets its own native face, as platform-conventions recommends.
- Everything is sized in `rem`, so the interface follows the reader's text-size setting (Dynamic Type and browser zoom). The body is 17px (`1.0625rem`), which matches iOS Body. Nothing is smaller than 12px, and that size is used only for tiny map annotations and secondary labels.
- Hierarchy:
  - large title: 34px, weight 750, −0.022em
  - session detail title: 28px on phone, 36px on desktop
  - session titles in the list: 18px, weight 650
  - time-slot numerals: 20px, tabular
  - meta: 15px
- All times use `font-variant-numeric: tabular-nums`, so columns of times line up.

## Colour roles

All ratios were computed with the WCAG formula. Backgrounds are the `#f4f6f7` paper or the `#ffffff` surface.

| Role                                                    | Hex                    | Contrast                                              |
| ------------------------------------------------------- | ---------------------- | ----------------------------------------------------- |
| Ink: primary text                                       | `#14202b`              | 15.2:1 on paper                                       |
| Secondary text                                          | `#2c3a46`              | ≈11:1                                                 |
| Muted text ("Ended", hints)                             | `#5b6770`              | 5.35:1 on paper, 5.80:1 on white, 5.12:1 on `#eef1f3` |
| Coral: Live, now line, primary button                   | `#b83a2b`              | white on coral 5.71:1; coral on paper 5.27:1          |
| Coral 800: text on coral tint                           | `#9a2f22`              | > 6:1 on `#fbe9e5`                                    |
| Teal: "Up next", back link, wayfinding ("You are here") | `#1f5e7a`              | 6.59:1 on paper, 6.05:1 on `#e3eef3`                  |
| Focus ring                                              | `#0b4f8a`, 3px outline | > 3:1 against every surface                           |

Track colours (`#8a5a00`, `#5a3f8f`, `#2f6b4f`, and others) never stand alone. Each one is paired with a **shape glyph** (circle, square, triangle, diamond, hexagon, bar) and the track name.

## Status never by colour alone

- **Live now:** a filled coral pill with a static white dot and the text "Live now". It also shows minutes left and a progress bar.
- **Up next:** a teal tint pill with an arrow icon and the text "Up next".
- **Ended:** a grey pill with a check icon and the text "Ended". The row is unfilled and the title is lighter. Ended rows are never dimmed with opacity, so they stay at AA contrast.
- **Later today:** a text label.

The coral **now line** ("11:20 · NOW") sits in the list between the past and the future.

## Information architecture and platform patterns

- Four top-level destinations sit in a bottom tab bar (Schedule, Map, Speakers, Alerts), each with an icon and a label. The tabs are real links (`#schedule`, and so on), carry `aria-current="page"`, and support browser back.
- At ≥900px the tab bar becomes a **navigation rail**, and Schedule becomes a list + detail pane. That follows the Material and iPadOS width-class guidance in platform-conventions.
- Schedule order:
  1. large title, with an explicit note: "All times in venue time, WEST (UTC+1)"
  2. segmented day control (`aria-pressed`)
  3. track filter chips: real buttons that scroll horizontally on phones and wrap on desktop
  4. **Live now** card
  5. sessions grouped by start time on a sticky time column
- Time zone: the congress runs in June, so Lisbon is on **WEST (UTC+1)**, Western European Summer Time. WET (UTC+0) applies only from late October to late March. Every displayed time is labelled WEST, either visibly or in screen-reader text. The venue clock is fixed at Thu 11:20 WEST so the demo is deterministic.
- Session detail shows time, room and format as three facts with dt/dd semantics. It has one primary action (Add to my agenda, a coral `aria-pressed` toggle), "Show on map", faculty rows that open the bio sheet, and a mini floor plan with walking distance.
- **Map:** an inline SVG floor plan with `role="img"`, a `<title>` and a descriptive `<desc>`. It is paired with a room list that serves as the text alternative and the control. Each room shows what is on now or next.
- **Speakers:** an alphabetical list by surname. Each opens a native `<dialog>` bio sheet. `showModal()` makes the page behind it inert. Tab wraps inside the dialog, Esc and a backdrop click close it, and focus returns to the trigger.
- **Alerts:** live and room-change alerts with a kind label, a "New" tag and an "Open session" action. Opening the tab clears the badge.
- All targets are at least 48px. Rows are at least 72px, buttons 52px, and chips and segments 48px.

## Motion character

Functional only, 150–220ms, using transform and opacity:

- the detail view pushes in from the right on phones
- the bio sheet rises
- tabs fade-through with a 6px lift
- pressed states scale

There is **no pulse and no ambient motion**. An earlier pulsing live dot was removed as decorative and distracting for this audience. Under `prefers-reduced-motion`, movement becomes a ≤120ms cross-fade. `?still=1` turns off all animations and transitions and shows Schedule, day 1, with "Late-breaking trials I" selected.

## Signature moment

The **now line** and the **live progress bars**. The schedule shows where the clock is in the day and how much of each live session remains, so a clinician walking between rooms can decide in one glance.

## Banned moves

- gradients
- glass cards
- emoji icons
- a uniform large radius (radii are tiered at 10, 16 and 22px by component size)
- decorative or infinite motion
- status by colour alone
- opacity-dimmed text
- hamburger menus
- web fonts
- text under 12px

## Trade-offs

- On a phone, `?still=1` shows the list with the selected session highlighted, not the pushed detail view. A screenshot of the list says more about the app.
- The mini floor plan in the detail pane is decorative (`aria-hidden`). The facts block above it carries the same room and location as text.
- Bookmarking is in-memory only. There is no persistence, because the demo has no storage.

## Acceptance criteria and verification

| Criterion                                      | How verified                                                                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Time, room and status readable at arm's length | 18–36px type, bold room names, tabular times; screenshots inspected at 390px and 1440px                                   |
| Time zones explicit                            | WEST (UTC+1) in the header clock, the tz note, slot labels, alerts and the detail facts                                   |
| Usable offline                                 | No external requests (Playwright test); all imagery is inline SVG                                                         |
| Logistics views calm and dense                 | Intensity 1: one accent colour, no decoration; `creative audit`: 0 errors, 0 warnings, 0 notes (template likelihood: low) |
| Keyboard and focus                             | Visible 3px outline (Playwright focus test); dialog focus wrap, Esc and focus return checked with a scripted run          |
| WCAG AA                                        | axe: no serious or critical violations; contrast ratios in the table above                                                |
| No overflow at 320, 375 and 1440               | Playwright overflow test, plus a manual check of the Map view at 320px                                                    |
| Reduced motion                                 | No infinite animations (Playwright test)                                                                                  |
| No console errors                              | Playwright test, plus a scripted pass through all four tabs, the dialog and the detail view                               |
