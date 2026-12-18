import { test } from 'node:test';
import assert from 'node:assert/strict';
import { route, phraseRegex, frameworksInBrief } from '../../lib/router.mjs';
import { composePrompt, renderTemplate } from '../../lib/prompt.mjs';
import { runBenchmarks } from '../../lib/benchmark.mjs';

const ids = (r) => r.modules.map((m) => m.id);

test('phrases match hyphen/space variants, plurals and one gap word', () => {
  assert.ok(phraseRegex('pixel perfect').test(' pixel-perfect '));
  assert.ok(phraseRegex('which library').test(' which animation library '));
  assert.ok(phraseRegex('dashboard').test(' dashboards '));
  assert.ok(!phraseRegex('design').test(' redesign '));
});

test('functional products stay restrained and load no decoration', () => {
  const r = route('Operational dashboard for a water utility with alarms and KPIs');
  assert.equal(r.category.id, 'dashboard');
  assert.ok(r.intensity.value <= 1);
  assert.ok(!ids(r).some((id) => id.startsWith('styles/')));
  assert.ok(ids(r).includes('disciplines/accessibility'));
});

test('spectacle requests on functional products are flagged, not obeyed', () => {
  const r = route('Hospital triage dashboard with a cinematic WebGL hero and animated gradients');
  assert.equal(r.category.id, 'dashboard');
  assert.ok(r.flags.includes('intensity-conflict'));
  assert.ok(r.warnings.length > 0);
  assert.ok(!ids(r).includes('techniques/three-d-scenes'));
});

test('micro tasks get the lightweight path and a short prompt', () => {
  const r = route('Fix the padding on the submit button');
  assert.equal(r.size, 'micro');
  assert.equal(r.task.id, 'quick');
  assert.ok(r.modules.length <= 2 && r.resources.length === 0);
  assert.ok(composePrompt(null, 'Fix the padding on the submit button').tokens < 250);
});

test('expressive briefs get art direction, motion with a reduced-motion companion', () => {
  const r = route('Cinematic launch page for studio headphones with an exploded view');
  assert.ok(r.intensity.value >= 3);
  assert.ok(ids(r).includes('methodologies/art-direction'));
  if (ids(r).some((id) => id.startsWith('motion/'))) assert.ok(ids(r).includes('motion/reduced-motion'));
});

test('explicit overrides and unknown values', () => {
  assert.equal(route('a page', { category: 'portfolio', intensity: 1 }).intensity.value, 1);
  assert.throws(() => route('x', { category: 'nope' }), /unknown category/);
  const r = route('Make it nicer');
  assert.ok(r.flags.includes('low-confidence'));
});

test('one resource per role and framework awareness', () => {
  const r = route('Scroll animations for a Next.js marketing site');
  const roles = r.resources.map((x) => x.role).filter(Boolean);
  assert.equal(new Set(roles).size, roles.length);
  assert.deepEqual(frameworksInBrief(' a next.js and react site '), ['next', 'react']);
  assert.deepEqual(frameworksInBrief(' react native app '), ['react-native']);
});

test('templates: size filtering, empty-line dropping and unresolved custom params', () => {
  const t = {
    meta: { parameters: ['product'] },
    blocks: [
      { name: 'direction', sizes: ['micro', 'major'], lines: ['Build {{product}}.', 'Stack: {{stack}}', 'Rules:{{acceptance}}'] },
      { name: 'motion', sizes: ['major'], lines: ['Move.'] },
    ],
  };
  const micro = renderTemplate(t, 'micro', { stack: '', acceptance: '- a\n- b' });
  assert.equal(micro, '<direction>\nBuild ‹product›.\nRules:\n- a\n- b\n</direction>');
  assert.match(renderTemplate(t, 'major', { product: 'X' }), /<motion>/);
});

test('benchmarks: tuned scenarios pass the gate', () => {
  const { summary } = runBenchmarks();
  assert.ok(summary.pass, JSON.stringify(summary));
});
