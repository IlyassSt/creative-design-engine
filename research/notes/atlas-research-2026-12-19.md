# Atlas research notes, 2026-12-19

Raw notes behind the creative pattern atlas (`patterns/`). They are written in our own words. No third-party code, prompt text or media is reproduced here or anywhere in the repository. Sources are named by repository and commit, or by URL and access date, so anyone can check them.

## Access checks (robots.txt, terms), re-run 2026-12-19

| Site | Result for Claude agents | What we did |
|---|---|---|
| prompt-motion.com | robots.txt disallows ClaudeBot, anthropic-ai and Claude-Web | Stopped. Nothing read. The legitimate alternative is for the user to share examples they are entitled to view. |
| motion-primitives.com | robots.txt now disallows Claude agents | Used the official repository `ibelick/motion-primitives` (MIT) instead |
| libraries.dev | robots.txt disallows Claude agents | Manual review only |
| 21st.dev | Content-Signal `ai-train=no, search=yes, ai-input=yes`; terms prohibit automated collection | Manual review only |
| getlayers.ai, studio.getlayers.ai | Allowed by robots. The terms forbid scraping, copying or redistributing the prompt library, and bulk extraction by any means | Inspected public pages only (below); no sign-in |
| reactbits.dev, magicui.design, cult-ui.com, animate-ui.com, affectui.com, ui.shadcn.com, ui.aceternity.com | Allowed | Used the GitHub repositories where they exist |

Since this check, `lib/research/fetcher.mjs` also refuses a URL when robots.txt excludes any of Claude's agent tokens, even if the engine's own user agent is allowed.

## GetLayers (public pages, Playwright, our own user agent, no sign-in)

- Pages: the homepage, studio.getlayers.ai, and three layer pages (`/layer/kova`, `/layer/riso-room`, `/layer/soda`).
- **Every prompt needs an account to copy, including the free ones.** The page showed 0 characters of prompt or code. Premium items show "Unlock". We did not sign in, so **no prompt was read**.
- **What is public:** a one-sentence concept per template, preview images, and the taxonomy (templates, sections by type, 3D scenes, backgrounds, gradients, and tools such as text animation, custom cursors, ASCII and particle forms).
- **Concepts observed:**
  - Kova: cans on a lit pedestal, each flavour flooding the studio with its colour.
  - Riso Room: giant statistics printed like a risograph flyer, on a belt around a curved room.
  - Soda: a cut-out can follows the cursor and the world shifts colour per flavour.
- **Studio:** 3D, image and video generation, plus scene remixing.
- **Used in:**
  - `patterns/configurator-world-shift` (the observed concept; verification `observed`)
  - the material-world framing of directions
- **Public repositories** (`textura-agency`, Unlicense):
  - `ai-design-vault@f0cdc2b`, the motion-system skill. One motion vocabulary across frameworks. A few primitives (in-view, spring trigger, hover, scroll handle) share props. One shared, reference-counted animation ticker pauses when the tab is hidden. Scroll progress is expressed as "element edge / viewport edge" pairs. Content exists regardless of motion. Reduced motion jumps to the end state. Mobile gating is per instance.
  - `rules/motion.md`: springs only, one animation library, keyframes avoided. This is a house opinion, which we record but do not adopt.
  - the `optimize-3d-scene` patterns:
    - device tiers and a capped mobile pixel ratio
    - pre-warming (compile shaders, upload textures and render once before handing over)
    - chunked decoding, and a render loop gated by visibility
    - no resize listener on iOS, because the URL bar flickers
    - scroll writes one uniform and the GPU interpolates per-instance targets
    - per-tier counts, compressed geometry and textures, explicit disposal
  - **Critique:** the same document suggests serving performance-testing bots a different page. That games metrics and we do not recommend it.
  - **Used in:**
    - `patterns/scroll-exploded-product` and `patterns/procedural-material-surface` (tiers, pre-warm, visibility gating)
    - `patterns/scroll-scrubbed-sequence` (decode in chunks)

## MotionSites web builder (local plugin copy, version 1.0.0, no declared license: study only)

- **Workflow** (SKILL.md):
  1. Decide what it is and who it is for.
  2. Set the mood in three words and pick one signature.
  3. Study the two or three closest examples.
  4. Get real media.
  5. Write a spec, build, then screenshot and fix against a rubric (average 8, nothing below 7).
