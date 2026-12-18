import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  // Never create baselines implicitly; npm run e2e:update passes --update-snapshots.
  updateSnapshots: 'none',
  reporter: process.env.CI ? 'dot' : 'list',
  // Visual baselines are platform-specific; they are compared only where they exist.
  snapshotPathTemplate: '{testDir}/__screenshots__/{platform}/{arg}{ext}',
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' } },
  use: { baseURL: 'http://localhost:4173', browserName: 'chromium' },
  webServer: { command: 'node scripts/serve.mjs 4173', url: 'http://localhost:4173/', reuseExistingServer: true },
});
