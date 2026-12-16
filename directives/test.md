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
- `docs/standards/viewport-classes-history.md` — evidence behind the viewport-classes gate (→ *UI coverage gates*)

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
A release that is not a merge (a publish, a deploy, a script handed over to paste) runs these
steps on the released code before the user gets it (`.main/testing/CI_AND_PR_WORKFLOW.md`).

Before a PR leaves draft, the **main session** launches the QA agents itself, one level
down (a subagent cannot spawn subagents), each call's `model` per
`.main/TOKEN_OPTIMIZATION.md` section 4. Pass each the branch, the changed files
(`git diff --name-only origin/main...HEAD`), the app URL, `.agent-reports/` and the PR
number. Every report goes under `.agent-reports/`.
1. **`test-verifier`** — tests, lint, syntax, secrets. Wait for it.
2. **`ui-tester`, at most 3 rounds.** Pass `round: <N> of 3` and, from round 2, the
   previous `.agent-reports/ui-test-report.md`. A fail with a targeted fix: apply the
   minimum fix yourself, run `/commit-chk`, commit, push, confirm the deploy serves that
   commit, then the next round. After 3 rounds without a pass, or on an escalation: stop
   the loop, tell the user, still do step 3 so the picture is complete. A report with an
   empty *Occlusion & Transition Evidence* section did not run that phase: a skipped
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
- `page.goto('./')`, never `page.goto('/')`.
- Normalize `APP_URL` to end with `/` in `playwright.config.js`.
- `API status: no call` is expected for a local run that cannot reach the backend. The
  auth-gated scenarios self-skip when no credential is available from EITHER source: the
  env var, or a login form shipping a working one in a visible, editable password field.
  The `UI Tests (local server)` job itself is **blocking**: only those skipped scenarios
  are exempt, never a real Playwright failure (→ *CI triage*).
- **A scenario that can skip needs a budget sized for the day it stops skipping.** Runtime
  observed while skipping is zero data, never reassurance. A scenario that can
  `test.skip()` gets an explicit budget sized for its FIRST REAL run, the unlocking
  precondition named beside it; re-read the budget **before** the first run once the
  precondition is met. A first real run's timeout may be a newly loud gate check, not a cost problem.
- **"No auth gate" is a WINDOW unless the project makes it a proof.** No timeout fixes it.
  Set **`TEST_AUTH_READY_SELECTOR`** (matching EITHER outcome: the gate or the signed-in
  shell) or **`TEST_AUTH_READY_REQUEST`** (a URL substring whose settling decides the
  gate). In CI: repository **variables**, not secrets (the qa carriers pass
  `vars.TEST_AUTH_READY_*` through the ui-suite composite; a masked selector is unreadable
  in a failure).
  - Both optional; unset, the report says `windowed`, not `proven`.
  - A configured condition that never resolves FAILS, never falls back. A gate-only
    selector times out on every signed-in run.
  - After login, optional **`TEST_AUTH_SUCCESS_SELECTOR`** (variable
    `vars.TEST_AUTH_SUCCESS_SELECTOR`): a selector only the signed-in view shows; S2
    requires it VISIBLE after submitting and FAILS without. Unset, S2 reads the gate
    clearing as success.
- **`waitForFunction`'s page function must be SYNCHRONOUS.** An `async` one runs once;
  whatever its Promise settles to (`false` included) ends the wait, so the condition is
  never waited for (`timeout` still bounds that one call). Poll from Node instead:
  `expect.poll()`, or a loop over `page.evaluate`.
- **Poll the side of the write you are about to assert on.** A `save()` writing a local
  cache then firing an UNAWAITED remote upsert: poll the persisted side (read back what the
  reload will read). An unthrottled green is the same race sampled too coarsely.

