#!/usr/bin/env node
// Tile the demo screenshots (docs/screenshots/*.png) into review contact sheets.
// Usage: CAPTURE_SHOTS=1 npx playwright test --grep screenshots && node scripts/contact-sheet.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DEMOS = ['product-showcase', 'operations-dashboard', 'congress-app', 'procedural-motion'];
const dir = path.resolve('docs/screenshots');
const outDir = path.resolve('docs/media');
fs.mkdirSync(outDir, { recursive: true });

function sheet(kind, scale, layout, file) {
  const inputs = DEMOS.map((d) => path.join(dir, `${d}-${kind}.png`));
  const missing = inputs.filter((f) => !fs.existsSync(f));
  if (missing.length) throw new Error(`missing screenshots: ${missing.map((m) => path.basename(m)).join(', ')}`);
  const filters = inputs.map((_, i) => `[${i}:v]scale=${scale},pad=iw+24:ih+24:12:12:color=0xF2F0EA[v${i}]`).join(';');
  const stack = `${inputs.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${inputs.length}:layout=${layout}:fill=0xF2F0EA`;
  const run = spawnSync(
    'ffmpeg',
    ['-y', '-loglevel', 'error', ...inputs.flatMap((f) => ['-i', f]), '-filter_complex', `${filters};${stack}`, '-frames:v', '1', path.join(outDir, file)],
    { encoding: 'utf8' },
  );
  if (run.status !== 0) throw new Error(run.stderr || run.error?.message);
  console.log(`wrote docs/media/${file}`);
}

sheet('desktop', '960:600', '0_0|w0_0|0_h0|w0_h0', 'contact-sheet-desktop.png');
sheet('mobile', '390:844', '0_0|w0_0|w0+w1_0|w0+w1+w2_0', 'contact-sheet-mobile.png');
