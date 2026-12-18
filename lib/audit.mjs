// Static design audit. Heuristics over CSS/markup source, never execution.
// Findings are contextual: each carries a note on when the pattern is fine,
// and severity scales with the project's category and intensity envelope.

import fs from 'node:fs';
import path from 'node:path';
import { toPosix } from './paths.mjs';

const EXTENSIONS = /\.(css|scss|sass|less|html|htm|jsx|tsx|js|ts|vue|svelte|astro|mdx)$/;
const SKIP = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  'out',
  'coverage',
  '.turbo',
  '.vercel',
  'vendor',
  '.creative',
  '.claude',
  '.agents',
  'test-results',
  'playwright-report',
]);

export function collectFiles(root, limit = 2000) {
  const out = [];
  const walk = (dir) => {
    if (out.length >= limit) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (SKIP.has(e.name) || (e.name.startsWith('.') && e.isDirectory())) continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (EXTENSIONS.test(e.name) && !/\.min\.|\.d\.ts$|\.test\.|\.spec\./.test(e.name)) {
        const size = fs.statSync(full).size;
        if (size < 512 * 1024) out.push(full);
      }
    }
  };
  walk(root);
  return out;
}

/**
 * Rules. `test` returns an array of { line, excerpt } occurrences for a file, or
 * a rule may aggregate across files via `aggregate`.
 */
const lineMatches = (re) => (text) => {
  const hits = [];
  text.split('\n').forEach((line, i) => {
    if (re.test(line)) hits.push({ line: i + 1, excerpt: line.trim().slice(0, 140) });
    re.lastIndex = 0;
  });
  return hits;
};

