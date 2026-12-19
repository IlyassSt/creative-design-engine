# Deep resource research — 2026-12-19

Findings from the Phase 2 research run (`scripts/research-deep.mjs`) and targeted reads. Coverage, methods and access decisions are in [../coverage-report.md](../coverage-report.md). Everything here is our own wording. Statements attributed to a vendor are their claims, not our measurements.

## 1. How GetLayers turns a visual idea into an implementation

From its documentation and terms (not from its prompt library, which we did not extract):

- **The unit is a "layer"**: a template (full page or hero), a 3D scene, a section, a background or a gradient. A layer hands the AI "the hard parts up front: motion, depth and atmosphere". The user then changes copy, palette and subject.
- **A prompt is one self-contained HTML file.** It needs no build step, has no dependencies, and makes no assumptions about the user's stack. A single file can be read in full by an AI and translated into whatever the project ships. This makes it a *specification by example*: the implementation is the spec.
- **Source files are a separate artifact** (a Next.js project) for teams on that stack. The page renders real headings and copy first. 3D, shader and motion code loads after the page is usable.
- **Live preview tuning.** Layers expose parameters you adjust in the browser before copying. The 13 free tools are generators of this kind.
- **Quality is shown, not asserted:** each template has a Performance tab (scroll smoothness in their lab) and an SEO tab linking PageSpeed reports. Their docs claim a median mobile Performance of 98; we did not verify it.
- **Integration:** an MCP server (OAuth; top plan) with tools for planning from a brief, searching by mood, pulling layer source, matching Figma frames and generating media. There is also a Figma plugin.

**What we take from it (generalised, original):** see `templates/prompts/visual-layer.md`. A visual effect should be specified as one self-contained, parameterised artifact with:
- named controls
- a stated performance budget
- a static and reduced-motion state
- progressive loading of heavy code
- notes for translating it into the target stack

That makes it portable across stacks and reviewable before integration.

## 2. Impeccable: steer, review, finish

- **24 commands, in five groups:**
  - *steer*: bolder, quieter, distill, colorize, typeset, layout…
  - *review*: critique (scored UX review), audit (technical report)
  - *finish*: polish, harden, clarify, adapt, optimize…
  - *iterate live*: pick an element in the browser and cycle variants
  - *plan*: shape UX before code, write PRODUCT.md and DESIGN.md, extract patterns
- **The detector runs in three places:** as an agent hook that scans every edited UI file before the agent declares the work done, as a CLI over directories or rendered URLs, and in CI (GitHub annotations, SARIF, GitLab), where only findings new in a pull request fail it.
- **Tracked project files:** design.json, surfaces/*.md, critique and audit ignore files. This is the same idea as our `creative-direction.json`: intent and exceptions live in version control, not in machine-local state.

**Implication:**
- **Narrow targets.** Impeccable's README notes that a single section reviewed closely beats a whole page at a glance. Our critique workflow should name the target surface.
- **Steering verbs map onto intensity.** "bolder" is +1 within the envelope and "quieter" is −1. "distill" removes elements, "typeset" works on hierarchy and "colorize" on palette. They give users a vocabulary to steer with, without restarting the design.

## 3. MotionSites skill: one reference, made theirs

The skill's workflow:
1. Read the brief and decide rather than interrogate.
2. Pick one reference design.
3. Make it theirs.
4. Build.
5. Look once and fix what matters.
6. Deliver.

**Implication:** reference-led work converges faster when a single reference is chosen and transformed than when several are averaged. Averaging references produces the generic middle. Our recreate-reference and explore-directions workflows adopt this: each direction is anchored on *one* reference or idea.

## 4. What the component registries show

| Registry | Items | Dominant families (by name) | Main dependencies | Reduced-motion handling in sample |
|---|---|---|---|---|
| Magic UI | 258 | text effects (70), backgrounds (64) | motion | 3 of 6 |
| React Bits | 1,366 | text effects (224), backgrounds (210), cursor (150) | motion, gsap, ogl, three, matter-js | 5 of 6 |
| Animate UI | 789 | mostly animated icon variants | — | 0 of 6 |
| Motion Primitives | 33 | text, scroll, layout transitions | motion | 0 of 6 |
| Cult UI | 307 | buttons, text, cards | motion, Paper Shaders | 0 of 5 |
| affectUI | 128 | text, cards, controls | — | 5 of 6 |
| shadcn/ui | 65 | primitives | Base UI, cmdk, sonner, recharts | not sampled |

Observations:
- **Effect libraries overweight text effects, backgrounds and cursor effects.** These are the categories most often added without purpose, which is why the engine judges them in combination and by intensity.
- **Reduced-motion support is inconsistent** even in well-known collections. Adopting a component means checking its reduced-motion path, ARIA and keyboard behaviour yourself. The discover-resources workflow now says so explicitly.
- **Dependency weight varies a lot.** OGL and three.js effects pull in a WebGL runtime; GSAP adds a non-OSI license. One engine per role remains the rule.
- **Spring physics and in-view triggers are the most common motion techniques** in the sampled sources, then pointer tracking and rAF loops. Masks, clip-path and conic gradients appear less often but carry the more distinctive effects.

## 5. Material motion tokens (verified from source)

From Material Web token set v0_192 (Apache-2.0):
- **Durations** in four tiers: short 50–200 ms, medium 250–400 ms, long 450–600 ms, extra-long 700–1000 ms.
- **Easing:**
  - standard and emphasized: `cubic-bezier(0.2, 0, 0, 1)`
  - emphasized-decelerate: `cubic-bezier(0.05, 0.7, 0.1, 1)`
  - emphasized-accelerate: `cubic-bezier(0.3, 0, 0.8, 0.15)`
- **M3 Expressive springs** (androidx source, Phase 1): spatial springs damp at 0.6–0.8 in Expressive and 0.9 in Standard. Effects springs are always critically damped (1.0).

These values are now in `motion/easing-and-springs.md` as a reference scale.

## 6. Access decisions recorded

- **21st.dev:** the terms prohibit automated collection from the marketplace and republishing its metadata. Manual only from now on.
- **libraries.dev and Prompt Motion:** robots.txt disallows Anthropic's crawlers by name. Manual only. We stopped automated reading even though our custom user agent was technically permitted.
- **GetLayers:** the terms prohibit bulk extraction of the library, manual or automated. We read documentation and terms only.
