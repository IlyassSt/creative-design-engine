#!/usr/bin/env node
import { run } from '../lib/cli.mjs';

run(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code ?? 0;
  },
  (error) => {
    console.error(`creative: ${error.message}`);
    if (process.env.CREATIVE_DEBUG) console.error(error.stack);
    process.exitCode = 1;
  },
);
