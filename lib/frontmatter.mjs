// Strict frontmatter parser for a deliberately small YAML subset.
//
// Supported:
//   key: scalar            (string, number, true/false, null)
//   key: "quoted string"   (double or single quotes)
//   key: [a, b, "c d"]     (inline arrays of scalars, one level)
//   # comments and blank lines
//
// Anything else (nested maps, block arrays, multi-line scalars, anchors) is
// rejected with a line-numbered error. A small, predictable subset keeps the
// knowledge base machine-checkable without a YAML dependency, and every file
// written in it is also valid YAML for agents that parse SKILL.md themselves.

const KEY_RE = /^([A-Za-z_][A-Za-z0-9_-]*):(?:\s+(.*))?$/;

export class FrontmatterError extends Error {
  constructor(message, line) {
    super(line ? `line ${line}: ${message}` : message);
    this.name = 'FrontmatterError';
    this.line = line;
  }
}

function parseScalar(raw, line) {
  const value = raw.trim();
  if (value === '') return '';
  if (value.startsWith('"')) {
    if (!value.endsWith('"') || value.length < 2) throw new FrontmatterError('unterminated double-quoted string', line);
    try {
      return JSON.parse(value);
    } catch {
      throw new FrontmatterError('invalid double-quoted string', line);
    }
  }
  if (value.startsWith("'")) {
    if (!value.endsWith("'") || value.length < 2) throw new FrontmatterError('unterminated single-quoted string', line);
    return value.slice(1, -1).replace(/''/g, "'");
  }
  if (/^[{|>&*!%@`]/.test(value)) throw new FrontmatterError(`unsupported YAML construct "${value[0]}"`, line);
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null' || value === '~') return null;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (/:\s/.test(value) || /\s#/.test(value)) {
    throw new FrontmatterError('unquoted value contains ": " or " #"; wrap it in double quotes', line);
  }
  return value;
}

function splitInlineArray(body, line) {
  const items = [];
  let current = '';
  let quote = null;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quote) {
      current += ch;
      if (ch === quote && body[i - 1] !== '\\') quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === '[' || ch === ']' || ch === '{' || ch === '}') {
      throw new FrontmatterError('nested collections are not supported in inline arrays', line);
    } else if (ch === ',') {
      items.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  if (quote) throw new FrontmatterError('unterminated string in inline array', line);
  if (current.trim() !== '' || items.length > 0) items.push(current);
  return items.map((item) => {
    if (item.trim() === '') throw new FrontmatterError('empty item in inline array', line);
    return parseScalar(item, line);
  });
}

export function parseFrontmatterBlock(text, lineOffset = 1) {
  const data = {};
  const lines = text.split('\n');
  lines.forEach((rawLine, index) => {
    const line = index + lineOffset;
    const content = rawLine.replace(/\r$/, '');
    if (content.trim() === '' || content.trim().startsWith('#')) return;
    if (/^\s/.test(content)) throw new FrontmatterError('indented lines (nested maps or block arrays) are not supported', line);
    if (content.startsWith('- ')) throw new FrontmatterError('block arrays are not supported; use [a, b]', line);
    const match = KEY_RE.exec(content);
    if (!match) throw new FrontmatterError(`expected "key: value", got "${content}"`, line);
    const [, key, rawValue = ''] = match;
    if (Object.prototype.hasOwnProperty.call(data, key)) throw new FrontmatterError(`duplicate key "${key}"`, line);
    const value = rawValue.trim();
    if (value === '') throw new FrontmatterError(`key "${key}" has no value (nested maps are not supported)`, line);
    if (value.startsWith('[')) {
      if (!value.endsWith(']')) throw new FrontmatterError(`inline array for "${key}" must close on the same line`, line);
      data[key] = splitInlineArray(value.slice(1, -1), line);
    } else {
      data[key] = parseScalar(value, line);
    }
  });
  return data;
}

/**
 * Split a Markdown document into { data, body, bodyStartLine }.
 * Throws FrontmatterError when the frontmatter is missing or malformed.
 */
export function parseFrontmatter(source, { required = true } = {}) {
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) {
    if (required) throw new FrontmatterError('missing frontmatter: the file must start with ---');
    return { data: {}, body: text, bodyStartLine: 1 };
  }
  const end = text.indexOf('\n---', 4);
  if (end === -1) throw new FrontmatterError('frontmatter is not closed with ---');
  const afterEnd = text.slice(end + 4);
  if (afterEnd !== '' && !afterEnd.startsWith('\n')) throw new FrontmatterError('closing --- must be on its own line');
  const block = text.slice(4, end);
  const data = parseFrontmatterBlock(block, 2);
  const body = afterEnd.replace(/^\n/, '');
  const bodyStartLine = block.split('\n').length + 3;
  return { data, body, bodyStartLine };
}

function formatScalar(value) {
  if (typeof value === 'number' || typeof value === 'boolean' || value === null) return String(value);
  const str = String(value);
  if (str === '' || /^[\s"'[\]{}|>&*!%@`#-]/.test(str) || /:\s|\s#|[\n\r]/.test(str) || /^(true|false|null|~|-?\d+(\.\d+)?)$/.test(str) || str.includes(',')) {
    return JSON.stringify(str);
  }
  return str;
}

/** Serialize a flat object back into the supported subset. */
export function stringifyFrontmatter(data) {
  const lines = Object.entries(data).map(([key, value]) => {
    if (Array.isArray(value)) return `${key}: [${value.map(formatScalar).join(', ')}]`;
    return `${key}: ${formatScalar(value)}`;
  });
  return `---\n${lines.join('\n')}\n---\n`;
}
