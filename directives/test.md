# Claude Test & QA Directives

## Key docs — index (read on demand)
Fetch a doc only when working in its area; never bulk-read at start.

### docs/
- `docs/standards/automations.md` — CI monitor workflow, PR lifecycle and escalation additions
- `docs/standards/cicd-setup.md` — CI/CD install procedure (workflow templates, monitors, secrets/variables)
- `docs/standards/code-review-standard.md` — blocking vs. non-blocking review criteria
- `docs/guides/usage-guide.md` — agent installation, review boundaries, `.agent-reports/` layout
- `docs/standards/ci-triage.md` — expected vs. real CI failures, workflow trigger rules
- `docs/standards/pr-mechanics.md` — evidence behind `git.md` → *PR Lifecycle* (missing wakes, verdict-gate exits, reaction ladder, review metering)
- `docs/standards/session-mechanics.md` — evidence behind `global.md`'s session rules
- `docs/standards/hosting-mechanics.md` — evidence behind `global.md` → *Hosting & Deployment*
- `docs/standards/viewport-classes-history.md` — evidence behind the viewport-classes gate (`.main/testing/UI_TESTS.md`)

### QA/data agents — ship in the directives-toolkit plugin
From the `directives-toolkit` plugin (`global.md` → *Skill Bootstrap*), namespaced
`directives-toolkit:*`; source `claude.directives/plugins/directives-toolkit/agents/`.
- `test-verifier` — independent QA verification (runs the suite, merge verdict)
- `pr-readiness-reviewer` — final merge gate
- `ui-tester` — Playwright browser testing
- `supabase` — data/backend specialist (per `data.md`)

The session runs them itself (*QA before merge*). Code and security review: Anthropic-official
sources, enabled in each project's `.claude/settings.json`:
- Code review → `pr-review-toolkit:code-reviewer`; test-coverage critique →
  `pr-review-toolkit:pr-test-analyzer`
- Security review → built-in `/security-review` on demand, plus the
  `security-guidance` plugin's automatic hooks
- Quick CI status: `mcp__github__actions_list`; a failed PR run arrives as a PR wake

### templates/ — fill-in artifacts
- `templates/CLAUDE-template.md` and `templates/project/` — project entry and `.main/` scaffold (`/new-repo`)
- `templates/implementation-summary-template.md` — required before invoking reviewers
- `templates/pr-checklist.md` — PR readiness checklist
- `templates/project-test-plan-template.md` — test plan structure

Test-verifier report format: its agent definition. Workflow and Playwright-kit installation:
`docs/standards/cicd-setup.md`; never re-derive it from the tree.

## QA before merge
A release that is not a merge runs these steps first (`.main/testing/CI_AND_PR_WORKFLOW.md`).

Before a PR leaves draft, the **main session** launches the QA agents itself, one level
down (a subagent cannot spawn subagents), each call's `model` per
`.main/TOKEN_OPTIMIZATION.md` section 4. Pass each the branch, the changed files
(`git diff --name-only origin/main...HEAD`), the app URL, `.agent-reports/` and the PR
number. Every report goes under `.agent-reports/`.
1. **`test-verifier`** — tests, lint, syntax, secrets. Wait for it.
2. **`ui-tester`, at most 3 rounds.** Pass `round: <N> of 3` and, from round 2, the
   previous `.agent-reports/ui-test-report.md`. A fail with a targeted fix: apply it
   yourself (`.main/CODE_RULES.md` section 10), run `/commit-chk`, commit, push, confirm
   the deploy serves that commit, then the next round. After 3 rounds without a pass, or on
   an escalation: stop the loop, tell the user, still do step 3 so the picture is complete.
   A report with an empty *Occlusion & Transition Evidence* section did not run that phase: a skipped
   phase, never a pass.
3. **Reviews, in parallel:** `pr-review-toolkit:code-reviewer` and
   `pr-review-toolkit:pr-test-analyzer` (plugin missing: built-in `/code-review` replaces
   the first, the second is skipped); plus `/security-review` when the change touches
   auth, sessions or credentials, tokens or secrets, GitHub Actions secrets or environment
   variables, HTML built from user or API strings, external calls, dependencies, or
   infrastructure, hosting and CORS config.
4. **`pr-readiness-reviewer`**, last, after the reviews are collected.

Once per batch of finished tasks, not per task. ⛔ Nothing else writes the checkout while
the agents read it; other work goes to an isolated worktree and lands after. Reviewers
write findings to `.agent-reports/`.

