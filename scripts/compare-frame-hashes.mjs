#!/usr/bin/env node
// Compare frame-hash reports from several platforms. Exit 1 if any frame differs.
// Usage: node scripts/compare-frame-hashes.mjs a.json b.json c.json
import fs from 'node:fs';

const reports = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
if (reports.length < 2) throw new Error('need at least two reports');
let same = true;
const lines = ['| t | ' + reports.map((r) => `${r.platform} (${r.chromium})`).join(' | ') + ' | match |', '|---|' + reports.map(() => '---|').join('') + '---|'];
for (let i = 0; i < reports[0].frames.length; i++) {
  const hashes = reports.map((r) => r.frames[i].sha256);
  const match = hashes.every((h) => h === hashes[0]);
  same &&= match;
  lines.push(`| ${reports[0].frames[i].t} | ${hashes.map((h) => h.slice(0, 12)).join(' | ')} | ${match ? 'yes' : 'NO'} |`);
}
console.log(lines.join('\n'));
console.log(same ? '\nAll frames identical across platforms.' : '\nFrames differ across platforms.');
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Cross-platform frame hashes\n\n${lines.join('\n')}\n`);
process.exitCode = same ? 0 : 1;
