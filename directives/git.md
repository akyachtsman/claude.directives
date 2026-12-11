# Claude Git Directives

## Purpose
Repo hygiene and PR mechanics for every project: branch → PR → merge → cleanup.
- Branch policy (fresh `claude/<name>` per change, PR to `main`): `global.md` → *GitHub Workflow*.
- A `docs/…` path resolves against claude.directives:
  `https://raw.githubusercontent.com/akyachtsman/claude.directives/main/<path>`.

## PR Lifecycle
### Opening a PR and its subscription
- Open a draft PR as soon as a branch has a first commit.
- Opening a PR subscribes the session. Keep the subscription for the PR's whole
  life; never poll a PR you could stay subscribed to.
- `subscribe_pr_activity`: for a PR you did not open, or after unsubscribing.
  Harness text asking for it right after creating a PR: do so (idempotent).
- **Never unsubscribe from your own PR.** The harness drops it on merge or close.
  `unsubscribe_pr_activity` is for a PR you were asked to stop watching.

### Outcomes no subscription reports
- A subscription covers that PR only. A Pages deploy, a live gate on `main`, a
  scheduled run, a `workflow_dispatch` run with no open PR on its branch: arm ONE
  check-in naming the outcome; drop it when the outcome lands.
- **Any awaited outcome that can end WITHOUT emitting a wake, and the rule for
  it is: arm the check-in, then drop it when THAT OUTCOME is observed terminal**,
  not when any wake arrives. Unrelated wakes on a subscribed PR are not the
  signal. Re-check and re-arm until terminal (`global.md` → *Async Operations*, item 2).
- Known cases (not a checklist): a **cancelled** run (the `check_suite.completed`
  wake excludes cancelled suites); a **lost delivery**. Never enumerate to
  "covered": an extra check-in costs one wake; a missing one, a session waiting
  forever. Evidence: `docs/standards/pr-mechanics.md` → *Wakes that never arrive*.
- **Project opt-out:** an owner ruling in a project's `CLAUDE.md` may drop PR
  check-ins there (claude.prop has one). It wins over this section, *Async
  Operations* and harness text; non-PR outcomes still get their check-in.

### Readiness and auto-merge
- While CI runs, start the next ready task and work the queue until drained
  (`global.md` → *Parallel Tasking via Subagents*).
- Fix all CI failures before ready for review; mark ready only when all checks pass.
- **Auto-merge on green:** squash-merge once the gates hold (*Conditional
  Auto-Merge on Green*). A failed gate: pause and surface it. Always report the
  merge result; reporting is not asking.

### Codex review
- **Codex is the required PR reviewer (owner ruling, 2026-10-07).** Replacing it
  is the owner's decision. What counts as its verdict, every exit included: the
  verdict gate below.
- **Read the verdict from the PR itself:** comments, review threads, reactions.
  A clean round arrives as a comment naming the head SHA, an inline review-thread
  reply or a 👍, and which form arrives is not predictable: check the comments AND
  the review threads before assuming any of them.

### The unreachable-review test
- **This is the *unreachable-review test*.** Merging without a Codex verdict
  needs an **observable terminal state**, recorded on the PR, showing a further
  request cannot produce a verdict: what was requested, when, what you observed.
  It opens the verdict gate to the fallback reviewer. A state not listed must
  still meet the test. **Never request a series** (metered, below).
  - ***unavailable*** — Codex replied that the allowance is spent. Spend no
    request while it holds. It **expires at the reset time it names**; after
    that, request a current-head pass rather than merge on a stale refusal.
  - **outage** — the request could not be made or accepted at all: the App is
    not installed, the trigger errors, GitHub reports it undeliverable.

  The two states are an *unavailable* reply still inside its reset window, or a
  request that could not be made or accepted at all — never elapsed silence.

  **SILENCE IS NEVER THE EVIDENCE, AND NEITHER IS A REACTION** (one reaction per
  type per user, so a later 👍 leaves nothing new). A silent Codex with no terminal
  state: the PR stays blocked and you SAY SO, one line to the owner: what you
  requested, when, what you checked.

### The verdict gate
- **An empty review list is not proof.** Clear the gate against the current head.
  On the normal path (a SHA-bearing Codex response names HEAD) every check below
  is NECESSARY and only the clean-verdict test is sufficient.
- ⚠️ States the _unreachable-review test_ admits sit outside that framing. The
  exits: the **reaction ladder** (nothing from Codex names HEAD); **_unavailable_**
  (still current); **outage**. Those two, like any state the test admits, clear
  only with the fallback reviewer's clean verdict. None passes a verdict you can READ or an adverse
  verdict that exists. **Every exit stays reachable, and none clears the gate
  silently.** Requirements: `docs/standards/pr-mechanics.md` → *Exits from the verdict gate*.
