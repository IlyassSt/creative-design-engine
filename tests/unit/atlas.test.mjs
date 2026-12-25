// Pattern atlas and learning workflow: deterministic, offline, fixture-based.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPatterns, searchPatterns, proposeArtDirections, ideaDistance } from '../../lib/patterns.mjs';
import { learn, draft, promote, shingles, STAGING, REVIEW_MARKER } from '../../lib/research/learn.mjs';
import { createFetcher } from '../../lib/research/fetcher.mjs';
import { validateRepository } from '../../lib/validate.mjs';
import { SOURCE_RE } from '../../lib/schema.mjs';
import { ROOT } from '../../lib/paths.mjs';

const FIX = path.join(path.dirname(fileURLToPath(import.meta.url)), '../fixtures/learn');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cde-learn-'));
const opts = (root) => ({ root, knowledgeRoot: ROOT, cwd: FIX });

test('atlas: every pattern carries provenance in kind|ref|license|date form and the schema rejects a broken one', () => {
  const patterns = loadPatterns();
  assert.ok(patterns.length >= 15);
  for (const p of patterns) for (const s of p.sources) assert.match(s, SOURCE_RE, `${p.id}: ${s}`);
  // A synthesized pattern may cite only its own work; a studied one needs a studied source.
  const studied = patterns.filter((p) => p.verification === 'studied');
  for (const p of studied)
    assert.ok(
      p.sources.some((s) => /^(source|prompt|repo)\|/.test(s)),
      p.id,
    );

  const root = tmp();
  fs.cpSync(ROOT, root, { recursive: true, filter: (f) => !/node_modules|\.git[\\/]|\.creative-cache|examples|tests/.test(f) });
  const file = path.join(root, 'patterns/svg-path-wordmark.md');
  fs.writeFileSync(
    file,
    fs
      .readFileSync(file, 'utf8')
      .replace(/^composition: .*$/m, 'composition: swirly')
      .replace(/^sources: .*$/m, 'sources: ["somewhere nice"]'),
  );
  const errors = validateRepository(root)
    .errors.filter((e) => e.where === 'patterns/svg-path-wordmark.md')
    .map((e) => e.message);
  assert.ok(errors.some((m) => /composition must be/.test(m)));
  assert.ok(errors.some((m) => /kind\|reference\|license/.test(m)));
});

test('atlas: search ranks by named idea and filters by context', () => {
  assert.equal(searchPatterns('exploded view of a watch')[0].pattern.id, 'patterns/scroll-exploded-product');
  const dash = searchPatterns('', { category: 'dashboard', intensity: 1 }).map((r) => r.pattern);
  assert.ok(dash.length > 0 && dash.every((p) => p.intensity[0] <= 1 && !p.avoid.includes('dashboard')));
});

test('directions: led by patterns that fit, pairwise different in idea, silent when nothing is asked for', () => {
  const rich = proposeArtDirections('cinematic product launch for wireless headphones with scroll exploded view');
  assert.ok(rich.directions.length >= 2);
  const leads = rich.directions.map((d) => loadPatterns().find((p) => p.id === d.lead));
  for (let i = 0; i < leads.length; i++) for (let j = i + 1; j < leads.length; j++) assert.ok(ideaDistance(leads[i], leads[j]) >= 2, `${leads[i].id} vs ${leads[j].id}`);
  for (const d of rich.directions) {
    assert.ok(d.cost <= d.budget && d.rationale.length > 40 && d.technologies.length > 0);
    const ids = d.patterns.map((p) => p.id);
    const members = loadPatterns().filter((x) => ids.includes(x.id));
    for (const p of members) assert.ok(!p.conflicts.some((c) => ids.includes(c)), `conflict inside ${d.lead}`);
    assert.equal(new Set(members.map((p) => p.composition)).size, members.length, `two compositions compete in ${d.lead}`);
  }
  // Nothing the brief did not ask for that costs more than a little: no flavour configurator for headphones.
  assert.ok(!rich.directions.some((d) => d.patterns.some((p) => p.id === 'patterns/configurator-world-shift')));

  // Restrained contexts get restrained patterns, never spectacle.
  const ops = proposeArtDirections('operations dashboard for a water utility');
  assert.equal(ops.directions[0]?.lead, 'patterns/schematic-sheet-system');
  for (const d of ops.directions) for (const p of d.patterns) assert.ok(loadPatterns().find((x) => x.id === p.id).intensity[0] <= ops.intensity);

  assert.equal(proposeArtDirections('settings screen for a banking app').directions.length, 0);
});

