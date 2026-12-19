#!/usr/bin/env node
// Screenshot every comparison level (conventional, polished-generic, engine-guided) at
// the same viewports and tile each brief into one sheet for side-by-side review.
// Usage: node scripts/capture-comparisons.mjs   → docs/evaluation/*.png (needs ffmpeg for sheets)
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const BRIEFS = {
  watch: ['comparisons/watch-conventional', 'comparisons/watch-polished', 'product-showcase'],
  ops: ['comparisons/ops-conventional', 'comparisons/ops-polished', 'operations-dashboard'],
};
const VIEWPORTS = [
  ['desktop', 1440, 900],
  ['mobile', 390, 844],
];
const out = path.resolve('docs/evaluation');
fs.mkdirSync(out, { recursive: true });
const port = 4193;
const server = spawn(process.execPath, ['scripts/serve.mjs', String(port)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 700));
const browser = await chromium.launch();
try {
  for (const [brief, pages] of Object.entries(BRIEFS)) {
    for (const [kind, w, h] of VIEWPORTS) {
      const files = [];
      for (const [level, p] of pages.entries()) {
        const page = await browser.newPage({ viewport: { width: w, height: h } });
        await page.goto(`http://localhost:${port}/${p}/?still=1`);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(500);
        const file = path.join(out, `${brief}-${level + 1}-${kind}.png`);
        await page.screenshot({ path: file });
        files.push(file);
        await page.close();
      }
      const scale = kind === 'desktop' ? '960:600' : '390:844';
      const filters = files.map((_, i) => `[${i}:v]scale=${scale},pad=iw+24:ih+24:12:12:color=0xF2F0EA[v${i}]`).join(';');
      const layout = files
        .map((_, i) =>
          i === 0
            ? '0_0'
            : `${files
                .slice(0, i)
                .map((__, j) => `w${j}`)
                .join('+')}_0`,
        )
        .join('|');
      const sheet = path.join(out, `${brief}-levels-${kind}.png`);
      const run = spawnSync('ffmpeg', [
        '-y',
        '-loglevel',
        'error',
        ...files.flatMap((f) => ['-i', f]),
        '-filter_complex',
        `${filters};${files.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}`,
        '-frames:v',
        '1',
        sheet,
      ]);
      if (run.status !== 0) console.error(`ffmpeg failed for ${sheet}: ${run.stderr}`);
      else console.log(`wrote ${path.relative(process.cwd(), sheet)}`);
    }
  }
} finally {
  await browser.close();
  server.kill();
}
