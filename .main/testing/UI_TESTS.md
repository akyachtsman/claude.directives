# Writing and running UI tests

Read this before adding a screen, a control, a pop-up, navigation or a page, and before writing,
changing or judging a Playwright test, its config or a UI coverage gate.
What must be proven before a merge: `directives/test.md`.

## Playwright
- `page.goto('./')`, never `page.goto('/')`.
- Normalize `APP_URL` to end with `/` in `playwright.config.js`.
- Import `test` from the kit's `tests/lib/fixtures.js`: on a live `github.io` run it loads each
  site file once, so GitHub Pages does not answer 429.
- Never pass `--reporter=line`: it replaces the config's reporters, so the JSON report is not written.
- `API status: no call` is expected for a local run that cannot reach the backend. The
  auth-gated scenarios self-skip when no credential is available from EITHER source: the
  env var, or a login form shipping a working one in a visible, editable password field.
  The `UI Tests (local server)` job itself is **blocking**: only those skipped scenarios
  are exempt, never a real Playwright failure (`test.md` → *CI triage*).
- **A scenario that can skip needs a budget sized for the day it stops skipping:** an explicit
  one for its FIRST REAL run, the unlocking precondition named beside it; re-read it **before**
  that run. A first real run's timeout may be a newly loud gate check, not a cost problem.
- **"No auth gate" is a WINDOW unless the project makes it a proof.** Set
  **`TEST_AUTH_READY_SELECTOR`** (matching EITHER outcome: the gate or the signed-in shell) or **`TEST_AUTH_READY_REQUEST`** (a URL substring whose settling decides the
  gate). In CI: repository **variables**, not secrets (`vars.TEST_AUTH_READY_*`).
  - Both optional; unset, the report says `windowed`, not `proven`.
  - A configured condition that never resolves FAILS, never falls back. A gate-only
    selector times out on every signed-in run.
  - After login, optional **`TEST_AUTH_SUCCESS_SELECTOR`** (variable
    `vars.TEST_AUTH_SUCCESS_SELECTOR`): a selector only the signed-in view shows; S2
    requires it VISIBLE after submitting and FAILS without. Unset, S2 reads the gate
    clearing as success.
- **`waitForFunction`'s page function must be SYNCHRONOUS.** An `async` one
  never waits. Poll from Node instead:
  `expect.poll()`, or a loop over `page.evaluate`.
- **Poll the side of the write you are about to assert on.** A `save()` writing a local
  cache then firing an UNAWAITED remote upsert: poll the persisted side (what the
  reload will read).

## Authenticated flows (auth-gated apps)
- Local CI (`qa.yml`) cannot reach the backend: auth-gated scenarios self-skip with no
  credential (empty `TEST_AUTH_CREDENTIAL`, login form shipping none). The `ui-tests` job
  stays **blocking** for the rest (`test.md` → *CI triage*).
- **The canonical mechanism is `qa-live.yml`:** Playwright against the deployed URL with a
  seeded per-project test account (`TEST_AUTH_CREDENTIAL` secret + `APP_URL` variable).
  Its live step is blocking.
- Any app with an auth gate wires `qa-live.yml` + the seeded credential, unless its login
  ships a working credential in a visible, editable password field (then never set the
  secret). A prefilled text or PIN field still needs it (`cicd-setup.md` Step 5).
- An authenticated flow with no live coverage is a **coverage gap**, not "untestable"; a
  UI change with no `ui-tester` run is a readiness blocker (`pr-readiness-reviewer`).

## Stub the collaborators, never the subject
- **A third-party library processing the project's own content** (its CSS, DOM, PDFs,
  images, fonts) gets at least ONE harness block running the REAL library on the REAL
  content: pin it as a devDependency and route its CDN URL to the node_modules copy. Stub
  blocks stay for flow, error paths and speed.
- **A stubbed sign-in** registers its catch-all route first and the specific routes last: Playwright
  asks the last one first.
- A stub that assumes what the library accepts encodes a claim: prove it on the real dependency.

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
  both match 768). Only the band changed; not a standing gate.
- **Assert the state DURING a transition**, not only the endpoints.
- **Screenshot the new interaction at 1440×900** before/during/after while authoring; look
  at the pixels before shipping.

## Required UI scenario patterns
`ui-tester` emits these generic scenarios by default (beyond S1–S4) for every app;
runnable source: the `NAV:`/`CTRL:` tests in `templates/ui-tests/tests/app.spec.js`.
- **Back-flow / no-loop** — per drill-down hierarchy: go deepest, press the in-app back
  control once per level, assert the path **strictly unwinds** (each back lands on the
  prior page, never revisits the page just left).
- **Single primary action** — each view exposes exactly one primary CTA of a kind (one
  "Add X").
- **Every press answers at once** (`design.md` section 4) — per control whose act waits, in the
  project's own scenario: hold its request open, press, assert the busy look **while the request
  is still held**; press again, assert no second request; release, assert the result. Repeat with
  the request failing: the control is enabled again and the error shows beside it. Once per app,
  on one control: no answer until the time limit, the same outcome.
- **A screen left open updates itself** (`design.md` section 20) — per screen showing data another
  person or device can change, in the project's own scenario: two sessions, as two people where the
  app has them; one only watches, the other saves; assert the watcher shows the change with no
  press or reload. Once per app, on one screen, the same with: a failed read, a slow read
  overtaken by the watcher's own request, the watcher typing, a lost signal, the connection off
  and back on, two tabs of one browser.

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
    has a NON-SKIPPED result. None, or all skipped: FAIL.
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
