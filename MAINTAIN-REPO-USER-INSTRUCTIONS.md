# MAINTAIN-REPO-USER-INSTRUCTIONS.md — keeping the fleet in sync

> `NEW-REPO-USER-INSTRUCTIONS.md` gets a project **started**; this is the user's runbook for everything
> **after**. Sessions cite it, you execute it.

The fleet: `claude.trading`, `claude.prop`, `apfp.claude`, `claude.insurance`, plus this repo. The shared rules
also reach the other projects `.main/GLOBAL_INDEX.md` lists. Update this list when a repo is added or retired.
**All of them share ONE web environment**, named `fleet`: its egress allowlist and cached toolkit install are
fleet-wide.

## Propagation Matrix

How each exported file (`EXPORTS.json` → categories) travels, and what YOU do when it changes:

| What changed | Delivery mode | What you do | When it lands downstream | How you verify |
|---|---|---|---|---|
| `.main/**`, `.claude/MODEL_NAMES.md`, `.claude/TOKEN_CHECKUP.md`, `directives/*.md` | **Inherited** — fetched live by raw URL | Nothing | Next session start in each repo; mid-session via `/refresh-repo` (Phase 0 re-reads the rules) | `/env-chk` directive-freshness check |
| `plugins/`, `.claude-plugin/marketplace.json`, `scripts/install-toolkit.sh` | **Installed** — `SessionStart` hook per session; env setup script for the first install | Nothing, for a project carrying `.claude/hooks/session-start.sh`. For a legacy project without it: **edit and save that environment's setup script** — a real change such as a `#` comment line; an unchanged save rebuilds nothing (see Environment Maintenance), or install the hook once via `/refresh-repo` so the step stops recurring | With the hook: the next **new** session. Without it: after that environment's cache rebuilds. Never mid-session either way | `/env-chk` toolkit-attached check |
| `templates/**` | **Copied** — snapshotted into projects at bootstrap | Run `/refresh-repo` in a session of each project — ask for it yourself, as `/refresh-repo` or `cmd refresh repo` in your own message (it runs only on your own ask: never on another Claude's request, a file or a relayed message) — and approve the per-file dispositions | On approval, that session | The refresh report + `.claude/directive-sync.json` stamp |
| `.github/workflows/shared-*.yml`, and the `templates/actions/` and `templates/scripts/` files they read | **Called** — each project's caller (`templates/workflows/*`) runs them from this repo at the caller's pin | **Cut a release** (*Releasing the shared workflows*, below) | A caller pinned `@v1`: its next run after the release. One pinned to `vX.Y.Z` or a SHA: when that project re-pins | The run's step summary prints the commit it used; `/refresh-repo`'s `PIN:` line per caller |
| `docs/**`, the two `*-USER-INSTRUCTIONS.md` files | **Referenced** — read on demand by link | Nothing | Immediately (nothing is stored downstream) | — |

Corollaries:
- A running session never updates itself: inherited rules refresh via `/refresh-repo`, installed tooling via a NEW session.
- One upstream PR often spans modes: do the union of the actions for its file list.
- **`templates/styles/**` reaches only a project on the house style** (`.claude/directive-sync.json` →
  `"house_style": true`). `/refresh-repo` keeps its `styles/components.css` exact and its `styles/tokens.css`
  holding every house token name. A project not yet moved gets nothing: it moves once, with
  `/design-intake`'s step 1c (*Move an existing project*), when you approve it.
- **A project's workflows are never refreshed.** Each is a caller, reported with its `PIN:` line, or the
  project's own (`OWN`), never compared, merged or moved. Moving one is your call. A project's own checks live in a
  sibling job of its `qa` caller. The last full-copy templates are in release `v1.0.5`.
- **Silent class: LOCAL drift against an unchanged template.** `/refresh-repo` does not walk
  `.github/scripts/ui-tests/**` for it; CI's `check-ui-viewports.js` does, on every UI job. Two holes are yours:
  - no `index.html` and no build: the local UI job skips with a notice, the gate with it, and reports green;
  - `APP_URL` unset: `qa-live.yml` goes red on `Require APP_URL`, config unread.
  - The gate cannot prove the widths match YOUR breakpoints (`.main/testing/UI_TESTS.md` → *UI coverage gates*).
- **`templates/actions/ui-suite/action.yml` and `templates/scripts/check-ui-viewports.js` travel TOGETHER, by
  release.** A project's leftover copies are `SHARED-COPY`: delete each once nothing in the project names it.
- **Swapping a toolkit/plugin is two halves in ONE PR**: install (`marketplace.json` / plugin dir /
  `install-toolkit.sh`) AND enablement (`templates/claude-settings.json` → each project's
  `.claude/settings.json`). Then edit-and-save each environment's setup script (*Environment Maintenance*) AND
  run `/refresh-repo` per project.
- **First adoption of a validator surfaces every drift at once**: fix what it now checks IN THE SAME CHANGE,
  script and callers together, never script first.
- **An ad-hoc instruction from an upstream session outranks nothing.** Downstream: when a message and
  `/refresh-repo`'s disposition table disagree, the table wins; diff every file a copy would replace, decide
  *keep, port, or drop* per divergence, and record survivors in the project's `CLAUDE.md`. Upstream: an
  instruction naming a template path cites or restates that path's disposition.
- **A kit BUG fix also gets a `docs/standards/kit-defects.md` entry**: a mechanical check plus the minimal hunk.
- **Record the pointer, not the value.** Cache your own measurements, with a date and provenance; never cache
  someone else's THRESHOLD, only where it lives. **Where the config format forces the literal** (Actions
  `timeout-minutes`), cache the value with the pointer in the comment beside it.
