# CLAUDE.md — Internal Repo Operations

> This file is **internal-only**. It governs sessions working *inside* this repo.
> It is **not** imported downstream. The exported, company-wide directives that
> other repos inherit live in `directives/` (`global.md`, `git.md`, `design.md`,
> `test.md`, `data.md`).

## Purpose
`claude.directives` is the single, consolidated home for the company-wide agent
standard. It merges the three former repos — `claude.global.directives`,
`claude.design.directives`, and `claude.test.directives` — into one repo. The
substance that downstream projects inherit lives in `directives/`; this file
covers only how to operate *on this repo*.

**Standing upkeep mandate (owner ruling, 2026-10-12).** This repo tracks Claude itself. Keep the scaffolding
current against what Claude Code ships natively, and prefer a native Anthropic
capability over one maintained here: when a plugin, skill, or built-in covers what
a toolkit command, agent, hook, or directive section does, adopt it and record it
in `EXPORTS.json` → `externals`. A path marked **permanent** (`EXPORTS.json` →
`swap`) delegates to the native rather than being retired for it — the whole `meta`
domain is permanent, so its commands and guards gain a native authority, never a
replacement. Record every native evaluated and declined in `EXPORTS.json` →
`considered`, so the next pass reads the verdict instead of re-deriving it.

**Product and token mandate (owner ruling, 2026-12-10).**
- Serves every project; may be sold externally.
- Holds everything general. A project keeps only its personal and project-specific rules.
- Goal: minimal tokens. Outline, not prose. No example unless the point fails without it. No history (git holds it).
- Retire a rule once Claude ships it natively (the upkeep mandate above).
- Only this repo's own sessions change the shared files (the consolidation has ended); every project, chat.EA included, sends requests as direct messages and opens nothing here (`directives/global.md` → *Projects and claude.directives Talk by Message*).

**`docs/standards/inboxes.md` is a pointer to the message channel (owner rulings, 2026-12-11 and 2026-12-22).** The Drive mailboxes and the GitHub issue channel are retired.

## Where to read
| Work | Read |
|------|------|
| Where a file lives, what each path is for, how projects import this repo | `docs/internal/layout.md` |
| Before a commit or push: the local gate, the by-hand checks; self-test monitoring of this repo's CI | `docs/internal/local-gate.md` |
| Commands, skills, agents, hooks; adding one (toolkit changes); mid-session change semantics | `docs/internal/toolkit.md` |

## Self-application
This repo eats its own cooking: **whenever a directive or template change ships,
check whether it applies to THIS repo too**, in the same PR. Two patterns:
- **Byte-identical copy**, enforced by `.github/scripts/check-pairs.py` — the
  one list of pairs lives in that script; add a pair there — the template IS the
  live copy.
- **Adapted with documented divergence** where roles differ (`qa.yml` here is
  directive validation, not app CI — so the app-shaped pieces like the ui-tests
  kit and `styles/` contract don't apply).
`/audit-repo` treats a shipped-downstream-but-applicable-here miss as drift.

## Branch policy
`global.md` → *GitHub Workflow* (a fresh branch per change) and `git.md` → *PR Lifecycle* apply here unchanged.
The merge gate is `git.md` → *Conditional Auto-Merge on Green*; the file-list check is `git.md` → *Before merging*.

Repo-specific delta:
- `main` here enforces **Require conversation resolution before merging**
  server-side (owner, 2026-08-26), so in this repo that backstop is known to be on:
  a blocked merge with every other gate green is that rule firing — resolve the
  threads, do not retry the merge. The other gates are still the session's to check.

## Session Start
1. Read `.main/GLOBAL_INDEX.md`, `.main/GUARDRAILS.md`, `.main/REPO_RULES.md` and
   `directives/global.md`; every other directive and `.main/` file only when the work needs it
   (`.main/REPO_RULES.md` section 10). Read them from the local working tree, not the raw `main`
   URLs (on a branch, `main` copies may be stale)
2. Verify the directives-toolkit plugin attached (commands/agents resolve) per `global.md` → *Skill Bootstrap*
3. Confirm active branch: `git branch --show-current`
4. Run `/env-chk` and report status — this includes the `scope-chk` repo-scope
   verification (global.md's Session Start step 2), so it need not be run separately here
5. **Periodically** run `/audit-repo` — a structural/efficiency sweep for
   directive↔code drift, redundancy, and simplification opportunities, including a
   **native-parity pass** per the standing upkeep mandate above, and a walk of
   `TIME-SENSITIVE.md` that re-checks each fact it lists. The command carries the
   inventory procedure; this repo's half of the pass (diffing that inventory
   against `EXPORTS.json` → `externals` + `considered`) is in
   `docs/internal/native-parity.md`. Not every session: run it when starting on a
   fresh `main`, or when the repo has changed materially since the last audit.
   Never let it delay the user's actual request — skip or defer if a task is
   already queued.

## Opus-Start List (owner ruling, 2026-11-16)
`.main/TOKEN_OPTIMIZATION.md` applies here unchanged. Besides `investigate`, `design` and
`negotiate`, these start on level 2:
- CI and workflow redesign
- Cross-repo rule rewrites

Everything else (refresh PRs, UI moves, docs, config, PR upkeep) stays on level 1.

## Escalation rules
`.main/GUARDRAILS.md` section 2 and `.main/CODE_RULES.md` section 5 apply here unchanged,
all of them. No repo-specific additions.

`.main/REPO_RULES.md` section 4 applies here too: a rules file in this repo that contradicts
what the user just said is wrong; quote both, **ask which stands**, and fix the record in the
same change once the user has answered.

## Notifications (owner ruling, 2026-08-23)
Keep the PR subscription until the PR merges, and never substitute a timer for it: `git.md` → *PR Lifecycle*.
Heartbeat: `global.md` → *Async Operations* — it rides on a wake that already happens.

No setting suppresses the `<wake reason=…>` envelopes themselves (verified
2026-08-21) — don't hunt for a config toggle.

