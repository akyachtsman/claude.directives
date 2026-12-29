# Viewport classes — history and evidence

Reference; binds nothing. The rule: `.main/testing/UI_TESTS.md` → *UI coverage gates*, the fifth gate.
Designs already tried and withdrawn, so nobody rebuilds them.

## Why the config is imported, why both flags, and what the report adds

- Importing the config expands `...devices[…]`. Reading it as text failed three times.
- One import after the run lets a config that changes during the run certify itself; hence
  `--declared` with `--report`, refused otherwise (exit 22).
- RENDERED against SCHEDULED-only never changes the exit code.

## Why the report is read, not predicted or listed

- Do not predict discovery from the config (`.gitignore`, symlinked `testDir`, reporters, `shard`).
- Do not use `playwright test --list`: it over-counts a stray `test.only`, skips `globalSetup` and
  carries no result.

## Why the verdict is SCHEDULED, and how RENDERED was earned

- The report names a result's project, not its viewport, and a hook that fails first still leaves a
  non-skipped result.
- Withdrawn: a marker, a fixture recording at teardown, one recording at navigation, one recording
  at setup. Each gave evidence for a body that never ran.
- Only a call inside the test body proves it started: `renderWitness();`, first statement.

## DRIFT, not FORGERY

- The evidence comes from processes the config controls, so a config written to deceive defeats it.
  Never read a green verdict as a security property. Reopen (#349) only with a new mechanism.

## Why the declaration is checked twice

- The `--declared` file exists only on the second import, so a config that reads the filesystem can
  answer differently. Agreement proves consistency, not honesty.
- Cost accepted: the config must still import after the run. Never fall back to the carried mapping.

## The override routes

- Found so far: `setViewportSize()`, `test.use({ viewport })`, `base.extend({ viewport })`. The
  report marks none of them (Playwright 1.62.1 to 1.64.0).
- Apply the property, never the list: a test that can end at a width its project did not declare
  carries the `viewport-override` marker.

## The report path

- `PLAYWRIGHT_JSON_OUTPUT_FILE` overrides the configured `outputFile`; it redirects a json reporter
  and never adds one.

## One spec set, one viewport source

- `qa.yml` and `qa-live.yml` share one `projects` list, the only thing deciding the widths.
