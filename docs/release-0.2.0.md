# Release 0.2.0: release report

Date: 2026-12-19. Status: **release candidate, not release-ready.** Two items in "Blocking" are still unverified.

## Evidence

All results below are from Windows 11, Node 24 and Chromium 161.

| Check | Command | Result |
|---|---|---|
| Format, lint, validate, index, tests, benchmarks, e2e | `node scripts/verify.mjs --e2e` | All stages PASS |
| Unit and integration | `node --test` | 47 passed, 0 failed, 0 skipped |
| E2E | `npx playwright test` | 31 passed, 8 skipped, 0 failed, with retries set to 0 |
| Congress flake stress test | 4 workers, repeat-each 4, run three times | 276 runs, 0 failures (before the fix: 1 of 92 and 5 of 92) |
| Routing benchmarks | `creative benchmark` | Tuned 31 scenarios, 99%. Holdout 17 scenarios, 86% (reported, not gated) |
| Knowledge validation | `creative validate` | 108 modules, 37 resources, 0 errors, 0 warnings |
| Clean install | `node scripts/smoke-install.mjs` | PASS, re-run on the 0.2.0 commit: clone, pack, global install, init, a second init that changes nothing, uninstall that restores the original bytes |
| Frame determinism, same OS | `scripts/frame-hashes.mjs` run twice | Identical hashes at all five sample times |

### Skipped e2e tests

- 4 screenshot captures, optional by design: they run only with `CAPTURE_SHOTS=1`.
- 4 visual-regression checks. No baselines are committed yet, and the baselines depend on the platform.

The full classification is in [evaluation-report.md](evaluation-report.md#skipped-tests).

## Blocking items, unverified

1. **CI on Linux and macOS, Node 22 and 24.** The workflow is configured, but its results have not been seen. The repository is private and no authenticated GitHub CLI is available on the release machine.
2. **Cross-OS reproducibility.** The `frames` and `frames-compare` jobs have to run and pass. They may legitimately show that pixel hashes differ between operating systems. If so, the documentation must say that determinism holds per platform only.

To close both, open the latest run of this commit in the repository's Actions tab and record the outcome of each job here. Alternatively, run `gh auth login` on the release machine and `gh run view --log-failed` for any failing job.

## Known non-blocking issues

- **Visual regression baselines** are not committed. They come from the manual `visual-baselines.yml` workflow.
- **One reading of 0.178 CLS** on the operations dashboard. It did not come back in six traced reloads, so it is unconfirmed.
- **Static audit misses:**
  - It overrates the congress app: ceiling 4, against a human judgment of 2.
  - It underrates canvas work.
  - It misses glow filters and radial gradients.
- **Creative judgments and comparisons are single-author and not blind.**
- **The skill has not been exercised end to end inside each supported agent.**
- **The Impeccable hook** flagged gradient text and dark glow on the polished-generic comparison pages. They are intentional for that baseline and were left in, without persistent ignores.

## Release steps, once the blocking items pass

```bash
git tag -a v0.2.0 -m "0.2.0"
git push origin v0.2.0
```

Then update the status line at the top of this file and in the CHANGELOG.
