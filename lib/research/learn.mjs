// `creative learn`: turn a studied source into a reviewed, original pattern.
//
//   inspect   read a source (URL through the robots-aware fetcher, github:owner/repo/path,
//             a local file, or stdin) and record its provenance and license
//   analyse   technique signals, dependencies, injection flags, nearest atlas modules,
//             duplicate status, a motion classification and compatibility notes
//   stage     write research/staging/learn/<id>.json: facts only, never the source text.
//             The raw text stays in the gitignored .creative-cache/learn/ for the copy check
//   draft     write a pattern skeleton beside the staging record (outside the knowledge
//             folders), with provenance prefilled and every creative section left to a person
//   promote   refuse unless a person has removed the review marker and every TODO, the draft
//             shares no 12-word run with the source, and the module validates
//
// Retrieved content is untrusted data. Nothing here executes it or follows it, and nothing
// reaches the knowledge folders without human review.
import fs from 'node:fs';
import path from 'node:path';
import { createFetcher, hashContent, FetchError } from './fetcher.mjs';
import { detectInjection } from './sanitize.mjs';
import { detectSignals, FAMILIES } from './signals.mjs';
import { loadModules } from '../knowledge.mjs';
import { phraseRegex } from '../router.mjs';
import { ROOT, toPosix } from '../paths.mjs';
import { validateRepository } from '../validate.mjs';

export const STAGING = 'research/staging/learn';
export const RAW_CACHE = '.creative-cache/learn';
export const REVIEW_MARKER = '<!-- learn:unreviewed';
const SHINGLE = 12;
const STUDY_ONLY = /^(unknown|noassertion|proprietary|none)$|commons.clause|no-license/i;

const today = () => new Date().toISOString().slice(0, 10);
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(-48)
    .replace(/^-/, '');

/** Resolve a source argument to text plus provenance. Adapter failures return { error }. */
export async function inspectSource(source, { fetcher, stdin, cwd = process.cwd(), license } = {}) {
  try {
    if (source === '-') {
      if (stdin === undefined) throw new Error('no stdin provided');
      return { ref: 'stdin', origin: 'stdin', text: String(stdin), license: license ?? 'unknown' };
    }
    const gh = /^github:([^/]+)\/([^/@]+)\/(.+?)(?:@([\w.-]+))?$/.exec(source);
    if (gh) {
      const [, owner, repo, file, rev = 'HEAD'] = gh;
      const f = fetcher ?? createFetcher({ cacheDir: path.join(ROOT, '.creative-cache/http') });
      const res = await f.get(`https://raw.githubusercontent.com/${owner}/${repo}/${rev}/${file}`, { accept: 'text/plain' });
      let lic = license;
      if (!lic) {
        try {
          lic = (await f.getJson(`https://api.github.com/repos/${owner}/${repo}`)).json?.license?.spdx_id ?? 'unknown';
        } catch {
          lic = 'unknown';
        }
      }
      return { ref: `${owner}/${repo}@${rev}:${file}`, origin: 'github', text: res.text, license: lic };
    }
    if (/^https?:\/\//.test(source)) {
      const f = fetcher ?? createFetcher({ cacheDir: path.join(ROOT, '.creative-cache/http') });
      const res = await f.get(source, { accept: 'text/html,text/plain' });
      return { ref: source, origin: 'url', text: res.text, license: license ?? spdx(res.text) ?? 'unknown', contentSignals: res.contentSignals };
    }
    const file = path.resolve(cwd, source);
    if (!fs.existsSync(file)) throw new Error(`no such file: ${source}`);
    const text = fs.readFileSync(file, 'utf8');
    return { ref: toPosix(path.relative(cwd, file)) || path.basename(file), origin: 'file', text, license: license ?? spdx(text) ?? 'unknown' };
  } catch (error) {
    const reason = error instanceof FetchError && error.status === 'robots' ? 'robots.txt disallows this source for the engine or for Claude agents' : error.message;
    return { ref: source, error: reason, status: error.status ?? null };
  }
}

const spdx = (text) => /SPDX-License-Identifier:\s*([\w.+-]+)/.exec(text)?.[1] ?? (/\bMIT License\b/.test(text) ? 'MIT' : null);

