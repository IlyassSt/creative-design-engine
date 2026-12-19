#!/usr/bin/env node
// Deep resource research (manual, networked). Reads public, structured sources
// through the engine's own fetcher: robots.txt and AI content signals are
// honoured, requests are rate limited per host, responses are cached.
//
// It never writes third-party code, prompts or media into the repository. Raw
// responses stay in the gitignored .creative-cache/; this script writes only
// aggregate observations (counts, dependency names, technique frequencies,
// policy facts) to .creative-cache/research-deep/summary.json, from which a
// human writes the committed research notes in their own words.
//
// Usage: node scripts/research-deep.mjs [--items 6]

import fs from 'node:fs';
import path from 'node:path';
import { createFetcher } from '../lib/research/fetcher.mjs';
import { detectInjection } from '../lib/research/sanitize.mjs';
import { ROOT } from '../lib/paths.mjs';

const ITEMS = Number(process.argv[process.argv.indexOf('--items') + 1] || 6);
const out = path.join(ROOT, '.creative-cache/research-deep');
fs.mkdirSync(out, { recursive: true });
const fetcher = createFetcher({ cacheDir: path.join(ROOT, '.creative-cache/http'), minIntervalMs: 1500, cacheTtlMs: 24 * 3600 * 1000 });
const today = new Date().toISOString().slice(0, 10);
const summary = { retrieved: today, policy: {}, registries: {}, repos: {}, pages: {}, errors: [] };

const attempt = async (label, fn) => {
  try {
    return await fn();
  } catch (e) {
    summary.errors.push({ label, error: String(e.message).slice(0, 200), status: e.status ?? null });
    return null;
  }
};

