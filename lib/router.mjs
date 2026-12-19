// Contextual creative decision engine.
//
// Given a brief (and optionally a detected project profile), decide:
//   category  → what kind of product this is, with confidence and alternates
//   task      → which workflow applies, and how much process (size)
//   intensity → where on the 0–5 creative intensity scale the work belongs
//   modules   → which knowledge to load, each with a reason
//   resources → which libraries/tools fit, one per functional role
// Everything is deterministic and explainable: no hidden model calls.

import fs from 'node:fs';
import path from 'node:path';
import { getIndex, readJson } from './knowledge.mjs';
import { ROOT } from './paths.mjs';
import { loadSurfaces, classifySurfaces, surfacesFromProfile } from './surfaces.mjs';
import { similarCategories } from './similarity.mjs';

export const INTENSITY_LABELS = ['functional', 'restrained', 'considered', 'expressive', 'cinematic', 'experimental'];

const UP_SIGNALS = [
  'cinematic',
  'immersive',
  'luxury',
  'editorial',
  'bold',
  'experimental',
  'expressive',
  'dramatic',
  'playful',
  'award',
  'signature',
  'avant-garde',
  'artistic',
  'theatrical',
  'spectacular',
  'unforgettable',
];
const STOPWORDS = new Set([
  'with',
  'that',
  'this',
  'from',
  'should',
  'feel',
  'design',
  'page',
  'site',
  'website',
  'homepage',
  'make',
  'build',
  'need',
  'want',
  'their',
  'into',
  'have',
  'like',
  'more',
  'company',
  'selling',
  'about',
  'your',
  'ours',
  'will',
]);
const STRONG_UP = ['experimental', 'immersive', 'webgl', 'webgpu', '3d', 'avant-garde', 'generative', 'installation'];
const DOWN_SIGNALS = [
  'accessible',
  'accessibility',
  'senior',
  'seniors',
  'elderly',
  'clinical',
  'clinicians',
  'medical',
  'hospital',
  'enterprise',
  'dense',
  'compliance',
  'calm',
  'minimal',
  'restrained',
  'low-end',
  'government',
  'bank',
  'banking',
  'triage',
  'emergency',
  'dyslexia',
  'children',
  'gravitas',
  'trust',
  'distraction-free',
  'operators',
  // Assistive technology and access needs
  'screen reader',
  'screen magnifier',
  'magnifier',
  'low vision',
  'visually impaired',
  'colour blind',
  'color blind',
  'motor impairment',
  'switch access',
  'cognitive load',
  'dyslexic',
  // Audiences who need calm, legible interfaces
  'pensioners',
  'retirees',
  'older adults',
  'kids',
  'pupils',
  'young children',
  'patients',
  'caregivers',
  // Time-critical or high-stakes work
  'within seconds',
  'time-critical',
  'under pressure',
  'split-second',
  'high-stakes',
  'mission-critical',
  'safety-critical',
  'dispatchers',
  'traders',
  'pharmacists',
  'nurses',
  'pilots',
  'lawyers',
  'regulated',
];

const withArticle = (noun) => `${/^[aeiou]/i.test(noun) ? 'an' : 'a'} ${noun}`;
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Match a keyword phrase with word boundaries, an optional plural "s", and at most one gap word between words. */
export function phraseRegex(phrase) {
  const words = phrase
    .toLowerCase()
    .split(/[\s-]+/)
    .filter(Boolean)
    .map(escapeRe);
  const body = words.join("(?:[\\s-]+[\\w']+)?[\\s-]+");
  return new RegExp(`(?:^|[^a-z0-9])${body}(?:s|es)?(?=$|[^a-z0-9])`, 'i');
}

const cache = new Map();
function matches(text, phrase) {
  if (!cache.has(phrase)) cache.set(phrase, phraseRegex(phrase));
  return cache.get(phrase).test(text);
}

function keywordWeight(phrase) {
  return 1 + 0.5 * (phrase.trim().split(/[\s-]+/).length - 1);
}

export function loadTaxonomy(root = ROOT) {
  return {
    categories: readJson('intelligence/categories.json', root).categories,
    motionProfiles: readJson('intelligence/categories.json', root).motion_profiles,
    tasksDoc: readJson('intelligence/tasks.json', root),
  };
}

export function loadResources(root = ROOT) {
  const dir = path.join(root, 'resources/catalog');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
}