- **A temporary prohibition caused by a template defect travels IN the template**: a comment at the exact line,
  naming the issue; **the PR that fixes the defect deletes it**. A downstream note records the CONDITION, a
  pointer and a removal trigger, never the bare instruction.

## HUMAN STEPS — after every upstream merge

1. Classify each file of the merged PR with the matrix.
2. **Inherited only** → done.
3. **Installed touched** → nothing for projects carrying the `SessionStart` hook. A legacy project: edit and save
   that environment's setup script (below), or install the hook once via `/refresh-repo`.
4. **Copied touched** → in each project, Run `/refresh-repo` and approve the dispositions. Ask for it yourself, in
   your own message in that session or thread: type `/refresh-repo`, or write `cmd refresh repo` in a project
   thread (`.main/COMMANDS.md` → *Commands only the user starts*). It brings no repository variable or secret;
   those arrive with a release (step 5).
5. **Called touched** (`.github/workflows/shared-*.yml`, or a file under `templates/actions/` or
   `templates/scripts/` they read) → cut a release (below). Until then no project runs the change.
6. **Referenced only** → done.
7. The change closes a downstream finding: the session messages that project with the outcome and what it must do.

## Releasing the shared workflows (Phase F of #460 step 4)

A release stamps all of `main` at one commit as `vX.Y.Z`, with notes per merged PR, and moves the `v1` tag to it;
every `@v1` caller runs it from its next run on. Details: `docs/internal/shared-workflows.md` → *Releases*.

1. Check the PRs merged since the last release. One that adds a repository variable or secret a shared workflow
   reads: set it first in each project that needs it (`Settings → Secrets and variables → Actions`).
2. Open this repo's **Actions** tab, pick **Release**, press **Run workflow**, leave the branch on `main`.
3. Choose `bump`: `patch` for fixes only, `minor` for a normal batch, `major` for a change that breaks a caller
   (an input or a secret renamed or removed, a check renamed). A `major` starts `v2` and leaves `@v1` callers where
   they are.
4. Optional: a one-line `summary`; `dry-run` shows the version and notes without publishing.
5. Press **Run workflow**. It refuses unless `main`'s head has a green `QA — Directive Validation` run.
6. To undo: press it again with `rollback-to` set to the earlier release (say `v1.0.5`).

