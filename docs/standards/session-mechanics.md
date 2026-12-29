# Session Mechanics

Facts and edge cases behind `directives/global.md` and the `.main/` files. The rules are there.
Read a section when a rule names it.

## Provenance and sinks

*Supports:* `.main/CODE_RULES.md` → *3. Safety in the code*.

- A change that lets someone new write a value re-opens every place that value lands, even where
  no line there changed.

## The scan is a report, not a test

*Supports:* `directives/global.md` → *Parallel Tasking via Subagents*.

- Nothing enforces the scan. Report its result; never grade your own turn.

## Why independence decides

*Supports:* `directives/global.md` → *Parallel Tasking via Subagents*.

- Read-only agent on a tree being edited: reads a mixture of revisions and answers confidently
  wrong, your own work included.
- Test reverts in a shared tree: another run reports a false failure.
- Disjoint files in one tree: the index and HEAD are still shared, so staging and committing stay
  with the orchestrator.

## Wake coverage

*Supports:* `directives/global.md` → *Async Operations*, item 1.

- A cancelled run emits no PR wake, and a wake can be lost: `docs/standards/pr-mechanics.md` → *Wakes that never arrive*.

## The in-flight test

*Supports:* `directives/global.md` → *Async Operations*, item 2.

- Any running job can still be cancelled, so for a run in flight the answer is always yes. "I
  expect this one to pass" is not an answer.

## The settings block nobody noticed

*Supports:* `.main/TOOL_PERMISSIONS.md`.

- A missing `.claude/settings.json` shows only as prompts to the user, so check for it at start.
- On a public repository the outsider-content reads prompt; accepted.
- A session started before a wider allowlist landed keeps prompting until restarted.

## Stale recorded SHAs

*Supports:* `directives/global.md` → *Async Operations*.

- An invented id fails loudly. A superseded one resolves and answers about the wrong commit, with
  no error to catch.

## Mixed edit-and-delete commits

*Supports:* `.main/TOOL_USE.md` → *5. A refused command*.

- `push_files` needs `content` on every entry, so it cannot delete; `delete_file` takes one path
  and commits alone.

## Mappings that look obvious and are wrong

*Supports:* `.main/TOOL_USE.md` → *5. A refused command*.

- `git rm` is not `delete_file`: that commits and pushes at once, alone.
- `git checkout -b` is not `create_branch`: the session stays on its old branch.
- `git merge` is not `merge_pull_request`: that merges the other way.

## The local checkout after an API write

*Supports:* `.main/TOOL_USE.md` → *5. A refused command*.

- `git fetch` moves only `refs/remotes/origin/<branch>`; `HEAD` and the tree stay on the old commit.
- Prove the checkout carries the commit from the repository in front of you: unpushed commits,
  index flags, sparse checkout, refspec and ignored files each break a different check.

## Token cost

*Supports:* `.main/TOKEN_OPTIMIZATION.md`.

- Every call re-reads the whole thread. A cached read costs about 1/40 of a write.
- The cache lapses after an hour idle; the next wake rewrites the thread at full price.
- Compaction resets a thread at about 384k tokens.
