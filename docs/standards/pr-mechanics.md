# PR Mechanics

Facts and edge cases behind `git.md` → *PR Lifecycle*. The rules are there. Read a section when a
rule names it.

## Wakes that never arrive

*Supports:* arm a check-in for any outcome that can end without a wake.

Known cases, never a complete list:
- **A cancelled run**, ordinary `pull_request` CI included. The `check_suite.completed` wake also
  leaves out suites with no runs, this App's own suites and legacy commit statuses.
- **A lost delivery.**

## Exits from the verdict gate

*Supports:* every exit from the Codex verdict gate stays reachable, and none clears the gate silently.

- The exits and what each needs: `git.md` → *PR Lifecycle*. Apply the *unreachable-review test*,
  never a copied list of cases.
- Ladder: nothing from Codex **names** the current head. A bare 👍 is its trigger, never its proof.
- *Unavailable*: no review can be obtained at all.
- Outage: the request could not be made or accepted. Accepted and then silent is not an outage.

## Reading reactions

*Supports:* a bare 👍 never clears the gate from the embedded summary.

- **Embedded summary:** `issue_read` → `get`, with the PR number. Counts per emoji only, no author
  and no time. `pull_request_read` → `get` has no `reactions` field; `issue_read` → `get_labels`
  fails on a PR number.
- 👀 = started. Read the per-emoji counts, never `total_count`.
- `"+1": 0` means pending only after you checked for a SHA-bearing response.
- **Reaction list:** `GET /repos/{owner}/{repo}/issues/{number}/reactions` returns `user` and
  `created_at`. Whether a session can reach it varies: try it.
- It clears the gate only when both hold:
  1. push → review request → Codex's own reaction, each strictly after the last;
  2. every earlier request already has a SHA-bearing response on record.
- One user holds one reaction of each type, so a second clean pass adds no new 👍.

## The reaction ladder

*Supports:* the clean-round exit, used only when nothing from Codex names the current head.

- First look for a comment or an inline review-thread reply naming the current head.
- Judge by the current head, never by "both lists are empty".
- Rungs:
  1. **Reaction list:** the two conditions in → *Reading reactions*.
  2. **Ask, don't re-review:** the answer is a comment with an author and a time. Untested as of
     2026-08-23; record the first outcome.
  3. **A fresh reviewer, never the reaction:** always reachable.

## Codex delivery forms

*Supports:* a clean verdict can arrive as a comment, an inline reply or a reaction.

- Never rely on Codex's own text that a clean round only reacts. A clean comment reads *"Codex
  Review: Didn't find any major issues"* and may open with `<!-- codex-review-receipt:v1 -->`.
- Never request another review because the review list is empty.

## Stale SHAs in wakes and records

*Supports:* a `check_suite.completed` wake is a prompt to look, never evidence about the current head.

- On a PR under active push the wake's `head_sha` is often already replaced. It resolves without an
  error and answers about the wrong commit.

## Review metering

*Supports:* Codex reviews are metered per request, not per push.

- Toggling a draft ready spends a review each time while the account trigger is "On PR open".
- The account setting "On every push" spends one per commit and cannot be seen from the repo.

## Review triggers

*Supports:* ready-for-review fires sometimes; learn the repo's rate and re-test it.

- Measured 2026-08-22/23: 5 of 7 un-drafts fired here in about 3 to 4 minutes, 1 of 4 in another
  repo; an explicit `@codex review` answered in about 2.5 minutes in both.
