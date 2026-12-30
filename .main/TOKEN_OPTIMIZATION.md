# Token optimization

Every token and model rule, for every project. The model for each level and its price are in
[MODEL_NAMES.md](../.claude/MODEL_NAMES.md) only. Rules name levels, never models.

## 1. Thread cost rules

- A scheduled run writes its record to a file that later runs read. It wakes a standing thread
  only when it pushed something or needs the user. Recurring level-2 work is the one exception
  ([MODEL_NAMES.md](../.claude/MODEL_NAMES.md)): keep it weekly or rarer.
- A reviewer starts fresh for each review; never resume one. Resume a helper only if its
  last request was under an hour ago and its history is still needed. Otherwise start fresh. Which
  thread takes new work: [THREADS.md](THREADS.md).
- Above about 250k tokens: batch steps, skip calls that add nothing, start a long new job in a
  fresh thread. Swap a standing thread only at a cold wake above about 250k tokens, with the user's
  yes; never on a schedule.
- Keep startup files within budget ([TOKEN_CHECKUP.md](../.claude/TOKEN_CHECKUP.md)).
- A token rule counts runs. It never moves into code a judgment the user gave to the model.
  Where code looks able to make it, show the user both ways with real-data counts.
- `code.DIR` coordinates paid use of the Claude API. Before a project starts a new one (a test run, a
  batch, a new feature), it messages `code.DIR` the purpose and the expected cost. An app's normal
  use needs no message.
- Token use beats parallel speed. Do not fan work out across many level-2 or level-3 threads. A
  thread that needs helpers uses them inside itself.

## 2. Levels

| Level | For |
| --- | --- |
| 0 | Helpers that search, read or count. No judgment. |
| 1 | The default: a written procedure or a clear instruction. |
| 2 | Judgment, or work where a wrong answer is costly or hard to undo. |
| 3 | Deep analysis. |

- A thread and a coordinator run on level 1 unless section 3 or the project's own list says
  otherwise.
- The level follows the work, not the topic and not a word in the ask.
- Whoever starts a thread picks its level and passes that level's model id on every start. Never
  omit it. If a start with the id fails, retry with the full id.
- The user's word on a model or level wins.
- A thread never switches its own level. The one exception: a thread that meets a negotiation or
  complaint switches itself to level 2 at the start of that work and stays there.
- Repository rules cannot override a model the platform or the user selected.

## 3. Categories

The thread title carries the category id ([THREADS.md](THREADS.md)), never the level.

| Level | Id | Work |
| --- | --- | --- |
| 0 | `helper` | Search-and-read helpers. |
| 1 | `code` | Routine code: screens, documents, configuration, deploy notes. |
| 1 | `review` | The independent review of a pull request. |
| 1 | `rules` | A wording or pointer fix, or moving a rule unchanged. |
| 1 | `cleanup` | Taking out what is stale, retired or broken. Every rule stays where it is. |
| 1 | `lookup` | Lookups and status checks. |
| 1 | `summary` | A plain summary. |
| 1 | `run` | A scheduled routine run. |
| 1 | `explain` | How-to and general questions. |
| 2 | `investigate` | Finding a root cause or why something happened, a problem that came back included. |
| 2 | `design` | A new or changed directive, a change to how a system or process behaves, an architecture decision, or anything the user asks to "design". |
| 2 | `negotiate` | A negotiation or complaint. |
| 2 | `security` | Security, sign-in, permissions and database access. |
| 3 | `deep` | The user writes "deep analysis" or asks for a stronger model, or a tool that worked has stopped working ([TOOL_USE.md](TOOL_USE.md)). Nothing else starts on level 3. |

- **A project's own list.** A project lists the other work that starts on level 2 in that project,
  with a category id for each: a code project in `.main/PROJECT.md`, chat.EA in its own
  `TOKEN_OPTIMIZATION.md`. Work on neither list starts on level 1.
- First match wins: the user's word; `deep`; `investigate`, `design`, `negotiate` or
  `security`; the project's own list; then the matching level-1 category.
- Unsure between `rules` and `design`: `design`. Unsure between level 1 and 2: costly and hard to
  undo is level 2. Unsure between 2 and 3: level 2.
- **Mixed work:** the main job decides. A level-1 thread that meets one small level-2 question
  uses one level-2 helper for it. When that question becomes the main job, the thread stops and
  asks its coordinator for a level-2 thread, with a short brief.
- A level-1 thread out of its depth says so in its first reply and asks for a level-2 thread.

## 4. Helpers inside a thread

- A helper runs on the lowest level that can do its job: level 0 to search, read or count;
  level 1 to review or give a second opinion; the thread's own level to build or fix.
- Name the helper's model on every call that searches or reviews. Leave it out only for a helper
  that builds or fixes.
- A level-3 helper only when all three hold: the job is long and cannot be split, it builds or
  fixes, and a lower level has already failed or would cost more in rework. Say why in one line.
- Never fall back silently to a higher level. Use the next-lowest adequate one and record it, or
  stop and explain.
- Unsure between two levels: the lower for read-only work, the higher for anything that writes.

## 5. Repeated failure moves the work up a level

- A level-1 thread that fails the same step twice stops retrying (the third attempt is the level-2
  thread's) and does not push the step onto the user. It asks its coordinator for a continuation
  thread on level 2, with a brief that carries what was done, what failed, what was tried and the files and ids needed. The old thread
  stops after the brief.
- A level-2 thread that fails twice reports what was tried to its coordinator. Level 3 needs the
  user's word, except for a tool that worked and has stopped working.
- A coordinator watches for this without being asked.

## 6. Scheduled tasks

- A scheduled task gets the level its work needs. A rule that names a task's level governs.
- Where the platform cannot set a task's model, [MODEL_NAMES.md](../.claude/MODEL_NAMES.md) says
  how a run reaches its level.