const BRIEF_FRAMEWORKS = [
  ['next.js', 'next'],
  ['nextjs', 'next'],
  ['react native', 'react-native'],
  ['react', 'react'],
  ['vue', 'vue'],
  ['nuxt', 'nuxt'],
  ['svelte', 'svelte'],
  ['astro', 'astro'],
  ['angular', 'angular'],
  ['flutter', 'flutter'],
  ['swiftui', 'swiftui'],
  ['jetpack compose', 'compose'],
  ['vanilla js', 'vanilla'],
  ['plain html', 'vanilla'],
];

/** Frameworks named in the brief, used when no project profile exists. */
export function frameworksInBrief(text) {
  const found = BRIEF_FRAMEWORKS.filter(([kw]) => text.includes(kw)).map(([, id]) => id);
  if (found.includes('react-native')) return found.filter((f) => f !== 'react');
  return [...new Set(found)];
}

/** Score categories from brief keywords and profile signals. */
export function classifyCategory(text, profile, categories, surfaceTerms = []) {
  const deps = new Set(profile?.dependencies ?? []);
  const files = new Set(profile?.files ?? []);
  const scored = categories.map((c, order) => {
    const evidence = [];
    let score = 0;
    const hits = c.signals.keywords.filter((kw) => matches(text, kw));
    // "app" inside a matched "mobile app" is the same evidence, not more of it.
    for (const kw of hits.filter((k) => !hits.some((o) => o !== k && o.length > k.length && o.includes(k)))) {
      // A word that names a screen ("checkout", "dashboard") says less about what the whole project is.
      score += keywordWeight(kw) * (surfaceTerms.includes(kw) ? 0.5 : 1);
      evidence.push(`"${kw}"`);
    }
    for (const dep of c.signals.dependencies) {
      if (deps.has(dep)) {
        score += 1.5;
        evidence.push(`dependency ${dep}`);
      }
    }
    for (const file of c.signals.files) {
      if (files.has(file)) {
        score += 1.5;
        evidence.push(`file ${file}`);
      }
    }
    return { id: c.id, name: c.name, score, evidence, order, defaultIntensity: c.intensity.default };
  });
  // Ties go to the calmer category: misjudging a functional product as a
  // spectacle costs users more than the reverse.
  scored.sort((a, b) => b.score - a.score || a.defaultIntensity - b.defaultIntensity || a.order - b.order);
  const [top, second] = scored;
  const total = scored.reduce((n, s) => n + s.score, 0);
  const confidence = top.score === 0 ? 0 : Number((top.score / total).toFixed(2));
  return {
    top,
    alternates: scored.filter((s) => s !== top && s.score > 0).slice(0, 3),
    confidence,
    ambiguous: top.score === 0 || (second && second.score > 0 && second.score >= top.score * 0.75),
  };
}

/** Pick the task; the most specific (longest) keyword wins over generic ones. */
export function classifyTask(text, tasksDoc) {
  let best = null;
  for (const task of tasksDoc.tasks) {
    const hits = task.keywords.filter((kw) => matches(text, kw));
    if (!hits.length) continue;
    // Evidence adds up; "design" is the generic fallback, so any other task gets a bonus.
    const weight = hits.reduce((n, kw) => n + keywordWeight(kw), 0) + (task.id === 'design' ? 0 : 1);
    if (!best || weight > best.weight) best = { task, weight, keyword: hits.sort((a, b) => b.length - a.length)[0] };
  }
  return best;
}

function decideSize(text, task, tasksDoc) {
  const micro = tasksDoc.micro_signals.filter((s) => matches(text, s));
  const major = tasksDoc.major_signals.filter((s) => matches(text, s));
  const words = text.split(/\s+/).filter(Boolean).length;
  if (major.length) return { size: 'major', reason: `major-scope signal ${major.map((m) => `"${m}"`).join(', ')}` };
  if (micro.length && words <= 30 && ['design', 'refine', 'quick'].includes(task.id)) {
    return { size: 'micro', reason: `small, local change (${micro.map((m) => `"${m}"`).join(', ')})` };
  }
  return { size: task.size, reason: `default size for ${task.id} tasks` };
}

