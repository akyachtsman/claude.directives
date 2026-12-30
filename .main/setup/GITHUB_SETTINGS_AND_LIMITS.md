# GitHub settings and API limits

Read section 1 at `cmd env chk` or the first pull request of a session, and section 2 when a GitHub call
is throttled or refused.

## 1. Repository settings to check

- **Every change to a repository's GitHub settings goes through `code.DIR`:** branch rules, access and
  security options. Message it what should change and why. Commits, pull requests and merges are not
  settings.
- Agents cannot change the three below. Deliverable: ONE warning per session, sent to `code.DIR` with the
  settings path; never block work; never re-nag. Check at `cmd env chk` or the first PR.

1. **Allow auto-merge** (`Settings → General → Pull Requests → Allow auto-merge`). Off: the
   agent squash-merges itself once green. Detect: `GET /repos/{owner}/{repo}` →
   `allow_auto_merge`, or `enable_pr_auto_merge` rejected with "Auto-merge is not enabled
   for this repository" (warn, don't retry).
2. **Automatically delete head branches** (same path). Off: warn once. Detect:
   `delete_branch_on_merge`. Don't delete stale branches as a workaround (remote sessions get 403).
3. **Require conversation resolution before merging** (`Settings → Rules → Rulesets →`
   default-branch ruleset `→ Require a pull request before merging → Require conversation
   resolution before merging`). Detect: `GET /repos/{owner}/{repo}/rules/branches/{branch}`
   → `required_review_thread_resolution`. Read fails: report nothing; check threads
   yourself; a blocked merge with all else green means it is on.

## 2. API quota

The daily rules (never poll, the web session's REST routes, when to un-draft):
`directives/git.md` → *GitHub API Quota Economy*.

- Every session in every repo shares one identity's quota (REST 5,000/h personal token,
  15,000 via an Enterprise Cloud GitHub App; GraphQL 5,000/10,000 points); the higher route
  still draws the shared budget. Git transport is free; API and MCP calls are not. One
  repo's polling can starve another's merge.
- **REST and GraphQL are SEPARATE pools.** The MCP mixes them: merge is REST;
  ready-for-review is GraphQL only (`markPullRequestReadyForReview`), so a
  GraphQL-exhausted session can merge a non-draft PR but not un-draft one.
- REST or GraphQL: by route first (`.../ccr/...` is REST), then verb. MCP failures to
  un-draft or read/resolve threads are GraphQL; a 4xx from merge, comment or label
  endpoints is REST.
- **Diagnose from the error text:** `API rate limit already exceeded for user ID …` =
  primary, resets on the rolling hour; **secondary rate limit** named = burst, back off
  minutes. Either is retryable, never a broken repo or permission.

**Rules:**
- **Reads:** small pages (`per_page` 5–10), reuse fetched payloads; throttled: WebFetch
  (unauthenticated).
- **Writes:** batch changes into fewer PRs. Throttled write: ONE check-in sized to the
  rolling hour, never a retry loop or burst; it carries the liveness line (`global.md` →
  *Async Operations*), never a second wake.
- **Stagger heavy sessions across repos**: sequence them within the hour.
- **The user's browser is the unmetered fallback** for a green, gate-clean PR: "Ready for
  review → Squash and merge". GraphQL-only exhaustion: try `.../ccr/ready_for_review`
  first, else the user clicks *Ready for review* and the session merges over REST without
  waiting for the hour.
