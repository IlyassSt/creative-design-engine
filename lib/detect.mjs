// Project discovery: inspect a repository without executing anything in it.
// Reads manifests and probes for well-known files; never runs package scripts.

import fs from 'node:fs';
import path from 'node:path';
import { loadTaxonomy } from './router.mjs';
import { loadSurfaces } from './surfaces.mjs';
import { loadDirection } from './direction.mjs';

const FRAMEWORKS = [
  ['next', 'next'],
  ['nuxt', 'nuxt'],
  ['astro', 'astro'],
  ['@sveltejs/kit', 'svelte'],
  ['svelte', 'svelte'],
  ['vue', 'vue'],
  ['@angular/core', 'angular'],
  ['solid-js', 'solid'],
  ['react-native', 'react-native'],
  ['expo', 'react-native'],
  ['react', 'react'],
];

const STYLING = [
  ['tailwindcss', 'tailwind'],
  ['@tailwindcss/vite', 'tailwind'],
  ['styled-components', 'styled-components'],
  ['@emotion/react', 'emotion'],
  ['@vanilla-extract/css', 'vanilla-extract'],
  ['sass', 'sass'],
  ['@stitches/react', 'stitches'],
  ['@pandacss/dev', 'panda'],
  ['nativewind', 'nativewind'],
];

const UI_KITS = [
  ['@radix-ui/react-slot', 'radix-ui'],
  ['radix-ui', 'radix-ui'],
  ['@base-ui-components/react', 'base-ui'],
  ['react-aria-components', 'react-aria'],
  ['@mui/material', 'material-ui'],
  ['@chakra-ui/react', 'chakra'],
  ['@mantine/core', 'mantine'],
  ['antd', 'ant-design'],
  ['@headlessui/react', 'headless-ui'],
];

const ANIMATION = [
  ['gsap', 'gsap'],
  ['motion', 'motion'],
  ['framer-motion', 'motion'],
  ['lenis', 'lenis'],
  ['@studio-freight/lenis', 'lenis (deprecated package)'],
  ['animejs', 'animejs'],
  ['lottie-web', 'lottie'],
  ['@lottiefiles/dotlottie-web', 'dotlottie'],
  ['@lottiefiles/dotlottie-react', 'dotlottie'],
  ['three', 'three'],
  ['@react-three/fiber', 'react-three-fiber'],
  ['@react-three/drei', 'drei'],
  ['react-native-reanimated', 'reanimated'],
  ['remotion', 'remotion'],
  ['@rive-app/canvas', 'rive'],
  ['@rive-app/react-canvas', 'rive'],
];

const AGENT_FILES = [
  ['CLAUDE.md', 'claude'],
  ['AGENTS.md', 'agents-md'],
  ['GEMINI.md', 'gemini'],
  ['.cursor/rules', 'cursor-rules'],
  ['.cursorrules', 'cursor-legacy'],
  ['.claude/skills', 'claude-skills'],
  ['.agents/skills', 'agents-skills'],
  ['.agents/rules', 'antigravity-rules'],
  ['.github/copilot-instructions.md', 'copilot'],
  ['.opencode', 'opencode'],
  ['opencode.json', 'opencode'],
  ['opencode.jsonc', 'opencode'],
];

const DESIGN_FILES = [
  'DESIGN.md',
  'PRODUCT.md',
  'CREATIVE.md',
  'tokens.json',
  'design-tokens.json',
  'tokens',
  'components.json',
  'theme.ts',
  'theme.js',
  'tailwind.config.js',
  'tailwind.config.ts',
  'tailwind.config.mjs',
  '.storybook',
];

const PROBE_FILES = [
  'pubspec.yaml',
  'app.json',
  'Podfile',
  'ios/',
  'android/',
  'Package.swift',
  'tauri.conf.json',
  'src-tauri/',
  'electron-builder.yml',
  'forge.config.js',
  'remotion.config.ts',
  'index.html',
  'vite.config.ts',
  'vite.config.js',
  'next.config.js',
  'next.config.mjs',
  'next.config.ts',
  'astro.config.mjs',
  'svelte.config.js',
  'nuxt.config.ts',
  'angular.json',
  'build.gradle',
  'build.gradle.kts',
];

