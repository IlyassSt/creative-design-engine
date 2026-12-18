# Creative design reference research

Date verified: 2026-12-18. Retrieval was done with WebFetch, which summarizes pages through a small model, and WebSearch. All fetched content was treated as untrusted data. No logins, paywalls or CAPTCHAs were bypassed. Prompt text is summarized in my own words; the few short quotes are under 15 words.

---

## 1. GetLayers (www.getlayers.ai)

| Field | Finding |
|---|---|
| URLs | https://www.getlayers.ai/, /robots.txt, /sitemap.xml, /docs, /pricing, /terms-of-use, /mcp, /tools, /sections, /layer/aurora-fjord |
| Retrieval | HTML (WebFetch), robots.txt, sitemap.xml (read the first 100k of 214k characters) |
| robots.txt | `User-agent: *` Allow `/`; Disallow `/api/` and `/auth/`; links the sitemap. All the pages I fetched are allowed. |
| What it is | A commercial library of "AI-ready" design prompts. You copy a prompt, paste it into an agent such as Claude, Cursor or Lovable, and the agent rebuilds the design. Categories: templates (full sites by vertical), sections (team, pricing, process, 404), 3D scenes (about 947), gradients, animated backgrounds (video), and 32 browser "tools" you tune before export. Tool examples: Depth Swarm, Kinetic Type, Particle Forms, Shader Backgrounds, Custom Cursors, Dither Reveal, Halftone Pulse, ASCII Type, Fluid, Grain, Refract, Stained Glass, Light Trails, Dot Globe, SVG to 3D and Orb Studio. Tool categories: 3D, image effects, gradients and shaders, text and ASCII, motion, interactive, utility. |
| Prompt delivery model (from /docs) | By default a prompt asks the AI to recreate the layer as one self-contained HTML file with no build step. To retarget, you name your stack (for example Next.js, WordPress, Astro or Vue) or ask the AI to port the HTML. For gradients and 3D scenes, the values you tuned in the browser go into the copied prompt. The docs say prompts are tested on Claude Opus 4.8, warn that weaker models "keep the layout but lose the motion and depth", and tell you to paste the prompt unedited. Templates ship as Next.js source on the Full Stack plan. |
| Frameworks and dependencies | WebGL ("Real-time WebGL scenes and shader fields"). The site itself runs on Next.js. The renderer for individual layers (Three.js, raw WebGL, GSAP) is not stated publicly. |
| Pricing and access | Free: a curated set of free layers with full prompts. Unlimited: $139 lifetime, 10 prompt copies per type per day. Unlimited Plus: $199, adds backgrounds, gradients, live tuning and Figma. Full Stack: $249 lifetime (listed at $499), adds source code, the MCP, Discord and 2,000 Studio credits. Studio credits are sold separately and expire after 3 months. |
| License and terms | Outputs carry a commercial license, with no attribution required and no limit on sites (§09). The license covers outputs, not the prompts (§16). Prohibited: copying, redistributing or selling the prompt templates themselves; scraping or redistributing the library; bulk or automated extraction (§10, §14). Automated monitoring can disable copying. **Implication: the framework must not mirror or vendor GetLayers prompts. At most it can link to GetLayers as an external resource the user can opt into.** |
| Developer integrations | MCP at `https://mcp.getlayers.ai/mcp`, using OAuth browser sign-in with no API key. It requires the Full Stack lifetime plan. Documented clients: Claude Code (plugin), claude.ai (custom connector), Cursor (`mcp.json`) and Codex (`codex mcp add`). Tools cover planning from a brief, a project-state schema, semantic and mood search, pulling layer source, Figma frame matching, 3D scene design, media generation (credits), and styling (layout skeletons, palettes, font pairings). There is also a Figma plugin. |
| Open-source companions (linked from the homepage FAQ) | `textura-agency/ai-design-vault` and `textura-agency/next16-claude-starter`, both under the Unlicense. See section 1b. |
| Performance notes | The site claims a median mobile PageSpeed score of 98 and SEO of 100 for its templates. It renders HTML on the server first and loads 3D, shader and motion code afterward, and warns that rebuilding templates as client-only loses this. |
| Accessibility notes | The docs say nothing about accessibility or reduced motion. That is a gap our framework should fill. |
| Suitable categories | Marketing and landing sites, portfolios, product launches, immersive hero sections, campaigns. It does not suit dense functional UI. |
| Confidence | High for the offering, pricing, terms and MCP. Low for the internal structure of prompts. |
| Not accessed | **The full prompt text.** Every layer I sampled was "Premium" ("Upgrade to get access to premium prompts"), and none on /sections was free. I did not locate a free layer whose prompt rendered in the fetched HTML; copying probably needs JS and sign-in. Prompt anatomy could not be verified. The tail of the sitemap (114k characters) was not read. |