test('learn: stages facts without source text, detects duplicates, flags injection', async () => {
  const root = tmp();
  const r = await learn('cursor-lens.js', opts(root));
  assert.equal(r.status, 'staged');
  assert.equal(r.license, 'MIT');
  assert.equal(r.classification.motion_language, 'pointer-reactive');
  assert.deepEqual(r.dependencies, ['motion', 'react']);
  assert.ok(r.compatibility.some((n) => /reduced-motion/.test(n)) && r.compatibility.some((n) => /keyboard/.test(n)));
  const staged = fs.readFileSync(path.join(root, STAGING, `${r.id}.json`), 'utf8');
  assert.ok(!staged.includes('getBoundingClientRect'), 'staging record must not contain source text');

  assert.equal((await learn('cursor-lens.js', opts(root))).status, 'duplicate');

  const bad = await learn('injected.md', opts(root));
  assert.equal(bad.status, 'flagged');
  assert.throws(() => draft(bad.id, { root }), /instructions to an AI agent/);
});

test('learn: promote requires review, original words and the cached source', async () => {
  const root = tmp();
  const r = await learn('cursor-lens.js', opts(root));
  const { file } = draft(r.id, { root, name: 'cursor-lens-probe' });
  const draftPath = path.join(root, file);
  assert.ok(fs.readFileSync(draftPath, 'utf8').includes(REVIEW_MARKER));
  assert.throws(() => promote(r.id, { root }), /review marker/);

  // Reviewed, TODOs gone, but a 12-word run copied from the source: refused.
  const copied = 'A pointer-following lens that reveals a second image layer through a radial mask.';
  fs.writeFileSync(draftPath, `---\nid: patterns/cursor-lens-probe\n---\n\n${copied}\n`);
  assert.ok(shingles(copied).size > 0);
  assert.throws(() => promote(r.id, { root, validate: () => [] }), /shares \d+ run/);

  // On a fresh clone the raw source is absent: the copy check is never skipped.
  fs.writeFileSync(draftPath, '---\nid: patterns/cursor-lens-probe\n---\n\nOriginal words only.\n');
  fs.rmSync(path.join(root, '.creative-cache'), { recursive: true });
  assert.throws(() => promote(r.id, { root, validate: () => [] }), /never skipped/);
});

test('learn: robots that exclude only Claude agents, and network failures, are recorded, not bypassed', async () => {
  const routes = {
    'https://only-claude.test/robots.txt': 'User-agent: ClaudeBot\nDisallow: /\n',
    'https://only-claude.test/page': '<p>should never be read</p>',
  };
  const fetch = async (url) => {
    if (url === 'https://down.test/x') throw new Error('ECONNREFUSED');
    const body = routes[url];
    return { ok: !!body, status: body ? 200 : 404, headers: new Map(), text: async () => body ?? '' };
  };
  const fetcher = createFetcher({ fetch, sleep: async () => {}, minIntervalMs: 0, backoffMs: 1, retries: 0 });
  const root = tmp();
  const blocked = await learn('https://only-claude.test/page', { ...opts(root), fetcher });
  assert.equal(blocked.status, 'inaccessible');
  assert.match(blocked.reason, /robots/);
  assert.equal(fetcher.stats.blocked, 1);
  const down = await learn('https://down.test/x', { ...opts(root), fetcher });
  assert.equal(down.status, 'inaccessible');
  assert.match(down.reason, /network/);
});

test('atlas: experiential patterns surface for immersive briefs, not for ordinary ones', () => {
  const patterns = loadPatterns();
  const experiential = patterns.filter((p) => ['patterns/physics-particle-sculpture', 'patterns/fluid-interaction-canvas', 'patterns/scroll-driven-3d-journey'].includes(p.id));
  assert.equal(experiential.length, 3, 'all three experiential patterns must load');
  for (const p of experiential) {
    assert.ok(p.intensity[0] >= 4, `${p.id} intensity floor must be >= 4`);
    assert.ok(p.avoid.includes('dashboard'), `${p.id} must avoid dashboard`);
    assert.ok(p.avoid.includes('saas'), `${p.id} must avoid saas`);
    assert.ok(!p.categories.includes('dashboard'), `${p.id} must not target dashboard`);
  }

  // Immersive brief with particles keyword finds the physics pattern
  const hits = searchPatterns('gpu particles forming a brand logo');
  assert.ok(
    hits.some((r) => r.pattern.id === 'patterns/physics-particle-sculpture'),
    'particle search should find physics-particle-sculpture',
  );

  // Fluid keyword finds the fluid pattern
  const fluid = searchPatterns('interactive fluid simulation background');
  assert.ok(
    fluid.some((r) => r.pattern.id === 'patterns/fluid-interaction-canvas'),
    'fluid search should find fluid-interaction-canvas',
  );

  // Ordinary briefs: experiential patterns must not lead
  const experientialIds = new Set(experiential.map((p) => p.id));
  // Dashboard brief produces directions but none should be experiential
  const dash = proposeArtDirections('operations dashboard with realtime metrics');
  assert.ok(dash.directions.length > 0, 'dashboard brief should produce at least one direction');
  for (const d of dash.directions) {
    assert.ok(!experientialIds.has(d.lead), `dashboard brief should not lead with ${d.lead}`);
  }
  // Banking returns zero directions — also safe
  const banking = proposeArtDirections('banking settings and account management');
  assert.ok(
    banking.directions.every((d) => !experientialIds.has(d.lead)),
    'banking brief should not lead with experiential patterns',
  );
});