function decideIntensity(text, category, override) {
  const { min, max } = category.intensity;
  const adjustments = [];
  let raw = category.intensity.default;
  const up = UP_SIGNALS.filter((s) => matches(text, s));
  const down = DOWN_SIGNALS.filter((s) => matches(text, s));
  // Mood words ("cinematic", "luxury") raise intensity by at most one step;
  // only words that name an experimental medium may push further.
  const strong = up.length > 0 && STRONG_UP.some((s) => matches(text, s));
  const delta = Math.max(-2, Math.min(strong ? 2 : 1, up.length - down.length));
  if (up.length) adjustments.push(`+ ${up.map((s) => `"${s}"`).join(', ')}`);
  if (down.length) adjustments.push(`− ${down.map((s) => `"${s}"`).join(', ')}`);
  raw += delta;
  const flags = [];
  let value = Math.max(min, Math.min(max, raw));
  if (raw > max || (up.length && down.length)) {
    flags.push('intensity-conflict');
  }
  if (override !== undefined && override !== null) {
    const requested = Number(override);
    if (requested > max) flags.push('intensity-override-exceeds-category');
    value = Math.max(0, Math.min(5, requested));
    adjustments.push(`explicit override ${requested}`);
  }
  return { value, label: INTENSITY_LABELS[value], range: [min, max], adjustments, flags };
}

const FALLBACK_DISCIPLINES = ['disciplines/accessibility', 'disciplines/typography', 'disciplines/composition-hierarchy', 'disciplines/interaction-design', 'disciplines/color'];

const TYPE_QUOTA = {
  micro: { discipline: 1, methodology: 0, motion: 0, technique: 0, style: 0 },
  small: { discipline: 2, methodology: 1, motion: 1, technique: 1, style: 1 },
  standard: { discipline: 4, methodology: 2, motion: 2, technique: 2, style: 2 },
  major: { discipline: 5, methodology: 3, motion: 3, technique: 2, style: 3 },
};

function styleQuota(intensity, size) {
  const byIntensity = intensity >= 4 ? 3 : intensity === 3 ? 2 : intensity === 2 ? 1 : 0;
  return Math.min(byIntensity, TYPE_QUOTA[size].style);
}

function inRange(intensity, range) {
  return !range || (intensity >= range[0] && intensity <= range[1]);
}