// Technique signals counted in component source (never stored).
const SIGNALS = {
  'css mask / mask-image': /mask-image|\bmask:|WebkitMask|maskImage/,
  'clip-path': /clip-path|clipPath/,
  'conic gradient': /conic-gradient/,
  'background-clip text': /background-clip:\s*text|bg-clip-text|backgroundClip:\s*['"]text/,
  'spring physics': /type:\s*['"]spring|stiffness|damping|useSpring/,
  'scroll-linked': /useScroll|useTransform|scroll-timeline|animation-timeline|ScrollTrigger/,
  'in-view trigger': /useInView|IntersectionObserver|whileInView/,
  'layout animation': /layoutId|\blayout\b=|AnimatePresence/,
  'requestAnimationFrame loop': /requestAnimationFrame/,
  'canvas 2d': /getContext\(\s*['"]2d/,
  'webgl / three / ogl': /WebGLRenderer|getContext\(\s*['"]webgl|from ['"](three|ogl|@react-three)/,
  'svg filter': /feTurbulence|feDisplacementMap|feGaussianBlur|<filter/,
  'pointer tracking': /onMouseMove|onPointerMove|pointermove|mousemove/,
  'reduced-motion handling': /prefers-reduced-motion|useReducedMotion|motion-reduce|motion-safe/,
  'aria attributes': /aria-[a-z]+=/,
  'keyboard handling': /onKeyDown|keydown/,
};
const FAMILIES = [
  ['text effects', /text|type|word|letter|char|typing|scramble|shimmer|gradient-text|blur-in|split/],
  ['backgrounds and fields', /background|grid|dots|particles|aurora|beam|noise|waves|meteor|spotlight|ripple|stars|galaxy|silk|orb/],
  ['cards and surfaces', /card|tilt|glare|border|magic-card|bento|panel|glass/],
  ['buttons and controls', /button|toggle|switch|slider|input|checkbox|tabs|dock|menu/],
  ['scroll and reveal', /scroll|reveal|parallax|marquee|sticky|progress|in-view/],
  ['cursor and pointer', /cursor|pointer|magnet|follow|trail/],
  ['3d and webgl', /3d|globe|sphere|cube|webgl|shader|model/],
  ['numbers and data', /number|counter|ticker|chart|stat|countdown/],
  ['media and images', /image|video|gallery|carousel|avatar|lens|mask/],
  ['layout and navigation', /nav|sidebar|accordion|dialog|drawer|modal|layout/],
];

async function policy(origin, extra = []) {
  const res = await attempt(`robots ${origin}`, () => fetcher.get(`${origin}/robots.txt`, { respectRobots: false, accept: 'text/plain' }));
  const entry = {
    robots: res
      ? res.text
          .split('\n')
          .filter((l) => /^(user-agent|disallow|allow|content-signal)/i.test(l.trim()))
          .slice(0, 40)
      : null,
    pages: {},
  };
  for (const p of extra) {
    const page = await attempt(`page ${origin}${p}`, () => fetcher.get(`${origin}${p}`, { accept: 'text/html' }));
    if (page) {
      const text = page.text
        .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ');
      // Keep only sentences about scraping, automated access, redistribution and licensing.
      const relevant = text.match(/[^.]*\b(scrap|crawl|automated|robot|redistribut|resell|copy|reproduc|license|licence|prompt|commercial use)[^.]*\./gi) ?? [];
      entry.pages[p] = {
        bytes: page.text.length,
        contentSignals: page.contentSignals ?? null,
        relevant: relevant.slice(0, 12).map((s) => s.trim().slice(0, 300)),
        injection: detectInjection(text).length,
      };
    }
  }
  summary.policy[origin] = entry;
}

async function registry(id, url) {
  const res = await attempt(`registry ${id}`, () => fetcher.getJson(url));
  if (!res) return;
  const items = res.json.items ?? res.json ?? [];
  const list = Array.isArray(items) ? items : [];
  const deps = new Map();
  const families = new Map();
  for (const it of list) {
    for (const d of it.dependencies ?? []) deps.set(d.replace(/@[\d^~].*$/, ''), (deps.get(d.replace(/@[\d^~].*$/, '')) ?? 0) + 1);
    const name = `${it.name} ${it.title ?? ''} ${it.description ?? ''}`.toLowerCase();
    const fam = FAMILIES.find(([, re]) => re.test(name))?.[0] ?? 'other';
    families.set(fam, (families.get(fam) ?? 0) + 1);
  }
  const reg = {
    url,
    items: list.length,
    types: count(list.map((i) => i.type)),
    families: Object.fromEntries([...families].sort((a, b) => b[1] - a[1])),
    dependencies: Object.fromEntries([...deps].sort((a, b) => b[1] - a[1]).slice(0, 15)),
    sampled: [],
    signals: {},
  };
  // Sample component sources to learn techniques; only counts are kept.
  const base = url.replace(/\/[^/]+\.json$/, '');
  const components = list.filter((i) => /ui|component|block/.test(i.type ?? 'registry:ui'));
  const step = Math.max(1, Math.floor(components.length / ITEMS));
  for (let i = 0; i < components.length && reg.sampled.length < ITEMS; i += step) {
    const it = components[i];
    const item = await attempt(`item ${id}/${it.name}`, () => fetcher.getJson(`${base}/${it.name}.json`));
    if (!item) continue;
    const code = (item.json.files ?? []).map((f) => f.content ?? '').join('\n');
    if (!code) continue;
    const hits = Object.entries(SIGNALS)
      .filter(([, re]) => re.test(code))
      .map(([k]) => k);
    reg.sampled.push({ name: it.name, lines: code.split('\n').length, signals: hits });
    for (const h of hits) reg.signals[h] = (reg.signals[h] ?? 0) + 1;
  }
  summary.registries[id] = reg;
}

async function repo(id, slug, paths = []) {
  const meta = await attempt(`repo ${id}`, () => fetcher.getJson(`https://api.github.com/repos/${slug}`));
  if (!meta) return;
  const branch = meta.json.default_branch;
  const tree = await attempt(`tree ${id}`, () => fetcher.getJson(`https://api.github.com/repos/${slug}/git/trees/${branch}?recursive=1`));
  const files = (tree?.json.tree ?? []).filter((t) => t.type === 'blob').map((t) => t.path);
  const entry = {
    license: meta.json.license?.spdx_id ?? null,
    pushed: meta.json.pushed_at?.slice(0, 10),
    stars: meta.json.stargazers_count,
    files: files.length,
    top: count(files.map((f) => f.split('/').slice(0, 2).join('/'))),
    skills: files.filter((f) => /SKILL\.md$|AGENTS\.md$|commands?\/.*\.md$/i.test(f)).slice(0, 40),
    headings: {},
  };
  for (const p of paths) {
    const target = files.find((f) => f === p) ?? files.find((f) => f.endsWith(p));
    if (!target) continue;
    const raw = await attempt(`raw ${id}/${target}`, () => fetcher.get(`https://raw.githubusercontent.com/${slug}/${branch}/${target}`, { accept: 'text/plain' }));
    if (raw)
      entry.headings[target] = raw.text
        .split('\n')
        .filter((l) => /^#{1,3} /.test(l))
        .slice(0, 40);
  }
  summary.repos[id] = entry;
}

async function page(id, url) {
  const res = await attempt(`page ${id}`, () => fetcher.get(url, { accept: 'text/html' }));
  if (!res) return;
  const title = res.text.match(/<title[^>]*>([^<]*)/i)?.[1]?.trim() ?? null;
  const desc = res.text.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)?.[1] ?? null;
  const links = [...res.text.matchAll(/href=["'](\/[a-z0-9-/]+)["']/gi)].map((m) => m[1]);
  summary.pages[id] = {
    url,
    title,
    description: desc,
    contentSignals: res.contentSignals ?? null,
    sections: count(links.map((l) => `/${l.split('/')[1]}`)),
    injection: detectInjection(res.text).length,
  };
}

function count(list) {
  const m = new Map();
  for (const x of list) m.set(x ?? 'unknown', (m.get(x ?? 'unknown') ?? 0) + 1);
  return Object.fromEntries([...m].sort((a, b) => b[1] - a[1]).slice(0, 15));
}

await policy('https://www.getlayers.ai', ['/terms', '/terms-of-service', '/prompts']);
await policy('https://prompt-motion.com', []);
await policy('https://21st.dev', ['/terms']);
await policy('https://libraries.dev', []);
await policy('https://ui.aceternity.com', ['/licence', '/license']);
await policy('https://m3.material.io', []);

await registry('shadcn-ui', 'https://ui.shadcn.com/r/index.json');
await registry('magic-ui', 'https://magicui.design/r/registry.json');
await registry('animate-ui', 'https://animate-ui.com/r/registry.json');
await registry('react-bits', 'https://reactbits.dev/r/registry.json');
await registry('motion-primitives', 'https://motion-primitives.com/c/registry.json');
await registry('cult-ui', 'https://www.cult-ui.com/r/registry.json');
await registry('affect-ui', 'https://www.affectui.com/r/registry.json');

await repo('impeccable', 'pbakaus/impeccable', ['README.md', 'SKILL.md']);
await repo('motionsites-skill', 'Motionsites-AI/claude-skill', ['README.md', 'SKILL.md']);
await repo('material-web', 'material-components/material-web', ['README.md']);

await page('getlayers', 'https://www.getlayers.ai/');
await page('twenty-first-dev', 'https://21st.dev/');
await page('libraries-dev', 'https://libraries.dev/');

summary.stats = fetcher.stats;
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(summary, null, 2));
console.log(`requests ${fetcher.stats.requests}, cache hits ${fetcher.stats.cacheHits}, robots-blocked ${fetcher.stats.blocked}, errors ${summary.errors.length}`);
console.log(`wrote .creative-cache/research-deep/summary.json`);
