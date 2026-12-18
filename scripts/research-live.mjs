#!/usr/bin/env node
// Optional live check of the research pipeline against real public sources.
// Never part of CI: results depend on the network and on third parties.
// Dry run by default; pass --stage to write observations to research/staging/.

import { syncResources } from '../lib/research/sync.mjs';

const only = ['lenis', 'motion', 'magic-ui', 'threejs'];
const stage = process.argv.includes('--stage');
const result = await syncResources({ only, dryRun: !stage });
for (const r of result.results) {
  console.log(
    `${r.status.padEnd(8)} ${r.source.resource.padEnd(14)} ${r.source.adapter.padEnd(16)} ${r.status === 'ok' ? `${r.change}${r.flags.length ? ` FLAGGED ${r.flags.join('; ')}` : ''}` : r.error}`,
  );
}
console.log(
  `\n${result.stats.requests} requests · ${result.stats.blocked} blocked by robots.txt · ${result.staged.length} changed observations${stage ? ' staged' : ' (dry run)'}`,
);
process.exitCode = result.results.some((r) => r.status === 'error') ? 1 : 0;
