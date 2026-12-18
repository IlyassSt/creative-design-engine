import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { detectProject } from '../../lib/detect.mjs';
import { auditProject } from '../../lib/audit.mjs';

const BIN = path.resolve('bin/creative.mjs');
// Network is disabled for every CLI call: core features must work offline.
const cli = (args, cwd) => spawnSync(process.execPath, ['--disable-proto=throw', BIN, ...args], { cwd, encoding: 'utf8', env: { ...process.env, HTTPS_PROXY: 'http://127.0.0.1:9', HTTP_PROXY: 'http://127.0.0.1:9' } });

test('cli: route/prompt/resources work offline with JSON output', () => {
  const r = JSON.parse(cli(['route', '--json', 'An AI voice assistant for cooking']).stdout);
  assert.equal(r.category.id, 'ai-assistant');
  const p = JSON.parse(cli(['prompt', 'mobile-app', '--json', 'Medical congress schedule app', '--set', 'app_name=Pulse']).stdout);
  assert.match(p.text, /<direction>/);
  const res = JSON.parse(cli(['resources', 'search', '--json', 'scroll']).stdout);
  assert.ok(res.some((x) => x.id === 'lenis'));
  assert.match(cli(['resources', 'show', 'gsap']).stdout, /not OSI/);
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
  const dash = make({ 'package.json': JSON.stringify({ dependencies: { next: '15', react: '19', recharts: '2', gsap: '3', motion: '12' } }), 'components.json': '{"style":"new-york"}', 'app.css': '@import "tailwindcss";\n:root{--a:1;--b:2}\nbody{font-family:"Inter",sans-serif}' });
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
