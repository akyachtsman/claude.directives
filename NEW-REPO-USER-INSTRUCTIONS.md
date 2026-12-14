# New Project Quickstart

> This doc gets a project **started**. Once it's running, the ongoing runbook —
> how upstream changes propagate, when to re-save environments, `/refresh-repo`,
> the downstream-finding loop — is `MAINTAIN-REPO-USER-INSTRUCTIONS.md`.

## HUMAN STEPS

### Step 0 — One-time: turn the toolkit on (you may already be done)
The commands (`/kickoff`, `/new-repo`, `/sdd-loop`) live inside a plugin, so the
plugin has to be installed before you can type them. It's "install the app once"
vs. "tap the icon every time" — Step 0 is the one-time install; the commands are
the icon. (A command can't install the plugin it lives in, so this one step can't
be folded into `/kickoff`.)

**First, just check — you probably have nothing to do:**
1. Open a session on the repo, type `/`, and look for the `directives-toolkit`
   commands (e.g. `/kickoff`).
2. **They show up** → you're done. Skip to Step 1.
3. **They don't** → do the one-time setup below, then reload.

**One-time setup (only if the check failed).** On claude.ai, open the environment
selector (the cloud icon) → **Add/Edit environment**, and paste this single line
into its **Setup script** field:
```
curl -fsSL https://raw.githubusercontent.com/akyachtsman/claude.directives/main/scripts/install-toolkit.sh | bash
```
If claude.directives is ever made **private**, that URL answers 404. Add the
repo to the project first (Project settings → Repositories), then use this line
instead, which reads it over git:
```
claude plugin marketplace add akyachtsman/claude.directives && bash ~/.claude/plugins/marketplaces/claude-directives/scripts/install-toolkit.sh
```
Set **Network access** so sessions can reach what the toolkit needs. The default
**Trusted** level allows GitHub + package registries (enough to install), but it
**blocks two hosts every project here uses** — so use **Custom** (keep the default
package‑registry list checked) and add:
- `*.github.io` — so a session can fetch/verify your **live Pages site**
  (`update-pages`, the `/env-chk` deploy check); without it those checks 403 from inside the session.
- `cdn.playwright.dev` — so **Playwright UI tests + screenshots run in‑session**;
  without it the browser download 403s and you can only rely on `qa-live.yml`.
- plus any sites a session must reach (e.g. `/kickoff`'s optional research scraping).

Or set network to **Full** if you'd rather not maintain a list. *(Optional: add
`npx playwright install chromium` to the setup script so the browser is preinstalled
each container once `cdn.playwright.dev` is allowed.)* Reload — now the commands appear,
and **every repo you open in this environment** has them from then on.

**Pre-approval is template-only, and its absence is silent.** Projects
bootstrapped before the current `templates/claude-settings.json` inherit nothing
automatically — each existing repo needs that file's whole `permissions` block
(`allow` + `ask`, both connector spellings on the remote entries) PR'd into its
`.claude/settings.json` manually. One small PR per repo; a session scoped to
that repo can do it on request, and `/env-chk` now reports the gap unprompted.

Worth knowing before you go looking for a subtler cause: **a repo with no
`.claude/settings.json` at all pre-approves nothing**, and that is the usual
answer. On 2026-08-26 claude.insurance was in exactly that state while
claude.prop and claude.directives both carried the block, so every scheduling
call from that one repo prompted — for a month, into four figures. Nothing
reported it, because the only party who sees the prompt is you, and the rule
telling a session to fix it triggers on a prompt no session observes.

Two things follow that will save you clicking. **Settings load at session
start**, so merging the block does nothing for sessions already running — they
keep prompting until restarted, and that is not a misconfiguration. And the
allowlist deliberately stops short: deployment tools reaching a live backend
(`mcp__Supabase__deploy_edge_function`) and remote tools that widen a session's
reach (`add_repo`, `create_session`, `archive_session`) keep prompting by
design. Reduce those by batching the work, not by widening the grant.

**Force a toolkit update (skip the ~weekly wait).** Only needed for a project
without `.claude/hooks/session-start.sh`; with the hook, the next session updates
itself. The setup-script install is
cached per environment, so a toolkit change merged upstream normally reaches your
sessions only when that cache rebuilds (~weekly). To get it **now**: open the
environment's settings, make a real edit to the Setup script (a `#` comment line
is enough), save — that is *meant* to invalidate the cache — then start a
**new** session and run `/env-chk` to check what actually attached. Verify rather
than assume: a re-save with NOTHING changed has been observed not to rebuild
(2026-08-19), and the docs count only a change to the script or the allowed hosts
(see `MAINTAIN-REPO-USER-INSTRUCTIONS.md` → Environment Maintenance). `/env-chk` tells
you when this is needed ("plugins/ changed upstream") and whether it worked.

Environments whose setup script predates 2026-08-05 need that cache-invalidation
step every time. Newer ones do not: the script now refreshes the marketplaces and
runs `claude plugin update` after each install, so a plain re-run moves the
plugins to current. `claude plugin install` alone never could — it reports
"already installed" and leaves the old sha pinned. To adopt the fix on an older
environment, edit and save its Setup script once (a `#` comment line is
enough); from then on it self-updates.

