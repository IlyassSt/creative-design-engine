---
id: templates/prompts/landing-page
type: prompt
title: Landing page
summary: "Prompt for a conversion-focused landing page: one proposition, one primary action, an art-directed hero with a single signature moment, and measurable LCP, contrast and reduced-motion criteria."
tasks: [design, redesign, explore]
categories: [marketing, saas, ecommerce, portfolio, event-platform, ai-assistant]
parameters: [product, audience, primary_action, signature_moment]
related: [workflows/design-page-or-component, methodologies/art-direction, disciplines/composition-hierarchy, disciplines/typography, motion/scroll-choreography, motion/reduced-motion, core/anti-patterns]
---

# Landing page

## Usage

Use for a single page whose job is to turn attention into one action: a product launch, waitlist, pricing-led SaaS homepage, event registration or campaign page. Do not use it for multi-page corporate sites (information architecture dominates there) or for app screens.

Parameters:

- `{{product}}` names what is being sold or announced, in the user's words.
- `{{audience}}` is who must be convinced, ideally with their level of expertise ("platform engineers evaluating vendors", not "everyone").
- `{{primary_action}}` is the one conversion the page is judged on (start trial, join waitlist, book demo).
- `{{signature_moment}}` is the single memorable idea the page spends its creative budget on: a hero interaction, a typographic gesture, a product reveal. One, not five.

Size behavior: **micro** renders only the direction and hard constraints, for tweaks such as a hero headline or CTA restyle. **small** adds context, implementation and verification for a single section. **standard** adds composition, visual system, interaction and motion for a full page. **major** adds the plan-before-code step and an exploration of two directions before committing.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Design {{brief}}: a landing page for {{product}}, aimed at {{audience}}. Category: {{category_name}}. Creative intensity {{intensity}} ({{intensity_label}}).
The page exists to make one action obvious: {{primary_action}}. Every section either moves the visitor toward it or answers the objection that stops them; anything else is cut.
<!-- section: context | sizes: small, standard, major -->
Priorities, in order:
{{priorities}}
Disciplines to apply: {{disciplines}}
Before designing, write one line each: the proposition in 12 words or fewer, the strongest piece of proof (a number, a named customer, a live demo), and the main objection a skeptical visitor from this audience would raise.
<!-- section: composition | sizes: standard, major -->
Build the page as a narrative of at most 6 sections: proposition, proof, how it works, depth (features or use cases), objection handling (pricing, FAQ, security), final call to action. Name each section's single job before laying it out.
The hero carries the proposition and the primary action within the first 375 x 700 px viewport. Headline, supporting line and CTA form one reading path; decoration never sits between them.
Vary section rhythm deliberately: alternate dense and open sections, change the grid at least once (for example 12-column to asymmetric 5/7), and give the proof section a different visual register from the feature section.
Use real or realistic copy. No placeholder metrics, no "Feature one / Feature two".
<!-- section: visual_system | sizes: standard, major -->
Derive the visual system from what {{product}} is, not from current trends. State the art direction in two sentences (what it should feel like, and why that feeling serves {{audience}}) before choosing colors or type.
Typography: one display face with character plus one text face, or a single variable family; a type scale of 5 to 7 steps; body at 16 to 18 px with 1.5 to 1.65 line height; headline line length under 14 words.
Color: one accent used only for actions and key emphasis; neutrals tinted toward the brand hue; every text pair at 4.5:1 or better (3:1 for 24 px and larger).
Techniques the router suggested (use only those that serve the art direction): {{techniques}}
<!-- section: interaction | sizes: standard, major -->
Every interactive element has hover, focus-visible, active and disabled states. Focus rings are at least 2 px with 3:1 contrast against both adjacent colors.
The primary CTA appears in the hero and again at the end; a sticky mobile CTA is allowed only if it never covers content or the cookie banner.
Forms: label every field visibly, validate on blur rather than on each keystroke, and keep the waitlist or signup form to 3 fields or fewer.
<!-- section: motion | sizes: standard, major -->
Motion profile for this category: {{motion_profile}}
Spend the motion budget on the signature moment: {{signature_moment}}. Everything else uses quiet entrance reveals of 200 to 400 ms with transform and opacity only, triggered once.
Scroll-linked effects use CSS scroll-driven animations where supported, with a static fallback. If a smooth-scroll library such as lenis is used, disable it manually under prefers-reduced-motion.
Under prefers-reduced-motion: no parallax, no scroll-jacking, no autoplaying loops; the signature moment shows its final, meaningful frame.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Resources available: {{resources}}
Ship semantic HTML landmarks (header, main, section with headings, footer) so the page reads correctly with CSS and JS disabled.
The LCP element is the headline or the hero image, server-rendered; any WebGL, shader or canvas layer loads after first paint and is purely additive.
At major size, before writing any code: produce two contrasting art directions in a few sentences each, pick one with a stated reason, then write a section-by-section plan (job, layout, content, motion) and only then implement.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Banned moves unless the brief explicitly asks for them: gradient blobs behind the hero with no meaning, three identical icon cards as the feature section, glassmorphism panels over busy backgrounds, fake logos or invented testimonials, centered text everywhere, scroll-jacking, a cursor follower on a conversion page.
Do not let visual effects compete with the proposition or the CTA for attention. Keyboard users must reach the primary action within 3 Tab presses from the top of the page.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria:
{{acceptance}}
Also verify: LCP under 2.5 s on a throttled mid-range mobile profile; CLS under 0.1; total JS for decoration under 150 kB gzipped; no horizontal scroll at 320 px; the page is understandable in a full-page screenshot with motion disabled.
Report which criteria you checked and how (tool, viewport, setting), and list anything you could not verify.
