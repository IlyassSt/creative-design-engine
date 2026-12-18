---
id: workflows/initialize-project
type: workflow
title: "Initialize a project"
summary: "Detect the stack and category, record identity and constraints in CREATIVE.md and .creative/profile.json, and install agent guidance so every later session starts from the same creative ground."
tasks: [initialize]
size: standard
related: [intelligence/project-discovery, intelligence/classification, methodologies/art-direction, methodologies/creative-constraints, workflows/audit-project, workflows/explore-directions, core/process]
---

# Initialize a project

Initialization gives the project a memory. Without it, each agent session re-guesses the category, stack, palette and tone, and the design drifts. The output is a short `CREATIVE.md` that humans read and a `.creative/profile.json` that tools read.

## Activation

Run when the user says "init", "set up creative", "bootstrap" or starts work in a repository that has no `CREATIVE.md`. Also run when the profile is stale: the stack changed, the product was repositioned or `creative doctor` reports a mismatch between profile and code. Do not run it as a side effect of a small task; if a micro request arrives in an uninitialized repo, do the micro task and suggest `creative init` afterward.

## Steps

1. **Detect.** Run `creative detect`. It reports framework, styling system, component libraries, motion libraries, existing tokens and a category guess with confidence. Read the alternates when confidence is below roughly 0.6 instead of accepting the top guess.
2. **Discover.** Follow [[intelligence/project-discovery]]: ask only what detection could not answer. Usually three to five questions: what the product does, who uses it and on what device, what it must never feel like, any brand assets, and whether motion or 3D is in scope.
3. **Understand existing work.** Skim the main layout, the global stylesheet or theme file and two representative screens. Note the real type families, color values and spacing in use, not the ones the README claims.
4. **Art direct, lightly.** If the project has no recorded identity, draft three mood words and a one-paragraph statement with [[methodologies/art-direction]]. If an identity exists, transcribe it. Mark the draft as provisional when the user has not confirmed it.
5. **Set constraints.** Record the intensity level for the category, hard limits (families, palette roles, radii, durations) and a first banned list via [[methodologies/creative-constraints]].
6. **Preview.** Run `creative init --dry-run` to show which files will be written: `CREATIVE.md`, `.creative/profile.json`, and agent guidance files for the selected agents. Confirm with the user.
7. **Write.** Run `creative init`, adding `--agents claude,agents,cursor` (or the subset the team uses) so each agent reads the same guidance. Init never overwrites an existing file without showing a diff.
8. **Check.** Run `creative doctor` to confirm the profile parses and the guidance files point at it.

## Outputs

- `CREATIVE.md` with sections for direction, constraints, category and intensity, stack notes and acceptance criteria.
- `.creative/profile.json` with category, intensity, stack, detected libraries, token locations and confidence.
- Agent guidance files for the chosen agents, each short and pointing to `CREATIVE.md` rather than duplicating it.
- A list of open questions the user did not answer, kept in `CREATIVE.md` so a later session can resolve them.

`creative uninstall` removes the generated guidance files and the `.creative/` folder; it leaves `CREATIVE.md` unless asked, since it may contain human edits.

## Exit criteria

- `creative doctor` reports no errors.
- `CREATIVE.md` names a category, an intensity, at least three mood words (or an explicit "existing identity" reference) and at least five constraints with reasons.
- `creative route "<a typical request for this project>"` returns the expected category and workflow.
- The user has seen the dry-run output and accepted the files written.
- No application source files were modified.
