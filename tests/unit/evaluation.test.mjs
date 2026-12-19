import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { auditProject } from '../../lib/audit.mjs';

function project(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cde-eval-'));
  for (const [name, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), typeof body === 'string' ? body : JSON.stringify(body));
  }
  return dir;
}
const rules = (report) => report.findings.map((f) => f.rule);
const finding = (report, rule) => report.findings.find((f) => f.rule === rule);

test('evaluation: one default is an observation; several unexplained ones are a generic combination', () => {
  const single = auditProject(project({ 'a.css': '.t{background:linear-gradient(#667eea,#764ba2)}\n' }));
  assert.equal(finding(single, 'ai-purple-gradient').severity, 'info');
  assert.equal(single.summary.verdict, 'review');
  const stack = auditProject(
    project({
      'a.css':
        'body{font-family:Inter}\n.t{background:linear-gradient(#667eea,#764ba2);background-clip:text}\n.c{box-shadow:0 0 40px #8b5cf6}\n.d{box-shadow:0 0 40px #8b5cf6}\n.e{box-shadow:0 0 40px #8b5cf6}\n',
    }),
  );
  assert.equal(stack.summary.verdict, 'generic combination');
  assert.ok(rules(stack).includes('generic-combination'));
  assert.equal(stack.summary.errors, 0, 'aesthetic findings never become errors');
});

test('evaluation: image-filled typography is a technique, gradient text is a default', () => {
  const r = auditProject(project({ 'a.css': '.photo{background:url(tram.jpg) center/cover;background-clip:text;color:transparent}\n' }));
  assert.ok(finding(r, 'gradient-text').justified[0].startsWith('technique'));
  assert.deepEqual(r.summary.template_signals, []);
});

test('evaluation: expressive surfaces may use emissive treatments that functional ones may not', () => {
  const glow = '.c{box-shadow:0 0 40px #8b5cf6}\n.d{box-shadow:0 0 40px #8b5cf6}\n.e{box-shadow:0 0 40px #8b5cf6}\n';
  const direction = { identity: 'Launch site and operations console for a grid company', decisions: [{ claim: 'Turbine-blade linework from the grid maps', evidence: [] }] };
  const launch = auditProject(project({ 'launch/a.css': glow, 'creative-direction.json': { ...direction, surfaces: [{ id: 'marketing', paths: ['launch/**'], intensity: 5 }] } }));
  assert.ok(launch.summary.justified_signals.includes('glow-shadows'));
  const ops = auditProject(project({ 'ops/a.css': glow, 'creative-direction.json': { ...direction, surfaces: [{ id: 'dashboard', paths: ['ops/**'], intensity: 1 }] } }));
  assert.ok(ops.summary.template_signals.includes('glow-shadows'));
});

test('evaluation: exceptions need a narrow scope, a specific reason and resolving evidence', () => {
  const css = '.x{border-radius:32px}\n'.repeat(26) + 'img{}\n';
  const evidence = [{ file: 'brand.md', contains: 'pebble' }];
  const dir = project({
    'a.css': css,
    'p.html': '<img src="a.png">',
    'brand.md': 'The pebble-smooth forms come from the river stones on the packaging.',
    'creative-direction.json': {
      identity: 'Riverstone skincare shop for sensitive skin',
      decisions: [{ claim: 'Pebble radius from the river stones on the packaging', evidence }],
      exceptions: [
        { rule: 'radius-inflation', paths: ['a.css'], reason: 'River-stone radius taken from the packaging stones, applied to every surface the customer touches', evidence },
        { rule: 'img-alt', paths: ['p.html'], reason: 'Decorative product photograph repeated from the page above it, already described there', evidence },
        { rule: 'glow-shadows', paths: ['**'], reason: 'intentional brand choice', evidence: [{ file: 'brand.md', contains: 'neon' }] },
        { rule: 'gradient-text', paths: ['a.css'], reason: 'Headline gradient copied from the riverstone label artwork printed on every jar lid', evidence },
      ],
    },
  });
  const r = auditProject(dir);
  const status = Object.fromEntries(r.summary.direction.exceptions.map((e) => [e.rule, e.status]));
  assert.deepEqual(status, { 'radius-inflation': 'accepted', 'img-alt': 'rejected', 'glow-shadows': 'rejected', 'gradient-text': 'stale' });
  assert.ok(r.summary.justified_signals.includes('radius-inflation'));
  assert.equal(finding(r, 'img-alt').severity, 'error', 'objective failures survive any exception');
});

test('evaluation: a declared palette alone does not justify; a verified decision citing it does', () => {
  const css = ':root{--plum:#8b5cf6}\n.a{color:var(--plum)}\n.b{border-color:var(--plum)}\n.h{background:linear-gradient(#8b5cf6,#8b5cf6)}\n';
  const base = { identity: 'Plum Records, a label for chamber music recordings', palette: { plum: '#8b5cf6' } };
  const declared = auditProject(project({ 'a.css': css, 'creative-direction.json': { ...base, decisions: [{ claim: 'Serif liner-note typography', evidence: [] }] } }));
  assert.ok(declared.summary.template_signals.includes('ai-purple-gradient'));
  const cited = auditProject(
    project({
      'a.css': css,
      'creative-direction.json': { ...base, decisions: [{ claim: 'Plum from the label’s 1962 sleeve printing', evidence: [{ file: 'a.css', contains: '--plum' }] }] },
    }),
  );
  assert.ok(cited.summary.justified_signals.includes('ai-purple-gradient'));
});

test('evaluation: distinctiveness claims are verified against the implementation', () => {
  const r = auditProject(
    project({
      'a.css': ':root{--brass:#c9a35c;--unused:#123456}\n.a{color:var(--brass)}\n.b{fill:var(--brass)}\n',
      'creative-direction.json': {
        identity: 'Launch page for a hand-finished chronometer',
        decisions: [
          { claim: 'Brass from the gilt movement', evidence: [{ file: 'a.css', contains: '--brass' }] },
          { claim: 'Lume accent from the hands', evidence: [{ file: 'a.css', contains: '--unused' }] },
          { claim: 'Clean, modern and premium look', evidence: [{ file: 'a.css', contains: '--brass' }] },
        ],
      },
    }),
  );
  assert.deepEqual(
    r.summary.direction.decisions.map((d) => d.verified),
    [true, false, false],
  );
  assert.notEqual(r.summary.verdict, 'decisions verified');
});

test('strengths: avoiding defaults earns nothing; evidence earns strengths; exceptional is never machine-assigned', () => {
  // Clean but empty of intent: no generic patterns, and therefore also no strengths.
  const bland = auditProject(project({ 'a.css': 'body{margin:0;color:#222}\nbutton:focus-visible{outline:2px solid #222}\n', 'index.html': '<main><h1>Hello</h1></main>' }));
  assert.equal(bland.summary.verdict, 'no generic combination');
  assert.deepEqual(bland.summary.strengths, []);
  assert.ok(bland.summary.ambition.ceiling <= 1);

  // The engine's own art-directed demo: broad evidence, ceiling capped below exceptional.
  const demo = auditProject('examples/product-showcase');
  const ids = demo.summary.strengths.map((s) => s.id);
  for (const id of ['verified-decisions', 'brand-palette', 'token-system', 'type-system', 'motion-craft']) assert.ok(ids.includes(id), id);
  assert.equal(demo.summary.ambition.label, 'art-directed');
  assert.ok(demo.summary.ambition.ceiling < 5);
});