/** Score every candidate module; returns selected and excluded lists with reasons. */
function selectModules(ctx) {
  const { index, text, category, task, size, intensity, motionProfiles } = ctx;
  const profileModules = category ? (motionProfiles?.[category.motion_profile] ?? []) : [];
  // Keep one slot for the reduced-motion companion when motion may be loaded.
  const maxModules = ctx.maxModules - (size !== 'micro' && intensity.value >= 2 ? 1 : 0);
  const selected = [];
  const excluded = [];
  const warnings = [];
  const byId = new Map(index.modules.map((m) => [m.id, m]));
  const add = (m, reason) => {
    if (!m || selected.some((s) => s.id === m.id)) return;
    selected.push({ id: m.id, type: m.type, title: m.title, summary: m.summary, path: m.path, tokens: m.tokens, reason });
  };

  add(byId.get(task.workflow), `workflow for "${task.id}" tasks`);
  if (size === 'standard' || size === 'major') add(byId.get('core/principles'), 'design principles that govern every decision');
  if (task.id === 'explore' || task.id === 'initialize') add(byId.get('core/intensity-model'), 'calibrates how far the creative direction may go');
  if (['explore', 'review', 'audit', 'redesign'].includes(task.id) && (size === 'standard' || size === 'major'))
    add(byId.get('core/quality-levels'), 'sets the quality target separately from intensity');
  const uiWork = !['motion-production', 'discover-resources', 'refresh-resources', 'learn-technique'].includes(task.id);
  if (uiWork && (size === 'standard' || size === 'major')) add(byId.get('disciplines/accessibility'), 'accessibility is non-negotiable on every interface task');
  const transactional = (ctx.surfaces ?? []).find((x) => ['checkout', 'forms', 'onboarding', 'settings'].includes(x.surface));
  if (uiWork && transactional && size !== 'micro')
    add(byId.get('disciplines/interaction-design'), `${transactional.name.toLowerCase()} surface: states, validation and error recovery`);
  if (uiWork && (ctx.surfaces ?? []).length > 1 && size !== 'micro') add(byId.get('core/intensity-model'), 'several surfaces at different intensities');
  const creative = ['design', 'explore', 'redesign', 'motion-production'].includes(task.id);
  if (creative && intensity.value >= 3 && (size === 'standard' || size === 'major'))
    add(byId.get('methodologies/art-direction'), 'art direction before decoration at expressive intensity');

  const candidates = [];
  const suggestions = [];
  for (const m of index.modules) {
    if (!['discipline', 'methodology', 'motion', 'technique', 'style'].includes(m.type)) continue;
    const hits = m.keywords.filter((k) => matches(text, k));
    const explicit = hits.length > 0;
    const avoided = category && m.avoid.includes(category.id);
    if (avoided) {
      if (explicit)
        warnings.push(`"${hits[0]}" suggests ${m.title}, which is usually inappropriate for ${withArticle(category.name.toLowerCase())}: discuss the trade-off before using it.`);
      excluded.push({ id: m.id, reason: `avoided for ${category?.id}` });
      continue;
    }
    if (!inRange(intensity.value, m.intensity) && !(explicit && intensity.value >= m.intensity[0] - 1)) {
      excluded.push({ id: m.id, reason: `intensity ${intensity.value} outside ${m.intensity.join('–')}` });
      continue;
    }
    let score = 0;
    const reasons = [];
    if (explicit) {
      score += 4 + hits.length;
      reasons.push(
        `brief mentions ${hits
          .slice(0, 2)
          .map((h) => `"${h}"`)
          .join(', ')}`,
      );
    }
    const priority = (category ? category.disciplines : FALLBACK_DISCIPLINES).indexOf(m.id);
    if (priority >= 0) {
      score += 5 - priority * 0.5;
      reasons.push(category ? `priority discipline for ${category.id}` : 'universal discipline (no category inferred)');
    }
    if (category && (m.categories.includes(category.id) || m.categories.includes('all'))) {
      score += 1;
      if (!reasons.length) reasons.push(`suited to ${category.id}`);
    }
    const fitsCategory = !category || m.categories.includes(category.id) || m.categories.includes('all');
    if (m.type === 'motion' && !explicit && !fitsCategory) continue;
    if (profileModules.includes(m.id) && fitsCategory) {
      score += 1.5;
      reasons.push(`carries the ${category.motion_profile} motion profile`);
    }
    if (m.tasks.includes(task.id)) {
      score += 2.5;
      reasons.push(`serves ${task.id} tasks`);
    } else if (m.tasks.includes('all')) {
      score += 0.5;
    }
    // Styles and techniques are decoration-capable: they need either an
    // explicit request or a creative task at sufficient intensity.
    if ((m.type === 'style' || m.type === 'technique') && !explicit) {
      const creativeTask = ['design', 'explore', 'redesign', 'motion', 'motion-production', 'design-system'].includes(task.id);
      if (!creativeTask || intensity.value < 3 || !category || !m.categories.includes(category.id)) continue;
      // Not loaded: offered as candidates for the art-direction stage (progressive disclosure).
      const words = new Set(`${m.summary} ${m.keywords.join(' ')}`.toLowerCase().match(/[a-z]{4,}/g) ?? []);
      const overlap = (text.match(/[a-z]{4,}/g) ?? []).filter((w) => !STOPWORDS.has(w) && (words.has(w) || words.has(w.replace(/s$/, '')))).length;
      const centre = Math.abs((m.intensity[0] + m.intensity[1]) / 2 - intensity.value);
      suggestions.push({ id: m.id, title: m.title, summary: m.summary, cost: m.cost, rank: overlap * 2 + (m.categories[0] === category.id ? 1 : 0) - centre * 0.5 });
      if (score <= 1) continue;
      reasons.push(`fits ${category.id} at intensity ${intensity.value}`);
    }
    if (m.type === 'motion' && !explicit && !m.tasks.includes(task.id)) {
      const motionTask = ['motion', 'motion-production'].includes(task.id);
      if (!motionTask && !(category && m.categories.includes(category.id))) continue;
    }
    if (score <= 1) continue;
    candidates.push({ m, score, reasons, explicit });
  }

  candidates.sort((a, b) => b.score - a.score || a.m.id.localeCompare(b.m.id));
  const quota = { ...TYPE_QUOTA[size], style: styleQuota(intensity.value, size) };
  const used = { discipline: 0, methodology: 0, motion: 0, technique: 0, style: 0 };
  const firstOfType = new Set();
  const ordered = [];
  for (const c of candidates) {
    if (!firstOfType.has(c.m.type) && quota[c.m.type] > 0) {
      firstOfType.add(c.m.type);
      ordered.push(c);
    }
  }
  for (const c of candidates) if (!ordered.includes(c)) ordered.push(c);
  for (const c of ordered) {
    if (selected.length >= maxModules) break;
    const type = c.m.type;
    // Explicit mentions may exceed the type quota by one (the user asked).
    const limit = quota[type] + (c.explicit ? 1 : 0);
    if (used[type] >= limit) continue;
    used[type]++;
    add(c.m, c.reasons.join('; '));
    for (const req of c.m.requires) add(byId.get(req), `required by ${c.m.id}`);
  }
  if (size !== 'micro' && intensity.value >= 2 && selected.some((s) => s.type === 'motion')) {
    add(byId.get('motion/reduced-motion'), 'every motion decision needs a reduced-motion counterpart');
  }
  suggestions.sort((a, b) => b.rank - a.rank || a.id.localeCompare(b.id));
  for (const x of suggestions) delete x.rank;
  const loaded = new Set(selected.map((m) => m.id));
  return { selected, excluded, warnings, suggestions: suggestions.filter((x) => !loaded.has(x.id)).slice(0, 5) };
}

