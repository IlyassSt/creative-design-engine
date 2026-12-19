// Polite HTTP fetching: per-host rate limiting, retries with backoff,
// robots.txt compliance, a content-addressed local cache, and response size
// limits. The fetch implementation is injectable for deterministic tests.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const USER_AGENT = 'creative-design-engine-research/0.1 (+https://github.com/IlyassSt/creative-design-engine)';
const MAX_BYTES = 2 * 1024 * 1024;

// An AI agent drives this fetcher, so a site that opts out of Claude's crawlers
// is honoured even when it says nothing about our own user agent.
export const AGENT_TOKENS = ['ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'Claude-Web'];

export const hashContent = (text) => crypto.createHash('sha256').update(text).digest('hex');

export class FetchError extends Error {
  constructor(message, { status, url, retryable = false } = {}) {
    super(message);
    this.name = 'FetchError';
    this.status = status;
    this.url = url;
    this.retryable = retryable;
  }
}

/** Parse robots.txt into groups; returns a predicate for (userAgent, path). */
export function parseRobots(text) {
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  const signals = [];
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (key === 'user-agent') {
      if (!lastWasAgent || !current) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (key === 'content-signal') signals.push(value);
    if (!current) continue;
    if (key === 'allow' || key === 'disallow') current.rules.push({ allow: key === 'allow', path: value });
  }
  const contentSignals = Object.fromEntries(
    signals
      .flatMap((s) =>
        s.split(',').map((kv) =>
          kv
            .trim()
            .split('=')
            .map((x) => x.trim().toLowerCase()),
        ),
      )
      .filter((kv) => kv.length === 2),
  );
  return {
    contentSignals,
    isAllowed(userAgent, urlPath) {
      const ua = userAgent.toLowerCase();
      const specific = groups.filter((g) => g.agents.some((a) => a !== '*' && ua.includes(a)));
      const group = specific.length ? specific : groups.filter((g) => g.agents.includes('*'));
      let best = null;
      for (const g of group) {
        for (const rule of g.rules) {
          if (rule.path === '') continue;
          const pattern = new RegExp(
            `^${rule.path
              .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
              .replace(/\*/g, '.*')
              .replace(/\\\$$/, '$')}`,
          );
          if (pattern.test(urlPath) && (!best || rule.path.length > best.path.length || (rule.path.length === best.path.length && rule.allow))) best = rule;
        }
      }
      return best ? best.allow : true;
    },
  };
}

export function createFetcher(options = {}) {
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const minInterval = options.minIntervalMs ?? 1000;
  const retries = options.retries ?? 3;
  const backoff = options.backoffMs ?? 500;
  const cacheDir = options.cacheDir ?? null;
  const cacheTtl = options.cacheTtlMs ?? 6 * 60 * 60 * 1000;
  const sleep = options.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const now = options.now ?? (() => Date.now());
  const lastRequest = new Map();
  const robotsCache = new Map();
  const stats = { requests: 0, cacheHits: 0, retries: 0, blocked: 0 };

  async function throttle(host) {
    const last = lastRequest.get(host) ?? 0;
    const wait = last + minInterval - now();
    if (wait > 0) await sleep(wait);
    lastRequest.set(host, now());
  }

  function cachePath(url) {
    return cacheDir ? path.join(cacheDir, `${hashContent(url).slice(0, 24)}.json`) : null;
  }

  async function raw(url, { accept = '*/*' } = {}) {
    const host = new URL(url).host;
    let attempt = 0;
    for (;;) {
      await throttle(host);
      stats.requests++;
      let response;
      try {
        response = await fetchImpl(url, { headers: { 'user-agent': USER_AGENT, accept }, redirect: 'follow', signal: AbortSignal.timeout?.(20000) });
      } catch (error) {
        if (attempt < retries) {
          attempt++;
          stats.retries++;
          await sleep(backoff * 2 ** (attempt - 1));
          continue;
        }
        throw new FetchError(`network error for ${url}: ${error.message}`, { url, retryable: true });
      }
      if (response.status === 429 || response.status >= 500) {
        if (attempt < retries) {
          attempt++;
          stats.retries++;
          const retryAfter = Number(response.headers.get('retry-after'));
          await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 30000) : backoff * 2 ** (attempt - 1));
          continue;
        }
        throw new FetchError(`HTTP ${response.status} for ${url} after ${retries} retries`, { status: response.status, url, retryable: true });
      }
      if (!response.ok) throw new FetchError(`HTTP ${response.status} for ${url}`, { status: response.status, url });
      const text = await response.text();
      if (text.length > MAX_BYTES) throw new FetchError(`response for ${url} exceeds ${MAX_BYTES} bytes`, { url });
      return { status: response.status, text, contentType: response.headers.get('content-type') ?? '' };
    }
  }

  async function robotsFor(url) {
    const { origin } = new URL(url);
    if (!robotsCache.has(origin)) {
      try {
        const res = await raw(`${origin}/robots.txt`, { accept: 'text/plain' });
        robotsCache.set(origin, parseRobots(res.text));
      } catch (error) {
        // A missing robots.txt (404) means no restrictions; other failures are conservative.
        robotsCache.set(origin, error.status === 404 || error.status === 410 ? parseRobots('') : parseRobots('User-agent: *\nDisallow: /'));
      }
    }
    return robotsCache.get(origin);
  }

  /** Fetch with robots check and cache. Returns { text, hash, fromCache, contentSignals }. */
  async function get(url, { accept, respectRobots = true } = {}) {
    let contentSignals = {};
    if (respectRobots) {
      const robots = await robotsFor(url);
      contentSignals = robots.contentSignals;
      const { pathname, search } = new URL(url);
      const agents = options.honorAgentTokens === false ? [USER_AGENT] : [USER_AGENT, ...AGENT_TOKENS];
      if (agents.some((ua) => !robots.isAllowed(ua, pathname + search))) {
        stats.blocked++;
        throw new FetchError(`robots.txt disallows ${url}`, { url, status: 'robots' });
      }
    }
    const file = cachePath(url);
    if (file && fs.existsSync(file)) {
      const cached = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (now() - cached.fetchedAt < cacheTtl) {
        stats.cacheHits++;
        return { ...cached, fromCache: true, contentSignals };
      }
    }
    const res = await raw(url, { accept });
    const entry = { url, text: res.text, hash: hashContent(res.text), contentType: res.contentType, fetchedAt: now() };
    if (file) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(entry));
    }
    return { ...entry, fromCache: false, contentSignals };
  }

  async function getJson(url, opts = {}) {
    const res = await get(url, { accept: 'application/json', ...opts });
    try {
      return { ...res, json: JSON.parse(res.text) };
    } catch {
      throw new FetchError(`invalid JSON from ${url}`, { url });
    }
  }

  return { get, getJson, stats };
}
