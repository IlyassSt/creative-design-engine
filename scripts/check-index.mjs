#!/usr/bin/env node
// Fails when knowledge-index.json is stale (run `creative index` to refresh).
import fs from 'node:fs';
import { buildIndex } from '../lib/knowledge.mjs';

const committed = JSON.parse(fs.readFileSync('knowledge-index.json', 'utf8'));
const fresh = JSON.parse(JSON.stringify(buildIndex()));
if (JSON.stringify(committed) !== JSON.stringify(fresh)) {
  console.error('knowledge-index.json is out of date: run "node bin/creative.mjs index" and commit the result.');
  process.exit(1);
}
console.log(`knowledge-index.json is current (${fresh.modules.length} modules)`);