/** Choose resources by fit, then keep one per functional role. */
export function selectResources(resources, ctx) {
  const { text, category, intensity, task, selectedIds, frameworks } = ctx;
  const keywordPool = new Set();
  for (const id of selectedIds) for (const part of id.split('/').pop().split('-')) keywordPool.add(part);
  const scored = [];
  for (const r of resources) {
    if (category && (r.avoid_categories ?? []).includes(category.id)) continue;
    const named = matches(text, r.name.toLowerCase()) || (r.packages ?? []).some((p) => text.includes(p.toLowerCase()));
    const fitsCategory = !category || r.categories.includes(category.id) || r.categories.includes('all');
    if (!fitsCategory && !named) continue;
    if (!inRange(intensity.value, r.intensity) && !named) continue;
    if (frameworks.length && !r.frameworks.includes('any') && !r.frameworks.some((f) => frameworks.includes(f)) && !named) continue;
    let score = named ? 5 : 1;
    const techniqueHits = r.techniques.filter((t) => matches(text, t) || t.split(/[\s-]+/).some((w) => keywordPool.has(w)));
    score += Math.min(3, techniqueHits.length);
    if (task.id === 'motion-production' && ['capture', 'encoding', 'audio'].includes(r.role)) score += 3;
    if (['guidance', 'prompts', 'discovery'].includes(r.role)) score -= 1.5;
    if (r.provenance.status === 'unverified') score -= 1;
    // Prefer resources you can freely use and redistribute when fit is otherwise equal.
    // Applies to code you would copy into the project (copy-paste or registry), not to npm dependencies.
    if (r.license.spdx === null && ['copy-paste', 'registry'].includes(r.distribution) && !named) score -= 1;
    scored.push({ r, score, techniqueHits, named });
  }
  scored.sort((a, b) => b.score - a.score || a.r.id.localeCompare(b.r.id));
  const byRole = new Map();
  for (const s of scored) {
    if (s.score < 1.5) continue;
    const role = s.r.role ?? s.r.id;
    if (!byRole.has(role)) byRole.set(role, { primary: s, alternatives: [] });
    else byRole.get(role).alternatives.push(s.r.id);
  }
  const picked = [...byRole.values()].slice(0, 5);
  return picked.map(({ primary, alternatives }) => ({
    id: primary.r.id,
    name: primary.r.name,
    role: primary.r.role ?? null,
    license: primary.r.license.spdx ?? (primary.r.distribution === 'native-api' ? 'web standard' : 'non-OSI license'),
    restrictions: primary.r.license.restrictions,
    cost: primary.r.performance.cost,
    reason: primary.named
      ? 'named in the brief'
      : primary.techniqueHits.length
        ? `covers ${primary.techniqueHits.slice(0, 3).join(', ')}`
        : `fits ${category?.id ?? 'this project'} at intensity ${intensity.value}`,
    tradeoff: primary.r.performance.notes,
    alternatives: alternatives.slice(0, 3),
  }));
}

