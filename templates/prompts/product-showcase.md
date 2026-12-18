---
id: templates/prompts/product-showcase
type: prompt
title: Product showcase
summary: "Prompt for a product reveal or detail page that sells through material, scale and craft: staged imagery or 3D, a choreographed reveal, honest specs and a purchase path that stays fast."
tasks: [design, redesign, motion]
categories: [ecommerce, marketing, portfolio, immersive-3d]
parameters: [product, material_story, hero_asset]
related: [techniques/image-treatment, techniques/three-d-scenes, motion/scroll-choreography, motion/camera-language, methodologies/art-direction, disciplines/composition-hierarchy, motion/reduced-motion]
---

# Product showcase

## Usage

Use for physical or digital product pages where the object itself is the argument: hardware launches, fashion and furniture detail pages, packaging reveals, app feature showcases. The template treats the product like a photographer would: lighting, scale, materials and sequence, then the specs and price that close the sale.

Parameters:

- `{{product}}` is the item and its positioning (for example "a 280 g open-back headphone in anodized aluminum and lambskin").
- `{{material_story}}` is the physical or functional truth to dramatize: the finish, the mechanism, the weight, the speed.
- `{{hero_asset}}` states what exists: product photography, renders, a GLB model, a video. Never design around assets that do not exist without saying they must be produced.

Size behavior: **micro** adjusts a single detail such as a gallery control or price block. **small** designs one section, such as the material close-up. **standard** designs the full page. **major** designs the full reveal sequence with storyboards first.

## Template

<!-- section: direction | sizes: micro, small, standard, major -->
Design {{brief}} to showcase {{product}} for a {{category_name}}, intensity {{intensity}} ({{intensity_label}}).
The page dramatizes one truth, {{material_story}}, and then gets out of the way of the purchase.
<!-- section: context | sizes: small, standard, major -->
Assets available: {{hero_asset}}
Priorities:
{{priorities}}
Define the buyer's questions in order (what is it, why it is better, what it is made of, will it fit my life, what does it cost) and map each to a section.
<!-- section: composition | sizes: standard, major -->
Sequence: hero with the product at a confident scale and the name, price or launch date; the material or mechanism close-up; the product in context; specs as a scannable table; configurator or variants; purchase. The buy action is reachable from every section.
Stage the product like a still life: one key light direction kept consistent across images, generous negative space, and scale cues (a hand, a desk) at least once.
<!-- section: visual_system | sizes: standard, major -->
The palette is pulled from the product's materials; the interface recedes into neutrals so the object owns the color. Typography is restrained and precise, with spec numbers in tabular figures.
Techniques to weigh against their cost: {{techniques}}
If 3D is used, it must show something photography cannot (rotation, exploded view, configuration), not merely spin.
<!-- section: interaction | sizes: standard, major -->
Galleries support swipe, arrow keys and visible controls, with the current position announced. Variant selectors are real radio groups; changing a variant updates image, price and availability together without a page jump.
Zoom works with pinch and with a button; 3D viewers have a reset control and do not trap scroll or keyboard focus.
<!-- section: motion | sizes: standard, major -->
Motion profile: {{motion_profile}}
Choreograph one reveal: the product enters or rotates in a single continuous move of 800 to 1,400 ms on an ease-out curve, or scrubs with scroll over at most 1.5 viewport heights. Camera moves follow one axis at a time.
Under prefers-reduced-motion show the best still frame of each sequence and keep every piece of content.
<!-- section: implementation | sizes: small, standard, major -->
Stack: {{stack}}
Resources: {{resources}}
Hero images ship as AVIF or WebP with explicit dimensions and fetchpriority high; 3D models are Draco or Meshopt compressed, under 2 MB, loaded after the hero image, with the poster image as fallback.
At major size, storyboard the reveal first: 4 to 8 keyframes with camera, lighting and copy for each, checked at 375 px and 1440 px, before writing code.
<!-- section: constraints | sizes: micro, small, standard, major -->
Project constraints: {{constraints}}
Banned moves: auto-spinning 3D models with no purpose, glare and lens-flare effects hiding the product, fake reviews or star ratings, price hidden below the fold, scroll sequences longer than 3 viewports, background video under text.
<!-- section: verification | sizes: small, standard, major -->
Acceptance criteria:
{{acceptance}}
Also verify: LCP under 2.5 s with the hero image as LCP; total page weight under 3 MB before interaction; add-to-cart reachable by keyboard; reduced-motion version shows every product angle the animated version shows.
