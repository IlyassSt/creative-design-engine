#!/usr/bin/env node
/* global window, document */
// Hash raw canvas pixels (getImageData, not PNG encodings) of procedural-motion frames.
// CI runs this on Linux, Windows and macOS and diffs the results: that, not repeated
// rendering on one machine, is the evidence for cross-platform reproducibility.
//
// Usage: node scripts/frame-hashes.mjs [out.json]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { chromium } from '@playwright/test';

const out = process.argv[2] ?? `frame-hashes-${process.platform}.json`;
const TIMES = [0, 0.6, 1.25, 2.2, 3.3];
const port = 4195;
const server = spawn(process.execPath, ['scripts/serve.mjs', String(port)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 700));
// Software rasterisation removes GPU-driver differences from the comparison.
const browser = await chromium.launch({ args: ['--disable-gpu', '--force-device-scale-factor=1'] });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:${port}/procedural-motion/?still=1`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 20000 });
  const frames = await page.evaluate(async (times) => {
    const stage = document.getElementById('stage');
    const ctx = stage.getContext('2d');
    const result = [];
    for (const t of times) {
      window.seek(t);
      const data = ctx.getImageData(0, 0, stage.width, stage.height).data;
      const digest = await crypto.subtle.digest('SHA-256', data);
      result.push({ t, width: stage.width, height: stage.height, sha256: [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('') });
    }
    return result;
  }, TIMES);
  const report = { platform: process.platform, os: `${os.type()} ${os.release()}`, chromium: browser.version(), frames };
  fs.writeFileSync(out, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  server.kill();
}
