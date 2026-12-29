# Independent review of a pull request

The one review rule for every project. A code project's pull request rules are in
[git.md](../../directives/git.md). A project's own checks and change path are in its own
repository. Merging without asking: [GUARDRAILS.md](../GUARDRAILS.md) section 8.

- Every pull request gets an independent review of its exact base and head commits, started
  without asking, before it merges.
- A release to the user that is not a merge (a publish, a deploy, a script handed over to paste)
  gets the same review and checks of the released code before the user gets it. Such a project
  names its release gate in its project files (`.main/PROJECT.md` in its own repository).
- A code project's reviewer: [git.md](../../directives/git.md). Any other project names its
  reviewer in its entry file.
- The reviewer is independent of the author. It reads the committed diff, never uncommitted files.
- The reviewer only reviews. It never edits files, fixes findings, changes branches or pull
  requests, merges or acts outside the repository.
- A reviewer that is a helper runs on the lowest capable level
  ([TOKEN_OPTIMIZATION.md](../TOKEN_OPTIMIZATION.md)) and reports to the authoring session.
- A new commit needs a new review of the new pair.
- Without an independent review, hand the exact pair to a session that can review it. Never
  self-review and never waive the gate: only the user can (below).

## When the user says to skip the review or the pull request

The user's own words to merge without waiting for the review: merge it without asking again. Their
own words to skip the pull request or push straight to `main`: open a pull request anyway, say so,
and merge it the same way once CI is green.

- They waive only the wait for the review, on that pull request only. Green CI on the head, the
  file-list check, the secret stop and every stop in [GUARDRAILS.md](../GUARDRAILS.md) still hold.
- A finding already posted is shown to the user before the merge.
- Tell the user in the same reply that it goes in unreviewed, and record that with the head on the
  pull request.
- After the merge, get the review of the merged head and tell the user the outcome. A real finding
  gets a fix in a new pull request.
