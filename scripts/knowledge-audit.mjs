#!/usr/bin/env node
// Knowledge audit: depth signals per module, near-duplicate detection and a
// coverage matrix against the original requirements. Writes docs/knowledge-audit.md.
// Depth signals are proxies (words, code examples, numeric specifications,
// sources); they flag modules to read, they do not grade quality.

import fs from 'node:fs';
import path from 'node:path';
import { loadModules } from '../lib/knowledge.mjs';
import { ROOT } from '../lib/paths.mjs';

const modules = loadModules(ROOT).map((m) => ({ ...m, id: m.data.id, type: m.data.type }));
const words = (t) => t.split(/\s+/).filter(Boolean).length;
const shingles = (t) => {
  const w = t
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((x) => x.length > 3);
  const s = new Set();
  for (let i = 0; i < w.length - 2; i++) s.add(`${w[i]} ${w[i + 1]} ${w[i + 2]}`);
  return s;
};

const rows = modules.map((m) => {
  const body = m.body ?? '';
  return {
    id: m.id,
    type: m.type,
    words: words(body),
    code: (body.match(/```/g) ?? []).length / 2,
    numbers: (body.match(/\b\d+(\.\d+)?\s?(px|ms|s|%|rem|em|fps|deg|:1|kb|mb|vh|vw|dpr)\b/gi) ?? []).length,
    links: (body.match(/https?:\/\/|\[\[/g) ?? []).length,
    failure: /failure modes|common failures|pitfalls|when it fails/i.test(body),
  };
});

// Expectations by type: thresholds below which a module is flagged for review.
const NEEDS = {
  style: { words: 600, code: 1, numbers: 3 },
  technique: { words: 700, code: 1, numbers: 3 },
  motion: { words: 700, code: 1, numbers: 5 },
  discipline: { words: 800, code: 0, numbers: 4 },
  methodology: { words: 900, code: 0, numbers: 2 },
};
const flags = (r) => {
  const n = NEEDS[r.type];
  if (!n) return [];
  const f = [];
  if (r.words < n.words) f.push(`short (${r.words} words)`);
  if (r.code < n.code) f.push('no code example');
  if (r.numbers < n.numbers) f.push('few numeric specs');
  if (['style', 'technique'].includes(r.type) && !r.failure) f.push('no failure modes');
  return f;
};

// Near duplicates within a type (Jaccard over word trigrams).
const sh = new Map(modules.map((m) => [m.id, shingles(m.body ?? '')]));
const dupes = [];
for (let i = 0; i < modules.length; i++)
  for (let j = i + 1; j < modules.length; j++) {
    const [a, b] = [modules[i], modules[j]];
    if (a.type !== b.type) continue;
    const A = sh.get(a.id);
    const B = sh.get(b.id);
    let inter = 0;
    for (const x of A) if (B.has(x)) inter++;
    const jac = inter / (A.size + B.size - inter || 1);
    if (jac > 0.12) dupes.push([a.id, b.id, jac.toFixed(2)]);
  }

const COVERAGE = [
  [
    'All 22 original visual styles',
    [
      'styles/thermal-gradients',
      'styles/fluted-glass',
      'styles/water-caustics',
      'styles/halftone',
      'styles/monochrome-landscapes',
      'styles/blueprint-grids',
      'styles/felt-textures',
      'styles/dithered-imagery',
      'styles/grainy-gradients',
      'styles/paper-textures',
      'styles/topographic-lines',
      'styles/grass-textures',
      'styles/noise-textures',
      'styles/impressionist-paintings',
      'styles/dot-matrix',
      'styles/cloudy-skies',
      'styles/pixel-mosaics',
      'styles/blurred-photography',
      'styles/stippled-gradients',
      'styles/lens-distortion',
      'styles/ascii-art',
      'styles/iridescent-3d',
    ],
  ],
  ['Creative art direction', ['methodologies/art-direction', 'methodologies/creative-constraints', 'workflows/explore-directions']],
  [
    'Typography and editorial composition',
    ['disciplines/typography', 'disciplines/composition-hierarchy', 'disciplines/grid-systems', 'disciplines/editorial-composition', 'templates/prompts/editorial-composition'],
  ],
  ['Color systems and semantic tokens', ['disciplines/color', 'disciplines/design-tokens']],
  ['Native mobile and desktop usability', ['disciplines/platform-conventions', 'disciplines/interaction-design', 'templates/prompts/mobile-app']],
  ['Visual Specification Engineering', ['methodologies/visual-specification-engineering', 'workflows/generate-specification', 'workflows/recreate-reference']],
  ['Procedural Motion Engineering', ['methodologies/procedural-motion-engineering', 'motion/deterministic-rendering', 'workflows/produce-motion-graphics']],
  ['Image-filled typography and animated masks', ['techniques/image-filled-typography', 'techniques/svg-filters']],
  ['Kinetic typography and shape morphing', ['motion/kinetic-typography', 'motion/shape-morphing', 'techniques/variable-fonts']],
  ['Photographic collage and spatial depth', ['techniques/photographic-collage', 'techniques/image-treatment', 'motion/camera-language']],
  ['Scroll-driven storytelling', ['motion/scroll-choreography', 'techniques/scroll-driven-animations']],
  ['Creative WebGL and shader techniques', ['techniques/shader-backgrounds', 'techniques/three-d-scenes', 'techniques/webgpu']],
  ['Deterministic animation and video production', ['motion/deterministic-rendering', 'motion/audiovisual-sync', 'workflows/produce-motion-graphics']],
  [
    'Accessibility, performance and visual QA',
    ['disciplines/accessibility', 'motion/reduced-motion', 'methodologies/visual-quality-assurance', 'workflows/review-screenshots', 'core/evaluation'],
  ],
  ['Combining techniques into directions', ['methodologies/technique-combination', 'workflows/explore-directions']],
];

const byId = new Map(rows.map((r) => [r.id, r]));
const lines = [
  '# Knowledge audit',
  '',
  `Generated by \`node scripts/knowledge-audit.mjs\` on ${new Date().toISOString().slice(0, 10)}. Depth signals are proxies that flag modules to read; they do not grade quality.`,
  '',
  '## Coverage of the original requirements',
  '',
  '| Requirement | Modules | Status |',
  '|---|---|---|',
];
for (const [req, ids] of COVERAGE) {
  const missing = ids.filter((id) => !byId.has(id));
  const thin = ids.filter((id) => byId.has(id) && flags(byId.get(id)).length);
  const status = missing.length ? `missing: ${missing.join(', ')}` : thin.length ? `present; review ${thin.join(', ')}` : 'present';
  lines.push(`| ${req} | ${ids.length} | ${status} |`);
}
const flagged = rows.filter((r) => flags(r).length);
lines.push('', `## Modules flagged for depth review (${flagged.length} of ${rows.length})`, '', '| Module | Words | Code | Numeric specs | Flags |', '|---|---|---|---|---|');
for (const r of flagged.sort((a, b) => a.id.localeCompare(b.id))) lines.push(`| ${r.id} | ${r.words} | ${r.code} | ${r.numbers} | ${flags(r).join(', ')} |`);
lines.push('', `## Possible overlap (word-trigram similarity > 0.12)`, '');
if (!dupes.length) lines.push('None found.');
else {
  lines.push('| Module | Module | Similarity |', '|---|---|---|');
  for (const d of dupes) lines.push(`| ${d[0]} | ${d[1]} | ${d[2]} |`);
}
const types = [...new Set(rows.map((r) => r.type))];
lines.push('', '## Totals by type', '', '| Type | Modules | Median words |', '|---|---|---|');
for (const t of types) {
  const ws = rows
    .filter((r) => r.type === t)
    .map((r) => r.words)
    .sort((a, b) => a - b);
  lines.push(`| ${t} | ${ws.length} | ${ws[Math.floor(ws.length / 2)]} |`);
}
fs.writeFileSync(path.join(ROOT, 'docs/knowledge-audit.md'), `${lines.join('\n')}\n`);
console.log(`modules ${rows.length}, flagged ${flagged.length}, overlaps ${dupes.length}`);
for (const [req, ids] of COVERAGE) {
  const missing = ids.filter((id) => !byId.has(id));
  if (missing.length) console.log(`MISSING ${req}: ${missing.join(', ')}`);
}
for (const r of flagged) console.log(`FLAG ${r.id}: ${flags(r).join(', ')}`);
for (const d of dupes) console.log(`OVERLAP ${d.join(' ')}`);
