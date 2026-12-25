# One home, no copies

Every project follows this file. Sections 1 and 2 are for code; section 3 is for rules.

## 1. One definition

- Two screens or modules that need the same logic, markup or style share one definition. Never
  parallel copies kept in step by a comment.
- A new thing of a kind that already exists uses that kind's code path, wording, icon, place and
  confirmation.
- A rule the code enforces has one definition. Change it there, never beside it.
- A count or a list is derived from its source. Never type it beside what it counts.
- A second way to do what the product already does is not built.

## 2. Dead code

- Code with no live reader leaves in the change that removes its last reader, with the comments
  that argued for it.
- Never keep it commented out, behind a disabled control or for a later sweep.
- A function nothing calls is still read before it is removed: a right kept without a screen is
  not dead.
- Removing data is not removing code: [GUARDRAILS.md](GUARDRAILS.md) section 5.

## 3. Rules

- A rule has one home file. Every other file points to it in one line
  ([RULE_WRITING.md](RULE_WRITING.md) section 2).
- A piece that moves to a shared file leaves one pointer line and nothing else.
- A file a new one replaces leaves in the same pull request.

## 4. Named exceptions

A copy is kept only where the project's entry file names it and why
([REPO_RULES.md](REPO_RULES.md) section 8). Today:

| Project | Copy kept |
| --- | --- |
| chat.EA | The guardrails repeated at the top of the files they govern |
| chat.EA | The coordinator's memory, a word-for-word copy of its outline file |
| Trading | Self-contained edge functions |
| RSO | A private `esc()` in each shared module |
