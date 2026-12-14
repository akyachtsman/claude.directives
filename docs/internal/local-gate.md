# Local gate and self-test CI

<!-- Internal: this repo only. Routed from `CLAUDE.md` → *Where to read*. -->

## Local gate — CI scripts (this repo)
Before committing or pushing, run `qa.yml`'s `validate` job locally. The runner
reads the steps out of the workflow, so there is no list here to keep in sync
(batch C, S1):
```
python3 .github/scripts/run-local-gate.py          # every step of the validate job, in order; exit 0 all pass, 1 any fail, 2 CANNOT RUN
python3 .github/scripts/run-local-gate.py --list   # the steps it would run
```
What it emulates and what it refuses rather than approximate (a remote action,
an `if:`, an expression in a script) is in its header; its own guard is
`run-local-gate-cases.py`, which the job runs. A `*-cases` suite that can be
re-proved against a mutant names its `*_BIN` variable in its header.

Not in that job, so run them by hand when they apply:
```
bash -n .claude/hooks/session-start.sh && CLAUDE_CODE_REMOTE=true ./.claude/hooks/session-start.sh   # when the hook changed
npm_config_legacy_peer_deps=true npx html-validate@10.17.0 docs/site/logical-map.html .github/house-fixture/index.html   # when the map or the house fixture changed (CI runs it every time, same pin and env)
node .github/scripts/check-repo-map-ui.js                    # when the map changed; needs `npm i playwright@1.62.1 && npx playwright install chromium` (the version qa.yml pins)
node .github/scripts/check-house-script.js                   # when templates/styles/components.js or its fixture changed; same Playwright setup
node .github/scripts/check-fit-cases.js                      # when components.css or the kit's lib/fit.js changed; also needs `npx playwright install-deps webkit && npx playwright install webkit` (FIT_BROWSERS=chromium skips WebKit, and says so)
(cd plugins/directives-toolkit && claude plugin eval --no-publish .)   # when an auto-skill's description changed
#   sandboxes that ship a pinned Chromium: CHROMIUM_PATH=/path/to/chrome node .github/scripts/check-repo-map-ui.js
#   after editing EXPORTS.json, the map, or any file a drawn connection quotes, regenerate first: node .github/scripts/build-logical-map.js
```
⚠️ **check-links rules** (history in the `check-links-cases.js` header):
- DO NOT teach it to read across a line break (#365 and #367 both tried, both reverted); keep every cross-reference (a backticked file name, an arrow, a starred section name) on ONE line.
- Do NOT suppress the self form after a code span naming a `.md` file (#367 rounds 12-16, withdrawn by owner ruling 2026-09-18).
- Keep the `\x60` in `(?<![\x60\w])`; do NOT reintroduce the flanking rule; line endings are normalised ONCE by `readSource()`.

⚠️ **RUN THE GATE AFTER `git add`, NOT BEFORE — a NEW file is invisible to it
until staged.** `check-exports` and `check-claims --derive`
both enumerate via `git ls-files`, which does not list untracked paths. So a gate
run on a working tree containing a brand-new file **checks everything except the
thing you just added**, and reports OK. The #325 measurement: `docs/internal/gate-history.md`.
Stage first, then gate.

Confirm `git status` shows no unintended changes. If any check fails, fix it
before pushing rather than pushing and fixing on the PR. The Playwright UI
check needs a browser; it always runs in `qa.yml` (`Repo Map UI` job), so a
local skip is fine for non-map changes.

**This repo's agent-sandbox ceiling: NONE** (measured 2026-08-26, re-derived with
`templates/scripts/browser-ladder.js` on 2026-09-05 and 2026-10-08), the record
`test.md` → *Sandboxed local runs* asks every project to keep. Causes: chromium
installs and launches here, and `docs/site/logical-map.html` loads no external
resource, so `check-repo-map-ui.js` passes locally and a local failure is evidence
about the map, not the environment. **What would make it wrong:** chromium ceasing
to launch here, the suite's browser matrix or runner changing, or the map gaining
any external resource. The measurements, and what each of those conditions means:
`docs/internal/repo-map-ui.md` → *Sandbox ceiling*.


## Self-test monitoring (this repo's CI)
A directive repo must pass its own CI before it can be trusted downstream.
- `qa.yml` — `QA — Directive Validation`: the checks in its `validate` job,
  which the *Local gate* above runs from the file, plus a warn-only external-link job. Each
  guard's design history is in its own
  header comment; what has no single script home is in
  `docs/internal/gate-history.md`.
  It also runs a **Playwright UI test** (`Repo Map UI`) — this repo dogfooding
  its own exported UI-testing standard (`test.md` / `templates/ui-tests`) on its
  interactive Pages artifact, `docs/site/logical-map.html`. What each case covers and why it exists is in
  `docs/internal/repo-map-ui.md`; read that before changing the map, the router,
  or the suite.
  The same job installs WebKit too and runs `check-fit-cases.js`: the UI kit's
  fit check (`templates/ui-tests/tests/lib/fit.js`) against the shipped
  `tokens.css` + `components.css` at phone size in Chromium and WebKit, so the
  house pop-overs and dialog are proven to fit and scroll on an iPhone's engine
  (`design.md` → *iPhone and iPad*). It then runs `House script checks`
  (`check-house-script.js`), which drives the shared page script
  `templates/styles/components.js` on `.github/house-fixture/index.html`.
A red run reaches a session through its PR subscription, and GitHub emails the
run's actor; Codex's verdict is read from the PR (`git.md` → *PR Lifecycle*).
Self-test triage: `docs/internal/repo-monitors.md`. Exported automation standard and escalation rules:
`docs/standards/automations.md`; exported **project** CI triage: `docs/standards/ci-triage.md`.
