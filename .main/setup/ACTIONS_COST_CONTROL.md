# Actions cost control

For private repositories only. Standard runners are free for a public repository, which is exempt.
A cost recommendation never authorizes a change to what triggers a workflow or to what it covers:
that needs the user's approval for the exact proposal ([GUARDRAILS.md](../GUARDRAILS.md)).

## 1. Measure before changing

1. Note the repository's owner, visibility, runner types, time window and workflows.
2. List every workflow run in the window, all pages, with the jobs of every attempt. Count failed
   and cancelled jobs that reached a runner. Do not count skipped or unassigned jobs or queue time.
3. Round each job's duration up separately. Group by workflow, event and job. The figure is an
   estimate, not the invoice; record what is missing.
4. A repeated run is redundant only after its base, inputs, workflow version and reason are
   checked.
5. Show the measured baseline and one concrete proposal. Keep observed use, modeled savings and
   unmeasured ideas apart. Never add overlapping savings.
6. Verify the account's current plan and rates. Never copy another repository's bill.

## 2. Reduce redundant runs, keep coverage

- One concurrency group per pull request and workflow. A newer push may cancel older work in its
  own group. One pull request never cancels another, and nothing cancels a deploy check.
- Review duplicate push and pull request runs, and events that re-run unchanged code.
- Before removing a run after a merge, prove the same tree was already tested, and keep the
  checks only a deploy can make.
- Fold a short job into an existing job only when dependencies, permissions, failure behaviour
  and required-check names stay right. Never leave a required check pending.
- Scope an expensive suite to every change that can affect it, deletions and both ends of a
  rename included.
- Set a finite timeout on every job from its measured duration.
- Fewer browser sizes is a coverage change. It needs the user's approval and is recorded as that
  project's exception. One project's exception is never another's.

## 3. Cancellation

- A cancelled run counts as superseded only with GitHub's own note naming a newer run in the same
  pull request group. Every other cancellation is investigated.
- A job that posts a result runs only when its run was not cancelled.

## 4. Budgets

- No checks at all on a pull request, jobs created with no runner, and deploys that queue and
  then fail: check the account's budgets before anything else. A budget on Actions set to stop
  usage halts every run.
- Raising such a budget does not help. It is deleted, or its stop setting is turned off. Either
  is the user's own step and needs a payment method on file.
- A workflow shown as active is not a workflow allowed to run. Read each run's result and whether
  a runner was assigned.
- Never change a budget to debug. An alerts-only budget lets charges continue; show that and get
  the user's approval before changing a cap or an alert.
- Never recommend making a private repository public to save minutes.

## 5. After a change

Change the workflow, its description and its tests together. Check the normal, superseded, skipped
and failure paths. After the merge, measure comparable runs and record the actual saving in the
project's own record.
