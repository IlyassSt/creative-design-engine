// Resource synchronization: run adapters for each source, sanitize, dedupe,
// detect changes against the last observation, and stage results for human
// review. Nothing here edits trusted knowledge; `review --approve` does that
// explicitly, and only for whitelisted structured fields.

import fs from 'node:fs';
import path from 'node:path';
import { createFetcher, hashContent } from './fetcher.mjs';
import { ADAPTERS } from './adapters.mjs';
import { sanitizeObservation } from './sanitize.mjs';
import { ROOT } from '../paths.mjs';

const STAGING = 'research/staging';

export function loadSources(root = ROOT) {
  const doc = JSON.parse(fs.readFileSync(path.join(root, 'research/sources.json'), 'utf8'));
  return doc.sources;
}

/** Stable hash of an observation for change detection (order-insensitive keys). */
export function observationHash(obs) {
  const stable = (v) =>
    Array.isArray(v)
      ? v.map(stable)
      : v && typeof v === 'object'
        ? Object.fromEntries(
            Object.keys(v)
              .sort()
              .map((k) => [k, stable(v[k])]),
          )
        : v;
  return hashContent(JSON.stringify(stable(obs))).slice(0, 16);
}

/**
 * Run sync. Options: root, fetch (injectable), only (resource ids), dryRun,
 * cacheDir, minIntervalMs, retries, today (YYYY-MM-DD), sleep.
 */
export async function syncResources(options = {}) {
  const root = options.root ?? ROOT;
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  const fetcher = createFetcher({
    fetch: options.fetch,
    cacheDir: options.cacheDir ?? path.join(root, '.creative-cache/http'),
    minIntervalMs: options.minIntervalMs,
    retries: options.retries,
    backoffMs: options.backoffMs,
    sleep: options.sleep,
  });
  let sources = loadSources(root).filter((s) => s.adapter !== 'manual');
  if (options.only?.length) sources = sources.filter((s) => options.only.includes(s.resource));

  // Deduplicate identical (adapter, target) pairs shared by several resources.
  const seen = new Map();
  const results = [];
  for (const source of sources) {
    const key = `${source.adapter}:${source.target}`;
    const adapter = ADAPTERS[source.adapter];
    if (!adapter) {
      results.push({ source, status: 'error', error: `unknown adapter "${source.adapter}"` });
      continue;
    }
    try {
      if (!seen.has(key)) seen.set(key, adapter(fetcher, source));
      const raw = await seen.get(key);
      const { observation, flags } = sanitizeObservation(raw.observation);
      results.push({ source, status: 'ok', observation, flags, content_hash: raw.hash, observation_hash: observationHash(observation) });
    } catch (error) {
      results.push({ source, status: error.status === 'robots' ? 'blocked' : 'error', error: error.message });
    }
  }

  const stagingDir = path.join(root, STAGING);
  const staged = [];
  for (const r of results.filter((x) => x.status === 'ok')) {
    const file = path.join(stagingDir, `${r.source.resource}.${r.source.adapter}.json`);
    const previous = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
    const changed = !previous || previous.observation_hash !== r.observation_hash;
    r.change = previous ? (changed ? 'changed' : 'unchanged') : 'new';
    if (!changed) continue;
    const record = {
      resource: r.source.resource,
      adapter: r.source.adapter,
      target: r.source.target,
      retrieved: today,
      trust: 'untrusted',
      review: r.flags.length ? 'flagged' : 'pending',
      flags: r.flags,
      content_hash: r.content_hash,
      observation_hash: r.observation_hash,
      previous: previous?.observation ?? null,
      observation: r.observation,
    };
    staged.push(record);
    if (!options.dryRun) {
      fs.mkdirSync(stagingDir, { recursive: true });
      fs.writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
    }
  }
  return { results, staged, stats: fetcher.stats };
}

export function listStaged(root = ROOT) {
  const dir = path.join(root, STAGING);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ file: f, ...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }));
}

/**
 * Approve staged observations for one resource: copies whitelisted structured
 * fields into the catalog entry's `observed` record and refreshes provenance.
 * Free text from the web never enters the catalog's guidance fields.
 */
export function approveStaged(resourceId, options = {}) {
  const root = options.root ?? ROOT;
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  const records = listStaged(root).filter((r) => r.resource === resourceId);
  if (!records.length) throw new Error(`nothing staged for "${resourceId}"`);
  const flagged = records.filter((r) => r.review === 'flagged');
  if (flagged.length && !options.acceptFlagged)
    throw new Error(`staged data for "${resourceId}" is flagged (${flagged.flatMap((r) => r.flags).join('; ')}); inspect it and pass --accept-flagged to approve anyway`);
  const catalogFile = path.join(root, 'resources/catalog', `${resourceId}.json`);
  if (!fs.existsSync(catalogFile)) throw new Error(`no catalog entry resources/catalog/${resourceId}.json`);
  const entry = JSON.parse(fs.readFileSync(catalogFile, 'utf8'));
  const WHITELIST = ['version', 'license', 'deprecated', 'archived', 'pushed', 'modified', 'stars', 'items', 'urls', 'content_signals', 'title'];
  entry.observed = { ...(entry.observed ?? {}) };
  for (const r of records) {
    const picked = Object.fromEntries(Object.entries(r.observation).filter(([k]) => WHITELIST.includes(k)));
    entry.observed[r.adapter] = { ...picked, retrieved: r.retrieved };
    const url = r.adapter === 'npm' ? `https://www.npmjs.com/package/${r.target}` : r.adapter === 'github' ? `https://github.com/${r.target}` : r.target;
    if (!entry.provenance.sources.includes(url)) entry.provenance.sources.push(url);
  }
  entry.provenance.verified = today;
  const changes = [];
  const npmLicense = entry.observed.npm?.license;
  const ghLicense = entry.observed.github?.license;
  const observedLicense = ghLicense ?? npmLicense;
  if (observedLicense && entry.license.spdx && observedLicense !== entry.license.spdx)
    changes.push(`license differs: catalog ${entry.license.spdx}, observed ${observedLicense} — review manually`);
  if (entry.observed.npm?.deprecated) changes.push(`npm package is deprecated: ${entry.observed.npm.deprecated}`);
  if (entry.observed.github?.archived) changes.push('GitHub repository is archived');
  if (!options.dryRun) {
    fs.writeFileSync(catalogFile, `${JSON.stringify(entry, null, 2)}\n`);
    for (const r of records) fs.rmSync(path.join(root, 'research/staging', r.file));
  }
  return { resource: resourceId, applied: records.length, changes };
}
