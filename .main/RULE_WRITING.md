# Writing and keeping rules

Read this before proposing, writing, changing, moving or deleting a rule, when two rules conflict,
and when laying out a project's rule files. Where rules live and which one wins:
[REPO_RULES.md](REPO_RULES.md).

## 1. Writing a rule

**Check first.** Before proposing, creating or changing a rule, look for the same or a similar rule
in [GLOBAL_INDEX.md](GLOBAL_INDEX.md), [REPO_RULES.md](REPO_RULES.md), the file that owns the work and the project's
entry file. Update it or point to it; never write it a second time.

**Place it** in the lowest layer that covers all of its work:

- One matter or one scheduled run: its state or task file.
- One project: that project's entry file or a file it names.
- More than one project: propose it, obtain the user's placement decision, then put it in the
  shared file that owns the work.
- Never only in memory or in project instructions.
- Never in a project when a shared file already says it.

**Word it.** Write the action alone, short, in clear and unmistakable terms, in its one home. Add
no example, history, reason, quote or date; those go in the commit. `check-rule-examples.js` refuses
an example in a shared rule file. A rule that grows a startup
file shortens another line of it in the same pull request. Rulings a project recorded before this
rule stay as written.

## 2. How rules are kept

- **One home.** Each rule lives in exactly one file: the file [GLOBAL_INDEX.md](GLOBAL_INDEX.md)
  names for that work. Every other file points to it and never restates it.
- **Refer to a file by its name.** Write `Read [FILE.md](path/FILE.md).` The link text is the file
  name. Link the whole file, never a section of it.
- **One subject in each file.** Merge two files only when the same runs read both. Split a file
  when a run needs only part of it.
- **The index routes.** [GLOBAL_INDEX.md](GLOBAL_INDEX.md) names the file to read for each kind of
  work. Read a file only when doing that work.
- **A replaced file leaves** the repository in the same pull request as the file that replaces it.
- **The repeats.** There are none: no rule is kept twice, a guardrail included.
- **The weekly check.** Once a week `code.DIR` compares every project's rules, and the rules saved in
  its notes, with the shared files, and confirms that every project's instructions still send each
  chat and thread to [GLOBAL_INDEX.md](GLOBAL_INDEX.md). It proposes what moves, and what comes out, to
  the user.

## 3. Fixing a conflict and improving the design

- **A rule error is fixed at its root.** A rule that is missing, repeated, contradicted, stale or
  not reaching a project: before any fix, analyse the whole structure ([REPO_RULES.md](REPO_RULES.md), the shared index,
  every home file, the five directives, the project's own files) for why it happened and where else
  the same cause acts. Fix the cause in every file in one change, never the one instance. Report
  the cause with the fix.
- A project fixes a line of its own that conflicts with a higher layer or is stale, without
  asking, by a pull request in its own repository. Deleting or loosening a safeguard is never such
  a fix. A line in a shared file goes to the keeper.
- Change the design whenever it makes the work easier, more logical and cleaner, without waiting
  to be asked, inside the session's own write scope and through the normal checks. No guardrail is
  lifted. Tell the user in one plain sentence.

## 4. One layout in every repository

Every project repository but `claude.directives` ([REPO_RULES.md](REPO_RULES.md) section 10) is laid
out the same way:

| File | Holds |
| --- | --- |
| `CLAUDE.md` | The entry only: read the shared [GLOBAL_INDEX.md](GLOBAL_INDEX.md), then the project's own `.main/GLOBAL_INDEX.md`; plus the directive URL list and its fallback, which `cmd env chk` reads. Nothing else. |
| `.main/GLOBAL_INDEX.md` | The project index: the files every session reads, a "Read before the work" table routing each kind of work to one file, and the project's "Exceptions" ([REPO_RULES.md](REPO_RULES.md) section 8). |
| `.main/PROJECT.md` | A code project, always read: scope, stack, live URL, required commands, accepted security residuals. |
| `.main/RULINGS.md` | Always read, when the project has rulings: the user's standing rulings, the rule alone. |
| `.main/<TOPIC>.md` | One subject each, read only when the index routes the work there. |

- A file a session reads at every start stays within its limit in
  [TOKEN_CHECKUP.md](../.claude/TOKEN_CHECKUP.md) section 2; split it when it grows.
- Shared text never repeats in a project file; the project file points to it.
- Templates: `templates/CLAUDE-template.md` and `templates/project/`.
