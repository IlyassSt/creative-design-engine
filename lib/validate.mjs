import fs from 'node:fs';
import path from 'node:path';
import { loadModules } from './knowledge.mjs';
import { parseFrontmatter } from './frontmatter.mjs';
import {
  TYPE_BY_DIR,
  TYPE_RULES,
  COMMON_REQUIRED,
  COSTS,
  FILLER_TERMS,
  MAX_FILLER,
  SUMMARY_MAX,
  ROLES,
  MATERIALS,
  RISKS,
  COMPOSITIONS,
  MOTION_LANGUAGES,
  SOURCE_KINDS,
  SOURCE_RE,
  VERIFICATION,
} from './schema.mjs';
import { validateAgainstSchema } from './jsonschema.mjs';
import { ROOT, toPosix } from './paths.mjs';

const isStringArray = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Validate SKILL.md against the Agent Skills specification (agentskills.io). */
export function validateSkillManifest(root, report) {
  const file = path.join(root, 'SKILL.md');
  if (!fs.existsSync(file)) return report.error('SKILL.md', 'missing SKILL.md');
  const source = fs.readFileSync(file, 'utf8');
  let parsed;
  try {
    parsed = parseFrontmatter(source);
  } catch (e) {
    return report.error('SKILL.md', e.message);
  }
  const { data, body } = parsed;
  const allowed = ['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'];
  for (const key of Object.keys(data)) if (!allowed.includes(key)) report.error('SKILL.md', `frontmatter key "${key}" is not in the Agent Skills spec`);
  if (typeof data.name !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.name) || data.name.length > 64)
    report.error('SKILL.md', 'name must be 1-64 chars of lowercase letters, digits and single hyphens');
  if (typeof data.description !== 'string' || data.description.length < 1 || data.description.length > 1024) report.error('SKILL.md', 'description must be 1-1024 characters');
  if (typeof data.compatibility === 'string' && data.compatibility.length > 500) report.error('SKILL.md', 'compatibility must be at most 500 characters');
  const lines = source.split('\n').length;
  if (lines > 500) report.error('SKILL.md', `SKILL.md has ${lines} lines; the spec recommends under 500`);
  if (Buffer.byteLength(body) > 20000) report.error('SKILL.md', 'SKILL.md body exceeds ~5000 tokens; move detail into modules');
}

function checkPattern(d, where, report) {
  if (d.composition !== undefined && !COMPOSITIONS.includes(d.composition)) report.error(where, `composition must be one of ${COMPOSITIONS.join(', ')}`);
  if (d.motion_language !== undefined && !MOTION_LANGUAGES.includes(d.motion_language)) report.error(where, `motion_language must be one of ${MOTION_LANGUAGES.join(', ')}`);
  for (const key of ['uses', 'stack']) if (d[key] !== undefined && !isStringArray(d[key])) report.error(where, `${key} must be an array`);
  for (const key of ['typography', 'assets', 'tradeoff'])
    if (d[key] !== undefined && (typeof d[key] !== 'string' || d[key].length < 20 || d[key].length > 200)) report.error(where, `${key} must be a 20-200 character sentence`);
  if (d.verification !== undefined && !Object.hasOwn(VERIFICATION, d.verification)) report.error(where, `verification must be one of ${Object.keys(VERIFICATION).join(', ')}`);
  if (d.sources === undefined) return;
  if (!isStringArray(d.sources) || d.sources.length === 0) return report.error(where, 'sources must list at least one "kind|reference|license|YYYY-MM-DD" entry');
  const kinds = [];
  for (const s of d.sources) {
    const m = SOURCE_RE.exec(s);
    if (!m) report.error(where, `source "${s}" must be "kind|reference|license|YYYY-MM-DD" with kind in ${SOURCE_KINDS.join(', ')}`);
    else kinds.push(m[1]);
  }
  const allowed = VERIFICATION[d.verification];
  if (allowed && kinds.length && !kinds.some((k) => allowed.includes(k))) report.error(where, `verification "${d.verification}" needs a source of kind ${allowed.join(' or ')}`);
}