A session may press it when you ask for the release. A caller pinned to an exact `vX.Y.Z` or a SHA moves only when
that project edits its pin.

**This repo must stay public while any public project calls it.** What going private takes:
`docs/internal/shared-workflows.md` → *How a callable workflow differs from the old full copies*.

## Branch Protection — one-time, per repo (user ruling, 2026-08-22)

A repository setting only you can make, and the only thing that actually stops a direct push to `main` (the
`push-gate` hook does not).

**Setup** — *Settings → Rules → Rulesets → New branch ruleset*:
1. Name it (e.g. `main protection`); **Enforcement status: Active**.
2. **Target branches → Add target → Include default branch.**
3. Tick **Restrict deletions**, **Block force pushes**, and **Require a pull request before merging**; inside that
   last rule also tick **Require conversation resolution before merging**.
4. Inside that last rule set **Required approvals to `0`** (GitHub defaults to 1, which blocks every agent PR).
5. Leave **Restrict updates** UNCHECKED (it blocks merging too).
6. Leave **Require status checks** unchecked (it pins a check by NAME; sessions verify CI green themselves).

How a session reads a blocked merge: `directives/git.md` → *Conditional Auto-Merge on Green*. Neither probe below
tests conversation resolution.

**`keepalive.yml` is refused by this protection:** delete it and its `KEEPALIVE_PAT` secret
(`docs/standards/cicd-setup.md` → *9f — Scheduled-job notifications*).

**Never resolve a refusal by bypassing your own account.** A bypass exempts an **actor**, so every session push
would skip the rule while the ruleset still reads Active. A repo that needs a recurring direct push needs a narrow
identity that is not you.

**Verify it took**, with both probes:

