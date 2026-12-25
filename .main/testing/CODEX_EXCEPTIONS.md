# When Codex gives no plain verdict

Read this when a Codex reaction is the only signal, when no Codex response names the current head, or
when Codex cannot review (allowance spent, or an outage). The gate itself:
`directives/git.md` → *The verdict gate*.

## When the only signal is a reaction

- **A bare 👍 never clears the gate FROM THE EMBEDDED SUMMARY** (`issue_read` → `get`:
  counts only, no author, no time). Check for a SHA-bearing response at HEAD FIRST; only
  then does `"+1": 0` mean pending. 👀 = received, not clean. Details:
  `docs/standards/pr-mechanics.md` → *Reading reactions*.
- **Reaction ladder**, only when no SHA-bearing Codex response names the CURRENT head
  (judge by head, not by empty lists). Stop at the first available rung:
  1. **Reaction list:** author + `created_at`, push → request → reaction order, no earlier
     request unanswered.
  2. **Ask, don't re-review:** an `@codex` question naming the SHA, answered as a comment.
  3. **A fresh reviewer, never the reaction:** when a 👍 cannot be tied to the current head,
     the fallback reviewer (below) checks that head before the merge.
  A second clean pass adds no new 👍 if an earlier pass left one, so rungs 2–3 are usual
  then; if the earlier pass was a comment or inline reply, a new 👍 counts for rung 1.
  Conditions: `docs/standards/pr-mechanics.md` → *The reaction ladder*.

## When Codex cannot review

- **A usage-limit reply is _unavailable_: not clean, not pending.** The allowance is weekly
  and shared across Codex, Work, Workspace Agents and ChatGPT for Excel; check the account,
  not the repo. It opens the merge only through the fallback reviewer, stated on the PR.
- **Fallback reviewer when Codex is down**, in every state the *unreachable-review test* admits,
  and on rung 3 of the reaction ladder:
  - A fresh sub-agent on level 1 (`.main/TOKEN_OPTIMIZATION.md` section 4), given only the
    PR number, head SHA and repo; never the session's plan or summary.
  - Runs `/code-review` on the PR at that head (`pr-review-toolkit:code-reviewer` where the
    skill is missing); each finding with file and line.
  - The session that wrote the change never grades it.
  - Each finding is fixed or answered on the PR with why it is wrong. A fix is a new head:
    a fresh agent reviews again; only a clean review of the merged head clears. Rounds:
    `.main/REVIEW_ROUNDS.md`. The reviewer only reviews (`.main/testing/CI_AND_PR_WORKFLOW.md`).
  - **Record on the PR before merging**, one comment: the terminal state (reset time, or
    what the outage showed) or, on rung 3, that the 👍 cannot be tied to the head; head SHA, verdict, what was fixed.
  - When the allowance returns, the next PR goes back to Codex; nothing merged is re-reviewed.
