# Threads

How a thread is started, titled, kept waiting and closed, in every project.

## 1. Starting a thread

- Whoever starts a thread names its level, category and type in the start line and passes the model
  for that level ([TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md), [MODEL_NAMES.md](../.claude/MODEL_NAMES.md)).
- **Job:** one thing, in one run or one sitting. Start a fresh thread each time.
- **Case:** work that goes quiet and is picked up again. Hold one thread; when it grows long,
  restart it from a notes file.
- One job per thread. Work in another project gets a new thread.
- Every brief carries the time-estimate step ([GLOBAL_INDEX.md](GLOBAL_INDEX.md)) and sections 3
  and 4 of this file. A brief is short and blunt.

## 2. Titles

- Title every thread `<project>.<category>.<type> – <task>`, lowercase: the labels joined by dots,
  a dash with a space on each side, then the task in three to six words.
- **Project:** one label from the list in the project's entry file. A thread's project does not
  change.
- **Category:** the id from the category list ([TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md)).
  Judge it by the work, not by a word in the ask.
- **Type:** `case` or `job`.
- A thread checks its own title at its first turn, before any other work, and renames itself when
  the title breaks this section. A thread whose category or type changes renames itself.
- **Scheduled tasks.** A scheduled task's name is its run's thread title. A recurring task puts its
  frequency first: `<frequency>.<project>.<category>.job – <task>`, with one of `hourly`, `daily`,
  `weekdays`, `twice-weekly`, `weekly`, `monthly`, `quarterly`, `twice-yearly` or `yearly`. A
  one-time task has no frequency label. A run whose thread title differs renames it at its start.

## 3. A thread that waits on the user

- A thread that needs the user (a question, a decision, an approval, a step only the user can
  take) sends the coordinator what it needs and by when, and also asks in its own thread. It never
  relies on the user finding it.
- The coordinator posts each such question in the project chat with the thread's link, even when
  the user is active in another thread, and adds a phone push only as
  [USER_NOTIFICATIONS.md](USER_NOTIFICATIONS.md) allows. For a decision it gives the options and the
  thread's recommendation; for an approval, the concrete action and its final details.
- The coordinator passes the user's answer to each thread it covers with the user's message
  attached. A summary is never the user's approval. An answer approves only what the post showed,
  while that action is unchanged. Secrets never go through the project chat.
- The okay for a step on the Browser Assistant is never relayed ([BROWSER_ASSISTANT.md](BROWSER_ASSISTANT.md)).

## 4. A thread held up by anything else

A thread whose work waits on something that is not the user (another thread, a tool, a connector
or a device that is down, a long run) sends the coordinator what waits, on what, since when and
what would free it, and says the same in its own thread: at once when the wait is expected to pass
10 minutes, otherwise as soon as it has. The coordinator posts it in the project chat without
`QUESTION` when nothing is asked of the user.

## 5. Closing a thread

- **A job the user asked for closes on the user's okay.** It stays open after it reports its
  result and resolves itself only when the user's latest message is a closing acknowledgment of
  that result. A question, a change or more work keeps it open. It never resolves while a message
  from the user is unanswered.
- **A scheduled run resolves its own thread as its last step,** unless it put anything to the
  user: a question, a choice, something it could not place, a tool failure, or anything it holds
  for the user. Such a run stays open under the rule for a job. A run's rules file may keep its
  thread open longer.
- **Record before closing.** A thread whose work changed its project's status, blockers or next
  step records it in the project's state file before it resolves.
- A thread that waits on a date stays open until the waited-for step is done
  ([GLOBAL_INDEX.md](GLOBAL_INDEX.md)).
