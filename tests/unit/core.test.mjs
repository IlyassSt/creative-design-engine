import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter, stringifyFrontmatter, FrontmatterError } from '../../lib/frontmatter.mjs';
import { validateAgainstSchema } from '../../lib/jsonschema.mjs';
import { validateRepository } from '../../lib/validate.mjs';
import { splitSections } from '../../lib/knowledge.mjs';

test('frontmatter: parses the supported subset and round-trips', () => {
  const src = '---\nid: styles/x\ntitle: "A: quoted"\nintensity: [1, 3]\ntags: [a, "b c"]\nok: true\n---\nBody';
  const { data, body } = parseFrontmatter(src);
  assert.deepEqual(data, { id: 'styles/x', title: 'A: quoted', intensity: [1, 3], tags: ['a', 'b c'], ok: true });
  assert.equal(body, 'Body');
  assert.deepEqual(parseFrontmatter(`${stringifyFrontmatter(data)}x`).data, data);
});

test('frontmatter: rejects unsupported YAML with line numbers', () => {
  for (const bad of ['---\na:\n  b: 1\n---\n', '---\nlist:\n- a\n---\n', '---\na: 1\na: 2\n---\n', '---\nt: x: y\n---\n', 'no frontmatter']) {
    assert.throws(() => parseFrontmatter(bad), FrontmatterError, bad);
  }
});

test('frontmatter: CRLF and BOM are tolerated', () => {
  assert.equal(parseFrontmatter('\uFEFF---\r\nid: a\r\n---\r\nB').data.id, 'a');
});

test('sections: headings inside code fences are ignored', () => {
  const s = splitSections('## One\ntext\n```\n## not a heading\n```\n## Two\nmore');
  assert.deepEqual(
    s.map((x) => x.heading),
    ['One', 'Two'],
  );
});

test('json schema subset: required, enum, pattern, nested, additionalProperties', () => {
  const schema = {
    type: 'object',
    required: ['id'],
    additionalProperties: false,
    properties: { id: { type: 'string', pattern: '^[a-z]+$' }, k: { enum: ['a'] }, n: { type: 'array', items: { type: 'integer', minimum: 0 }, maxItems: 2 } },
  };
  assert.deepEqual(validateAgainstSchema({ id: 'ok', k: 'a', n: [1] }, schema), []);
  const errors = validateAgainstSchema({ id: 'NO', k: 'b', n: [-1, 2, 3], extra: 1 }, schema);
  assert.equal(errors.length, 5, errors.join('\n'));
});

test('repository: the shipped knowledge base, catalog, adapters and links validate', () => {
  const { errors, moduleCount, resourceCount } = validateRepository();
  assert.deepEqual(errors, []);
  assert.ok(moduleCount >= 95 && resourceCount >= 30);
});
