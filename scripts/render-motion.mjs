#!/usr/bin/env node
// Deterministic frame rendering for time-driven pieces that implement the
// seek(t) contract (see motion/deterministic-rendering.md):
//   window.DURATION, window.FPS, window.seek(t) → draws frame t into <canvas id="stage">
//
// Usage: node scripts/render-motion.mjs [demo] [--subframes 4] [--out render-output]
// Produces frames, an H.264 MP4, a palette GIF, a beat contact sheet, and
// verifies determinism (seek(t) twice, and seek(0) vs seek(DURATION)).

import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { parseArgs } from '../lib/cli.mjs';

const args = parseArgs(process.argv.slice(2));
const demo = args._[0] ?? 'procedural-motion';
const subframes = Math.max(1, Number(args.subframes ?? 1));
const out = path.resolve(args.out ?? 'render-output', demo);
const port = 4199;
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);

const server = spawn(process.execPath, ['scripts/serve.mjs', String(port)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 600));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1200 } });
  await page.goto(`http://localhost:${port}/${demo}/?still=1`);
  await page.waitForFunction(() => window.ready === true && typeof window.seek === 'function', null, { timeout: 15000 });
  const { duration, fps } = await page.evaluate(() => ({ duration: window.DURATION, fps: window.FPS }));

  // Grab one frame, optionally averaging `subframes` samples across a 180° shutter (temporal supersampling).
  const grab = (t) =>
    page.evaluate(
      ({ t, subframes, fps }) => {
        const stage = document.getElementById('stage');
        if (subframes === 1) {
          window.seek(t);
          return stage.toDataURL('image/png');
        }
        const ctx = stage.getContext('2d');
        const acc = new Float32Array(stage.width * stage.height * 4);
        for (let i = 0; i < subframes; i++) {
          window.seek(t + (i / subframes) * (0.5 / fps));
          const data = ctx.getImageData(0, 0, stage.width, stage.height).data;
          for (let p = 0; p < data.length; p++) acc[p] += data[p];
        }
        const outCanvas = document.createElement('canvas');
        outCanvas.width = stage.width;
        outCanvas.height = stage.height;
        const octx = outCanvas.getContext('2d');
        const img = octx.createImageData(stage.width, stage.height);
        for (let p = 0; p < acc.length; p++) img.data[p] = Math.round(acc[p] / subframes);
        octx.putImageData(img, 0, 0);
        return outCanvas.toDataURL('image/png');
      },
      { t, subframes, fps },
    );
  const toBuffer = (dataUrl) => Buffer.from(dataUrl.split(',')[1], 'base64');

  // Determinism checks before rendering anything.
  const a = sha(toBuffer(await grab(duration * 0.3125)));
  const b = sha(toBuffer(await grab(duration * 0.3125)));
  const loopStart = sha(toBuffer(await grab(0)));
  const loopEnd = sha(toBuffer(await grab(duration)));
  const deterministic = a === b;
  const seamless = loopStart === loopEnd;
  console.log(`determinism: seek(t) twice → ${deterministic ? 'identical' : 'DIFFERENT'}; seek(0) vs seek(${duration}) → ${seamless ? 'identical' : 'DIFFERENT'}`);
  if (!deterministic || !seamless) process.exitCode = 1;

  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
  const total = Math.round(duration * fps);
  const started = Date.now();
  for (let i = 0; i < total; i++) {
    fs.writeFileSync(path.join(out, 'frames', `${String(i).padStart(5, '0')}.png`), toBuffer(await grab(i / fps)));
  }
  console.log(`rendered ${total} frames at ${fps}fps (${subframes} subframe${subframes > 1 ? 's' : ''}) in ${((Date.now() - started) / 1000).toFixed(1)}s → ${out}`);

  const ffmpeg = (argv) => {
    const run = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...argv], { encoding: 'utf8' });
    if (run.error || run.status !== 0) throw new Error(`ffmpeg failed: ${run.error?.message ?? run.stderr}`);
  };
  const frames = path.join(out, 'frames', '%05d.png');
  ffmpeg(['-framerate', String(fps), '-i', frames, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', path.join(out, `${demo}.mp4`)]);
  ffmpeg([
    '-framerate',
    String(fps),
    '-i',
    frames,
    '-vf',
    'scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=32[p];[b][p]paletteuse=dither=bayer',
    path.join(out, `${demo}.gif`),
  ]);
  // Contact sheet: one frame per beat (120 BPM → every 0.5 s).
  const beatEvery = Math.round(fps * 0.5);
  ffmpeg([
    '-framerate',
    String(fps),
    '-i',
    frames,
    '-vf',
    `select='not(mod(n\\,${beatEvery}))',scale=360:-1,tile=4x2:padding=8:color=white`,
    '-frames:v',
    '1',
    path.join(out, `${demo}-contact-sheet.png`),
  ]);
  console.log(`encoded ${demo}.mp4, ${demo}.gif and ${demo}-contact-sheet.png`);
} finally {
  await browser.close();
  server.kill();
}
