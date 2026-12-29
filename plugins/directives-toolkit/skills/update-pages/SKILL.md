---
name: update-pages
description: "Use whenever asked to deploy, ship, publish, or push a site change live; to confirm the live site is serving the latest version; or when the site still shows the old version, a change did not go live, or a deploy looks stuck or failed — and automatically whenever an edit touches a Pages-served file or Pages config. Runs the gates, pushes, watches the Pages deploy to a terminal state, reports live/stuck/failed."
phase: ship
---
Drive a GitHub Pages deploy from commit to "live" and report back **proactively**. **"Merged" is not "live": a
Pages change is done only once the deploy reaches a green terminal state and the live URL serves the new content.**

**Apply this automatically whenever a change updates the Pages site**: any edit to a file GitHub Pages serves, to a
build input under the CI-build opt-in (any path matching `BUILD_PATHS` in `qa.yml`), or to the Pages configuration.

Run in order:

1. **Pre-flight (local gate).** Run the validation gates THIS project wires into CI (in `claude.directives`,
   `python3 .github/scripts/run-local-gate.py`), plus
   `npm_config_legacy_peer_deps=true npx html-validate <changed .html>` for any HTML touched. Fix failures before pushing.

2. **Commit, push, merge — then capture the MERGE commit's SHA.** Ship through the PR flow (`git.md` → *PR
   Lifecycle*); never push to the Pages source branch directly.
   - The SHA the deploy must publish is the **squash-merge commit**, never the branch head: the merge result's `sha`,
     the PR's `merge_commit_sha` once `merged` is true, or `git fetch origin main` then `git rev-parse origin/main`.
   - The homepage file is present: branch-source, a root `index.html` (else the site renders `README.md`);
     Actions-source, the published directory's own `index.html` (the caller's `site-dir` after any build).

3. **Identify the deploy workflow; the source decides the step-5 recovery.** "Deploy from a branch" runs as the
   managed **`pages-build-deployment`** workflow, whose RUNS are titled "pages build and deployment": find runs by
   `head_sha` with `event=dynamic` or by `workflow_id`, never by run name. A custom Actions deploy runs as its own
   named workflow. Take the source from the first of these that answers:
   1. **The settings endpoint** (`GET repos/{owner}/{repo}/pages`): `build_type: workflow` is **Actions-source**,
      `legacy` is **branch-source**. A web session's GitHub proxy refuses it.
   2. **The user's reading** of **Settings → Pages → Build and deployment → Source**: "GitHub Actions" or "Deploy
      from a branch".
   3. **The tree, one way only:** a workflow under `.github/workflows/` that runs `actions/deploy-pages` means
      **Actions-source**. Its absence proves nothing: **unknown**.

   Not evidence: a `Build:` bullet in the project's `CLAUDE.md` (`global.md` → *Hosting & Deployment*), or a
   `pages-build-deployment` run. Treat **unknown** as Actions-source for every step-5 decision until the user
   confirms the setting.

4. **Watch to a terminal state — never a blocking or backgrounded sleep.** Find the deploy run whose `head_sha` ==
   the merge commit's SHA and re-check until `status == completed`:
   - github MCP `actions_list` with `method: "list_workflow_runs"` plus `owner`/`repo`, matching on the SHA (no
     filter by event there); or
     `gh api "repos/{owner}/{repo}/actions/runs?head_sha=<sha>&event=dynamic"` (drop `&event=dynamic` for a custom
     Actions deploy and match its workflow). `gh run list` is not available in a web session.
   - Schedule the next check with `send_later` (`global.md` → *Async Operations*), or `ScheduleWakeup` where a session
     has that instead; verify which exists.