## Agent workflow, reports and safety
- Workflow: `claude/<name>` branch, draft PR on first push (`git.md` → *PR Lifecycle*);
  a non-trivial feature runs `/sdd-loop` (`specify` → `plan` → `implement`) first;
  the project's required commands (`.main/PROJECT.md`) all pass; QA agents per
  *QA before merge*; ready once CI is green; merge per `git.md` → *Conditional Auto-Merge on Green*.
- Reports go to `.agent-reports/`: `implementation-summary.md`, `test-report.md`,
  `ui-test-report.md`, `playwright-results.json`, `screenshots/` (on failure, and
  before/during/after at 1440×900 for every new interaction, *Layered UI*),
  `code-review-report.md`, `test-coverage-report.md`, `security-review-report.md`,
  `pr-readiness-report.md`.
- Reviewer agents never edit code (`.main/testing/CI_AND_PR_WORKFLOW.md`).
- Test commands never need production credentials.
- A check that cannot run locally: say why; name the closest substitute.
- Destroying data and backend changes: `data.md` → *Reversible-by-Design Backend Changes*.
- Scheduling allowlist: `.claude/settings.json` copied verbatim from
  `templates/claude-settings.json`, never hand-edited (`global.md` → *Scheduling Tools Never Prompt*).

## Session start — required actions
Before any task:
1. Read the project's state and its Project-Specific Test Scenarios (`.main/PROJECT.md`,
   `.main/TESTING.md`; `CLAUDE.md` before the split).
2. Don't subscribe to open PRs at start (`git.md` → *PR Lifecycle*).
3. Read the last run's status ONCE via `mcp__github__actions_list`; never a poll
   loop (`git.md` → *GitHub API Quota Economy*).
4. Confirm `qa.yml` and `qa-live.yml` are in `.github/workflows/`; add any missing from `templates/workflows/`.

## Playwright
Read `.main/testing/UI_TESTS.md` before adding a screen, a control, a pop-up, navigation or a page (each
owes tests named there), and before writing, changing or judging a UI test, its config or a coverage gate.
Moved there: *Playwright*; *Authenticated flows*; *Stub the collaborators, never the subject*; *Layered UI: rendered is not
reachable*; *Required UI scenario patterns*; *UI coverage gates* (also *Overlays fit and scroll*, *One spec set, one viewport source*).

## Rendered-verification gate (visual changes)
A rendered-UI change is not done until Playwright rendered the changed surface and
asserted the *visible outcome*: a scenario asserting that **specific** change (new value,
now-visible control). Never a proxy: `node --check`, html-validate, boot-smoke, a DB/SQL
check, reading the diff, "static checks are green", "it will run in CI".
- **Unauthenticated surfaces:** run it **locally before pushing**.
- **Auth-gated surfaces:** the check is **`qa-live`**; not verified until its live step
  **passed for it**. Until then report *pending visual verification*.

## Persistence matrix (changes that save data)
Any change that creates, edits or deletes saved data (the stale-copy bug: right after
Save, wrong on reopen, right after refresh):
- **Every sibling operation, not just the one touched or reported:** add,
  edit/rename, move/reorder, delete, whichever the object supports. A fix to delete is a
  reason to test add.
- **Every checkpoint, the same expected value at each:**
  1. right after Save;
  2. close and reopen the same panel or dialog, no page reload;
  3. navigate elsewhere in the app and back, no reload;
  4. full page reload;
  5. a fresh browser context (new `context`: no in-memory or local cache);
  6. every OTHER screen showing the same data (a list, a preview, a downstream page),
     named before testing.
  A value differing between checkpoints is a stale-state bug, even when the last is right.
- **A user-reported bug starts as a failing test:** the user's exact steps as a Playwright
  test, seen to FAIL before touching the code; fix, see it pass; it stays as the regression guard.
- **Report it as a grid** in the PR body: operations down, checkpoints across, PASS/FAIL per
  cell, screenshots of checkpoints 2 and 4 (where stale state shows). A missing cell is
  not a pass; until the grid is full the change is *pending verification*, never done.
- **Auth-gated or backend-backed screens** are not exempt because a local run cannot reach
  the backend: run the grid against the deployed app (`qa-live` or a session's own browser
  on the deployed URL) after the merge deploys it, and post it on the merged PR. Before
  merge the PR body lists the grid marked *pending live verification* (`git.md` →
  *Before merging*); not done until the posted grid is full.

