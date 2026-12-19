import { defineConfig } from '@playwright/test';

// PORT lets the suite run when 4173 is already taken by another server.
const port = Number(process.env.PORT ?? 4173);

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  // Continuously animating demos plus axe scans starve CPUs at high parallelism.
  workers: 2,
  timeout: 90_000,
  // Never create baselines implicitly; npm run e2e:update passes --update-snapshots.
  updateSnapshots: 'none',
  reporter: process.env.CI ? 'dot' : 'list',
  // Visual baselines are platform-specific; they are compared only where they exist.
  snapshotPathTemplate: '{testDir}/__screenshots__/{platform}/{arg}{ext}',
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' } },
  // Evidence on failure (traces, screenshots); no retries, so flakes stay visible.
  retries: 0,
  use: { baseURL: `http://localhost:${port}`, browserName: 'chromium', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: `node scripts/serve.mjs ${port}`, url: `http://localhost:${port}/`, reuseExistingServer: true },
});
