# Tools, connectors and the cloud environment

How a session reaches a site, an account or a tool, what it does when a route fails, and the
measured facts about cloud sessions. A project's own tools and secrets are in its own repository.

## 1. Routes, in order

Reach a site or an account by these routes, in order, before asking the user for anything.

1. **Connectors.** Check the live connector list first. A connector that cannot do the step, is
   signed out or holds another account does not cover the task; go on.
2. **The cloud environment,** for what needs no sign-in by the user: web search, public pages and
   interfaces, raw GitHub files and git, the environment's own browser.
3. **Claude browser on Penguin,** for a site that needs the user's sign-in or will not render
   ([PENGUIN_BROWSER.md](PENGUIN_BROWSER.md)).
4. **The user,** in one message that lists each route tried and why it failed, and asks for the
   one smallest step.

- Sign-in codes, identity checks and every action that needs approval still go to the user.
- Never use another route to get around an action that was denied or blocked by a rule.
- Never ask for folder access on the user's device, and never ask the user to install or open
  the Claude desktop app.

## 2. A blocked host

- A host the network refuses is a policy decision. Report it; never route around it.
- Open the next reply with one bold line naming each blocked host and asking the user to add it:
  **Project settings > Cloud environment > the gear beside the selected environment > Network
  access > Allowed domains**, as a star plus the bare domain and the bare domain.
- Go on with the parts that do not need the host. Say which part of the answer depends on it and
  never present an answer built without it as complete.
- When the user says it is added, retry in the same thread. Still blocked: Claude browser.
- The network stays Limited. Never suggest full network access.

## 3. Before a connector write

- Check which account the connector is connected to and confirm it is the one the task is for.
  On a mismatch, stop. Use another account the connector holds, or another route.
- Ask the user to reconnect only when no route works, and say what reconnecting would cut off.

## 4. When an action cannot be performed

- Check each layer: the tool being enabled, the action's permission, the account's role, the
  interface's scopes. After a permission change, refresh or reconnect, then retry once.
- Before retrying a write, check whether the earlier attempt already succeeded.
- Still blocked: name the unavailable action and the access change it needs. No repeated retries
  and no broad permission changes without evidence.

## 5. A refused command

The user works in a browser chat only. Never ask the user to run a terminal command.

| Why it was refused | What it means | What a session may do |
| --- | --- | --- |
| No shell, no terminal, the tool is missing | The mechanism is missing | Use another mechanism that does the same thing |
| The user denied approval | A person decided | Ask, or stop. Never re-run it through another tool |
| A hook blocked it | A guard decided | Fix the cause. The guard's reason holds through every tool |
| Branch protection, policy, permissions | A rule decided | Follow the rule |

- Unsure which row applies: treat it as a decision.
- Report what was tried, never what was inferred. Never say a command was refused unless it was
  run and refused.
- Hand the user a decision, never a keystroke.
- **GitHub without a shell.** One file edited and committed: `create_or_update_file`. Several
  files in one commit: `push_files`. One file deleted in its own commit: `delete_file`. A commit
  that both edits and deletes has no equivalent; do it in a checkout.
- `delete_file` is not `git rm`: it commits and pushes at once. `create_branch` does not move
  the local checkout. `merge_pull_request` merges and publishes the pull request; it is not a
  local merge.
- After a write through the interface, the local checkout does not hold the commit. Fetch it
  before any local work.

## 6. Workarounds before the user

- When a step fails for a technical reason, find another route first: another connector or tool,
  a helper script, another interface, one retry, Claude browser, a different approach.
- Only a step of minimal effort goes to the user: a click or two, a tap on a reconnect card, a
  code the site sent the user.
- A hand-off names each route tried and why it failed, then the one smallest step.
- The same step failing twice: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md) section 5.
- Delete the scratch files and copies this thread made once a later step replaces them, before
  reporting done. Never another thread's files or the user's.

## 7. A tool that stops working

A tool is anything the work runs through. It has stopped working when a step that succeeded
before still fails, or gives a wrong result, after one retry, or fails on and off.

