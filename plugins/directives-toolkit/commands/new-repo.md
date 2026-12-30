---
description: "Bootstrap a brand-new project — fires only when CLAUDE.md does not exist yet."
phase: build
---
Bootstrap a brand-new project repo. Runs **once**, on a repo with no `CLAUDE.md`. The human has done the
GitHub config in `NEW-REPO-USER-INSTRUCTIONS.md` (repo, Pages, Watch, secrets, `APP_URL`); do everything
else autonomously.

**Guard — check first:** `CLAUDE.md` exists in the repo root: STOP, scaffold nothing, and say: "This repo
is already bootstrapped — a new session will auto-bootstrap from CLAUDE.md automatically. No command needed."

Every step is re-run safe: check whether the thing exists; if so, skip and verify. Never overwrite an
existing workflow, agent, or test file.

Execute in order:

1. **Pin one upstream SHA, then read the shared rules at it.** Resolve `main` ONCE
   (`git ls-remote https://github.com/akyachtsman/claude.directives.git refs/heads/main | cut -f1`)
   and read every upstream file at that `<SHA>`, over **git**, from a scratch bare repo, never this
   project's `.git`:
   `d=$(mktemp -d) && git init -q --bare "$d" && git -C "$d" fetch -q --depth=1 https://github.com/akyachtsman/claude.directives.git <SHA>`,
   then `git -C "$d" show <SHA>:<path>`. Every `claude.directives/<path>` below means `<path>` at this
   SHA. Read fully:
   - `.main/GLOBAL_INDEX.md`, `.main/GUARDRAILS.md` and `.main/REPO_RULES.md`
   - `directives/global.md`

   Read `git.md` before the first commit, `test.md` before the Playwright kit, and `design.md` or
   `data.md` only when a step needs it.

2. **Verify the directives-toolkit plugin attached.** Its commands don't resolve: stop and have the human
   fix the environment (`NEW-REPO-USER-INSTRUCTIONS.md` Step 0).

3. **Create the feature branch:** the session's `claude/<name>` branch if it has one, else create one.
   Never work on `main`.

4. **Create `CLAUDE.md`** from `templates/CLAUDE-template.md`
   (`git -C "$d" show <SHA>:templates/CLAUDE-template.md`), and copy each file of `templates/project/` to
   `.main/` (`.main/RULE_WRITING.md` section 4).
   - Drop the scaffolds' HTML comments; fill in the repo name and live URL; leave the [bracketed]
     sections for the human to complete after the merge.
   - `.main/PROJECT.md`: `Stack:` **GitHub Pages**, `Build:` none (`global.md` → *Hosting & Deployment*).
     Never ask about a build at bootstrap.
   - The **look is the house style** (`directives/design.md`), set up later by `cmd design intake`.
   - Do NOT write `index.html`; the build does (`cmd kickoff` → `cmd sdd loop`).

5. **Install CI/CD workflows.** Check the project's Pages source, then copy these files from
   `claude.directives/templates/workflows/` into `.github/workflows/`: **two on branch-source, three on
   Actions-source**. Each is a caller at `@v1` (`docs/standards/cicd-setup.md` → *Callers and pins*).
   - `qa.yml` — static checks + local Playwright tests
   - `qa-live.yml` — live Playwright tests against GitHub Pages
   - `pages-deploy.yml` — **ACTIONS-SOURCE ONLY.** Fill in `build-cmd` and `site-dir` per its header. It
     publishes nothing until `index.html` exists
   - **Not `cron-notify.yml`** nor `.github/scripts/notify-task.js`: only with a scheduled task
     (`docs/standards/cicd-setup.md` Step 9f)

   Branch-source: copy verbatim, no edits. ⚠️ **Actions-source:** add the deploy workflow's exact `name:`
   ("Pages Deploy") to `qa-live.yml`'s `workflow_run.workflows`, never replacing `pages-build-deployment`
   (`docs/standards/automations.md` → *Watcher Rules*).

   No watcher workflow: CI results and Codex verdicts reach the session as PR events (`git.md` → *PR Lifecycle*),
   which a run may end without delivering, so arm the check-in alongside the event wake, never instead of it, and drop it when THAT outcome is terminal.

   **Scripts a directive names by path — DERIVE the set, never hand-list it.** The callers are the five
   `directives/*.md` at step 1's SHA (today `test.md` names `browser-ladder.js` and `.github/scripts/package.json`,
   `design.md` names `check-contrast.js`). Run this block here; it is the same derivation `cmd refresh repo` runs:

   ```bash
   sha="…step 1's SHA…"   # NOT main — that ref moves under you
   d="…step 1's scratch bare repo, holding $sha…"
   buf=$(mktemp)
   for c in directives/global.md directives/git.md directives/design.md directives/test.md directives/data.md; do
     git -C "$d" show "$sha:$c" >>"$buf" \
       || { echo "FETCH FAILED: $c — bootstrap STOPS here" >&2; rm -f "$buf"; exit 1; }
     printf '\n' >>"$buf"   # token boundary: a file need not end in a newline
   done
   derived=$(bash "${CLAUDE_PLUGIN_ROOT}/scripts/derive-scripts.sh" <"$buf") \
     || { echo "DERIVATION FAILED — bootstrap STOPS here" >&2; rm -f "$buf"; exit 1; }
   rm -f "$buf"
   printf '%s\n' "$derived" | sort -u
   ```

   Copy each derived `.github/scripts/<f>` from `claude.directives/templates/scripts/<f>`; a failed fetch
   stops the bootstrap. Install no composite under `.github/actions/` and no other script.
   - `check-contrast.js` reads `styles/tokens.css` or `css/tokens.css`; elsewhere, pass `--tokens <file>`
     in the `qa` caller's `contrast-args` (repeat per theme file).
   - Job bounds and watcher names are kept by hand (`docs/standards/cicd-setup.md` → 9c-bis, 9c-ter).

   **Design starter.** Copy `claude.directives/templates/styles/` (`tokens.css`, `components.css`,
   `components.js`) into `styles/`. Mark the project as on the house style: `"house_style": true` in
   `.claude/directive-sync.json`, with the `jq` line in step 1 of `cmd design intake`, creating the file as
   `{}` if absent.

