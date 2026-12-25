# Scheduled tasks

Read this before creating, changing or removing a scheduled task. What needs the user's approval:
[GUARDRAILS.md](GUARDRAILS.md) section 6. Names: [THREADS.md](THREADS.md) section 2. Model level:
[TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md) section 6.

- A task's prompt is short. It names the rules file of its run and restates no rule a repository
  file holds.
- One recurring task that checks its own dates and switches itself off when done, never several
  one-time reminders.
- A task prompt names the user "the user".
- A fresh-session task's name and prompt cannot be edited: create it again with the same
  schedule and prompt, check it, then remove the old one with the user's yes. Deleting a task
  deletes every thread its runs started; when an old run's thread is still needed, switch the
  task off.
- A task bound to another project's thread cannot be changed or deleted by a session; the user
  does it in claude.ai. A session cannot set a task's connectors; the user adds them.
- A field a tool reads keeps its machine format and is shown to the user in Pacific time.
