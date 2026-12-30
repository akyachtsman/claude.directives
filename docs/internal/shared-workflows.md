# Shared workflows (#460 step 4)

Projects call this repo's workflows instead of carrying copies of them. The plan and its phases: #460.

## What exists

| Callable workflow | The caller a project copies |
|---|---|
| `.github/workflows/shared-qa.yml` | `templates/workflows/qa.yml` |
| `.github/workflows/shared-qa-live.yml` | `templates/workflows/qa-live.yml` |
| `.github/workflows/shared-pages-deploy.yml` | `templates/workflows/pages-deploy.yml` |
| `.github/workflows/shared-cron-notify.yml` | `templates/workflows/cron-notify.yml` |

Each template is the caller, pinned `@v1`; its header says what to set. Retired: `qa-response` (`cmd refresh repo`
reports an installed caller as `RETIRED`), and the full copies (the last are in release `v1.0.5`). A refresh installs
no workflow (`refresh-repo.md` → *Callers*).

## Releases (Phase B, owner, 2026-10-25)

One version covers the whole repo: a release stamps `main` at one commit as `vX.Y.Z`, with notes, one line per merged
PR; a moving `v1` tag names the latest `v1` release. A caller pins `@v1` (default; follows the latest), `@vX.Y.Z` or
a commit SHA (stays until the project moves it).

**Cutting a release.** `.github/workflows/release.yml`, pressed by the owner, or dispatched by a session when the
owner has asked for the release. Steps: `MAINTAIN-REPO-USER-INSTRUCTIONS.md` → *Releasing the shared workflows*.

- `bump`: `minor` for a normal batch, `patch` for fixes only, `major` for a breaking change to an input or a secret
  (starts `v2`, leaves `v1`).
- `summary`: optional line at the top of the notes. `dry-run`: shows the version and notes, publishes nothing.
- Refuses when the ref is not `main`, when `QA — Directive Validation` on that commit is missing, running or red, or
  when the commit is behind the latest release. Pressed again on the latest release, it repairs a missing release or
  `v1` move.
- Version arithmetic and notes: `.github/scripts/release-plan.js`, pinned by `release-plan-cases.js`.

**Rolling back.** `rollback-to` an earlier release points `v1` back at it and cuts nothing. The `vX.Y.Z` tags never
move; the next release counts up from the highest.

## How a callable workflow differs from the old full copies

- **Shared files come from this repo, at the called commit**: checked out into `.claude-directives/` at
  `job.workflow_sha`, and added to the caller's `.git/info/exclude`. The checkout uses the run's own token, which
  reads this repo only while it is public. If it turns private: the caller must be private, this repo's
  Settings → Actions → General → Access must allow the owner's repositories, and the caller passes a read-only token
  as the optional `DIRECTIVES_READ_TOKEN` secret.
- **Settings are inputs** (`UI_TESTS_DIR`, `BUILD_CMD`, `SITE_DIR`, the advisory flag): a caller's `env` does not pass
  into a called workflow. `BUILD_PATHS` stays in the caller's top-level `env:`, for the toolkit's Pages edit reminder.
- **Secrets** are declared optional and passed by name, never `secrets: inherit` (same-organization callers only).
  `vars.*` needs nothing.
- **Two scripts are staged** into `.github/scripts/` before the ui-suite composite runs: `check-ui-viewports.js` and
  the commonjs `package.json`. A project's own copy is replaced for that run, with a notice when it differed.
- **What the caller keeps**: its `on:` triggers, its `permissions` (`actions: read` for `qa-live`;
  `deployments: read`, `pages: write` and `id-token: write` for the deploy) and, for the deploy, a workflow-level
  `concurrency`.
- **The published lookup reads both job names**: `Publish` and `<caller job> / Publish`.
- **The cron task stays the project's**: `shared-cron-notify.yml` runs the caller's own `notify-task.js` and stages
  only `notify-email.js` and `package.json`. It passes the email transport and `DB_URL` / `DB_SERVICE_KEY`; a task that
  needs other names is a finding for this repo.
- `shared-pages-deploy.yml` fetches nothing from this repo.
- **A gated admin project**: `admin-suite: true` plus the `TEST_ADMIN_CREDENTIAL` secret by name reach the ui-suite
  composite only on a `workflow_run`, never on a dispatch or in a PR workflow.
- **A deny entry outside a narrower `site-dir`** is a notice ("not published; probed"); "matches nothing" stays a
  warning for an entry inside `site-dir` or nowhere.
- **A live run for every commit**: `every-commit: true` groups a deploy-triggered run by the deployed commit; by
  default live runs group by ref and a newer deploy cancels an older run.
- **The deploy's evidence**: one plain line per path (never `::notice::`, which GitHub caps) and the HTTP codes in the
  step summary. Messages name the caller's own workflow (`$GITHUB_WORKFLOW`).

## What a project keeps (claude.prop pilot, 2026-10-25)

1. **Project checks go in a sibling job** of the caller, listed in `qa`'s `needs` (the `shared-qa.yml` header shows it).
2. **A project's own contrast pairs**: `contrast-script` names the project's copy, which runs instead of the shared
   one. Without it, a differing local `.github/scripts/check-contrast.js` gets a warning.
3. **Some scripts stay copies**: `browser-ladder.js` and a project's own `check-contrast.js`, with the commonjs
   `package.json` beside them.
4. **The refresh on a project with callers** reports a caller as `CALLER`, never merges or overwrites it, and offers no
   deleted composite or script back. `kit-dirs.sh` reads a caller's `tests-dir:`.

`shared-cron-notify.yml` is still unproven across repositories.

## Spike findings (2026-10-19)

1. **`./` paths resolve in the caller's repository**, so every shared file is read from `.claude-directives/`.
2. **Version lock: `job.workflow_sha`** (with `job.workflow_repository`): the files of the version the caller pinned.
   github.com-only: each job fails if they are empty. Every run prints the commit it used.
3. **Pages from a called workflow**: the called job may set `environment: github-pages`; the caller grants
   `pages: write` and `id-token: write`.
4. **Tags cannot be cut from a session here** (HTTP 403): hence the release workflow.

## The self-tests

`qa.yml`'s `shared-qa-selftest` job calls `shared-qa.yml` with a fixture under `.github/shared-qa-fixture/`:

- `site/index.html`: a heading, a button and a status line.
- `ui-tests/`: an exactly pinned Playwright suite with a committed lockfile, the three viewport classes, and one spec
  (load, click, no errors, no horizontal overflow).
- The contrast step runs `templates/scripts/check-contrast.js` on `templates/styles/tokens.css` through
  `contrast-script`.
- `grep-invert: live only` reaches the suite as `GREP_INVERT`; a second test titled `(live only)` throws if it runs.
- The web guards (`templates/actions/web-guards/`): native-dialog and escape-sink on the fixture site, the dependency
  audit on this whole repository. What each catches: `check-web-guards-cases.js`.

`shared-cron-selftest` calls `shared-cron-notify.yml` with `.github/shared-qa-fixture/cron/notify-task.js`, which
sends nothing: it fails unless `notify-email.js` was staged, `nodemailer` installed, and `force` arrived.

`qa-live` and the deploy have no self-test here, and the self-tests cannot show spike item 1 across repositories.
