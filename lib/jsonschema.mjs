// Minimal JSON Schema validator covering the subset used by this repository:
// type, required, properties, additionalProperties (boolean), enum, const,
// pattern, format (date, uri), minLength, maxLength, minimum, maximum,
// items, minItems, maxItems, uniqueItems, $ref to #/$defs/*, oneOf (by type).

const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);

function matchesType(value, type) {
  const actual = typeOf(value);
  if (Array.isArray(type)) return type.some((t) => matchesType(value, t));
  if (type === 'number') return actual === 'number' || actual === 'integer';
  return actual === type;
}

function resolve(schema, root) {
  if (schema && schema.$ref) {
    const name = schema.$ref.replace(/^#\/\$defs\//, '');
    if (!root.$defs || !root.$defs[name]) throw new Error(`unresolvable $ref ${schema.$ref}`);
    return root.$defs[name];
  }
  return schema;
}

function check(value, rawSchema, root, at, errors) {
  const schema = resolve(rawSchema, root);
  if (!schema || schema === true) return;
  const where = at || '(root)';
  if (schema.oneOf) {
    const passing = schema.oneOf.filter((s) => {
      const sub = [];
      check(value, s, root, at, sub);
      return sub.length === 0;
    });
    if (passing.length !== 1) errors.push(`${where}: must match exactly one allowed shape`);
    return;
  }
  if (schema.type && !matchesType(value, schema.type)) {
    errors.push(`${where}: expected ${[].concat(schema.type).join('|')}, got ${typeOf(value)}`);
    return;
  }
  if (schema.const !== undefined && value !== schema.const) errors.push(`${where}: must equal ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) errors.push(`${where}: must be one of ${schema.enum.join(', ')}`);
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) errors.push(`${where}: shorter than ${schema.minLength}`);
    if (schema.maxLength !== undefined && value.length > schema.maxLength) errors.push(`${where}: longer than ${schema.maxLength}`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${where}: does not match ${schema.pattern}`);
    if (schema.format === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) errors.push(`${where}: must be a YYYY-MM-DD date`);
    if (schema.format === 'uri' && !/^https?:\/\/[^\s]+$/.test(value)) errors.push(`${where}: must be an http(s) URL`);
  }
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${where}: below minimum ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${where}: above maximum ${schema.maximum}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${where}: needs at least ${schema.minItems} items`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${where}: allows at most ${schema.maxItems} items`);
    if (schema.uniqueItems && new Set(value.map((v) => JSON.stringify(v))).size !== value.length) errors.push(`${where}: items must be unique`);
    if (schema.items) value.forEach((item, i) => check(item, schema.items, root, `${at}[${i}]`, errors));
  }
  if (typeOf(value) === 'object') {
    for (const key of schema.required ?? []) if (value[key] === undefined) errors.push(`${where}: missing required "${key}"`);
    const props = schema.properties ?? {};
    for (const [key, v] of Object.entries(value)) {
      if (props[key]) check(v, props[key], root, at ? `${at}.${key}` : key, errors);
      else if (schema.additionalProperties === false) errors.push(`${where}: unexpected property "${key}"`);
      else if (typeof schema.additionalProperties === 'object') check(v, schema.additionalProperties, root, at ? `${at}.${key}` : key, errors);
    }
  }
}

/** Returns an array of human-readable error strings (empty when valid). */
export function validateAgainstSchema(value, schema) {
  const errors = [];
  check(value, schema, schema, '', errors);
  return errors;
}