1. The thread that meets the failure asks its coordinator in the same turn for a `deep` thread.
   The brief says what worked and when, what fails now with the exact error, what changed, what
   was tried, and the files and ids. A thread already on level 3 does the analysis itself.
2. The deep thread finds the root cause, fixes it, checks the tool works again, and writes the
   cause and the fix into the tool's home file. It gains no approval by doing so.
3. A workaround only keeps the work moving. It never replaces the analysis, and the same
   workaround is never asked of the user twice.
4. The failure stays open until the tool is checked working or the user accepts its replacement.

## 8. Lists and searches that page

- Follow the next-page token until none comes back.
- A page as large as its page size with no token is cut. Narrow the query and list again.
- A result-count estimate is never a count. Report a cut list as cut; never act on it as whole.

## 9. Browser hand-off with the user

- When the user says they clicked or opened something, or sends a new screenshot, that is the
  current target. Refresh the observed state, find the tab by title and address, and read the
  newest screenshot before relying on older ones.
- Do not reload the page or discard the user's work in progress.
- A screenshot or a reported click is neither proof an action succeeded nor permission for a new
  one.

## 10. Links

Before presenting an email or document with a payment, signing, booking or submission link as
ready: check the destination address is correct and live, and that the clickable link points to
that exact address.

## 11. Scheduled tasks

- A task's prompt is short. It names the rules file of its run and restates no rule a repository
  file holds.
- One recurring task that checks its own dates and switches itself off when done, never several
  one-time reminders.
- A task prompt names the user "the user".
- A fresh-session task's name and prompt cannot be edited: create it again with the same
  schedule and prompt, check it, then remove the old one with the user's yes. Deleting a task
  deletes every thread its runs started; when an old run's thread is still needed, switch the
  task off.
- A task bound to another project's thread cannot be changed or deleted by a session; the user
  does it in claude.ai. A session cannot set a task's connectors; the user adds them.
- A field a tool reads keeps its machine format and is shown to the user in Pacific time.

## 12. Measured facts about cloud sessions

Each fact carries the date it was measured. Re-measure before relying on one in a new container.
A session that finds one wrong corrects it here in the same change.

| Fact | Measured |
| --- | --- |
| Web search runs outside the container and is not subject to its network policy. | 2026-10-12 |
| Web fetch is subject to the network policy. A refused host fails with `getaddrinfo ENOTFOUND`. Confirm with `curl` (a 403 on CONNECT is the policy) or `curl -sS "$HTTPS_PROXY/__agentproxy/status"`. | 2026-10-12 |
| A 403 from a host that is reached may be the site's own bot protection. | 2026-10-12 |
| Running sessions follow a change to the allowed domains within about a minute. | 2026-10-12 |
| Raw GitHub files and git transport work where general web requests do not. | 2026-10-15 |
| An unauthenticated request to a private repository returns 404 even when access exists. | 2026-10-12 |
| Some hosts reset connections from the environment's browser while `curl` succeeds. Use `curl` for content and serve the project locally for a screen check. | 2026-10-08 |
| Launch the browser the project's own Playwright resolves. Never pin a fixed browser path. | 2026-10-08 |
| A browser binary that is present, or an install that exits 0, is not a browser that launches. Run the browser ladder in each new container. | 2026-10-25 |
| A deployed site may be unreachable from a session. Read deploy state from the run's commit and result. | 2026-10-15 |
| The Supabase tool hangs 60 seconds on a `DROP` and applies nothing. Write `ALTER` where it reaches the same end state. Never wrap the `DROP` to get past the refusal. | 2026-10-09 |
| A session cannot open a client session against a Supabase project over the web. Inside the database, `set local role authenticated` with `set local "request.jwt.claims"` does enforce row rules and column grants. | 2026-10-13 |
| Supabase logs: `query_logs` takes ClickHouse SQL over one table, `logs`, filtered by `source`. The window is the last 24 hours at most. | 2026-10-14 |