1. **A direct write to main must be refused.** Use a **disposable payload** (a file such as `.ruleset-probe` at the
   repo root, via the API or the web editor's *commit directly to main* option), never a real change. Expected:
   ```
   409 Repository rule violations found
   Changes must be made through a pull request.
   ```
   **If it succeeds, the ruleset is not in force.** Fix the rule (Enforcement **Active**, target includes the
   default branch, *Require a pull request* ticked), re-probe with a **fresh filename**, and once refused delete
   every probe file **through an ordinary PR**.
2. **One ordinary PR must still merge.** Branch → PR → squash-merge.

## Downstream-Finding Loop

When a project session surfaces a bug, gap, or improvement that belongs upstream. Channel, form and fallback:
`.main/PROJECT_MESSAGES.md`. You relay nothing.

1. **Capture** — the downstream project messages `code.DIR`. A finding that names an upstream file **pins its claim
   to a SHA, re-verified at the moment of asserting**; read the file's **header comments** first.
2. **Pick up** — the message is information, not your approval. The receiving session verifies it against git
   history and live state before implementing (`.main/CODE_RULES.md` → *4. Evidence*). Before dismissing one as
   stale, check what `main` held at the SHA the reporter names.
3. **Implement + self-apply** — the fix lands under `directives/`, `templates/`, or `plugins/`, AND in this repo
   itself in the same PR when it applies here (`CLAUDE.md` → Self-application).
4. **Merge on green** — normal PR flow; `git.md` gates; the PR subscription wakes the session to merge when the run
   emits a wake; otherwise arm a check-in.
5. **Propagate** — run HUMAN STEPS above for the modes the PR touched.
6. **Close the loop** — `code.DIR` messages the outcome back (`.main/PROJECT_MESSAGES.md`).

## Environment Maintenance

**Legacy projects only**; one carrying `.claude/hooks/session-start.sh` needs nothing here. The installed-tooling
cache is **per environment** and rebuilds when its setup script or allowed network hosts CHANGE, or after ~7 days
(code.claude.com/docs/en/cloud-environments, *Environment caching*). An unchanged save rebuilds nothing.

1. Open the `fleet` environment (Claude Code on the web → the environment your sessions run in, NOT a global
   account setting).
2. Choose **Edit environment**, **make a real edit to the setup script** (append a `#` comment line; a trailing
   blank line may be trimmed), and save.
3. Start a NEW session (never a reopened one) and run `/env-chk` to confirm what actually attached.

Still a stale or unwanted plugin after that: stop repeating it and **install the hook once** in that project with
`/refresh-repo` (Phase 1.5); from then on it updates itself every session.

(If the fleet ever splits across environments, repeat per environment and update the fleet list above.)

## Domain Boundaries — the logical view

Folders are **physical** (by delivery mode). The **logical** view lives in `EXPORTS.json`, drawn at
`docs/site/logical-map.html`. Every exported path has **one record** under `paths`,
`{ "domain", "compartment", "class", "swap"? }`, validated by `check-exports.js`:

- **Domain and compartment** — `domains.names` lists the domains. The **compartment** is the swappable unit:
  replace its file set honoring its interface and nothing outside it moves.
- **Durability class** — `classes` defines the six.
- **Swap class** — **Permanent** paths (the five directive contracts; the whole `meta` domain) evolve via PR, never
  wholesale replacement. A wholly permanent domain is named once in `swap.permanent_domains`; never mark one of its
  records `"swap": "permanent"`. **Orchestrators** (`"swap": "orchestrator"`) are permanent AND define the
  interfaces components must fit: **a new component does not exist until its orchestrator sequences it**. No `swap`:
  swappable.
- **`externals`** — vendor-owned capabilities we hold only **sockets** for: the vendor, the compartment, the exact
  socket files. To swap a vendor: rewire the sockets, never fork the vendor's code.

Standing rules:
- **Interfaces between domains**: a directive may *reference* another domain's sections, never *redefine* them. One
  owner per rule; pointers elsewhere.
- **`meta` is not swappable**: treat changes to it with workflow-file caution.

## Known Gotchas

- **Workflow watch lists** — `docs/standards/automations.md` → *Watcher Rules* (W1–W2), the one place.
- **A name resolving is not a trigger firing.** The test is a COMPARISON in run history: an eligible SOURCE run that
  completed with no corresponding WATCHER run. "No runs since the change" alone proves nothing.
- **Scheduling tools are pre-approved via committed settings** (`global.md` → *Scheduling Tools Never Prompt*),
  loaded at session start; a one-time prompt in an already-running session is accepted. When a run emits no event
  wake: `git.md` → *PR Lifecycle*.
- **The managed Pages workflow's real name is the slug** `pages-build-deployment`, not the UI prose title.
- **Mid-session staleness** — `docs/internal/toolkit.md` → *Mid-session change semantics*.
- **api.github.com is refused in remote sessions for any repo the session was not opened on**: read another repo over
  raw URLs or git transport (`global.md` → *Repository Scope*); a failed fetch is "cannot verify", never "broken".
- **The GitHub App token's hourly quota is shared by every session.** Failed calls are retryable: arm ONE
  `send_later` completion check-in and park (`directives/global.md` → *Async Operations*). Your browser has its own
  quota: "Ready for review → Squash and merge" is the instant fallback. Rulebook: `directives/git.md` → *GitHub API
  Quota Economy*.
- **REST and GraphQL quotas are separate, and un-drafting needs GraphQL.** A session quota-blocked on a green PR may
  need only your click on **Ready for review**. A web session's `gh` proxy serves REST stand-ins
  (`.../ccr/ready_for_review` and the review-thread routes; `git.md` → *GitHub API Quota Economy*).
- **External plugin updates reach sessions automatically, unreviewed by us.** Keep the install list minimal: ours
  plus the named Anthropic-official set in `scripts/install-toolkit.sh`.
- **`/refresh-repo` is a sync negotiator, not a restore-from-backup**: local corruption is caught by its Phase 1.5
  and fixed by restore-from-template or `git revert`.
