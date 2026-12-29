---
description: "Audit the repo for directive drift, code correctness, duplication, and structural soundness. Reports findings; changes nothing without approval."
phase: review
---

In this command, the project's `CLAUDE.md` means `CLAUDE.md`, the project index and the files it names for every start (`.main/REPO_RULES.md` section 10). Read another `.main/` file only when a step names it.

Precondition note: this audits code against the shared rules and directives as
they stand on `main`. If you suspect the rulebook itself is stale, run /env-chk first —
self-audit does not verify upstream directive freshness.

Read the shared index, `.main/GUARDRAILS.md`, `.main/REPO_RULES.md`, the project's
`CLAUDE.md`, and its index with the files it names for every start. Read a directive or home file when a finding needs its text.

Then recursively visit EVERY file in the repository (skip only vendored/build
artifacts: node_modules, dist, .git, lockfiles, build output) and check for:
- Directive drift — code/config that violates a directive rule, and a project rule
  that contradicts a shared one with no line under the project index's "Exceptions".
- **Rule provenance — was this ever DECIDED?** Consistency checks cannot see
  this: a rule nobody ratified is usually perfectly self-consistent, which is
  exactly why it survives every other pass. On 2026-08-21 a six-agent run
  produced 60 findings and flagged none of an entire React/Next.js-on-Vercel
  "production tier" — a scaffold, a directive section, CI wiring and command
  prompts — that had arrived in a bulk import and was never put to the user.
  Scope it narrowly or it becomes noise: a section only qualifies when it NAMES
  a specific vendor, product or stack as the company-wide choice ("X is the
  default backend", "deploy to Y"). A section that merely mentions a tool while
  explaining something else does not — and neither does one whose claim
  explicitly DEFERS to another section: the provenance lives at the source,
  so flagging the deferring copy is a false positive (`design.md` → *Stack*
  names a stack and cites `global.md` → *Hosting & Deployment*). Rules carry no
  dates (`.main/RULE_WRITING.md` section 1); git holds the provenance. Across every
  file in `directives/` and `.main/` plus `CLAUDE.md`, find the commit that introduced each
  qualifying section
  (`git log --oneline --reverse -S '<distinctive phrase>' -- <file>` — run
  `git rev-parse --is-shallow-repository` FIRST and `git fetch --unshallow` if
  true, or this reports the oldest commit REACHABLE rather than the origin and
  names the wrong commit; on 2026-08-22 it returned the bulk-import SHA for a
  section that predated it by two months), and read whether that commit's
  message records the user's ruling, argues for the choice, or merely carries it.
  A text that used to carry an `(owner ruling, <date>)` stamp is ratified by it:
  `git log -S 'ruling, 20' -- <file>` finds the stamp a later cleanup removed.
  A rule with neither a ruling nor an advocating commit is UNRATIFIED, not settled —
  surface it for the user to confirm or drop. Do not treat length of service
  as ratification.
- **Time-sensitive facts.** Where the repo keeps a `TIME-SENSITIVE.md` (the
  directives repo does), run every row's check that is not marked ⏳ against what
  the row's Source says, and report the age of each ⏳ row instead — those need an
  event that may not happen during the audit. A check never creates anything. A
  row that no longer holds is a finding naming its Source; the fix also covers
  every other place in the repo that repeats the claim, which the fix finds by
  searching. A row that still holds is a PROPOSED date bump, applied only after
  approval like any other fix; a source's date is touched only where it carries
  its own verification stamp, never a ruling. Also
  report anything the directives rely on about an outside system that has no row.
- **Native parity.** Prefer a native Anthropic capability over one this repo
  maintains. Inventory from what is installed, never recall — three sources:
  1. the registered marketplaces' manifests: `claude plugin marketplace list`,
     and the `marketplace.json` in each clone under
     `~/.claude/plugins/marketplaces/`;
  2. the built-in `anthropic-plugin-directory` marketplace, which has no clone:
     its inventory is `~/.claude/plugins/plugin-directory-cache-v2.json`, whose
     `listings` each carry a `name`, a `source.repository` (`url` and `path`)
     and a `checks.review.by.type`;
  3. this session's own skill list and its harness tools — the remote-session,
     scheduling and notification tools. Core tools (Read, Edit, Bash, Agent,
     AskUserQuestion and the like) are the platform the toolkit runs on, not
     natives to weigh against it, so they are out of scope.

  Match names after normalising: compare a directory-cache `name` lowercased
  with spaces as hyphens (`Plugin Management` is `plugin-management`); strip a
  `-builtin` suffix from a manifest key before comparing it with an inventory
  name (the inventory calls it `dataviz`, the manifest `dataviz-builtin`); and
  record a skill under its **parent plugin's** name, since that is what a
  marketplace manifest advertises.

  Count only **Anthropic-owned** capabilities: the `anthropics/*` marketplaces
  and the built-in skills. In the directory cache an entry is Anthropic-owned
  only when its repository is under `github.com/anthropics/`, its review is by
  `anthropic`, and its path is not under `external_plugins/` or
  `partner-built/` — partner-built entries are not Anthropic's, even in an
  Anthropic repository. Skip the `claude-directives` marketplace, which
  advertises the toolkit itself. Without these filters the pass flags the
  toolkit it audits, and every third-party vendor plugin, as a missing native.

  Then compare what survives with what the repo maintains. In
  claude.directives, that is `EXPORTS.json` → `externals` + `considered`, under
  the matching rules in its `CLAUDE.md` → *Session Start*, step 5. In a
  downstream project, it is the project's OWN commands, skills, agents and hooks
  (`.claude/`, and any scripts doing the same job); each one a native covers is
  a finding naming the native, unless the project's `CLAUDE.md` records why it
  was declined.
- Errors — syntax errors, broken references, dead imports, invalid config,
  malformed data, things that won't run. For per-file correctness depth, review
  the TREE, not a diff: split it by top-level directory and launch one
  read-only review subagent per directory (Agent tool, the level-1 model per
  `.main/TOKEN_OPTIMIZATION.md` section 4, run in parallel), each told to read
  every file in its directory in full, report correctness findings with
  file:line, and edit nothing. Do not use `/code-review` for this: with or
  without a path it reviews a DIFF (a path target means that path's changes
  against the local `main`), so on a fresh `main` it reviews nothing while
  appearing to have run. Fold the agents' results in — never `/simplify` or
  `code-simplifier` here, which APPLY fixes
  and would rewrite the tree before you approve anything, contradicting this
  command's findings-only contract; recommend those as follow-ups instead
  (`EXPORTS.json` → `considered.code-simplifier`). Keep this sweep on what they
  cannot see: repo-wide directive drift, the CLAUDE.md grade, native parity,
  and structural soundness across the tree.
- Redundancies and duplications — **a first-class finding class, not a
  footnote** (`.main/CODE_RULES.md` → *1. Before writing*). Hunt for: duplicated code,
  repeated literals/constants, copy-pasted blocks, overlapping functions, dead/
  unused code, and above all **near-duplicate implementations of the same
  feature for different entities** (the same view/handler/renderer rewritten
  per portal, per role, per form type — the classic fleet failure). Compare by
  BEHAVIOR, not by text: two functions that do the same job with different
  identifiers are duplicates even with zero matching lines.
  For each cluster found, propose the concrete consolidation: **one
  implementation, parameterized** — name the surviving unit, the parameter or
  flag that absorbs each small difference (label, table, permission, extra
  column), and every call site to repoint. Only genuinely different *behavior*
  justifies keeping separate code, and that justification must be stated.
  Report the **net line delta** of each proposed merge; **minimizing total
  codebase size is an explicit goal of this audit**, and a consolidation that
  doesn't shrink the codebase needs a reason.
- CLAUDE.md quality — grade the project's own CLAUDE.md, don't just read it.
  Score commands/workflows documented, architecture clarity, non-obvious
  patterns, conciseness, currency and actionability, then report a letter grade
  (A 90-100 comprehensive and current · B 70-89 minor gaps · C 50-69 missing key
  sections · D 30-49 sparse or outdated · F below 30). Rubric borrowed from
  Anthropic's `claude-md-improver`; a grade below B is a finding with the missing
  criterion named.
- Logic correctness — verify the logic of every statement and code path is
  actually correct: off-by-one errors, wrong conditionals, unreachable branches,
  incorrect assumptions, mismatched types, edge cases that break.
- Structural soundness — step back from individual files and judge the layout as a
  whole: could a newcomer grasp where things live and why? ALWAYS weigh whether
  re-organizing — moving, splitting, merging, or renaming files — would make the
  structure more sound and error-proof. Flag specifically:
  - Misfiled content: a file whose role doesn't match its folder (e.g. a fill-in
    template living under `docs/` instead of `templates/`, this-repo-only material
    mixed in with exported material).
  - Partition problems: a single file grown large enough that it should be split by
    responsibility, OR a responsibility scattered across overlapping files that
    should be one.
  - Ambiguous boundaries: folders or names that don't make a file's audience or
    authority obvious (e.g. "directive"-titled docs sitting outside `directives/`),
    and directories with enough files that an index or naming convention would aid
    navigation.
  Aim for clear partitioning — favor it over BOTH monolith files and needless
  fragmentation. Propose each reorg as a concrete finding (from → to), and prefer
  moves that don't churn many cross-references unless the clarity gain is large.

List every finding grouped by severity (critical, important, minor), each with
the file:line location (or path, for structural findings) and a one-line fix
suggestion. Do NOT make changes until I approve the findings.