6. **Gitignore, settings and hook.**
   - `.gitignore` gets **only** `.mcp.json`, `.env` and `.env.*` (append any missing line). Never
     gitignore `package-lock.json`; never copy another repo's `.gitignore`. Commit no agent definitions.
   - Also copy `claude.directives/templates/claude-settings.json` to `.claude/settings.json`, merging into
     an existing one as `refresh-repo.md` → *Settings writes* says (read that section only). Keep every
     entry in BOTH server spellings (`mcp__Claude_Code_Remote__*`, `mcp__claude-code-remote__*`). Never add
     a riskier remote tool (attaching repos, creating or archiving sessions)
     (`global.md` → *Scheduling Tools Never Prompt*).
   - It registers a `SessionStart` hook, so copy `claude.directives/templates/claude-hooks/session-start.sh`
     to `.claude/hooks/session-start.sh` and `chmod +x` it in the same step.
   - A **private** repository also adds the outsider-content GitHub reads
     `global.md` → *Scheduling Tools Never Prompt* lists, each recorded in `.claude/directive-sync.json`
     (`{}` if absent). A public repository never carries them:

   ```bash
   jq --arg e "<entry>" --arg r "private repository" \
     '.refresh_declined["permissions.allow (local extra)"][$e] = $r' .claude/directive-sync.json \
     > .claude/directive-sync.tmp && mv .claude/directive-sync.tmp .claude/directive-sync.json
   ```

7. **Install the Playwright kit.** Copy every file `claude.directives/templates/ui-tests/` ships at step
   1's SHA (list it from the upstream tree) into `.github/scripts/ui-tests/`, keeping its layout.
   - Confirm `browser-ladder.js` arrived in `.github/scripts/` with step 5. `check-ui-viewports.js` is not installed.
   - Run `npm install` in `.github/scripts/ui-tests/` and **commit** its `package-lock.json`; the qa run fails without it.
   - Confirm `playwright.config.js` resolves the live URL from `APP_URL`. Update selector constants in
     `tests/lib/auth.js` and `tests/lib/fixtures.js` (`IDENTIFIER_RUNGS`, `ADVANCE_NAME`, `BACK_OR_HOME`)
     only when the UI needs it.
   - `TEST_AUTH_CREDENTIAL`: only when the login needs a credential from outside (`cicd-setup.md` Step 5);
     never read from `CLAUDE.md`.

8. **Pre-push verification.** Fix any failure before pushing:
   - `npm_config_legacy_peer_deps=true npx html-validate` on each HTML entry point that exists (none yet at bootstrap)
   - `node --check` on each Playwright `.js`
   - the security grep from `global.md`
   - `git status` shows only intended changes

9. **Commit and PR.** Commit to the `claude/<name>` branch and push.
   - **Base branch missing** (`git ls-remote --heads origin main` is empty): ask the human to press "Add a
     README" on the empty repo's page. Never push `main` yourself (`git.md` → *Repo-settings preflight*).
     Then rebase onto it.
   - Open a **draft** PR to `main` (`git.md` → *PR Lifecycle*). Fix CI failures before marking ready.
     `qa / UI Tests (local server)` **skips its suite while there's no `index.html`**; the blocking gate is
     `qa / Static Checks`.

10. **Report to the human** (the shared `.main/GLOBAL_INDEX.md` → *Replies*). Lead with the outcome: the
    project carries the standard, its CI checks every PR, and the bootstrap PR (link it) merges itself on
    green (`git.md` → *Conditional Auto-Merge on Green*). Then:
    - the placeholders to fill in **after the merge** (they never hold it): `.main/PROJECT.md` (project
      name, thread label, stack, database, architecture, level-2 list, security constraints, coding
      standards), `.main/TESTING.md` (test scenarios), `.main/GLOBAL_INDEX.md` (routes, exceptions);
    - the project's instructions, as numbered steps: open the Claude project's settings, and paste this
      line into its instructions, so the project chat reads the shared rules too:
      > Every chat and thread, the project chat included, starts by reading https://raw.githubusercontent.com/akyachtsman/claude.directives/main/.main/GLOBAL_INDEX.md and the guardrails it names, and follows them.
    - the next step: **`cmd kickoff`** (brief, look via `cmd design intake`, `cmd sdd loop`).
    - A list of created files only on request.
