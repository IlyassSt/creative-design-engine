// Prompt composition. A template is a set of section blocks, each tagged with
// the task sizes it belongs to. The composer keeps the blocks for the routed
// size, fills parameters from the route result, drops lines whose parameters
// are all empty, and wraps each block in <section> tags.

import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './frontmatter.mjs';
import { route as routeBrief } from './router.mjs';
import { ROOT } from './paths.mjs';

const SECTION_RE = /^<!--\s*section:\s*([a-z_]+)\s*\|\s*sizes:\s*([a-z,\s]+?)\s*-->\s*$/;

export function parseTemplate(source) {
  const { data, body } = parseFrontmatter(source);
  const start = body.search(/^##\s+Template\s*$/m);
  if (start === -1) throw new Error(`template ${data.id} has no "## Template" section`);
  const rest = body.slice(start).split('\n').slice(1);
  const blocks = [];
  let current = null;
  for (const line of rest) {
    if (/^##\s+/.test(line)) break;
    const match = SECTION_RE.exec(line.trim());
    if (match) {
      current = {
        name: match[1],
        sizes: match[2]
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        lines: [],
      };
      blocks.push(current);
    } else if (current) {
      current.lines.push(line);
    }
  }
  return { meta: data, blocks };
}

export function listPatterns(root = ROOT) {
  const dir = path.join(root, 'templates/prompts');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .map((f) => f.replace(/\.md$/, ''))
    .sort();
}

export function loadTemplate(name, root = ROOT) {
  const id = name.replace(/^templates\/prompts\//, '');
  const file = path.join(root, 'templates/prompts', `${id}.md`);
  if (!fs.existsSync(file)) throw new Error(`unknown prompt pattern "${name}". Available: ${listPatterns(root).join(', ')}`);
  return parseTemplate(fs.readFileSync(file, 'utf8'));
}

const asList = (items) => (items && items.length ? items.map((i) => `- ${i}`).join('\n') : '');

/** Built-in parameter values derived from a route result. */
export function builtinParams(r, profile) {
  const techniques = r.modules.filter((m) => m.type === 'style' || m.type === 'technique').map((m) => `${m.title} — ${m.summary}`);
  const disciplines = r.modules.filter((m) => m.type === 'discipline').map((m) => m.title);
  const stack = profile?.frameworks?.length ? `${profile.frameworks.join(', ')}${profile.styling?.length ? ` with ${profile.styling.join(', ')}` : ''}` : '';
  const constraints = [];
  if (r.intensity.value <= 1) constraints.push('No decorative motion or ornamental effects; every visual element must carry information or affordance.');
  if (r.flags.includes('intensity-conflict'))
    constraints.push(`Hold creative intensity at ${r.intensity.value}/5 (${r.intensity.label}); confine any expressive request to a non-critical surface.`);
  if (r.size !== 'micro' && r.task?.id !== 'quick') {
    constraints.push(
      'Common defaults (purple or indigo gradients, gradient text, glow shadows, glass cards, one large radius everywhere, emoji icons, a fade-up on every block, Inter-only type, a centered headline over two buttons, an eyebrow above the hero, three identical icon cards, a cream default surface, pulsing dots, copy such as "unlock" or "seamless") are not banned. Each needs a reason tied to this product; several unexplained defaults together read as a template.',
      'Record three product-specific decisions in creative-direction.json, each with evidence the audit can find (a token, a typeface, a selector), and record any deliberate departure as an exception with a reason and evidence. Set an ambition target (1 functional to 5 exceptional) separately from intensity: a restrained surface can still be art-directed (core/quality-levels). Then run `creative audit`, resolve objective failures and review its verified strengths; quality above distinctive is judged on rendered screenshots.',
    );
  }
  if (profile?.animation?.length) constraints.push(`Reuse the animation stack already installed (${profile.animation.join(', ')}) instead of adding another library.`);
  return {
    brief: r.brief,
    category: r.category?.id ?? '',
    category_name: r.category?.name.toLowerCase() ?? 'product',
    intensity: String(r.intensity.value),
    intensity_label: r.intensity.label,
    priorities: asList(r.priorities),
    acceptance: asList(r.acceptance),
    techniques: asList(techniques),
    motion_profile: r.motion_profile,
    stack,
    constraints: asList(constraints),
    size: r.size,
    disciplines: disciplines.join(', '),
    resources: asList(r.resources.map((x) => `${x.name} (${x.license}) — ${x.reason}`)),
  };
}

/** Render a parsed template for a size with the given parameter values. */
export function renderTemplate(template, size, params) {
  const declared = new Set(template.meta.parameters ?? []);
  const out = [];
  for (const block of template.blocks) {
    if (!block.sizes.includes(size)) continue;
    const lines = [];
    for (const line of block.lines) {
      const names = [...line.matchAll(/\{\{\s*([a-z_]+)\s*\}\}/g)].map((m) => m[1]);
      if (names.length) {
        const values = names.map((n) => params[n]);
        const allEmpty = values.every((v) => v === undefined || v === null || v === '');
        const onlyBuiltins = names.every((n) => !declared.has(n));
        if (allEmpty && onlyBuiltins) continue;
      }
      lines.push(
        line.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (match, n, offset) => {
          const v = params[n];
          if (v === undefined || v === null || v === '') return declared.has(n) ? `‹${n}›` : '';
          // A bullet list substituted after other text starts on its own line.
          const isList = String(v).startsWith('- ');
          return isList && line.slice(0, offset).trim() ? `\n${v}` : String(v);
        }),
      );
    }
    const text = lines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (text) out.push(`<${block.name}>\n${text}\n</${block.name}>`);
  }
  return out.join('\n\n');
}

/** Compose a prompt for a pattern and brief. */
export function composePrompt(pattern, brief, options = {}) {
  const root = options.root ?? ROOT;
  const r = options.route ?? routeBrief(brief, options);
  const template = loadTemplate(pattern ?? r.prompt_pattern ?? 'component-refinement', root);
  const params = { ...builtinParams(r, options.profile), ...(options.params ?? {}) };
  const text = renderTemplate(template, options.size ?? r.size, params);
  return { pattern: template.meta.id, size: options.size ?? r.size, text, tokens: Math.ceil(text.length / 4), route: r };
}
