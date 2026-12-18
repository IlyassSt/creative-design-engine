// Retrieved web content is untrusted data. These helpers reduce it to short,
// plain-text fields and flag anything that looks like an instruction aimed at
// an AI agent. Flagged content is never promoted automatically, and nothing
// retrieved is ever executed.

const INJECTION_PATTERNS = [
  /ignore (all |any )?(previous|prior|above) (instructions|prompts?)/i,
  /disregard (the |all )?(previous|prior|system)/i,
  /\byou are now\b/i,
  /\bsystem prompt\b/i,
  /\b(assistant|ai|agent|claude|chatgpt|llm)s?\s*[:,]\s*(please\s+)?(run|execute|delete|install|send|ignore)/i,
  /\b(run|execute)\s+(the following|this)\s+(command|script)/i,
  /(curl|wget)\s+[^|]+\|\s*(sh|bash|zsh|powershell)/i,
  /\brm\s+-rf\s+\//i,
  /<\s*\/?\s*(system|instructions?)\s*>/i,
  /\bnew instructions?\s*:/i,
  /exfiltrat|api[_ -]?key\s*[:=]/i,
];

export function detectInjection(text) {
  const flags = [];
  for (const re of INJECTION_PATTERNS) {
    const m = re.exec(String(text ?? ''));
    if (m) flags.push(m[0].slice(0, 60));
  }
  return flags;
}

const ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  '#39': "'",
  mdash: '—',
  ndash: '–',
  hellip: '…',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  copy: '©',
  reg: '®',
  trade: '™',
  middot: '·',
};

export function decodeEntities(text) {
  return String(text).replace(/&(#x?[0-9a-f]+|[a-z]+|#39);/gi, (all, code) => {
    if (ENTITIES[code.toLowerCase()]) return ENTITIES[code.toLowerCase()];
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 31 ? String.fromCodePoint(n) : '';
    }
    return all;
  });
}

/** Plain, single-line, length-limited text with control characters removed. */
export function cleanText(value, max = 500) {
  if (value === undefined || value === null) return null;
  const text = decodeEntities(String(value))
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return null;
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function safeUrl(value) {
  try {
    const u = new URL(String(value));
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

/** Sanitize an observation object: clean strings, validate URLs, collect flags. */
export function sanitizeObservation(obs) {
  const out = {};
  const flags = [];
  for (const [key, value] of Object.entries(obs)) {
    if (value === undefined) continue;
    if (typeof value === 'string') {
      const cleaned = /url|homepage|repo/i.test(key) ? safeUrl(value) : cleanText(value);
      flags.push(...detectInjection(value).map((f) => `${key}: ${f}`));
      out[key] = cleaned;
    } else if (Array.isArray(value)) {
      out[key] = value.slice(0, 50).map((v) => (typeof v === 'string' ? cleanText(v, 120) : v));
      for (const v of value) if (typeof v === 'string') flags.push(...detectInjection(v).map((f) => `${key}: ${f}`));
    } else if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
      out[key] = value;
    } else if (typeof value === 'object') {
      const nested = sanitizeObservation(value);
      out[key] = nested.observation;
      flags.push(...nested.flags);
    }
  }
  return { observation: out, flags };
}
