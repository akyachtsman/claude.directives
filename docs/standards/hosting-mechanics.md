# Hosting Mechanics

Facts and edge cases behind `.main/HOSTING.md`. The rules are there. Read a section when a rule
names it.

## Choosing the Pages source

*Supports:* the Pages source is a security decision.

- Branch-source publishes the whole repository, not only the app.
- A public repo's internal-looking files are already public on github.com, so they alone do not
  call for a filtered copy.

## Deny-list, not allow-list

*Supports:* publish a deny-list-filtered copy and check the live URL.

- A deny-list fails when someone adds an internal path and forgets it. The 200/404 check after
  publishing catches that.

## Monitoring after a switch to Actions-source

*Supports:* ADD the deploy workflow's name to `qa-live.yml`'s `workflow_run` trigger.

- `pages-build-deployment` fires only for branch-source builds. A `qa-live.yml` naming only it never
  runs on Actions-source, with no error.

## Keep the existing arms

*Supports:* ADD the name alongside `pages-build-deployment`, never replace it.

- A visibility flip can fire the legacy managed build even on Actions-source, unfiltered, and it can
  finish last. That arm is the only thing watching it.

## Arms are not detection

*Supports:* keeping the arm is not detecting the exposure.

- An unfiltered republish serves the app as 200 and passes the UI suite.
- The job "Deny-listed paths serve 404" in `shared-qa-live.yml` detects it: every
  `.github/pages-deny.txt` entry, plus up to three tracked files under a directory entry, probed
  twice, 30 s apart. `pages-deploy.yml`'s verify job makes the full per-file check after its own deploy.
- Not seen: a flip's build that never completes, and a dropped arm.

## The bound on completed-run watchers

*Supports:* a deploy that hangs is covered by neither the in-run assertions nor the watcher.

- `types: [completed]` fires only on a terminal state. A hang needs a timeout or a staleness check.

## Where these rules came from

An incident that exposed a repo's internal docs, 2026-08-18.
