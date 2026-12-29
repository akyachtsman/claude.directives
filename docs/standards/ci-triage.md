# CI Triage

Triage for **project** CI. This repo's own: `docs/internal/repo-monitors.md`.

| Signal | Source | Surfaces as |
|---|---|---|
| A CI run failed | `check_suite.completed` to the session subscribed to the PR; GitHub emails the run's actor | failing CI check on the PR |
| Codex raised PR concerns | Codex's review on the PR | Codex's verdict (`directives/git.md` → *PR Lifecycle*) |
| Playwright failure | `qa.yml` / `qa-live.yml` | failing CI check on the PR |

- Never poll (`git.md` → *GitHub API Quota Economy*); one catch-up read at session start is fine.
- A run that can end with no wake needs a check-in: `directives/git.md` → *PR Lifecycle*, `docs/standards/pr-mechanics.md` → *Wakes that never arrive*.

## A CI run failed

1. Read the failing step's logs in the failed run
2. Diagnose the root cause before touching any code
3. An **internal link** or **required section** check: a repo defect; fix it and push
4. The **external links** job: a sibling repo or a rate limit; investigate the URL before suppressing
5. The failure recurs 3+ times with different fixes: escalate

## Codex raised concerns on a PR

1. Read Codex's inline comments
2. Address each, or note why it is declined
3. Request a fresh pass (`@codex review`); never merge until a clean verdict names the current head.
   Where the verdict lives: `directives/git.md` → *PR Lifecycle*; its forms: `docs/standards/pr-mechanics.md` → *Codex delivery forms*.

## CI never registered on a PR

No run at all is not a red run. Follow the ladder in `directives/git.md` → *Conditional Auto-Merge on Green*; do not edit workflows.

## What not to do

- Re-run a failed workflow repeatedly, hoping it passes

---

## Project CI (Playwright)

### Two-tier CI architecture

- `qa.yml`: static checks + Playwright against a local server (PRs targeting `main`, pushes to `main`)
- `qa-live.yml`: Playwright against the live URL (after deployment, authoritative gate)

### Expected outcomes — do not investigate

Scenario **numbers are per-project**: match by the scenario's **role**.

- **Read the auth answer's evidence before its verdict** (`auth-result` attachment, `gateEvidence`).
  `windowed`: no gate appeared in time, never proof there is none; decide it with
  `TEST_AUTH_READY_SELECTOR` / `TEST_AUTH_READY_REQUEST` (`test.md` → *Playwright*).
  - `Auth-readiness condition never resolved`, or `S2 FAIL | TEST_AUTH_SUCCESS_SELECTOR (…) never became visible`:
    a real app or config problem; re-running changes nothing.
- S2 **fails** when a credential IS supplied and no gate is found: check `APP_URL` first.
- `UI Tests (local server)` **skips** S2/S3 when neither source supplies a credential. That skip is
  the only exemption: a red there with a credential (`API status: no call` / `API status: 4xx`) is a
  real failure.
- A sandbox run failing with "Host not in allowlist": the network policy, not an app defect.

### Real failures — must investigate

- **Page-load scenario** (S1) in the local runner: the app does not load.
- **Responsive-layout scenario** (S4) in the local runner: layout only, should always pass.
- Any failure in `qa-live.yml`: fix before done.
- **A scenario TIMEOUT** (`Test timeout of Ns exceeded`), in order:
  1. Did it just stop skipping (a credential set, a page declared, a flag flipped)? Then its budget
     was never sized (`test.md` → *Playwright*). Compare its history: skips, not fast passes.
  2. Check the OTHER profiles: the interaction sweep costs elements × projects, and a wider viewport
     sweeps MORE. A pass close to the budget is the same finding.
  3. Establish the work is EXPECTED and FINITE: its cost scales with something you can name and lands
     where that predicts. Otherwise the defect is in the app; never raise the budget.
  4. Only then re-size from the measured worst case with real headroom, and re-check the enclosing
     job bound.

### Checking for a post-event workflow run

1. Compare the newest run's `created_at` against the triggering event's time
2. Nothing newer: trigger manually
3. Never re-query the same cached result

### When to trigger qa-live.yml manually

- After a PR merges, only once a deploy run that contains the merge commit has succeeded and
  `qa-live.yml` did not fire on it. That run's SHA may be a later `main` head.
- Live behavior needs verification now, once the live site serves the commit under test.

No deploy run within ~2 minutes of the merge is a **stuck deploy**: recover it first (`update-pages` skill, step 5).