const exists = (root, rel) => fs.existsSync(path.join(root, rel));

function readJsonSafe(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function findCssFiles(root, limit = 400) {
  const out = [];
  const skip = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'out', 'coverage', '.turbo', '.vercel', 'vendor', '.creative']);
  const walk = (dir, depth) => {
    if (out.length >= limit || depth > 6) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (skip.has(e.name) || e.name.startsWith('.')) continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full, depth + 1);
      else if (/\.(css|scss)$/.test(e.name)) out.push(full);
    }
  };
  walk(root, 0);
  return out;
}

/** Extract custom-property counts and declared font families from CSS. */
function scanStyles(root) {
  const files = findCssFiles(root);
  const fonts = new Set();
  let customProperties = 0;
  let tailwindImport = false;
  for (const f of files.slice(0, 60)) {
    const css = fs.readFileSync(f, 'utf8');
    customProperties += (css.match(/--[a-z0-9-]+\s*:/gi) ?? []).length;
    if (/@import\s+["']tailwindcss["']|@tailwind\s+base/.test(css)) tailwindImport = true;
    for (const m of css.matchAll(/font-family\s*:\s*([^;}{]+)/gi)) {
      const first = m[1].split(',')[0].trim().replace(/["']/g, '');
      if (first && !first.startsWith('var(') && !/^(inherit|initial|unset|sans-serif|serif|monospace|system-ui)$/.test(first)) fonts.add(first);
    }
  }
  return { cssFiles: files.length, customProperties, tailwindImport, fonts: [...fonts].slice(0, 10) };
}

const OWN = 'creative-design-engine';

/** An AGENTS.md holding nothing but this engine's managed block was created by init, not by the team. */
function hasForeignInstructions(file) {
  const text = fs.readFileSync(file, 'utf8');
  const stripped = text.replace(/<!-- creative-design-engine:start -->[\s\S]*?<!-- creative-design-engine:end -->/g, '').replace(/<!-- creative-design-engine:generated -->/g, '');
  return stripped.replace(/^#\s*AGENTS\.md\s*$/m, '').trim().length > 0;
}

/** True when a skills folder holds something other than this engine. */
function hasForeignSkills(abs, rel) {
  try {
    return fs.readdirSync(path.join(abs, rel)).some((n) => n !== OWN);
  } catch {
    return false;
  }
}

/**
 * Inspect a project. With ignoreOwn (used by init), files this engine installs
 * are ignored so that installing does not change the detected profile.
 */
const ROUTE_ROOTS = ['app', 'src/app', 'pages', 'src/pages', 'src/routes', 'app/routes', 'routes'];

/** Surfaces implied by route folders: app/(marketing), app/dashboard, pages/checkout… */
export function routeSurfaces(abs) {
  const defs = loadSurfaces();
  const found = [];
  const visit = (dir, rel, depth) => {
    if (depth > 3) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!e.isDirectory() || e.name === 'node_modules' || e.name.startsWith('.')) continue;
      const name = e.name.toLowerCase().replace(/\.(tsx?|jsx?)$/, '');
      const s = defs.find((d) => d.repo.includes(name));
      const where = `${rel}/${e.name}`;
      if (s && !found.some((f) => f.id === s.id)) found.push({ id: s.id, path: where });
      visit(path.join(dir, e.name), where, depth + 1);
    }
  };
  for (const r of ROUTE_ROOTS) if (fs.existsSync(path.join(abs, r))) visit(path.join(abs, r), r, 1);
  return found;
}

export function detectProject(root, { ignoreOwn = false } = {}) {
  const abs = path.resolve(root);
  if (!fs.existsSync(abs)) throw new Error(`path not found: ${root}`);
  const pkg = readJsonSafe(path.join(abs, 'package.json'));
  const deps = pkg ? { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies } : {};
  const depNames = Object.keys(deps);
  const pick = (table) => [...new Set(table.filter(([dep]) => depNames.includes(dep)).map(([, name]) => name))];

  const frameworks = pick(FRAMEWORKS);
  const files = PROBE_FILES.filter((f) => exists(abs, f));
  if (files.includes('pubspec.yaml')) frameworks.push('flutter');
  if (files.includes('Package.swift')) frameworks.push('swiftui');
  if ((files.includes('build.gradle') || files.includes('build.gradle.kts')) && !frameworks.length) frameworks.push('compose');
  if (!frameworks.length && files.includes('index.html')) frameworks.push('vanilla');

  const styles = scanStyles(abs);
  const styling = pick(STYLING);
  if (styles.tailwindImport && !styling.includes('tailwind')) styling.push('tailwind');

  const components = readJsonSafe(path.join(abs, 'components.json'));
  const uiKits = pick(UI_KITS);
  if (components?.$schema?.includes('shadcn') || components?.style) uiKits.unshift('shadcn-ui');

  const ownFiles = new Set(['.creative', 'CREATIVE.md']);
  const agentConfigs = [
    ...new Set(
      AGENT_FILES.filter(([f]) => {
        if (!exists(abs, f)) return false;
        if (!ignoreOwn) return true;
        if (f === '.claude/skills' || f === '.agents/skills') return hasForeignSkills(abs, f);
        if (f === '.cursor/rules' || f === '.agents/rules') return fs.readdirSync(path.join(abs, f)).some((n) => !n.startsWith(OWN));
        if (f === 'AGENTS.md') return hasForeignInstructions(path.join(abs, f));
        return true;
      }).map(([, n]) => n),
    ),
  ];
  const designFiles = DESIGN_FILES.filter((f) => exists(abs, f) && !(ignoreOwn && ownFiles.has(f)));

  // Category hint from dependencies and files, reusing the taxonomy signals.
  const { categories } = loadTaxonomy();
  const hints = categories
    .map((c) => ({
      id: c.id,
      score: c.signals.dependencies.filter((d) => depNames.includes(d)).length + c.signals.files.filter((f) => files.includes(f)).length,
    }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);

  const animation = pick(ANIMATION);
  const warnings = [];
  if (animation.filter((a) => ['gsap', 'motion', 'animejs'].includes(a)).length > 1)
    warnings.push(`Multiple general animation engines installed (${animation.join(', ')}); consolidate unless each has a distinct job.`);
  if (depNames.includes('@studio-freight/lenis')) warnings.push('@studio-freight/lenis is deprecated; migrate to the "lenis" package.');
  if (depNames.includes('lottie-web')) warnings.push('lottie-web is in low-maintenance mode; consider @lottiefiles/dotlottie-web for new work.');

  const direction = loadDirection(abs);
  return {
    route_surfaces: routeSurfaces(abs),
    direction_surfaces: direction?.errors?.length ? [] : (direction?.data?.surfaces ?? []),
    root: abs,
    name: pkg?.name ?? path.basename(abs),
    description: pkg?.description ?? null,
    package_manager: exists(abs, 'pnpm-lock.yaml') ? 'pnpm' : exists(abs, 'yarn.lock') ? 'yarn' : exists(abs, 'bun.lockb') || exists(abs, 'bun.lock') ? 'bun' : pkg ? 'npm' : null,
    frameworks: [...new Set(frameworks)],
    styling,
    ui_kits: uiKits,
    animation,
    typescript: depNames.includes('typescript') || exists(abs, 'tsconfig.json'),
    dependencies: depNames,
    files,
    design_files: designFiles,
    agent_configs: agentConfigs,
    tokens: { css_custom_properties: styles.customProperties, css_files: styles.cssFiles },
    fonts: styles.fonts,
    category_hint: hints[0]?.id ?? null,
    category_hints: hints.map((h) => h.id),
    warnings,
  };
}

export function formatProfile(p) {
  const row = (k, v) => `${k.padEnd(14)}${Array.isArray(v) ? (v.length ? v.join(', ') : '—') : (v ?? '—')}`;
  return [
    row('Project', p.name),
    row('Frameworks', p.frameworks),
    row('Styling', p.styling),
    row('UI kits', p.ui_kits),
    row('Animation', p.animation),
    row('Fonts', p.fonts),
    row('Tokens', `${p.tokens.css_custom_properties} CSS custom properties in ${p.tokens.css_files} files`),
    row('Design files', p.design_files),
    row('Agent config', p.agent_configs),
    row('Category hint', p.category_hint),
    ...p.warnings.map((w) => `! ${w}`),
  ].join('\n');
}
