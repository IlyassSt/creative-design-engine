// Creative pattern atlas: retrieval and pattern-led art directions.
//
// Patterns (patterns/*.md) are complete creative ideas: a composition, a motion
// language, a material world, assets, technologies and trade-offs. They are not
// loaded by the router (routing context stays the same size); agents reach them
// through `creative patterns` and `creative directions`.
import { loadModules } from './knowledge.mjs';
import { route, phraseRegex } from './router.mjs';
import { terms } from './similarity.mjs';
import { budgetFor } from './combine.mjs';
import { ROOT } from './paths.mjs';

const COST_POINTS = { none: 0, low: 1, medium: 2, high: 3 };
// Motion languages that can sit beside any other without competing for attention.
const QUIET_MOTION = ['static', 'state-transition'];

let cache = null;
export function loadPatterns(root = ROOT) {
  if (cache && cache.root === root) return cache.list;
  const list = loadModules(root)
    .filter((m) => m.data?.type === 'pattern')
    .map((m) => ({ ...m.data, path: m.path, sections: m.sections }));
  cache = { root, list };
  return list;
}

const fits = (p, { category, intensity } = {}) =>
  (intensity === undefined || (intensity >= p.intensity[0] && intensity <= p.intensity[1])) && (!category || !p.avoid.includes(category));

const keywordHits = (p, text) => p.keywords.filter((k) => phraseRegex(k).test(text));

/** Search the atlas. Filters (category, intensity, composition, motion) narrow; the query ranks. */
export function searchPatterns(query = '', { category, intensity, composition, motion, root = ROOT } = {}) {
  const text = String(query).toLowerCase();
  const q = new Set(terms(text));
  return loadPatterns(root)
    .filter((p) => fits(p, { category, intensity }) && (!composition || p.composition === composition) && (!motion || p.motion_language === motion))
    .map((p) => {
      const hits = keywordHits(p, text);
      const doc = new Set(terms([p.title, p.summary, p.keywords.join(' '), p.material.join(' '), p.composition, p.motion_language, p.stack.join(' ')].join(' ')));
      const shared = [...q].filter((t) => doc.has(t));
      return { pattern: p, score: 3 * hits.length + shared.length, evidence: hits.length ? hits : shared };
    })
    .filter((r) => !text.trim() || r.score > 0)
    .sort((a, b) => b.score - a.score || a.pattern.id.localeCompare(b.pattern.id));
}

export function findPattern(idOrShort, root = ROOT) {
  const all = loadPatterns(root);
  return all.find((p) => p.id === idOrShort) ?? all.find((p) => p.id === `patterns/${idOrShort}`) ?? null;
}

const conflict = (a, b) => a.conflicts.includes(b.id) || b.conflicts.includes(a.id);
// Materials differ only when both are named and share nothing: an unnamed material is not a free difference.
const materialDiffers = (a, b) => a.material.length > 0 && b.material.length > 0 && !a.material.some((m) => b.material.includes(m));
/** How many of the three idea axes (material, composition, motion) two patterns differ on. */
export function ideaDistance(a, b) {
  return (materialDiffers(a, b) ? 1 : 0) + (a.composition !== b.composition ? 1 : 0) + (a.motion_language !== b.motion_language ? 1 : 0);
}

/**
 * Propose art directions led by atlas patterns. A pattern may lead only when the
 * brief names something it is for (a keyword match), so a generic brief gets no
 * forced spectacle. Leads differ pairwise on at least two idea axes; each lead
 * takes compatible supports within the intensity's cost budget.
 */
