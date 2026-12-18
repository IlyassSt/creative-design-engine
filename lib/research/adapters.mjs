// Resource adapters, in order of preference: official registry/API → GitHub →
// structured page data → sitemap. Each returns a raw observation object that
// is sanitized before it is stored. Adding a source = adding a function here
// and an entry in research/sources.json.

import { cleanText } from './sanitize.mjs';

const SPDX_ALIASES = { NOASSERTION: null, Other: null };

/** npm registry metadata: version, license, deprecation, repository. */
async function npm(fetcher, source) {
  const name = source.target;
  const { json, hash } = await fetcher.getJson(`https://registry.npmjs.org/${name.replace('/', '%2F')}`);
  const latest = json['dist-tags']?.latest;
  const manifest = latest ? (json.versions?.[latest] ?? {}) : {};
  const license = typeof manifest.license === 'string' ? manifest.license : (manifest.license?.type ?? json.license ?? null);
  return {
    hash,
    observation: {
      package: name,
      version: latest ?? null,
      license,
      description: json.description ?? null,
      homepage: json.homepage ?? null,
      deprecated: manifest.deprecated ? String(manifest.deprecated) : null,
      modified: json.time?.modified?.slice(0, 10) ?? null,
    },
  };
}

/** GitHub REST API: license (SPDX), activity, archive state. */
async function github(fetcher, source) {
  const { json, hash } = await fetcher.getJson(`https://api.github.com/repos/${source.target}`);
  return {
    hash,
    observation: {
      repo: json.html_url ?? null,
      license: SPDX_ALIASES[json.license?.spdx_id] === null ? null : (json.license?.spdx_id ?? null),
      description: json.description ?? null,
      stars: json.stargazers_count ?? null,
      archived: Boolean(json.archived),
      pushed: json.pushed_at?.slice(0, 10) ?? null,
      homepage: json.homepage || null,
    },
  };
}

/** shadcn-format registry index (registry.json or r/index.json). */
async function shadcnRegistry(fetcher, source) {
  const { json, hash } = await fetcher.getJson(source.target);
  const items = Array.isArray(json) ? json : Array.isArray(json.items) ? json.items : null;
  if (!items) throw new Error(`no items array in registry ${source.target}`);
  const types = {};
  for (const item of items) types[item.type ?? 'unknown'] = (types[item.type ?? 'unknown'] ?? 0) + 1;
  return {
    hash,
    observation: {
      registry: source.target,
      name: json.name ?? null,
      items: items.length,
      item_types: types,
      sample: items
        .slice(0, 8)
        .map((i) => i.name)
        .filter(Boolean),
    },
  };
}

/** Extract metadata from HTML: title, description, canonical, JSON-LD types. */
export function extractHtmlMetadata(html) {
  const meta = (attr, name) => {
    const re = new RegExp(`<meta[^>]+${attr}=["']${name}["'][^>]*>`, 'i');
    const tag = re.exec(html)?.[0];
    return tag ? (/content=["']([^"']*)["']/i.exec(tag)?.[1] ?? null) : null;
  };
  const jsonLd = [];
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1]);
      for (const node of [].concat(data['@graph'] ?? data)) if (node && node['@type']) jsonLd.push([].concat(node['@type']).join('/'));
    } catch {
      // Malformed JSON-LD is ignored, never evaluated.
    }
  }
  return {
    title: cleanText(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1], 200),
    description: meta('name', 'description') ?? meta('property', 'og:description'),
    og_title: meta('property', 'og:title'),
    canonical: /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i.exec(html)?.[1] ?? null,
    json_ld_types: [...new Set(jsonLd)],
  };
}

async function htmlMeta(fetcher, source) {
  const { text, hash, contentSignals } = await fetcher.get(source.target, { accept: 'text/html' });
  const observation = extractHtmlMetadata(text);
  if (contentSignals && Object.keys(contentSignals).length) observation.content_signals = Object.entries(contentSignals).map(([k, v]) => `${k}=${v}`);
  return { hash, observation };
}

/** Sitemap: count and sample URLs under an optional path prefix. */
export function extractSitemap(xml, prefix = '') {
  const urls = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1]);
  const filtered = prefix ? urls.filter((u) => new URL(u).pathname.startsWith(prefix)) : urls;
  return { urls: filtered.length, sample: filtered.slice(0, 10) };
}

async function sitemap(fetcher, source) {
  const { text, hash } = await fetcher.get(source.target, { accept: 'application/xml' });
  return { hash, observation: extractSitemap(text, source.prefix ?? '') };
}

export const ADAPTERS = { npm, github, 'shadcn-registry': shadcnRegistry, 'html-meta': htmlMeta, sitemap };
