# CI/CD Setup Checklist

> ## ⚠️ One-Time Human Step (per GitHub account)
>
> CI failure emails need the user to turn them on; an agent cannot:
>
> `github.com → avatar → Settings → Notifications → GitHub Actions → enable "Send notifications for failed workflows"`

The **single canonical install procedure**. Follow in order; finish each step before the next.

## Overview

| Workflow | Trigger | What it runs |
|---|---|---|
| `qa.yml` | PR to main, push to main, manual dispatch | Static checks + Playwright against local server |
| `qa-live.yml` | After GitHub Pages deployment completes, or manual dispatch | Playwright against the live deployed URL |

- Both are standard (`.main/setup/TOOLKIT_AND_LAYOUT.md` → *2. The repository*). `pages-deploy.yml`: only on Actions-source Pages (Step 9d-bis). `cron-notify.yml`: only with a scheduled task (Step 9f). `keepalive.yml`: never (Step 9f).
- AI review steps (`pr-review-toolkit` code review, `/security-review`, `pr-readiness-reviewer`) run from Claude Code. In CI only when `ANTHROPIC_API_KEY` is a repository secret.
- Every workflow is a **caller**: it runs a shared workflow of `claude.directives`, which brings the composites and scripts at the pinned release. Copy a caller from `templates/workflows/` and fill in its inputs; never edit the template in place.

## Callers and pins

The pin is the part after `@` in `uses: akyachtsman/claude.directives/.github/workflows/shared-qa.yml@v1`:

