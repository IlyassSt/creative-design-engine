import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { validateRepository } from './validate.mjs';
import { ROOT } from './paths.mjs';
import { route, formatRoute, loadResources } from './router.mjs';
import { proposeDirections, scoreCombination, formatDirections, formatScore, loadFacets } from './combine.mjs';
import { learn, listStaged as listLearned, draft as learnDraft, promote as learnPromote, formatLearn } from './research/learn.mjs';
import { proposeArtDirections, formatArtDirections, searchPatterns, findPattern, formatPattern, loadPatterns } from './patterns.mjs';
import { composePrompt, listPatterns } from './prompt.mjs';
import { detectProject, formatProfile } from './detect.mjs';
import { planInstall, applyInstall, uninstall, uninstallGlobal, loadAdapters } from './install.mjs';
import { auditProject, formatAudit } from './audit.mjs';
import { runBenchmarks, formatBenchmarks } from './benchmark.mjs';
import { buildIndex } from './knowledge.mjs';
import { syncResources, listStaged, approveStaged } from './research/sync.mjs';
import { routeSurfaces } from './detect.mjs';
import { loadDirection } from './direction.mjs';

const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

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

const out = (text) => console.log(text);
const json = (data) => console.log(JSON.stringify(data, null, 2));
const list = (v) =>
  typeof v === 'string'
    ? v
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined;

/** Load .creative/profile.json from the working directory if present. */
function localProfile(dir = process.cwd()) {
  const file = path.join(dir, '.creative/profile.json');
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  // No saved profile: still pick up surfaces from route folders and creative-direction.json.
  const direction = loadDirection(dir);
  const surfaces = { route_surfaces: routeSurfaces(dir), direction_surfaces: direction?.errors?.length ? [] : (direction?.data?.surfaces ?? []) };
  return surfaces.route_surfaces.length || surfaces.direction_surfaces.length ? surfaces : null;
}

function routeOptions(args) {
  return {
    profile: args.noProfile ? null : localProfile(),
    task: args.task,
    category: args.category,
    size: args.size,
    intensity: args.intensity !== undefined ? Number(args.intensity) : undefined,
  };
}

function resolveFacetId(short) {
  const match = [...loadFacets().keys()].filter((id) => id.endsWith('/' + short));
  if (match.length !== 1) throw new Error(match.length ? `"${short}" is ambiguous: ${match.join(', ')}` : `unknown style or technique "${short}"`);
  return match[0];
}

const STATUS = { create: '+', update: '~', unchanged: '=', conflict: '!', kept: '=' };

const HELP = `creative ${VERSION} — creative design intelligence for coding agents

Routing
  route "<brief>"                 Classify the task and list the knowledge to load
        [--task t] [--category c] [--size micro|small|standard|major] [--intensity 0-5] [--json]
  prompt <pattern> "<brief>"      Compose a prompt sized to the task  [--size s] [--set key=value,...]
  prompt --list                   List prompt patterns
  directions "<brief>"            Propose art directions from the pattern atlas, plus material kits  [--count n] [--intensity n]
  patterns [search <query>]       Search the creative pattern atlas  [--category c] [--intensity n] [--composition c] [--motion m]
  patterns show <id>              Show one pattern's facets and provenance
  combine <id> <id> ...           Score a combination: coherence, intensity, cost, accessibility  [--intensity n]

Projects
  detect [path]                   Inspect a project's stack, design sources and agent config
  init [path]                     Install the skill and write CREATIVE.md + .creative/profile.json
        [--agents claude,agents,cursor,antigravity] [--dry-run] [--force]
  install --global                Install the skill for your user account  [--agents ...] [--dry-run]
  uninstall [path]                Remove everything init recorded  [--dry-run] [--force]
  uninstall --global              Remove global installs made by this engine  [--dry-run]
  audit [path]                    Static design and accessibility heuristics  [--intensity n] [--json]

Resources
  resources search <query>        Search the curated catalog
  resources show <id>             Show one resource with provenance
  resources sync                  Refresh metadata from official sources into staging  [--only ids] [--dry-run]
  resources review                List staged observations; --approve <id> [--accept-flagged]
  learn <url|github:o/r/path|file|->  Study a source: signals, license, nearest patterns, duplicates  [--license l] [--kind k]
  learn list                      List staged sources
  learn draft <id>                Write a pattern skeleton for a person to complete  [--accept-flagged] [--name n]
  learn promote <id>              Move a reviewed, original draft into patterns/ (copy check and validation)

Quality
  validate [path-prefix...]       Validate modules, catalog, adapters and links
  benchmark [--verbose] [--json] [--reveal-holdouts]  Run routing benchmarks (holdout details sealed)
  index                           Rebuild knowledge-index.json
  doctor                          Check the environment

Run any command with --json for machine-readable output where supported.`;