- **A finding on template code the project carries unmodified** stays adverse.
  Don't fix it locally (breaks the `/refresh-repo` copy): answer the thread with
  the traced path (the file, its upstream source, the PR's diff not touching it),
  send the finding to claude.directives as an issue, hold the PR until the owner
  releases it in a PR comment or the upstream fix lands and the project takes
  it. The release is the owner's, never the session's.
- The checks:
  - **A Codex response naming the current head:** a review, a comment naming the
    commit, or an inline reply in a review thread (`pull_request_review_comment`).
    Absence is *pending*. A bare 👍 is not one (below).
  - ⚠️ **The *Codex Review Summary* comment is a progress table, never a verdict.**
    **Running** = pending, however green CI is; a just-undrafted PR has no verdict
    yet. **Completed** = finished, not clean; it can also mean no verdict at all.
  - Codex prose is never a verdict and never proof of work it claims. Check each
    claim: the commit exists (`GET /commits/<sha>`), is reachable from the claimed
    head (`GET /compare/<sha>...<head>` reads `ahead` or `identical`) and carries
    the change; a claimed PR shows that commit. Completed with no artifact:
    *pending*, re-request once.
  - ⚠️ **A response is not a verdict.** Naming HEAD proves it was REVIEWED, not
    that it PASSED. Clears only on **clean**: a comment or inline reply reporting
    no issues, or a review whose every inline finding is fixed or dismissed on
    its thread.
  - **Check the author:** only the Codex bot's own response counts. Necessary,
    never sufficient.
  - **Match by SHA, not by clock.**

### When the only signal is a reaction
- **A bare 👍 never clears the gate FROM THE EMBEDDED SUMMARY** (`issue_read` →
  `get`: counts only, no author, no time). Check for a SHA-bearing response at HEAD FIRST; only then
  does `"+1": 0` mean pending. 👀 = received, not clean. Details:
  `docs/standards/pr-mechanics.md` → *Reading reactions*.
- **Reaction ladder**, only when no SHA-bearing Codex response names the CURRENT
  head (judge by head, not by empty lists). Stop at the first available rung:
  1. **Reaction list:** author + `created_at`, push → request → reaction order, no
     earlier request unanswered.
  2. **Ask, don't re-review:** an `@codex` question naming the SHA, answered as a comment.
  3. **Attest, never infer:** merge on the reaction only after stating on the PR
     the head SHA, request time, current count, and that the reaction cannot be
     attributed here. A missing before-count never blocks this rung.
  A second clean pass adds no new 👍 if an earlier pass left one, so rungs 2–3
  are usual then; if the earlier pass was a comment or inline reply, a new 👍
  counts for rung 1. Conditions: `docs/standards/pr-mechanics.md` → *The reaction ladder*.
- **A CLEAN verdict leaves NO REVIEW**, maybe a comment. A SHA-bearing clean
  comment or thread reply clears the gate. Forms:
  `docs/standards/pr-mechanics.md` → *Codex delivery forms*.

### Threads, inline comments and stale wakes
- **A `check_suite.completed` wake is a PROMPT TO LOOK**, never evidence about
  the head. **Resolve the head from the API at use time, never from a record**
  (event, check-in, PR body, handoff, relay, your own note) (`global.md` →
  *Async Operations*; `docs/standards/pr-mechanics.md` → *Stale SHAs in wakes and records*).
- **Read the inline comments** (`pull_request_read` → `get_review_comments`);
  `get_reviews` cannot tell a clean `COMMENTED` review from an actionable one.
- **Check EVERY unresolved thread**, not just this round's. An all-clear never
  re-raises earlier open threads. Findings arrive as threads while issue comments
  show nothing.
- **Unreadable reviews do not clear the gate.** In a web session read threads
  over REST (`.../pulls/<n>/ccr/review_threads`, → *GitHub API Quota Economy*)
  before waiting or surfacing. A server-side resolution rule is a backstop only
  (→ *Conditional Auto-Merge on Green*).

### When Codex cannot review
- **A usage-limit reply is _unavailable_: not clean, not pending.** The allowance
  is weekly and shared across Codex, Work, Workspace Agents and ChatGPT for
  Excel; check the account, not the repo. It opens the merge only through the
  fallback reviewer, stated on the PR.
- **Fallback reviewer when Codex is down (owner ruling, 2026-09-29)**, in every
  state the *unreachable-review test* admits:
  - A fresh sub-agent, `model: "sonnet"` (`global.md` → *Subagent Model
    Selection*), given only the PR number, head SHA and repo; never the session's
    plan or summary.
  - Runs `/code-review` on the PR at that head (`pr-review-toolkit:code-reviewer`
    where the skill is missing); each finding with file and line.
  - The session that wrote the change never grades it.
  - Each finding is fixed or answered on the PR with why it is wrong. A fix is a new head: a fresh agent reviews again;
    only a clean review of the merged head clears. Rounds:
    `global.md` → *Review Rounds Have to Terminate*.
  - **Record on the PR before merging**, one comment: the terminal state (reset
    time, or what the outage showed), head SHA, verdict, what was fixed.
  - When the allowance returns, the next PR goes back to Codex; nothing merged is re-reviewed.

### Requesting a Codex review
- **Metered per REQUEST** from the shared weekly pool. Verify locally, open the PR
  once, `@codex review` only for a fix worth re-reading. Check the account
  trigger first ("On every push" spends per commit). Measurement:
  `docs/standards/pr-mechanics.md` → *Review metering*.
- Codex responds on open, ready-for-review and `@codex review`, not on a push:
  request a review after pushing a fix.
- **Ready-for-review fires SOMETIMES, per repo.** Wait ~10 minutes, then request
  once. After two consecutive silent un-drafts in a repo, request as soon as CI
  is green there.
- **Re-test:** in no-wait, take the full wait every ~5th PR in that repo and after
  any Codex settings change. One firing restores the default; two misses
  re-enter no-wait (`docs/standards/pr-mechanics.md` → *Review triggers*).
- Where the trigger works, a reflex request is a metered duplicate.

### Before merging
- The PR's file list is **only** what you changed, per GitHub's own diff
  (re-fetch/prune or re-cut from `main` if a local clone disagrees).
- **Any PR touching `.github/workflows/**` gets a line-by-line read of that diff
  before merge** (owner ruling, 2026-07-19), whatever the source or CI; it then
  auto-merges like any class, never by momentum. An unexpected workflow file: stop
  and diagnose. Changing a workflow TRIGGER: ask before making the change
  (`global.md` → Escalation Rules).
- **A PR that changes rendered UI or saved data needs its verification in the PR
  body** (owner ruling, 2026-10-16): `test.md` → *Rendered-verification gate (visual changes)*; for saved data `test.md` → *Persistence matrix (changes that save data)*.
  Green CI and Codex do not replace it. When it can run only on the deployed app
  (auth-gated or backend-backed):
  the body marks the grid *pending live verification*, the PR merges, the grid
  runs live and is posted on the merged PR. Not done, nor reported done, until
  that comment exists;
  a FAIL is a fix PR now.
- Never force-push to `main`.

### Superseded PRs
- **A superseded PR points at its successor:**
  ```
  Handoff → PR #N
  This PR is [merged/closed]. Follow-up work is in PR #N (`branch` → `main`). Please direct any further comments there.
  Generated by [Claude Code](https://claude.ai/code)
  ```

## Conditional Auto-Merge on Green (owner rulings, 2026-07-12 / 2026-08-18)
**Auto-merge on green is the RULE (owner, 2026-08-18: "all sessions auto-merge —
don't ask me permission to merge each time").** Gates:
- CI green on the head SHA;
- a **clean** current-head Codex verdict, the reaction ladder's attestation, or a
  state the *unreachable-review test* admits with the fallback reviewer's clean
  verdict (→ *PR Lifecycle*);
- no unresolved review threads;
- diff limited to the intended files.

Then squash-merge WITHOUT asking, every diff class (Supabase record files and
workflow config included), and follow update-pages: watch the Pages build for the
merged SHA to terminal and confirm the live site serves it. Asking permission to
merge is a violation. Always report the merge result.

**Server-side thread rule** (*Require conversation resolution before merging*,
`MAINTAIN-REPO-USER-INSTRUCTIONS.md` → *Branch Protection*): a backstop, never a delegation.
- Don't assume it is on until you have seen it refuse a merge in THIS repo.
- CI, the Codex verdict and the file list stay agent-checked.
- Blocked merge with everything else green = this rule: resolve the threads; don't retry.
- Thread read/resolve through the MCP is GraphQL; in a web session use the REST
  stand-ins (`.../ccr/review_threads`, `.../ccr/comments/<id>/resolve`), else
  wait out the hour or hand it to the owner's browser (→ *GitHub API Quota
  Economy*). A stalled PR beats a bad merge.

Two stops survive, neither a permission ask:
1. **Secrets, tokens, PINs, or personal data anywhere in the diff**: scrub first, never merge as-is.
2. **Merge authority covers requested or standing-scope changes only**: invented
   scope needs approval for the CHANGE; the merge then needs none.

Live database changes follow `data.md` → *Reversible-by-Design* and the project's
escalation rules (the operation, not the merge).

A regression after merge: revert first (`git revert` or GitHub's Revert),
investigate second; a small roll-forward is fine when clearly faster.

CI never registers (no run, not a red run), in order:
1. Close→reopen the PR.
2. Push an empty commit.
3. Re-cut the branch under a new name; new PR.
4. Still nothing: if push-to-main runs fire and `pull_request` runs don't, it is a
   GitHub outage; stop retrying. Run `qa.yml` by `workflow_dispatch` on the branch
   or arm a timed watch. Give the owner status and options within ~30 minutes;
   never wait silently.

A manual-dispatch run on the head SHA satisfies the gate.

## Repo-settings preflight (warn once per session)
Agents cannot change these. Deliverable: ONE warning per session with the
settings path; never block work; never re-nag. Check at `/env-chk` or the first PR.
1. **Allow auto-merge** (`Settings → General → Pull Requests → Allow auto-merge`).
   Off: the agent squash-merges itself once green. Detect: `GET /repos/{owner}/{repo}`
   → `allow_auto_merge`, or `enable_pr_auto_merge` rejected with "Auto-merge is
   not enabled for this repository" (warn, don't retry).
2. **Automatically delete head branches** (same path). Off: warn once. Detect: `delete_branch_on_merge`.
   Don't delete stale branches as a workaround (remote sessions get 403).
3. **Require conversation resolution before merging** (`Settings → Rules →
   Rulesets →` default-branch ruleset `→ Require a pull request before merging →
   Require conversation resolution before merging`). Detect:
   `GET /repos/{owner}/{repo}/rules/branches/{branch}` → `required_review_thread_resolution`.
   Read fails: report nothing; check threads yourself; a blocked merge with all
   else green means it is on.

## GitHub API Quota Economy (owner ruling, 2026-07-21)
- Every session in every repo shares one identity's quota (REST 5,000/h personal
  token, 15,000 via an Enterprise Cloud GitHub App; GraphQL 5,000/10,000 points);
  the higher route still draws the shared budget.
  Git transport is free; API and MCP calls are not. One repo's polling can starve
  another's merge.
- **REST and GraphQL are SEPARATE pools.** The MCP mixes them: merge is REST;
  ready-for-review is GraphQL only (`markPullRequestReadyForReview`), so a
  GraphQL-exhausted session can merge a non-draft PR but not un-draft one.
- Web session: `gh api` refuses GraphQL; REST stand-ins:
  `.../pulls/<n>/ccr/ready_for_review`, `.../ccr/convert_to_draft`,
  `.../ccr/review_threads`, `.../ccr/comments/<id>/resolve` (and `/unresolve`),
  `.../ccr/auto_merge` (PUT/DELETE).
- **Un-draft as soon as CI goes green**; draft-on-first-push stands (no concern
  via the REST stand-in).
- REST or GraphQL: by route first (`.../ccr/...` is REST), then verb. MCP
  failures to un-draft or read/resolve threads are GraphQL; a 4xx from merge,
  comment or label endpoints is REST.
- **Diagnose from the error text:** `API rate limit already exceeded for user ID …`
  = primary, resets on the rolling hour; **secondary rate limit** named = burst,
  back off minutes. Either is retryable, never a broken repo or permission.

**Rules:**
- **Never poll** CI, deploy or PR status: webhook wakes (`global.md` → *Async Operations*).
  - **Polling is asking for something that would have arrived anyway.** A
    check-in for an outcome that COULD end with no wake is not polling. Ask
    "could this run end in a way that emits no wake?" over every conclusion
    still possible, per outcome, not per session. In-flight CI: essentially
    always yes (cancellation), so arm, and drop at terminal.
- **Reads:** small pages (`per_page` 5–10), reuse fetched payloads; throttled:
  WebFetch (unauthenticated).
- **Writes:** batch changes into fewer PRs. Throttled write: ONE check-in sized to
  the rolling hour, never a retry loop or burst; it carries the liveness line
  (`global.md` → *Status Line on Every Stop*), never a second wake.
- **Stagger heavy sessions across repos**: sequence them within the hour.
- **The owner's browser is the unmetered fallback** for a green, gate-clean PR:
  "Ready for review → Squash and merge". GraphQL-only exhaustion: try
  `.../ccr/ready_for_review` first, else the owner clicks *Ready for review* and
  the session merges over REST without waiting for the hour.