## Authenticated flows (auth-gated apps)
- Local CI (`qa.yml`) cannot reach the backend: auth-gated scenarios self-skip with no
  credential (empty `TEST_AUTH_CREDENTIAL`, login form shipping none). The `ui-tests` job
  stays **blocking** for the rest (→ *CI triage*).
- **The canonical mechanism is `qa-live.yml`:** Playwright against the deployed URL with a
  seeded per-project test account (`TEST_AUTH_CREDENTIAL` secret + `APP_URL` variable).
  Its live step is blocking.
- Any app with an auth gate wires `qa-live.yml` + the seeded credential, unless its login
  ships a working credential in a visible, editable password field (then never set the
  secret). A prefilled text or PIN field still needs it (`cicd-setup.md` Step 5).
- An authenticated flow with no live coverage is a **coverage gap**, not "untestable"; a
  UI change with no `ui-tester` run is a readiness blocker (`pr-readiness-reviewer`).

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
**occluded control** (below). "More tests" naming none of them misses.

## Stub the collaborators, never the subject
A stub stands in for what the test does not claim to prove; stubbing the claim itself
makes every pass vacuous.
- **A third-party library processing the project's own content** (its CSS, DOM, PDFs,
  images, fonts) gets at least ONE harness block running the REAL library on the REAL
  content: pin it as a devDependency and route its CDN URL to the node_modules copy (the
  `check-acroform-fill` pdf-lib and `check-bug-report` html2canvas-pro pattern). Stub
  blocks stay for flow, error paths and speed.
- **The smell:** a stub that had to assume what the library accepts encodes a claim; the
  claim needs a real-dependency proof.
- CDN-loaded libraries: nothing in CI runs the real code unless a harness routes it in deliberately.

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

## Layered UI: rendered is not reachable
`offsetParent` proves painted, not reachable.
- **Hit-test, don't just render-test.** A control that must stay usable while a layer is
  open: assert `document.elementFromPoint(cx, cy)` (its center) is the control or a
  descendant; if covering is intended, assert that.
- **Every new layer gets an occlusion scenario** on each screen family it can appear on,
  hit-testing the controls half-exposed at its edges.
- **A cap is proven BINDING, never assumed.** Force content past the cap, then prove both:
  rendered extent ≤ cap AND the content demands more (height: `scrollHeight`; width: the
  intrinsic `max-content` width, since `scrollWidth` proves a width cap only where content
  overflows sideways).
- **A satisfied constraint does not say what paid for it.** Beside
  `scrollWidth <= clientWidth`, assert the SACRIFICE ORDER: protected elements keep their
  natural size (icon width, touch-target minimum), and no shrinkable label is ellipsised
  (`scrollWidth > clientWidth` on a visible label fails).
- **To measure an intrinsic need, neutralise the absorber first:** `flex: none;
  overflow: visible` on the children, `flex-wrap: nowrap; width: max-content` on the
  container; read; restore.
- **Sweep a band at every width.** Asserting a layout across widths: resize through EVERY
  integer width in the band, boundaries included (`max-width: 768px` and `min-width: 768px`
  both match 768). A method for that assertion, not a standing gate; keep it to the band changed.
- **Assert the state DURING a transition**, not only the endpoints.
- **Screenshot the new interaction at 1440×900** before/during/after while authoring; look
  at the pixels before shipping.

## Required UI scenario patterns
`ui-tester` emits these generic scenarios by default (beyond S1–S4) for every app;
runnable source: the `NAV:`/`CTRL:` tests in `templates/ui-tests/tests/app.spec.js`.
- **Back-flow / no-loop** — per drill-down hierarchy: go deepest, press the in-app back
  control once per level, assert the path **strictly unwinds** (each back lands on the
  prior page, never revisits the page just left). Catches circular/ping-pong back navigation.
- **Single primary action** — each view exposes exactly one primary CTA of a kind (one
  "Add X"). Catches duplicate/ghost controls.

Any new client-side navigation or back affordance **requires a back-flow test** (back
returns to the page you came from, via a nav stack, not the last page visited).