const commands = {
  help() {
    out(HELP);
    return 0;
  },

  version() {
    out(VERSION);
    return 0;
  },

  validate(argv) {
    const args = parseArgs(argv, ['json', 'quiet']);
    const result = validateRepository(ROOT);
    const filter = args._;
    const keep = (e) => filter.length === 0 || filter.some((f) => e.where.startsWith(f.replace(/\\/g, '/')));
    const errors = result.errors.filter(keep);
    const warnings = result.warnings.filter(keep);
    if (args.json) json({ ...result, errors, warnings });
    else {
      for (const e of errors) out(`✗ ${e.where}: ${e.message}`);
      if (!args.quiet) for (const w of warnings) out(`! ${w.where}: ${w.message}`);
      out(`${errors.length === 0 ? '✓' : '✗'} ${result.moduleCount} modules, ${result.resourceCount} resources · ${errors.length} errors, ${warnings.length} warnings`);
    }
    return errors.length === 0 ? 0 : 1;
  },

  route(argv) {
    const args = parseArgs(argv, ['json', 'no-profile']);
    const brief = args._.join(' ');
    if (!brief) throw new Error('usage: creative route "<brief>"');
    const r = route(brief, routeOptions(args));
    args.json ? json(r) : out(formatRoute(r));
    return 0;
  },

  directions(argv) {
    const args = parseArgs(argv, ['json', 'no-profile']);
    const brief = args._.join(' ');
    if (!brief) throw new Error('usage: creative directions "<brief>"');
    const opts = routeOptions(args);
    const count = args.count ? Number(args.count) : 3;
    const routeOpts = { ...opts, intensity: undefined };
    const result = proposeDirections(brief, { count, intensity: opts.intensity, routeOptions: routeOpts });
    const art = proposeArtDirections(brief, { count, intensity: opts.intensity, routeOptions: routeOpts });
    if (args.json) json({ ...result, art_directions: art.directions });
    else {
      out(`Art directions for ${art.category ?? 'unclassified'} at intensity ${art.intensity} (pattern atlas)`);
      out(
        art.directions.length
          ? formatArtDirections(art)
          : '  None: the brief names nothing a pattern is for. That is the right answer for functional work; otherwise name the idea, material or interaction you want.',
      );
      out('');
      out(formatDirections(result).replace(/^Directions for/, 'Material kits for'));
    }
    return 0;
  },

  async learn(argv) {
    const args = parseArgs(argv, ['json', 'accept-flagged']);
    const [sub, id] = args._;
    if (sub === 'list') {
      const all = listLearned();
      if (args.json) json(all);
      else {
        for (const r of all) out(`${r.status.padEnd(12)} ${r.id}  ${r.ref}`);
        out(`${all.length} staged source(s)`);
      }
      return 0;
    }
    if (sub === 'draft') {
      const r = learnDraft(id ?? '', { acceptFlagged: args['accept-flagged'], name: args.name });
      args.json
        ? json(r)
        : out(`Draft written to ${r.file} (target ${r.pattern}). Rewrite every TODO in your own words, review it against the source, then delete the review marker.`);
      return 0;
    }
    if (sub === 'promote') {
      const r = learnPromote(id ?? '');
      args.json ? json(r) : out(`Promoted to ${r.module}. Run: creative index`);
      return 0;
    }
    if (!sub) throw new Error('usage: creative learn <url|github:owner/repo/path|file|-> | list | draft <id> | promote <id>');
    const stdin = sub === '-' ? fs.readFileSync(0, 'utf8') : undefined;
    const r = await learn(sub, { license: args.license, kind: args.kind, stdin });
    args.json ? json(r) : out(formatLearn(r));
    return r.status === 'inaccessible' ? 3 : 0;
  },

  patterns(argv) {
    const args = parseArgs(argv, ['json']);
    const [sub, ...rest] = args._;
    if (sub === 'show') {
      const p = findPattern(rest[0] ?? '');
      if (!p) throw new Error(`unknown pattern "${rest[0] ?? ''}" (try: creative patterns search <query>)`);
      if (args.json) json({ ...p, sections: undefined });
      else out(formatPattern(p));
      return 0;
    }
    const query = (sub === 'search' ? rest : args._).join(' ');
    const results = searchPatterns(query, {
      category: args.category,
      intensity: args.intensity !== undefined ? Number(args.intensity) : undefined,
      composition: args.composition,
      motion: args.motion,
    });
    if (args.json) json(results.map((r) => ({ id: r.pattern.id, title: r.pattern.title, score: r.score, evidence: r.evidence })));
    else {
      for (const { pattern: p, evidence } of results)
        out(
          `${p.id.padEnd(42)} ${p.intensity.join('-').padEnd(4)} ${p.composition.padEnd(16)} ${p.motion_language.padEnd(17)}${evidence.length && query ? ' ' + evidence.slice(0, 3).join(', ') : ''}`,
        );
      out(`${results.length} of ${loadPatterns().length} patterns`);
    }
    return 0;
  },

  combine(argv) {
    const args = parseArgs(argv, ['json']);
    const ids = args._.flatMap((a) => a.split(','))
      .filter(Boolean)
      .map((id) => (id.includes('/') ? id : resolveFacetId(id)));
    if (ids.length < 2) throw new Error('usage: creative combine <style-or-technique> <style-or-technique> [...] [--intensity n]');
    const result = scoreCombination(ids, { intensity: args.intensity !== undefined ? Number(args.intensity) : undefined });
    args.json ? json(result) : out(formatScore(result));
    return result.verdict === 'incoherent' ? 2 : 0;
  },

  prompt(argv) {
    const args = parseArgs(argv, ['json', 'list', 'no-profile']);
    if (args.list) {
      out(listPatterns().join('\n'));
      return 0;
    }
    const [first, ...rest] = args._;
    const patterns = listPatterns();
    const pattern = patterns.includes(first) ? first : null;
    const brief = (pattern ? rest : args._).join(' ');
    if (!brief) throw new Error('usage: creative prompt [pattern] "<brief>"');
    const params = Object.fromEntries((list(args.set) ?? []).map((kv) => kv.split(/=(.*)/s)).filter((kv) => kv.length >= 2));
    const options = { ...routeOptions(args), params };
    const result = composePrompt(pattern, brief, options);
    if (args.json) json({ pattern: result.pattern, size: result.size, tokens: result.tokens, text: result.text });
    else out(`${result.text}\n\n— ${result.pattern} · ${result.size} · ~${result.tokens} tokens`);
    return 0;
  },

  detect(argv) {
    const args = parseArgs(argv, ['json']);
    const profile = detectProject(args._[0] ?? '.');
    args.json ? json(profile) : out(formatProfile(profile));
    return 0;
  },

  init(argv) {
    const args = parseArgs(argv, ['dry-run', 'force', 'json']);
    const plan = planInstall({ target: args._[0] ?? '.', agents: list(args.agents) });
    return reportInstall(plan, args, 'init');
  },

  install(argv) {
    const args = parseArgs(argv, ['dry-run', 'force', 'json', 'global']);
    if (!args.global) throw new Error('use "creative init [path]" for a project, or "creative install --global" for your user account');
    const plan = planInstall({ global: true, agents: list(args.agents) });
    return reportInstall(plan, args, 'install');
  },

  uninstall(argv) {
    const args = parseArgs(argv, ['dry-run', 'force', 'json', 'global']);
    if (args.global) {
      const res = uninstallGlobal({ dryRun: args.dryRun });
      if (args.json) return (json(res), 0);
      for (const r of res) out(`${r.action === 'delete' ? '-' : '='} ${r.path}  ${r.action}`);
      if (args.dryRun) out('\nDry run: nothing was changed.');
      return 0;
    }
    const result = uninstall({ target: args._[0] ?? '.', dryRun: args.dryRun, force: args.force });
    if (args.json) return (json(result), 0);
    if (result.message) out(result.message);
    for (const r of result.results)
      out(`${r.action === 'kept-modified' ? '!' : '-'} ${r.path}  ${r.action}${r.action === 'kept-modified' ? ' (edited since install; use --force to remove)' : ''}`);
    if (args.dryRun) out('\nDry run: nothing was changed.');
    return 0;
  },

  audit(argv) {
    const args = parseArgs(argv, ['json']);
    const target = args._[0] ?? '.';
    let intensity = args.intensity !== undefined ? Number(args.intensity) : undefined;
    if (intensity === undefined) {
      const profile = localProfile(path.resolve(target));
      if (profile) intensity = route(profile.name ?? '', { profile, task: 'audit' }).intensity.value;
    }
    const report = auditProject(target, { intensity });
    args.json ? json(report) : out(formatAudit(report));
    return report.summary.errors > 0 ? 1 : 0;
  },

  async resources(argv) {
    const [sub, ...rest] = argv;
    const args = parseArgs(rest, ['json', 'dry-run', 'accept-flagged']);
    const catalog = loadResources();
    if (sub === 'search' || sub === 'list') {
      const q = args._.join(' ').toLowerCase();
      const hits = catalog.filter((r) => !q || [r.id, r.name, r.summary, r.kind, ...(r.techniques ?? []), ...(r.categories ?? [])].join(' ').toLowerCase().includes(q));
      if (args.json) return (json(hits), 0);
      for (const r of hits) out(`${r.id.padEnd(30)} ${r.kind.padEnd(16)} ${(r.license.spdx ?? 'proprietary').padEnd(14)} ${r.summary.slice(0, 90)}`);
      out(`\n${hits.length} of ${catalog.length} resources`);
      return 0;
    }
    if (sub === 'show') {
      const r = catalog.find((x) => x.id === args._[0]);
      if (!r) throw new Error(`unknown resource "${args._[0]}"`);
      if (args.json) return (json(r), 0);
      out(`${r.name} — ${r.url}\n${r.summary}\n`);
      out(`License        ${r.license.spdx ?? 'not OSI / proprietary'} — ${r.license.restrictions}`);
      out(`Frameworks     ${r.frameworks.join(', ')}`);
      out(`Intensity      ${r.intensity.join('–')}   Performance: ${r.performance.cost} — ${r.performance.notes}`);
      out(`Accessibility  reduced motion: ${r.accessibility.reduced_motion} — ${r.accessibility.notes}`);
      if (r.integration?.install) out(`Install        ${r.integration.install}`);
      out('\nVerified facts:');
      for (const f of r.verified_facts) out(`  • ${f}`);
      out('Recommendations (inferred):');
      for (const f of r.recommendations) out(`  • ${f}`);
      out(`\nProvenance     ${r.provenance.status}, ${r.provenance.confidence} confidence, via ${r.provenance.retrieval_method}, verified ${r.provenance.verified}`);
      for (const s of r.provenance.sources) out(`  ${s}`);
      if (r.provenance.limitations) out(`Limitations    ${r.provenance.limitations}`);
      return 0;
    }
    if (sub === 'sync') {
      const result = await syncResources({ only: list(args.only), dryRun: args.dryRun });
      if (args.json) return (json(result), 0);
      for (const r of result.results)
        out(
          `${{ ok: r.change === 'unchanged' ? '=' : '+', blocked: '⊘', error: '✗' }[r.status]} ${r.source.resource.padEnd(26)} ${r.source.adapter.padEnd(16)} ${r.status === 'ok' ? r.change : r.error}${r.flags?.length ? `  FLAGGED: ${r.flags.join('; ')}` : ''}`,
        );
      out(
        `\n${result.staged.length} observations staged for review${args.dryRun ? ' (dry run: not written)' : ' in research/staging/'} · ${result.stats.requests} requests, ${result.stats.cacheHits} cache hits, ${result.stats.retries} retries, ${result.stats.blocked} blocked by robots.txt`,
      );
      out('Nothing enters the catalog until approved: creative resources review --approve <id>');
      return result.results.some((r) => r.status === 'error') ? 1 : 0;
    }
    if (sub === 'review') {
      if (args.approve) {
        const res = approveStaged(args.approve, { acceptFlagged: args.acceptFlagged, dryRun: args.dryRun });
        out(`Approved ${res.applied} observation(s) for ${res.resource}.`);
        for (const c of res.changes) out(`! ${c}`);
        return 0;
      }
      const staged = listStaged();
      if (args.json) return (json(staged), 0);
      if (!staged.length) out('No staged observations. Run: creative resources sync');
      for (const s of staged) {
        out(`${s.review === 'flagged' ? '!' : '·'} ${s.resource} (${s.adapter}, ${s.retrieved})`);
        for (const [k, v] of Object.entries(s.observation)) {
          const prev = s.previous?.[k];
          const changed = s.previous && JSON.stringify(prev) !== JSON.stringify(v);
          out(`    ${changed ? '~' : ' '} ${k}: ${JSON.stringify(v)}${changed ? `  (was ${JSON.stringify(prev)})` : ''}`);
        }
        for (const f of s.flags) out(`    FLAG: ${f}`);
      }
      return 0;
    }
    throw new Error('usage: creative resources <search|show|sync|review> ...');
  },

  benchmark(argv) {
    const args = parseArgs(argv, ['json', 'verbose', 'reveal-holdouts']);
    if (!fs.existsSync(path.join(ROOT, 'benchmarks/scenarios'))) throw new Error('benchmarks are not part of an installed skill; run them from a clone of the repository');
    const report = runBenchmarks({ prompts: true });
    const reveal = Boolean(args.revealHoldouts);
    if (args.json) json(reveal ? report : { ...report, results: report.results.filter((r) => !r.holdout) });
    else out(formatBenchmarks(report, { verbose: args.verbose, revealHoldouts: reveal }));
    return report.summary.pass ? 0 : 1;
  },

  index() {
    const index = buildIndex(ROOT);
    fs.writeFileSync(path.join(ROOT, 'knowledge-index.json'), `${JSON.stringify(index, null, 2)}\n`);
    out(`Wrote knowledge-index.json (${index.modules.length} modules)`);
    return 0;
  },

  doctor() {
    const checks = [];
    const major = Number(process.versions.node.split('.')[0]);
    checks.push(['Node.js ≥ 22', major >= 22, process.versions.node]);
    const v = validateRepository(ROOT);
    checks.push(['Knowledge base valid', v.errors.length === 0, `${v.moduleCount} modules, ${v.resourceCount} resources, ${v.errors.length} errors`]);
    checks.push([
      'Agent adapters',
      loadAdapters().length > 0,
      loadAdapters()
        .map((a) => a.id)
        .join(', '),
    ]);
    const probe = (cmd, args) => {
      try {
        return execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 10000 })
          .toString()
          .split('\n')[0]
          .trim();
      } catch {
        return null;
      }
    };
    const ffmpeg = probe('ffmpeg', ['-version']);
    checks.push(['FFmpeg (optional: video rendering)', ffmpeg !== null, ffmpeg ?? 'not found — needed only for motion production']);
    let playwright = null;
    try {
      playwright = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'node_modules/playwright-core/package.json'), 'utf8')).version;
    } catch {
      /* optional */
    }
    checks.push(['Playwright (optional: screenshots, frame capture)', playwright !== null, playwright ?? 'not installed in this folder — npm i -D @playwright/test']);
    const profile = localProfile();
    checks.push([
      'Project profile (.creative/profile.json)',
      profile !== null,
      profile ? `category hint: ${profile.category_hint ?? 'none'}` : 'not initialised here — run creative init',
    ]);
    for (const [name, ok, detail] of checks) out(`${ok ? '✓' : '·'} ${name.padEnd(48)} ${detail}`);
    return checks[0][1] && checks[1][1] ? 0 : 1;
  },
};

