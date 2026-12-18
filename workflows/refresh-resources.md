---
id: workflows/refresh-resources
type: workflow
title: "Refresh resources"
summary: "Update the resource catalog safely: sync metadata with a dry run first, review every proposed change for license, maintenance and robots signals, and approve entries individually."
tasks: [refresh-resources]
size: small
related: [workflows/discover-resources, workflows/learn-technique, intelligence/decision-engine]
---

# Refresh resources

The resource catalog stores metadata, links and original summaries about libraries and reference sites: never vendored prompts or copied assets. Facts such as license, version and maintenance status age quickly, so the catalog needs periodic, reviewed updates.

## Activation

Use when the user asks to update, refresh or sync resources, when `creative doctor` reports catalog entries older than their review interval, or when a known library ships a breaking release or license change. Do not run automatically on every session; refreshing is a deliberate maintenance task.

## Steps

1. **Preview.** Run `creative resources sync --dry-run`. It lists proposed changes per entry (version, license, maintenance signal, links) without writing anything.
2. **Respect source signals.** The sync honors robots rules and content signals. Sites that disallow AI training or automated retrieval are not ingested; their entries are updated only from official package registries or by hand. Never bypass logins, paywalls or rate limits.
3. **Apply to staging.** Run `creative resources sync`. Changes land in a review queue, not in the live catalog.
4. **Review.** Run `creative resources review` to list pending changes. For each, check:
   - license changes, especially toward non-OSI or no-redistribution terms
   - maintenance changes (archived repository, no release in a long period)
   - breaking major versions that affect guidance in modules
   - removed or moved documentation links
5. **Approve individually.** Run `creative resources review --approve <id>` per entry after checking it. Reject or edit anything unclear.
6. **Propagate.** If a change affects advice in a module (a library deprecated, a feature reaching Baseline), update that module and run `creative validate`.
7. **Benchmark.** Run `creative benchmark` to confirm routing still picks sensible resources.

## Outputs

- Dry-run report of proposed changes.
- Approved catalog entries with updated verification dates.
- List of rejected or deferred changes with reasons.
- Any module edits triggered by the changes, validated.

## Exit criteria

- No entry was approved without a human or agent review of its diff.
- Every approved entry has a current verification date and a license field.
- Sources that signal no automated use were not fetched automatically.
- `creative validate` and `creative benchmark` pass after the refresh.
