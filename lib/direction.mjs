// Project direction file: version-controlled creative intent that the audit can
// check. It records three things:
//   decisions   — the claims that make this design belong to this product, each
//                 with evidence anchors the audit verifies in the code;
//   exceptions  — deliberate departures from a contextual default, each with a
//                 scope, a reason and evidence. Accessibility and function rules
//                 cannot be excepted;
//   surfaces    — paths that run at a different creative intensity.
// Declaring intent is not enough: an exception whose evidence does not resolve
// is rejected, and a decision whose anchors are absent is reported as unverified.

import fs from 'node:fs';
import path from 'node:path';
import { validateAgainstSchema } from './jsonschema.mjs';
import { ROOT, toPosix } from './paths.mjs';

export const DIRECTION_FILE = 'creative-direction.json';

const FILLER = new Set(
  'a an the it is was we our this that it’s its by on of for to and or but just very really design designed choice intentional intentionally deliberate deliberately on-purpose purpose brand branding aesthetic aesthetics style stylistic like liked look looks nice cool modern clean because want wanted'.split(
    ' ',
  ),
);
const GENERIC_CLAIM = new Set(
  'clean modern minimal minimalist sleek bold elegant professional premium user-friendly friendly simple fresh beautiful stunning intuitive polished vibrant'.split(' '),
);

/** Load and schema-check the direction file. Returns null when absent. */
export function loadDirection(root) {
  const file = path.join(root, DIRECTION_FILE);
  if (!fs.existsSync(file)) return null;
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    return { file: DIRECTION_FILE, data: null, errors: [`not valid JSON: ${err.message}`] };
  }
  const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'intelligence/direction.schema.json'), 'utf8'));
  return { file: DIRECTION_FILE, data, errors: validateAgainstSchema(data, schema) };
}

/** Minimal glob: ** matches any path, * matches within a segment. */
export function globToRegex(glob) {
  const re = toPosix(glob)
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*\/?/g, '§DS§')
    .replace(/\*/g, '[^/]*')
    .replace(/§DS§/g, '.*');
  return new RegExp(`^${re}$`);
}
export const matchesAny = (rel, globs = []) => globs.some((g) => globToRegex(g).test(rel));

/** Does an evidence anchor resolve? { file, contains } — file may be a glob. */
export function resolveAnchor(root, files, anchor) {
  let candidates = files.filter((rel) => globToRegex(anchor.file).test(rel));
  // Documentation (DIRECTION.md, brand guides) is evidence too, though it is not audited code.
  if (!candidates.length && !/[*?]/.test(anchor.file) && fs.existsSync(path.join(root, anchor.file))) candidates = [toPosix(anchor.file)];
  if (!candidates.length) return { ok: false, detail: `no file matches ${anchor.file}` };
  for (const rel of candidates) {
    const text = fs.readFileSync(path.join(root, rel), 'utf8');
    if (text.toLowerCase().includes(String(anchor.contains).toLowerCase())) return { ok: true, file: rel, text };
  }
  return { ok: false, detail: `"${anchor.contains}" not found in ${anchor.file}` };
}