export function proposeArtDirections(brief, { count = 3, intensity, root = ROOT, routeOptions = {}, routed } = {}) {
  const r = routed ?? route(brief, { ...routeOptions, intensity, noProfile: true });
  const target = intensity ?? r.intensity.value;
  const category = r.category?.id;
  const text = brief.toLowerCase();
  const scored = loadPatterns(root)
    .filter((p) => fits(p, { category, intensity: target }))
    .map((p) => {
      const hits = keywordHits(p, text);
      return { p, hits, score: 3 * hits.length + (p.categories.includes(category) ? 1 : 0) };
    })
    .sort((a, b) => b.score - a.score || COST_POINTS[a.p.cost] - COST_POINTS[b.p.cost] || a.p.id.localeCompare(b.p.id));

  const leads = [];
  for (const s of scored) {
    if (leads.length >= count) break;
    // The first lead must answer something the brief names; alternatives may come from
    // the category, which is how a brief that names one idea still gets a choice.
    if (leads.length === 0 ? s.hits.length === 0 : s.score === 0) continue;
    if (leads.some((l) => ideaDistance(l.p, s.p) < 2 || conflict(l.p, s.p))) continue;
    leads.push(s);
  }

  const budget = budgetFor(target);
  const maxSupports = target <= 2 ? 1 : 2;
  const leadIds = new Set(leads.map((l) => l.p.id));
  const directions = leads.map(({ p: lead, hits }) => {
    const supports = [];
    let cost = COST_POINTS[lead.cost];
    for (const { p, score } of scored) {
      if (supports.length >= maxSupports) break;
      if (leadIds.has(p.id) || score === 0) continue;
      if ([lead, ...supports].some((x) => conflict(x, p))) continue;
      // A support is either asked for by the brief or lives in the lead's material world;
      // sharing a category alone is not a reason to add an effect.
      const sharesMaterial = p.material.some((m) => lead.material.includes(m));
      const asked = keywordHits(p, text).length > 0;
      if (!asked && !sharesMaterial) continue;
      if (p.material.length && lead.material.length && !sharesMaterial) continue;
      // An unrequested support must be cheap, and there is at most one of them.
      if (!asked && (COST_POINTS[p.cost] > 1 || supports.some((x) => keywordHits(x, text).length === 0))) continue;
      // One composition per direction: two patterns that both organise the page compete.
      if ([lead, ...supports].some((x) => x.composition === p.composition)) continue;
      // Never let two attention-seeking motions compete.
      const motions = [lead, ...supports, p].map((x) => x.motion_language).filter((m) => !QUIET_MOTION.includes(m));
      if (new Set(motions).size !== motions.length || motions.length > (target >= 4 ? 2 : 1)) continue;
      if (cost + COST_POINTS[p.cost] > budget) continue;
      cost += COST_POINTS[p.cost];
      supports.push(p);
    }
    const all = [lead, ...supports];
    return {
      lead: lead.id,
      title: lead.title,
      concept: lead.summary,
      visual_language: `${lead.material.length ? lead.material.join(' and ') + ' material' : 'material-neutral'}, ${lead.composition} composition`,
      composition: lead.composition,
      typography: lead.typography,
      assets: all.map((x) => x.assets),
      motion: [...new Set(all.map((x) => x.motion_language))],
      patterns: all.map((x) => ({ id: x.id, title: x.title, role: x === lead ? 'lead' : 'support', cost: x.cost, a11y_risk: x.a11y_risk })),
      technologies: [...new Set(all.flatMap((x) => x.stack))],
      tradeoffs: all.map((x) => x.tradeoff),
      rationale: rationale(lead, supports, hits, { cost, budget, target, category }),
      cost,
      budget,
    };
  });
  return { brief, category, intensity: target, directions };
}

const article = (w) => (/^[aeiou]/.test(w) ? 'an' : 'a');

function rationale(lead, supports, hits, { cost, budget, target, category }) {
  const reason = hits.length
    ? `the brief names ${hits.map((h) => `"${h}"`).join(', ')}`
    : `it is made for ${category} work and differs from the other leads on at least two of material, composition and motion`;
  const parts = [`${lead.title} leads because ${reason}; it sets ${article(lead.composition)} ${lead.composition} composition with ${lead.motion_language} motion.`];
  for (const s of supports) {
    const shared = s.material.filter((m) => lead.material.includes(m));
    const why = shared.length ? `shares the ${shared.join('/')} material` : 'is material-neutral';
    const motion = QUIET_MOTION.includes(s.motion_language) ? `adds only ${s.motion_language} motion` : `adds ${s.motion_language} motion the lead does not use`;
    parts.push(`${s.title} supports it: it ${why}, ${motion}, and declares no conflict with the lead.`);
  }
  parts.push(`Cost ${cost} of ${budget} allowed at intensity ${target}.`);
  return parts.join(' ');
}

export function formatArtDirections(result) {
  const lines = [];
  result.directions.forEach((d, i) => {
    lines.push('', `${String.fromCharCode(65 + i)}. ${d.title}`);
    lines.push(`   concept      ${d.concept}`);
    lines.push(`   visual       ${d.visual_language}`);
    lines.push(`   type         ${d.typography}`);
    lines.push(`   motion       ${d.motion.join(' + ')}`);
    lines.push(`   patterns     ${d.patterns.map((p) => `${p.id} (${p.role}, ${p.cost})`).join(', ')}`);
    lines.push(`   stack        ${d.technologies.join(', ')}`);
    lines.push(`   assets       ${d.assets.join(' | ')}`);
    lines.push(`   trade-off    ${d.tradeoffs[0]}`);
    lines.push(`   why          ${d.rationale}`);
  });
  return lines.join('\n');
}

export function formatPattern(p) {
  const head = [
    `${p.title}  (${p.id})`,
    p.summary,
    '',
    `intensity ${p.intensity[0]}-${p.intensity[1]} · cost ${p.cost} · a11y risk ${p.a11y_risk} · ${p.composition} · ${p.motion_language} · material ${p.material.join(', ') || 'neutral'}`,
    `for ${p.categories.join(', ')}; avoid on ${p.avoid.join(', ')}`,
    `stack ${p.stack.join(', ')}`,
    p.conflicts.length ? `conflicts ${p.conflicts.join(', ')}` : null,
    `verification ${p.verification}`,
    ...p.sources.map((s) => `  source ${s}`),
    '',
    `Full module: ${p.path}`,
  ];
  return head.filter((l) => l !== null).join('\n');
}
