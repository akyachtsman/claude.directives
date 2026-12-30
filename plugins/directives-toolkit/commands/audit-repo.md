---
description: "Audit the repo for directive drift, code correctness, duplication, and structural soundness. Reports findings; changes nothing without approval."
phase: review
---

In this command, the project's `CLAUDE.md` means `CLAUDE.md`, the project index and the files it names for every start (`.main/REPO_RULES.md` section 10). Read another `.main/` file only when a step names it.

Audits code against the shared rules and directives as they stand on `main`. Rulebook possibly stale: run cmd env chk first.

Read the shared index, `.main/GUARDRAILS.md`, `.main/REPO_RULES.md`, the project's `CLAUDE.md`, and its index
with the files it names for every start. Read a directive or home file when a finding needs its text.

Then visit EVERY file in the repository (skip only vendored/build artifacts: node_modules, dist, .git,
lockfiles, build output) and check for:
- **Directive drift** — code/config that violates a directive rule; a project rule that contradicts a shared
  one with no line under the project index's "Exceptions".
- **Rule provenance — was this ever DECIDED?** Qualifies only when a section NAMES a specific vendor, product
  or stack as the company-wide choice. Not a mere mention, nor a claim that DEFERS to another section
  (`design.md` → *Stack* cites `global.md` → *Hosting & Deployment*): check the source instead.
  - Across every file in `directives/` and `.main/` plus `CLAUDE.md`, find the commit that introduced each
    qualifying section: `git log --oneline --reverse -S '<distinctive phrase>' -- <file>`. Run
    `git rev-parse --is-shallow-repository` FIRST, and `git fetch --unshallow` if true.
  - Read whether that commit's message records the user's ruling, argues for the choice, or merely carries it.
    A former `(owner ruling, <date>)` stamp ratifies: `git log -S 'ruling, 20' -- <file>`.
  - Neither a ruling nor an advocating commit: UNRATIFIED. Surface it for the user to confirm or drop. Length
    of service is not ratification.
- **Time-sensitive facts.** Where the repo keeps a `TIME-SENSITIVE.md`, run every row's check not marked ⏳
  against what the row's Source says; report the age of each ⏳ row. A check never creates anything.
  - Row no longer holds: a finding naming its Source; the fix covers every other place repeating the claim.
  - Row still holds: a PROPOSED date bump, applied only after approval; touch a source's date only where it
    carries its own verification stamp, never a ruling.
  - Report anything the directives rely on about an outside system that has no row.
- **Native parity.** Prefer a native Anthropic capability over one this repo maintains. Inventory from what is
  installed, never recall:
  1. the registered marketplaces' manifests: `claude plugin marketplace list`, and the `marketplace.json` in
     each clone under `~/.claude/plugins/marketplaces/`;
  2. the built-in `anthropic-plugin-directory` marketplace, which has no clone:
     `~/.claude/plugins/plugin-directory-cache-v2.json`, whose `listings` each carry a `name`, a
     `source.repository` (`url` and `path`) and a `checks.review.by.type`;
  3. this session's own skill list and its harness tools (remote-session, scheduling, notification). Core
     tools (Read, Edit, Bash, Agent, AskUserQuestion and the like) are out of scope.

  Match names normalised: a directory-cache `name` lowercased with spaces as hyphens; a `-builtin` suffix
  stripped from a manifest key; a skill recorded under its **parent plugin's** name.

  Count only **Anthropic-owned** capabilities: the `anthropics/*` marketplaces and the built-in skills. A
  directory-cache entry counts only when its repository is under `github.com/anthropics/`, its review is by
  `anthropic`, and its path is not under `external_plugins/` or `partner-built/`. Skip the `claude-directives`
  marketplace.

  Compare what survives with what the repo maintains. In claude.directives: `EXPORTS.json` → `externals` +
  `considered`, under the matching rules in its `CLAUDE.md` → *Session Start*, step 3. Downstream: the
  project's OWN commands, skills, agents and hooks (`.claude/`, and scripts doing the same job); each one a
  native covers is a finding naming the native, unless the project's `CLAUDE.md` records why it was declined.
- **Errors** — syntax errors, broken references, dead imports, invalid config, malformed data. Review the
  TREE, not a diff: one read-only review subagent per top-level directory (Agent tool, the level-1 model per
  `.main/TOKEN_OPTIMIZATION.md` section 4, in parallel), each told to read every file in its directory in
  full, report correctness findings with file:line, and edit nothing. Never `/code-review` here (it reviews a
  DIFF), nor `/simplify` or `code-simplifier` (they APPLY fixes; recommend them as follow-ups).
- **Redundancies and duplications** — a first-class finding class (`.main/CODE_RULES.md` → *1. Before writing*):
  duplicated code, repeated literals/constants, copy-pasted blocks, overlapping functions, dead/unused code,
  and above all **near-duplicate implementations of the same feature for different entities**. Compare by
  BEHAVIOR, not by text. Per cluster:
  - the consolidation, **one implementation, parameterized**: the surviving unit, the parameter or flag for
    each difference, every call site to repoint. Keeping separate code needs a stated difference in *behavior*.
  - the **net line delta**; minimizing total codebase size is a goal, and a merge that doesn't shrink it needs a reason.
- **CLAUDE.md quality** — score commands/workflows documented, architecture clarity, non-obvious patterns,
  conciseness, currency and actionability; report a letter grade (A 90-100 · B 70-89 · C 50-69 · D 30-49 ·
  F below 30). Below B is a finding naming the missing criterion.
- **Logic correctness** — off-by-one errors, wrong conditionals, unreachable branches, incorrect assumptions,
  mismatched types, breaking edge cases, in every code path.
- **Structural soundness** — judge the layout as a whole; ALWAYS weigh moving, splitting, merging or renaming
  files. Flag:
  - misfiled content: a file whose role doesn't match its folder;
  - partition problems: a file to split by responsibility, or a responsibility scattered across overlapping files;
  - ambiguous boundaries: names that hide a file's audience or authority; directories needing an index or naming convention.

  Propose each reorg as a concrete finding (from → to); prefer moves that churn few cross-references.

List every finding grouped by severity (critical, important, minor), each with the file:line location (or
path, for structural findings) and a one-line fix. Do NOT make changes until I approve the findings.
