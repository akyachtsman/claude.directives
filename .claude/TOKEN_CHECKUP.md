# Token checkup

Keeps what every session loads at startup lean. Each project checks its own files once a month;
the keeper checks the shared files, and the models and prices once a week.

## 1. What a session loads

- **Every session:** the project's entry file, [GLOBAL_INDEX.md](../.main/GLOBAL_INDEX.md),
  [GUARDRAILS.md](../.main/GUARDRAILS.md), [REPO_RULES.md](../.main/REPO_RULES.md), the
  project index, the files it names for every start, and the project's memory index.
- **Every code session:** also [global.md](../directives/global.md).
- **A thread:** also the file the project index routes its work to.
- **A recurring scheduled task:** the files its prompt names, every run.

## 2. Budgets (estimated tokens, bytes / 4)

| Load | Budget |
| --- | --- |
| Each repository file a session reads at every start | 2,048 (8 KB) |
| `directives/global.md`, in its place | 4,096 (16 KB) |
| A project's entry file with its memory index, together | 8,000 |
| Files read by one run of a recurring task | 8,000 |

Over budget: shorten the rule, or move its detail to the file that owns that work and leave a
pointer.

## 3. The monthly check

One fresh thread per project, on level 1, on a monthly schedule.

1. Measure each load in section 1 against its budget.
2. Flag a task that fires more often than weekly into a standing thread, and a task prompt that
   restates a rule a repository file holds.
3. Fix, in one pull request, whatever keeps meaning unchanged: stale ids, broken links, detail
   moved out of an always-loaded file, a duplicate replaced by a pointer. Cut every example,
   history, reason, quote and date from the always-loaded files where the rule keeps its meaning.
4. Anything that would drop or change a rule, or a large restructure, is never done in this run.
   Put it to the user once with a recommended pick and record the answer.
5. Record the month's figures in the project's own record.

## 4. The weekly model check

One fresh thread, on level 1, on a weekly schedule. Read the provider's models and prices. Report
each newer model that fits a level and each changed price, with a recommended update to
[MODEL_NAMES.md](MODEL_NAMES.md).
