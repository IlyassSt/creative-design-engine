// Routing benchmarks. Each scenario states expected routing outcomes; every
// expectation becomes an automated check. These measure the decision engine
// (does it pick appropriate knowledge, avoid inappropriate effects, size the
// prompt sensibly) — they do not and cannot measure artistic quality.

import fs from 'node:fs';
import path from 'node:path';
import { route } from './router.mjs';
import { composePrompt } from './prompt.mjs';
import { ROOT } from './paths.mjs';

// benchmarks/scenarios: tuned (used during development).
// benchmarks/holdout: sealed. Always holdout, whatever the file says; see benchmarks/METHODOLOGY.md.
export function loadScenarios(root = ROOT) {
  const read = (sub, holdout) => {
    const dir = path.join(root, 'benchmarks', sub);
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .sort()
      .map((f) => {
        const s = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
        return holdout ? { ...s, holdout: true } : s;
      });
  };
  return [...read('scenarios', false), ...read('holdout', true)];
}

const matchesId = (pattern, id) => (pattern.endsWith('/*') ? id.startsWith(pattern.slice(0, -1)) : pattern === id);

export function evaluateScenario(s, options = {}) {
  const e = s.expect;
  const r = route(s.brief, { root: options.root });
  const ids = r.modules.map((m) => m.id);
  const resIds = r.resources.map((x) => x.id);
  const checks = [];
  const check = (name, pass, detail) => checks.push({ name, pass: Boolean(pass), detail });

  if (e.category) check('category', r.category?.id === e.category, `got ${r.category?.id ?? 'none'}, expected ${e.category}`);
  if (e.category_any) check('category', e.category_any.includes(r.category?.id), `got ${r.category?.id ?? 'none'}, expected one of ${e.category_any.join('/')}`);
  if (e.task) check('task', r.task.id === e.task, `got ${r.task.id}, expected ${e.task}`);
  if (e.size) check('size', r.size === e.size, `got ${r.size}, expected ${e.size}`);
  if (e.intensity) check('intensity', r.intensity.value >= e.intensity[0] && r.intensity.value <= e.intensity[1], `got ${r.intensity.value}, expected ${e.intensity.join('–')}`);
  for (const id of e.include ?? []) check(`includes ${id}`, ids.includes(id), ids.includes(id) ? 'loaded' : `not loaded (got ${ids.join(', ')})`);
  for (const pattern of e.exclude ?? []) {
    const hit = ids.find((id) => matchesId(pattern, id));
    check(`excludes ${pattern}`, !hit, hit ? `loaded ${hit}` : 'not loaded');
  }
  for (const id of e.resources_include ?? []) check(`recommends ${id}`, resIds.includes(id), `got ${resIds.join(', ') || 'none'}`);
  for (const id of e.resources_exclude ?? []) check(`does not recommend ${id}`, !resIds.includes(id), resIds.includes(id) ? 'recommended' : 'not recommended');
  if (e.resources_any)
    check(
      `recommends one of ${e.resources_any.join('/')}`,
      e.resources_any.some((id) => resIds.includes(id)),
      `got ${resIds.join(', ') || 'none'}`,
    );
  const catIds = (r.categories ?? []).map((c) => c.id);
  for (const want of e.categories_include ?? []) {
    const options = Array.isArray(want) ? want : [want];
    check(
      `categories include ${options.join('/')}`,
      options.some((id) => catIds.includes(id)),
      `got ${catIds.join(', ') || 'none'}`,
    );
  }
  for (const [surface, [lo, hi]] of Object.entries(e.surfaces ?? {})) {
    const got = (r.surfaces ?? []).find((x) => x.surface === surface);
    check(`surface ${surface} at ${lo}–${hi}`, got && got.intensity >= lo && got.intensity <= hi, got ? `got ${got.intensity}` : 'surface not identified');
  }
  for (const flag of e.flags ?? []) check(`flags ${flag}`, r.flags.includes(flag), `flags: ${r.flags.join(', ') || 'none'}`);
  if (e.low_confidence) check('admits low confidence', r.flags.includes('low-confidence') || r.flags.includes('ambiguous-category'), `flags: ${r.flags.join(', ') || 'none'}`);

  // Generic quality assertions applied to every scenario.
  if (r.size !== 'micro' && r.category) check('has acceptance criteria', r.acceptance.length >= 3, `${r.acceptance.length} criteria`);
  check(
    'every module has a reason',
    r.modules.every((m) => m.reason && m.reason.length > 8),
    '',
  );
  check('respects module budget', r.modules.length <= { micro: 2, small: 5, standard: 10, major: 14 }[r.size], `${r.modules.length} modules for ${r.size}`);

  let promptTokens = null;
  if (e.prompt_tokens || options.prompts) {
    const pattern = r.prompt_pattern ?? 'component-refinement';
    promptTokens = composePrompt(pattern, s.brief, { route: r, root: options.root }).tokens;
    if (e.prompt_tokens)
      check('prompt length', promptTokens >= e.prompt_tokens[0] && promptTokens <= e.prompt_tokens[1], `${promptTokens} tokens, expected ${e.prompt_tokens.join('–')}`);
  }

  const passed = checks.filter((c) => c.pass).length;
  return {
    id: s.id,
    holdout: Boolean(s.holdout),
    score: checks.length ? passed / checks.length : 1,
    passed,
    total: checks.length,
    checks,
    route: { category: r.category?.id ?? null, task: r.task.id, size: r.size, intensity: r.intensity.value, modules: ids, resources: resIds, flags: r.flags },
    promptTokens,
  };
}