### Prompt-structure patterns (inferred from public descriptions only; no prompt bodies seen)
- **Target:** one self-contained HTML deliverable that does not depend on a framework, with stack porting left as a follow-up instruction.
- **Parameter injection:** the prompt carries numeric values the user tuned in the browser (colors, speeds, densities). The prompt works as a spec plus parameters, not just prose.
- **Separation of craft and content:** the docs say the motion, depth and craft are what you take, while the subject and copy are yours to change. That implies prompts separate the technique from the content slots.
- **Scene descriptions** (the public layer blurbs show the style): subject, environment and atmosphere (for example a moonlit fjord, aurora curtains, haze, reflective water), then the interaction hook (the curtains lean toward the cursor). That is, mood, then materials and lighting, then one signature interaction.
- **Responsive:** templates have separate laptop, tablet and mobile layouts. I could not see how prompts express this.
- **Model sensitivity:** prompts are tuned to a specific frontier model, and the docs warn of motion and depth loss on weaker models. Our prompts should state an explicit fallback or degradation tier.

## 1a. GetLayers Studio (studio.getlayers.ai)
| Field | Finding |
|---|---|
| Retrieval | HTML (WebFetch) |
| What it is | A generator for web assets: Generate 3D, Image, Video, Upscale, Remove BG and Sequences (scroll image sequences). It shows public remix libraries of about 952 scenes and about 710 images and videos. |
| Access | You can browse without signing in. Saving and history need sign-in. Generation spends credits. The page shows an "Early Access" sale ($499 to $249). |
| API | No public REST API is documented. Access is through the MCP only (see above). |
| Terms | Per the main terms §12–13, you own outputs as far as the law allows. Outputs may resemble other users' outputs. Remixed scenes cannot be resold as a standalone pack. |
| Confidence | Medium. I did not check robots.txt for the studio subdomain separately. |

## 1b. textura-agency/ai-design-vault and next16-claude-starter (GitHub, Unlicense)
- **Retrieval:** GitHub HTML (README).
- **ai-design-vault:** a build system for animation-heavy sites that works across frameworks (Next, Astro, SvelteKit, Nuxt, Vite, Remix, HTML). Its structure is a useful pattern for us:
  - an `obsidian/` vault of conventions, decisions and playbooks, written without framework specifics
  - `.claude/stack.json`, a machine-readable profile of the project's paths, packages and commands
  - `.claude/rules/`, rules scoped to paths
  - `.claude/skills/` (13 skills), `.claude/agents/` (4 subagents) and `.claude/commands/` (`/adapt`, `/motion`, `/section`, `/ship`)
  - `verify.sh`
  - hooks for SessionStart, UserPromptSubmit and Stop
  - `AGENTS.md`, `CLAUDE.md` and `.cursorrules`
  - Hard rules: spring-based motion through one binding, three-tier tokens, routes that delegate to views, minimal client JS, semantic HTML, and verifying before reporting done.
  - The motion system is a shared component contract (`Inview`, `SpringTrigger`, `Hover`) implemented per stack.
  - The README says it is token-intensive by design.
