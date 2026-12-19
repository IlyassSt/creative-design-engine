# Release 0.2.0: release report

Date: 2026-12-19. Status: **stable, v0.2.0.** Tagged `v0.2.0` after the CI evidence below was green. Not published to npm.

## CI evidence (GitHub Actions)

| Commit | Run | Result |
|---|---|---|
| `d8b040b` (baselines and fixes) | [50494571219](https://github.com/IlyassSt/creative-design-engine/actions/runs/50494571219) | All jobs succeeded |
| `54ccbd5` (pattern atlas) | [50496258323](https://github.com/IlyassSt/creative-design-engine/actions/runs/50496258323) | All jobs succeeded |
| `3e18791` (pattern-led directions, `creative learn`) | [50497035075](https://github.com/IlyassSt/creative-design-engine/actions/runs/50497035075) | All jobs succeeded |
| `85d6f88` (scene template, reports) | [50497606569](https://github.com/IlyassSt/creative-design-engine/actions/runs/50497606569) | All jobs succeeded |

| `b06d1c8` (direction and learn fixes) | [50498539750](https://github.com/IlyassSt/creative-design-engine/actions/runs/50498539750) | All jobs succeeded |

The tagged release commit's own run is linked from the GitHub release notes.

Each run includes:

- **Check, a 3 × 2 matrix** (ubuntu, windows and macos × Node 22 and 24). It runs format, lint, validate, index, unit and integration tests, and benchmarks. It then does a clean install (`scripts/smoke-install.mjs`: clone, pack, global install, init, a second init that must change nothing, uninstall that restores the original bytes) and runs the packaged tarball.
- **Demo checks** (Playwright, Linux): 39 passed, 4 skipped. The skips are the opt-in screenshot captures (`CAPTURE_SHOTS=1`). The visual-regression checks ran against the committed Linux baselines and passed.
- **Motion frames** on ubuntu, macos and windows, and **"Motion frames identical across operating systems"**. Run 50492399812 logged identical hashes on linux, win32 and darwin at all five sample times.
- The manual **visual baselines** workflow (run 50493812846) produced the committed Linux screenshots, which were reviewed by eye before committing.

## Failures found by CI and fixed in this release

Single-OS runs had all passed. Each failure below only appeared on another OS, which is why the cross-OS evidence mattered.

1. **Packaged validation failed under npm 10 and 11.** Those versions pack nested READMEs that npm 12 leaves out. The validator now ignores nested READMEs in package mode, and a test reproduces the CI layout.
2. **Horizontal overflow at 320 px under Linux fonts.**
   - DejaVu Sans is wider than Windows fonts. It was reproduced locally by forcing a wide font.
   - Comparison navigations now wrap.
   - A crew grid overflowed by 0.97 px; its column is now allowed to shrink.
   - Overflow failures now name the elements that overflow.
3. **A second `init` was not a no-op** in a project without AGENTS.md. Profile detection counted the engine's own block as foreign instructions. Fixed, with a regression test.
4. **Layout shift on the operations dashboard: 0.178 at 1440 px, and reproducible.** An earlier report called it unconfirmed; that was wrong. A new e2e test measures CLS for every demo at 375 and 1440 px and reproduced it every time. The empty shell painted before the script filled it. The script now loads with `defer blocking="render"`, and every demo measures under 0.1.

## What the cross-OS evidence does and does not show

- **Frame identity holds** for the motion study across Linux, Windows and macOS, under one Chromium build (161.0.8219.4) with `--disable-gpu`, which means software raster.
- **It is not proven** for GPU rasterisation, other Chromium versions, or other browsers.
- **Pixel baselines exist for Linux only.** On Windows and macOS the 4 visual-regression checks skip, with a message saying why. Locally on Windows the e2e result is 35 passed, 8 skipped.

## Local evidence (Windows 11, Node 24, Chromium 161)

| Check | Result |
|---|---|
| `node scripts/verify.mjs` | format, lint, validate, index, tests, benchmarks: all PASS |
| Unit and integration | 55 passed, 0 failed, 0 skipped |
| E2E | 35 passed, 8 skipped (4 opt-in captures, 4 Linux-only baselines), 0 failed, retries 0 |
| Routing benchmarks | Tuned 31 scenarios at 99%; holdout 17 at 86% (reported, not gated) |
| Knowledge validation | 128 modules (19 patterns), 37 resources, 0 errors |

## Manual live check (not part of CI)

`creative learn github:ibelick/motion-primitives/components/core/spotlight.tsx@120f64f` was run once against the live services on 2026-12-19:

- raw.githubusercontent.com has no robots.txt (404, meaning no restrictions).
- The license lookup through the GitHub API returned MIT.
- Re-learning a file the atlas already cites, at a different revision, reported `already-cited`.

CI covers `learn` only with fixtures and a mocked fetch.

## Skill context size

SKILL.md was 5,142 bytes before this phase and is 5,131 bytes after it. The atlas is reached through commands, not loaded into the skill.

## Known non-blocking issues

- **Static audit misses:**
  - It overrates the congress app: ceiling 4, against a human judgment of 2.
  - It underrates canvas work.
  - It misses glow filters and radial gradients.
- **Creative judgments, comparisons and the atlas were written by one author**, without blind review.
- **The skill has not been exercised end to end inside each supported agent.**

## Node 20 action-runtime warning

Resolved for the release. The workflows moved to `actions/checkout@v5`, `actions/setup-node@v5`, `actions/upload-artifact@v6` and `actions/download-artifact@v7`. Each one's `action.yml` declares `using: node24`, checked through the GitHub API. These are the smallest major versions that run on Node 24. The breaking change in download-artifact v5 affects only single-artifact downloads by ID; this repository downloads by pattern.
