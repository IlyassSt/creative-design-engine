// Combination intelligence: score a set of styles and techniques as a whole,
// and propose creative directions that differ in idea (material world and
// signature), not only in colour. The model is described for humans in
// methodologies/technique-combination.md; the facets come from module
// frontmatter (role, material, intensity, cost, a11y_risk, conflicts).
import { loadModules } from './knowledge.mjs';
import { route, phraseRegex } from './router.mjs';
import { ROOT } from './paths.mjs';

const COST_POINTS = { none: 0, low: 1, medium: 2, high: 3 };
const ANCHOR_ROLES = ['surface', 'texture', 'material', 'image', 'structure', 'composition'];
const FILL_ORDER = ['type', 'image', 'structure', 'texture', 'surface', 'motion'];
const NEUTRAL_ROLES = ['rendering'];

export function budgetFor(intensity) {
  if (intensity <= 2) return 3;
  if (intensity === 3) return 5;
  return 7;
}

let cache = null;
export function loadFacets(root = ROOT) {
  if (cache && cache.root === root) return cache.map;
  const map = new Map();
  for (const m of loadModules(root)) {
    const d = m.data;
    if (!d || !['style', 'technique', 'motion'].includes(d.type)) continue;
    map.set(d.id, {
      id: d.id,
      type: d.type,
      title: d.title,
      role: d.role ?? (d.type === 'motion' ? 'motion' : 'rendering'),
      faceted: d.role !== undefined,
      material: d.material ?? [],
      intensity: d.intensity ?? [0, 5],
      cost: d.cost ?? 'low',
      risk: d.a11y_risk ?? 'low',
      conflicts: d.conflicts ?? [],
      categories: d.categories ?? [],
      avoid: d.avoid ?? [],
      keywords: d.keywords ?? [],
    });
  }
  cache = { root, map };
  return map;
}

const clamp = (n) => Math.max(0, Math.min(1, n));
const round = (n) => Math.round(n * 100) / 100;

/**
 * Score a combination. Returns component scores (0..1), an overall score,
 * a verdict and the issues that lowered it, each phrased so a person can act.
 */