- **`@v1`** (the templates' default) follows the latest `v1` release.
- **`@vX.Y.Z`** stays on that release.
- **A commit SHA** stays on that commit. Use it when nobody but the project's owner may change what its CI runs: whoever can move `v1` can run code that receives the caller's secrets.

The user cuts a release in `claude.directives` (Actions → Release → Run workflow). A breaking change starts `v2`. `cmd refresh repo` prints a `PIN:` line under each caller.

**What the project keeps:**
- The callers in `.github/workflows/`: triggers, permissions, concurrency, inputs.
- Its own checks, in a sibling job the `qa` caller's `qa` lists in `needs:`.
- The Playwright kit (`.github/scripts/ui-tests/`, Step 3).
- `.github/scripts/package.json`, `browser-ladder.js` and `check-contrast.js`, for local runs. CI runs the shared contrast copy unless the caller's `contrast-script` names the project's.
- A scheduled task's `notify-task.js` (Step 9f).

**Read from `claude.directives` at the pin, never copied:** the `secret-scan`, `web-guards` and `ui-suite` composites, `check-ui-viewports.js`, `notify-email.js`.

- Settings go in the caller's `with:`; `env` does not pass into a called workflow. Inputs and defaults: the shared workflow's `inputs:`.
- Secrets go by name (`TEST_AUTH_CREDENTIAL: ${{ secrets.TEST_AUTH_CREDENTIAL }}`), never `secrets: inherit`.
- A called job's check is named `<caller job> / <job>` (`qa / Static Checks`): use that form in branch rules.
- If `claude.directives` ever turns private: every caller must be private too and pass a read-only token as the `DIRECTIVES_READ_TOKEN` secret.

## Prerequisites

- Target repo on GitHub with its source files on `main`
- `claude.directives` reachable
- The app URL
- A login credential ready to store as a repository secret, if the login needs one (Step 5); never in a committed file
- A Claude Code session with GitHub access to the target repo

---

## Step 1 — Copy the workflow callers

```bash
mkdir -p .github/workflows .github/scripts

curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/workflows/qa.yml \
  -o .github/workflows/qa.yml

curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/workflows/qa-live.yml \
  -o .github/workflows/qa-live.yml

# CommonJS manifest for every .js here. An existing one is left alone; it must not say "type": "module".
if [ ! -f .github/scripts/package.json ]; then
  curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/scripts/package.json \
    -o .github/scripts/package.json
fi
```

- The manifest makes EVERY `.js` in `.github/scripts/` CommonJS. Rename your own ES-module files to `.mjs`, then run `node --check` on each script once.
- Copy each script a directive names (`cmd new repo` step 5 derives the set) from `templates/scripts/`.
- Own contrast pairs (`design.md` → *Accessibility*): add them to `.github/scripts/check-contrast.js` and name it in the `qa` caller's `contrast-script`.
- Actions cache: by default a `workflow_run`, `pull_request_target` or `issue_comment` job reads the default branch's caches and cannot save. A job declaring a write-capable `cache-mode` can: review it as writing. No warming step.
- A live run on demand: `qa-live.yml`'s manual dispatch (its `app_url` input overrides `APP_URL`). `qa-response.yml` is retired.
- No command line: write the files through the GitHub MCP tools.

---

## Step 2 — Fill in the callers' inputs

- `tests-dir` (both callers): the Playwright directory, default `.github/scripts/ui-tests`.
- CI-build opt-in: the `qa` caller's `build-cmd` and `site-dir` equal `pages-deploy.yml`'s (Step 9d-bis); `BUILD_PATHS` lists the build inputs.
- Everything else keeps its default; each caller's header lists what it takes.

The Static Checks also run the **web guards**, on by default:
- no native `confirm()`, `alert()` or `prompt()` (`.main/design/DIALOGS_PAGES_FORMS.md` → *9. Confirmations*);
- no HTML-escaped value in a text sink such as `textContent` or a dialog;
- `npm audit` of every npm dependency tree, failing at `high`.

Fix a finding in the code. Otherwise:

| Input | For |
|---|---|
| `guard-skip` | A file that must stay as it is (a vendored library), one per line; prefix `native-dialog:` or `escape-sink:` for one guard only |
| `audit-skip` | A tree that ships nothing |
| `audit-level` | The audit threshold |
| `text-sinks` | The project's own dialog function |
| `native-dialog-guard`, `escape-sink-guard`, `audit-deps`: `false` | A known finding being fixed, never a standing setting |

---

## Step 3 — Copy Playwright test templates

```bash
mkdir -p .github/scripts/ui-tests/tests/lib

curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/ui-tests/playwright.config.js \
  -o .github/scripts/ui-tests/playwright.config.js

curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/ui-tests/package.json \
  -o .github/scripts/ui-tests/package.json

curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/ui-tests/tests/app.spec.js \
  -o .github/scripts/ui-tests/tests/app.spec.js

curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/ui-tests/tests/lib/fixtures.js \
  -o .github/scripts/ui-tests/tests/lib/fixtures.js

curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/ui-tests/tests/lib/auth.js \
  -o .github/scripts/ui-tests/tests/lib/auth.js
```

- The viewport gate is not installed: the shared workflows stage `check-ui-viewports.js`. It fails when `projects` lacks a laptop, a tablet or a phone (`.main/testing/UI_TESTS.md` → *UI coverage gates*, fifth gate).
- `browser-ladder.js` says whether this machine can LAUNCH a browser. No workflow calls it:

```bash
curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/scripts/browser-ladder.js \
  -o .github/scripts/browser-ladder.js
```

  Point `--tests-dir` at the directory holding the kit's `node_modules`.

Generate and **commit** the lockfile; setup-node fails without it:

```bash
cd .github/scripts/ui-tests && npm install && cd -
git add .github/scripts/ui-tests/package-lock.json
```

Before the first CI run, fill in the project's *Project-Specific Test Scenarios* table and add one `app.spec.js` scenario per row, from S5 (`agents/ui-tester.md` → *Project-Specific Scenarios*).

---

## Step 4 — Set APP_URL repository variable

`Settings → Secrets and variables → Actions → Variables → New repository variable`

| Name | Value |
|---|---|
| `APP_URL` | Live app URL (e.g. `https://<username>.github.io/<repo>/`) |

`qa-live.yml` reads only this or its `app_url` dispatch input, never the kit's `playwright.config.js` default.

---

## Step 5 — Add TEST_AUTH_CREDENTIAL secret

No login: skip; the authenticated scenarios self-skip.

`Settings → Secrets and variables → Actions → Secrets → New repository secret`

| Name | Value |
|---|---|
| `TEST_AUTH_CREDENTIAL` | The test account's PIN, password or token; here only, never in a committed file |
| `TEST_AUTH_EMAIL` | The matching identifier. REQUIRED for email+password and for a login with an email step before the password; omit for PIN or password only. Failure screenshots record it: use a throwaway address |

**Exception — a login that already holds a working credential** in a visible, editable `input[type=password]`: set **NEITHER** secret. The suite submits the form as it stands (`credentialSource: prefilled`). A prefilled text or PIN field does not count.

Add any other backend secrets the app needs (read-only tokens for test accounts).

---

## Step 6 — Enable GitHub Pages

Pick the source first (`.main/HOSTING.md`) and set only that one:

- **Branch-source** (nothing in the repo must stay private, no CI build):
  `Settings → Pages → Source → Deploy from a branch → Branch: main → / (root)`. Save. GitHub creates
  `pages-build-deployment`, which triggers `qa-live.yml`. Re-run a failed one by hand.
- **Actions-source** (a file that must not be public, or the CI-build opt-in):
  `Settings → Pages → Source → GitHub Actions`. ⚠️ **Never select "Deploy from a branch" here, not
  even briefly:** it publishes the whole repository, unfiltered. `Pages Deploy` triggers `qa-live.yml`.

---

## Step 7 — Verify the deploy workflow appears

In the repo's `Actions` tab: `pages-build-deployment` on branch-source, `Pages Deploy` on Actions-source (once Step 9d-bis has merged). It may take one push.

---

## Step 8 — Keep the work on a branch

Steps 1–9 go on one `claude/<name>` branch, never straight to `main`. Verify through the setup PR (Step 10).

---

## Step 9 — Hand-kept rules and conditional workflows

### 9c-bis — Workflow cross-references

A `workflow_run` trigger that names no existing workflow never fires, with no error. No script checks it:
- Rename a workflow and every watcher of it in the same PR (`docs/standards/automations.md` → *Watcher Rules*).
- On Actions-source keep `"Pages Deploy"` on the `qa-live.yml` caller's watch list.

### 9c-ter — Job bounds

No script checks bounds. Per JOB:

1. Every job declares `timeout-minutes`, except one that `uses:` a reusable workflow (its bound comes from the shared workflow; UI jobs read `ui-timeout-minutes`).
2. No bound `>= 360`: that is GitHub's default.
3. A job using the **ui-suite** composite sets `>= 120`; one running `playwright install` directly, `>= 30`.

Never lower the 120; raise it through `ui-timeout-minutes`. Its record: the CALLER BOUND section of `templates/actions/ui-suite/action.yml`'s header. Record that pointer, not the value (`MAINTAIN-REPO-USER-INSTRUCTIONS.md` → *Propagation Matrix*).

### 9d-bis — Pages Deploy (Actions-source only)

⚠️ **ACTIONS-SOURCE ONLY** (`.main/HOSTING.md`). A branch-source project does not install it.

```bash
curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/workflows/pages-deploy.yml \
  -o .github/workflows/pages-deploy.yml
```

It builds (only with the opt-in), publishes the site minus every `.github/pages-deny.txt` path, retries GitHub's transient publish failure, then asserts: root 200, each denied path 404, each path in `.github/pages-public.txt` 200. `qa-live.yml` probes the deny-list again after every watched build.
- Also add "Pages Deploy" to `qa-live.yml`'s watch list (add, never replace; Step 9c-bis).
- Before `index.html` exists it publishes nothing and `qa-live.yml` skips its suite.

### 9f — Scheduled-job notifications

Only with a scheduled task, added in the same change (`.main/setup/TOOLKIT_AND_LAYOUT.md` → *2. The repository*). The project carries the `cron-notify.yml` caller and its own `.github/scripts/notify-task.js`.

```bash
mkdir -p .github/workflows .github/scripts
for f in .github/workflows/cron-notify.yml .github/scripts/notify-task.js; do
  [ -e "$f" ] && echo "STOP: $f exists; diff it against the template by hand"
done
[ -e .github/workflows/cron-notify.yml ] || curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/workflows/cron-notify.yml \
  -o .github/workflows/cron-notify.yml
[ -e .github/scripts/notify-task.js ] || curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/templates/scripts/notify-task.js \
  -o .github/scripts/notify-task.js
```

Before committing:
1. Set `on.schedule` in `cron-notify.yml` to the task's cadence (the template's `cron: '0 7 * * *'` is a placeholder; a fixed local time needs the DST guard, `docs/guides/cron-email-notifications.md`).
2. Replace the starter task body. A task that sends no email also deletes the `REQUIRED` check.
3. Pass each secret the task reads in the caller's `secrets:`. It sees only the names `shared-cron-notify.yml` passes; another name is a finding for `claude.directives`, not a reason to copy the workflow.