## UI coverage gates (blocking)
Five gates every project's UI suite keeps. The kit meets the first four with a scenario (in
parentheses); the fifth is the runner's config, enforced by `check-ui-viewports.js` from
the ui-suite composite, so a green SUITE says nothing about it. **A gate is its PROPERTY,
not the kit's scenario:** a project may drop the kit's scenario, never the property: a
substitute test proves it for every surface the gate names.
- **Console-error gate.** Attach `page.on('pageerror')` and `page.on('console')` (type
  `error`); **fail if either fires** during load or interaction (S1, S3, ENTRY)
  (`design.md` → *Script loading*). No allow-list without a written reason in the test file.
- **Dismissers are proven, not assumed.** Every modal, drawer, popover or overlay: open
  it, dismiss via its close/X/Cancel control AND Escape AND the backdrop (where one
  exists), asserting the container is hidden after each (DISMISS).
- **Overlays fit and scroll, on an iPhone too.** Before its dismissers run, every overlay
  or pop-over a control opened (a dialog, the ⋮ menu, Archived (N), a type-ahead list, any
  ARIA menu or listbox) fits the visible screen and scrolls by finger: nothing cut off by
  `overflow: hidden`, nothing pinned past the screen edge, no `touch-action` or `touchmove`
  lock, a scroll that moves. DISMISS runs `fitProblems()` (`tests/lib/fit.js`) on each; a
  check past its 2s cap is a `fit-budget` note, not a defect. An overlay opened by TYPING:
  the project's own scenario asserts `fitProblems(locator)` is empty. Keep the kit's
  `iphone` project (the only WebKit one; a Chromium phone profile does not replace it).
- **Coverage = controls clicked, not screens visited.** Every interactive control is
  exercised at least once (S3); a screen-level smoke test does not cover its controls.
- **Every deployed HTML entry point is tested.** A project shipping more than one page (an
  app plus an admin/vendor console) declares the extra pages in `APP_PAGES` so each gets
  the load gate (ENTRY); rich pages get their own suite. A page with zero tests is a release blocker.
