# Claude Test & QA Directives

This is the exportable directive for downstream projects. Import it into your
project's `CLAUDE.md` or agent configuration.

## Key docs — index (read on demand)

Know this index; fetch a doc when working in its area. Do **not** bulk-read
everything at session start — that burns context on material the task may never
touch.

### docs/
- `docs/standards/automations.md` — CI monitor workflow, PR lifecycle additions, escalation additions
- `docs/standards/cicd-setup.md` — canonical CI/CD install procedure (workflow templates, monitors, secrets/variables)
- `docs/standards/code-review-standard.md` — Blocking vs. non-blocking review criteria
- `docs/guides/usage-guide.md` — Agent installation, review boundaries, and .agent-reports/ organization
- `docs/standards/ci-triage.md` — Expected vs. real CI failures, workflow trigger rules
- `docs/standards/pr-mechanics.md` — evidence and edge cases behind `git.md` → *PR Lifecycle* (missing wakes, verdict-gate exits, the reaction ladder, review metering)
- `docs/standards/session-mechanics.md` — evidence and edge cases behind `global.md`'s session-behaviour rules
- `docs/standards/hosting-mechanics.md` — evidence and edge cases behind `global.md` → *Hosting & Deployment*
- `docs/standards/viewport-classes-history.md` — measurements, withdrawn designs and review rounds behind the three-viewport-classes gate (→ *UI coverage gates*)

### QA/data agents — ship in the directives-toolkit plugin
Agents arrive via the `directives-toolkit` plugin (see `global.md` → *Skill Bootstrap*) and are namespaced `directives-toolkit:*`. Nothing is fetched into
`.claude/`; the full body loads when an agent is invoked. Source:
`claude.directives/plugins/directives-toolkit/agents/`.
- `test-verifier` — independent QA verification agent (runs the suite, merge verdict)
- `pr-readiness-reviewer` — final merge gate agent
- `ui-tester` — Playwright browser testing agent
- `supabase` — data/backend specialist (per `data.md`)

No command orchestrates them: the session runs them itself, per *QA before merge* below.

Code review and security review are **not** toolkit agents — they come from
Anthropic-official sources (owner ruling, 2026-10-07), enabled in each project's
`.claude/settings.json` and installed by the environment setup script. The
reason is the native-first rule: a capability Anthropic ships and maintains is
preferred over one this toolkit would have to keep current itself.
- Code review → `pr-review-toolkit:code-reviewer`; deep test-coverage critique →
  `pr-review-toolkit:pr-test-analyzer`
- Security review → the built-in `/security-review` skill on demand, plus the
  official `security-guidance` plugin's automatic hooks (edit/turn/commit-time)
- Quick CI status checks are done inline via `mcp__github__actions_list`; a
  failed run on a PR arrives as a native PR wake

### templates/ — fill-in artifacts
- `templates/CLAUDE-template.md` — project CLAUDE.md scaffold (used by `/new-repo`)
- `templates/implementation-summary-template.md` — required before invoking reviewers
- `templates/pr-checklist.md` — PR readiness checklist
- `templates/project-test-plan-template.md` — test plan structure

The test-verifier report format lives inline in its agent definition inside the
plugin; code/security review findings are written to `.agent-reports/` by the
official reviewers (*QA before merge*). Workflow and
Playwright-kit installation is `docs/standards/cicd-setup.md`'s job — don't
re-derive it from the tree.

## QA before merge (owner ruling, 2026-10-16)
Before a PR leaves draft, the **main session** launches the QA agents itself, one
level down (a subagent cannot spawn subagents), choosing each call's `model` per
`global.md` → *Subagent Model Selection*. Pass each one the branch, the changed
files (`git diff --name-only origin/main...HEAD`), the app URL, `.agent-reports/`
and the PR number. Every report goes under `.agent-reports/`.
1. **`test-verifier`** — tests, lint, syntax, secrets. Wait for it.
2. **`ui-tester`, at most 3 rounds.** Pass `round: <N> of 3` and, from round 2,
   the previous `.agent-reports/ui-test-report.md`. On a fail with a targeted
   fix, apply the minimum fix yourself, run `/commit-chk`, commit, push, and confirm the
   deploy serves that commit before the next round. After 3 rounds without a
   pass, or on an escalation, stop the loop, tell the owner, and still go on to
   step 3 so the picture is complete. A report whose
   *Occlusion & Transition Evidence* section is empty did not run that phase:
   count it as a skipped phase, never a pass.
3. **Reviews, in parallel:** `pr-review-toolkit:code-reviewer` and
   `pr-review-toolkit:pr-test-analyzer` (if the plugin is missing, the built-in
   `/code-review` replaces the first and the second is skipped); plus
   `/security-review` when the change touches auth, sessions or credentials,
   tokens or secrets, GitHub Actions secrets or environment variables, HTML
   built from user or API strings, external calls, dependencies, or
   infrastructure, hosting and CORS config.
4. **`pr-readiness-reviewer`**, last, after the reviews are collected.