**Two later fixes make the manual step rarer still.** First, `--scope` defaulted to
`user` on install *and* update (`update` now says `auto-detect`, 2026-09-24, and
does not document which copy it picks when both exist), so until 2026-08-17 the
script moved only the user pin; a repo carrying `enabledPlugins` in its own
`.claude/settings.json` also holds a **project**-scope copy, and that stale copy is what the session resolves. An
environment could re-run a "self-updating" script indefinitely and still serve a
months-old toolkit. The script now updates both scopes. Second, the install also
runs from a `SessionStart` hook committed in the repo
(`.claude/hooks/session-start.sh`, scaffolded into new projects from
`templates/claude-hooks/session-start.sh`), so it re-runs every web session
instead of only when the environment's cached Setup script does. The plugin loads
at session start, so an update the hook fetches applies to the **next** session —
verified 2026-08-17, the CLI says "Restart to apply changes". That is still
self-healing without the user's action, which the Setup-script route never was.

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
2. **Initialize with a README** — this creates the `main` branch (the base the
   bootstrap PR targets) and is required to enable GitHub Pages. An empty repo
   has no `main`, which stalls the bootstrap; tick **"Add a README file"** when
   creating the repo.
3. Enable GitHub Pages on ONE source (`directives/global.md` → *Hosting & Deployment*):
   **branch-source** (nothing in the repo must stay private, no CI build) →
   **Settings → Pages → Source: Deploy from a branch, `main` / `root`**;
   **Actions-source** (a file that must not be public, or the CI-build opt-in) →
   **Settings → Pages → Source: GitHub Actions**. Never select "Deploy from a
   branch" for an Actions-source project, not even briefly: it publishes the
   whole repository, unfiltered, before `pages-deploy.yml` runs
   (`docs/standards/cicd-setup.md` → *Step 6*).
4. Set repo Watch: **Watch → All Activity**
5. Add repository secrets (**Settings → Secrets and variables → Actions → Secrets**):
   - `TEST_AUTH_CREDENTIAL` — valid login credential for Playwright tests. Set
     NEITHER this nor `TEST_AUTH_EMAIL` if the app has no login, or if its
     login ships a working credential of its own (both fields prefilled, the secret one a visible, editable password field, and a human just clicks Log in — a prefilled text or PIN field does not count):
     the suite submits the form as it stands and records
     `credentialSource: prefilled`, where supplying a secret would overwrite a
     value that works (directives#312)
   - `TEST_AUTH_EMAIL` — the matching identifier, required when the app's gate is
     email+password (directives#304) or identifier-first — an email step shown
     before any password field (directives#310); without it that gate is not
     detected and the authenticated tests run against the identifier screen. Use
     a throwaway test-account address: it is typed into a visible input, so
     failure screenshots record it
   - `DB_SERVICE_KEY` — backend service-role key (required before the project's scheduled data workflow, if any, can run)
   - Email secrets (`SMTP_PASS`) — needed only if the project sends email; see `docs/guides/cron-email-notifications.md`
   - Any project-specific secrets the app requires
6. Add repository variables (**Settings → Secrets and variables → Actions → Variables**):
   - `APP_URL` = `https://akyachtsman.github.io/[repo-name]/`
   - `DB_URL` — your backend project/connection URL (required before the project's scheduled data workflow, if any, can run)
   - Email variables — needed only if the project sends email; the full list is in `docs/guides/cron-email-notifications.md`
7. **Protect `main`** with a branch ruleset — only you can set it, and nothing else stops a direct push. Settings, reasoning and the two probes to run afterwards:
   `MAINTAIN-REPO-USER-INSTRUCTIONS.md` → *Branch Protection*.

### Step 2 — Build the app
Open a Claude Code session scoped to the new repo and type:

```
/kickoff
```

That's it. `/kickoff` scaffolds the repo (running `/new-repo` for you), asks you
for the product brief, offers an optional competitive-discovery pass, then drives
the `/sdd-loop` build — answering its prompts is all you do.

*Just want a bare scaffold, no build yet? Run `/new-repo` instead — it sets up
`CLAUDE.md`, CI, and the test kit, and stops there.*

#### When does the UI design happen?
**Inside `/kickoff` — after the repo is scaffolded, not before.** You don't need
to design anything (in Stitch or elsewhere) up front to create the repo. The flow:

1. `/kickoff` asks for the brief first — including **"how elaborate, and which 1–2
   apps should it match in polish?"** That's where you seed the look, in words.
2. It scaffolds the repo with the **house style** (`styles/tokens.css` +
   `components.css`, from the RSO project; `directives/design.md`).
3. It runs **`/design-intake`**, which builds one **reference page** from them,
   and you **sign off on that page (the look-gate)** before any other page is
   built. Only if you rule this project gets its own palette or fonts does it
   import one into the tokens; the controls, words and icons stay the house ones.
4. `/sdd-loop` then builds the rest against that contract, so every page matches.

**Stitch is optional, and used *during* step 3 only for a palette you ruled.**
The simplest browser-only path is to **attach an image** (a screenshot or mockup
from Stitch, Figma, or a brand sheet); or wire Stitch's remote MCP for
higher-fidelity HTML. Re-run `/design-intake` to re-theme when you rule one. Details: `directives/design.md` and `docs/guides/design-tooling.md`.

---

### Scheduled email notifications (only with a scheduled task)
`/new-repo` does not install the email kit: a `schedule:` workflow starts
recurring work the moment it lands, so it is added when the project has a
scheduled task (user ruling, 2026-10-10), per `docs/standards/cicd-setup.md`
Step 9f. Once installed, until the SMTP secrets are set the job emits a notice
and skips (no failure). To turn it on, set the secrets and variables, then
replace the body of `.github/scripts/notify-task.js`.
The settings tables, provider setup and scheduling: `docs/guides/cron-email-notifications.md`.
