#!/usr/bin/env node
// Single command for the complete local verification suite.
//   npm run verify            → everything that is deterministic
//   npm run verify -- --e2e   → also Playwright demo checks (needs browsers)
// Each step reports PASS, FAIL or SKIP; nothing is hidden.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const withE2E = process.argv.includes('--e2e');
const node = process.execPath;

const steps = [
  ['format', node, ['node_modules/prettier/bin/prettier.cjs', '--check', '**/*.{mjs,js,json,css,html,yml}', '--log-level', 'warn']],
  ['lint', node, ['node_modules/eslint/bin/eslint.js', '.']],
  ['validate', node, ['bin/creative.mjs', 'validate', '--quiet']],
  ['index up to date', node, ['scripts/check-index.mjs']],
  ['unit + integration tests', node, ['--test', '--test-reporter=dot', 'tests/unit/*.test.mjs', 'tests/integration/*.test.mjs']],
  ['benchmarks', node, ['bin/creative.mjs', 'benchmark']],
  ['e2e demos', node, ['node_modules/@playwright/test/cli.js', 'test', '--reporter=dot'], () => (withE2E ? null : 'pass --e2e to run')],
];

const results = [];
for (const [name, cmd, args, skip] of steps) {
  const reason = skip?.();
  if (reason) {
    results.push([name, 'SKIP', reason]);
    continue;
  }
  const started = Date.now();
  const run = spawnSync(cmd, args, { encoding: 'utf8' });
  const ok = run.status === 0;
  results.push([name, ok ? 'PASS' : 'FAIL', `${((Date.now() - started) / 1000).toFixed(1)}s`]);
  if (!ok) process.stdout.write(`\n--- ${name} output ---\n${(run.stdout + run.stderr).split('\n').slice(-30).join('\n')}\n`);
}

console.log('');
for (const [name, status, detail] of results) console.log(`${status.padEnd(5)} ${name.padEnd(26)} ${detail}`);
if (!fs.existsSync('node_modules')) console.log('\nnode_modules missing: run npm ci first.');
process.exitCode = results.some((r) => r[1] === 'FAIL') ? 1 : 0;