A failed run shows only as red in the Actions tab and in GitHub's failed-workflow email.

**`keepalive.yml` is not part of this standard:** the default-branch ruleset refuses its push. A project that has it: delete it and its `KEEPALIVE_PAT` secret, keep the ruleset's bypass list empty, never exempt your own account (`MAINTAIN-REPO-USER-INSTRUCTIONS.md` → *Branch Protection*). A public repo idle for 60 days has its schedules disabled; re-enable with one click.

---

## Step 10 — Open the setup PR and verify the workflows trigger

- [ ] `QA — Static + UI Tests` is green on the PR, and each shared job's log prints `Shared files: akyachtsman/claude.directives@<sha>`
- [ ] after the squash-merge, `QA — UI Tests (live)` runs once the deploy completes (before the first page exists, `Pages Deploy` publishes nothing and the live suite is skipped)

---

## Reference — placeholders, secrets, and variables

| Value | What to substitute |
|---|---|
| `REPLACE_WITH_YOUR_APP_URL` (`playwright.config.js`) | Live app URL, for ad-hoc local runs only (Step 4) |
| `tests-dir` (each qa caller's input) | Your Playwright test directory (default: `.github/scripts/ui-tests`) |

Repository secrets:

| Secret | Purpose |
|---|---|
| `TEST_AUTH_CREDENTIAL`, `TEST_AUTH_EMAIL` | The Playwright login test (Step 5) |
| `DB_SERVICE_KEY` | Backend service-role key, server-side only (the project's scheduled data workflow, if any) |

Repository variables:

| Variable | Purpose |
|---|---|
| `APP_URL` | Live GitHub Pages URL |
| `DB_URL` | Backend project/connection URL (the project's scheduled data workflow, if any) |

Optional variables (never secrets):

| Variable | Purpose |
|---|---|
| `TEST_AUTH_READY_SELECTOR` | A selector matching either auth outcome, the gate or the signed-in shell, so "no auth gate" reads `proven`, not `windowed` |
| `TEST_AUTH_READY_REQUEST` | Instead of the selector: a substring of the URL whose settling decides the auth outcome |
| `TEST_AUTH_SUCCESS_SELECTOR` | A selector only the signed-in view shows; S2 fails unless it is visible after submitting. Unset: S2 reads the gate clearing as success |
| `APP_PAGES` | Extra HTML entry points, comma-separated, relative to `APP_URL` (`admin.html,vendor/console.html`); each gets the ENTRY load gate |

---

## Verification Checklist

- [ ] `.github/workflows/qa.yml` present (a caller of `shared-qa.yml`) and triggering on PRs to `main` and pushes to `main`
- [ ] `.github/workflows/qa-live.yml` present (a caller of `shared-qa-live.yml`) and triggering after Pages deploy
- [ ] `.github/workflows/qa-response.yml` ABSENT (retired)
- [ ] `.github/workflows/pages-deploy.yml`: **Actions-source** → present (a caller of `shared-pages-deploy.yml`), `build-cmd`/`site-dir` filled in (empty and `.` without a build), with `.github/pages-deny.txt` (and `.github/pages-public.txt` if any internal-looking path must stay public); **branch-source** → absent (Step 9d-bis)
- [ ] `.github/workflows/cron-notify.yml` present with `.github/scripts/notify-task.js` if the project has a scheduled task, both absent otherwise; `keepalive.yml` ABSENT (Step 9f)
- [ ] every caller pinned `@v1`, `@vX.Y.Z` or a commit SHA, and passing its secrets by name
- [ ] no `.github/actions/secret-scan/`, `.github/actions/ui-suite/` or `.github/scripts/check-ui-viewports.js`
- [ ] `.github/scripts/package.json`, `browser-ladder.js` and `check-contrast.js` present (Step 1); the `qa` caller names `check-contrast.js` in `contrast-script` only when the project added pairs
- [ ] `.github/scripts/ui-tests/package-lock.json` committed
- [ ] `APP_URL` set as repository variable
- [ ] `TEST_AUTH_CREDENTIAL` set as repository secret, or deliberately NOT set (Step 5)
- [ ] `TEST_AUTH_EMAIL` set as repository secret where Step 5 requires it
- [ ] GitHub Pages enabled on the chosen source, and its deploy visible in Actions — `pages-build-deployment` (branch-source) or `Pages Deploy` (Actions-source, never "Deploy from a branch")
- [ ] At least one successful run of each workflow confirmed

---