function pickPrompt(index, task, category, text) {
  const prompts = index.modules.filter((m) => m.type === 'prompt');
  const score = (m) => {
    let s = m.tasks.includes(task.id) ? 2 : 0;
    if (m.tasks[0] === task.id) s += 1;
    if (category && m.categories[0] === category.id) s += 1.5;
    else if (category && m.categories.includes(category.id)) s += 1;
    else if (m.categories.includes('all')) s += 0.5;
    // Words of the pattern name in the brief ("dashboard", "showcase", "3d") are direct evidence.
    s += m.id
      .split('/')
      .pop()
      .split('-')
      .filter((w) => w.length > 2 && matches(text, w)).length;
    return s;
  };
  const best = prompts.map((m) => ({ m, s: score(m) })).sort((a, b) => b.s - a.s || a.m.id.localeCompare(b.m.id))[0];
  return best && best.s >= 2 ? best.m.id : null;
}

/**
 * Route a brief. Options: profile (from detect), task, category, size,
 * intensity (explicit overrides), root (engine root, for tests).
 */
export function route(brief, options = {}) {
  const root = options.root ?? ROOT;
  const { categories, tasksDoc, motionProfiles } = loadTaxonomy(root);
  const index = options.index ?? getIndex(root);
  const text = ` ${String(brief ?? '').toLowerCase()} `;
  const profile = options.profile ?? null;
  const warnings = [];
  const flags = [];

  // Category
  // Screen words only describe parts of a larger project when several screens are named.
  const namedSurfaces = loadSurfaces(root).filter((x) => x.keywords.some((k) => matches(text, k)));
  const surfaceTerms = namedSurfaces.length >= 2 ? namedSurfaces.flatMap((x) => x.keywords).filter((k) => matches(text, k)) : [];
  const cat = classifyCategory(text, profile, categories, surfaceTerms);
  let category = null;
  let categoryConfidence = cat.confidence;
  if (options.category) {
    category = categories.find((c) => c.id === options.category);
    if (!category) throw new Error(`unknown category "${options.category}"`);
    categoryConfidence = 1;
  } else if (cat.top.score > 0) {
    category = categories.find((c) => c.id === cat.top.id);
  } else if (profile?.category_hint) {
    category = categories.find((c) => c.id === profile.category_hint) ?? null;
    categoryConfidence = 0.4;
  }
  let inferred = null;
  if (!category) {
    // No keyword evidence: fall back to term similarity, with low confidence.
    const [best, next] = similarCategories(text, categories);
    if (best && best.score >= 0.12 && best.score - (next?.score ?? 0) >= 0.02) {
      category = categories.find((c) => c.id === best.id);
      categoryConfidence = Number(Math.min(0.35, best.score).toFixed(2));
      inferred = best;
      flags.push('inferred-category', 'low-confidence');
      warnings.push(`Category inferred from related terms (${best.shared.slice(0, 5).join(', ')}), not keywords; confirm with the user.`);
    }
  }
  if (!category) {
    flags.push('low-confidence');
    warnings.push('No project category could be inferred. Run "creative detect" in the project or pass --category; using conservative defaults (intensity 2).');
  } else if (cat.ambiguous && !options.category) {
    flags.push('ambiguous-category');
    if (cat.alternates[0]) warnings.push(`Category is ambiguous between ${category.id} and ${cat.alternates[0].id}; confirm with the user if the difference matters.`);
  }

  // Task and size
  let taskMatch = classifyTask(text, tasksDoc);
  let task = options.task ? tasksDoc.tasks.find((t) => t.id === options.task) : taskMatch?.task;
  if (options.task && !task) throw new Error(`unknown task "${options.task}"`);
  if (!task) {
    const looksMicro = tasksDoc.micro_signals.some((sig) => matches(text, sig)) || text.trim().split(/\s+/).length <= 6;
    task = tasksDoc.tasks.find((t) => t.id === (category || !looksMicro ? 'design' : 'quick'));
    taskMatch = null;
    if (!category) flags.includes('low-confidence') || flags.push('low-confidence');
  }
  let { size, reason: sizeReason } = options.size ? { size: options.size, reason: 'explicit' } : decideSize(text, task, tasksDoc);
  if (size === 'micro' && task.id !== 'quick' && !options.task) task = tasksDoc.tasks.find((t) => t.id === 'quick');
  if (!tasksDoc.sizes[size]) throw new Error(`unknown size "${size}"`);

  // Intensity
  const fallbackCategory = { intensity: { default: 2, min: 0, max: 5 } };
  const intensity = decideIntensity(text, category ?? fallbackCategory, options.intensity);
  flags.push(...intensity.flags);
  if (intensity.flags.includes('intensity-conflict') && category) {
    warnings.push(
      `The brief asks for more spectacle than ${withArticle(category.name.toLowerCase())} usually supports (range ${intensity.range.join('–')}). Holding at ${intensity.value}; contain any expressive moment to a non-critical surface.`,
    );
  }

  // Surfaces: per-screen intensity inside one project.
  const surfaceDefs = loadSurfaces(root);
  let surfaces = classifySurfaces(text, {
    surfaces: surfaceDefs,
    matches,
    up: UP_SIGNALS,
    down: DOWN_SIGNALS,
    strongUp: STRONG_UP,
    categoryRange: category ? [category.intensity.min, category.intensity.max] : null,
    categoryDefault: category?.intensity.default,
  });
  if (!surfaces.length && profile) surfaces = surfacesFromProfile(profile, surfaceDefs);
  if (surfaces.length && options.intensity === undefined) {
    const lead = surfaces.length === 1 ? surfaces[0] : surfaces.reduce((a, b) => (b.intensity > a.intensity ? b : a));
    if (lead.intensity !== intensity.value || surfaces.length > 1) {
      intensity.value = lead.intensity;
      intensity.label = INTENSITY_LABELS[lead.intensity];
      intensity.adjustments.push(surfaces.length === 1 ? `surface: ${lead.name.toLowerCase()} (${lead.range.join('–')})` : `highest of ${surfaces.length} surfaces`);
    }
    if (surfaces.length > 1) {
      flags.push('multi-surface');
      warnings.push(
        `Several surfaces with different intensities: ${surfaces.map((x) => `${x.surface} ${x.intensity}`).join(', ')}. Apply each surface's level to its own screens; expressive modules below serve the highest.`,
      );
    }
  }

  // Categories: the project can belong to several.
  const categoryList = [];
  if (category) categoryList.push({ id: category.id, score: 1 });
  for (const a of cat.alternates)
    if (a.score >= cat.top.score * 0.5 && !categoryList.some((c) => c.id === a.id)) categoryList.push({ id: a.id, score: Number((a.score / (cat.top.score || 1)).toFixed(2)) });
  for (const x of surfaces) if (x.category && !categoryList.some((c) => c.id === x.category)) categoryList.push({ id: x.category, score: 0.5, via: `surface ${x.surface}` });

  const maxModules = tasksDoc.sizes[size].max_modules;
  const { selected, excluded, suggestions, warnings: moduleWarnings } = selectModules({ index, text, category, task, size, intensity, maxModules, motionProfiles, surfaces });
  warnings.push(...moduleWarnings);

  const frameworks = profile?.frameworks?.length ? profile.frameworks : frameworksInBrief(text);
  const resources =
    size === 'micro'
      ? []
      : selectResources(options.resources ?? loadResources(root), {
          text,
          category,
          intensity,
          task,
          selectedIds: selected.map((m) => m.id),
          frameworks,
        });

  return {
    brief: String(brief ?? '').trim(),
    category: category
      ? {
          id: category.id,
          name: category.name,
          confidence: categoryConfidence,
          evidence: inferred ? inferred.shared.slice(0, 6).map((t) => `similar: ${t}`) : cat.top.id === category.id ? cat.top.evidence : [],
          alternates: cat.alternates.map((a) => a.id),
        }
      : null,
    categories: categoryList,
    surfaces,
    questions: clarifyingQuestions(text, { category, inferred, surfaces, flags }),
    task: { id: task.id, workflow: task.workflow, matched: taskMatch?.keyword ?? null },
    size,
    size_reason: sizeReason,
    process: tasksDoc.sizes[size].process,
    intensity,
    motion_profile: category?.motion_profile ?? 'functional',
    priorities: category?.priorities ?? [],
    acceptance: category?.acceptance ?? [],
    modules: selected,
    excluded: excluded.slice(0, 12),
    technique_candidates: size === 'micro' ? [] : suggestions,
    resources,
    prompt_pattern: size === 'micro' ? null : pickPrompt(index, task, category, text),
    token_budget: selected.reduce((n, m) => n + (m.tokens ?? 0), 0),
    flags: [...new Set(flags)],
    warnings,
  };
}