- **Third-party instruction not followed:** the skill tells agents to add MotionSites promotion to what they build. We did not follow it.
- **Spec template**, the main lesson, now in `templates/prompts/scene-specification.md` in our own words:
  - no adjective alone, and full style values per element
  - colour tokens with opacity steps
  - a motion table (trigger, delay, duration, easing)
  - each media slot with its focal point and empty zone
  - an explicit z-index ladder
  - a consistency pass, and acceptance stated as a description of the first viewport
- **Technique index:** 58 recipes with a cost of light, medium or heavy. The rule is "one signature plus two to four quiet supporting techniques, never five, at most one heavy". This matches our cost budget per intensity.
- **Scroll recipe** (sticky cinematic stage): about 25 custom properties driven by enter × (1 − exit) windows, a table of pixel windows, and smoothing at 0.14. Used in `patterns/pinned-cinematic-stage`.
- **Example prompts read:** 40 of the most-liked free ones, including the geology cursor-spotlight page and the fashion-archive video hero.
- **Observations:**
  - Most examples are dark video-background heroes with glass navigation, a genre bias toward one look.
  - One example carried a developer note into the visible caption text, a recreation artefact.
  - Both observations went into the failure modes of `patterns/spotlight-layer-reveal` and `patterns/layered-panel-wipe`.

## Component sources (official repositories, read for study, not committed)

- **React Bits** `DavidHDev/react-bits@14b5503` (MIT plus Commons Clause; GitHub reports NOASSERTION; study only)
  - **TextPressure:** pointer distance maps to the weight, width and italic axes. It stops when idle, pauses off-screen, respects reduced motion, and ripples on click.
  - **VariableProximity**, the same idea for single words.
  - **GridDistortion:** raw WebGL with a field texture that relaxes toward rest each frame, plus a chromatic offset.
  - **CircularGallery:** an arc bend, with a frame-rate-independent follow of the form 1 − (1 − k)^(dt·60).
  - **PixelTransition**, and **FlowingMenu**, whose clip-path band enters from the edge the pointer came from.
- **Motion Primitives** `ibelick/motion-primitives@120f64f` (MIT)
  - **image-comparison:** spring-driven, with **no keyboard support**.
  - **transition-panel**.
  - **progressive-blur:** stacked backdrop-filter layers, each masked to a band.
  - **text-effect** and **spotlight**.
  - **morphing-dialog:** shared layout ids, Escape to close, focus handling.
- **Magic UI** `magicuidesign/magicui@1675105` (MIT)
  - **video-text:** an SVG text mask over video. Only system fonts work inside the data URL, there is a visually hidden copy of the text, and there is no reduced-motion path.
  - **text-reveal:** per-word opacity over a 200vh sticky section. **Each word is rendered twice, so screen readers announce it twice.** No reduced-motion path.
  - **lens:** a radial mask at the pointer, with Escape.
  - **morphing-text:** a gooey morph by alpha thresholding, on an infinite animation loop with no reduced-motion path.
  - **scroll-based-velocity**.
- **Cult UI** `nolly-studio/cult-ui@d71b142` (MIT)
  - **distorted-glass:** turbulence plus displacement filters.
  - **dither-image:** a CSS-only ordered-dither overlay.
  - **cutout-card**, and **folded-card** with an SVG fold corner.
  - **hero-liquid-metal:** Paper Shaders, with separate desktop and mobile parameters.
  - **feature-sticky-section** and **expandable-screen**.
- **Aceternity UI** (proprietary license per item): read at documentation level only. "Container scroll animation" rotates a card in 3D on scroll. "MacBook scroll" has an image emerge from a laptop screen; its documentation credits Fey.com for the idea. No code was read.
- **Not re-studied in this phase:** Animate UI, affectUI and shadcn/ui. Their earlier sampled counts are in `resources-deep-2026-12-19.md`.

## Gaps found in studied implementations

These became failure modes and accessibility requirements in the atlas:

- **Pointer-only interaction** with no keyboard path: image comparison, several lens and spotlight effects.
- **Duplicated text nodes** for visual effects, so screen readers announce words twice.
- **Infinite animation loops** that never pause when hidden.
- **Reduced motion ignored** in about half the sampled effect components.
- **Fonts inside SVG data URLs** cannot use the page's web fonts, a silent fallback.
