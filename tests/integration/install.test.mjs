import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { planInstall, applyInstall, uninstall, uninstallGlobal, BUNDLE } from '../../lib/install.mjs';

/** Snapshot every file (path → content) under a directory. */
function snapshot(dir) {
  const out = {};
  const walk = (rel) => {
    for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const r = path.join(rel, e.name);
      if (e.isDirectory()) walk(r);
      else out[r.split(path.sep).join('/')] = fs.readFileSync(path.join(dir, r), 'utf8');
    }
  };
  walk('');
  return out;
}

function project() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-proj-'));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'congress-app', dependencies: { expo: '52', 'react-native': '0.79' } }));
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# Team rules\n\nUse pnpm.\n\n');
  fs.mkdirSync(path.join(dir, '.cursor/rules'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.cursor/rules/team.mdc'), '---\nalwaysApply: true\n---\nteam\n');
  return dir;
}

const agents = ['claude', 'agents', 'cursor', 'antigravity'];

test('init: dry run writes nothing; install is idempotent; uninstall restores exact bytes', () => {
  const dir = project();
  const before = snapshot(dir);
  const dry = planInstall({ target: dir, agents });
  assert.ok(dry.actions.every((a) => ['create', 'update'].includes(a.status)));
  assert.deepEqual(snapshot(dir), before, 'planning alone must not write');

  applyInstall(planInstall({ target: dir, agents }));
  assert.ok(fs.existsSync(path.join(dir, '.claude/skills/creative-design-engine/SKILL.md')));
  assert.ok(fs.existsSync(path.join(dir, '.agents/skills/creative-design-engine/bin/creative.mjs')));
  assert.match(fs.readFileSync(path.join(dir, '.agents/rules/creative-design-engine.md'), 'utf8'), /^---\ntrigger: model_decision/);
  assert.match(fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8'), /^# Team rules\n\nUse pnpm\.\n\n<!-- creative-design-engine:start -->/);
  assert.match(fs.readFileSync(path.join(dir, 'CREATIVE.md'), 'utf8'), /Mobile application/);
  assert.equal(fs.readFileSync(path.join(dir, '.cursor/rules/team.mdc'), 'utf8'), before['.cursor/rules/team.mdc']);

  // The installed copy is self-sufficient: its own CLI routes, validates and diagnoses.
  const installed = path.join(dir, '.claude/skills/creative-design-engine/bin/creative.mjs');
  for (const args of [['route', 'conference schedule app'], ['validate', '--quiet'], ['doctor']]) {
    const run = spawnSync(process.execPath, [installed, ...args], { cwd: dir, encoding: 'utf8' });
    assert.equal(run.status, 0, `${args[0]}: ${run.stdout}${run.stderr}`);
  }

  const second = planInstall({ target: dir, agents });
  assert.deepEqual(
    second.actions.filter((a) => a.status !== 'unchanged').map((a) => a.path),
    [],
    'second run must be a no-op',
  );

  uninstall({ target: dir });
  assert.deepEqual(snapshot(dir), before);
});

test('conflicts: foreign skill folders and edited files are never overwritten without --force', () => {
  const dir = project();
  const foreign = path.join(dir, '.claude/skills/creative-design-engine');
  fs.mkdirSync(foreign, { recursive: true });
  fs.writeFileSync(path.join(foreign, 'SKILL.md'), 'someone else');
  const results = applyInstall(planInstall({ target: dir, agents: ['claude'] }));
  assert.equal(results.find((r) => r.kind === 'skill').status, 'conflict');
  assert.equal(fs.readFileSync(path.join(foreign, 'SKILL.md'), 'utf8'), 'someone else');

  applyInstall(planInstall({ target: dir, agents: ['claude'] }), { force: true });
  assert.notEqual(fs.readFileSync(path.join(foreign, 'SKILL.md'), 'utf8'), 'someone else');
  fs.appendFileSync(path.join(dir, 'CREATIVE.md'), '\nOur decision.\n');
  assert.equal(planInstall({ target: dir, agents: ['claude'] }).actions.find((a) => a.path === 'CREATIVE.md').status, 'kept');

  const res = uninstall({ target: dir });
  assert.equal(res.results.find((r) => r.path === 'CREATIVE.md').action, 'kept-modified');
  assert.equal(fs.readFileSync(path.join(foreign, 'SKILL.md'), 'utf8'), 'someone else', 'forced replacement is rolled back from backup');
});

test('global install targets home skill folders', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-home-'));
  process.env.CREATIVE_HOME = home;
  try {
    const plan = planInstall({ global: true, agents: ['claude', 'agents'] });
    assert.deepEqual(plan.actions.map((a) => path.relative(home, a.abs).split(path.sep).join('/')).sort(), [
      '.agents/skills/creative-design-engine',
      '.claude/skills/creative-design-engine',
      '.gemini/config/skills/creative-design-engine',
    ]);
    applyInstall(plan);
    assert.ok(planInstall({ global: true, agents: ['claude', 'agents'] }).actions.every((a) => a.status === 'unchanged'));
    fs.mkdirSync(path.join(home, '.cursor/skills/creative-design-engine'), { recursive: true });
    const removed = uninstallGlobal();
    assert.equal(removed.filter((r) => r.action === 'delete').length, 3);
    assert.ok(fs.existsSync(path.join(home, '.cursor/skills/creative-design-engine')), 'folders without the install marker are kept');
  } finally {
    delete process.env.CREATIVE_HOME;
  }
});

test('update: an older engine install is upgraded in place; team config and other agents are untouched', () => {
  // Simulate the previous release: a copy of the bundle with a different SKILL.md.
  const old = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-old-'));
  for (const item of BUNDLE) fs.cpSync(path.resolve(item), path.join(old, item), { recursive: true });
  fs.appendFileSync(path.join(old, 'SKILL.md'), '\nOlder release.\n');

  const dir = project();
  const before = snapshot(dir);
  applyInstall(planInstall({ target: dir, agents: ['claude'], engineRoot: old }));
  const skill = path.join(dir, '.claude/skills/creative-design-engine/SKILL.md');
  assert.match(fs.readFileSync(skill, 'utf8'), /Older release/);
  assert.ok(!fs.existsSync(path.join(dir, '.agents/skills')), 'only the requested agent is installed');
  assert.ok(!fs.existsSync(path.join(dir, '.cursor/rules/creative-design-engine.mdc')));

  const upgrade = planInstall({ target: dir, agents: ['claude', 'cursor'] });
  assert.equal(upgrade.actions.find((a) => a.kind === 'skill' && a.path.startsWith('.claude')).status, 'update');
  applyInstall(upgrade);
  assert.doesNotMatch(fs.readFileSync(skill, 'utf8'), /Older release/);
  assert.ok(fs.existsSync(path.join(dir, '.cursor/rules/creative-design-engine.mdc')), 'an agent added later is installed alongside');
  assert.equal(fs.readFileSync(path.join(dir, '.cursor/rules/team.mdc'), 'utf8'), before['.cursor/rules/team.mdc']);
  assert.match(fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8'), /^# Team rules\n\nUse pnpm\./);

  uninstall({ target: dir });
  assert.deepEqual(snapshot(dir), before, 'uninstall after an upgrade still restores the exact original bytes');
});

test("init: idempotent in a project with no AGENTS.md (the file init creates is not the team's)", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-bare-'));
  try {
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'bare', dependencies: { next: '15' } }));
    applyInstall(planInstall({ target: dir, agents: ['claude', 'agents'] }));
    const second = planInstall({ target: dir, agents: ['claude', 'agents'] });
    assert.deepEqual(
      second.actions.filter((a) => a.status !== 'unchanged').map((a) => a.path),
      [],
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
