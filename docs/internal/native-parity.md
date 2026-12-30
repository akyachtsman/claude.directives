# Native parity — this repo's half of the pass

Internal. The mandate: `CLAUDE.md` → *Purpose*. When: `CLAUDE.md` → *Session Start* (step 5). The generic procedure:
`cmd audit repo` (`plugins/directives-toolkit/commands/audit-repo.md`). This file: where claude.directives records its
verdicts, and how the inventory is matched against them.

## Where the verdicts live
- `EXPORTS.json` → `externals`: the natives this repo depends on.
- `EXPORTS.json` → `considered`: the natives evaluated and not adopted wholesale, each with a `verdict` (`borrowed`,
  `rejected` or `deferred`), a `rationale`, and for `borrowed` or `rejected` the path that `stays` doing the job.
  `check-exports.js` validates both.
- A grouped entry covers its key AND every name in its `names` array.
- Harness tools in scope: remote-session, scheduling and notification. Adopted: `externals.ccr-harness-tools`.
  Declined: `considered.ccr-session-mutators`, `considered.cron-tools`, `considered.push-notification`.

## Matching the inventory against them
- Exclude this repo's own `claude-directives` marketplace.
- Strip a `-builtin` suffix from a manifest key before comparing it to an inventory name.
- Otherwise as `cmd audit repo`: lowercased directory-cache names with hyphens, a skill under its parent plugin.

## What is a finding
- An Anthropic-owned native in neither `externals` nor `considered`.
- A `deferred` entry, on every pass, carrying its recorded rationale. Only `borrowed` and `rejected` suppress a finding.

Record every native evaluated and declined in `considered`.
