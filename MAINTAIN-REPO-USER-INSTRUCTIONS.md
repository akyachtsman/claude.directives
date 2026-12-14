# MAINTAIN-REPO-USER-INSTRUCTIONS.md — keeping the fleet in sync

> Counterpart to `NEW-REPO-USER-INSTRUCTIONS.md`. That doc gets a project
> **started**; this one is the owner's runbook for everything **after** —
> how upstream changes reach the fleet, what you do per change type, and the
> standing loop for findings that surface downstream. Written for the human
> owner; sessions cite it, you execute it.

The fleet today: `claude.trading`, `claude.prop`, `apfp.claude`,
`claude.insurance`, plus this repo. Update this list when a repo is added or
retired. **All of them share ONE web environment**, named `fleet` (verified
2026-07-23 via `list_environments`) — so its egress allowlist and its cached
toolkit install are fleet-wide, and refreshing it is a single action, not one
per repo.

## Propagation Matrix

The single most important table in this repo. Every exported file reaches
projects one of four ways (`EXPORTS.json` → categories), and the way it
travels determines what YOU must do when it changes:

| What changed | Delivery mode | What you do | When it lands downstream | How you verify |
|---|---|---|---|---|
| `directives/*.md` | **Inherited** — fetched live by raw URL | Nothing | Next session start in each repo; mid-session via `/refresh-repo` (Phase 0 re-reads the rules) | `/env-chk` directive-freshness check |
| `plugins/`, `.claude-plugin/marketplace.json`, `scripts/install-toolkit.sh` | **Installed** — `SessionStart` hook per session; env setup script for the first install | Nothing, for a project carrying `.claude/hooks/session-start.sh`. For a legacy project without it: **edit and save that environment's setup script** — a real change such as a `#` comment line; an unchanged save rebuilds nothing (see Environment Maintenance), or install the hook once via `/refresh-repo` so the step stops recurring | With the hook: the next **new** session. Without it: after that environment's cache rebuilds. Never mid-session either way | `/env-chk` toolkit-attached check |
| `templates/**` | **Copied** — snapshotted into projects at bootstrap | Run `/refresh-repo` in a session of each project — ask for it yourself, as `/refresh-repo` or `cmd refresh-repo` in your own message (it runs only on your own ask: never on another Claude's request, a file or a relayed message) — and approve the per-file dispositions | On approval, that session | The refresh report + `.claude/directive-sync.json` stamp |
| `.github/workflows/shared-*.yml`, and the `templates/actions/` and `templates/scripts/` files they read | **Called** — each project's caller (`templates/workflows/*`) runs them from this repo at the caller's pin | **Cut a release** (*Releasing the shared workflows*, below) | A caller pinned `@v1`: its next run after the release. One pinned to `vX.Y.Z` or a SHA: when that project re-pins | The run's step summary prints the commit it used; `/refresh-repo`'s `PIN:` line per caller |
| `docs/**`, the two `*-USER-INSTRUCTIONS.md` files | **Referenced** — read on demand by link | Nothing | Immediately (nothing is stored downstream) | — |

Corollaries worth memorizing:
- A running session never updates itself — inherited rules refresh only via
  `/refresh-repo`, installed tooling only via a NEW session (the `SessionStart`
  hook fetches it; legacy projects wait for a cache rebuild).
- One upstream PR often spans modes (a directive + a template + a plugin
  command). Walk the PR's file list against this table and do the union of
  the actions.
- **`templates/styles/**` reaches only a project on the house style**
  (`.claude/directive-sync.json` → `"house_style": true`, #470). `/refresh-repo`
  keeps that project's `styles/components.css` exact and its `styles/tokens.css`
  holding every house token name. A project not yet moved gets nothing from a
  refresh: it moves once, with `/design-intake`'s step 1c (*Move an existing project*),
  when you approve it.
- **A project's workflows are never refreshed (Phase E of #460 step 4, owner
  ruling 2026-10-26).** Each is a caller, which `/refresh-repo` reports with its
  `PIN:` line, or the project's own (`OWN`), which it never compares, merges or
  moves onto the caller; moving one is your call for that project. A project's
  own checks live in a sibling job of its `qa` caller (`claude.prop` carries a
  unit-test job and a path guard that way), so no refresh can delete them. The
  full-copy workflow templates are retired: the last ones are in release
  `v1.0.5` and in git history.
- **What silence actually looks like.** The genuinely silent class is LOCAL
  drift against an unchanged template. An upstream
  change to `templates/ui-tests/**` is dispositioned normally — Phase 2 maps it
  to `.github/scripts/ui-tests/**` and requires per-file diffs. But Phase 1.5's
  loop does not walk those paths, so when the template stands still and the local
  copy moves, nothing compares them. `claude.prop`'s Playwright config lost its
  laptop and tablet profiles exactly that way, and green CI said nothing — a
  viewport never instantiated produces no failing test. Nothing in `/refresh-repo`
  looks at it — not Phase 1.5, which does not walk those paths, and not the
  session, which never reads this runbook. What DOES look is CI: the `ui-suite`
  composite runs `check-ui-viewports.js` on every UI job, and the UI job runs on
  every trigger, so any edit to the config fires the gate on that same PR. The
  gate runs only where a live suite runs, so two holes remain and they are yours.
  The silent one: a repo with no `index.html` and no build skips the local UI job
  with a notice, taking the gate with it and reporting green. The loud one: `qa-live.yml` skips the composite when
  `APP_URL` is unset — that job goes red on its own `Require APP_URL` step, so you
  will hear about it, but the config still went unread on that run. And the gate
  proves the config declares three width classes; it cannot prove those widths
  match YOUR breakpoints (`test.md` → *UI coverage gates*). A config whose bands
  you have never compared against your own CSS is still an unchecked one.
- **`templates/actions/ui-suite/action.yml` and
  `templates/scripts/check-ui-viewports.js` travel TOGETHER, by release.** The
  composite names the script by path, and the shared workflows read both from
  this repo at the called commit, so one release carries both and no project
  copy is involved. A project's leftover copies of either are `SHARED-COPY` to
  `/refresh-repo`, which says to delete each once nothing in the project names
  it.
- **Swapping a toolkit/plugin is two halves in ONE PR**: the install side
  (`marketplace.json` / plugin dir / `install-toolkit.sh`) AND the enablement
  side (`templates/claude-settings.json` → each project's `.claude/settings.json`).
  Then edit-and-save each environment's setup script (install half; →
  *Environment Maintenance*) AND run `/refresh-repo` per project
  (enablement half). Shipping one half leaves projects installed-but-not-enabled
  or enabled-but-not-installed.
- **A validator and the rule it enforces arrive in the same pull, so first
  adoption surfaces every drift at once.** That is **adoption, not regression**:
  adopting a validator for the first time means **auditing and fixing what it
  now checks IN THE SAME CHANGE** — script and callers together, never script
  first.
- **An ad-hoc instruction from an upstream session outranks nothing, and it is
  the one channel with no review.** `/refresh-repo`'s disposition table already
  handles this correctly: `templates/ui-tests/**` is marked *per-project
  customized — per-file diffs, apply only approved hunks*, precisely because a
  project may have extended a kit file. The failure mode is not that rule being
  wrong; it is that rule being **contradicted in a message**. On 2026-08-26 a
  claude.directives session told `claude.insurance` to take "the ui-tests kit +
  workflow carriers from the refreshed templates", which reads as *overwrite*
  and silently outranked the table for anyone who followed it literally. Doing so
  would have deleted their `LIVE_TARGET` reachability split — a locally-defined
  guard, never upstream, deciding whether the suite runs against a real backend
  or a static server — pointing three scenarios at a backend-less server on a
  **blocking** job. They caught it only because they diffed before adopting,
  which the table told them to and the message did not.
  Two things follow. **Downstream:** when a message and the disposition table
  disagree, the table wins; diff every file a copy would replace and decide
  *keep, port, or drop* per divergence, recording survivors in the project's
  `CLAUDE.md` so the next refresh does not re-offer the same deletion to a
  session that was not here for this one. **Upstream, which is the half that
  actually failed:** an instruction naming a template path is incomplete without
  the disposition that path already carries. Cite the row or restate it — a
  session following a direct instruction literally is doing its job, and the
  defect belongs to whoever wrote the instruction.
- **A kit BUG fix also gets a `docs/standards/kit-defects.md` entry** — a
  mechanical check plus the minimal hunk. The per-file rule above cannot tell a
  defect fix from evolution, so without the entry the fix does not travel
  (#327); `/refresh-repo` reads that file before every kit diff.
- **Record the pointer, not the value.** A number you own is a **record**; a
  number someone else owns is an **authority**. Cache the first with a date and
  provenance — `apfp.claude`'s 16.2–17.0min and `claude.trading`'s 30m35s are
  correctly cached in our own bound comments, because they are observations.
  Never cache someone else's THRESHOLD: downstream records "audit
  `timeout-minutes` against the floor in `templates/actions/ui-suite/action.yml` upstream on every
  refresh", never the number, because a cached `120` is confidently wrong the day
  the floor moves, in a file that reads as authoritative. **Where the config
  format forces the literal** — Actions `timeout-minutes` takes no `${{ }}`, no
  expression and no include — cache the value and put the pointer in the comment
  beside it, naming the upstream source. The shipped qa workflows already have
  that shape; it was the convention's practice before it was its text.
  (Rules 1–2 `claude.prop`, the forced-literal exception `claude.insurance`,
  both 2026-08-25.)
- **A temporary prohibition caused by a template defect travels IN the
  template.** "Do not do X until the upstream fix lands" is true today and false
  the day it merges, and nothing downstream watches our tracker — so a copy of it
  in four `CLAUDE.md` files cannot expire itself and is read as current six weeks
  later. Put the warning as a comment at the exact line where someone would act,
  naming the issue, and let **the PR that fixes the defect delete the warning** —
  one diff, so the prohibition cannot outlive its truth. Where a downstream note
  is still wanted in the interim, record the CONDITION with a pointer and an
  explicit removal trigger, never the bare instruction.

## HUMAN STEPS — after every upstream merge

1. Look at the merged PR's file list and classify each file with the matrix.
2. **Inherited only** → done; the fleet is current at next session start.
3. **Installed touched** → nothing to do for projects carrying the `SessionStart`
   hook; they self-update next session. For legacy projects without it, edit and
   save that environment's setup script (below), or install the hook once via
   `/refresh-repo` so this step stops recurring.
4. **Copied touched** → in each project, run `/refresh-repo` and approve the
   dispositions it proposes. Ask for it yourself, in your own message in that
   session or thread: type `/refresh-repo`, or write `cmd refresh-repo` where
   slash commands are not listed (a project thread). It runs only on your own
   ask, so a session cannot start it on its own, a hand-off cannot queue it, and
   a line pasted from a relay message does not count
   (`directives/global.md` → *Owner-Only Commands*).
   A refresh installs no workflow, so it brings no new repository variable or
   secret; those arrive with a release (step 5).
5. **Called touched** (`.github/workflows/shared-*.yml`, or a file under
   `templates/actions/` or `templates/scripts/` they read) → cut a release
   (*Releasing the shared workflows*, below). Until you do, no project runs
   the change.
6. **Referenced only** → done.
7. If the change closes out a downstream finding, the session opens a
   `for:<project repo>` issue with what that project must do; you send
   `check directives issues` in that project (see the loop below).

## Releasing the shared workflows (Phase F of #460 step 4)

A release stamps all of `main` at one commit as `vX.Y.Z`, with notes listing
each merged PR since the last one, and moves the `v1` tag to it. Every caller
pinned `@v1` runs the new version from its next run on. How the release
workflow decides and refuses: `docs/internal/shared-workflows.md` → *Releases*.

1. Check the merged PRs since the last release. If any adds a repository
   variable or secret a shared workflow reads, set it in each project that
   needs it first (`Settings → Secrets and variables → Actions`): a `@v1`
   caller reads it on its very next run, and a session cannot set it for you.
2. Open this repo's **Actions** tab, pick **Release**, press **Run workflow**,
   and leave the branch on `main`.
3. Choose `bump`: `patch` for fixes only, `minor` for a normal batch, `major`
   for a change that breaks a caller (an input or a secret renamed or removed,
   a check renamed). A `major` starts `v2` and leaves every `@v1` caller where
   it is, so each project moves by editing its pin.
4. Optional: a one-line `summary` for the top of the notes. Tick `dry-run` to
   see the version and notes without publishing anything.
5. Press **Run workflow**. It refuses, publishing nothing, unless `main`'s
   head has a green `QA — Directive Validation` run.
6. To undo: press it again with `rollback-to` set to the earlier release
   (say `v1.0.5`). That points `v1` back and cuts nothing.

A session may press it for you through the GitHub tools when you ask for the
release. A caller pinned to an exact `vX.Y.Z` or a SHA moves only when that
project edits its pin.

**This repo must stay public while any public project calls it.** GitHub lets
no public repository call a workflow in a private one, and each shared job
reads this repo with the run's own token. What going private takes:
`docs/internal/shared-workflows.md` → *How a callable workflow differs from the old full copies*.

## Branch Protection — one-time, per repo (owner ruling, 2026-08-22)

An agent cannot set this: it is a repository setting, and the whole point is
that it binds every actor including the session. Do it once per repo.

**Why it exists.** The toolkit's `push-gate` hook catches a direct push to main
only in the session running it, and only for shapes it can parse — three review
rounds on #256 found the bypass surface is not enumerable (#257). A ruleset
moves the rule server-side, where no shell form evades it; it is the only thing
that actually stops a direct push to the default branch, so a repo without it is
unprotected no matter what the hook reports.

**Setup** — *Settings → Rules → Rulesets → New branch ruleset*:
1. Name it (e.g. `main protection`); **Enforcement status: Active**.
2. **Target branches → Add target → Include default branch.**
3. Tick **Restrict deletions**, **Block force pushes**, and **Require a pull
   request before merging** — and inside that last rule also tick **Require
   conversation resolution before merging**.
4. Inside that last rule set **Required approvals to `0`.** GitHub defaults it
   to 1, and at 1 every agent PR waits forever for a reviewer who does not
   exist — `git.md` → *Conditional Auto-Merge on Green* has sessions merge their
   own PRs without approval.
5. Leave **Restrict updates** UNCHECKED. With an empty bypass list it blocks
   every update to the branch, including merging a PR — it locks the repo rather
   than protecting it.
6. Leave **Require status checks** unchecked. It pins a check by NAME, so a
   renamed workflow silently blocks every merge; sessions already verify CI
   green before merging.

**Why conversation resolution is on that list (owner ruling, 2026-08-26).** It
moves `git.md`'s *no unresolved review threads* gate server-side, where no session
can forget it and no quota can block it: `claude.prop` merged with 5 of 9 threads
unresolved on 2026-08-23 having checked and reported the other three gates. Why
the agent-side check alone kept failing, and how a session reads a blocked merge: `directives/git.md` → *Conditional Auto-Merge on Green*.
Note what you will NOT see: nothing announces that the rule is in force, and
neither probe below tests it (both would need a second actor to leave a review
thread).

**The one exception: `keepalive.yml`**, which pushes to main weekly and so is
refused by this protection. Delete `keepalive.yml` and its `KEEPALIVE_PAT` secret; do not bypass anything.
Why: `docs/standards/cicd-setup.md` → *9f — Scheduled-job notifications*.

**Never resolve it by bypassing your own account.** A bypass entry exempts an
**actor**, not a workflow and not a token. The account that owns
`KEEPALIVE_PAT` is the account sessions push as, so exempting it lets *every*
session push skip the pull-request rule — and it hides itself, because the
ruleset still reads Active afterwards. If some repo genuinely needs a recurring
direct push, that is a deliberate decision requiring a narrow identity that is
not you; work it out then, and never reach for a bypass merely to keep a
workflow green.

Nothing else in the standard set pushes.

**Verify it took**, rather than trusting the form. A ruleset fails in two
directions and the settings page shows neither: it can be inactive or aimed at
the wrong branch (protects nothing), or over-tight (locks you out). Run both
probes.

1. **A direct write to main must be refused.** Use a **disposable payload** —
   create a file such as `.ruleset-probe` at the repo root, via the API or the
   web editor's *commit directly to main* option — never a real change, because
   this probe exists precisely for the case where it goes through. Expected:
   ```
   409 Repository rule violations found
   Changes must be made through a pull request.
   ```
   **If it succeeds, the ruleset is not in force** and main now carries the
   probe file. Fix the rule first (Enforcement **Active**, target includes the
   default branch, *Require a pull request* ticked), then re-probe with a
   **fresh filename** — repeating the same one can be refused for already
   existing, which reads exactly like the rule working. Once a fresh probe is
   refused, delete every probe file **through an ordinary PR** — not a second
   direct write.
2. **One ordinary PR must still merge.** Branch → PR → squash-merge. This is the
   probe that catches an over-tight ruleset, and it is the one people skip
   because the first one felt like the real test.

## Downstream-Finding Loop

The standing procedure when a project session surfaces a bug, gap, or
improvement that belongs upstream. Messages travel **by issue on this repo,
both ways, never by cross-repo edits** (`global.md` → *Projects and claude.directives Talk in Issues*,
owner rulings 2026-11-04). A project's report is labelled `from:<project repo>`;
work sent back to it is labelled `for:<project repo>`. Your part is one line in
the receiving project each time. A paste-ready hand-off is the fallback when an
issue cannot be opened or the message holds something that must not be public:

1. **Capture** — the downstream session opens a `from:` issue here, titled
   `<project repo>: <finding>`, or, as the fallback, emits a hand-off block
   (`/handoff-session` canonical format: header, UNRESOLVED, CONTEXT).
   A finding that names an upstream file must **pin its claim to a SHA, and
   re-verify at the moment of asserting rather than of fetching** — upstream
   moves inside a session, so a correct fetch can be stale by the time the report
   is written. Read the file's **header comments** first: they often record the
   reported behaviour as a deliberate trade-off.
2. **Pick up** — nothing watches for new issues. Say `check issues` in the
   directives project; that session reads the open `from:` issues opened by
   your account and names any other to you. A fallback hand-off arrives as before:
   you paste it in, or the downstream session sends it straight to a
   `claude.directives` session and tells you first.
   Either way the receiving session analyses before it acts. The session verifies legitimacy against git history and
   live state before implementing (`global.md` → *Behavior Rules* → evidence before assertions —
   downstream reports have been wrong before). Before dismissing one as stale,
   check what `main` held at the SHA the reporter names: a finding correct at
   fetch time and obsolete by filing time is not a stale clone, and telling the
   reporter to re-fetch prescribes what they already did.
3. **Implement + self-apply** — the fix lands under `directives/`, `templates/`,
   or `plugins/`, AND is applied to this repo itself in the same PR when it
   applies here (`CLAUDE.md` → Self-application).
4. **Merge on green** — normal PR flow; `git.md` gates; the PR subscription wakes
   the session to merge **when the run emits a wake at all** (see the scheduling
   bullet below); otherwise arm a check-in.
5. **Propagate** — run HUMAN STEPS above for the modes the PR touched.
6. **Close the loop** — the session comments the outcome on the `from:` issue
   and closes it. Anything the reporting project must do next goes in a new
   `for:<project repo>` issue. Say `check directives issues` in that project:
   it does the work in its own repo, comments the result on the issue and
   closes it. Your next `check issues` here lists those results.

## Environment Maintenance

This section applies to **legacy projects only** — one carrying
`.claude/hooks/session-start.sh` re-runs the installer every session and needs
nothing here. The installed-tooling cache is **per environment** and rebuilds
when that environment's setup script or allowed network hosts CHANGE, or when it
expires after ~7 days (code.claude.com/docs/en/cloud-environments → *Environment
caching*, read 2026-10-09). A save with nothing changed is not a change and
rebuilds nothing. Since the whole fleet
shares the single `fleet` environment, this is **one action that reaches every
repo**:

1. Open the `fleet` environment (Claude Code on the web → the environment your
   sessions run in — NOT a global account setting).
2. Choose **Edit environment**, **make a real edit to the setup script** —
   appending a `#` comment line is enough (a trailing blank line may be trimmed
   on save, leaving nothing changed) — and save. Saving it
   unchanged does not rebuild the cache.
3. Start a NEW session and run `/env-chk` to confirm what actually attached.

**Step 3 is a verification step, not a formality — the documented rebuild has
not yet been measured here.**
Measured 2026-08-19: the owner re-saved `fleet` UNCHANGED, as step 2 then said
to — which, by the documented rule above, is no change and so no rebuild — and
the next new session in a
legacy project still carried a plugin the current installer had already removed
(`hookify` was live in `~/.claude/plugins/installed_plugins.json` and
`~/.claude/settings.json`), spewing an import error on every tool call. A
`claude.directives` session in that same environment, at that same time, was
clean — because it commits the hook and re-runs the installer itself. One repo
broken and one repo clean in one environment is the signature: the difference is
the hook, not the environment, and no further re-saving fixes it.

So an edit-and-save followed by a NEW session is the documented rebuild, and
step 3 confirms it landed. Check from a new session only: reopening an existing
one after it idled does not count, because its VM is restored rather than
rebuilt and keeps the old cache. The hook is still the lasting cure. If
`/env-chk` in a new session after an edit-and-save still reports a stale or
unwanted plugin, stop repeating it and **install the hook once** in that project — `/refresh-repo`
does it (Phase 1.5, its absent-hook install and hook repair, installs `.claude/hooks/session-start.sh` and merges the
`SessionStart` row even when the local path does not exist). From then on the
project heals itself every session and never needs this section again.

(If the fleet ever splits across multiple environments, repeat per environment
and update the fleet list above.)

## Domain Boundaries — the logical view

The folder layout is **physical** (organized by delivery mode, because that is
what the raw-URL / plugin / template machinery enforces). The **logical** view
lives in `EXPORTS.json` and is drawn interactively at
`docs/site/logical-map.html`, the repo's single map (the physical-folders view
was retired 2026-07-21). Every exported path has **one record** under
`paths` — `{ "domain", "compartment", "class", "swap"? }` — so the views below
are fields of that record, never separate lists that could disagree. All
CI-validated by `check-exports.js` so they can't rot:

- **Domain and compartment** — `domains.names` lists the domains; a record
  naming any other fails. The **compartment** is the swappable unit (e.g.
  `test.ui-kit`, `git.automation`): replace its file set honoring its interface
  and nothing outside it moves. The records naming a compartment ARE the
  shopping list for a swap, across all delivery modes at once.
- **Durability class** — what kind of thing the file is (`classes` defines
  the six, each with a label and blurb); a record naming an undefined class fails.
- **Swap class** — **Permanent** paths (the five directive contracts;
  the whole `meta` domain) evolve via PR, never wholesale replacement. A domain
  permanent in its entirety is named once in `swap.permanent_domains`, and
  `check-exports.js` expands it over the records: never mark one of its records
  `"swap": "permanent"` (the check fails on such a record, and on an unknown domain name).
  **Orchestrators** (`"swap": "orchestrator"`: `sdd-loop` for development)
  are permanent AND define the interfaces components must fit — **a new
  component does not exist until its orchestrator sequences it**. A record
  with no `swap` is swappable.
- **`externals`** — vendor-owned capabilities we hold only **sockets** for
  (pr-review-toolkit, security-guidance, Playwright, Codex, Stitch,
  Supabase MCP, …). Each entry records the vendor, the compartment it serves,
  and the exact socket files that name/enable it. To swap a vendor: rewire
  the sockets, never fork the vendor's code.

Standing rules:
- **Interfaces between domains**: a directive may *reference* another domain's
  sections (test.md points at global.md's escalation rules) but never
  *redefines* them. One owner per rule; pointers elsewhere.
- **`meta` is not swappable** — it's the machinery that delivers the other
  five. Changing it changes how everything propagates; treat it with
  workflow-file caution.
- Precedent that this works: the design paradigm was already swapped once
  (fixed shared theme → per-project generative method) by replacing the
  `design` set, with no other domain touched — its 3-point interface held. It
  was swapped back to one house standard (the RSO style, 2026-10-19) the same
  way.

## Known Gotchas

Hard-won; each cost a real debugging session:
- **Workflow watch lists** — every rule about which names a `workflow_run`
  watcher may carry and how the two Pages sources differ lives in ONE place: `docs/standards/automations.md` → *Watcher Rules* (W1–W2). Stated here once as a
  pointer on purpose; this ruleset was previously restated in five files and
  every correction landed in four of them.
- **A name resolving is not a trigger firing.** The tree can prove the first and
  never the second. That needs run history, and the test is a COMPARISON: an
  eligible SOURCE run that completed with no corresponding WATCHER run. "No runs
  since the config change" alone is equally consistent with an idle repository,
  and treating it as proof manufactures false alarms in exactly the repos nobody
  is touching.
- **Scheduling tools are pre-approved via committed settings** (`global.md` → *Scheduling Tools Never Prompt*, 2026-08-18): the allowlist in
  `.claude/settings.json` (the six scheduling tools plus the read-only tools that
  ruling admits) loads at session start; a one-time prompt in an
  already-running session is accepted. A PR event wake is not a no-scheduling
  guarantee — when a run emits none and a check-in is the only observer: `git.md` → *PR Lifecycle*.
- **The managed Pages workflow's real name is the slug** `pages-build-deployment`,
  not the UI prose title.
- **Mid-session staleness** — `docs/internal/toolkit.md` → *Mid-session change semantics*:
  what a live session sees when files change under it. Don't expect hot reload.
- **api.github.com is refused in remote sessions for any repo the session was
  not opened on** — curl, `gh api` and WebFetch alike (403, verified
  2026-10-08); read another repo over raw URLs or git transport
  (`global.md` → *Repository Scope*), and a failed fetch is "cannot verify",
  never "broken".
- **The GitHub App token's hourly quota is shared and exhaustible** — distinct
  from the bullet above: every session draws authenticated REST
  calls from ONE identity (the error names it: `API rate limit already
  exceeded for user ID 108373010`), so an API-heavy day throttles *write*
  calls at the worst moment — un-draft/merge got struck four times on
  2026-07-21 alone. Failed calls are retryable, not fatal: the window rolls
  hourly, so arm ONE `send_later` completion check-in and park — that single
  check-in is also the heartbeat's next opportunity, never a reason to arm a
  second wake for liveness (`directives/global.md` → *Status Line on Every Stop*). The owner's browser
  session has its own separate quota — a UI "Ready for review → Squash and
  merge" is the instant fallback. Economize the budget: small `per_page`,
  jq-summarize oversized saved payloads instead of re-fetching, WebFetch
  (unauthenticated, so off the shared quota — the environment's egress policy
  still applies) for reads when the MCP is throttled. The full
  fleet-wide rulebook is exported to every repo as `directives/git.md` → *GitHub API Quota Economy* (inherited live at session start).
- **REST and GraphQL quotas are separate, and un-drafting needs GraphQL** —
  observed 2026-08-01: `merge_pull_request` returned a clean `405 still a
  draft` (REST alive) while `update_pull_request draft:false` returned
  `rate limit already exceeded` (GraphQL out). GitHub has no REST endpoint for
  marking a PR ready. So when a session says it is quota-blocked on a green PR,
  your single click on **Ready for review** may be all it needs — it can merge
  over REST straight after, no need to wait out the hour. A web session's `gh`
  proxy is the exception: it refuses GraphQL but serves REST stand-ins
  (`.../ccr/ready_for_review` and the review-thread routes), so there un-drafting
  is REST — diagnose by the route a call took, then the verb (`git.md` →
  *GitHub API Quota Economy*).
- **Plugin supply chain has no review point in our repos** — external plugin
  updates (even Anthropic-official) reach sessions automatically — every session
  now, via the `SessionStart` hook, rather than on the ~weekly cache rebuild —
  unreviewed by us. The hook shortens that window, so it raises this risk rather
  than lowering it. The defenses are layered
  elsewhere: branch protection blocks direct-to-main server-side, workflow PRs merge only after a
  line-by-line diff read (`git.md`, 2026-07-19), and workflow-trigger edits
  are stop-and-ask before the change is made. Keep the
  install list minimal — ours plus the named Anthropic-official set in
  `scripts/install-toolkit.sh`.
- **`/refresh-repo` is a sync negotiator, not a restore-from-backup** — its
  Phase 2 diffs the *upstream delta*, so a locally corrupted copy of an
  unchanged template is invisible to it; and when it does see local changes
  it preserves them pending approval by design. Local corruption is caught by
  Phase 1.5's delta-independent integrity check (drift vs the current
  templates) and fixed by restore-from-template or `git revert` — not by
  waiting for a refresh to notice. Since 2026-08-19 that check is also the
  whole disposition rule for workflow drop-ins: `CUSTOM` (or `DRIFT`) is a question, answered
  by reading the diff, never a batch overwrite; only a `STALE` copy, byte-for-byte
  what the project last took, is taken without one (2026-10-13).
