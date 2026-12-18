import { validateRepository } from './validate.mjs';
import { ROOT } from './paths.mjs';

/** Tiny argv parser: positionals plus --flag, --key value, --key=value. */
export function parseArgs(argv, booleans = []) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) {
      args._.push(token);
      continue;
    }
    const [rawKey, inline] = token.slice(2).split(/=(.*)/s);
    const key = rawKey.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    if (inline !== undefined) args[key] = inline;
    else if (booleans.includes(rawKey) || argv[i + 1] === undefined || argv[i + 1].startsWith('--')) args[key] = true;
    else args[key] = argv[++i];
  }
  return args;
}

const commands = {
  async validate(argv) {
    const args = parseArgs(argv, ['json', 'quiet']);
    const result = validateRepository(ROOT);
    const filter = args._;
    const keep = (e) => filter.length === 0 || filter.some((f) => e.where.startsWith(f.replace(/\\/g, '/')));
    const errors = result.errors.filter(keep);
    const warnings = result.warnings.filter(keep);
    if (args.json) {
      console.log(JSON.stringify({ ...result, errors, warnings }, null, 2));
    } else {
      for (const e of errors) console.log(`✗ ${e.where}: ${e.message}`);
      if (!args.quiet) for (const w of warnings) console.log(`! ${w.where}: ${w.message}`);
      console.log(`${errors.length === 0 ? '✓' : '✗'} ${result.moduleCount} modules, ${result.resourceCount} resources · ${errors.length} errors, ${warnings.length} warnings`);
    }
    return errors.length === 0 ? 0 : 1;
  },
};

export async function run(argv) {
  const [name, ...rest] = argv;
  const command = commands[name];
  if (!command) {
    console.log('usage: creative <validate> [options]');
    return name ? 1 : 0;
  }
  return command(rest);
}
