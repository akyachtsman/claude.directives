# Automations — Agent Session Standard

Automations run autonomously and only escalate to the human when a fix requires
judgement or production access beyond the session's scope.

---

## Automation 1 — GitHub Email Notifications (always on)

**Goal:** Deliver CI/CD failure emails without any setup beyond a one-time account preference.

**Implementation:** GitHub built-in — zero code, always on regardless of session state.

**Setup (one-time per GitHub account):**
`github.com` → avatar (top-right) → **Settings** → **Notifications**
→ scroll to **GitHub Actions** → enable **"Send notifications for failed workflows"**

Applies to all repos automatically.

---

## Watcher Rules — canonical

The one `workflow_run` watcher in the set, `qa-live`, obeys these rules. **They
are stated here and nowhere else.** Each workflow file and setup step carries the
ACTION it needs and points back here for the reasoning.

A watcher that resolves but never fires, or fires and asserts too little, is as
green as a healthy one — `code-review-standard.md` → *Fail-Open Guards*.

### W1 — Every watched name must resolve to a workflow this repo has

A `workflow_run` entry naming a workflow you did not install can never fire. It
is not harmless: by reading, it is indistinguishable from an entry that used to
fire and has silently stopped. One exception, and only one — names GitHub
itself manages, currently just `pages-build-deployment`. Everything else is
project-owned.

- Rename a workflow's `name:` and every watcher of it in the **same pull
  request**. A `name:` is also its check name, so a rename can additionally
  break branch-protection required checks.

### W2 — Pages has two sources, and only one name is ours to supply

The managed branch build is `pages-build-deployment`, created by GitHub — that
is the only Pages name every template can pre-fill. An Actions-sourced deploy
runs the project's own workflow: `Pages Deploy` when it is the shipped
`templates/workflows/pages-deploy.yml`, otherwise a `name:` this template set
cannot guess. Setting Settings → Pages → Source to "GitHub Actions" makes the
managed build inert, so a watcher naming only it stops firing with no error —
and a repo scaffolded on the Actions source from day one gets a watcher that has
never fired at all, with no "it used to work" phase to notice. On Actions-source
Pages, **add** your deploy workflow's exact `name:` to `qa-live.yml`.

⚠️ **"Add" is literal, and the existing arm is the load-bearing one.** Keep
`pages-build-deployment` on `qa-live`; the new name goes alongside. That arm
watches the **legacy managed build**, which `global.md` → *Hosting & Deployment* documents as still firing on a **repo
visibility flip even while Actions-source is configured** — unfiltered, and able
to finish later and republish the whole tree over a filtered copy. A reader who
*replaces* rather than adds keeps a green-looking watcher and deletes the only
thing that observes that republish live.

---

## Automation 5 — In-Session Reactive Subscription

When a Claude Code session opens a PR, it receives that PR's activity for fast
feedback. The subscription is **harness-side and automatic** — when to subscribe explicitly, and why never to unsubscribe from a PR you are driving: `git.md` → *PR Lifecycle*.
- Dropping it yourself leaves CI results and review rounds with no push signal
  at all; a scheduled check-in is not a substitute, because a timer cannot know
  whether anything changed
- CI results arrive as native `check_suite.completed` events; arm one
  `send_later` check-in as a safety net for a lost delivery
- Webhooks don't deliver new pushes or merge-conflict transitions, so re-check
  PR state on wake and, if nothing changed, re-arm and emit the heartbeat line
  (`global.md` → *Async Operations*); never re-arm silently
- Codex's verdict is read directly from the PR (`git.md` → *PR Lifecycle*)

---

## Automation 6 — Cross-Session Messaging (session-to-session, standing)

Before `send_message` to any session, one of the same project included, tell the user in
one line which session and why. Who may message whom and what a message may say:
`.main/PROJECT_MESSAGES.md`. A message carries information, never approval: the receiver acts in
its own repo under its own rules (`directives/global.md` → *One Session, One Repo*). Find the
target with `list_sessions` (read-only, pre-approved).

**Between two projects** the coordinator sends: `resolve_project_session` finds the
target project's session by its name, then `send_message`. A thread's toolset has no
`resolve_project_session`, so it hands the message to its coordinator. The trigger
route below does not cross projects.

**Inside one project** use `send_message` where the toolset carries it (the
claude-code-remote MCP server's). The message arrives marked as sent by this session, never as
the user's words. Without it: `create_trigger` with the target's `persistent_session_id`, then
`fire_trigger`, then `delete_trigger`. `ListAgents` shows nothing and `SendMessage` fails: cloud
sessions are not local peers.

**The trigger route:**
- **Send POKE-ONLY.** Never give the trigger a `cron_expression` or a `run_once_at`: a missed
  delete would then deliver the message again later. The `create_trigger` schema guarantees that a
  poke-only trigger never fires on its own.
- **Read the return value: a send can silently fail.** `fire_trigger` returns `session_id`.
  Delivered means it carries the target's id with its prefix SWAPPED: `session_01ABC` returns
  `cse_01ABC`. **Compare the id after the prefix, never the whole string**, or every success reads
  as a mismatch and re-sends loop. Any other id means a fresh session ran the prompt and nobody
  read it: re-send.
- **Omit `fire_trigger`'s optional `text`**; put everything in the trigger's own prompt. In six
  measured sends, those with `text` were lost and those without it landed.
- A lost send is lost, not delayed. Do not wait for it to turn up.
- The receiving session may run that turn without MCP connector tools: write the prompt so local
  work is still possible.

**Messages between projects:** `.main/PROJECT_MESSAGES.md`; the old page
[`inboxes.md`](inboxes.md) points there too.

---

## Activation Checklist for New Sessions

- [ ] Do **not** subscribe to open PRs as a blanket session-start step — subscription is harness-side on open. The one exception stands: a session TAKING OVER a PR it did not open subscribes explicitly (Automation 5)
- [ ] Read `CLAUDE.md` for full project context

---

## PR Lifecycle and Escalation Rules

Moved to the directives: the superseded-PR handoff comment to `directives/git.md` → *Superseded PRs*, the merge conditions to `directives/test.md` → *CI triage*, the post-merge live check to `directives/global.md` → *Async Operations*, and the automation triggers and always-escalate list to `.main/CODE_RULES.md` section 5. CI triage, including when to trigger `qa-live.yml`: `docs/standards/ci-triage.md`.