export function scoreCombination(ids, { intensity, facets = loadFacets() } = {}) {
  const items = ids.map((id) => {
    const f = facets.get(id);
    if (!f) throw new Error(`unknown style or technique "${id}"`);
    return f;
  });
  const issues = [];

  // One technique per role (rendering is a means, not a role in the composition).
  const byRole = new Map();
  for (const f of items) if (!NEUTRAL_ROLES.includes(f.role)) byRole.set(f.role, [...(byRole.get(f.role) ?? []), f]);
  let duplicates = 0;
  for (const [role, list] of byRole)
    if (list.length > 1) {
      duplicates += list.length - 1;
      issues.push(`${list.map((f) => f.title).join(' and ')} both fill the ${role} role: keep one.`);
    }
  const roles = clamp(1 - 0.5 * duplicates);

  // Material worlds: pieces that share nothing with the rest read as a sampler.
  const bearing = items.filter((f) => f.material.length > 0);
  const families = new Set(bearing.flatMap((f) => f.material));
  const orphans = bearing.length < 2 ? [] : bearing.filter((f) => !bearing.some((g) => g !== f && g.material.some((x) => f.material.includes(x))));
  if (orphans.length)
    issues.push(`${orphans.map((f) => `${f.title} (${f.material.join('/')})`).join(', ')} share${orphans.length === 1 ? 's' : ''} no material world with the rest.`);
  if (families.size > 3) issues.push(`${families.size} material families (${[...families].join(', ')}): aim for one or two.`);
  const coherence = clamp(1 - 0.35 * orphans.length - 0.15 * Math.max(0, families.size - 2));

  // Intensity: every piece must work at the surface's intensity.
  const lo = Math.max(...items.map((f) => f.intensity[0]));
  const hi = Math.min(...items.map((f) => f.intensity[1]));
  const target = intensity ?? (lo <= hi ? lo : 3);
  let fit = 1;
  if (lo > hi) {
    fit = 0;
    issues.push(`No shared intensity: ranges do not overlap (${items.map((f) => `${f.title} ${f.intensity.join('–')}`).join(', ')}).`);
  } else if (target < lo || target > hi) {
    fit = 0.5;
    issues.push(`Works at intensity ${lo}–${hi}, not at ${target}.`);
  }

  // Complexity budget.
  const cost = items.reduce((n, f) => n + COST_POINTS[f.cost], 0);
  const budget = budgetFor(target);
  if (cost > budget) issues.push(`Cost ${cost} exceeds the budget of ${budget} at intensity ${target}.`);
  const complexity = clamp(cost <= budget ? 1 : 1 - 0.25 * (cost - budget));

  // Accessibility risk: high-risk pieces multiply each other's problems.
  const high = items.filter((f) => f.risk === 'high');
  const medium = items.filter((f) => f.risk === 'medium');
  if (high.length > 1) issues.push(`${high.map((f) => f.title).join(' and ')} are both high accessibility risk on one surface.`);
  const a11y = clamp(1 - 0.4 * Math.max(0, high.length - 1) - 0.1 * Math.max(0, medium.length - 2));

  // Declared conflicts.
  const conflicts = [];
  for (const f of items) for (const g of items) if (f.id < g.id && (f.conflicts.includes(g.id) || g.conflicts.includes(f.id))) conflicts.push([f, g]);
  for (const [f, g] of conflicts) issues.push(`${f.title} conflicts with ${g.title}: explain the clash or drop one.`);

  // Coherence weighs most: a sampler of unrelated material worlds is the failure
  // this model exists to catch, even when every piece is cheap and accessible.
  const base = 0.4 * coherence + 0.15 * fit + 0.15 * complexity + 0.15 * a11y + 0.15 * roles;
  const score = round(base * 0.6 ** conflicts.length);
  const verdict = score >= 0.8 ? 'coherent' : score >= 0.6 ? 'workable' : 'incoherent';
  return {
    ids,
    intensity: target,
    score,
    verdict,
    components: { coherence: round(coherence), intensity: round(fit), complexity: round(complexity), accessibility: round(a11y), roles: round(roles) },
    cost,
    budget,
    families: [...families],
    issues,
  };
}

/**
 * Propose up to `count` directions for a brief. Each direction is anchored on a
 * different material family, so they differ in idea rather than in accent.
 */
