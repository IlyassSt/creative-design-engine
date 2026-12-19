import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './frontmatter.mjs';
import { KNOWLEDGE_DIRS } from './schema.mjs';
import { ROOT, toPosix } from './paths.mjs';

/** Split a Markdown body into H2 sections: [{ heading, content, line }]. */
export function splitSections(body, startLine = 1) {
  const sections = [];
  let current = null;
  let inFence = false;
  body.split('\n').forEach((line, i) => {
    if (/^(```|~~~)/.test(line)) inFence = !inFence;
    const match = !inFence && /^##\s+(.+?)\s*$/.exec(line);
    if (match) {
      current = { heading: match[1], content: '', line: startLine + i };
      sections.push(current);
    } else if (current) {
      current.content += `${line}\n`;
    }
  });
  return sections;
}

function walkMarkdown(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdown(full));
    else if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'README.md') out.push(full);
  }
  return out.sort();
}

/**
 * Load every knowledge module under root. Parse failures are returned as
 * entries with an `error` so the validator can report them all at once.
 */
export function loadModules(root = ROOT) {
  const modules = [];
  for (const dir of KNOWLEDGE_DIRS) {
    for (const file of walkMarkdown(path.join(root, dir))) {
      const rel = toPosix(path.relative(root, file));
      const expectedId = rel.replace(/\.md$/, '');
      const source = fs.readFileSync(file, 'utf8');
      try {
        const { data, body, bodyStartLine } = parseFrontmatter(source);
        modules.push({ path: rel, expectedId, dir, data, body, sections: splitSections(body, bodyStartLine), bytes: Buffer.byteLength(source) });
      } catch (error) {
        modules.push({ path: rel, expectedId, dir, error });
      }
    }
  }
  return modules;
}

/** Rough token estimate used to budget context (≈4 characters per token). */
export const estimateTokens = (bytes) => Math.ceil(bytes / 4);

/** Compact index consumed by the router; also written to knowledge-index.json. */
export function buildIndex(root = ROOT) {
  const modules = loadModules(root).filter((m) => !m.error);
  return {
    version: 1,
    generated_by: 'creative index',
    modules: modules.map((m) => ({
      id: m.data.id,
      type: m.data.type,
      title: m.data.title,
      summary: m.data.summary,
      path: m.path,
      categories: m.data.categories ?? [],
      avoid: m.data.avoid ?? [],
      tasks: m.data.tasks ?? [],
      intensity: m.data.intensity ?? null,
      keywords: m.data.keywords ?? [],
      cost: m.data.cost ?? null,
      related: m.data.related ?? [],
      requires: m.data.requires ?? [],
      size: m.data.size ?? null,
      tokens: estimateTokens(m.bytes),
      ...(m.data.type === 'pattern'
        ? {
            material: m.data.material ?? [],
            composition: m.data.composition ?? null,
            motion_language: m.data.motion_language ?? null,
            a11y_risk: m.data.a11y_risk ?? null,
            conflicts: m.data.conflicts ?? [],
            uses: m.data.uses ?? [],
            stack: m.data.stack ?? [],
            typography: m.data.typography ?? null,
            assets: m.data.assets ?? null,
            tradeoff: m.data.tradeoff ?? null,
            verification: m.data.verification ?? null,
            sources: m.data.sources ?? [],
          }
        : {}),
    })),
  };
}

let cachedIndex = null;

/** Load the index: prefer a live build so edits are reflected immediately. */
export function getIndex(root = ROOT) {
  if (cachedIndex && cachedIndex.root === root) return cachedIndex.index;
  let index;
  try {
    index = buildIndex(root);
  } catch {
    index = JSON.parse(fs.readFileSync(path.join(root, 'knowledge-index.json'), 'utf8'));
  }
  cachedIndex = { root, index };
  return index;
}

export function readJson(relPath, root = ROOT) {
  return JSON.parse(fs.readFileSync(path.join(root, relPath), 'utf8'));
}
