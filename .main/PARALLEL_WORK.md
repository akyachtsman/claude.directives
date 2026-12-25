# Parallel work

Code sessions read this when a task list, an ask or a wait holds work that could run side by side.

## 1. Parallel tasking

The standing rule (scan, report, scope): `directives/global.md` → *Parallel Tasking via Subagents*.

### The moments that pay most
Not exhaustive; an unlisted moment is not exempt.
- Work arrives: scan before the first sub-part starts and before reporting state
  (commonest miss: one request with independent sub-parts).
- Work goes to an external system (PR, review, CI, deploy, migration): the handoff is the trigger.
- A task finishes; sub-parts appear mid-task; a turn ends.

### Plan the list so it can pipeline
- Every task declares `depends:` (task IDs or `none`) at plan time; a sub-part
  found mid-run gets its `depends:` before it launches.
- Block only on a true dependency or a shared-file conflict.
- Batch verification: one suite over independent small tasks.

### Run it
- A launched verification (suite, push, PR, CI, deploy) starts the next ready
  task in the same turn. Results route back by webhook or agent.
- A failed verification becomes the priority; its downstream pauses; independent
  tasks continue. Circuit breakers per `test.md` (3 attempts).
- Loop until drained; all verification green before done (`test.md`).

### Judge candidates by independence, not availability
- **Read-only investigation** (census, audit, "is this true?"): highest yield,
  any number at once. Never aim one at a tree you are editing.
- **Implementation:** an isolated worktree by default.
- **Disjoint files in one tree:** an agent edits only its own files and reads only what
  no other agent writes. Staging, committing, checkout, revert, stash, running the suite:
  the orchestrator's, after collection (`docs/standards/session-mechanics.md` → *Why independence decides*).
- "Nothing here is independent": say it in one line, naming what collides and why.
- Name the real serialiser: one branch or deploy slot limits landing, never starting.
- Aim agents at a seam or class (census every X; audit my own tests), not the latest diff.
- Fan out as parallel background subagents, one tight task each; never spawn one, wait,
  spawn the next. The main session orchestrates and collects every agent before the turn
  ends (`global.md` → *Async Operations*).
- A new process rule states its trigger: an observable event, not "noticing".

## 2. Several asks at once

Tracking and answering each ask: `.main/GLOBAL_INDEX.md` → *Replies*. Running them:
1. Name each ask as a task with `depends:`.
2. Spawn a background subagent for each that shares no files with in-flight work and is
   investigation or authoring of about three or more calls; say exactly what to report.
3. Inline only: cheaper-than-spawn items, commit/push/merge/deploy, database
   writes, anything needing the user mid-flight.
- A mid-turn ask gets one sentence and a slot: spawned, started, or parked with its reason.
- Order: spawn, then inline work, then integrate.
- No turn ends with an ask neither done, running under a named agent, nor parked with its reason.
