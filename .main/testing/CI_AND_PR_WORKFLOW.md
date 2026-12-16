# Independent review of a pull request

The one review rule for every project. A code project's pull request rules are in
[git.md](../../directives/git.md). A project's own checks and change path are in its own
repository. Merging without asking: [GUARDRAILS.md](../GUARDRAILS.md) section 8.

- Every pull request gets an independent review of its exact base and head commits, started
  without asking, before it merges.
- A release to the user that is not a merge (a publish, a deploy, a script handed over to paste)
  gets the same review and checks of the released code before the user gets it. Such a project
  names its release gate in its project files (`.main/PROJECT.md` in its own repository).
- Each project names its reviewer in its entry file.
- The reviewer is independent of the author. It reads the committed diff, never uncommitted files.
- The reviewer only reviews. It never edits files, fixes findings, changes branches or pull
  requests, merges or acts outside the repository.
- A reviewer that is a helper runs on the lowest capable level
  ([TOKEN_OPTIMIZATION.md](../TOKEN_OPTIMIZATION.md)) and reports to the authoring session.
- A new commit needs a new review of the new pair.
- Without an independent review, hand the exact pair to a session that can review it. Never
  self-review and never waive the gate.