function checkModule(m, ctx, report) {
  const where = m.path;
  if (m.error) return report.error(where, m.error.message);
  const d = m.data;
  for (const key of COMMON_REQUIRED) if (d[key] === undefined) report.error(where, `missing required frontmatter "${key}"`);
  const expectedType = TYPE_BY_DIR[m.dir];
  if (d.id !== m.expectedId) report.error(where, `id "${d.id}" must equal its path "${m.expectedId}"`);
  if (d.type !== expectedType) report.error(where, `type "${d.type}" must be "${expectedType}" for files in ${m.dir}/`);
  if (typeof d.summary === 'string' && d.summary.length > SUMMARY_MAX) report.error(where, `summary is ${d.summary.length} chars (max ${SUMMARY_MAX})`);
  if (d.related !== undefined && !isStringArray(d.related)) report.error(where, 'related must be an array of module ids');

  const rules = TYPE_RULES[expectedType];
  if (!rules) return;
  for (const key of rules.frontmatter) if (d[key] === undefined) report.error(where, `missing frontmatter "${key}" required for ${expectedType} modules`);

  for (const key of ['categories', 'avoid']) {
    if (d[key] === undefined) continue;
    if (!isStringArray(d[key])) report.error(where, `${key} must be an array`);
    else for (const c of d[key]) if (c !== 'all' && !ctx.categories.has(c)) report.error(where, `unknown category "${c}" in ${key}`);
  }
  if (isStringArray(d.categories) && isStringArray(d.avoid)) {
    const clash = d.categories.filter((c) => d.avoid.includes(c));
    if (clash.length) report.error(where, `categories and avoid overlap: ${clash.join(', ')}`);
  }
  if (d.tasks !== undefined) {
    if (!isStringArray(d.tasks)) report.error(where, 'tasks must be an array');
    else for (const t of d.tasks) if (t !== 'all' && !ctx.tasks.has(t)) report.error(where, `unknown task "${t}"`);
  }
  if (d.intensity !== undefined) {
    const ok = Array.isArray(d.intensity) && d.intensity.length === 2 && d.intensity.every((n) => Number.isInteger(n) && n >= 0 && n <= 5) && d.intensity[0] <= d.intensity[1];
    if (!ok) report.error(where, 'intensity must be [min, max] integers within 0-5');
  }
  if (d.cost !== undefined && !COSTS.includes(d.cost)) report.error(where, `cost must be one of ${COSTS.join(', ')}`);
  if (d.role !== undefined && !ROLES.includes(d.role)) report.error(where, `role must be one of ${ROLES.join(', ')}`);
  if (d.material !== undefined && (!isStringArray(d.material) || d.material.some((x) => !MATERIALS.includes(x))))
    report.error(where, `material must list values from ${MATERIALS.join(', ')}`);
  if (d.a11y_risk !== undefined && !RISKS.includes(d.a11y_risk)) report.error(where, `a11y_risk must be one of ${RISKS.join(', ')}`);
  if (d.conflicts !== undefined) {
    if (!isStringArray(d.conflicts)) report.error(where, 'conflicts must be an array');
  }
  if (d.keywords !== undefined && (!isStringArray(d.keywords) || d.keywords.length < 3)) report.error(where, 'keywords must list at least 3 strings');
  if (expectedType === 'workflow' && d.size !== undefined && !ctx.sizes.has(d.size)) report.error(where, `unknown size "${d.size}"`);
  if (expectedType === 'prompt' && d.parameters !== undefined && !isStringArray(d.parameters)) report.error(where, 'parameters must be an array');
  if (expectedType === 'pattern') checkPattern(d, where, report);

  // Substance: required sections with real content.
  const headings = m.sections.map((s) => ({ ...s, key: s.heading.toLowerCase() }));
  for (const required of rules.sections) {
    const section = headings.find((s) => s.key.startsWith(required.toLowerCase()));
    if (!section) {
      report.error(where, `missing required section "## ${required}"`);
      continue;
    }
    const text = section.content.replace(/\s+/g, ' ').trim();
    if (text.length < rules.minSection) report.error(where, `section "${required}" has ${text.length} chars of content (min ${rules.minSection})`);
  }
  const bodyText = m.body.replace(/\s+/g, ' ').trim();
  if (bodyText.length < rules.minBody) report.error(where, `body has ${bodyText.length} chars (min ${rules.minBody})`);
  if (/\b(TODO|TBD|lorem ipsum|coming soon)\b/i.test(m.body)) report.error(where, 'contains placeholder text (TODO/TBD/lorem ipsum/coming soon)');

  const lower = m.body.toLowerCase();
  const filler = FILLER_TERMS.reduce((n, term) => n + (lower.split(term).length - 1), 0);
  if (filler > MAX_FILLER) report.error(where, `uses filler vocabulary ${filler} times (max ${MAX_FILLER}); replace adjectives with design reasoning`);

  // Prompt templates: every {{param}} used must be declared and vice versa.
  if (expectedType === 'prompt' && isStringArray(d.parameters)) {
    const used = new Set([...m.body.matchAll(/\{\{\s*([a-z_]+)\s*\}\}/g)].map((x) => x[1]));
    for (const p of used) if (!d.parameters.includes(p) && !ctx.builtinParams.has(p)) report.error(where, `template uses undeclared parameter {{${p}}}`);
    for (const p of d.parameters) if (!used.has(p)) report.warn(where, `declared parameter "${p}" is never used`);
  }
}

