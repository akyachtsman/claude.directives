# New Project Quickstart

> This doc gets a project **started**. The ongoing runbook is `MAINTAIN-REPO-USER-INSTRUCTIONS.md`.

## HUMAN STEPS

### Step 0 — One-time: turn the toolkit on (you may already be done)
**First, just check — you probably have nothing to do:**
1. Open a session on the repo, type `/`, and look for the `directives-toolkit`
   commands (e.g. `cmd kickoff`).
2. **They show up** → you're done. Skip to Step 1.
3. **They don't** → do the one-time setup below, then reload.

**One-time setup (only if the check failed).** On claude.ai, open the environment
selector (the cloud icon) → **Add/Edit environment**, and paste this single line
into its **Setup script** field:
```
curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/scripts/install-toolkit.sh | bash
```
If claude.directives is ever made **private**, add the repo to the project first
(Project settings → Repositories), then use this line instead:
```
claude plugin marketplace add akyachtsman/claude.directives && bash ~/.claude/plugins/marketplaces/claude-directives/scripts/install-toolkit.sh
```
Set **Network access** to **Custom** (keep the default package‑registry list checked) and add:
- `*.github.io` — your **live Pages site** (`update-pages`, the `cmd env chk` deploy check)
- `cdn.playwright.dev` — **Playwright UI tests + screenshots in‑session**
- any sites a session must reach (e.g. `cmd kickoff`'s optional research)

Or set network to **Full**. *(Optional: add `npx playwright install chromium` to the setup script.)* Reload:
**every repo you open in this environment** has the commands from then on.

**Pre-approval is template-only.** A project bootstrapped before the current `templates/claude-settings.json`, or
with no `.claude/settings.json` at all, needs that file's whole `permissions` block (`allow` + `ask`, both
connector spellings on the remote entries) PR'd into its `.claude/settings.json`: one small PR per repo, on request
to a session scoped to it. `cmd env chk` reports the gap.
- Settings load at session start: running sessions keep prompting until restarted.
- Still prompting by design: deployment tools reaching a live backend (`mcp__Supabase__deploy_edge_function`) and
  remote tools that widen a session's reach (`add_repo`, `create_session`, `archive_session`). Batch the work,
  don't widen the grant.

**Force a toolkit update (skip the ~weekly wait).** Only for a project without `.claude/hooks/session-start.sh`:
1. Open the environment's settings, make a real edit to the Setup script (a `#` comment line is enough), save.
2. Start a **new** session and run `cmd env chk` to check what actually attached
   (`MAINTAIN-REPO-USER-INSTRUCTIONS.md` → Environment Maintenance).

With the hook, each session fetches the update and the **next** session runs it.

<details><summary>What the one-liner does / fallback if the fetch is blocked</summary>

It runs <a href="scripts/install-toolkit.sh"><code>scripts/install-toolkit.sh</code></a>
(the single source of truth for the install set), which installs `directives-toolkit`
plus the official `pr-review-toolkit` + `security-guidance` plugins. If your network
policy blocks the fetch, open that file and paste the `claude plugin …` commands it
lists directly into the Setup script instead. CLI / desktop: run the same script
once locally — it persists.
</details>

### Step 1 — Create and configure the GitHub repo (per repo)
1. Create a new **public** repo under `akyachtsman`
2. **Initialize with a README** — tick **"Add a README file"**
   when creating the repo; it creates the `main` branch the bootstrap and Pages need.
3. Enable GitHub Pages on ONE source (`directives/global.md` → *Hosting & Deployment*):
   **branch-source** (nothing in the repo must stay private, no CI build) →
   **Settings → Pages → Source: Deploy from a branch, `main` / `root`**;
   **Actions-source** (a file that must not be public, or the CI-build opt-in) →
   **Settings → Pages → Source: GitHub Actions**. Never select "Deploy from a
   branch" for an Actions-source project, not even briefly: it publishes the
   whole repository, unfiltered
   (`docs/standards/cicd-setup.md` → *Step 6*).
4. Set repo Watch: **Watch → All Activity**
5. Add repository secrets (**Settings → Secrets and variables → Actions → Secrets**):
   - `TEST_AUTH_CREDENTIAL` — valid login credential for Playwright tests. Set
     NEITHER this nor `TEST_AUTH_EMAIL` if the app has no login, or if its
     login ships a working credential of its own (both fields prefilled, the secret one a visible, editable password field, and a
     human just clicks Log in; a prefilled text or PIN field does not count)
   - `TEST_AUTH_EMAIL` — the matching identifier, required when the app's gate is
     email+password or identifier-first (an email step before any password field). Use a throwaway test-account
     address: failure screenshots record it
   - `DB_SERVICE_KEY` — backend service-role key (required before the project's scheduled data workflow, if any, can run)
   - Email secrets (`SMTP_PASS`) — needed only if the project sends email; see `docs/guides/cron-email-notifications.md`
   - Any project-specific secrets the app requires
6. Add repository variables (**Settings → Secrets and variables → Actions → Variables**):
   - `APP_URL` = `https://akyachtsman.github.io/[repo-name]/`
   - `DB_URL` — your backend project/connection URL (required before the project's scheduled data workflow, if any, can run)
   - Email variables — needed only if the project sends email; the full list is in `docs/guides/cron-email-notifications.md`
7. **Protect `main`** with a branch ruleset — only you can set it, and nothing else stops a direct push. Settings and the two probes to run afterwards:
   `MAINTAIN-REPO-USER-INSTRUCTIONS.md` → *Branch Protection*.

### Step 2 — Build the app
Open a Claude Code session scoped to the new repo and type:

```
cmd kickoff
```

`cmd kickoff` scaffolds the repo (running `cmd new repo` for you), asks you for the product brief, offers an optional
competitive-discovery pass, then drives the `cmd sdd loop` build.

*Just want a bare scaffold, no build yet? Run `cmd new repo` instead: `CLAUDE.md`, CI, and the test kit.*

#### When does the UI design happen?
**Inside `cmd kickoff`, after the repo is scaffolded.** Design nothing up front:

1. `cmd kickoff` asks for the brief, including **how elaborate, and which 1–2 apps to match in polish**.
2. It scaffolds the repo with the **house style** (`styles/tokens.css` + `components.css`; `directives/design.md`).
3. **`cmd design intake`** builds one **reference page**, and you **sign off on it (the look-gate)**. Only if you rule
   this project gets its own palette or fonts does it import one: **attach an image**, or wire Stitch's remote MCP
   (`docs/guides/design-tooling.md`).
4. `cmd sdd loop` builds the rest against that contract. Re-run `cmd design intake` when you rule a re-theme.

---

### Scheduled email notifications (only with a scheduled task)
`cmd new repo` does not install the email kit; it is added with the project's scheduled task
(`docs/standards/cicd-setup.md` Step 9f). To turn it on, set the SMTP secrets and variables (until then the job emits
a notice and skips), then replace the body of `.github/scripts/notify-task.js`. Settings, provider setup and
scheduling: `docs/guides/cron-email-notifications.md`.