const FORMAT_WORDS = [
  'site',
  'website',
  'page',
  'app',
  'dashboard',
  'screen',
  'video',
  'film',
  'loop',
  'deck',
  'poster',
  'flow',
  'form',
  'interface',
  'ui',
  'component',
  'shop',
  'store',
  'portal',
  'tool',
  'kiosk',
  'display',
  'installation',
];
const AUDIENCE_WORDS = /\b(for|used by|users|audience|customers|visitors|attendees|staff|clinicians|students|children|teams?)\b/;

/** Questions worth asking when the route is unsure. Deterministic and short. */
export function clarifyingQuestions(text, { category, inferred, surfaces, flags }) {
  const q = [];
  if (!flags.includes('low-confidence') && !flags.includes('ambiguous-category')) return q;
  if (!FORMAT_WORDS.some((w) => matches(text, w))) q.push('What are we making: a website, an app, a dashboard, a screen display, a video, or something else?');
  if (!AUDIENCE_WORDS.test(text)) q.push('Who will use it, and in what situation (glancing, reading closely, acting under time pressure)?');
  if (!category || inferred) q.push('Is there an existing brand or visual identity to work from, or should we establish one?');
  if (!surfaces.length && q.length < 3) q.push('Which screens or moments matter most, and should any of them be more expressive than the rest?');
  return q.slice(0, 3);
}

