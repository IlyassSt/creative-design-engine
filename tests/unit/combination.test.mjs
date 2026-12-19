import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreCombination, proposeDirections } from '../../lib/combine.mjs';

const score = (ids, intensity) => scoreCombination(ids, { intensity });

test('incoherent stacks score low and say why; coherent ones score high', () => {
  const sampler = score(['styles/fluted-glass', 'styles/halftone', 'styles/scanline-crt'], 3);
  assert.equal(sampler.verdict, 'incoherent');
  assert.ok(sampler.issues.some((i) => /texture role/.test(i)));
  assert.ok(sampler.issues.some((i) => /no material world/.test(i)));

  for (const ids of [
    ['styles/paper-textures', 'styles/risograph-print', 'techniques/variable-fonts'],
    ['styles/blueprint-grids', 'styles/topographic-lines', 'motion/shape-morphing'],
    ['styles/monochrome-landscapes', 'techniques/image-filled-typography', 'techniques/scroll-driven-animations'],
  ]) {
    const s = score(ids, 3);
    assert.equal(s.verdict, 'coherent', `${ids.join(' + ')}: ${s.issues.join(' ')}`);
  }
});

test('conflicts, intensity mismatch, cost and stacked accessibility risk each lower the score', () => {
  const clean = score(['styles/monochrome-landscapes', 'techniques/image-filled-typography'], 4);
  const clash = score(['styles/lens-distortion', 'techniques/image-filled-typography'], 4);
  assert.ok(clash.score < clean.score && clash.issues.some((i) => /conflicts with/.test(i)));

  assert.ok(score(['styles/scanline-crt', 'styles/ascii-art'], 1).components.intensity < 1);
  assert.ok(score(['styles/lens-distortion', 'styles/scanline-crt'], 4).issues.some((i) => /high accessibility risk/.test(i)));
  assert.ok(score(['styles/fluted-glass', 'styles/liquid-chrome', 'styles/iridescent-3d', 'techniques/three-d-scenes'], 2).issues.some((i) => /exceeds the budget/.test(i)));
  assert.throws(() => score(['styles/not-a-style', 'styles/halftone']), /unknown/);
});

test('directions differ in material world, stay coherent, and step aside on functional surfaces', () => {
  const r = proposeDirections('landing page for a ceramics studio selling handmade bowls');
  assert.ok(r.directions.length >= 2);
  assert.equal(new Set(r.directions.map((d) => d.family)).size, r.directions.length);
  assert.equal(new Set(r.directions.map((d) => d.anchor)).size, r.directions.length);
  for (const d of r.directions) assert.ok(d.score >= 0.8, `${d.idea}: ${d.issues.join(' ')}`);

  assert.equal(proposeDirections('settings screen for a banking app').directions.length, 0);
});