- **next16-claude-starter:** Next.js 16 with `@react-spring/web`, `spring-text-engine`, Lenis and Tailwind v4. QA scripts: `qa:lh`, `qa:scroll`, `qa:axe`, `qa:motion` (reduced motion), and `qa:fps`/`qa:ios`/`qa:webkit` for canvas pages. Targets: Performance at least 90, Accessibility, Best Practices and SEO at 100, and no scroll frame over 50 ms.
- **Takeaway:** we can learn from both freely, since they are in the public domain. The ideas of a stack profile JSON plus a motion contract that is the same across frameworks are directly relevant to our "project intelligence" and adapters. Their reliance on hooks is specific to Claude Code.

---

## 2. Prompt Motion (prompt-motion.com)

| Field | Finding |
|---|---|
| URLs | https://prompt-motion.com/, /robots.txt, /sitemap.xml, /about, /blog/ai-motion-graphics-prompts, /blog/make-ai-motion-graphics-look-less-ai |
| Retrieval | HTML (WebFetch), robots.txt, sitemap |
| robots.txt | Content-Signal is `search=yes, ai-train=no, use=reference`. About 40 training crawlers are disallowed site-wide, including ClaudeBot, anthropic-ai and Claude-Web. Claude-User, the agent for user-initiated fetches, is not listed, so the wildcard Allow applies, with `/api/` disallowed. I made only a few user-directed reference fetches, used nothing for training, and did no bulk crawl. **The framework's research pipeline should honor these content signals and not ingest this site automatically.** |
| What it is | A free gallery (launched 5 October 2026, 248 videos) of AI-made motion-graphics videos, each paired with the prompt or Claude skill that made it. Most were made with Claude Opus. It is curated by an individual. Categories: Product UI, Phone, Charts, Diagrams, Kinetic type, Shapes, Particles, Characters, Photos, Music, Code. "Pro" is a waitlist for a motion-parts library inside Claude chat. Sponsored featured cards are sold. |
| License | The /about page says prompts and videos belong to their creators, and each entry links to the creator's original X post. It also says "Anyone can open a video, copy its prompt and use it". The Terms, Acceptable Use and Copyright pages exist but I did not read them. **Treat it as reference only: do not vendor prompts, and attribute creators if you link to them.** |
| Frameworks (from the blog) | The usual build method is one HTML file where each frame is computed from time, captured frame by frame in a headless browser, with blended frames for motion blur. Example: 1440×1440 at 60 fps. Remotion and HyperFrames are not named. |
| Suitable categories | Motion graphics and video: launch films, product UI demos, explainers, kinetic type, chart animation. Not interactive websites. |
| Confidence | High for the site model and blog guidance. I did not see the bodies of individual prompts. |
| Not accessed | The pages for individual prompts (`/<handle>-<hash>`, about 248) and the Terms pages. I deliberately limited fetching because of the ai-train=no signal. |

### Prompt-structure patterns (from the site's own blog analysis, paraphrased)
The well-received long prompts share five parts:
1. **Concept:** one governing idea for the whole piece. Without one, the model makes "a tour of effects".
2. **Banned list:** explicit exclusions such as glows, particle bursts, bouncy easing, crossfades, and anything that looks like a template.
3. **Timing to a beat:** tempo (for example 120 BPM) and bar count, with an event on each beat, instead of adjectives like "dynamic".
4. **Build method:** a single HTML file, frames computed deterministically from time, headless capture, motion blur, fixed resolution and fps, and audio analysis to align beats.
5. **Review step:** render one frame per beat before the full render, and fix anything off-grid, cramped or illegible.

The example prompt (474 words) also has:
- an **inputs** block, where the model asks for UI states, palette and music
- **direction**: easing as springs with minimal overshoot, plus camera behavior
- a **gotchas** list: blurry text, and loop seams that don't match
- a **start** instruction: ask for the inputs and show the plan before coding

A one-sentence prompt is shown as the counterexample.

