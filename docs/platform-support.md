# Platform support and limitations

What has been verified, where, and what is known not to work. "Verified" means a command was run and its output was checked; it does not mean "expected to work".

## Summary

| Area | Status | Evidence |
|---|---|---|
| Windows 11, Node 24 | Verified locally | `npm run verify` and `npm run verify -- --e2e`, plus `node scripts/smoke-install.mjs` |
| Linux, Windows and macOS, Node 22 and 24 | **Verified in CI** (runs 50494571219, 50496258323, 50497035075, 50497606569) | `.github/workflows/ci.yml` runs a 3 × 2 matrix, including clean install and the packaged tarball |
| Offline operation | Verified by test | `tests/integration/offline.test.mjs` blocks `fetch`, sockets, HTTP and DNS, then runs route, prompt, directions, combine, audit, validate, resources search and benchmark |
| Clean install from a clone | Verified locally (Windows) and configured in CI | `scripts/smoke-install.mjs`: clone → `npm pack` → global install into a temp prefix → init → second init is a no-op → uninstall restores the original bytes |
| Update over an older install | Verified by test | `tests/integration/install.test.mjs` installs from a modified engine copy, upgrades it, adds a second agent, then uninstalls |
| Visual regression baselines | Strategy in place, **no baselines committed yet** | `.github/workflows/visual-baselines.yml` (manual) generates Linux baselines for review |

## Requirements

- **Node.js 22 or later** for the CLI. The knowledge itself is Markdown and works without Node: an agent can read `SKILL.md` and the modules directly.
- **No runtime dependencies.** `npm ci` installs only development tools: Prettier, ESLint, Playwright and axe.
- **Optional:**
  - Playwright Chromium, for the e2e demo checks and `scripts/render-motion.mjs`.
  - FFmpeg on `PATH`, for MP4 and GIF output from `render-motion.mjs`. Frames and determinism checks work without it.

## Network

Only `creative resources sync` (and the maintainer scripts `research-live.mjs` and `research-deep.mjs`) touch the network. They:

- honour robots.txt and content signals
- rate-limit their requests
- cache responses in `.creative-cache/`
- write only to `research/staging/`, where a human approves the results

Every other command reads local files. The offline test enforces this.

## Agents

The installer has adapters for four agents. `creative init --agents claude,cursor` installs only those named. Adding an agent later leaves the existing ones untouched, and `creative uninstall` removes everything the manifest recorded.

| Adapter | Project files | Global install |
|---|---|---|
| `claude` | `.claude/skills/creative-design-engine/` | `~/.claude/skills/` |
| `agents` (AGENTS.md standard) | `.agents/skills/…` plus a managed block in `AGENTS.md` | `~/.agents/skills/` and `~/.gemini/config/skills/` |
| `cursor` | `.cursor/rules/creative-design-engine.mdc` (a rule, not a skill folder) | `~/.cursor/skills/` |
| `antigravity` | `.agents/rules/creative-design-engine.md` | `~/.gemini/config/skills/` |

Existing files are never overwritten silently:

- A team's `AGENTS.md` keeps its content, and the engine adds one marked block.
- A foreign folder with the same name is reported as a conflict. `--force` replaces it and keeps a backup that uninstall restores.
- An edited `CREATIVE.md` is kept on uninstall.

## Rendering and determinism

- **Playwright is pinned to an exact version** (`@playwright/test` 1.66.1, `@axe-core/playwright` 4.14.1) so the browser and rasteriser do not change between runs.
- **Motion frames contain no system text.** The procedural-motion demo draws its letterforms and labels as geometry. An e2e test hooks `fillText`, `strokeText` and `measureText`, requires zero calls, and requires `seek(t)` to return identical frames on repeat.
- **GPU back-ends can differ slightly.** The same Chromium version can still differ by a few antialiasing values between GPU back-ends. Render final masters on one machine.
- **Pixel baselines are per platform.** Font rasterisation differs across operating systems, so DOM screenshots differ even with the same fonts. Baselines are generated only on the pinned Linux runner. On other platforms the visual-regression test reports **skipped**, never passed.

## Known limitations

- **Pixel baselines are Linux-only.** Frame hashes match across operating systems under software raster; GPU raster and other browsers are not covered.
- **Installing straight from GitHub needs a public repository.** `npm install -g github:IlyassSt/creative-design-engine` will not work while the repository is private. Until then, clone it and run `npm install -g .`, or install a packed tarball.
- **Global installs on Windows** produce `creative.cmd` in the npm prefix. Shells other than PowerShell and cmd may need the prefix on `PATH`.
- **The audit reads source files only.** `creative audit` is static analysis; it cannot see runtime styles, canvas or WebGL output. Rendered decision checks run only in the e2e suite.
- **Routing is keyword- and similarity-based.** It runs without any model or API. Briefs far from the vocabulary get low confidence and clarifying questions rather than a confident guess. See `benchmarks/METHODOLOGY.md` for measured accuracy and its caveats.
