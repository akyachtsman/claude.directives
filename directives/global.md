# Claude Global Directives

## Purpose
- The company-wide standard for code projects; every project repo imports it by raw URL.
- Shared rules come first and are not repeated here: `.main/GLOBAL_INDEX.md`,
  `.main/GUARDRAILS.md`, `.main/REPO_RULES.md` and the home files the index names. A section
  here naming a `.main/` file is a pointer; the rule lives there only.
- A `docs/…` or `.main/…` path resolves against claude.directives:
  `https://raw.githubusercontent.com/akyachtsman/claude.directives/main/<path>`,
  or the same `<path>` in a git copy when that URL fails (→ *Session Start*).

## Identity
- User: akyachtsman
- Email: akyachtsman@gmail.com
- GitHub: https://github.com/akyachtsman

## Session Start
1. Read the shared index (`.main/GLOBAL_INDEX.md`), the project index it names, then the
   files they route the work to: this file always, each other directive only when the
   work needs it (`.main/REPO_RULES.md` section 10). No project index yet: read `CLAUDE.md` whole.
   - A URL fails (a private claude.directives answers 404): run
     `claude plugin marketplace update claude-directives`, then read
     `~/.claude/plugins/marketplaces/claude-directives/<path>`.
   - Say which copy you read. Never start work on directives you could not read.
2. Read `.main/TOKEN_OPTIMIZATION.md` before starting a thread or calling a helper.
3. Verify the `directives-toolkit` plugin attached (→ *Skill Bootstrap*). Run
   `/env-chk`'s scope verification before promising anything cross-repo.
4. Before writing code, confirm the branch is not `main` (`git branch --show-current`).
   Run `/env-chk`; report its status.
5. Review the repo's open PRs before new work.
6. Do not subscribe to PR activity at start: opening a PR subscribes the session.
   `subscribe_pr_activity` is for a PR this session did not open; calling it on
   your own is harmless (`git.md` → *PR Lifecycle*).

## Skill Bootstrap
- The toolkit (commands, auto-skills, agents, guard hooks) is the **`directives-toolkit` plugin**.
- **Verify at start:** `directives-toolkit:*` commands resolve and the QA agents
  exist. Missing: fix the setup script; never hand-fetch files.
- Commands invoke as `/env-chk`, `/refresh-repo`; agents as `directives-toolkit:*`.
- Monitors: docs/standards/automations.md. CI and Codex triage: docs/standards/ci-triage.md.
- Installing, enabling and updating it: `.main/setup/TOOLKIT_AND_LAYOUT.md`.

## Imported Directives
Read when the work needs them (→ *Code work*); consumers of this file, not overrides:
https://raw.githubusercontent.com/akyachtsman/claude.directives/main/directives/git.md
https://raw.githubusercontent.com/akyachtsman/claude.directives/main/directives/design.md
https://raw.githubusercontent.com/akyachtsman/claude.directives/main/directives/test.md
https://raw.githubusercontent.com/akyachtsman/claude.directives/main/directives/data.md

## Code work
Read a file only when its work comes up.

| Work | Read |
| --- | --- |
| Code and bug fixes: stack, safety, evidence, stops, pushes | `.main/CODE_RULES.md` |
| Reusing code, dead code | `.main/CODE_REUSE.md` |
| Two things at the same moment | `.main/SAME_MOMENT_CONFLICTS.md` |
| Two or more pieces of work side by side | `.main/PARALLEL_WORK.md` |
| Git, branches, pull requests and merges | `directives/git.md` |
| Codex gives no plain verdict: a reaction only, or it cannot review | `.main/testing/CODEX_EXCEPTIONS.md` |
| Review findings: rounds and when they end | `.main/REVIEW_ROUNDS.md` |
| GitHub repository settings; a throttled GitHub call | `.main/setup/GITHUB_SETTINGS_AND_LIMITS.md` |
| Any screen | `directives/design.md` |
| Cards, lists, tables, archive, empty states, search | `.main/design/CARDS_AND_LISTS.md` |
| Delete, confirmations, pop-ups, pages, forms, upload | `.main/design/DIALOGS_PAGES_FORMS.md` |
| A project's look, a colour, charts, diagrams | `.main/design/LOOK_AND_COLOURS.md` |
| What must be proven before a merge | `directives/test.md` |
| A new screen, control, pop-up, page or navigation; a UI test or its gates | `.main/testing/UI_TESTS.md` |
| A test or browser that cannot run in the sandbox | `.main/testing/SANDBOX_RUNS.md` |
| Databases, keys and where data lives | `directives/data.md` |
| A security audit, a secret column, a first migration | `.main/SUPABASE_AUDIT.md` |
| Hosting, builds, deploys, repository visibility | `.main/HOSTING.md` |
| Installing the toolkit; a project's file layout | `.main/setup/TOOLKIT_AND_LAYOUT.md` |
| Which tools never prompt (`.claude/settings.json`) | `.main/TOOL_PERMISSIONS.md` |

