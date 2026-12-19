// Static design audit. Heuristics over CSS/markup source, never execution.
// Findings are contextual: each carries a note on when the pattern is fine,
// and severity scales with the project's category and intensity envelope.

import fs from 'node:fs';
import path from 'node:path';
import { toPosix } from './paths.mjs';
import { loadDirection, judgeExceptions, verifyDecisions, intensityFor, brandHexes, matchesAny, DIRECTION_FILE } from './direction.mjs';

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

// Evaluation tiers.
//   objective        accessibility, broken behaviour, misleading interaction: can fail the audit
//   engineering      correctness and content problems that are rarely a matter of taste
//   generic          aesthetic defaults: contextual, never an error on their own
//   maintainability  code-health observations
// Generic defaults are judged in combination: one is usually a choice, several
// together with no recorded reason usually mean nobody chose.
const TIERS = {
  'outline-none': 'objective',
  'user-scalable': 'objective',
  'img-alt': 'objective',
  'click-div': 'objective',
  'reduced-motion-missing': 'objective',
  'transition-all': 'engineering',
  'placeholder-content': 'engineering',
  'z-index-escalation': 'maintainability',
  'important-overuse': 'maintainability',
  'font-sprawl': 'maintainability',
  'token-adoption': 'maintainability',
};
export const tierOf = (id) => TIERS[id] ?? 'generic';
export const RULE_TIERS = Object.fromEntries([...RULES.map((r) => [r.id, tierOf(r.id)]), ...Object.entries(TIERS), ['default-typeface', 'generic']]);

// How many unexplained generic defaults it takes to call a combination generic.
// Expressive work legitimately uses more of these techniques, so the bar rises.
const comboThreshold = (intensity) => (intensity >= 4 ? 4 : 3);

/** The CSS rule block that contains a 1-based line. */
function enclosingRule(text, line) {
  const lines = text.split('\n');
  const offset = lines.slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
  const lineEnd = offset + lines[line - 1].length;
  const start = text.lastIndexOf('{', lineEnd);
  const close = text.indexOf('}', offset);
  const open = start < 0 ? offset : text.lastIndexOf('}', start) + 1;
  return text.slice(Math.max(0, open), close < 0 ? lineEnd : close);
}