export function proposeDirections(brief, { count = 3, intensity, root = ROOT, routeOptions = {} } = {}) {
  const facets = loadFacets(root);
  const r = route(brief, { ...routeOptions, intensity, noProfile: true });
  const target = intensity ?? r.intensity.value;
  const category = r.category?.id;
  const text = brief.toLowerCase();
  const candidateIds = new Set((r.technique_candidates ?? []).map((t) => t.id));

  const pool = [...facets.values()].filter((f) => !NEUTRAL_ROLES.includes(f.role) && !f.avoid.includes(category) && target >= f.intensity[0] && target <= f.intensity[1]);
  const hits = new Map(pool.map((f) => [f.id, f.keywords.filter((k) => phraseRegex(k).test(text)).length]));
  const relevance = new Map(pool.map((f) => [f.id, 3 * hits.get(f.id) + (f.categories.includes(category) ? 1 : 0) + (candidateIds.has(f.id) ? 1 : 0)]));
  const rel = (f) => relevance.get(f.id) ?? 0;
  const byRelevance = (a, b) => rel(b) - rel(a) || COST_POINTS[a.cost] - COST_POINTS[b.cost] || a.id.localeCompare(b.id);

  // One anchor per material family, best-matching first.
  const anchors = new Map();
  for (const f of [...pool].sort(byRelevance)) {
    if (!ANCHOR_ROLES.includes(f.role)) continue;
    const family = f.material.find((m) => !anchors.has(m));
    if (family && rel(f) > 0) anchors.set(family, f);
  }
  const usedAnchors = new Set();
  const usedAnywhere = new Set();
  const maxItems = target <= 2 ? 3 : 4;
  const directions = [];
  for (const [family, seed] of anchors) {
    if (directions.length >= count) break;
    if (usedAnchors.has(seed.id)) continue;
    usedAnchors.add(seed.id);
    const chosen = [seed];
    for (const role of FILL_ORDER) {
      if (chosen.length >= maxItems) break;
      if (chosen.some((f) => f.role === role)) continue;
      const options = pool
        .filter((f) => f.role === role && !chosen.includes(f) && !usedAnchors.has(f.id) && (f.faceted || hits.get(f.id) > 0))
        // Stay in the anchor's world: share a material with the anchor, or be material-neutral (type, motion).
        .filter((f) => f.material.length === 0 || f.material.some((m) => seed.material.includes(m)))
        .map((f) => ({
          f,
          e: scoreCombination(
            [...chosen, f].map((x) => x.id),
            { intensity: target, facets },
          ),
        }))
        .filter(({ e }) => e.score >= 0.85 && e.cost <= e.budget && e.families.length <= 3)
        // Prefer pieces earlier directions did not use, so the signatures differ.
        .map(({ f, e }) => ({ f, s: e.score + 0.05 * rel(f) - (usedAnywhere.has(f.id) ? 0.15 : 0) }))
        .sort((a, b) => b.s - a.s || byRelevance(a.f, b.f));
      if (options[0]) chosen.push(options[0].f);
    }
    for (const f of chosen) usedAnywhere.add(f.id);
    const evaluation = scoreCombination(
      chosen.map((f) => f.id),
      { intensity: target, facets },
    );
    const signature = chosen.find((f) => f.role === 'type') ?? chosen[1] ?? seed;
    directions.push({
      family,
      anchor: seed.id,
      idea: `${titleCase(family)} world, anchored on ${seed.title.toLowerCase()}`,
      signature: signature === seed ? seed.title : `${seed.title} with ${signature.title.toLowerCase()}`,
      modules: chosen.map((f) => ({ id: f.id, title: f.title, role: f.role, material: f.material, cost: f.cost, a11y_risk: f.risk })),
      ...evaluation,
    });
  }

  return {
    brief,
    category,
    intensity: target,
    surfaces: r.surfaces ?? [],
    directions,
    note: 'Starting points, not answers: rename each idea for this product, then record three decisions in creative-direction.json.',
  };
}

const titleCase = (s) => s.replace(/(^|-)([a-z])/g, (_, sep, c) => (sep ? ' ' : '') + c.toUpperCase());

export function formatScore(s) {
  const lines = [`Combination at intensity ${s.intensity}: ${s.score} (${s.verdict})`];
  const c = s.components;
  lines.push(
    `  coherence ${c.coherence} · intensity ${c.intensity} · complexity ${c.complexity} (cost ${s.cost}/${s.budget}) · accessibility ${c.accessibility} · roles ${c.roles}`,
  );
  for (const i of s.issues) lines.push(`  - ${i}`);
  return lines.join('\n');
}

export function formatDirections(result) {
  const lines = [`Directions for ${result.category ?? 'unclassified'} at intensity ${result.intensity}`];
  if (result.directions.length === 0)
    lines.push(
      result.intensity <= 1
        ? `  None proposed: at intensity ${result.intensity} decoration is not the lever. Direction comes from typography, spacing, density and content (core/intensity-model).`
        : '  No anchored directions: the brief names no material, image or texture. Add a reference or a material, or run `creative route` first.',
    );
  result.directions.forEach((d, i) => {
    lines.push('', `${i + 1}. ${d.idea}  [${d.score}, ${d.verdict}]`);
    lines.push(`   signature: ${d.signature}`);
    for (const m of d.modules) lines.push(`   ${m.role.padEnd(11)} ${m.id}${m.material.length ? `  (${m.material.join(', ')})` : ''}`);
    for (const issue of d.issues) lines.push(`   ! ${issue}`);
  });
  lines.push('', result.note);
  return lines.join('\n');
}