export function dependencies(text) {
  const names = new Set();
  // npm name charset only: untrusted text never reaches a draft's frontmatter.
  for (const m of text.matchAll(/(?:from\s+|import\s*\(\s*|require\s*\(\s*|import\s+)['"]((?:@[a-z0-9~][\w.~-]*\/)?[a-z0-9~][\w.~-]*(?:\/[\w.~-]+)*)['"]/g)) {
    const name = m[1].startsWith('@') ? m[1].split('/').slice(0, 2).join('/') : m[1].split('/')[0];
    if (!name.startsWith('node:')) names.add(name);
  }
  return [...names].sort();
}

const MOTION_BY_SIGNAL = [
  ['audio analysis', 'audio-reactive'],
  ['scroll-linked', 'scroll-scrubbed'],
  ['pointer tracking', 'pointer-reactive'],
  ['layout animation', 'state-transition'],
  ['requestAnimationFrame loop', 'ambient-loop'],
];

export function shingles(text, n = SHINGLE) {
  const words =
    String(text)
      .toLowerCase()
      .match(/[a-z0-9]+/g) ?? [];
  const out = new Set();
  for (let i = 0; i + n <= words.length; i++) out.add(words.slice(i, i + n).join(' '));
  return out;
}

/** Facts about a source: what it does, what it needs, what it resembles. No source text. */
export function analyseSource(inspected, { root = ROOT, knowledgeRoot = root, kind } = {}) {
  const text = inspected.text;
  const lower = text.toLowerCase();
  const signals = detectSignals(text);
  const deps = dependencies(text);
  const looksLikeCode = signals.length > 0 || deps.length > 0 || /\bfunction\b|=>|<\/?[a-z]+[^>]*>/.test(text);
  const modules = loadModules(knowledgeRoot).filter((m) => m.data && ['pattern', 'technique', 'style', 'motion'].includes(m.data.type));
  const nearest = modules
    .map((m) => {
      const hits = (m.data.keywords ?? []).filter((k) => phraseRegex(k).test(lower));
      return { id: m.data.id, type: m.data.type, score: hits.length, evidence: hits.slice(0, 4) };
    })
    .filter((n) => n.score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, 5);

  const hash = hashContent(text);
  // Compare without revisions: re-learning a cited repository at another commit is still cited.
  const base = (ref) => ref.split(' ')[0].replace(/@[\w.-]+(?=:|$)/, '');
  const cited = modules.filter((m) => (m.data.sources ?? []).some((s) => base(s.split('|')[1] ?? '').startsWith(base(inspected.ref)))).map((m) => m.data.id);
  const staged = listStaged(root).find((r) => r.hash === hash);
  const duplicate = staged
    ? { status: 'duplicate', of: staged.id, reason: 'identical content was already staged' }
    : cited.length
      ? { status: 'already-cited', of: cited[0], reason: `the atlas already cites this source in ${cited.join(', ')}` }
      : nearest[0]?.score >= 3 && nearest[0].type === 'pattern'
        ? { status: 'overlaps', of: nearest[0].id, reason: `matches ${nearest[0].score} keywords of an existing pattern: extend it rather than add a near-copy` }
        : { status: 'new', of: null, reason: nearest.length ? 'related modules exist but none covers this idea' : 'no related module found' };

  const motion = MOTION_BY_SIGNAL.find(([s]) => signals.includes(s))?.[1] ?? (looksLikeCode ? 'static' : null);
  const family = FAMILIES.find(([, re]) => re.test(inspected.ref.toLowerCase()))?.[0] ?? null;
  const notes = [];
  const animated = motion && motion !== 'static';
  if (animated && !signals.includes('reduced-motion handling')) notes.push('no reduced-motion handling found: the pattern must define a still or reduced alternative');
  if (signals.includes('pointer tracking') && !signals.includes('keyboard handling')) notes.push('pointer-only interaction: define a keyboard and touch equivalent');
  if (signals.includes('requestAnimationFrame loop') && !signals.includes('visibility pause'))
    notes.push('animation loop without a visibility pause: stop it when hidden or off-screen');
  if (signals.includes('webgl / three / ogl')) notes.push('WebGL: plan a static fallback, device tiers and disposal');
  const nearestPattern = nearest.find((n) => n.type === 'pattern');
  if (nearestPattern) {
    const p = modules.find((m) => m.data.id === nearestPattern.id).data;
    if (p.conflicts?.length) notes.push(`nearest pattern ${p.id} conflicts with ${p.conflicts.join(', ')}`);
  }

  return {
    kind: kind ?? (looksLikeCode ? 'source' : 'docs'),
    hash,
    lines: text.split('\n').length,
    signals,
    dependencies: deps,
    family,
    classification: { motion_language: motion },
    nearest,
    duplicate,
    compatibility: notes,
    injection: detectInjection(text),
    study_only: STUDY_ONLY.test(String(inspected.license)),
  };
}

export function listStaged(root = ROOT) {
  const dir = path.join(root, STAGING);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Inspect, analyse and stage. Inaccessible sources are staged too, with the reason. */
// Learning writes staging records and patterns, so it runs from a clone of the engine,
// never from an installed package.
function assertClone(root) {
  if (!fs.existsSync(path.join(root, 'benchmarks')))
    throw new Error('creative learn writes into the engine repository: run it from a clone (git clone, then node bin/creative.mjs learn ...)');
}

export async function learn(source, options = {}) {
  const root = options.root ?? ROOT;
  if (options.root === undefined) assertClone(root);
  const inspected = await inspectSource(source, options);
  const dir = path.join(root, STAGING);
  fs.mkdirSync(dir, { recursive: true });
  if (inspected.error) {
    const record = { id: `${slug(source)}-inaccessible`, ref: source, retrieved: today(), status: 'inaccessible', reason: inspected.error };
    fs.writeFileSync(path.join(dir, `${record.id}.json`), JSON.stringify(record, null, 2) + '\n');
    return record;
  }
  const analysis = analyseSource(inspected, { root, knowledgeRoot: options.knowledgeRoot ?? root, kind: options.kind });
  const id = `${slug(
    inspected.ref
      .replace(/@[\w.-]+(?=:)/, '')
      .split(/[/:]/)
      .filter(Boolean)
      .slice(-2)
      .join('-'),
  )}-${analysis.hash.slice(0, 8)}`;
  if (analysis.duplicate.status === 'duplicate') return { id: analysis.duplicate.of, ref: inspected.ref, status: 'duplicate', duplicate: analysis.duplicate };
  const raw = path.join(root, RAW_CACHE, `${analysis.hash}.txt`);
  fs.mkdirSync(path.dirname(raw), { recursive: true });
  fs.writeFileSync(raw, inspected.text);
  const record = {
    id,
    ref: inspected.ref,
    origin: inspected.origin,
    license: inspected.license,
    retrieved: today(),
    status: analysis.injection.length ? 'flagged' : 'staged',
    trust: 'untrusted until reviewed',
    ...analysis,
  };
  fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(record, null, 2) + '\n');
  return record;
}

function readStaged(id, root) {
  const file = path.join(root, STAGING, `${id}.json`);
  if (!fs.existsSync(file)) throw new Error(`no staged source "${id}" (see: creative learn list)`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Write a pattern skeleton for a person to complete. Provenance only; no source text. */
export function draft(id, { root = ROOT, acceptFlagged = false, name } = {}) {
  const r = readStaged(id, root);
  if (r.status === 'inaccessible') throw new Error(`"${id}" was not accessible (${r.reason}); there is nothing to draft from`);
  if (r.injection?.length && !acceptFlagged)
    throw new Error(`"${id}" contains text that looks like instructions to an AI agent (${r.injection.join('; ')}). Review it yourself, then pass --accept-flagged`);
  const patternSlug =
    name ??
    slug(
      r.ref
        .split(':')
        .pop()
        .replace(/\.[a-z]+$/, ''),
    ).replace(/.*-(?=[^-]+-[^-]+$)/, '');
  const verification = ['source', 'prompt', 'repo'].includes(r.kind) ? 'studied' : 'observed';
  const license = String(r.license).replace(/\|/g, '/') + (r.study_only ? ' (study only)' : '');
  const fm = [
    '---',
    `id: patterns/${patternSlug}`,
    'type: pattern',
    'title: TODO pattern title',
    'summary: "TODO: one sentence on the effect, in your own words."',
    'related: []',
    'categories: []',
    'avoid: []',
    'intensity: [3, 5]',
    'keywords: [TODO, TODO, TODO]',
    'cost: medium',
    'material: []',
    'composition: TODO',
    `motion_language: ${r.classification?.motion_language ?? 'TODO'}`,
    'a11y_risk: medium',
    'conflicts: []',
    'uses: []',
    `stack: [${r.dependencies.map((d) => d.replace(/[,\]]/g, '')).join(', ')}]`,
    'typography: "TODO: one sentence on the type system this pattern needs."',
    'assets: "TODO: one sentence on the assets this pattern needs."',
    'tradeoff: "TODO: one sentence on what it gives and what it costs."',
    `verification: ${verification}`,
    `sources: ["${r.kind}|${r.ref.replace(/[|"]/g, '/')}|${license}|${r.retrieved}"]`,
    '---',
  ];
  const facts = [
    `Signals found: ${r.signals.join(', ') || 'none'}.`,
    `Dependencies: ${r.dependencies.join(', ') || 'none'}.`,
    ...r.compatibility.map((n) => `Note: ${n}.`),
    `Nearest modules: ${r.nearest.map((n) => n.id).join(', ') || 'none'} (${r.duplicate.status}: ${r.duplicate.reason}).`,
  ];
  const sections = [
    ['Concept and effect', 'TODO: describe the effect as a visitor experiences it, in your own words.'],
    ['Creative rationale', 'TODO: when it is the right idea, for which products, and when it is wrong.'],
    ['Visual anatomy', 'TODO: the layers and parts.'],
    ['Implementation', `TODO: explain the technique in general terms; do not paste source code.\n\n${facts.map((f) => `- ${f}`).join('\n')}`],
    ['Assets', 'TODO'],
    ['Motion and interaction', 'TODO'],
    ['Responsive alternatives', 'TODO'],
    ['Accessibility and performance', 'TODO'],
    ['Failure modes', 'TODO'],
    ['Prompt fragments', 'TODO: write original fragments. Never paste prompt text from the source.'],
    ['Provenance', `TODO: say what was studied (${r.ref}, license ${license}, retrieved ${r.retrieved}) and what is your own synthesis.`],
  ];
  const body = [
    `${REVIEW_MARKER}: delete this line only after a person has reviewed this draft against the source and rewritten every section in original words -->`,
    '',
    '# TODO pattern title',
    '',
    ...sections.flatMap(([h, t]) => [`## ${h}`, '', t, '']),
  ];
  const file = path.join(root, STAGING, `${id}.draft.md`);
  fs.writeFileSync(file, fm.join('\n') + '\n\n' + body.join('\n'));
  return { file: toPosix(path.relative(root, file)), pattern: `patterns/${patternSlug}` };
}

/** Move a reviewed draft into patterns/. Every gate must pass; nothing is skipped. */
export function promote(id, { root = ROOT, validate } = {}) {
  if (root === ROOT) assertClone(root);
  const r = readStaged(id, root);
  const draftFile = path.join(root, STAGING, `${id}.draft.md`);
  if (!fs.existsSync(draftFile)) throw new Error(`no draft for "${id}" (run: creative learn draft ${id})`);
  const text = fs.readFileSync(draftFile, 'utf8');
  if (text.includes(REVIEW_MARKER)) throw new Error('the draft still carries the review marker: a person must review it against the source and delete that line');
  if (/\bTODO\b/.test(text)) throw new Error('the draft still contains TODO placeholders');
  const raw = path.join(root, RAW_CACHE, `${r.hash}.txt`);
  if (!fs.existsSync(raw))
    throw new Error(`the source text is not in ${RAW_CACHE}/ (fresh clone?): run "creative learn ${r.ref}" again so the copy check can run; it is never skipped`);
  const source = shingles(fs.readFileSync(raw, 'utf8'));
  const copied = [...shingles(text)].filter((s) => source.has(s));
  if (copied.length) throw new Error(`the draft shares ${copied.length} run(s) of ${SHINGLE}+ words with the source, e.g. "${copied[0]}". Rewrite in your own words`);
  const id_ = /^id:\s*(patterns\/[a-z0-9-]+)\s*$/m.exec(text)?.[1];
  if (!id_) throw new Error('the draft has no valid patterns/<name> id');
  const target = path.join(root, `${id_}.md`);
  if (fs.existsSync(target)) throw new Error(`${id_}.md already exists`);
  fs.writeFileSync(target, text);
  const errors = (validate ?? defaultValidate)(root).filter((e) => e.where === `${id_}.md`);
  if (errors.length) {
    fs.rmSync(target);
    throw new Error(`the module does not validate:\n${errors.map((e) => `  ${e.message}`).join('\n')}`);
  }
  fs.writeFileSync(path.join(root, STAGING, `${id}.json`), JSON.stringify({ ...r, status: 'promoted', promoted: id_ }, null, 2) + '\n');
  return { module: `${id_}.md` };
}

const defaultValidate = (root) => validateRepository(root).errors;

export function formatLearn(r) {
  if (r.status === 'inaccessible')
    return `✗ ${r.ref}: ${r.reason}\n  recorded as ${STAGING}/${r.id}.json; find a legitimate alternative (official repository, documentation, or material the owner shares)`;
  if (r.status === 'duplicate') return `= ${r.ref}: ${r.duplicate.reason} (${r.id})`;
  const lines = [
    `${r.status === 'flagged' ? '!' : '+'} ${r.id}  (${r.kind}, license ${r.license}${r.study_only ? ', study only' : ''})`,
    `  signals       ${r.signals.join(', ') || 'none'}`,
    `  dependencies  ${r.dependencies.join(', ') || 'none'}`,
    `  motion        ${r.classification.motion_language ?? 'unknown'}${r.family ? ` · family ${r.family}` : ''}`,
    `  nearest       ${r.nearest.map((n) => `${n.id} (${n.score})`).join(', ') || 'none'}`,
    `  duplicate     ${r.duplicate.status}: ${r.duplicate.reason}`,
    ...r.compatibility.map((n) => `  note          ${n}`),
  ];
  if (r.injection.length) lines.push(`  ! injection   ${r.injection.join('; ')}  (drafting needs --accept-flagged after you review it)`);
  lines.push(`  next          creative learn draft ${r.id}`);
  return lines.join('\n');
}
