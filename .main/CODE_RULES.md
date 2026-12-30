# Writing code

Every code project follows this file. Reuse and dead code: [CODE_REUSE.md](CODE_REUSE.md).

## 1. Before writing

- Search for the nearest existing code before writing any component, handler, view or query.
- Order: call the shared code; make it serve both callers with a parameter; copy it and change
  the least. Writing it again from nothing needs the user's say-so.
- A small difference is a parameter, never a new file.
- The pull request names what it reused, or why nothing fit.
- Prefer the change that leaves the codebase the same size or smaller.
- In a project with a database, read [data.md](../directives/data.md) before choosing where new logic
  runs.
- A feature that is not small: write what it must do before choosing how.

## 2. The stack

- Plain HTML, CSS and JavaScript with no build. What is committed is what is served.
- A build step is added per project, in CI, only with the user's sign-off.
- No application or interface framework.
- Every screen works on a laptop, a tablet and a phone.
- Use the familiar control and icon for a job. The house standard: [design.md](../directives/design.md).

## 3. Safety in the code

- Insert text with `textContent`. Never `innerHTML` with data from a person or a database.
- When a change moves where a value comes from, or who may write it, check every place that
  value lands in the same change. Encode or parameterize where it lands.
- Never commit or log a token, key or other secret. The one key a browser may hold:
  [data.md](../directives/data.md).
- Run the secret scan before every pull request. It prints file names only.
- A `high` or `critical` dependency advisory fails the checks. Update the dependency the same day.

## 4. Evidence

- Never report done, passing or fixed without running the proving check fresh and reading its
  output.
- Never say "moved", "done" or "live" about something that is only in a test version.
- Search the product before saying it lacks a feature.
- Say which evidence it is: a check made to fail for its own reason and restored, or one only
  watched passing. Name its data: the author's own sample or real data.
- A command written into a rule, a skill or a brief is run or confirmed before it ships. Never
  run a destructive command to test wording. A tool a project may lack ships with a
  runtime check and a fallback.
- A change the check is built to accept proves nothing. When the failure cannot be caused
  safely, say so.
- An answer that turns out wrong is corrected by naming the claim and replacing it.
- A review comment is checked against the code, then applied or answered with the reason.

## 5. Stops

Stop and ask the user:

- when a change touches more than one file's core logic;
- when the checks have failed three times on the same issue with no progress;
- before deleting a file on the main branch that no new file replaces, unless it is code that
  nothing uses: no import, link, workflow, script, test or rule names it. A document, record, data
  or config file is always asked about;
- before changing what triggers a workflow;
- when a fix needs a secret the session lacks, would destroy data, or has a cause still unclear
  after every log is read.

Tell the user at once, whatever else is running: production data loss, an auth or secret
rotation, a billing or quota alert, a notification from a person.

The stops of [GUARDRAILS.md](GUARDRAILS.md) hold beside these. Never ask the user to run a
command ([TOOL_USE.md](TOOL_USE.md) section 5).

## 6. An approved plan

- A plan the user approved covers every task in it. Go from task to task without asking again;
  report at checkpoints instead of asking.
- A started check is the signal to begin the next ready task.
- No stop in section 5 and no merge stop of [git.md](../directives/git.md) is lifted by a plan. Work outside the plan needs the user.
- When the plan is done, report and stop.

## 7. Before a push

1. Run the repository's tests and its lint and type checks, and on each changed HTML page (with a
   build, the built page) `npm_config_legacy_peer_deps=true npx html-validate <page>`.
   While fixing, run only the failing tests; run the full set once, at the end. Threads that test the
   same site take turns.
2. Read the state of the running checks. Wait for one in progress.
3. Read `git status` and the diff: nothing unintended.
4. Report the result. Fix a failure locally, not on the pull request.

The default branch is protected by a ruleset in GitHub. A local hook is not that protection.

## 8. Scheduled and automatic work

- Scheduled and event-driven work runs as GitHub Actions workflows defined in the repository.
- Agent tasks run as Claude scheduled tasks ([SCHEDULED_TASKS.md](SCHEDULED_TASKS.md)).
- No outside automation service and no database scheduler (`pg_cron` with an Edge Function).

## 9. Named exceptions

Each stands in the project's own index ([REPO_RULES.md](REPO_RULES.md) section 8), never here.

## 10. Fixing a bug

- Look at the entire design before choosing the fix: the routine the bug is in, what calls it,
  and every other place that does the same job. Find why the design allowed the bug.
- Fix that cause by cleaning up procedures, routines and functions: merge copies into one, delete
  a path that should not exist, give a value one owner.
- Patch the one spot only when it is the whole cause, or when something live is broken now. In the
  second case the clean-up follows as its own change.
- Clean up only the code that shares the cause. A test holds its behavior before the code moves.
- A stop in section 5 still holds: look at the design, then propose the clean-up to the user and
  wait for the answer before making it.
- The pull request says what was cleaned up, or why a patch was right.