/** Human-readable rendering of a route result. */
export function formatRoute(r) {
  const lines = [];
  const cat = r.category ? `${r.category.name} (${r.category.id}, confidence ${r.category.confidence})` : 'unknown — conservative defaults';
  lines.push(`Category   ${cat}`);
  if (r.category?.evidence?.length) lines.push(`           evidence: ${r.category.evidence.slice(0, 5).join(', ')}`);
  if (r.category?.alternates?.length) lines.push(`           alternates: ${r.category.alternates.join(', ')}`);
  if (r.categories?.length > 1)
    lines.push(
      `           also: ${r.categories
        .slice(1)
        .map((c) => `${c.id}${c.via ? ` (${c.via})` : ''}`)
        .join(', ')}`,
    );
  lines.push(`Task       ${r.task.id} → ${r.task.workflow}`);
  lines.push(`Size       ${r.size} (${r.size_reason})`);
  lines.push(`Process    ${r.process.join(' → ')}`);
  lines.push(
    `Intensity  ${r.intensity.value}/5 ${r.intensity.label} (range ${r.intensity.range.join('–')}${r.intensity.adjustments.length ? `; ${r.intensity.adjustments.join(' ')}` : ''})`,
  );
  if (r.surfaces?.length) {
    lines.push('Surfaces');
    for (const x of r.surfaces) lines.push(`  ${x.surface.padEnd(13)} ${x.intensity}/5 (range ${x.range.join('–')}) ${x.evidence.join(' ')}`);
  }
  if (r.questions?.length) {
    lines.push('Ask first');
    for (const q of r.questions) lines.push(`  ? ${q}`);
  }
  lines.push('');
  lines.push(`Load these modules (~${r.token_budget} tokens):`);
  for (const m of r.modules) lines.push(`  • ${m.path}\n      ${m.reason}`);
  if (r.technique_candidates?.length) {
    lines.push('', 'Techniques to consider during art direction (not loaded; open only if the direction calls for them):');
    for (const t of r.technique_candidates) lines.push(`  ◦ ${t.id} [cost ${t.cost}] — ${t.summary}`);
  }
  if (r.resources.length) {
    lines.push('');
    lines.push('Resources:');
    for (const res of r.resources) {
      lines.push(`  • ${res.name} [${res.license}] — ${res.reason}`);
      if (res.tradeoff) lines.push(`      trade-off: ${res.tradeoff}`);
      if (res.alternatives.length) lines.push(`      alternatives: ${res.alternatives.join(', ')}`);
    }
  }
  if (r.prompt_pattern) lines.push('', `Prompt pattern: ${r.prompt_pattern}  (creative prompt ${r.prompt_pattern.split('/').pop()} "<brief>")`);
  if (r.acceptance.length && r.size !== 'micro') {
    lines.push('', 'Acceptance criteria:');
    for (const a of r.acceptance) lines.push(`  - ${a}`);
  }
  if (r.warnings.length) {
    lines.push('', 'Warnings:');
    for (const w of r.warnings) lines.push(`  ! ${w}`);
  }
  return lines.join('\n');
}