5. **Stuck detection.** No run for the merge commit's SHA within ~2 minutes of the merge (check first that it IS the
   merge commit): the deploy is not auto-firing. By source (step 3):
   - **Branch-source, confirmed** (never on an unknown source): a **human action you cannot do**. Message the user
     the exact fix, then keep watching for the new run:
     > **Settings → Pages → Build and deployment → Source "Deploy from a branch"**
     > → set **Branch: None** → **Save** → set back to **Branch: `main`,
     > Folder: `/ (root)`** → **Save**.
     > (Re-saving the *same* value is a no-op.)
   - **Actions-source.** Start a NEW run of the deploy workflow on `main`; never touch the source setting, and never
     re-run an older run (it republishes stale code).
     - Declares `workflow_dispatch`: dispatch it
       (`gh api -X POST repos/{owner}/{repo}/actions/workflows/<file>/dispatches -f ref=main`, or **Run workflow** in
       the Actions tab), then watch for a run whose `head_sha` is `git rev-parse origin/main` after a fresh fetch.
     - Doesn't: add the trigger through the PR flow (`templates/workflows/pages-deploy.yml` ships it), then dispatch
       it on `main` as soon as that merges. Do not count on the merge push to deploy (a `paths:` filter may skip it).
     - Reads its input from its trigger (`github.event.workflow_run.*`): dispatch the workflow that produces that
       input instead, or make the deploy safe for a dispatch event first.
   - **Unknown source:** ask the user what Settings → Pages → Source shows before recommending anything; until they
     answer, only the Actions-source recovery is on offer.
     ⚠️ **Never recommend "Deploy from a branch" here, not even briefly as a toggle**: branch-source publishes the
     whole repository, deny-listed paths included.

6. **Report proactively on the terminal state**: a message, or a tool that pushes to the user's phone
   (`SendUserFile` with `status: proactive`, or a push-notification tool) where this session's tool list has one. On a
   successful build, do step 7's cache-busted fetch FIRST.
   - **SUCCESS** (the fetch served the new content): `✅ Deployed <short-sha> — live at <pages-url>`. Warn that `/` can
     stay CDN-cached for up to ~10 min; verify *now* via `<pages-url>/index.html?v=<timestamp>` or an incognito window.
   - **BUILD SUCCEEDED, PAGE NOT FETCHED** (the fetch failed or was blocked; never the SUCCESS line):
     `⚠️ Merged <short-sha>, live unverified — build succeeded (<run-url>); <pages-url> could not be fetched from this session`.
   - **BUILD SUCCEEDED, SITE STILL STALE** (the fetch served the previous content):
     `⚠️ Built <short-sha> (<run-url>), but <pages-url> still serves the previous version`. Re-fetch cache-busted on a
     check-in for up to ~10 min; still stale, recover per step 5.
   - **FAILURE:** `❌ Pages build failed for <short-sha> — <run-url>`, with the failing step summarized. The site is
     **stale**, not done.
     - *Managed* deploy failing with **"Deployment failed, try again later."**: transient; **re-run it** via the
       Actions API and watch it. After a few failed attempts, treat it as broken.
     - Actions-source: never re-run; dispatch a NEW run of the deploy workflow on `main` (step 5), never
       `pages-build-deployment`.

7. **Verification caveat.** A deploy is done only once the deployed asset is fetched **cache-busted** and serves the
   new content (`global.md` → *Async Operations*). Page cannot be fetched from this session (403 "Host not in
   allowlist"): fall back to the build's `head_sha` + `conclusion` via the Actions API, confirm the intended files with
   `git show <sha>:<path>`, and report **"Merged, live unverified"** above a WORKING line, never MERGED, saying why.
   A clean-cache render does **not** reproduce a **returning visitor's** cached state (see below).

## Gotchas this skill exists to catch
- **Live site shows `README.md`** → no `index.html` in the *published* snapshot (or cache). Check the deployed SHA.
- **Pushes produce no builds** → stuck pipeline → step 5.
- **Same old page after a successful deploy** → browser/CDN cache → `?v=` or incognito (step 6).
- **A green build for the wrong SHA** → `head_sha` must match the merge commit from step 2.
- **A healthy deploy that looks stuck** → the watch is on the branch head. Watch the merge commit (step 2).
- **Returning visitors get a broken layout after a deploy** → **all render-blocking CSS + JS must use the same
  cache-busting scheme**; bump every render-blocking asset together.