## Assert the outcome, not the mechanism
**Name the observable outcome first, then assert against it** ("the legend opens"), never
the mechanism ("the click handler fires"). The misses:
- **Driving the app the way you built it.** Exercise the **whole input surface**: pointer
  (as a hand finds it, not a selector), wheel/trackpad (`deltaX` with `deltaY` 0 is real),
  touch (multi-pointer), keyboard.
- **Testing only the shipped state.** Perturb (drag, resize, collapse, filter), then
  re-assert. Across a browser-session boundary (auth, magic links, impersonation, tokens,
  sessionStorage, multi-tab), enumerate the **transitions**: *arrive → work → refresh →
  duplicate tab → exit → expiry*.
- **Asserting a proxy.** If it would pass with the visible result wrong, it tests the wrong thing.
- **Selecting the subject from live data.** The predicate encodes the property asserted
  (an X *with rows*); the fixture is **seeded, not skipped**: a missing fixture fails
  review whatever the skip's reason. Only an approved N/A is an accepted skip (not
  CI-enforced: the skips live in `templates/ui-tests/tests/app.spec.js`).
- **One identity cannot see multi-identity bugs.** Tenant-, role- or user-scoped features
  need a scenario with two identities on the same feature; asserting the surface names its
  tenant is no substitute. The kit wires one identity (`TEST_AUTH_CREDENTIAL`); add the
  second credential yourself.

A defect the suite passed is fixed with **two** commits: the defect, and the assertion that
would have caught it. Name its shape: untested input modality, untested state or
transition, asserted proxy, unmodelled data, single identity, **stubbed subject**, or
**occluded control** (`.main/testing/UI_TESTS.md`). "More tests" naming none of them misses.

## A product that judges real input
For output that is a judgment on real-world input (what a message means, how an item is classed):
- The judgment is the subject under test.
- A test on the author's own sample proves mechanics only; never report it as proof the
  judgment is right.
- Before release, a real-data pass: every result read, right and wrong counted, the counts
  in the PR or release note.
- A stand-in for the model never tests the model's instructions.
- A fixture simpler than production hides a class: a green offline run is suspect until a
  live or real-data run agrees.

## Sandboxed local runs (agent sessions)
**Two rules, both absolute:**
- **Never weaken a test to make a sandbox run green:** no relaxed assertion, added retry or
  skipped case.
- **Never disable TLS verification or unset `HTTPS_PROXY`.**

A scenario or a browser that cannot run here: read `.main/testing/SANDBOX_RUNS.md` and run the ladder,
`node .github/scripts/browser-ladder.js chromium` (it needs .github/scripts/package.json beside it).

## CI triage
- `qa.yml` runs on push to `main` and on PRs targeting `main` (the PR trigger covers branch
  commits; listing `claude/**` under push would run everything twice).
- Static Checks must pass before merge. The local `UI Tests` job is **blocking by default**
  for the static/no-backend tier (the suite runs fully against the bundled local server).
  A repo may set the ui-suite composite's `advisory-run: 'true'` as an explicit, temporary
  opt-out while a known UI failure is mid-fix; flip it back once fixed. `qa-live.yml`
  remains the authoritative live gate for auth/backend-dependent flows.
- `qa-live.yml` failures against the live app are fixed before work is done.
- **Quarantine, don't blanket-disable:** a single flaky UI spec is skipped alone with a
  tracking note; never `continue-on-error` on the whole UI job (silently drops all coverage).
- Workflow YAML is validated on every CI run: keep it parseable.

## Circuit breakers (autonomous fix loops)
Fixing failures without a human in the loop (CI triage, the ui-tester loop in *QA before
merge*), stop before thrashing:
- **Cap attempts:** at most 3 fix attempts on the same failure, then escalate (the
  3-failures stop of `.main/GUARDRAILS.md` section 2; the ui-tester loop's 3 rounds are this cap).
- **Watch the diff:** a "fix" that balloons or touches files unrelated to the failure means
  the diagnosis is wrong: stop, re-diagnose from the evidence, never pile on changes.
- **Re-verify each attempt fresh** (`.main/CODE_RULES.md` section 4); never assume the
  previous fix held.

## Escalation
`.main/GUARDRAILS.md` section 2 and `.main/CODE_RULES.md` section 5.
