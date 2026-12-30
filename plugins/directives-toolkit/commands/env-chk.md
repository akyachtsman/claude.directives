---
description: "Session readiness — git health, CI status, validation gates, directive freshness, skill shadowing, tool inventory, and repo-scope verification."
phase: cross-cutting
---

In this command, the project's `CLAUDE.md` means `CLAUDE.md`, the project index and the files it names for every start (`.main/REPO_RULES.md` section 10). Read another `.main/` file only when a step names it.

Readiness check with one pass/fail verdict. Read-only: modify no repository file; a scratch file goes
outside every checkout. Execute in order:

1. **Context.** Read `CLAUDE.md` and the README; summarize the project's state.
2. **Branch and git health.** The current branch against the branch policy, uncommitted changes, merge
   conflicts with the default branch. Flag orphaned background tasks: a `sleep` or poll "running" with no
   live process (`global.md` → *Async Operations*).
3. **CI & deploy status.** The latest failed CI, deploy and `qa-live.yml` runs on the default branch, and
   open PRs with unresolved findings.
   - `git.md` → *Repo-settings preflight (warn once per session)*, all THREE settings:
     `allow_auto_merge` and `delete_branch_on_merge` (`gh api repos/{owner}/{repo}`),
     `required_review_thread_resolution` (`gh api repos/{owner}/{repo}/rules/branches/<default branch>`).
     Off: warn once with the exact path. Read refused: NOT READ, never on or off.
   - The live site serves the latest commit: the deploy run's `head_sha` and `conclusion` against
     `git rev-parse origin/main`, never the session's `HEAD`. Report the live URL and last deploy time. A
     live-URL 200 only where the network policy allows that host.
4. **Validation gates.** Run the "Required Commands" (`.main/PROJECT.md`, or CLAUDE.md in a project not
   yet split) and report results.
5. **Callers.** `qa.yml` and `qa-live.yml` exist on the default branch; a missing one is added from
   `templates/workflows/`. In claude.directives only `qa.yml` is expected.
6. **Directive freshness.** Fetch each directive URL in CLAUDE.md to a scratch file, never into context.
   Report: reachable or 404 (then the git copy, `global.md` → *Session Start* step 1, and which copy was
   used); any upstream directive not imported; whether its sha256 differs from the
   `.claude/directive-sync.json` snapshot. No snapshot: report "no baseline", create none.

   **Staleness alarm:** compare `.upstream.sha` in `.claude/directive-sync.json` with
   `git ls-remote https://github.com/akyachtsman/claude.directives.git refs/heads/main`, never
   `api.github.com` or `gh api`. Different or no stamp: a ⚠️ finding. A stamp that trails HEAD only by the
   commits that recorded the stamp itself is current.
   - Classify the delta only in a session scoped to claude.directives: `git fetch origin main`, then
     `git diff --name-only <stamp-sha>..<live-sha> | cut -d/ -f1 | sort -u` against the SHA `ls-remote`
     returned, guarded as `cmd refresh repo` Phase 2 says. Elsewhere, or with the object missing, report it
     **uncategorised** and point at `MAINTAIN-REPO-USER-INSTRUCTIONS.md` → *Propagation Matrix* (name it,
     do not read it). Never clone the repo to classify.
   - `.main/`, `directives/`: fetched live; mid-session, re-read the ones in use.
   - `templates/`: installed copies may be stale → run `cmd refresh repo`, only on the USER's own ask
     (`.main/COMMANDS.md` → *Commands only the user starts*). Give the step: send `cmd refresh repo` in
     this session or thread.
   - `plugins/`: the installed toolkit is behind; `cmd refresh repo` can't fix it. Report whether it updates itself:
     ```bash
     [ "${CLAUDE_CODE_REMOTE:-}" = true ] \
       && [ -x .claude/hooks/session-start.sh ] \
       && bash "${CLAUDE_PLUGIN_ROOT}/scripts/session-start-registered.sh" \
       && echo "self-updating" || echo "needs remediation"
     ```
     - CLI/desktop: the first condition is false by design; run `scripts/install-toolkit.sh` there.
     - Self-updating: prescribe nothing.
     - Otherwise name the failed condition (absent, unregistered, non-executable) and offer
       `cmd refresh repo`, a forced environment cache rebuild
       (`NEW-REPO-USER-INSTRUCTIONS.md` → *Step 0 — One-time: turn the toolkit on (you may already be done)*, "Force a toolkit update"; name it, do not read it), or the ~weekly expiry.
   - `docs/` only: informational.

   **Permission allowlist present?** On EVERY run:
   ```bash
   bash "${CLAUDE_PLUGIN_ROOT}/scripts/allowlist-check.sh"
   ```
   Report the verdict line and each entry not pre-approved (`missing`, or held under `ask` or `deny`). A
   missing file pre-approves nothing; `PARTIAL` only what `allow` lists. Remedy: one small PR with the
   current `templates/claude-settings.json` → `permissions` block verbatim; it takes effect from the NEXT
   session.
7. **Skill shadowing.** List `~/.claude/skills/` against the installed toolkit's commands and skills. Per
   collision: both line counts and any current rule the personal copy contradicts. Removing one is the
   user's action in their Claude account; report and stop. None: pass.
8. **Connectors & tools.** Discover values LIVE. For the repo-scope limit, run the `scope-chk`
   verification: whether `add_repo` / `list_repos` exist (ToolSearch), and the session's true actionable
   scope. Verify any other uncertain tool the same way. Report in exactly this layout:

   ## Connectors (MCP servers)
   - **<Name>** — <one-line scope/role>

   ## Built-in tools
   `Tool` · `Tool` · …

   ## Deferred (via ToolSearch)
   `Tool` · `Tool` · …

   ## Sub-agents (via Agent)
   `agent` · `agent` · …

   ## Limits
   - <key access limit>

Output a compact checklist, a checkmark or X per item for steps 1–7, then a one-line "ready / not ready"
verdict with any actions needed, then the step-8 inventory (reference, not pass/fail).

The message still ends with the status line: the shared `.main/GLOBAL_INDEX.md` → *Replies*.