## Parallel Tasking via Subagents
Helpers run inside the session, never as extra threads (`.main/TOKEN_OPTIMIZATION.md` section 1).
- **Scan for independent work** at every task list (one item or more) and without one.
  Without the Agent tool the scan still runs and orders the work.
- Report the result whenever a turn ends: what you started, or what blocks the rest.
  A report, not a test (`docs/standards/session-mechanics.md` → *The scan is a report, not a test*).
- Never skip the scan by judging there is not "enough"; whether an item is worth
  a subagent: `.main/PARALLEL_WORK.md` section 2.
- **Scope:** only sub-parts of, or investigation for, authorized work. A sub-part found
  mid-run is covered only if it decomposes work already asked for; anything else goes to the user first.
- Read `.main/PARALLEL_WORK.md` before running two or more pieces of work at once.

## Async Operations
Not blocking and reporting unasked: `.main/GLOBAL_INDEX.md` → *Replies* (long operations).
- **How to wait, in order:**
  1. **Event wakes** (CI `check_suite.completed`, reviews, merges): the primary signal;
     end the turn, act on the event. A cancelled run emits no wake and deliveries get
     lost (`git.md` → *PR Lifecycle*; `docs/standards/session-mechanics.md` → *Wake coverage*),
     so arm the check-in alongside the event wake, never instead of it, and drop it when THAT outcome is terminal.
  2. **`send_later`** (or `ScheduleWakeup`; verify per `/env-chk`): a check-in
     sized to the operation, re-armed until terminal.
     - Ask "could this run end with no wake?" over every outcome still possible;
       for in-flight CI, yes (`docs/standards/session-mechanics.md` → *The in-flight test*).
     - Where nothing wakes you, the check-in is the only observer; not the polling `git.md` bans.
     - A check-in is a snapshot: verify any SHA, PR state or item in it before acting.
     - The six scheduling tools are pre-approved (`.main/TOOL_PERMISSIONS.md`).
       Deployment tools (`mcp__Supabase__deploy_edge_function`, any push to a live
       backend) stay prompt-gated: never offer to allow them; batch deploys instead.
  3. **`Monitor`** only to block on a specific state, with an exit condition and a timeout.
- **Heartbeat:** an external wait over five minutes gets a one-line status each time the
  session surfaces. It rides wakes that already happen; it never schedules one
  (`git.md` → *GitHub API Quota Economy*).
- **A recorded SHA is stale once written and still resolves.** Resolve the head from the
  API at use time (event payloads, check-ins, PR bodies, hand-offs;
  `docs/standards/session-mechanics.md` → *Stale recorded SHAs*).
- Never background a bare `sleep` (reaped on suspend, leaves a phantom task;
  the `wait-gate` hook blocks it).
- Collect every background agent before the turn ends; fan out only in a window you will close.
- Every watcher has a hard timeout and exits on every terminal state; confirm
  none are orphaned before idling.
- **"Merged" is not "live."** Done once the deployed asset, fetched cache-busted, serves
  the new content. Re-run a failed deploy to a terminal state. No deploy run within about
  2 minutes of merge is stuck: recover it before live QA; trigger `qa-live.yml` by hand
  only after a deploy containing the merge succeeded. See the `update-pages` skill (step 5).

## Scheduling Tools Never Prompt
Read `.main/TOOL_PERMISSIONS.md` before changing `.claude/settings.json`. Never schedule a wake for
liveness alone.

## Repository Scope
Who writes where: the top of `.main/GUARDRAILS.md`. Code sessions add:
- **ACT scope (hard):** write only to the repo(s) this session was opened on;
  no attach path around it (→ *One Session, One Repo*).
- **READ scope:** any public repo, over
  `https://raw.githubusercontent.com/<owner>/<repo>/<ref>/<path>` or git
  transport (`git ls-remote`, a blob-less shallow clone into scratch). Not
  `api.github.com` or codeload: refused outside the session's repos. `/do-repo`
  packages this. Never claim a public repo "can't be seen"; fetch it.
- `scope-chk` fires before any cross-repo offer; `/env-chk` verifies at start.

## One Session, One Repo
The top of `.main/GUARDRAILS.md`; messages: `.main/PROJECT_MESSAGES.md`. Code sessions add:
- Never attach another repo mid-session; reading never becomes an attach.
- A finding about an upstream file names the SHA it was verified at, re-resolved
  when written; read the file's header comments first.
- Messaging another session: `docs/standards/automations.md` →
  *Automation 6 — Cross-Session Messaging*.

## Projects and claude.directives Talk by Message
Read `.main/PROJECT_MESSAGES.md` before sending or answering one. Neither side opens anything in the
other's repository.

## Network Access Playbook (cloud sessions)
Routes and a blocked host: `.main/TOOL_USE.md`. A site, browser or fetch that misbehaves:
`.main/CLOUD_FACTS.md`.

## Backend
- `data.md` governs all backend rules; read it before backend code.
- Never hardcode a secret key or server-side connection details; use the GitHub
  Secrets/variables `data.md` names.
- Exception: the publishable/anon key and project URL ship client-side
  (`data.md` → *Keys*); RLS enforces. A secret key never does.
- Project IDs and table/column names live in each repo's CLAUDE.md.