- **Three viewport classes, declared in the runner's project list.**
  `.main/CODE_RULES.md` requires laptop, tablet AND phone: `playwright.config.js` declares a
  project in each class (scenarios run only at declared widths; S4 sets 390 itself). A
  green suite is no evidence: read the `projects` list, or let `check-ui-viewports.js` (run
  by the `ui-suite` composite on every UI job) read it:
  - **Bands are width CLASSES, not your breakpoints** (tablet from 768, laptop from 1024);
    a project's own breakpoints are not passed in, so compare its printed bands with your
    design's tiers.
  - **Two stages, both flags, every time.** Pre-run IMPORTS the config and writes a
    `--declared` mapping; post-run passes it back with the JSON `--report`.
    **`--report` without `--declared` is refused (exit 22).** Readings that differ: CANNOT
    CHECK (exit 21); agreeing, the verdict uses the pre-run reading. The config must still
    import after the run.
  - **The verdict is SCHEDULED:** a band is covered when a project declared at that width
    has a NON-SKIPPED result. None, or all skipped: FAIL. A green SCHEDULED verdict does not
    say a test executed.
  - **RENDERED needs the witness, CALLED first:** per class, **RENDERED** when a result
    carries the kit's `rendered-viewport` witness at a width in the class, else
    **SCHEDULED-only** (exit code unchanged). Request the `renderWitness` fixture and call
    `renderWitness();` as the first statement of every test you write; requested but not
    called stays SCHEDULED-only. Keep it non-`auto`; it misses a later
    `setViewportSize()`; a hook or fixture calling it forges it.
  - **A test that can end at an undeclared width says so:** push
    `{ type: 'viewport-override' }` onto `test.info().annotations` (the kit's S4 does) so
    the gate stops counting it; without it, a run of only such tests certifies every band.
    Applies to `setViewportSize()`, `test.use({ viewport })`, `base.extend({ viewport })`
    and anything else with that property.
  - **Declare a json reporter** (else CANNOT CHECK, job fails). The composite's
    `PLAYWRIGHT_JSON_OUTPUT_FILE` redirects one but adds none, so its `outputFile` need not
    match `report-path`. Never substitute `playwright test --list`.
  - **It catches DRIFT, not FORGERY** (a shard, filter, device spread or deleted project
    narrowing the config); never a security property.
  - **One spec set, one viewport source:** `qa.yml` and `qa-live.yml` share the `projects`
    list. An independent laptop-width net is your own stubbed harness tier with per-test viewports.

  Evidence: `docs/standards/viewport-classes-history.md`.

**Completion gates, not sequencing gates:** all pass before done; the next task never waits
for a suite (`global.md` → *Parallel Tasking via Subagents*). Batch independent tasks into
one suite run.

## Sandboxed local runs (agent sessions)
A sandbox run can fail for environment reasons alone.

**Two rules, both absolute:**
- **Never weaken a test to make a sandbox run green:** no relaxed assertion, added retry or
  skipped case.
- **Never disable TLS verification or unset `HTTPS_PROXY`.**

A scenario that cannot run here: **supply the missing thing** (an unreachable app host → a
local static server with `APP_URL` pointed at it). A blocked runtime CDN import needs
vendoring, rewriting or proxying instead.

### The case worth knowing: a reachable backend proves nothing about boot
- **Backend reachability decides nothing**, either way: an app importing a dependency from
  a CDN at runtime (`esm.sh`) can fail to boot while its backend answers and the page serves 200.
- Blocking is **selective** and per environment (egress policy): re-measure with `curl` in yours.
- Browser-side network failures: `global.md` → *Network Access Playbook*.

### Recording what your project cannot run here
**Record the limit in the PROJECT's `CLAUDE.md`** (`.main/TESTING.md` after the split): the
date, the causes, and what would make it wrong.
- **Grade on whether a thing WORKS, not a stand-in:** a binary present, an install exiting
  0 or a green aggregate run (skips count green) is not a launch or an executed scenario
  (`code-review-standard.md` → *Fail-Open Guards*).
- **Absent is not unavailable.** A browser missing from the image may be installable
  (`ui-suite/action.yml` installs browsers as a normal step). Run the ladder, never judge by eye:

  ```
  node .github/scripts/browser-ladder.js chromium
  ```

  It tries the present browser, then `playwright install`, then `install --with-deps`,
  **launching after each**. Exit 0: no ceiling for that browser; exit 1 quotes the launch
  error (the record's evidence). CommonJS: it runs only beside .github/scripts/package.json
  (`"type": "commonjs"`); the two install together. **Grade on whether the browser
  LAUNCHES**, never on an install's exit code or a dependency-phase abort.
- **The ladder cannot fetch your build but the preinstalled one launches:** a LOCAL-ONLY
  wrapper config pointing `launchOptions.executablePath` at the preinstalled browser is the
  exception to `global.md`'s rule against pinning it.
  - Keep it out of git via the exclude file `git rev-parse --git-path info/exclude` prints.
  - Report every result as run on that build (name the Chromium version, not the build
    your Playwright expects); hidden from git, CI and the UI-suite env guard never see it.
  - Record the ceiling as the ladder printed it.
  - The wrapper EXTENDS the kit's ES-module `playwright.config.js`:
    `import base from './playwright.config.js'; export default { ...base, use: { ...base.use, launchOptions: { ...base.use?.launchOptions, executablePath: '<path>' } } };`.
    A fresh config, or `use` without `...base.use`, drops `baseURL` and every shared setting.

Before blaming the code, **falsify any bound you just added** (a new timeout or limit): that
shows only that the bound is not required for the failure; "it pre-existed" needs a run on
the parent commit.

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