/** Substantive words in a justification, after removing filler. */
export function substantiveWords(reason) {
  return String(reason ?? '')
    .toLowerCase()
    .split(/[^a-z0-9#-]+/)
    .filter((w) => w.length > 2 && !FILLER.has(w));
}

/**
 * Judge exceptions. `ruleTiers` maps rule id → tier; `firing` maps rule id →
 * hits ({file}). Returns one verdict per exception.
 */
export function judgeExceptions(direction, { root, files, ruleTiers, firing }) {
  return (direction?.exceptions ?? []).map((ex) => {
    const verdict = { rule: ex.rule, paths: ex.paths, reason: ex.reason, status: 'accepted', why: [] };
    const tier = ruleTiers[ex.rule];
    if (!tier) verdict.why.push(`unknown rule "${ex.rule}"`);
    else if (tier === 'objective') verdict.why.push('accessibility and function failures cannot be excepted');
    if (!ex.paths?.length || ex.paths.some((p) => ['*', '**', '**/*', '.', './'].includes(p.trim())))
      verdict.why.push('scope must name specific files or folders, not the whole project');
    const words = substantiveWords(ex.reason);
    if (words.length < 6) verdict.why.push('reason does not explain how the choice serves this product (needs a specific rationale, not "intentional" or "brand")');
    const anchors = (ex.evidence ?? []).map((a) => ({ ...a, ...resolveAnchor(root, files, a) }));
    if (!anchors.length) verdict.why.push('no evidence anchors');
    for (const a of anchors) if (!a.ok) verdict.why.push(`evidence: ${a.detail}`);
    if (verdict.why.length) verdict.status = 'rejected';
    else {
      const hits = (firing[ex.rule] ?? []).filter((h) => matchesAny(h.file, ex.paths));
      if (!hits.length) {
        verdict.status = 'stale';
        verdict.why.push('the rule no longer fires in this scope; remove the exception');
      }
    }
    return verdict;
  });
}

/**
 * Verify claimed decisions. Static anchors ({file, contains}) are checked here;
 * custom properties must also be used (var(--x)) somewhere. Rendered anchors
 * ({selector, property, includes}) are checked by the browser tests.
 */
export function verifyDecisions(direction, { root, files }) {
  const all = files.map((rel) => fs.readFileSync(path.join(root, rel), 'utf8')).join('\n');
  return (direction?.decisions ?? []).map((d) => {
    const result = { claim: d.claim, verified: true, details: [], rendered: [], evidence: d.evidence ?? [] };
    const claimWords = String(d.claim)
      .toLowerCase()
      .split(/[^a-z-]+/)
      .filter((w) => w.length > 2 && !['the', 'and', 'with', 'look', 'feel', 'style', 'vibe', 'design', 'overall', 'very'].includes(w));
    if (claimWords.every((w) => GENERIC_CLAIM.has(w))) {
      result.verified = false;
      result.details.push('claim is generic; name what is specific to this product');
    }
    for (const a of d.evidence ?? []) {
      if (a.selector) {
        result.rendered.push(a);
        continue;
      }
      const r = resolveAnchor(root, files, a);
      if (!r.ok) {
        result.verified = false;
        result.details.push(r.detail);
        continue;
      }
      const prop = String(a.contains).match(/^(--[\w-]+)/);
      if (prop) {
        const uses = all.split(`var(${prop[1]}`).length - 1;
        if (uses < 2) {
          result.verified = false;
          result.details.push(`${prop[1]} is defined but used ${uses} time(s)`);
        } else result.details.push(`${prop[1]} used ${uses} times`);
      } else result.details.push(`found in ${r.file}`);
    }
    if (!(d.evidence ?? []).length) {
      result.verified = false;
      result.details.push('no evidence anchors');
    }
    return result;
  });
}

/** Intensity for a file from declared surfaces, else the project default. */
export function intensityFor(rel, direction, fallback) {
  const s = (direction?.surfaces ?? []).find((x) => matchesAny(rel, x.paths));
  return s ? s.intensity : fallback;
}

/**
 * Hex colors that count as brand-derived. Declaring a palette is not enough:
 * a palette entry counts only when a verified decision cites its token
 * (e.g. "--brass") or its hex value as evidence.
 */
export function brandHexes(direction, decisions = []) {
  const cited = decisions
    .filter((d) => d.verified)
    .flatMap((d) => d.evidence ?? [])
    .map((a) => String(a.contains ?? '').toLowerCase());
  const out = new Set();
  for (const [name, hex] of Object.entries(direction?.palette ?? {})) {
    const h = String(hex).toLowerCase();
    if (cited.some((c) => c.includes(h) || c.includes(`--${name.toLowerCase()}`))) out.add(h);
  }
  return out;
}
