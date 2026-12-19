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
const lineMatches = (re) => {
  const global = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
  return (text) => {
    const hits = [];
    text.split('\n').forEach((line, i) => {
      // One occurrence per match, so minified or one-line markup is not undercounted.
      for (const _ of line.matchAll(global)) hits.push({ line: i + 1, excerpt: line.trim().slice(0, 140) });
    });
    return hits;
  };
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
    slop: true,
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
    slop: true,
    title: 'Default "AI" purple/indigo-to-pink gradient',
    severity: 'style',
    test: lineMatches(/from-(purple|violet|indigo|fuchsia)-\d{3}[^"'`]*to-(pink|blue|cyan|purple|fuchsia)-\d{3}|#(667eea|764ba2|8b5cf6|a855f7)\b/i),
    advice: 'This palette is the most recognizable template aesthetic. Derive color from the brand, content or audience instead (see disciplines/color).',
    acceptable: 'When it genuinely is the brand palette and is applied with intent.',
  },
  {
    id: 'glassmorphism-density',
    slop: true,
    title: 'Frequent backdrop blur (glassmorphism)',
    severity: 'style',
    aggregateThreshold: 6,
    test: lineMatches(/backdrop-filter\s*:|\bbackdrop-blur(-[a-z0-9]+)?\b/),
    advice: 'Backdrop blur is expensive and lowers text contrast over busy content. Keep it for one layer that truly floats over content (e.g. a sticky nav).',
    acceptable: 'A single overlay surface over imagery, with a solid fallback for prefers-reduced-transparency.',
  },
  {
    id: 'radius-inflation',
    slop: true,
    title: 'Large radii everywhere',
    severity: 'style',
    aggregateThreshold: 25,
    test: lineMatches(/border-radius\s*:\s*(2[4-9]|[3-9]\d)px|\brounded-(2xl|3xl|\[\d{2,}px\])\b/),
    advice: 'Uniformly pillowy containers read as template. Choose a radius scale that expresses the brand (sharp, soft, mixed) and use it consistently.',
    acceptable: 'Soft, friendly identities where radius is a deliberate token.',
  },
  {
    id: 'emoji-icons',
    slop: true,
    title: 'Emoji used as interface icons',
    severity: 'style',
    aggregateThreshold: 6,
    test: lineMatches(/>\s*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\s*</u),
    advice: 'Emoji render differently per platform and carry arbitrary meaning. Use a consistent icon set with accessible labels, or no icon.',
    acceptable: 'Conversational and playful contexts where emoji are part of the voice.',
  },
  {
    id: 'generic-copy',
    title: 'Template marketing copy',
    severity: 'style',
    slop: true,
    aggregateThreshold: 2,
    markupOnly: true,
    test: lineMatches(
      /\b(unlock (the|your)|elevate your|supercharge|seamless(ly)? (integrat|experience)|revolutioni[sz]e|empower(s|ing)? (you|your|teams)|next[- ]level|cutting[- ]edge|game[- ]changer|in today's fast[- ]paced|take (it|your \w+) to the next|unleash|effortless(ly)?|all[- ]in[- ]one (platform|solution)|transform (the way|your))\b/i,
    ),
    advice:
      'Interchangeable superlatives tell the reader nothing. Say what the product does, for whom, with a number or a concrete noun ("Shows every pump outage within 30 seconds").',
    acceptable: 'Quoted customer language, or deliberate parody.',
  },
  {
    id: 'placeholder-content',
    title: 'Placeholder content left in the interface',
    severity: 'warn',
    slop: true,
    markupOnly: true,
    test: lineMatches(/\blorem ipsum\b|\bdolor sit amet\b|\bJohn Doe\b|\bJane Doe\b|\bAcme (Inc|Corp)\b|\byour company\b|\bFeature (one|two|three|1|2|3)\b/i),
    advice: 'Placeholder text hides whether the layout survives real content (long names, real numbers, empty states). Use realistic, specific content.',
    acceptable: 'Component documentation and test fixtures.',
  },
  {
    id: 'gradient-text',
    title: 'Gradient-filled headline text',
    severity: 'style',
    slop: true,
    test: lineMatches(/background-clip\s*:\s*text|-webkit-background-clip\s*:\s*text|\bbg-clip-text\b/),
    advice: 'Gradient text is a stock generated-site move and often fails contrast across part of the gradient. Let weight, size and spacing carry emphasis.',
    acceptable: 'One display word in an identity built around that material, with contrast checked at both ends.',
  },
  {
    id: 'glow-shadows',
    title: 'Colored glow shadows',
    severity: 'style',
    slop: true,
    aggregateThreshold: 3,
    test: lineMatches(
      /box-shadow\s*:[^;}]*0\s+0\s+(3\d|[4-9]\d|\d{3})px[^;}]*(rgba?\((?!0,\s*0,\s*0)|#(?!000)[0-9a-f]{3,6})|\bshadow-(purple|violet|indigo|fuchsia|pink|cyan|blue)-\d{3}/i,
    ),
    advice:
      'Neon glows around cards and buttons imitate depth without a light source. Use tone and spacing for elevation; keep glow for emissive things (screens, lights) in the content.',
    acceptable: 'Night, synthwave or emissive-material identities where glow has a source.',
    intensityCeiling: 3,
  },
  {
    id: 'reveal-on-scroll-everywhere',
    title: 'Scroll reveal applied to many blocks',
    severity: 'style',
    slop: true,
    aggregateThreshold: 6,
    test: lineMatches(/\bdata-aos="[^"]*"|\bfade-?up\b|\bfadeInUp\b|\breveal-on-scroll\b|whileInView=|\bclass="[^"]*\breveal\b/),
    advice: 'Content that fades up on every scroll delays reading and stops meaning anything. Show content by default; spend motion on one narrative moment or on state changes.',
    acceptable: 'A single, purposeful narrative reveal (see motion/scroll-choreography).',
  },
  {
    id: 'pulsing-indicator',
    title: 'Pulsing indicator animation',
    severity: 'style',
    slop: true,
    test: lineMatches(/\banimate-(pulse|ping)\b|@keyframes\s+(pulse|ping)\b|animation(-name)?\s*:[^;]*\b(pulse|ping)\b/),
    advice: 'Pulsing dots simulate liveness decoratively and pull the eye on every screen. Use a static indicator with a text label ("Live · Room 2.1").',
    acceptable: 'Data that is genuinely changing right now, and never under reduced motion.',
  },
  {
    id: 'hero-eyebrow',
    title: 'Eyebrow label above the main headline',
    severity: 'style',
    slop: true,
    markupOnly: true,
    test: (text) => {
      const hits = [];
      const lines = text.split('\n');
      lines.forEach((line, i) => {
        if (/class(Name)?=["'{][^"'}]*\b(eyebrow|kicker|overline|pre-?title|tagline-pill)\b/i.test(line) && /<h1\b/i.test(lines.slice(i, i + 3).join('\n')))
          hits.push({ line: i + 1, excerpt: line.trim().slice(0, 140) });
      });
      return hits;
    },
    advice:
      'A small uppercase label or pill over an oversized headline is the default generated hero. Fold the kicker into the headline, or set it as a breadcrumb, colophon or specification line.',
    acceptable: 'A real breadcrumb or section number in an editorial system.',
  },
  {
    id: 'cream-default-surface',
    title: 'Warm cream or beige page surface',
    severity: 'style',
    slop: true,
    test: (text) => {
      const hits = [];
      text.split('\n').forEach((line, i) => {
        const m = line.match(
          /(?:(?:^|[\s{;])(?:html|body|:root)\b[^{]*\{[^}]*background(?:-color)?\s*:|--(?:bg|background|surface|paper|page|canvas)[\w-]*\s*:)\s*[^;]*?#([0-9a-f]{6})\b/i,
        );
        if (!m) return;
        const [r, g, b] = [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16));
        if (r >= 0xe8 && r >= g && g >= b && r - b >= 0x0c && r - b <= 0x30) hits.push({ line: i + 1, excerpt: line.trim().slice(0, 140) });
      });
      return hits;
    },
    advice:
      'Warm off-white has replaced purple as the reflexive "tasteful" generated surface. Derive the surface from the domain: cool neutrals for operations, the product\'s own material, or a dark ground.',
    acceptable: 'Paper, print or craft identities where the stock is the material, with the reason written down.',
  },
];

const DEFAULT_FONTS = /^(inter|roboto|poppins|montserrat|open sans|lato|arial|helvetica|plus jakarta sans|dm sans)$/i;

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
    const isStyle = /\.(css|scss|sass|less)$/.test(file);
    for (const rule of RULES) {
      if (rule.markupOnly && isStyle) continue;
      for (const hit of rule.test(text)) counts.get(rule.id).push({ file: rel, ...hit });
    }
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
    // Generic-AI tells (slop) warn up to intensity 3; elsewhere the category ceiling decides.
    if (severity === 'style' && rule.slop && !rule.intensityCeiling) severity = intensity >= 4 ? 'info' : 'warn';
    if (severity === 'style') severity = intensity >= 4 ? 'info' : intensity <= (rule.intensityCeiling ?? 1) ? 'warn' : 'info';
    findings.push({
      rule: rule.id,
      title: rule.title,
      severity,
      slop: Boolean(rule.slop),
      count: hits.length,
      occurrences: hits.slice(0, 5),
      advice: rule.advice,
      acceptable: rule.acceptable,
    });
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
  const named = [...fonts];
  if (named.length > 0 && named.every((f) => DEFAULT_FONTS.test(f))) {
    findings.push({
      rule: 'default-typeface',
      title: `Only default typefaces (${named.join(', ')})`,
      severity: intensity >= 2 ? 'warn' : 'info',
      slop: true,
      count: named.length,
      occurrences: named.map((f) => ({ excerpt: f })),
      advice:
        'The most common web typefaces carry no voice of their own. Choose type for this audience and content (see disciplines/typography); a well-set system stack is better than an unconsidered default.',
      acceptable: 'Functional tools at intensity 0–1, where neutrality is the point.',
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

  // Template likelihood: how many distinct generic-AI tells are present. One is
  // often deliberate; three or more together usually means nobody decided.
  const slopSignals = [
    ...new Set([
      ...findings.filter((f) => f.slop).map((f) => f.rule),
      ...['generic-copy', 'reveal-on-scroll-everywhere', 'glow-shadows', 'gradient-text', 'ai-purple-gradient'].filter((id) => counts.get(id).length > 0),
    ]),
  ];
  const template_likelihood = slopSignals.length >= 3 ? 'high' : slopSignals.length >= 1 ? 'some' : 'low';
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
    template_likelihood,
    template_signals: slopSignals,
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
  const tl = report.summary.template_likelihood;
  lines.push(
    '',
    `Template likelihood: ${tl}${report.summary.template_signals.length ? ` (${report.summary.template_signals.join(', ')})` : ''}${tl === 'high' ? ' — several generic-AI defaults together; revisit art direction before polishing.' : ''}`,
  );
  lines.push('', 'Static heuristics only: they flag patterns, not quality. Review rendered screenshots for composition and hierarchy (workflows/review-screenshots).');
  return lines.join('\n');
}
