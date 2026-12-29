# Repository layout

<!-- Internal: this repo only. Routed from `CLAUDE.md` → *Where to read*. -->

## Layout
| Path | Role |
|------|------|
| `.main/GLOBAL_INDEX.md` | The shared index: what every session of every project reads first, and the file for each kind of work |
| `.main/` | The shared rules, one subject per file, each naming at its top when to read it. `GUARDRAILS.md` and `REPO_RULES.md` are read at every start, the rest only when their work comes up |
| `.main/design/`, `.main/testing/`, `.main/setup/` | Parts of the design, test and setup rules that only some work needs, split off so other threads do not load them |
| `.claude/MODEL_NAMES.md`, `.claude/TOKEN_CHECKUP.md` | The model and price for each level; the size budgets of startup files and the weekly model check |
| `templates/project/` | The `.main/` scaffold `/new-repo` copies: `GLOBAL_INDEX.md`, `PROJECT.md`, `TESTING.md` |
| `directives/global.md` | Exported global directive (was global's DIRECTIVE.md): a code session's start, and its table of which file holds the rules for each kind of code work |
| `directives/design.md` | Exported design **standard** — one house style for every project (owner rulings, 2026-10-19, from the RSO project): words, icons, components and patterns, carried by the `templates/styles/` tokens + components; a palette changes only by owner ruling via `/design-intake` |
| `directives/git.md` | Exported git/GitHub directive — PR lifecycle, conditional auto-merge, repo-settings preflight |
| `directives/test.md` | Exported test/QA directive (was test's DIRECTIVE.md) |
| `directives/data.md` | Exported data/backend directive (backend provider, keys, RLS, MCP config) |
| `CLAUDE.md` | The entry — internal repo-ops, not imported; routes to `docs/internal/` |
| `README.md` | The repo's front page on GitHub — what the repo is, the five exported directives, and pointers to `CLAUDE.md` and the bootstrap guide |
| `EXPORTS.json` | Machine-readable export boundary — every downstream-consumed path by delivery mode (`categories`: inherited rules / installed tooling / copied scaffolding / referenced docs), plus **one record per exported path** under `paths` naming its domain (from `domains.names`), its compartment, its **durability class** (standard · orchestrator · behavioral · mechanical · artifact · reference, defined under `classes`) and, if any, its `swap` class (`permanent` / `orchestrator`; a domain permanent in its entirety — `meta` — is named once in `swap.permanent_domains` and expanded by the check, never marked per record); enforced by `check-exports.js` in `qa.yml` |
| `learnings.jsonl` | Compounding project memory — `/learn` appends typed, confidence-scored entries (one JSON object per line, latest-key-wins); searched by `/diagnose` and before a recommendation, never read whole |
| `NEW-REPO-USER-INSTRUCTIONS.md` | Bootstrap guide for spinning up a new project repo |
| `MAINTAIN-REPO-USER-INSTRUCTIONS.md` | Owner's post-bootstrap runbook — propagation matrix (what to do when each delivery mode changes), downstream-finding loop, environment re-save procedure, domain boundaries |
| `TIME-SENSITIVE.md` | The register of facts the directives rely on about something OUTSIDE this repo — models, Claude Code, GitHub, Codex, the test environment, outside services — with where it is stated, when it was last verified and how to re-check it. Kept apart from the owner's standing directives, which never expire. Walked by every `/audit-repo` run |
| `index.html` | The repo's GitHub Pages landing page (links to the repo map and the commands reference) — the site's only one: `docs/site/index.html` is a redirect stub back to it (merged 2026-10-08). The site is published **verbatim**: a tracked `.nojekyll` turns Jekyll off (2026-10-08), and `check-paths.js` refuses to run without it |
| `docs/site/commands.html` | The commands reference — every toolkit slash command by pipeline phase, linked from `index.html`. **Generated** by `.github/scripts/build-commands-page.js` from the command frontmatter; never hand-edit it (`qa.yml` runs it with `--check`) |
| `docs/site/logical-map.html` | The repo map — a lifecycle flow, stage by stage, with every connection read out of the files. **Generated** by `.github/scripts/build-logical-map.js` from `EXPORTS.json` and the files themselves; never hand-edit it. Its behaviour (pan/zoom, search, trace a file's chain with the evidence for each link) is hand-written in `docs/site/logical-map.js` |
| `.gitignore` | Keeps local-only files out of git: `node_modules/`, the project MCP file `.mcp.json` and its legacy path, both kept out of git per `data.md` → *MCP Configuration*, plugin-eval results, and Python bytecode from running the gates |
| `.claude-plugin/marketplace.json` | This repo doubles as a plugin marketplace (`claude-directives`) |
| `plugins/directives-toolkit/` | **The canonical toolkit** (Phase 2 complete — the old `.claude/skills` + `agents` are retired): the full command set, 3 auto-skills plus the model-invocable `/learn`, 4 agents, guard hooks incl. the push-gate. Generic code/security review is **not** maintained here — it comes from Anthropic-official sources (`pr-review-toolkit` + `security-guidance` plugins, built-in `/code-review` and `/security-review` skills); the toolkit keeps only workflow-specific agents. Edit plugin files directly; they are the source, not generated. **Web sessions do not attach plugins by themselves** — an environment's setup script performs the FIRST install (see `NEW-REPO-USER-INSTRUCTIONS.md` Step 0); after that the `SessionStart` hook re-runs the same installer each session and moves it to current |
| `.claude/settings.json` | Plugin enablement (`extraKnownMarketplaces` + `enabledPlugins`) plus the `SessionStart` hook registration; the guard hooks themselves ship inside the plugin |
| `.claude/hooks/session-start.sh` | SessionStart hook — runs `scripts/install-toolkit.sh` on every **web** session so a merged toolkit change reaches sessions without a per-environment Setup-script re-save. Best-effort: always exits 0. Byte-identical to `templates/claude-hooks/session-start.sh` |
| `templates/claude-hooks/` | The downstream copy of the `SessionStart` hook (`session-start.sh`) that `/new-repo` installs into projects; byte-identical to `.claude/hooks/session-start.sh` (`check-pairs.py`) |
| `.claude/directive-sync.json` | Upstream-sync baseline (`.upstream.sha` + snapshots) that `/env-chk` and `/refresh-repo` read to detect directive drift |
| `templates/workflows/` | The callers projects copy into `.github/workflows/`: one thin workflow per callable `shared-*.yml`, pinned `@v1`. The full copies are retired (Phase E of #460 step 4, owner ruling 2026-10-26); a refresh never installs or compares a workflow |
| `templates/actions/` | Composite actions (`secret-scan`, `web-guards`, `ui-suite`) the shared workflows read from this repo at the called commit; projects no longer copy them |
| `templates/ui-tests/` | Playwright test kit projects copy into `.github/scripts/ui-tests/` |
| `templates/scripts/` | Scripts — guards, notifiers, the browser ladder, and the commonjs `package.json` — that the shared workflows read from this repo at the called commit; a project copies into `.github/scripts/` only those a directive names (today `browser-ladder.js` and the `package.json` beside it, and `check-contrast.js`), derived by `derive-scripts.sh` (`/new-repo`, `/refresh-repo`). `qa.yml` runs the guards straight from this path, so none has a `.github/scripts/` twin here |
| `templates/claude-settings.json` | Project `.claude/settings.json` template (marketplace + plugin enablement) that `/new-repo` installs into new projects |
| `templates/styles/` | The house design contract (`tokens.css` + `components.css`, and `components.js`, the shared page script every page loads) projects copy per `design.md` |
| `templates/` (top-level md files) | Fill-in artifacts: `templates/CLAUDE-template.md`, `templates/pr-checklist.md`, `templates/project-test-plan-template.md`, `templates/implementation-summary-template.md` |
| `docs/` | Split by audience: `docs/standards/` (exported standards), `docs/guides/` (exported guidance/setup), `docs/site/` (Pages assets), `docs/internal/` (this repo only), plus legacy-URL redirect stubs at the old docs-root html paths and `docs/site/index.html`; see `docs/README.md` for the index |
| `.github/workflows/` | This repo's self-test CI (`qa.yml`), the one-click release the owner presses (`release.yml`: a repo-wide `vX.Y.Z` with notes, and the moving `v1`; `docs/internal/shared-workflows.md` → *Releases*), plus the **callable** workflows projects will call instead of copying (`shared-qa.yml`, `shared-qa-live.yml`, `shared-pages-deploy.yml`, `shared-cron-notify.yml`). Those are exported (`EXPORTS.json` → `called-workflows`); how they differ from their templates and what the spike found: `docs/internal/shared-workflows.md` |
| `.github/shared-qa-fixture/` | The fixtures `qa.yml`'s self-test jobs run the callable workflows against: a site and Playwright suite for `shared-qa.yml`, a task script for `shared-cron-notify.yml` |
| `.github/house-fixture/` | The page `check-house-script.js` drives: one of each behaviour of `templates/styles/components.js`, loading the shipped house files unchanged |
| `.github/scripts/` | Validation scripts run by `qa.yml` |
| `.github/rules-test/` | The shared rules test: invented tasks (`cases.json`) and the program that has Claude answer and grade them (`run.py`), started by hand through `.github/workflows/rules-test.yml` because it spends API credit; `docs/internal/rules-test.md` |
| `scripts/` | Hosted helper scripts fetched by environments (`install-toolkit.sh` — the one-line env setup-script install, see `NEW-REPO-USER-INSTRUCTIONS.md` Step 0) |


## How it's imported downstream
A project's `CLAUDE.md` names the shared index (`.main/GLOBAL_INDEX.md`) and lists the five `directives/` raw URLs it routes to; the list is `directives/global.md` → *Imported Directives* (plus `global.md`'s own). Layout: `.main/RULE_WRITING.md` section 4.
When you change an exported directive, edit the file under `directives/` — never
relocate the export into `CLAUDE.md` or this file.
