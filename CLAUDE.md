# CLAUDE.md — Internal Repo Operations

> Internal only: it governs sessions working *inside* this repo and is not imported downstream. What other
> repos inherit: `.main/` (index `.main/GLOBAL_INDEX.md`) and the five code directives in `directives/`.

## Purpose
`claude.directives` is the one home of the company-wide agent standard.

- **Upkeep mandate.** Prefer a native Anthropic capability over one maintained here. A plugin, skill or
  built-in covers what a command, agent, hook or directive section does: adopt it, retire ours, and record
  it in `EXPORTS.json` → `externals`. A path marked **permanent** (`EXPORTS.json` → `swap`; the whole `meta`
  domain) delegates to the native instead of being retired. A native evaluated and declined goes in
  `EXPORTS.json` → `considered`.
- **Product and token mandate.** This repo serves every project and may be sold externally.
  - It holds everything general; a project keeps only its personal and project-specific rules.
  - Minimal tokens: outline, not prose; no example, no history.
  - Only this repo's own sessions change the shared files. Every project sends requests as direct messages
    (`directives/global.md` → *Projects and claude.directives Talk by Message*).
- `docs/standards/inboxes.md` is a pointer to the message channel; the Drive mailboxes and the GitHub issue
  channel are retired.

## Where to read
| Work | Read |
|------|------|
| Where a file lives, what each path is for, how projects import this repo | `docs/internal/layout.md` |
| Before a commit or push: the local gate, the by-hand checks; self-test monitoring of this repo's CI | `docs/internal/local-gate.md` |
| Commands, skills, agents, hooks; adding one (toolkit changes); mid-session change semantics | `docs/internal/toolkit.md` |

## Self-application
**Whenever a directive or template change ships, check whether it applies to THIS repo too**, in the same PR:
- **Byte-identical copy**, enforced by `.github/scripts/check-pairs.py`, which holds the one list of pairs.
- **Adapted with documented divergence** where roles differ (`qa.yml` here validates directives; the ui-tests
  kit and the `styles/` contract don't apply).

`cmd audit repo` treats a shipped-downstream-but-applicable-here miss as drift.

## Branch policy
Unchanged here: `global.md` → *GitHub Workflow*; `git.md` → *PR Lifecycle*, *Conditional Auto-Merge on Green*
(the merge gate) and *Before merging* (the file-list check).

## Session Start
1. Read `.main/GLOBAL_INDEX.md`, `.main/GUARDRAILS.md`, `.main/REPO_RULES.md` and `directives/global.md`, from
   the local working tree, not the raw `main` URLs. Any other file only when the work needs it.
2. Do `global.md` → *Session Start*, steps 2 to 6. `cmd env chk` includes the `scope-chk` verification.
3. **Periodically**, on a fresh `main` or after the repo changed materially, never before the user's queued
   request: `cmd audit repo`, with its **native-parity pass** (this repo's half: `docs/internal/native-parity.md`)
   and a walk of `TIME-SENSITIVE.md` that re-checks each fact it lists.

## Level-2 list
`.main/TOKEN_OPTIMIZATION.md` applies unchanged. Besides the shared level-2 categories, these start on level 2:
- `ci`: CI and workflow redesign
- `rules-rewrite`: a rule rewrite across repositories

Everything else (refresh PRs, UI moves, docs, config, PR upkeep) stays on level 1.

## Escalation rules
`.main/GUARDRAILS.md` section 2 and `.main/CODE_RULES.md` section 5, unchanged.

## Notifications
- Keep the PR subscription until the PR merges, and never substitute a timer for it: `git.md` → *PR Lifecycle*.
- No setting suppresses the `<wake reason=…>` envelopes; don't hunt for one.
