import { test } from 'node:test';
import assert from 'node:assert/strict';
import { route } from '../../lib/router.mjs';

// Creative coverage: a representative brief per capability area must load the module
// that carries that knowledge. Written from the capability list, not from benchmark holdouts.
const AREAS = [
  ['landing hero where the city name is filled with a photo and revealed through an animated mask', 'techniques/image-filled-typography'],
  ['editorial magazine feature with a cinematic full-bleed photo essay layout', 'disciplines/editorial-composition'],
  ['art-direct the photography for a documentary photo collage microsite', 'techniques/photographic-collage'],
  ['hero background with a liquid chrome shader material in WebGL', 'techniques/shader-backgrounds'],
  ['interactive 3D product configurator for a bicycle with three.js', 'techniques/three-d-scenes'],
  ['scroll-driven storytelling page with pinned scenes for a museum exhibition', 'motion/scroll-choreography'],
  ['write a visual specification for recreating this reference screenshot', 'methodologies/visual-specification-engineering'],
  ['procedural audio-reactive motion graphics loop rendered to video at 120 BPM', 'methodologies/procedural-motion-engineering'],
  ['native iOS app for booking climbing gym sessions', 'disciplines/platform-conventions'],
  ['operations dashboard for a power grid control room with alarms and dense telemetry', 'disciplines/data-visualization'],
  ['voice assistant for cooking with a conversational chat interface', 'disciplines/conversational-interfaces'],
];

test('coverage: each creative capability area routes to the module that carries it', () => {
  const missing = AREAS.filter(([brief, id]) => !route(brief, { noProfile: true }).modules.some((m) => m.id === id));
  assert.deepEqual(missing, []);
});