/** Classify one generic hit as justified (with a basis) or not. */
function justification(ruleId, hit, ctx) {
  const { fileText, intensity, brand, project } = ctx;
  if (ruleId === 'gradient-text') {
    // Image-filled typography uses the same property with a photograph or video.
    const block = enclosingRule(fileText, hit.line);
    if (/url\(|image-set\(/.test(block) && !/(linear|radial|conic)-gradient\(/.test(block)) return 'technique: image-filled typography';
  }
  if (ruleId === 'pulsing-indicator' && /aria-live|data-live|role=["']status/.test(project.markup) && project.reducedMotion)
    return 'functional: tied to a live region, reduced-motion path present';
  if (ruleId === 'glassmorphism-density' && /prefers-reduced-transparency/.test(project.all)) return 'executed: reduced-transparency fallback present';
  if (ruleId === 'glow-shadows' && intensity >= 4) return `context: intensity ${intensity} allows emissive treatments`;
  if (ruleId === 'reveal-on-scroll-everywhere' && intensity >= 4) return `context: narrative reveals expected at intensity ${intensity}`;
  if (['ai-purple-gradient', 'cream-default-surface'].includes(ruleId) && brand.size) {
    const hexes = (hit.excerpt.match(/#[0-9a-f]{6}\b/gi) ?? []).map((h) => h.toLowerCase());
    if (hexes.length && hexes.every((h) => brand.has(h))) return 'brand-derived: colors declared in the project palette';
  }
  return null;
}

export function auditProject(root, options = {}) {
  const abs = path.resolve(root);
  const files = collectFiles(abs, options.limit);
  const rels = files.map((f) => toPosix(path.relative(abs, f)));
  const direction = loadDirection(abs);
  const dir = direction?.errors?.length ? null : direction?.data;
  const baseIntensity = options.intensity ?? 2;
  const decisions = dir ? verifyDecisions(dir, { root: abs, files: rels }) : [];
  const brand = brandHexes(dir, decisions);
  const hitsByRule = new Map(RULES.map((r) => [r.id, []]));
  const texts = new Map();
  let animatedFiles = 0;
  let reducedMotion = false;
  const fonts = new Set();
  let hardcodedColors = 0;
  let tokenRefs = 0;

  for (const [i, file] of files.entries()) {
    const text = fs.readFileSync(file, 'utf8');
    const rel = rels[i];
    texts.set(rel, text);
    const isStyle = /\.(css|scss|sass|less)$/.test(file);
    for (const rule of RULES) {
      if (rule.markupOnly && isStyle) continue;
      for (const hit of rule.test(text)) hitsByRule.get(rule.id).push({ file: rel, ...hit });
    }
    if (ANIMATION_RE.test(text)) animatedFiles++;
    if (hasReducedMotion(text)) reducedMotion = true;
    for (const m of text.matchAll(/font-family\s*:\s*([^;}{"']+|["'][^"']+["'])/gi)) {
      const first = m[1].split(',')[0].trim().replace(/["']/g, '');
      if (first && !first.startsWith('var(') && !/^(inherit|initial|unset|sans-serif|serif|monospace|system-ui|-apple-system|ui-sans-serif|ui-monospace)$/i.test(first))
        fonts.add(first);
    }
    if (isStyle) {
      hardcodedColors += (text.match(/:\s*[^;]*(#[0-9a-f]{3,8}\b|rgba?\(|hsla?\()/gi) ?? []).length;
      tokenRefs += (text.match(/var\(--/g) ?? []).length;
    }
  }
  const all = [...texts.values()].join('\n');
  const project = {
    all,
    markup: [...texts.entries()]
      .filter(([f]) => !/\.(css|scss|sass|less)$/.test(f))
      .map(([, t]) => t)
      .join('\n'),
    reducedMotion,
  };

  const findings = [];
  const push = (f) => findings.push({ occurrences: [], ...f, tier: f.tier ?? tierOf(f.rule) });

  // Generic signals: split hits into justified and unexplained before deciding anything.
  const firing = {};
  for (const rule of RULES) {
    const hits = hitsByRule.get(rule.id);
    if (!hits.length || (rule.aggregateThreshold && hits.length < rule.aggregateThreshold)) continue;
    firing[rule.id] = hits;
  }
  const named = [...fonts];
  const effective = (rel) => intensityFor(rel, dir, baseIntensity);
  if (named.length > 0 && named.every((f) => DEFAULT_FONTS.test(f)) && baseIntensity >= 2) {
    firing['default-typeface'] = named.map((f) => ({ file: '', excerpt: f }));
  }
  const exceptions = judgeExceptions(dir, { root: abs, files: rels, ruleTiers: RULE_TIERS, firing });
  const accepted = exceptions.filter((e) => e.status === 'accepted');

  const signals = [];
  for (const [id, hits] of Object.entries(firing)) {
    const rule = RULES.find((r) => r.id === id);
    const tier = tierOf(id);
    if (tier !== 'generic') {
      const severity = tier === 'objective' ? rule.severity : tier === 'engineering' ? 'warn' : 'info';
      push({ rule: id, title: rule.title, severity, count: hits.length, occurrences: hits.slice(0, 5), advice: rule.advice, acceptable: rule.acceptable });
      continue;
    }
    const classified = hits.map((h) => {
      const ex = accepted.find((e) => e.rule === id && matchesAny(h.file, e.paths));
      if (ex) return { ...h, basis: `exception: ${ex.reason}` };
      const basis = justification(id, h, { fileText: texts.get(h.file) ?? '', intensity: effective(h.file), brand, project });
      return basis ? { ...h, basis } : h;
    });
    const open = classified.filter((h) => !h.basis);
    const meta = rule ?? {
      title: `Only default typefaces (${named.join(', ')})`,
      advice: 'The most common web typefaces carry no voice of their own. Choose type for this audience and content (see disciplines/typography).',
      acceptable: 'Functional tools at intensity 0–1, where neutrality is the point.',
    };
    signals.push({
      rule: id,
      title: meta.title,
      advice: meta.advice,
      acceptable: meta.acceptable,
      hits: classified,
      open: open.length,
      justified: classified.filter((h) => h.basis).map((h) => h.basis),
    });
  }
  const unexplained = signals.filter((s) => s.open > 0);
  const justifiedSignals = signals.filter((s) => s.open === 0);
  const threshold = comboThreshold(baseIntensity);
  const combination = unexplained.length >= threshold;
  for (const s of signals) {
    const justifiedOnly = s.open === 0;
    push({
      rule: s.rule,
      title: s.title,
      severity: combination && !justifiedOnly ? 'warn' : 'info',
      count: s.hits.length,
      occurrences: s.hits.slice(0, 5),
      justified: [...new Set(s.justified)],
      advice: justifiedOnly ? 'Justified: kept visible so reviewers can judge the reasoning.' : s.advice,
      acceptable: s.acceptable,
    });
  }
  if (combination) {
    push({
      rule: 'generic-combination',
      title: `${unexplained.length} unexplained generic defaults together`,
      severity: 'warn',
      count: unexplained.length,
      occurrences: unexplained.map((s) => ({ excerpt: s.rule })),
      advice:
        'Individually each can be a choice; together, with no recorded reason, they read as a template. Revisit art direction (methodologies/art-direction) before polishing, or record the reasoning with evidence in creative-direction.json.',
      acceptable: 'When each default is deliberate and justified in the direction file.',
    });
  }
  if (justifiedSignals.length >= 3) {
    push({
      rule: 'many-justified-departures',
      title: `${justifiedSignals.length} justified departures`,
      severity: 'info',
      count: justifiedSignals.length,
      occurrences: justifiedSignals.map((s) => ({ excerpt: s.rule })),
      advice: 'Each is justified on its own; review them together to make sure they form one direction rather than a collection.',
      acceptable: 'Experimental work.',
    });
  }

  if (animatedFiles > 0 && !reducedMotion) {
    push({
      rule: 'reduced-motion-missing',
      title: 'Animation without any prefers-reduced-motion handling',
      severity: 'error',
      count: animatedFiles,
      advice: 'Provide a reduced-motion path: remove parallax, autoplay and large movement; keep opacity fades under 200ms if needed (see motion/reduced-motion).',
      acceptable: 'Never for motion larger than a few pixels.',
    });
  }
  if (fonts.size > 3) {
    push({
      rule: 'font-sprawl',
      title: `${fonts.size} different font families`,
      severity: 'info',
      count: fonts.size,
      occurrences: named.map((f) => ({ excerpt: f })),
      advice: 'Most identities need one or two families (plus a mono for data). Each family costs download time and dilutes voice.',
      acceptable: 'Editorial projects with a deliberate type system.',
    });
  }
  const tokenRatio = hardcodedColors + tokenRefs === 0 ? null : tokenRefs / (hardcodedColors + tokenRefs);
  if (tokenRatio !== null && hardcodedColors > 20 && tokenRatio < 0.5) {
    push({
      rule: 'token-adoption',
      title: `Low design-token adoption (${Math.round(tokenRatio * 100)}% of color values use variables)`,
      severity: 'info',
      count: hardcodedColors,
      advice: 'Move raw colors into semantic tokens (surface, text, accent, status) so themes and contrast can be managed centrally (see disciplines/design-tokens).',
      acceptable: 'Prototypes.',
    });
  }

  if (direction?.errors?.length)
    push({
      tier: 'direction',
      rule: 'direction-invalid',
      title: `${DIRECTION_FILE} is invalid`,
      severity: 'warn',
      count: direction.errors.length,
      occurrences: direction.errors.map((e) => ({ excerpt: e })),
      advice: 'Fix the file so exceptions and decisions can be checked.',
      acceptable: 'Never.',
    });
  for (const ex of exceptions.filter((e) => e.status !== 'accepted'))
    push({
      rule: `exception-${ex.status}`,
      tier: 'direction',
      title: `Exception for ${ex.rule} ${ex.status}`,
      severity: ex.status === 'rejected' ? 'warn' : 'info',
      count: 1,
      occurrences: ex.why.map((w) => ({ excerpt: w })),
      advice:
        ex.status === 'rejected'
          ? 'An exception needs a narrow scope, a product-specific reason and evidence that resolves in the code.'
          : 'Remove exceptions that no longer apply.',
      acceptable: '—',
    });

  const order = { error: 0, warn: 1, info: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity] || b.count - a.count);
  const objectiveFailures = findings.filter((f) => f.tier === 'objective' && f.severity === 'error').length;
  const verifiedDecisions = decisions.filter((d) => d.verified).length;
  const template_likelihood = combination ? 'high' : unexplained.length > 0 ? 'some' : 'low';
  const verdict = objectiveFailures
    ? 'objective failures'
    : combination
      ? 'generic combination'
      : decisions.length && verifiedDecisions === decisions.length && decisions.length >= 3
        ? 'decisions verified'
        : unexplained.length
          ? 'review'
          : 'no generic combination';
  const strengths = collectStrengths({ texts, decisions, dir, brand, tokenRatio, animatedFiles, reducedMotion });
  const ambition = ambitionCeiling({ findings, objectiveFailures, combination, strengths, verifiedDecisions, dir, decisions });
  const summary = {
    files: files.length,
    errors: findings.filter((f) => f.severity === 'error').length,
    warnings: findings.filter((f) => f.severity === 'warn').length,
    notes: findings.filter((f) => f.severity === 'info').length,
    tiers: Object.fromEntries(['objective', 'engineering', 'generic', 'maintainability'].map((t) => [t, findings.filter((f) => f.tier === t).length])),
    fonts: named,
    token_ratio: tokenRatio,
    animated_files: animatedFiles,
    reduced_motion: reducedMotion,
    template_likelihood,
    template_signals: unexplained.map((s) => s.rule),
    justified_signals: justifiedSignals.map((s) => s.rule),
    verdict,
    strengths,
    ambition,
    direction: direction ? { file: DIRECTION_FILE, valid: !direction.errors.length, decisions, exceptions } : null,
  };
  return { root: abs, intensity: baseIntensity, summary, findings };
}

export function formatAudit(report) {
  const icon = { error: '✗', warn: '!', info: '·' };
  const s = report.summary;
  const lines = [`Audited ${s.files} files at intensity ${report.intensity} — ${s.errors} errors, ${s.warnings} warnings, ${s.notes} notes`, ''];
  const groups = [
    ['objective', 'Objective problems (accessibility, behaviour)'],
    ['engineering', 'Engineering and content'],
    ['generic', 'Contextual aesthetic findings'],
    ['maintainability', 'Maintainability observations'],
    ['direction', 'Direction file'],
  ];
  for (const [tier, heading] of groups) {
    const list = report.findings.filter((f) => f.tier === tier);
    if (!list.length) continue;
    lines.push(heading);
    for (const f of list) {
      lines.push(`  ${icon[f.severity]} ${f.title} (${f.count})${f.justified?.length ? ' — justified' : ''}`);
      const seen = new Set();
      for (const o of f.occurrences) {
        const line = `      ${o.file ? `${o.file}:${o.line}  ` : ''}${o.excerpt ?? ''}`;
        if (seen.size < 3 && !seen.has(line)) seen.add(line) && lines.push(line);
      }
      for (const j of f.justified ?? []) lines.push(`      ✓ ${j.slice(0, 150)}`);
      lines.push(`      → ${f.advice}`);
      if (!f.justified?.length) lines.push(`      fine when: ${f.acceptable}`);
    }
    lines.push('');
  }
  const other = report.findings.filter((f) => !groups.some(([t]) => t === f.tier));
  for (const f of other) lines.push(`${icon[f.severity]} ${f.title}`, ...f.occurrences.map((o) => `    ${o.excerpt}`));
  if (s.direction) {
    lines.push(`Direction (${s.direction.file}):`);
    for (const d of s.direction.decisions) {
      lines.push(`  ${d.verified ? '✓' : '✗'} ${d.claim}`);
      for (const x of d.details) lines.push(`      ${x}`);
      if (d.rendered.length) lines.push(`      + ${d.rendered.length} rendered check(s), verified by the browser tests`);
    }
    for (const e of s.direction.exceptions) lines.push(`  ${e.status === 'accepted' ? '✓' : '✗'} exception ${e.rule}: ${e.status}${e.why.length ? ` (${e.why.join('; ')})` : ''}`);
  } else lines.push(`No ${DIRECTION_FILE}: distinctiveness cannot be verified. Record three product-specific decisions with evidence (core/evaluation.md).`);
  lines.push('', 'Verified strengths (evidence present in the code, not the absence of patterns):');
  if (!s.strengths.length) lines.push('  none found');
  for (const st of s.strengths) lines.push(`  + ${st.label}`, ...st.evidence.slice(0, 3).map((e) => `      ${e}`));
  const am = s.ambition;
  lines.push(
    '',
    `Ambition ceiling from machine evidence: ${am.ceiling} ${am.label}${am.target ? ` · target ${am.target}` : ''}${am.assessed ? ` · human assessment ${am.assessed} by ${am.assessor}` : ''}`,
    ...am.blockers.map((b) => `  next level needs: ${b}`),
    '  Evidence can only rule levels out. Art-directed and exceptional quality are human judgments of the rendered work (core/quality-levels.md).',
  );
  lines.push(
    '',
    `Verdict: ${s.verdict} · template likelihood ${s.template_likelihood}${s.template_signals.length ? ` (unexplained: ${s.template_signals.join(', ')})` : ''}${s.justified_signals.length ? ` · justified: ${s.justified_signals.join(', ')}` : ''}`,
  );
  lines.push(
    'Static heuristics: they flag patterns, not quality. Presence of a decision in code does not prove it is prominent; review rendered screenshots (workflows/review-screenshots).',
  );
  return lines.join('\n');
}

// ---------------------------------------------------------------- positive evidence
// Strengths are things the code demonstrably does, never the absence of generic
// patterns: avoiding gradients is not a creative achievement.
export const LEVELS = ['below functional', 'functional', 'polished', 'distinctive', 'art-directed', 'exceptional'];

function collectStrengths({ texts, decisions, dir, brand, tokenRatio, animatedFiles, reducedMotion }) {
  const css = [...texts.entries()]
    .filter(([f]) => /\.(css|scss|sass|less)$/.test(f) || /\.html?$/.test(f))
    .map(([, t]) => t)
    .join('\n');
  const markup = [...texts.entries()]
    .filter(([f]) => !/\.(css|scss|sass|less)$/.test(f))
    .map(([, t]) => t)
    .join('\n');
  const out = [];
  const add = (id, label, evidence) => out.push({ id, label, evidence });

  const verified = decisions.filter((d) => d.verified);
  if (verified.length)
    add(
      'verified-decisions',
      `${verified.length} product-specific decision(s) verified in code`,
      verified.map((d) => d.claim),
    );
  if (dir?.identity && verified.length >= 3) add('concept', 'A written concept backed by verified decisions', [dir.identity.slice(0, 140)]);
  if (brand.size) add('brand-palette', `Palette derived from the brand (${brand.size} colour(s) cited by verified decisions and used)`, [...brand].slice(0, 6));
  const rendered = decisions.reduce((n, d) => n + (d.rendered?.length ?? 0), 0);
  if (rendered) add('rendered-anchors', `${rendered} decision(s) declared for checking in the rendered page`, ['verified by the browser tests, not by this static audit']);

  const defined = new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
  const uses = (css.match(/var\(--/g) ?? []).length;
  if (defined.size >= 12 && uses >= 30 && (tokenRatio ?? 0) >= 0.6)
    add(
      'token-system',
      `Token system: ${defined.size} custom properties, ${uses} uses, ${Math.round((tokenRatio ?? 0) * 100)}% of colour values through variables`,
      [...defined].slice(0, 8),
    );

  const scaled = new Set([...css.matchAll(/font-size\s*:\s*([^;}]*(?:var\(--|clamp\()[^;}]*)/gi)].map((m) => m[1].trim()));
  const detail = [
    /tabular-nums|font-variant-numeric/,
    /font-feature-settings/,
    /text-wrap\s*:\s*(balance|pretty)/,
    /hanging-punctuation/,
    /font-optical-sizing|font-variation-settings/,
    /letter-spacing/,
  ].filter((r) => r.test(css));
  if (scaled.size >= 3 && detail.length >= 2)
    add(
      'type-system',
      `Typographic system: ${scaled.size} scale steps, ${detail.length} detail features`,
      [...scaled].slice(0, 4).concat(detail.map((r) => r.source.split('|')[0])),
    );

  const easing = /cubic-bezier\(|linear\([^)]*,|var\(--ease/.test(css);
  if (animatedFiles && reducedMotion && easing)
    add('motion-craft', 'Motion with custom easing and a reduced-motion path', ['custom easing curves', 'prefers-reduced-motion handled']);

  const states = [
    /:hover/,
    /:active/,
    /:disabled|\[disabled\]/,
    /\[aria-pressed/,
    /\[aria-expanded/,
    /\[aria-current/,
    /\[aria-selected/,
    /:invalid|\[aria-invalid/,
    /:checked/,
  ].filter((r) => r.test(css));
  if (/:focus-visible/.test(css) && states.length >= 3)
    add(
      'state-coverage',
      `Interaction states designed: focus-visible plus ${states.length} other states`,
      states.map((r) => r.source.replace(/\\/g, '')),
    );

  const svgs = (markup.match(/<svg\b/g) ?? []).length + [...texts.keys()].filter((f) => f.endsWith('.svg')).length;
  const sized = (markup.match(/<img\b[^>]*(srcset=|width=)[^>]*>/g) ?? []).length;
  if (svgs >= 3 || sized >= 2) add('original-assets', `Authored assets: ${svgs} SVG drawing(s), ${sized} sized or responsive image(s)`, []);
  return out;
}

function ambitionCeiling({ findings, objectiveFailures, combination, strengths, verifiedDecisions, dir, decisions }) {
  const has = (id) => strengths.some((s) => s.id === id);
  const blockers = [];
  let ceiling = objectiveFailures ? 0 : 1;
  if (ceiling === 0) blockers.push('fix the objective failures');
  const polished =
    ceiling >= 1 &&
    has('token-system') &&
    has('state-coverage') &&
    !findings.some((f) => f.tier === 'engineering' && f.severity !== 'info') &&
    !findings.some((f) => ['font-sprawl', 'token-adoption'].includes(f.rule));
  if (ceiling === 1) polished ? (ceiling = 2) : blockers.push('a token system, designed interaction states and clean engineering findings');
  const distinctive = verifiedDecisions >= 3 && verifiedDecisions === decisions.length && !combination;
  if (ceiling === 2) distinctive ? (ceiling = 3) : blockers.push('three product-specific decisions verified in code, and no unexplained generic combination');
  const artDirected = dir?.identity && has('concept') && has('rendered-anchors') && strengths.length >= 6;
  if (ceiling === 3) artDirected ? (ceiling = 4) : blockers.push('a concept, rendered checks of the decisions, and broad evidence of craft (6+ strengths)');
  if (ceiling === 4) blockers.push('exceptional is never assigned by a machine: it needs human review of the rendered work');
  return {
    ceiling,
    label: LEVELS[ceiling],
    blockers: blockers.slice(0, 1),
    target: dir?.ambition?.target ?? null,
    assessed: dir?.ambition?.assessed ?? null,
    assessor: dir?.ambition?.assessor ?? null,
  };
}
