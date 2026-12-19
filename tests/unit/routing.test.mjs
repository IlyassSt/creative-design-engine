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

test('surfaces: one project, different intensities per screen', () => {
  const r = route('SaaS product: an expressive landing page, the operational dashboard, the onboarding experience and a cinematic product announcement film');
  const level = Object.fromEntries(r.surfaces.map((s) => [s.surface, s.intensity]));
  assert.deepEqual(level, { marketing: 4, dashboard: 1, onboarding: 2, announcement: 5 });
  assert.ok(r.flags.includes('multi-surface'));
  // A loud brand does not make its checkout loud.
  const shop = route('Checkout flow for a sneaker store whose brand is loud and playful');
  assert.ok(shop.intensity.value <= 2, `checkout at ${shop.intensity.value}`);
  assert.ok(ids(shop).includes('disciplines/interaction-design'));
});

test('categories: a project can belong to several', () => {
  const r = route('Conference website with ticket checkout and a speaker dashboard');
  const cats = r.categories.map((c) => c.id);
  assert.equal(cats[0], 'event-platform');
  assert.ok(cats.includes('ecommerce') && cats.includes('dashboard'), cats.join(','));
});

test('unfamiliar briefs: low confidence and clarifying questions, not a confident guess', () => {
  const r = route("Help with my uncle's thing");
  assert.equal(r.category, null);
  assert.ok(r.flags.includes('low-confidence'));
  assert.ok(r.questions.length >= 2 && r.questions.length <= 3);
  assert.ok(r.intensity.value === 2, 'conservative default intensity');
});

test('similarity fallback ranks by shared domain terms and explains itself', async () => {
  const { similarCategories } = await import('../../lib/similarity.mjs');
  const cats = [
    { id: 'garden', name: 'Garden', description: 'plants soil seeds harvest allotment compost', signals: { keywords: [] } },
    { id: 'harbour', name: 'Harbour', description: 'boats tides moorings ferry pier', signals: { keywords: [] } },
  ];
  const [best] = similarCategories('Booking moorings for boats when the tides allow', cats);
  assert.equal(best.id, 'harbour');
  assert.ok(best.shared.includes('mooring') || best.shared.includes('moorings'));
});

test('repository evidence: route folders become surfaces', async () => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const { routeSurfaces } = await import('../../lib/detect.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-surf-'));
  for (const d of ['app/(marketing)', 'app/dashboard/reports', 'app/checkout']) fs.mkdirSync(path.join(dir, d), { recursive: true });
  assert.deepEqual(
    routeSurfaces(dir)
      .map((s) => s.id)
      .sort(),
    ['checkout', 'dashboard', 'marketing'],
  );
  const r = route('Refresh the product', { profile: { route_surfaces: routeSurfaces(dir) } });
  assert.equal(r.surfaces.find((s) => s.surface === 'dashboard').intensity, 1);
});

test('context size: module loading stays within budget for every scenario', async () => {
  const fs = await import('node:fs');
  const { loadScenarios } = await import('../../lib/benchmark.mjs');
  // Ceilings sit ~15% above Phase 2 maxima; raising them needs a reason in the changelog.
  const ceiling = { micro: 3200, small: 10500, standard: 21500, major: 31000 };
  for (const s of loadScenarios()) {
    const r = route(s.brief);
    assert.ok(r.token_budget <= ceiling[r.size], `${s.id}: ${r.token_budget} tokens for ${r.size}`);
  }
  assert.ok(fs.readFileSync('SKILL.md', 'utf8').split('\n').length <= 120, 'SKILL.md stays a short router');
});
