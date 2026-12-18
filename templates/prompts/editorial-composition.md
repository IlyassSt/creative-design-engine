---
id: templates/prompts/editorial-composition
type: prompt
title: Editorial composition
summary: "Prompt for magazine-grade layouts such as long reads, case studies, portfolios and annual reports, driven by grid, typographic hierarchy, image cropping and pacing rather than effects."
tasks: [design, redesign, explore]
categories: [portfolio, storytelling, corporate, marketing]
parameters: [subject, reading_context, voice]
related: [disciplines/grid-systems, disciplines/typography, disciplines/composition-hierarchy, disciplines/spacing-rhythm, methodologies/art-direction, techniques/image-treatment, techniques/variable-fonts]
---

# Editorial composition

## Usage

Use when the content is the product: a long-form article, case study, portfolio project page, annual report chapter, interview or scrollytelling piece whose quality depends on reading comfort and pacing. The template pushes the agent toward print-derived craft (grids, measure, scale contrast, captions, pull quotes) and away from card layouts.

Parameters:

- `{{subject}}` is what the piece is about, for example "a restoration studio's year rebuilding a 1960s tram".
- `{{reading_context}}` says how it is read: a phone on a commute, a desktop deep read, a projected presentation. It decides measure and image strategy.
- `{{voice}}` is the editorial tone (wry, archival, technical, intimate), which typography must carry.

Size behavior: **micro** fixes a single typographic or layout detail with the hard rules attached. **small** covers one spread or section. **standard** designs a whole article template. **major** designs a system of templates (opener, body, gallery, data spread, closer) and requires a pacing plan first.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Compose {{brief}} as an editorial piece about {{subject}} for a {{category_name}}, at intensity {{intensity}} ({{intensity_label}}). Its voice is {{voice}}; typography and pacing carry that voice before any effect does.
<!-- section: context | sizes: small, standard, major -->
Reading context: {{reading_context}}
Priorities:
{{priorities}}
Inventory the real content first: word count, number and aspect ratio of images, quotes, figures or tables. Layout follows this inventory, not a template you already like.
<!-- section: composition | sizes: standard, major -->
Define a grid before placing anything: for example 12 columns with 24 px gutters on desktop and 4 columns on mobile, plus a baseline unit of 4 or 8 px. Document which column spans hold body text, images and marginalia.
Body measure stays between 60 and 75 characters; images and pull quotes may break out of the measure to full-bleed or to the margin, which is where the composition gets its tension.
Pace the piece in beats: an opener with dominant scale contrast (display at least 4x body size), calm reading stretches, and a visual interruption every 600 to 900 words (image, quote, figure, section break). Alternate dense and spacious beats; never three identical beats in a row.
Crop images with intent: decide for each whether it is evidence (show it whole), atmosphere (crop tight, bleed) or detail (inset with caption). Captions sit on the grid, set smaller and in a contrasting weight.
<!-- section: visual_system | sizes: standard, major -->
Typography: a display face and a text face whose contrast expresses the voice, or one variable family using weight and optical size axes. Hang punctuation in pull quotes, use true small caps or tracked caps for labels, real quotes and dashes, and old-style figures in running text where the face supports them.
Color stays mostly in the content (photography, illustrations); the interface palette is paper, ink and one accent for links and section markers.
Techniques that may support the art direction: {{techniques}}
<!-- section: interaction | sizes: standard, major -->
Provide a reading progress cue that does not move content, anchor links for sections, and footnotes or sidenotes that open in place and are reachable by keyboard. Image galleries support arrow keys and Escape.
<!-- section: motion | sizes: standard, major -->
Motion profile: {{motion_profile}}
Motion is punctuation, not decoration: at most one reveal per beat, 300 to 600 ms, transform and opacity only. Text never animates while it is being read. Under prefers-reduced-motion every reveal is instant.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Use CSS grid with named lines for breakouts, `text-wrap: balance` for headings and `text-wrap: pretty` for body, and `font-size` in rem with a clamp-based fluid scale.
Images ship with width and height attributes, responsive srcset, and lazy loading below the opener.
At major size, write a pacing plan first: a list of beats with word counts, the element type of each interruption and the grid span it uses. Review that plan for rhythm before building templates.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Banned moves: cards with drop shadows wrapping paragraphs, body text centered or justified without hyphenation, text over images without a measured 4.5:1 contrast, more than two typefaces, decorative parallax on photographs, sticky elements that cover more than 10 percent of a mobile viewport.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria:
{{acceptance}}
Also verify: measure between 60 and 75 characters at 1280 px and 45 to 75 at 375 px; zoom to 200 percent without overlap; heading levels form a correct outline; a full-page screenshot shows a visible rhythm of dense and open beats rather than a uniform column.