### Craft guidance ("look less AI", paraphrased)
- **Decorative effects:** glows, flares, RGB split, camera shake, HUD corner clutter and stock elements read as AI. Motion must be tied to on-screen meaning.
- **Transitions:** no crossfades. Each scene should grow out of the previous one through a shared element.
- **Easing:** springs with small or no overshoot. When a graph and an object move together, drive both from one spring.
- **Timing:** no dead time unless there is text to read. Every major beat gets a visual change. Outgoing and incoming text get separate timing. For loops, the first and last frames must match.
- **Type:** big, bold type is a primary element. Animate per letter for word transformations. Every piece of text has a job.
- **Determinism:** no RNG and no carried state, so renders are reproducible.

---

## 3. MotionSites claude-skill (github.com/Motionsites-AI/claude-skill)

| Field | Finding |
|---|---|
| Retrieval | GitHub HTML (README and directory listings) plus raw SKILL.md |
| License | The skill's instructions and code are MIT. The example prompts and media are © MotionSites and may be used in sites built with the skill. **So we can learn from the code, but the media and design prompts must not be redistributed.** |
| Structure | `.claude-plugin/` (marketplace metadata), then `plugins/motionsites-web-builder/skills/motionsites-web-builder/` containing `SKILL.md`, `examples/`, `media/`, `references/` (`techniques/`, `assets.md`, `builders.md`, `craft.md`, `review.md`, `spec-template.md`) and `scripts/` (screenshot QA). Root files: README, LICENSE, demo.gif. About 3.7k stars. |
| Install | Claude.ai/desktop: upload a zip under Customize → Skills. Claude Code: `/plugin` marketplace install, or copy the folder to `~/.claude/skills/`. |
| Workflow (SKILL.md) | 1. Read the brief: product, audience, three mood words, output mode (existing stack, single HTML, or a prompt for Lovable, Bolt, v0, Cursor and others). Default scope is the hero section. 2. Pick one reference design (from the MCP, or the free index), announce it, and continue. 3. Make it the user's own: keep the structure and signature interaction, swap copy, palette and type. Media priority: user assets, generated, the media shelf, none. Never invent media URLs. 4. Build: semantic HTML, alt text, focus states, reduced motion; no placeholders or emoji icons. 5. One screenshot and fix pass on desktop and mobile against a rubric: fix blocking issues plus the two weakest items. 6. Deliver with a screenshot and change notes. |
| Techniques (55+ recipes; README names these) | Seamless video loops, liquid glass, word-by-word blur headlines, mouse-scrubbed video, depth carousels, scroll-driven stories, real 3D with Three.js. |
| Dependencies | Optional Python, Playwright and Chromium for screenshots. An optional paid MotionSites MCP. |
| Perf and a11y | Requires reduced motion, semantic markup, focus states and alt text, and no white flash on load. There is no dedicated performance section. |
| Suitable categories | Cinematic landing pages, heroes, portfolios. |
| Confidence | High for structure and workflow. I did not read craft.md, review.md or the technique files, so specific timing values are unverified. |
| Takeaways | Progressive disclosure through `references/`. Using a proven reference instead of a vague idea. A one-round visual QA loop with a "fix the two weakest" rule. A prompt-only mode that targets other builders. **Caveat:** its "start from a reference design" approach conflicts with "identity before aesthetics" if applied without thought. Our framework should borrow the techniques and the QA loop, not template cloning. |

---

## 4. Impeccable (impeccable.style; github.com/pbakaus/impeccable)

