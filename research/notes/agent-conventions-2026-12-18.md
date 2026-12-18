# Coding-agent skill / instruction packaging conventions

Verified 2026-12-18 by fetching the official docs listed. Anything not confirmed on an official page is marked **UNVERIFIED**.

---

## 0. Agent Skills open specification (agentskills.io)

Source: https://agentskills.io/specification (verified 2026-12-18). Confidence: HIGH.

- A skill is a directory containing at least `SKILL.md`. Optional: `scripts/`, `references/`, `assets/`, plus any other files.
- `SKILL.md` = YAML frontmatter + Markdown body.

| Field | Required | Constraint |
|---|---|---|
| `name` | yes | 1-64 chars; `a-z`, `0-9`, `-` only; no leading/trailing `-`; no `--`; **must match parent directory name**. Equivalent regex: `^[a-z0-9]+(-[a-z0-9]+)*$` (that exact regex is quoted by OpenCode docs as the portable pattern) |
| `description` | yes | 1-1024 chars, non-empty; say what it does AND when to use it, with trigger keywords |
| `license` | no | short licence name or bundled file reference |
| `compatibility` | no | 1-500 chars; environment requirements only |
| `metadata` | no | map string -> string |
| `allowed-tools` | no | space-separated string; experimental |

- Progressive disclosure: metadata (~100 tokens) loaded at startup; body (< 5000 tokens recommended) on activation; resources on demand.
- Keep `SKILL.md` under 500 lines. Keep file references one level deep from SKILL.md, relative paths from skill root.
- Validator: `skills-ref validate ./my-skill` (https://github.com/agentskills/agentskills/tree/main/skills-ref).

**Portable recommendation:** use only these six frontmatter fields in the canonical SKILL.md; keep name == folder name; description <= 1024 chars.

---

## 1. Claude Code

### Skills
Source: https://code.claude.com/docs/en/skills (verified 2026-12-18). Confidence: HIGH.

Locations:
| Scope | Path |
|---|---|
| Personal | `~/.claude/skills/<skill-name>/SKILL.md` |
| Project | `.claude/skills/<skill-name>/SKILL.md` |
| Nested | `<subdir>/.claude/skills/<skill-name>/SKILL.md` (loads when working in that subdir) |
| `--add-dir` | `.claude/skills/...` inside the added dir |
| Enterprise | `.claude/skills/` in managed settings directory |
| Plugin | `<plugin>/skills/<skill-name>/SKILL.md`, invoked `/plugin-name:skill-name` |

- No official statement that Claude Code reads `.agents/skills` or `~/.agents/skills` (searched docs; nothing found) -> treat as **not supported**; install to `.claude/skills` explicitly.
- Frontmatter: all fields optional in Claude Code; unknown fields ignored. Fields: `name` (defaults to dir name), `description` (recommended), `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context: fork`, `agent`, `background`, `hooks`, `paths` (globs), `shell`, `metadata`, `license`, `compatibility` (<=500).
- `description` + `when_to_use` truncated at **1,536 chars** in the skill listing.
- Outside Claude Code (claude.ai upload, Skills API, `package_skill.py`) only the six spec fields are allowed (`name, description, license, compatibility, metadata, allowed-tools`); any other key is a hard error. -> keep canonical SKILL.md spec-only.
- Opening `---` must be the first line of the file.
- Keep SKILL.md under 500 lines; reference supporting files from SKILL.md (e.g. `[reference.md](reference.md)`); `scripts/` are executed, not loaded.
- Invocation: automatic via description, or `/skill-name [args]` ($ARGUMENTS, $0...).
- Legacy `.claude/commands/*.md` still works.

### Plugins & marketplace
Sources: https://code.claude.com/docs/en/plugins-reference (manifest reference), https://code.claude.com/docs/en/plugins/marketplace-reference.md (verified 2026-12-18). Confidence: HIGH.

- Manifest `.claude-plugin/plugin.json` is **optional**; only `name` required (kebab-case; no spaces, `@`, `:`, separators). Names starting `claude-`, `anthropic-`, `cc-plugin-` etc. are reserved (error); containing word `claude`/`anthropic` elsewhere = warning. -> `creative-design-engine` is fine.
- Common fields: `version`, `description`, `author{name,email,url}`, `homepage`, `repository`, `license`, `keywords`, `skills` (adds to default `skills/` scan; `"."` = plugin root).
- Standard layout: `skills/<name>/SKILL.md`, `commands/`, `agents/`, `hooks/hooks.json`, `.mcp.json`, `bin/`, etc. at plugin root, NOT inside `.claude-plugin/`. "A plugin with `SKILL.md` at its root, no `skills/`, and no `skills` key loads as a single skill."
- A `CLAUDE.md` at plugin root is NOT loaded (validator warns).
- Component paths must start with `./` and stay inside plugin root (no `..`).
- Validate: `claude plugin validate ./my-plugin` (`--strict` for CI).
- Marketplace: `.claude-plugin/marketplace.json` at marketplace root. Required: `name` (letters/digits/`.`/`_`/`-`, starts alnum), `owner{name}`, `plugins[]`. Entry requires `name`, `source`; relative source e.g. `{"name":"formatter","source":"./plugins/formatter"}` or `"./"` for repo root; object sources `github{repo,ref,sha}`, `url`, `git-subdir{url,path,ref,sha}`, `npm`.
- Reserved marketplace names include `agent-skills`, `claude-code-plugins`, etc.
- Install flow: `claude plugin marketplace add owner/repo` (or `/plugin marketplace add owner/repo`), then `/plugin install <plugin>@<marketplace>`.

### CLAUDE.md / AGENTS.md
Source: https://code.claude.com/docs/en/memory (verified 2026-12-18). Confidence: HIGH.

- Locations: managed (`/Library/Application Support/ClaudeCode/CLAUDE.md`, `/etc/claude-code/CLAUDE.md`, `C:\Program Files\ClaudeCode\CLAUDE.md`), user `~/.claude/CLAUDE.md`, project `./CLAUDE.md` or `./.claude/CLAUDE.md`, local `./CLAUDE.local.md`. Ancestor dirs loaded at launch; subdirectory files on demand.
- `@path/to/file` imports, relative to importing file, max depth 4 hops.
- `.claude/rules/*.md` (recursive), optional `paths:` frontmatter for path scoping; user `~/.claude/rules/`.
- Target < 200 lines per CLAUDE.md.
- **AGENTS.md**: Claude Code v2.1.277+ reads `AGENTS.md` (and `.claude/AGENTS.md`) by default **only when no CLAUDE.md / .claude/CLAUDE.md / CLAUDE.local.md** exists in cwd or above (`claude-md-or-agents-md` default). If both exist, only CLAUDE.md unless CLAUDE.md imports `@AGENTS.md` or setting `claude-md-and-agents-md`. -> Safest: `CLAUDE.md` containing `@AGENTS.md`.

---

## 2. OpenAI Codex (CLI / IDE)

Docs moved: developers.openai.com/codex/* now 308-redirects to learn.chatgpt.com/docs/*.

### Skills
Source: https://learn.chatgpt.com/docs/build-skills (verified 2026-12-18). Confidence: HIGH.

- Locations: `$CWD/.agents/skills` (scanned in every dir from cwd up to repo root), `$CWD/../.agents/skills`, `$REPO_ROOT/.agents/skills`, user `$HOME/.agents/skills`, admin `/etc/codex/skills`, system (bundled `skill-creator`, `skill-installer`).
- `~/.codex/skills` is NOT mentioned on the current page -> **UNVERIFIED / likely legacy**; use `~/.agents/skills`.
- Symlinked skill folders supported.
- Required frontmatter: `name`, `description` (no explicit length limits given on page -> follow agentskills.io).
- Optional `agents/openai.yaml`: `interface{display_name, short_description, icon_small, icon_large, brand_color, default_prompt}`, `policy.allow_implicit_invocation` (default true), `dependencies.tools`.
- Invocation: `/skills` or `$skill-name` in CLI/IDE; implicit selection. Note: since Codex CLI 0.176.0 descriptions are omitted from the initial list by default (implicit matching is by name) -> make the skill name itself descriptive and/or reference it from AGENTS.md.
- Initial skill list budget: 2% context / 8,000-char fallback / `skills.max_context_tokens` up to 10,000.
- Disable via `[[skills.config]]` in `~/.codex/config.toml`.

### AGENTS.md
Source: https://learn.chatgpt.com/docs/agent-configuration/agents-md (verified 2026-12-18). Confidence: HIGH.

- Global: `~/.codex/AGENTS.override.md` else `~/.codex/AGENTS.md` (or `$CODEX_HOME`).
- Project: from repo (git) root down to cwd; per dir checks `AGENTS.override.md`, `AGENTS.md`, then `project_doc_fallback_filenames`; max one per dir; concatenated root -> cwd (closer = later = wins).
- Combined size cap `project_doc_max_bytes` default **32 KiB**; empty files skipped; read once per session.

---

## 3. Cursor

**Important finding:** `https://cursor.com/docs/*` now 308-redirects to `https://docs.grok.com/build/*` ("Grok Build"). The redirected pages still document `.cursor/...` paths and cursor.com download links but do not explain the relationship. Confidence: MEDIUM (official redirect, but branding changed; verify in-product).

### Rules
Source: https://cursor.com/docs/context/rules -> https://docs.grok.com/build/agents-window/rules (verified 2026-12-18).

- Project rules: `.cursor/rules/*.mdc` (plain `.md` in that folder is ignored in the Agents Window), version-controlled.
- Frontmatter: `description`, `globs`, `alwaysApply`. Types: Always Apply (`alwaysApply: true`), Apply Intelligently (description), Apply to Specific Files (globs), Apply Manually (@-mention).
- `AGENTS.md`: plain markdown, root and nested subdirectories supported; nested combined with parents.
- User rules: settings UI (not files). Team rules: dashboard (Team/Enterprise). Precedence Team > Project > User.
- Keep rules under 500 lines.

### Skills
Source: https://cursor.com/docs/context/skills -> https://docs.grok.com/build/agents-window/skills (verified 2026-12-18).

- Project: `.agents/skills/`, `.cursor/skills/`. User: `~/.agents/skills/`, `~/.cursor/skills/`. Compatibility: `.claude/skills/`, `.codex/skills/`, `~/.claude/skills/`, `~/.codex/skills/`. Nested project subdirs discovered.
- Frontmatter: `name` (required, lowercase/digits/hyphens, must match folder), `description` (required), optional `paths` (globs; legacy `globs`), `disable-model-invocation`, `icon`, `color`, `metadata`.
- Invocation: automatic, or `/skill-name`.
- Terminal UI (`grok` CLI) reads `./.grok/skills/`, `~/.grok/skills/`, `~/.agents/skills/` (only `~/.agents/skills/` shared by both surfaces).

---

## 4. OpenCode

### Skills
Source: https://opencode.ai/docs/skills/ (verified 2026-12-18). Confidence: HIGH.

- Project (searched cwd up to filesystem root): `.opencode/skills`, `.claude/skills`, `.agents/skills`.
- Global: `~/.config/opencode/skills`, `~/.claude/skills`, `~/.agents/skills`.
- Extra: `skills` array in `opencode.json(c)` (paths or http(s) catalog URLs).
- Forms: `SKILL.md` in a dir (one skill), or root-level `.md` in a skills dir. Hidden dirs and `node_modules` skipped; max depth 6.
- Frontmatter optional at runtime; skills without `description` are not advertised. `disable-model-invocation: true` or `metadata.opencode/autoinvoke: false` hide from model. ID = path-derived; recommended `^[a-z0-9]+(-[a-z0-9]+)*$`, 1-64 chars, not enforced.
- Loaded via `skill` tool `{"id": "..."}`; users can `@skill-id`. Permissions: `skill` action allow/ask/deny.

### Rules / AGENTS.md
Source: https://opencode.ai/docs/rules/ (verified 2026-12-18). Confidence: HIGH.

- Project `AGENTS.md` in workspace dir and parents up to project root; global `~/.config/opencode/AGENTS.md`.
- Fallback: `CLAUDE.md` where no `AGENTS.md`; `~/.claude/CLAUDE.md` if no global AGENTS.md.
- `instructions` array in `opencode.jsonc` (paths/globs/URLs).
- Env: `OPENCODE_DISABLE_CLAUDE_CODE=1` also disables `.claude` skills.

---

## 5. Google Antigravity

### Skills
Source: https://antigravity.google/docs/skills.md (verified 2026-12-18). Confidence: HIGH.

- Workspace: `<workspace-root>/.agents/skills/<skill-folder>/` (default); legacy `.agent/skills` still supported.
- Global: `~/.gemini/config/skills/<skill-folder>/` (App, CLI, IDE); `~/.agents/skills/<skill-folder>/` (App + CLI; NOT listed for IDE). CLI also `~/.gemini/antigravity-cli/skills/`, `~/.gemini/skills/`, plugins `~/.gemini/config/plugins/<plugin>/skills/`. IDE legacy `~/.gemini/antigravity/skills/`.
- Frontmatter: `description` required; `name` optional (defaults to folder); `disable-slash-command` optional.
- Optional folders: `references/`, `scripts/`, `examples/`, `resources/`.
- Triggering: names+descriptions listed every turn; `/<skill-name>`; mention by name.

### Rules
Source: https://antigravity.google/docs/rules.md (verified 2026-12-18). Confidence: HIGH.

- Workspace: `AGENTS.md`, `GEMINI.md`, `.agents/AGENTS.md`, `.agents/GEMINI.md`, `.agents/rules/*.md` in project folder or parents up to repo root; legacy `.agent/rules/*.md`. Only immediate `.md` files in rules/ (nested via `.agents/rules.json`).
- Global: `~/.gemini/AGENTS.md`, `~/.gemini/GEMINI.md`, `~/.gemini/config/AGENTS.md|GEMINI.md`; modular `~/.gemini/config/rules/*.md`.
- `rules/*.md` MUST have frontmatter with `trigger`: `always_on` | `model_decision` (needs `description`) | `glob` (needs `globs`) | `manual`. Missing/invalid -> silently discarded.
- Limits: rule file truncated above 24,000 bytes; global + always_on share 20,000-token budget.

### Workflows
- `antigravity.google/docs/workflows.md` and `rules-workflows.md` return 404. Rules page recommends skills for multi-step procedures. Workflow paths (`.agents/workflows`, `.agent/workflows`) are **UNVERIFIED** (only forum report). Do not build a workflows adapter; use skills.

---

## 6. Gemini CLI (brief)

Sources: https://geminicli.com/docs/cli/skills/, https://geminicli.com/docs/cli/creating-skills/, https://geminicli.com/docs/cli/gemini-md/ (verified 2026-12-18). Confidence: HIGH.

- Skills: workspace `.gemini/skills/` or alias `.agents/skills/` (alias wins on collision); user `~/.gemini/skills/` or `~/.agents/skills/`. Frontmatter `name` (should match dir), `description`. Activation via `activate_skill` tool with user confirmation.
- Context: `~/.gemini/GEMINI.md` + workspace/ancestor `GEMINI.md`; `@file.md` imports; `context.fileName` in settings.json can include `"AGENTS.md"`.

## 7. GitHub Copilot (brief)

Sources: https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions, https://docs.github.com/en/copilot/concepts/agents/about-agent-skills (verified 2026-12-18). Confidence: HIGH.

- `.github/copilot-instructions.md` (repo-wide); `.github/instructions/NAME.instructions.md` with `applyTo` glob frontmatter (+ optional `excludeAgent: "code-review"|"cloud-agent"`).
- `AGENTS.md` anywhere; nearest in tree takes precedence. Alternatively a single root `CLAUDE.md` or `GEMINI.md`.
- Skills: project `.github/skills`, `.claude/skills`, `.agents/skills`; personal `~/.copilot/skills`, `~/.agents/skills` (`~/.claude/skills` not listed -> UNVERIFIED). Surfaces: Copilot app, Copilot CLI, cloud agent, code review, agent mode in VS Code / Visual Studio / JetBrains. Frontmatter details not on concept page (assume Agent Skills spec).

---

## Cross-agent compatibility matrix (skill dirs)

| Dir | Claude Code | Codex | Cursor | OpenCode | Antigravity | Gemini CLI | Copilot |
|---|---|---|---|---|---|---|---|
| `.claude/skills` | yes | no | yes (compat) | yes | no | no | yes |
| `.agents/skills` | no (undocumented) | yes | yes | yes | yes | yes | yes |
| `~/.claude/skills` | yes | no | yes | yes | no | no | unverified |
| `~/.agents/skills` | no (undocumented) | yes | yes | yes | App/CLI yes, IDE no | yes | yes |

**Instruction files:** AGENTS.md is read by Codex, Cursor, OpenCode, Antigravity, Copilot, Claude Code (only when no CLAUDE.md; or import via `@AGENTS.md`), Gemini CLI (only if `context.fileName` configured).

## Actionable design implications

1. Ship one canonical skill folder `creative-design-engine/` with spec-only frontmatter (`name: creative-design-engine`, description <= 1024 chars, optional `license`, `compatibility`, `metadata`). Body < 500 lines / < 5000 tokens; references one level deep.
2. Installer copies/symlinks to `.agents/skills/creative-design-engine` (Codex, Cursor, OpenCode, Antigravity, Gemini, Copilot) AND `.claude/skills/creative-design-engine` (Claude Code). Global equivalents `~/.agents/skills` + `~/.claude/skills` (+ `~/.gemini/config/skills` for Antigravity IDE).
3. Claude Code plugin: repo root `.claude-plugin/plugin.json` + `.claude-plugin/marketplace.json` with `"source": "./"`; skill under `skills/creative-design-engine/SKILL.md`. Validate with `claude plugin validate . --strict`.
4. Cursor: optional `.cursor/rules/creative-design-engine.mdc` (`description`, `alwaysApply: false`) pointing at the skill; skills already discovered from `.agents/skills`.
5. Antigravity rule (if any) needs `trigger:` frontmatter or it is silently dropped.
6. Codex 0.176+ omits descriptions from the initial list: a descriptive skill name plus a short AGENTS.md pointer improves triggering.
7. Keep AGENTS.md small (Codex 32 KiB combined cap); for Claude Code, CLAUDE.md with `@AGENTS.md`.