export function runBenchmarks(options = {}) {
  const scenarios = loadScenarios(options.root);
  const results = scenarios.map((s) => evaluateScenario(s, options));
  const avg = (list) => (list.length ? list.reduce((n, r) => n + r.score, 0) / list.length : 1);
  const tuned = results.filter((r) => !r.holdout);
  const holdout = results.filter((r) => r.holdout);
  const thresholds = { tunedAverage: 0.9, tunedMinimum: 0.6 };
  const gate = avg(tuned) >= thresholds.tunedAverage && tuned.every((r) => r.score >= thresholds.tunedMinimum);
  return {
    results,
    summary: { scenarios: results.length, tuned: { count: tuned.length, average: avg(tuned) }, holdout: { count: holdout.length, average: avg(holdout) }, thresholds, pass: gate },
  };
}

export function formatBenchmarks(report, { verbose = false, revealHoldouts = false } = {}) {
  const pct = (x) => `${Math.round(x * 100)}%`;
  const lines = [];
  for (const r of report.results) {
    // Sealed: holdout results are aggregated only, so nobody tunes against them by accident.
    if (r.holdout && !revealHoldouts) continue;
    const mark = r.score === 1 ? '✓' : r.score >= 0.6 ? '~' : '✗';
    lines.push(`${mark} ${r.id.padEnd(28)} ${pct(r.score).padStart(4)}  ${r.passed}/${r.total}${r.holdout ? '  (holdout)' : ''}`);
    for (const c of r.checks) if (!c.pass || verbose) lines.push(`    ${c.pass ? '·' : '✗'} ${c.name}: ${c.detail}`);
  }
  const s = report.summary;
  lines.push('', `Tuned scenarios:   ${s.tuned.count}, average ${pct(s.tuned.average)} (gate ≥ ${pct(s.thresholds.tunedAverage)}, each ≥ ${pct(s.thresholds.tunedMinimum)})`);
  lines.push(
    `Holdout scenarios: ${s.holdout.count}, average ${pct(s.holdout.average)} (reported, not gated; details sealed${revealHoldouts ? ' — REVEALED: move any scenario you act on into benchmarks/scenarios and write a replacement' : ''})`,
  );
  lines.push(`Result: ${s.pass ? 'PASS' : 'FAIL'}`);
  lines.push('These checks measure routing decisions, not visual quality. See benchmarks/rubric.md for human evaluation.');
  return lines.join('\n');
}