Batch it: run the sequence once over a batch of finished tasks, not per task.
⛔ Nothing else writes the checkout while the agents read it; other work goes
into an isolated worktree and lands after.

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
- Reviewer agents never edit code unless explicitly told to.
- Test commands never need production credentials.
- A check that cannot run locally: say why and name the closest substitute.
- Destroying data and backend changes: `data.md` → *Reversible-by-Design Backend Changes*.
- Scheduling allowlist: `.claude/settings.json` copied verbatim from
  `templates/claude-settings.json`, never hand-edited (`global.md` → *Scheduling Tools Never Prompt*).

## Session start — required actions

Execute these before any task work:
1. Read `CLAUDE.md` for current project state (and any Project-Specific Test Scenarios)
2. Do not subscribe to open PRs as a session-start step — subscription is
   harness-side on open and governed by `git.md` → *PR Lifecycle*
3. Read the last run's status ONCE via `mcp__github__actions_list` to catch up on
   failures since the last session — a single catch-up read, never a poll loop
   (`git.md` → *GitHub API Quota Economy*)
4. Confirm `qa.yml` and `qa-live.yml` are present in `.github/workflows/` — add any missing from `templates/workflows/`

## Playwright (owner ruling, 2026-09-24)
- Always use `page.goto('./')`, never `page.goto('/')`
- Normalize `APP_URL` to end with `/` in `playwright.config.js`
- `API status: no call` is expected for a local run that cannot reach the backend;
  the auth-gated scenarios self-skip when no credential is available from EITHER
  source — the env var, or a login form that ships a working one in a
  visible, editable password field. The
  `UI Tests (local server)` job itself is **blocking** — only those skipped
  scenarios are exempt, never a real Playwright failure (→ *CI triage*)
- **A scenario that can skip needs a budget sized for the day it stops
  skipping.** Its observed runtime is zero, every run, which reads exactly like
  "fast" to anyone sizing from history — so the scenario with the least evidence
  behind its budget is the one that looks safest. Treat "it has always been
  fast" as **inadmissible** where the observed runs are skips: that is zero data
  presented as reassurance, the same shape as a green that verified nothing.
  Where a scenario can `test.skip()` on a missing precondition, give it an
  explicit budget sized for its FIRST REAL run and name the unlocking
  precondition in the comment beside it; and when a precondition is newly
  satisfied in a repo — a credential set, a page declared, a flag flipped —
  re-read that budget **before** the first run, not after it times out.
  `claude.insurance`, 2026-08-25: their auth scenario carried no
  `test.setTimeout` and inherited the 30s config default, ran for the first time
  ever the hour a credential was set, and measured 11.0–12.1s across four
  profiles — the thinnest margin in their suite, on the one scenario nobody had
  ever timed. Note what else lands that day: a scenario's first real run tends to
  exercise several never-exercised things at once, so an unbudgeted timeout there
  may be a newly-loud gate check rather than a cost problem.