export const RULES = [
  {
    id: 'transition-all',
    title: '`transition: all` animates every property',
    severity: 'warn',
    test: lineMatches(/transition(-property)?\s*:\s*all\b|\btransition-all\b/),
    advice: 'List the properties that should animate (usually transform, opacity, color). "all" animates layout properties by accident and costs frames.',
    acceptable: 'Rarely; acceptable in throwaway prototypes.',
  },
  {
    id: 'outline-none',
    title: 'Focus outline removed',
    severity: 'error',
    test: (text) => (/:focus-visible|focus-visible:/.test(text) ? [] : lineMatches(/outline\s*:\s*(none|0)\b|\boutline-none\b/)(text)),
    advice: 'Provide a visible :focus-visible style (WCAG 2.4.7 / 2.4.13). Removing outlines without a replacement makes keyboard use impossible.',
    acceptable: 'When a custom :focus-visible indicator with ≥3:1 contrast replaces it in the same file.',
  },
  {
    id: 'user-scalable',
    title: 'Zoom disabled in viewport meta',
    severity: 'error',
    test: lineMatches(/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/),
    advice: 'Remove user-scalable=no / maximum-scale=1. Users must be able to zoom to 200% (WCAG 1.4.4).',
    acceptable: 'Never for content; only immersive canvas experiences with their own accessible zoom.',
  },
  {
    id: 'img-alt',
    title: 'Image without alt attribute',
    severity: 'error',
    test: lineMatches(/<img\b(?![^>]*\balt\s*=)[^>]*>/i),
    advice: 'Add alt text; use alt="" for decorative images so screen readers skip them.',
    acceptable: 'Never.',
  },
  {
    id: 'click-div',
    title: 'Click handler on a non-interactive element',
    severity: 'warn',
    test: lineMatches(/<(div|span|li)\b[^>]*\bonClick\s*=(?![^>]*\brole\s*=)/),
    advice: 'Use <button> or <a>, or add role, tabIndex and keyboard handlers. Clickable divs are invisible to keyboards and assistive technology.',
    acceptable: 'When an inner native control handles keyboard access and the outer handler is a convenience.',
  },
  {
    id: 'z-index-escalation',
    title: 'Escalating z-index values',
    severity: 'info',
    test: lineMatches(/z-index\s*:\s*\d{4,}|\bz-\[\d{4,}\]/),
    advice: 'Define a small layering scale in tokens (base, raised, overlay, modal, toast) instead of ever-larger numbers.',
    acceptable: 'Third-party widget overrides.',
  },
  {
    id: 'important-overuse',
    title: '!important overrides',
    severity: 'info',
    aggregateThreshold: 15,
    test: lineMatches(/!important/),
    advice: 'Frequent !important signals specificity battles; restructure layers (@layer) or tokens.',
    acceptable: 'Utility overrides and reduced-motion resets.',
  },
  {
    id: 'gradient-density',
    title: 'Heavy use of gradients',
    severity: 'style',
    aggregateThreshold: 12,
    test: lineMatches(/(linear|radial|conic)-gradient\(|\bbg-gradient-to-|\bbg-linear-to-/),
    advice: 'Gradients used everywhere stop meaning anything. Reserve them for one role (atmosphere, a material, data encoding) and keep surfaces flat elsewhere.',
    acceptable: 'Gradient-led identities with a deliberate rationale (see styles/thermal-gradients, styles/grainy-gradients).',
    intensityCeiling: 2,
  },
  {
    id: 'ai-purple-gradient',
    title: 'Default "AI" purple/indigo-to-pink gradient',
    severity: 'style',
    test: lineMatches(/from-(purple|violet|indigo|fuchsia)-\d{3}[^"'`]*to-(pink|blue|cyan|purple|fuchsia)-\d{3}|#(667eea|764ba2|8b5cf6|a855f7)\b/i),
    advice: 'This palette is the most recognizable template aesthetic. Derive color from the brand, content or audience instead (see disciplines/color).',
    acceptable: 'When it genuinely is the brand palette and is applied with intent.',
  },
  {
    id: 'glassmorphism-density',
    title: 'Frequent backdrop blur (glassmorphism)',
    severity: 'style',
    aggregateThreshold: 6,
    test: lineMatches(/backdrop-filter\s*:|\bbackdrop-blur(-[a-z0-9]+)?\b/),
    advice: 'Backdrop blur is expensive and lowers text contrast over busy content. Keep it for one layer that truly floats over content (e.g. a sticky nav).',
    acceptable: 'A single overlay surface over imagery, with a solid fallback for prefers-reduced-transparency.',
  },
  {
    id: 'radius-inflation',
    title: 'Large radii everywhere',
    severity: 'style',
    aggregateThreshold: 25,
    test: lineMatches(/border-radius\s*:\s*(2[4-9]|[3-9]\d)px|\brounded-(2xl|3xl|\[\d{2,}px\])\b/),
    advice: 'Uniformly pillowy containers read as template. Choose a radius scale that expresses the brand (sharp, soft, mixed) and use it consistently.',
    acceptable: 'Soft, friendly identities where radius is a deliberate token.',
  },
  {
    id: 'emoji-icons',
    title: 'Emoji used as interface icons',
    severity: 'style',
    aggregateThreshold: 6,
    test: lineMatches(/>\s*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\s*</u),
    advice: 'Emoji render differently per platform and carry arbitrary meaning. Use a consistent icon set with accessible labels, or no icon.',
    acceptable: 'Conversational and playful contexts where emoji are part of the voice.',
  },
];

function hasReducedMotion(text) {
  return /prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion|matchMedia\(\s*['"]\(prefers-reduced-motion/.test(text);
}
const ANIMATION_RE = /@keyframes|animation\s*:|\banimate-[a-z]|gsap\.|useScroll|motion\.|<motion\.|ScrollTrigger|new Lenis|anime\(|animate\(/;

export function auditProject(root, options = {}) {
  const abs = path.resolve(root);
  const files = collectFiles(abs, options.limit);
  const intensity = options.intensity ?? 2;
  const findings = [];
  const counts = new Map(RULES.map((r) => [r.id, []]));
  let animatedFiles = 0;
  let reducedMotion = false;
  const fonts = new Set();
  let hardcodedColors = 0;
  let tokenRefs = 0;

  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const rel = toPosix(path.relative(abs, file));
    for (const rule of RULES) for (const hit of rule.test(text)) counts.get(rule.id).push({ file: rel, ...hit });
    if (ANIMATION_RE.test(text)) animatedFiles++;
    if (hasReducedMotion(text)) reducedMotion = true;
    for (const m of text.matchAll(/font-family\s*:\s*([^;}{"']+|["'][^"']+["'])/gi)) {
      const first = m[1].split(',')[0].trim().replace(/["']/g, '');
      if (first && !first.startsWith('var(') && !/^(inherit|initial|unset|sans-serif|serif|monospace|system-ui|-apple-system|ui-sans-serif|ui-monospace)$/i.test(first))
        fonts.add(first);
    }
    if (/\.(css|scss|sass|less)$/.test(file)) {
      hardcodedColors += (text.match(/:\s*[^;]*(#[0-9a-f]{3,8}\b|rgba?\(|hsla?\()/gi) ?? []).length;
      tokenRefs += (text.match(/var\(--/g) ?? []).length;
    }
  }

  for (const rule of RULES) {
    const hits = counts.get(rule.id);
    if (!hits.length) continue;
    if (rule.aggregateThreshold && hits.length < rule.aggregateThreshold) continue;
    let severity = rule.severity;
    // Style rules are judgments: at high creative intensity they become notes.
    if (severity === 'style') severity = intensity >= 4 ? 'info' : intensity <= (rule.intensityCeiling ?? 1) ? 'warn' : 'info';
    findings.push({ rule: rule.id, title: rule.title, severity, count: hits.length, occurrences: hits.slice(0, 5), advice: rule.advice, acceptable: rule.acceptable });
  }
  if (animatedFiles > 0 && !reducedMotion) {
    findings.push({
      rule: 'reduced-motion-missing',
      title: 'Animation without any prefers-reduced-motion handling',
      severity: 'error',
      count: animatedFiles,
      occurrences: [],
      advice: 'Provide a reduced-motion path: remove parallax, autoplay and large movement; keep opacity fades under 200ms if needed (see motion/reduced-motion).',
      acceptable: 'Never for motion larger than a few pixels.',
    });
  }
  if (fonts.size > 3) {
    findings.push({
      rule: 'font-sprawl',
      title: `${fonts.size} different font families`,
      severity: 'warn',
      count: fonts.size,
      occurrences: [...fonts].map((f) => ({ excerpt: f })),
      advice: 'Most identities need one or two families (plus a mono for data). Each family costs download time and dilutes voice.',
      acceptable: 'Editorial projects with a deliberate type system.',
    });
  }
  const tokenRatio = hardcodedColors + tokenRefs === 0 ? null : tokenRefs / (hardcodedColors + tokenRefs);
  if (tokenRatio !== null && hardcodedColors > 20 && tokenRatio < 0.5) {
    findings.push({
      rule: 'token-adoption',
      title: `Low design-token adoption (${Math.round(tokenRatio * 100)}% of color values use variables)`,
      severity: 'warn',
      count: hardcodedColors,
      occurrences: [],
      advice: 'Move raw colors into semantic tokens (surface, text, accent, status) so themes and contrast can be managed centrally (see disciplines/design-tokens).',
      acceptable: 'Prototypes.',
    });
  }

  const order = { error: 0, warn: 1, info: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity] || b.count - a.count);
  const summary = {
    files: files.length,
    errors: findings.filter((f) => f.severity === 'error').length,
    warnings: findings.filter((f) => f.severity === 'warn').length,
    notes: findings.filter((f) => f.severity === 'info').length,
    fonts: [...fonts],
    token_ratio: tokenRatio,
    animated_files: animatedFiles,
    reduced_motion: reducedMotion,
  };
  return { root: abs, intensity, summary, findings };
}

export function formatAudit(report) {
  const icon = { error: '✗', warn: '!', info: '·' };
  const lines = [
    `Audited ${report.summary.files} files at intensity ${report.intensity} — ${report.summary.errors} errors, ${report.summary.warnings} warnings, ${report.summary.notes} notes`,
    '',
  ];
  for (const f of report.findings) {
    lines.push(`${icon[f.severity]} ${f.title} (${f.count})`);
    for (const o of f.occurrences.slice(0, 3)) lines.push(`    ${o.file ? `${o.file}:${o.line}  ` : ''}${o.excerpt ?? ''}`);
    lines.push(`    → ${f.advice}`);
    lines.push(`    fine when: ${f.acceptable}`);
  }
  lines.push('', 'Static heuristics only: they flag patterns, not quality. Review rendered screenshots for composition and hierarchy (workflows/review-screenshots).');
  return lines.join('\n');
}
