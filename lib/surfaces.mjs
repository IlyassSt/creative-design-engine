// Per-surface creative intensity. A project can run a level-4 launch page, a
// level-1 dashboard and a level-2 onboarding at once. Rules:
//   - each surface has its own envelope (intelligence/surfaces.json);
//   - aesthetic mood words count only in the clause that names the surface;
//   - brand-level mood (outside any surface clause) lifts expressive surfaces only;
//   - audience constraints anywhere in the brief apply to every surface.

import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './paths.mjs';

export function loadSurfaces(root = ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, 'intelligence/surfaces.json'), 'utf8')).surfaces;
}

/** Split a brief into clauses at punctuation and coordinating words. */
export function clauses(text) {
  return ` ${text} `
    .split(/[,;:.!?()]|\s(?:and|plus|but|while|whereas|then|also)\s/)
    .map((c) => ` ${c.trim()} `)
    .filter((c) => c.trim());
}

/**
 * Identify surfaces named in a brief and give each an intensity.
 * `matches(text, phrase)` and the signal lists come from the router so all
 * matching shares one definition.
 */
export function classifySurfaces(text, { surfaces, matches, up, down, strongUp, categoryRange, categoryDefault }) {
  const parts = clauses(text);
  const found = [];
  for (const s of surfaces) {
    const kw = s.keywords.filter((k) => matches(text, k)).sort((a, b) => b.length - a.length)[0];
    if (!kw) continue;
    const position = text.search(new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
    found.push({ s, kw, position, clause: parts.find((c) => matches(c, kw)) ?? text });
  }
  // A shorter keyword inside a longer one ("form" inside "order form") belongs to the longer.
  const kept = found.filter((f) => !found.some((g) => g !== f && g.kw.length > f.kw.length && g.kw.includes(f.kw)));
  if (!kept.length) return [];
  const claimed = new Set(kept.map((f) => f.clause));
  const outside = parts.filter((c) => !claimed.has(c)).join(' ');
  const brandUp = up.filter((w) => matches(outside, w));
  const audienceDown = down.filter((w) => matches(text, w));

  return kept
    .sort((a, b) => a.position - b.position)
    .map(({ s, kw, clause }) => {
      const localUp = up.filter((w) => matches(clause, w));
      const strong = strongUp.some((w) => matches(clause, w));
      const lift = localUp.length ? (strong ? 2 : 1) : s.expressive && brandUp.length ? 1 : 0;
      const drop = audienceDown.length ? Math.min(2, audienceDown.length) : 0;
      // Expressive surfaces may exceed the project category's envelope; functional ones may not.
      // The generic product surface ("in-app", "workspace") inherits the project's own envelope.
      const env = s.inherit && categoryRange ? { min: categoryRange[0], max: categoryRange[1], default: categoryDefault ?? s.intensity.default } : s.intensity;
      const max = s.expressive ? env.max : Math.min(env.max, categoryRange?.[1] ?? env.max);
      const min = Math.min(env.min, max);
      const intensity = Math.max(min, Math.min(max, env.default + lift - drop));
      const evidence = [
        `"${kw}"`,
        ...localUp.map((w) => `+ "${w}"`),
        ...(lift && !localUp.length ? brandUp.map((w) => `+ brand "${w}"`) : []),
        ...audienceDown.map((w) => `− "${w}"`),
      ];
      return { surface: s.id, name: s.name, intensity, range: [min, max], expressive: s.expressive, category: s.category, evidence };
    });
}

/** Surfaces found in a repository's route folders or declared in creative-direction.json. */
export function surfacesFromProfile(profile, surfaces) {
  const out = [];
  for (const d of profile?.direction_surfaces ?? []) {
    const s = surfaces.find((x) => x.id === d.id);
    out.push({
      surface: d.id,
      name: s?.name ?? d.id,
      intensity: d.intensity,
      range: s ? [s.intensity.min, s.intensity.max] : [0, 5],
      expressive: Boolean(s?.expressive),
      category: s?.category ?? null,
      evidence: ['creative-direction.json'],
    });
  }
  for (const r of profile?.route_surfaces ?? []) {
    if (out.some((o) => o.surface === r.id)) continue;
    const s = surfaces.find((x) => x.id === r.id);
    if (s)
      out.push({
        surface: s.id,
        name: s.name,
        intensity: s.intensity.default,
        range: [s.intensity.min, s.intensity.max],
        expressive: s.expressive,
        category: s.category,
        evidence: [`folder ${r.path}`],
      });
  }
  return out;
}