| Field | Finding |
|---|---|
| Retrieval | GitHub README (HTML) and the impeccable.style homepage |
| License | Apache-2.0, with a NOTICE.md. It started from Anthropic's frontend-design skill. The site links to "Pro" and "Pricing" pages I did not read, so a paid tier may exist alongside the OSS. |
| What it is | A design vocabulary and quality toolkit for coding agents: named steering commands, scored critique, and a deterministic "AI slop" detector (63 rules, with no LLM and no API key). |
| Commands (24) | Create/plan: `shape`, `init`, `document`, `extract`. Evaluate: `critique` (scored UX review), `audit` (P0–P3 technical report). Refine: `typeset`, `layout`, `colorize`, `animate`, `delight`, `bolder`, `quieter`, `overdrive`, `distill`, `clarify`, `adapt`, `harden`, `polish`, `optimize`, `onboard`. Live: `live` (browser overlay with variants), `generate`. `craft` is a deprecated alias. |
| Context files | `PRODUCT.md` (users and goals, written by `init`), `DESIGN.md` (visual system, written by `document`), and the `.impeccable/` working dir. Its philosophy is that design should fit the job: persuade, operate, read or experience. New work should look like part of the same product. |
| Structure | Per-agent folders (`.claude/`, `.cursor/`, `.agents/`, `.gemini/`, `.opencode/`), plus `skill/`, `plugin/`, `cli/`, `crates/` (Rust engine), `extension/`, `vscode/`, `browser-bundle/`, `scripts/`, `tests/`, `AGENTS.md`, `CLAUDE.md`. |
| Install | `npx impeccable install` and `update`; Claude Code plugin marketplace; VS Code extension for Copilot; git submodule plus `npx impeccable link`; manual copy. Detector: `npx impeccable detect <dir or URL>` with JSON, SARIF and GitLab output for CI. There is also a Chrome extension and an edit-time hook. |
| Supported agents | Claude Code, Codex CLI, GitHub Copilot, Gemini CLI, OpenCode, Google Antigravity, Cursor (by folder), Kiro, Trae, Devin, Replit Agent, Grok Build, Pi, Hermes Agent and others. |
| Anti-patterns flagged | Inter for all text, purple-to-blue gradients, nested cards, gray text on colored backgrounds, a rounded-square icon tile above every heading, the "tasteful default" (cream background, thin serif headline, italic accent, pill buttons), italic serif display type, side-tab borders, cramped padding, skipped heading levels. |
| Confidence | High. The star count reported by the fetch (about 128k) was not independently checked. |
| Relationship to our framework | A strong existing competitor and complement. Impeccable is already installed in this environment as the plugin `impeccable:impeccable`. Our framework should **not duplicate** its command vocabulary or detector. Two options: interoperate (read and write a compatible `PRODUCT.md`/`DESIGN.md`, recommend `npx impeccable detect` in CI), or set ourselves apart through art direction, identity, motion choreography and technique selection. The format of its deterministic detector (rules, SARIF) is a good model for our own checks. |

---

## 5. Material Design 3 Expressive

