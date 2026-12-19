import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { detectProject } from '../../lib/detect.mjs';
import { auditProject } from '../../lib/audit.mjs';

const BIN = path.resolve('bin/creative.mjs');
// route, prompt, detect, audit and resources search/show read only local files;
// only "resources sync" touches the network (covered with mocks in research.test.mjs).
const cli = (args, cwd) => spawnSync(process.execPath, [BIN, ...args], { cwd, encoding: 'utf8' });

test('cli: route/prompt/resources produce JSON from local knowledge', () => {
  const r = JSON.parse(cli(['route', '--json', 'An AI voice assistant for cooking']).stdout);
  assert.equal(r.category.id, 'ai-assistant');
  const p = JSON.parse(cli(['prompt', 'mobile-app', '--json', 'Medical congress schedule app', '--set', 'app_name=Pulse']).stdout);
  assert.match(p.text, /<direction>/);
  const res = JSON.parse(cli(['resources', 'search', '--json', 'scroll']).stdout);
  assert.ok(res.some((x) => x.id === 'lenis'));
  assert.match(cli(['resources', 'show', 'gsap']).stdout, /not OSI/);
  // combine exits 2 on an incoherent stack so agents and CI can gate on it.
  assert.equal(cli(['combine', 'fluted-glass', 'halftone', 'scanline-crt']).status, 2);
  assert.equal(cli(['combine', 'paper-textures,risograph-print']).status, 0);
  assert.ok(JSON.parse(cli(['directions', '--json', 'zine-style festival poster site']).stdout).directions.length >= 1);
});

test('cli: helpful errors and exit codes', () => {
  assert.equal(cli(['nope']).status, 1);
  assert.match(cli(['route']).stderr, /usage/);
  assert.match(cli(['resources', 'show', 'missing']).stderr, /unknown resource/);
  assert.equal(cli(['--version']).stdout.trim(), JSON.parse(fs.readFileSync('package.json', 'utf8')).version);
});

test('detect: recognises stacks across ecosystems', () => {
  const make = (files) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-detect-'));
    for (const [f, c] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
      fs.writeFileSync(path.join(dir, f), c);
    }
    return detectProject(dir);
  };
  const dash = make({
    'package.json': JSON.stringify({ dependencies: { next: '15', react: '19', recharts: '2', gsap: '3', motion: '12' } }),
    'components.json': '{"style":"new-york"}',
    'app.css': '@import "tailwindcss";\n:root{--a:1;--b:2}\nbody{font-family:"Inter",sans-serif}',
  });
  assert.deepEqual([dash.frameworks, dash.styling, dash.ui_kits[0], dash.category_hint, dash.fonts], [['next', 'react'], ['tailwind'], 'shadcn-ui', 'dashboard', ['Inter']]);
  assert.ok(dash.warnings.some((w) => /Multiple general animation engines/.test(w)));
  assert.deepEqual(make({ 'pubspec.yaml': 'name: app' }).frameworks, ['flutter']);
  assert.equal(make({ 'package.json': JSON.stringify({ dependencies: { electron: '33' } }) }).category_hint, 'desktop-app');
  assert.deepEqual(make({ 'index.html': '<html></html>' }).frameworks, ['vanilla']);
});

test('audit: flags contextual anti-patterns and stays quiet on clean code', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-audit-'));
  fs.writeFileSync(path.join(dir, 'bad.css'), '.a{transition:all .2s;outline:none;animation:spin 1s}\n@keyframes spin{}\n');
  fs.writeFileSync(path.join(dir, 'page.html'), '<meta name="viewport" content="width=device-width, user-scalable=no"><img src="a.png">');
  const bad = auditProject(dir).findings.map((f) => f.rule);
  for (const rule of ['outline-none', 'user-scalable', 'img-alt', 'reduced-motion-missing', 'transition-all']) assert.ok(bad.includes(rule), rule);
  const clean = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-audit-'));
  fs.writeFileSync(path.join(clean, 'ok.css'), '.a{transition:opacity .2s}\n.a:focus-visible{outline:2px solid}\n@media (prefers-reduced-motion: reduce){.a{transition:none}}\n');
  assert.deepEqual(auditProject(clean).findings, []);
});

test('audit: recognises a stack of generic-AI defaults as template work', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-slop-'));
  fs.writeFileSync(
    path.join(dir, 's.css'),
    'body{font-family:Inter,sans-serif;background:#f5efe4}\n.h{background:linear-gradient(#667eea,#764ba2);background-clip:text}\n.dot{animation:pulse 2s infinite}\n',
  );
  fs.writeFileSync(path.join(dir, 'i.html'), '<p class="eyebrow">New</p>\n<h1>Unlock your potential</h1><p>Supercharge your workflow. Lorem ipsum.</p>');
  const { summary } = auditProject(dir);
  assert.equal(summary.template_likelihood, 'high');
  for (const rule of ['ai-purple-gradient', 'gradient-text', 'generic-copy', 'default-typeface', 'cream-default-surface', 'hero-eyebrow', 'pulsing-indicator'])
    assert.ok(summary.template_signals.includes(rule), rule);
});

test('packaged layout validates whatever nested READMEs the npm version packs', async () => {
  const { validateRepository } = await import('../../lib/validate.mjs');
  const root = path.resolve(import.meta.dirname, '../..');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-pkg-'));
  try {
    // npm 10/11 on CI packed research/README.md, whose links point at unpacked research/notes/.
    for (const entry of [...pkg.files, 'research/README.md']) fs.cpSync(path.join(root, entry), path.join(tmp, entry), { recursive: true });
    const result = validateRepository(tmp);
    assert.deepEqual(result.errors, []);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
