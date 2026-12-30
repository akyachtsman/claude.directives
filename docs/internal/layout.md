# Repository layout

<!-- Internal: this repo only. Routed from `CLAUDE.md` → *Where to read*. -->

## Layout
| Path | Role |
|------|------|
| `.main/GLOBAL_INDEX.md` | The shared index: what every session of every project reads first, and the file for each kind of work |
| `.main/` | The shared rules, one subject per file, each naming at its top when to read it. `GUARDRAILS.md` and `REPO_RULES.md` are read at every start, the rest only when their work comes up |
| `.main/design/`, `.main/testing/`, `.main/setup/` | Parts of the design, test and setup rules that only some work needs, split off so other threads do not load them |
| `.claude/MODEL_NAMES.md`, `.claude/TOKEN_CHECKUP.md` | The model and price for each level; the size budgets of startup files and the weekly model check |
| `templates/project/` | The `.main/` scaffold `cmd new repo` copies: `GLOBAL_INDEX.md`, `PROJECT.md`, `TESTING.md` |
| `directives/global.md` | Exported global directive: a code session's start, and its table of which file holds the rules for each kind of code work |
| `directives/design.md` | Exported design **standard**: one house style for every project, carried by the `templates/styles/` tokens + components |
| `directives/git.md` | Exported git/GitHub directive — PR lifecycle, conditional auto-merge, repo-settings preflight |
| `directives/test.md` | Exported test/QA directive |
| `directives/data.md` | Exported data/backend directive (backend provider, keys, RLS, MCP config) |
| `CLAUDE.md` | The entry — internal repo-ops, not imported; routes to `docs/internal/` |
| `README.md` | The repo's front page on GitHub |
| `EXPORTS.json` | Machine-readable export boundary: every downstream-consumed path by delivery mode (`categories`), plus **one record per exported path** under `paths` (domain, compartment, durability class, optional `swap`); enforced by `check-exports.js` in `qa.yml` |
| `learnings.jsonl` | Project memory: `cmd learn` appends typed, confidence-scored entries (latest-key-wins); searched, never read whole |
| `NEW-REPO-USER-INSTRUCTIONS.md` | Bootstrap guide for spinning up a new project repo |
| `MAINTAIN-REPO-USER-INSTRUCTIONS.md` | Owner's post-bootstrap runbook: propagation matrix, releases, branch protection, downstream-finding loop, environment maintenance, domain boundaries |
| `TIME-SENSITIVE.md` | The register of facts the directives rely on about something OUTSIDE this repo: where each is stated, when last verified, how to re-check it. Walked by every `cmd audit repo` run |
| `index.html` | The repo's only GitHub Pages landing page. The site is published **verbatim**: a tracked `.nojekyll` turns Jekyll off, and `check-paths.js` refuses to run without it |
| `docs/site/commands.html` | The commands reference. **Generated** by `.github/scripts/build-commands-page.js` from `.main/COMMANDS.md`; never hand-edit it |
| `docs/site/logical-map.html` | The repo map. **Generated** by `.github/scripts/build-logical-map.js` from `EXPORTS.json` and the files themselves; never hand-edit it. Its behaviour is hand-written in `docs/site/logical-map.js` |
| `.gitignore` | Keeps local-only files out of git: `node_modules/`, the project MCP file `.mcp.json` and its legacy path (`data.md` → *MCP Configuration*), plugin-eval results, Python bytecode |
| `.claude-plugin/marketplace.json` | This repo doubles as a plugin marketplace (`claude-directives`) |
| `plugins/directives-toolkit/` | **The canonical toolkit**: the full command set, 3 auto-skills plus the model-invocable `cmd learn`, 4 agents, guard hooks incl. the push-gate. Edit plugin files directly. Generic code and security review comes from Anthropic-official sources, not here. An environment's setup script performs the FIRST install (`NEW-REPO-USER-INSTRUCTIONS.md` Step 0); the `SessionStart` hook then keeps it current |
| `.claude/settings.json` | Plugin enablement (`extraKnownMarketplaces` + `enabledPlugins`) plus the `SessionStart` hook registration; the guard hooks themselves ship inside the plugin |
| `.claude/hooks/session-start.sh` | SessionStart hook: runs `scripts/install-toolkit.sh` on every **web** session. Best-effort: always exits 0. Byte-identical to `templates/claude-hooks/session-start.sh` |
| `templates/claude-hooks/` | The downstream copy of the `SessionStart` hook (`session-start.sh`) that `cmd new repo` installs into projects; byte-identical to `.claude/hooks/session-start.sh` (`check-pairs.py`) |
| `.claude/directive-sync.json` | Upstream-sync baseline (`.upstream.sha` + snapshots) that `cmd env chk` and `cmd refresh repo` read to detect directive drift |
| `templates/workflows/` | The callers projects copy into `.github/workflows/`: one thin workflow per callable `shared-*.yml`, pinned `@v1`. A refresh never installs or compares a workflow |
| `templates/actions/` | Composite actions (`secret-scan`, `web-guards`, `ui-suite`) the shared workflows read from this repo at the called commit |
| `templates/ui-tests/` | Playwright test kit projects copy into `.github/scripts/ui-tests/` |
| `templates/scripts/` | Scripts (guards, notifiers, the browser ladder, the commonjs `package.json`) the shared workflows read from this repo at the called commit; a project copies into `.github/scripts/` only those a directive names, derived by `derive-scripts.sh`. `qa.yml` runs the guards straight from this path |
| `templates/claude-settings.json` | Project `.claude/settings.json` template (marketplace + plugin enablement) that `cmd new repo` installs into new projects |
| `templates/styles/` | The house design contract (`tokens.css` + `components.css`, and `components.js`, the shared page script every page loads) projects copy per `design.md` |
| `templates/` (top-level md files) | Fill-in artifacts: `templates/CLAUDE-template.md`, `templates/pr-checklist.md`, `templates/project-test-plan-template.md`, `templates/implementation-summary-template.md` |
| `docs/` | Split by audience: `docs/standards/` and `docs/guides/` (exported), `docs/site/` (Pages assets), `docs/internal/` (this repo only), plus legacy-URL redirect stubs; index: `docs/README.md` |
| `.github/workflows/` | This repo's self-test CI (`qa.yml`), the one-click release (`release.yml`; `docs/internal/shared-workflows.md` → *Releases*), plus the **callable** workflows projects call (`shared-qa.yml`, `shared-qa-live.yml`, `shared-pages-deploy.yml`, `shared-cron-notify.yml`; exported, `EXPORTS.json` → `called-workflows`) |
| `.github/shared-qa-fixture/` | The fixtures `qa.yml`'s self-test jobs run the callable workflows against: a site and Playwright suite for `shared-qa.yml`, a task script for `shared-cron-notify.yml` |
| `.github/house-fixture/` | The page `check-house-script.js` drives: one of each behaviour of `templates/styles/components.js`, loading the shipped house files unchanged |
| `.github/scripts/` | Validation scripts run by `qa.yml` |
| `.github/rules-test/` | The shared rules test: `cases.json` and `run.py`, started by hand through `.github/workflows/rules-test.yml` because it spends API credit; `docs/internal/rules-test.md` |
| `scripts/` | Hosted helper scripts fetched by environments (`install-toolkit.sh` — the one-line env setup-script install, see `NEW-REPO-USER-INSTRUCTIONS.md` Step 0) |


## How it's imported downstream
A project's `CLAUDE.md` names the shared index (`.main/GLOBAL_INDEX.md`) and lists the five `directives/` raw URLs it routes to; the list is `directives/global.md` → *Imported Directives* (plus `global.md`'s own). Layout: `.main/RULE_WRITING.md` section 4.
When you change an exported directive, edit the file under `directives/` — never
relocate the export into `CLAUDE.md` or this file.