| Field | Finding |
|---|---|
| URLs | m3.material.io (blog and spec); design.google/library/expressive-material-design-google-research; developer.android.com reference for `MotionScheme` and `Typography`; androidx source `ExpressiveMotionTokens.kt` and `StandardMotionTokens.kt` (raw GitHub) |
| Retrieval | **m3.material.io could not be read.** It is a JS-rendered SPA and the fetch returned only a title. I used official alternatives: Google Design research article (HTML), Android API reference (HTML), androidx source (raw GitHub). |
| License | The Material Design guidelines are publicly documented. The androidx source is Apache-2.0. Token values can be cited and reimplemented. |
| Research basis | 46 studies, 18,000+ participants. Expressive variants were preferred across all ages (up to 87% among ages 18–24). Key elements were found up to 4× faster, and users 45+ matched younger users. Quote: "No amount of emotion can compensate for a lack of clarity." Cautions: it is not one-size-fits-all (banking is the example). Breaking familiar patterns hurts: removing text labels reduced usability. Some users prefer calm designs. |
| Tactics | Color to draw attention to key actions; bold **shape**; larger **size** for key actions; high-contrast **containment** to group content; **motion** as fundamental; **emphasized typography** for hierarchy and attention. |
| Motion (official API) | `MotionScheme.expressive()` is recommended for "prominent UI elements and hero interactions". `MotionScheme.standard()` is for "utilitarian UI elements and recurring interactions". Each scheme has 6 specs: {fast, default, slow} × {spatial, effects}. **Spatial** applies when shape or bounds change (position, size); **effects** applies to color and alpha, with no overshoot. |
| Spring tokens (androidx source, dampingRatio / stiffness) | **Expressive:** FastSpatial 0.6/800, DefaultSpatial 0.8/380, SlowSpatial 0.8/200, FastEffects 1.0/3800, DefaultEffects 1.0/1600, SlowEffects 1.0/800. **Standard:** FastSpatial 0.9/1400, DefaultSpatial 0.9/700, SlowSpatial 0.9/300, Effects are the same as Expressive (1.0 with 3800, 1600, 800). So Expressive means lower damping (visible overshoot) and lower stiffness (slower, bouncier) on spatial springs only. Effects are always critically damped. |
| Shape | 35 new shapes (`MaterialShapes`, for example `Cookie9Sided`) with built-in shape morphing (a `Morph` driven by animated progress). They are for decorative and emphasis elements. On Wear OS there is a shape-morphing framework for lists and select buttons. |
| Typography | The baseline scale has 15 styles (display, headline, title, body, label × L/M/S), each with a matching `*Emphasized` variant (Compose 1.5.0). Emphasized styles "add dynamism and personality" for content division and drawing attention. Wear OS uses Roboto Flex variable axes. The emphasized size and weight values were not retrieved. |
| Web relevance | Spring physics can be implemented on the web with `linear()` CSS easing generated from spring parameters, or with Motion (motion.dev) or react-spring springs (stiffness and damping map directly). It suits product and functional UI where expressive emphasis is reserved for hero and key actions. That matches our principle of not forcing cinematic effects into functional interfaces. |
| Perf and a11y | Larger targets and high-contrast containment measurably improved accessibility. Springs must still respect reduced motion (swap to effects-only or instant). |
| Confidence | High for the tokens and API (primary source code). Medium for the research figures, which come from a Google Design article. |
| Not accessed | The spec pages on m3.material.io (SPA rendering). The numeric emphasized type values. The full list of 35 shape names. |

---

## Cross-cutting implications for the creative-design-engine
1. **Licensing:** GetLayers prohibits scraping and redistributing prompts. Prompt Motion signals `ai-train=no` and says creators own the prompts. MotionSites media and prompts are copyrighted. So our resource catalog should store **metadata plus links plus our own summaries of techniques**, never vendored prompts. Impeccable (Apache-2.0), the textura repos (Unlicense), and androidx tokens (Apache-2.0) can be referenced or adapted with attribution.
2. **Prompt anatomy worth codifying** (synthesized across sources):
   - concept or governing idea
   - identity and mood (three words)
   - composition and layout
   - materials, lighting and atmosphere
   - motion choreography (beats or timing, spring parameters, what each motion means)
   - one signature interaction
   - responsive tiers
   - a banned list (contextual anti-patterns)
   - build method and stack target, plus a degradation tier
   - accessibility (reduced motion, focus, semantics)
   - performance budget (SSR first, lazy WebGL, frame budget)
   - inputs to request
   - plan before code
   - a review step with acceptance criteria (screenshot or frame checks, fix the weakest items)
3. **Motion:** take the M3 spatial-versus-effects split and its spring tokens as a principled default vocabulary: expressive for hero interactions, standard for utilitarian ones. Combine it with Prompt Motion's beat-based choreography for cinematic and video work.
4. **Architecture patterns:**
   - progressive disclosure through `references/` (MotionSites)
   - a stack profile JSON and a motion contract that is the same across frameworks (ai-design-vault)
   - `PRODUCT.md`/`DESIGN.md` context files and a deterministic detector with SARIF output (Impeccable)
   - per-agent folders and installer (Impeccable)
5. **Gaps we can fill:** none of the commercial libraries document accessibility or reduced motion well. None separate identity and art direction from template cloning.
