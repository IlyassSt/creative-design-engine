import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

// Every command except "resources sync" must work with no network at all.
// A preload replaces fetch and every socket entry point with a function that throws.
const NO_NET = `data:text/javascript,${encodeURIComponent(`
  import net from 'node:net'; import http from 'node:http'; import https from 'node:https'; import dns from 'node:dns';
  const deny = () => { throw new Error('network disabled by offline test'); };
  globalThis.fetch = deny; net.connect = net.createConnection = deny; net.Socket.prototype.connect = deny;
  http.request = http.get = https.request = https.get = deny; dns.lookup = deny;
`)}`;
const BIN = path.resolve('bin/creative.mjs');
const run = (...args) => spawnSync(process.execPath, ['--import', NO_NET, BIN, ...args], { encoding: 'utf8' });

test('offline: routing, prompts, directions, audit, validation and the catalog need no network', () => {
  const probe = spawnSync(process.execPath, ['--import', NO_NET, '-e', 'fetch("https://example.com")'], { encoding: 'utf8' });
  assert.notEqual(probe.status, 0, 'the preload must actually block the network');

  for (const args of [
    ['route', 'museum exhibition microsite with archival photographs'],
    ['prompt', 'landing-page', 'ceramics studio shop'],
    ['directions', 'zine-style festival site'],
    ['combine', 'paper-textures', 'risograph-print'],
    ['audit', 'examples/congress-app'],
    ['validate', '--quiet'],
    ['resources', 'search', 'scroll'],
    ['patterns', 'search', 'collage'],
    ['patterns', 'show', 'schematic-sheet-system'],
    ['learn', 'list'],
    ['benchmark'],
  ]) {
    const r = run(...args);
    assert.equal(r.status, 0, `${args.join(' ')}: ${r.stderr || r.stdout}`.slice(0, 600));
  }
});