- **"No auth gate" is a WINDOW unless the project makes it a proof.** The kit
  settles, looks, and reports absence — but absence at time T is not evidence of
  absence at T+1, so an app whose gate-determining request is still in flight
  produces a green on auth that was never exercised. No timeout value fixes this;
  a bigger number changes how OFTEN it happens, never WHETHER it can. Set
  **`TEST_AUTH_READY_SELECTOR`** (a selector matching whichever outcome occurs —
  the gate itself OR the authenticated app shell) or **`TEST_AUTH_READY_REQUEST`**
  (a substring of the URL whose settling decides the gate), and the answer becomes
  a decided one. In CI set them as repository **variables**, not secrets — the
  qa carriers pass `vars.TEST_AUTH_READY_*` through the ui-suite composite, and a
  masked selector is unreadable in a failure message (#320). Both optional: unset, behaviour is unchanged and the report
  simply says the answer was `windowed` rather than `proven`. **That second half
  is the point** — the defect was never the window's length, it was that a
  windowed answer and a proven one were indistinguishable in the output.
  A configured condition that never resolves FAILS rather than falling back,
  because a silent fallback rebuilds exactly that ambiguity. A selector naming
  only the gate times out on every signed-in run — it must match either outcome.
  The AFTER-login counterpart is optional **`TEST_AUTH_SUCCESS_SELECTOR`** (also a variable, `vars.TEST_AUTH_SUCCESS_SELECTOR`): a selector only the signed-in view shows, which S2 requires VISIBLE after submitting the credential and FAILS without (#379); unset, S2 reads the gate clearing as success, as before.
- **`waitForFunction`'s page function must be SYNCHRONOUS.** An `async` one is
  invoked exactly **once**. Playwright adopts the Promise it returns, and whatever
  that Promise settles to — `false` included — ends the wait. It never polls
  again. So the condition is evaluated at t≈0 and never actually waited *for*.
  Poll from Node instead: `expect.poll()`, or a loop over `page.evaluate`, both of
  which await.

  Measured on `playwright-core` 1.62.1, again on 1.63.0 (2026-10-06: 303ms
  `true`, 7ms `false`, `TimeoutError` at 1207ms) and on 1.64.0 (2026-10-08:
  295–314ms `true`, 3–4ms `false`, `TimeoutError` at 1205ms). A page flag flipped to `true` at 300ms,
  2000ms budget, one character between the two rows — and identical in every
  polling mode (`raf`, default, and a fixed interval):

  | page function | outcome |
  |---|---|
  | `() => window.ok` | resolved at **307ms**, value `true` — polled, correct |
  | `async () => window.ok` | resolved at **4ms**, value `false` — one shot, wrong |

  **The `timeout` is not the broken part.** An async function awaiting 1500ms
  under a 1200ms budget does raise `TimeoutError`, at 1202ms — the bound still
  holds over that single invocation. What is missing is the *waiting*: the call
  returns a handle to `false` and the spec proceeds as though the condition held.

  That is why it survives review. It reads as a guard, it is a guard everywhere
  except in the one mode nobody tests, and a green run is exactly what it
  produces. Found in `claude.prop`'s S28, where a 15-second seed poll had been
  resolving instantly since the day it was written.
- **Poll the side of the write you are about to assert on.** A store whose
  `save()` writes a local cache synchronously and then fires an UNAWAITED remote
  upsert has two observable states, and a poll that watches the cache reports
  success while the remote still holds nothing. Any assertion that reloads in
  between is racing a write it never waited for. Poll the persisted side — read
  back what the reload will read.

  Measured in `claude.prop`, POSTs throttled to 400ms to stand in for a loaded CI
  runner:

  | observation | at |
  |---|---|
  | page cache hit 4 rows | 83ms — the account held **0** |
  | the account reached 4 rows | 492ms |

  Unthrottled the gap measures 0ms — which is the **resolution of the
  measurement, not the absence of a window**. The unawaited upsert is still
  unsettled for some interval after the synchronous cache write on an idle
  runner; load only widens it enough to observe. Do not read an unthrottled
  green as intrinsically safe: it is the same race, sampled too coarsely to see.
  That is why five weeks of local runs never found it and one shared runner did.

## Authenticated flows (auth-gated apps)
Local CI (`qa.yml`) runs Playwright against a local server that **cannot reach
the backend**, so auth-gated views (login, portal, drill-downs) are untestable
there and those scenarios self-skip when no credential is available (an empty
`TEST_AUTH_CREDENTIAL` and a login form that ships none). The
`ui-tests` job itself stays **blocking** for everything it can reach (→ *CI triage*); only the auth-gated scenarios are exempt, by skipping. The **canonical
mechanism for testing authenticated flows is `qa-live.yml`**: it runs Playwright
against the deployed URL and logs in with a per-project seeded test account
(`TEST_AUTH_CREDENTIAL` secret + `APP_URL` variable). Its live step is blocking —
a failure there must be fixed before work is done.
- **Why live, not local:** agent sandboxes and CI runners are commonly firewalled
  from the live backend (e.g. a Supabase `403` at the proxy), so local Playwright
  cannot render authenticated views. Seed a test account and test against the
  deploy.
- Any app with an auth gate must wire `qa-live.yml` + the seeded credential —
  unless its login ships a working credential in a visible, editable password
  field, which the suite submits as it stands; setting the secret there
  overwrites a value that works (directives#312). A prefilled text or PIN field
  is not read as one, so that gate still needs the secret
  (`cicd-setup.md` Step 5). An
  authenticated flow with no live coverage is a **coverage gap, not
  "untestable"** — and a UI change shipped without a `ui-tester` run is a
  readiness blocker (see the `pr-readiness-reviewer` gate).

## Rendered-verification gate (visual changes) (owner ruling, 2026-07-22)

A change that alters rendered UI is not "done" until Playwright has actually
rendered the changed surface and asserted the *visible outcome* — never a proxy
(`node --check`, html-validate, boot-smoke, a DB/SQL check, or reading the
diff). Add or extend a scenario that asserts the **specific** change (the new
value, the now-visible control), not merely that the screen loads.
- **Unauthenticated surfaces** (public pages, pre-auth/login states, static
  components): run the check **locally before pushing**.
- **Auth-gated surfaces** (portals, drill-downs, anything behind login): local
  runs can't reach the backend, so the check is **`qa-live`** — do **not** report
  the change verified until qa-live's live step has **passed for it**. "Static
  checks are green" / "it will run in CI" is not verification. If the gate hasn't
  passed yet, report status as *pending visual verification*, not done.

## Persistence matrix (changes that save data) (owner ruling, 2026-10-16)
The rendered gate above checks the screen right after the action. That is not
enough for anything a user SAVES: the classic bug is a value that looks right
after Save, is wrong when the panel is reopened, and is right again only after a
full refresh (a stale in-memory copy). Measured in a downstream app, 2026-10-16:
deleting a field passed its test, adding one failed at the reopen, and the owner
found it by hand. So for any change that creates, edits or deletes saved data:

- **Every sibling operation, not just the one touched or reported.** If the
  object can be added, edited/renamed, moved/reordered and deleted, test all of
  them. A fix to delete is a reason to test add.
- **Every checkpoint, the same expected value at each:**
  1. right after Save;
  2. close and reopen the same panel or dialog, with no page reload;
  3. navigate elsewhere in the app and back, with no reload;
  4. full page reload;
  5. a fresh browser context (new `context`, so no in-memory or local cache);
  6. every OTHER screen that shows the same data (a list, a preview, a
     downstream page). Name them before testing.
  A value that differs between checkpoints is a stale-state bug, even when the
  last checkpoint is right.
- **An owner-reported bug starts as a failing test.** Write the owner's exact
  steps as a Playwright test, run it, and see it FAIL before touching the code.
  Fix, then see it pass. The test stays in the suite as the regression guard.
- **Report it as a grid**: operations down, checkpoints across, PASS/FAIL in
  each cell, with screenshots of checkpoints 2 and 4 (where stale state shows).
  The grid goes in the PR body. A missing cell is not a pass; until the grid is
  full the change is *pending verification*, never done.
- **Auth-gated or backend-backed screens** are not exempt because a local run
  cannot reach the backend: run the grid against the deployed app (`qa-live`
  or a session's own browser on the deployed URL) after the merge deploys it,
  and post it on the merged PR. Before merge the PR body lists the grid marked
  *pending live verification* (`git.md` → *Before merging*); the change is not
  done until the posted grid is full.

## Assert the outcome, not the mechanism (owner ruling, 2026-08-01)
The gate above says *render it*. This one says *what to assert once you have*. A
test written from the implementation confirms the implementation.

**Name the observable outcome first, then write the assertion against it.** "The
legend opens", "no arrow crosses a box it doesn't connect", "no filename is shown
until asked for" — not "the click handler fires", "the router returns a path",
"the toggle sets a class".

Three failure shapes:
- **Driving the app the way you built it.** `page.click('.rs')` by selector hits
  an 18px handle a real hand cannot find; `mouse.down()` + `move()` never sends a
  wheel or touch event at all. Exercise the **whole input surface** — pointer,
  wheel/trackpad (`deltaX` with `deltaY` of 0 is a real gesture), touch
  (multi-pointer), keyboard — not just the one path you coded against.
- **Testing only the shipped state.** A layout check that runs on the default
  arrangement proves nothing about the arrangement a reader makes. Perturb it —
  drag, resize, collapse, filter — then re-assert. Where a feature crosses a
  browser-session boundary (auth, magic links, impersonation, tokens,
  sessionStorage, multi-tab), enumerate the **transitions**, not the landing
  state: *arrive → work → refresh → duplicate tab → exit → expiry*. Two
  individually-correct rules can leave a live gap between them.
- **Asserting a proxy.** "The handler ran" / "the class is set" / "CI is green"
  are not the outcome. If the assertion would still pass with the visible result
  wrong, it is testing the wrong thing.

Two more shapes, from data and identity rather than interaction:
- **Selecting the subject from live data.** "Pick the first X and assert its rows"
  breaks the day someone creates an empty X, and auto-skips forever if no X ever
  existed — green while covering nothing. The selection predicate must encode the
  property asserted (pick an X *with rows*), and the fixture must be **seeded, not
  skipped**: a missing fixture fails review **whatever reason the skip carries**,
  since a reason is not a fixture. Only an approved N/A is an accepted skip. CI
  cannot enforce this yet — the skips live in
  `templates/ui-tests/tests/app.spec.js`, not the `ui-suite` action, and no
  skipped-result gate exists.
- **One identity cannot see multi-identity bugs.** Anything tenant-, role- or
  user-scoped needs a scenario where two identities touch the same feature —
  a write landing under the wrong identity is indistinguishable from "not
  saving". Asserting that the surface *names* its tenant is a partial mitigation,
  not a substitute: it still passes while the write goes to the wrong place. The
  kit wires one identity only (`TEST_AUTH_CREDENTIAL` is singular throughout), so
  a project needing this scenario adds the second credential itself first.

When a human reports a defect the suite passed through, the fix is **two**
commits' worth of work: the defect, and the assertion that would have caught it.
Shipping only the first guarantees the next one in that class also ships. Name
which of the seven shapes it was — untested input modality, untested state or
transition, asserted proxy, unmodelled data, single identity, **stubbed
subject**, or **occluded control** (the last two below).
A "more tests" response that names none of them is rigor applied to the part
already covered.

## Stub the collaborators, never the subject (owner ruling, 2026-08-18)

A stub stands in for something the test does not claim to prove. The moment the
stubbed thing IS the claim, every pass is vacuous — and it fails in the worst
way available: green forever while the feature has never worked once.

The shipped incident that names this shape: the 🐛 bug-report screenshot. The
harness stubbed the capture library with a tiny canvas, proving the whole flow —
open, capture, upload, insert, degrade — while the REAL library (html2canvas
1.4.1) threw on the first `oklch()`/`color-mix()` in the app's own CSS. The
capture had **never succeeded in production**; every stubbed run passed. The
owner found it by using the feature.

The rule, with its trigger:
- **A third-party library that processes the project's own content** (its CSS,
  DOM, PDFs, images, fonts — anything the project authors and the library must
  parse) gets at least ONE harness block running the REAL library against the
  REAL content. Pin it as a devDependency and route its CDN URL to the
  node_modules copy (the `check-acroform-fill` pdf-lib pattern; now also
  `check-bug-report` + html2canvas-pro). Stub blocks remain right for flow,
  error-path, and speed — the real block is the one that catches "the library
  rejects our content".
- **The smell:** if writing the stub required assuming what the library accepts
  ("returns a canvas", "parses the page"), that assumption is a claim, and a
  claim needs a real-dependency proof. A stub that encodes the answer is the
  test grading its own homework.
- CDN-loaded libraries make this worse: no install step, no version bump in a
  lockfile, nothing in CI ever executes the real code unless a harness routes
  it in deliberately.

## Layered UI: rendered is not reachable (owner ruling, 2026-08-18)

`offsetParent` proves an element is painted. It does not prove a hand can reach
it. Overlays, menus, drawers, sticky bars and toasts sit ON TOP of controls that
still pass every render assertion — the control is visible in the DOM's opinion
and covered in the user's. (Companion to the existing lesson that `.hidden` is
intent and only layout proves it took effect — this is that lesson one layer
higher.)

- **Hit-test, don't just render-test.** For a control that must stay usable
  while an overlay/menu/panel is open: assert
  `document.elementFromPoint(cx, cy)` (the control's center) resolves to the
  control or a descendant. If the covering is intentional, assert THAT instead —
  a control silently swallowed by a layer is the "visible control that refuses"
  antipattern either way.
- **Every new layer gets an occlusion scenario**: open it over each screen
  family it can appear on and hit-test the controls that remain half-exposed at
  its edges. A layer tested only on the screen it was built against ships its
  overlaps with every other screen untested.
- **A cap is proven BINDING, never assumed.** When asserting a size/position
  cap, force the content past the cap first, then prove both halves: rendered
  extent on the capped axis ≤ cap, AND the content demands more than the cap.
  For height caps that demand is `scrollHeight`; for width caps it is the
  intrinsic (uncapped / `max-content`) width — wrapping content grows down,
  not sideways, so `scrollWidth` proves a width cap only where content
  genuinely overflows horizontally. A cap asserted against short content
  passes vacuously.
- **A satisfied constraint does not say what paid for it.** `scrollWidth <=
  clientWidth` is green when a flex child shrank, truncated or collapsed to
  zero to make it fit. So assert the SACRIFICE ORDER alongside the constraint:
  each protected element keeps its natural size (an icon its intrinsic width,
  a touch target its minimum), and a shrinkable text child is not ellipsised
  (`scrollWidth > clientWidth` on a visible label fails it). Measured in
  `claude.insurance` (2026-10-15): one app bar rendered its brand logo, which
  was also the link home, at 0px across one band and an ellipsised wordmark
  ("Ha…") across another, with every overflow assertion passing throughout.
- **To measure an intrinsic need, neutralise the absorber first.** On a flex
  container whose children can shrink, the container's `scrollWidth` reports
  what the layout SETTLED FOR, not what it wanted. Set `flex: none; overflow:
  visible` on the children and `flex-wrap: nowrap; width: max-content` on the
  container, read, then restore: freed children otherwise wrap to a second
  line (the reading is one line's width), and a container wider than its
  content reports its own width, not the content's. Measured in `claude.insurance`
  (2026-10-15): a nav breakpoint taken from the un-neutralised reading was
  1045px, but one child was already squeezed to 55px of its natural 83px; with
  the absorbers neutralised the bar needed 1130px, and two PRs had been built
  on the 85px-low number.
- **Sweep a band at every width; a defect between two samples is invisible.**
  When asserting a layout across a range of widths (a responsive fix, a new
  breakpoint), resize one page through EVERY integer width in the band, its
  media-query boundaries included (range queries are inclusive, so
  `max-width: 768px` and `min-width: 768px` both match at exactly 768). Any
  coarser step leaves gaps a defect can sit in. Measured in `claude.insurance`
  (2026-10-15): two of three defect bands lay entirely between two clean
  samples. This is the method for that assertion, not a standing CI gate: keep
  the sweep to the band being changed.
- **Interactions have transitional states, and they are testable.** A dialog
  that hides itself mid-flow, a button disabled during an await, a screen that
  flashes between two paints — assert the state DURING the transition (element
  still visible while capture runs, dialog gone immediately on send), not just
  the endpoints. "Clunky" is usually a transitional state nobody asserted.
- **Screenshot the new interaction at 1440×900** in its before/during/after
  states while authoring the harness, and look at the pixels before shipping.
  Assertions catch what they name; a screenshot catches what nobody thought to
  name. This class of bug (flicker, squeeze, cover) is invisible to the DOM
  query that causes it.

## Required UI scenario patterns
`ui-tester` emits these generic scenarios by default (beyond S1–S4) for every
app; runnable source is the `NAV:`/`CTRL:` tests in
`templates/ui-tests/tests/app.spec.js`:
- **Back-flow / no-loop** — for each drill-down hierarchy, go deepest, then press
  the in-app back control once per level and assert the path **strictly
  unwinds**: each back lands on the prior page and never revisits the page just
  left. Catches circular/ping-pong back navigation.
- **Single primary action** — assert each view exposes exactly one primary CTA of
  a kind (one "Add X"). Catches duplicate/ghost controls.

Any new client-side navigation or back affordance **requires a back-flow test**
(companions the origin-aware-back coding standard: a back control returns to the
page you came from, tracked via a nav stack — not the last page visited).

## UI coverage gates (blocking)
Five gates every project's UI suite must satisfy. The kit enforces the first
four with a scenario (named in parentheses); the fifth is a property of the
runner's config rather than of any test, so no scenario can carry it —
`check-ui-viewports.js` enforces it from the ui-suite composite instead, and a
green SUITE still says nothing about it. Project-specific suites must keep all
five. **A gate is its PROPERTY, not the kit's scenario** — the name in
parentheses is how the kit meets it, and a project that carries its own
scenarios in place of the kit's (a refresh may keep, port or drop each one)
meets the gate with any test proving the same property for every surface the
gate names. Dropping the kit's scenario is fine; dropping the property is not
(#322):
- **Console-error gate.** Every UI test run attaches `page.on('pageerror')` and
  `page.on('console')` (type `error`) and **fails if either fires** during load
  or interaction (S1, S3, ENTRY). An uncaught error on load is a broken page even
  if the screen "looks" rendered — one throw silently kills every handler bound
  after it (see `design.md` → *Script loading*). No allow-lists without a written
  reason in the test file.
- **Dismissers are proven, not assumed.** For every modal, drawer, popover, or
  overlay: open it, then dismiss via its close/X/Cancel control AND Escape AND
  the backdrop (where one exists), asserting the container is actually hidden
  after each (DISMISS).
- **Overlays fit and scroll, on an iPhone too** (owner ruling, 2026-10-25;
  `design.md` → *iPhone and iPad*). Before its dismissers run, every overlay or
  pop-over a control opened (a dialog, the ⋮ menu, Archived (N), a type-ahead
  list, any ARIA menu or listbox) must fit the visible screen and scroll by
  finger: nothing cut off by `overflow: hidden`, nothing pinned past the screen
  edge, no `touch-action` or `touchmove` lock, and a scroll that actually moves.
  DISMISS runs `fitProblems()` (`tests/lib/fit.js`) on each. A check that does
  not finish in its 2s cap is recorded as a `fit-budget` note, not a defect. An
  overlay opened by TYPING (a /command list, an @mention) is out of DISMISS's
  reach, so the project's own scenario opens it and asserts
  `fitProblems(locator)` is empty. Keep the
  kit's `iphone` project: it is the only one in WebKit, the engine every iPhone
  browser uses, and a Chromium phone profile does not stand in for it.
- **Coverage = controls clicked, not screens visited.** Every interactive control
  is exercised at least once (S3). A screen-level smoke test does not count as
  coverage for that screen's controls.
- **Every deployed HTML entry point is tested.** If a project ships more than one
  page (an app plus an admin/vendor console, say), declare the extra pages in
  `APP_PAGES` so each gets the load gate (ENTRY), and give rich pages their own
  suite. A page with zero tests is a release blocker.
- **Three viewport classes, declared in the runner's project list.**
  `global.md` requires laptop, tablet AND phone, so `playwright.config.js` must
  declare a project in each class. Two phone profiles read as coverage and are
  not: every other scenario runs only at the widths the list declares, so a
  phone-only list leaves S1, S3, DISMISS and ENTRY never executing at laptop or
  tablet width. (S4 sets 390 explicitly, so it runs the same everywhere.) This
  gate lives in the config, so a green suite is not evidence for it: read the
  `projects` list — or let `check-ui-viewports.js` read it, which the `ui-suite`
  composite does on every UI job. What that check requires of you:
  - **Bands are width CLASSES, not your breakpoints** (defaults: tablet from 768,
    laptop from 1024). Its OK line prints the bands it used — compare them with
    your design's tiers: a design whose widest tier starts at 1400 passes with a
    1024 laptop that never renders it. The composite does not yet pass a
    project's own breakpoints in (#328).
  - **Two stages, both flags, every time.** The pre-run pass IMPORTS the config
    (so `...devices[…]` is expanded, never pattern-matched) and writes what it
    DECLARES to a `--declared` mapping; the post-run pass passes that mapping
    back and reads the run's JSON report with `--report`. **`--report` without
    `--declared` is refused (exit 22).** The post-run pass imports the config
    again: where the two readings differ it reports CANNOT CHECK (exit 21), and
    where they agree the verdict is computed from the pre-run reading. So the
    config must still import after the run — a suite that leaves it unable to
    load refuses even though its widths never changed.
  - **The verdict is SCHEDULED.** A band is covered only when a project declared
    at that width has a NON-SKIPPED result — a test the run scheduled, not proof
    that a page was that wide or that the body ran. A report with no non-skipped
    result FAILS, and so does one where every test is skipped; passing is not the
    converse, so a green SCHEDULED verdict does not say a test executed.
  - **RENDERED needs the witness, CALLED first.** The same line prints a
    per-class disposition: **RENDERED** where a project declaring that class has a
    result carrying the kit's `rendered-viewport` witness at a width inside the
    class, **SCHEDULED-only** otherwise; it never changes the exit code. Request
    the kit's `renderWitness` fixture and call `renderWitness();` as the first
    statement of any test you write — requesting it without calling it stays
    SCHEDULED-only. Keep it non-`auto`; it does not see a later
    `setViewportSize()`, and a hook or fixture that calls it forges it (#349).
  - **A test that can end up at a width its project did not declare must say so.**
    Push `{ type: 'viewport-override' }` onto `test.info().annotations` and the
    gate stops counting its result; the kit's S4 carries it. `setViewportSize()`
    in the body, `test.use({ viewport })` and `base.extend({ viewport })` all do
    it and Playwright marks none of them, but the rule is the PROPERTY, not that
    list. Skip the marker and a run selecting only such tests certifies every band.
  - **Declare a json reporter.** Without one the post-run check has no report to
    read: CANNOT CHECK, and the job fails, so a missing report is never mistaken
    for a covered band. Its `outputFile` need not match `report-path`: the
    composite sets `PLAYWRIGHT_JSON_OUTPUT_FILE`, which redirects a json reporter
    but does not add one. Do not substitute a `playwright test --list` listing —
    it is not the run.
  - **It catches DRIFT, not FORGERY.** A config that narrows silently — a shard, a
    `.gitignore`, a filter, a device spread overwriting a literal, a project
    quietly deleted — is what it catches. A config written to deceive it defeats
    it; do not read a green SCHEDULED verdict as a security property
    (directives#349).
  - **One spec set, one viewport source.** The kit runs one suite against the
    local server (`qa.yml`) and the live URL (`qa-live.yml`),
    both inheriting the SAME `projects` list, so that list alone decides what
    widths the app is ever rendered at. A laptop-width safety net independent of
    it is an offline/stubbed harness tier with explicit per-test viewports, which
    you build; the kit does not provide one.

  The measurements, withdrawn designs and review rounds behind each of these are
  in `docs/standards/viewport-classes-history.md`.

These are **completion gates, not sequencing gates**: everything must pass before
the work is called done, but a task never waits for the previous task's suite to
finish before starting (`global.md` → *Parallel Tasking via Subagents*).
Verification runs concurrently with the next task; batching independent tasks
into one suite run is the norm, not a shortcut.

## Sandboxed local runs (agent sessions)
A test run inside an agent sandbox can fail for reasons that have nothing to do
with your suite. Measured 2026-08-26 in three sandboxes: `claude.trading` 5 local
failures / CI all green; `claude.insurance` **26 of 36** local failures / CI 24
passed 12 skipped 0 failed; this repo reproducing causes directly.

**Two rules, both absolute:**

- **Never weaken a test to make a sandbox run green** — no relaxed assertion, no
  added retry, no skipped case. That converts an environment limit into a
  permanently blinded check: the suite goes green and nothing reports that it
  stopped looking.
- **Never disable TLS verification or unset `HTTPS_PROXY`.** That is not a
  workaround, it is removing the check.

When a scenario genuinely cannot execute here, **supply the missing thing rather
than lowering the bar** (`claude.prop`): they answered an unreachable host by
starting a local static server and pointing `APP_URL` at it, every assertion
intact against the same built tree. Note it fixes an unreachable app *host* and
does not touch a blocked runtime import — a local server serves the same built
tree, so an absolute CDN module URL in it still resolves to the blocked host.
That case needs vendoring, rewriting or proxying the import.

### The case worth knowing: a reachable backend proves nothing about boot

`claude.insurance` had four scenarios fail to find their own UI while **Supabase
answered `401` in 0.63s** — host up, auth simply not supplied. The cause was one
layer up: the page imports its client at runtime from a CDN module URL on
`esm.sh`, that host is blocked here, so the ES module graph never resolves,
`main.js` never executes and the router never renders — while the page itself
serves 200.

So the obvious probe can stay positive while the environment is at fault. It can
*also* stay positive when the app has a real defect — a JavaScript exception, a
wrong route, a selector regression. **Backend reachability decides nothing in
either direction**; for an app that loads a dependency from a CDN at runtime, it
says nothing about whether the app can boot at all.

Blocking is **selective**, so "the sandbox has no network" is the wrong model.
What is blocked is set by each environment's egress policy, so these are dated
measurements from particular sessions, not a list that holds everywhere:
re-measure in yours.

| target | `curl` |
|--------|--------|
| `esm.sh` | `000` — no connection |
| `raw.githubusercontent.com` | `200` |
| `cdn.playwright.dev` | `400` (a response, so reachable) in the session this table was first measured in; `CONNECT 403` (a policy denial) from `claude.prop`'s web session on 2026-10-13, as was `playwright.download.prss.microsoft.com`, so `playwright install webkit` failed there |

For browser-side network failures, `global.md` → *Network Access Playbook* is the
governing rule and this directive does not restate it.

### Recording what your project cannot run here

Which scenarios can run in a sandbox depends on the app's dependencies, the
browser inventory, the egress policy and the runner — all of which move.
**Record the limit in the PROJECT's `CLAUDE.md`, with the date, the causes, and
what would make it wrong**, so the next session neither re-derives it nor trusts
it past its expiry.

Two things that repeatedly get this wrong, both measured on this PR:

- **Grade on whether a thing WORKS, not on a cheaper stand-in.** A browser binary
  present is not a browser that launches; an install that exits 0 is not a browser
  that launches; a green aggregate CI run is not the scenario having executed
  (`claude.insurance`'s green read 24 passed **12 skipped** 0 failed — a skipped
  case and a passing case produce the same green — the fail-open family,
  `code-review-standard.md` → *Fail-Open Guards*).
- **Absent is not unavailable.** A browser missing from the image may be
  installable — `ui-suite/action.yml` installs browsers as a normal step. Run the
  ladder rather than judging by eye:

  ```
  node .github/scripts/browser-ladder.js chromium
  ```

  It tries each rung — the browser already present, a plain `playwright install`,
  then `install --with-deps` — and **launches after every one**. Exit 0 means it
  starts here and there is no ceiling for that browser; exit 1 quotes the launch
  error, which is the evidence the record needs. It is CommonJS, so it runs only
  beside .github/scripts/package.json, whose `"type": "commonjs"` outranks a root
  `"type": "module"`; the two install together.

  The ladder is a script and not a paragraph because four attempts to state it as
  prose produced four defects, each introduced by the fix for the one before
  (#332). The rule that survived all four is the one it encodes: **grade on
  whether the browser LAUNCHES — never on an install's exit code, and never let a
  dependency-phase abort stand in for "unavailable."** `--with-deps` installs
  system packages *before* downloading, so without privileges it aborts having
  fetched nothing; a ladder that tried it first would then record a ceiling it
  had manufactured. That is why the plain install comes first.
- **When the ladder cannot fetch your build but the preinstalled one launches.**
  If the ladder's install rungs fail (the CDN unreachable, say) and the only
  browser that starts here is the sandbox's preinstalled one, a LOCAL-ONLY
  wrapper config that points `launchOptions.executablePath` at it is the
  exception to `global.md`'s rule against pinning that path. Keep the wrapper out
  of git by listing it in the exclude file `git rev-parse --git-path info/exclude`
  prints (`.git/info/exclude` in a plain clone; in a linked worktree `.git` is a
  file), so CI and the UI-suite env guard never see it,
  and report every result from it as run on that build (name the Chromium
  version), not on the one your Playwright expects. Record the ceiling as the
  ladder printed it, as above. Measured in `claude.trading` (2026-10-13 and
  2026-10-15): the ladder could not download its build and only the
  preinstalled one launched.
  The wrapper EXTENDS the kit's config, never replaces it. The kit's
  `playwright.config.js` is an ES module (`export default defineConfig(...)`),
  so import it and spread its `use`:
  `import base from './playwright.config.js'; export default { ...base, use: { ...base.use, launchOptions: { ...base.use?.launchOptions, executablePath: '<path>' } } };`.
  A fresh config, or a `use` without `...base.use`, silently drops `baseURL`
  and every other shared setting (claude.prop, 2026-10-15).

Before blaming the code, **falsify any bound you just added** — a timeout or limit
introduced in the same change is the likeliest culprit and the cheapest to
eliminate. It proves only that the bound is not required to trigger the failure;
claiming the failure pre-existed the change needs a run on the parent commit.

## CI triage
- `qa.yml` runs on push to `main` and on PRs targeting `main` (branch commits are
  covered by the PR trigger — listing `claude/**` under push would run everything
  twice)
- Static Checks must pass before merge. The local `UI Tests` job is **blocking by
  default** for the static/no-backend tier (the suite runs fully against the
  bundled local server); a repo may set the ui-suite composite's
  `advisory-run: 'true'` as an explicit, temporary opt-out while a known UI
  failure is mid-fix — flip it back once fixed. `qa-live.yml` remains the
  authoritative live gate for auth/backend-dependent flows
- `qa-live.yml` failures against the live app must be fixed before marking work done
- **Quarantine, don't blanket-disable** — when a single UI spec is flaky, skip
  that one spec with a tracking note; never wrap the whole UI job in
  `continue-on-error` to get green, which silently drops all coverage
- Workflow YAML is validated on every CI run — keep it parseable

## Circuit breakers (autonomous fix loops)
When fixing failures without a human in the loop (CI triage, or the ui-tester
loop in *QA before merge*), stop before thrashing:
- **Cap attempts** — at most 3 fix attempts on the same failure, then escalate
  (the `global.md` 3-failures gate; the ui-tester loop's 3 rounds are this cap).
- **Watch the diff** — if a "fix" balloons or starts touching files unrelated to
  the failure, stop: that signals the diagnosis is wrong. Re-diagnose from the
  evidence rather than piling on more changes.
- **Re-verify each attempt fresh** (`global.md` → *Behavior Rules* → evidence before assertions) —
  never assume the previous fix held.

## Escalation
Canonical stop-and-ask gates live in `global.md` → *Escalation Rules*; they apply
here unchanged (file deletion, workflow triggers, 3+ CI failures, multi-file core
logic).