function checkLinks(root, files, ids, report) {
  for (const rel of files) {
    const source = fs.readFileSync(path.join(root, rel), 'utf8');
    const dir = path.dirname(path.join(root, rel));
    let inFence = false;
    source.split('\n').forEach((line, i) => {
      if (/^(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return;
      line = line.replace(/`[^`]*`/g, '');
      for (const match of line.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
        const target = match[1];
        if (/^(https?:|mailto:|#|data:)/.test(target)) continue;
        const clean = decodeURIComponent(target.split('#')[0]);
        if (!clean) continue;
        if (!fs.existsSync(path.resolve(dir, clean))) report.error(`${rel}:${i + 1}`, `broken link "${target}"`);
      }
      for (const match of line.matchAll(/\[\[([a-z0-9/_-]+)\]\]/g)) {
        if (!ids.has(match[1])) report.error(`${rel}:${i + 1}`, `unknown module reference [[${match[1]}]]`);
      }
    });
  }
}

function listFiles(root, rel, ext) {
  const dir = path.join(root, rel);
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'test-results', 'render-output', '.creative-cache', 'fixtures'].includes(entry.name)) continue;
    const childRel = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...listFiles(root, childRel, ext));
    else if (entry.name.endsWith(ext)) out.push(toPosix(childRel));
  }
  return out;
}

export function validateResources(root, report) {
  const schema = readJson(path.join(root, 'resources/schema.json'));
  const catalogDir = path.join(root, 'resources/catalog');
  const ids = new Set();
  const files = fs.existsSync(catalogDir)
    ? fs
        .readdirSync(catalogDir)
        .filter((f) => f.endsWith('.json'))
        .sort()
    : [];
  const resources = [];
  for (const file of files) {
    const where = `resources/catalog/${file}`;
    let data;
    try {
      data = readJson(path.join(catalogDir, file));
    } catch (e) {
      report.error(where, `invalid JSON: ${e.message}`);
      continue;
    }
    for (const err of validateAgainstSchema(data, schema)) report.error(where, err);
    if (data.id && `${data.id}.json` !== file) report.error(where, `id "${data.id}" must match file name`);
    if (ids.has(data.id)) report.error(where, `duplicate resource id "${data.id}"`);
    ids.add(data.id);
    resources.push(data);
  }
  for (const r of resources) {
    for (const other of [...(r.conflicts_with ?? []), ...(r.alternatives ?? [])]) {
      if (!ids.has(other)) report.error(`resources/catalog/${r.id}.json`, `references unknown resource "${other}"`);
    }
  }
  return resources;
}

export function validateRepository(root = ROOT) {
  const errors = [];
  const warnings = [];
  const report = {
    error: (where, message) => errors.push({ where, message }),
    warn: (where, message) => warnings.push({ where, message }),
  };

  validateSkillManifest(root, report);

  const categories = readJson(path.join(root, 'intelligence/categories.json')).categories;
  const tasksDoc = readJson(path.join(root, 'intelligence/tasks.json'));
  const ctx = {
    categories: new Set(categories.map((c) => c.id)),
    tasks: new Set(tasksDoc.tasks.map((t) => t.id)),
    sizes: new Set(Object.keys(tasksDoc.sizes)),
    builtinParams: new Set([
      'brief',
      'category',
      'category_name',
      'intensity',
      'intensity_label',
      'priorities',
      'acceptance',
      'techniques',
      'motion_profile',
      'stack',
      'constraints',
      'size',
      'disciplines',
      'resources',
    ]),
  };

  const modules = loadModules(root);
  const ids = new Map();
  for (const m of modules) {
    checkModule(m, ctx, report);
    if (m.data?.id) {
      if (ids.has(m.data.id)) report.error(m.path, `duplicate id "${m.data.id}" (also in ${ids.get(m.data.id)})`);
      ids.set(m.data.id, m.path);
    }
  }
  const idSet = new Set(ids.keys());
  for (const m of modules) {
    if (!m.data) continue;
    for (const key of ['related', 'requires', 'conflicts', 'uses']) {
      for (const ref of m.data[key] ?? []) if (!idSet.has(ref)) report.error(m.path, `${key} references unknown module "${ref}"`);
    }
  }

  // Category and task references into the module graph.
  for (const c of categories) for (const d of c.disciplines) if (!idSet.has(d)) report.error('intelligence/categories.json', `category "${c.id}" references unknown module "${d}"`);
  for (const t of tasksDoc.tasks) if (!idSet.has(t.workflow)) report.error('intelligence/tasks.json', `task "${t.id}" references unknown workflow "${t.workflow}"`);

  // Every workflow must be reachable from a task, and vice versa.
  const workflowIds = [...idSet].filter((id) => id.startsWith('workflows/'));
  const routed = new Set(tasksDoc.tasks.map((t) => t.workflow));
  for (const w of workflowIds) if (!routed.has(w)) report.warn(w, 'workflow is not routed from any task in intelligence/tasks.json');

  const resources = validateResources(root, report);

  // Adapters.
  const adapterDir = path.join(root, 'adapters');
  if (fs.existsSync(adapterDir)) {
    const adapterSchema = readJson(path.join(adapterDir, 'adapter.schema.json'));
    for (const file of fs.readdirSync(adapterDir).filter((f) => f.endsWith('.json') && f !== 'adapter.schema.json')) {
      const data = readJson(path.join(adapterDir, file));
      for (const err of validateAgainstSchema(data, adapterSchema)) report.error(`adapters/${file}`, err);
    }
  }

  // Benchmarks reference real categories, tasks, modules and resources.
  const resourceIds = new Set(resources.map((r) => r.id));
  for (const sub of ['scenarios', 'holdout']) {
    const benchDir = path.join(root, 'benchmarks', sub);
    if (!fs.existsSync(benchDir)) continue;
    for (const file of fs.readdirSync(benchDir).filter((f) => f.endsWith('.json'))) {
      const where = `benchmarks/${sub}/${file}`;
      const s = readJson(path.join(benchDir, file));
      const expect = s.expect ?? {};
      for (const c of [expect.category, ...(expect.category_any ?? []), ...(expect.categories_include ?? []).flat()].filter(Boolean))
        if (!ctx.categories.has(c)) report.error(where, `unknown category "${c}"`);
      if (expect.task && !ctx.tasks.has(expect.task)) report.error(where, `unknown task "${expect.task}"`);
      for (const id of [...(expect.include ?? []), ...(expect.exclude ?? [])]) if (!idSet.has(id) && !id.endsWith('/*')) report.error(where, `unknown module "${id}"`);
      for (const id of [...(expect.resources_include ?? []), ...(expect.resources_exclude ?? [])]) if (!resourceIds.has(id)) report.error(where, `unknown resource "${id}"`);
    }
  }

  // Internal links across all Markdown files outside dependencies.
  // In a published package (no benchmarks/), README, AGENTS and CHANGELOG point at repository-only
  // files by design; knowledge modules are still checked in full. npm versions differ on whether
  // nested READMEs (research/README.md) are packed, so every README is treated as a repository doc.
  const devCheckout = fs.existsSync(path.join(root, 'benchmarks'));
  const repoDocs = ['README.md', 'AGENTS.md', 'CHANGELOG.md'];
  const markdown = listFiles(root, '', '.md').filter((f) => !f.startsWith('research/notes/raw') && (devCheckout || !(repoDocs.includes(f) || f.endsWith('/README.md'))));
  checkLinks(root, markdown, idSet, report);

  return { errors, warnings, moduleCount: modules.length, resourceCount: resources.length };
}
