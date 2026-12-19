#!/usr/bin/env node
// Clean-environment install check: clone the repository (committed state only),
// install it globally into a throwaway npm prefix, and drive a fresh project through
// init → second init (no-op) → uninstall using only the installed binary.
//
// Usage: node scripts/smoke-install.mjs [repo-url-or-path]   (default: this checkout)
// Needs git and npm on PATH. Writes only inside a temporary directory.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const source = process.argv[2] ?? process.cwd();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-smoke-'));
const win = process.platform === 'win32';
const steps = [];

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', shell: win, ...opts });
  const ok = r.status === 0;
  steps.push({ step: [path.basename(cmd), ...args].join(' ').slice(0, 90), ok });
  if (!ok) {
    console.error(r.stdout, r.stderr);
    report();
    process.exit(1);
  }
  return r.stdout;
}
function report() {
  for (const s of steps) console.log(`${s.ok ? 'PASS' : 'FAIL'}  ${s.step}`);
}

try {
  const clone = path.join(tmp, 'clone');
  const prefix = path.join(tmp, 'prefix');
  const app = path.join(tmp, 'app');
  sh('git', ['clone', '--quiet', '--depth', '1', source.startsWith('http') ? source : `file://${path.resolve(source)}`, clone]);
  // Install the packed tarball (a folder install would only symlink the clone).
  const tgz = sh('npm', ['pack', '--silent', '--pack-destination', tmp], { cwd: clone }).trim().split(/\r?\n/).pop();
  sh('npm', ['install', '--global', '--no-audit', '--no-fund', '--prefix', prefix, path.join(tmp, tgz)]);
  const bin = win ? path.join(prefix, 'creative.cmd') : path.join(prefix, 'bin', 'creative');
  const version = sh(bin, ['--version']).trim();
  if (version !== JSON.parse(fs.readFileSync(path.join(clone, 'package.json'), 'utf8')).version) throw new Error(`version mismatch: ${version}`);
  sh(bin, ['validate', '--quiet']);
  sh(bin, ['route', '"conference schedule app with ticket checkout"']);

  fs.mkdirSync(app);
  fs.writeFileSync(path.join(app, 'package.json'), '{"name":"smoke","dependencies":{"next":"15"}}');
  fs.writeFileSync(path.join(app, 'AGENTS.md'), '# Team rules\n\nUse pnpm.\n');
  const before = fs.readFileSync(path.join(app, 'AGENTS.md'), 'utf8');
  sh(bin, ['init', '--agents', 'claude,agents'], { cwd: app });
  const again = sh(bin, ['init', '--agents', 'claude,agents'], { cwd: app });
  steps.push({ step: 'second init is a no-op', ok: /0 change\(s\) applied/.test(again) });
  sh(bin, ['uninstall'], { cwd: app });
  const left = fs.readdirSync(app).sort().join(',');
  steps.push({ step: 'uninstall leaves only the original files', ok: left === 'AGENTS.md,package.json' });
  steps.push({ step: 'team AGENTS.md restored byte for byte', ok: fs.readFileSync(path.join(app, 'AGENTS.md'), 'utf8') === before });
  report();
  process.exitCode = steps.every((s) => s.ok) ? 0 : 1;
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