## GitHub Workflow
- Work in Claude Code sessions scoped to a repo.
- Web sessions: `gh api` (REST) works, other `gh` subcommands don't; use `gh api`
  or GitHub MCP (`git.md` → *Repo-settings preflight*).
- Every change: a `claude/<name>` branch and a PR to `main`.
- A fresh branch per change from updated `main` after each squash-merge.
  Update with `git fetch --prune origin` (clears stale refs the stop hook misreads).
- Opening a PR subscribes the session; leave it alone, the harness drops it at
  merge (`git.md` → *PR Lifecycle*).
- Fix CI before marking ready.
- Deploy to **GitHub Pages** only (→ *Hosting & Deployment*).

## Security
`.main/CODE_RULES.md` section 3. The `npm audit` gate: `docs/standards/cicd-setup.md` → *Step 2*. The scan (canonical pattern — keep identical to the `secret-scan` composite action the qa workflows share). **`-l` is load-bearing**: it prints filenames, never the matched line, so a caught token is not leaked: `git grep --untracked -lE "pat[A-Za-z0-9]{14}\.[A-Za-z0-9]{40,}|pat[A-Za-z0-9]{17}\.[a-f0-9]{64}|pat[lr]_[A-Za-z0-9]{10,}|sk-[A-Za-z0-9]{20,}|sk-ant-[A-Za-z0-9_-]{20,}|xoxb[-]|sb_secret_[A-Za-z0-9_-]{20,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]*(c2VydmljZV9yb2xl|NlcnZpY2Vfcm9sZ|zZXJ2aWNlX3JvbG)|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{22,}|-----BEGIN ([A-Z0-9]+ )*PRIVATE KEY( BLOCK)?-----" -- '*.js' '*.ts' '*.tsx' '*.mjs' '*.html' '*.css' '*.json' '*.md' '*.sh' '*.py' '*.toml' '*.sql' '*.jsonl' '*.pem' '*.key' '*.p8' '*id_rsa' '*id_dsa' '*id_ecdsa' '*id_ed25519' '*.env' '.env.*' '*/.env.*' '*.yml' '*.yaml' ':!*node_modules/*'`

## PR Lifecycle
Lives in `directives/git.md` → *PR Lifecycle*.
Conditional Auto-Merge on Green: `directives/git.md` → *Conditional Auto-Merge on Green*.

## Hosting & Deployment
GitHub Pages, no build, no framework. Read `.main/HOSTING.md` before departing from any of the three,
changing a deploy workflow or the Pages source, or flipping a repository's visibility; and when a
deploy or live QA misbehaves.

## Sections that moved
Their names stay valid in older references. The rule lives only in the file named.

| Home | Sections | A code session adds |
| --- | --- | --- |
| `.main/GLOBAL_INDEX.md` → *Replies* | Plain Language First; Say It in Verbs; Pasteable Messages Go in Chat, Quoted; Progress Visibility; Status Line on Every Stop; User Actions Come as Numbered Steps; Handoffs Carry Only What Dies With the Session; "Proceed" — the Standing Directive | PR titles and bodies lead in plain language; commits, comments and test names are the precise record. The line above the status word names what runs (`Waiting for CI (PR #845), 12m elapsed`). "Proceed" through merge = the merge gates of `git.md`; the verified result = the deploy and `qa-live` where deploy-backed, and a migration applied or an edge function redeployed (`data.md`). The handoff rule applies to `/handoff-session`; a durable lesson goes to `learnings.jsonl` (`/learn`) |
| `.main/CODE_RULES.md` | Behavior Rules; Reuse Before Rewrite; Standing Authorization; Automations; Pre-Push Verification (Local Gate); Escalation Rules (with `.main/GUARDRAILS.md`) | `/diagnose` finds a cause; `/sdd-loop` builds a feature that is not small. `/commit-chk` backs up the local gate. The ruleset on the default branch is required in every repo installing the toolkit (`MAINTAIN-REPO-USER-INSTRUCTIONS.md`) |
| `.main/COMMANDS.md` | User-Only Commands | A command whose frontmatter sets `owner-request-only: true` (`/refresh-repo`, `/kickoff`) is one; typed forms: `cmd refresh repo`, `cmd kickoff` |
| `.main/REPO_RULES.md` | A Knowing Deviation Is an Escalation | |
| `.main/TOKEN_OPTIMIZATION.md` | Subagent Model Selection; Token Cost and Session Models | Models, prices and the Agent tool's model mechanics: `.claude/MODEL_NAMES.md`. The project's own level-2 list: `.main/PROJECT.md`. QA agents: `test.md` |
| `.main/TOOL_USE.md` | A Blocked Command Is Not a Blocked Capability | Edit and delete in one commit: `docs/standards/session-mechanics.md` |
| `.main/REVIEW_ROUNDS.md` | Review Rounds Have to Terminate | |
| `.main/PARALLEL_WORK.md` | Pipelined Execution; Burst Intake — Multiple Asks at Once | |
| `.main/setup/TOOLKIT_AND_LAYOUT.md` | Repo Structure Standard | |