function reportInstall(plan, args, verb) {
  const dry = args.dryRun;
  const results = dry ? plan.actions.map((a) => ({ ...a, applied: false })) : applyInstall(plan, { force: args.force });
  if (args.json) {
    json(results.map(({ content: _c, block: _b, abs: _a, ...r }) => r));
    return results.some((r) => r.status === 'conflict' && !args.force) ? 2 : 0;
  }
  out(`${verb} ${plan.global ? '(global)' : plan.target}${dry ? '  — dry run, nothing will be written' : ''}\n`);
  for (const r of results) out(`${STATUS[r.status] ?? '?'} ${r.path.padEnd(56)} ${r.status}${r.detail ? `  (${r.detail})` : ''}`);
  const conflicts = results.filter((r) => r.status === 'conflict' && !args.force);
  const changed = results.filter((r) => r.applied).length;
  out(
    `\n${dry ? `${results.filter((r) => ['create', 'update'].includes(r.status)).length} change(s) planned` : `${changed} change(s) applied`}${conflicts.length ? `, ${conflicts.length} conflict(s) left untouched (re-run with --force to replace; backups are kept)` : ''}.`,
  );
  if (!dry && !plan.global && changed) out('Undo at any time with: creative uninstall');
  return conflicts.length ? 2 : 0;
}

export async function run(argv) {
  const [name, ...rest] = argv;
  if (!name || name === '--help' || name === '-h') return commands.help();
  if (name === '--version' || name === '-v') return commands.version();
  const command = commands[name];
  if (!command) {
    console.error(`unknown command "${name}". Run "creative help".`);
    return 1;
  }
  return command(rest);
}
