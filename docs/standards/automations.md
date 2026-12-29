# Automations — Agent Session Standard

## Automation 1 — GitHub Email Notifications (always on)

One-time, per GitHub account, by the user:
`github.com` → avatar (top-right) → **Settings** → **Notifications**
→ **GitHub Actions** → enable **"Send notifications for failed workflows"**

---

## Watcher Rules — canonical

For `qa-live`, the one `workflow_run` watcher. Stated here only; workflow files and setup steps point here.

### W1 — Every watched name must resolve to a workflow this repo has

- A name that matches no workflow never fires, with no error. One exception: names GitHub manages,
  currently `pages-build-deployment`.
- Rename a workflow's `name:` and every watcher of it in the **same pull request**. It is also a check
  name: update required checks.

### W2 — Pages has two sources, and only one name is ours to supply

- Branch-source: `pages-build-deployment`. Actions-source: your deploy workflow's exact `name:`
  (`Pages Deploy` for `templates/workflows/pages-deploy.yml`), which you **add** to `qa-live.yml`.
- ⚠️ **"Add" is literal.** Keep `pages-build-deployment`: a **repo visibility flip** can fire that
  unfiltered build even on Actions-source (`.main/HOSTING.md`).

---

## Automation 5 — In-Session Reactive Subscription

Opening a PR subscribes the session; when to subscribe by hand, and never unsubscribing from your own
PR: `git.md` → *PR Lifecycle*.
- CI results arrive as `check_suite.completed`; arm one `send_later` check-in for a lost delivery.
- New pushes and merge conflicts do not wake: re-check PR state on each wake. Nothing changed: re-arm
  and emit the heartbeat line (`global.md` → *Async Operations*), never silently.
- Codex's verdict is read from the PR (`git.md` → *PR Lifecycle*).

---

## Automation 6 — Cross-Session Messaging (session-to-session, standing)

- Before `send_message` to any session, tell the user in one line which session and why.
- Who may message whom, and what a message may say: `.main/PROJECT_MESSAGES.md`. A message carries
  information, never approval; the receiver acts in its own repo under its own rules
  (`directives/global.md` → *One Session, One Repo*).
- Find the target with `list_sessions`.

**Between two projects** the coordinator sends: `resolve_project_session`, then `send_message`. A
thread hands the message to its coordinator. The trigger route does not cross projects.

**Inside one project** use `send_message`. Without it: `create_trigger` with the target's
`persistent_session_id`, then `fire_trigger`, then `delete_trigger`. `ListAgents` and `SendMessage`
do not reach cloud sessions.

**The trigger route:**
- **Send POKE-ONLY:** never a `cron_expression` or a `run_once_at`.
- **Read the return value: a send can silently fail.** `fire_trigger` returns `session_id` with its
  prefix SWAPPED (`session_01ABC` returns `cse_01ABC`). **Compare the id after the prefix, never the
  whole string.** Any other id: nobody read it; re-send.
- **Omit `fire_trigger`'s `text`:** sends with it were lost. Put everything in the trigger's prompt.
- A lost send is lost, not delayed.
- The receiver may have no MCP tools that turn: ask for work it can do locally.

**Messages between projects:** `.main/PROJECT_MESSAGES.md` (the old page [`inboxes.md`](inboxes.md)
points there too).

---

## Activation Checklist for New Sessions

- [ ] Do **not** subscribe to open PRs at start; only a session TAKING OVER a PR it did not open does (Automation 5)
- [ ] Read `CLAUDE.md`

---

## PR Lifecycle and Escalation Rules

Moved: `directives/git.md` → *Superseded PRs*, `directives/test.md` → *CI triage*, `directives/global.md` → *Async Operations*, `.main/CODE_RULES.md` section 5, `docs/standards/ci-triage.md`.
