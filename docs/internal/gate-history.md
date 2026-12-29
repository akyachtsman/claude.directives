# Gate History — why the local gate looks like this

Internal. Incident detail is in git history and in each script's header comment (**HISTORY MOVED FROM CLAUDE.md
(2026-09-23)**). This file says where to look, and lists what has no script of its own.

## Where each script's history now lives

| Gate command | History is in |
|---|---|
| `check-claims.js`, `check-claims-cases.js` | each script's header |
| `check-ui-viewports-cases.js` | that script's header; the viewport gate's design history from the `qa.yml` bullet is in `check-ui-viewports.js`'s own header, which the suite cites (M-46) |
| `check-report-path-cases.py` | that script's header |
| `check-contrast-cases.js` | that script's header |
| `check-refresh-derivation.py`, `check-refresh-derivation-cases.py` | each script's header |
| `check-run-quoting.py`, `check-run-quoting-cases.py` | each script's header |
| `check-browser-ladder-cases.js` | that script's header |
| `check-links.js`, `check-links-cases.js` | each script's header |
| `check-exports-cases.js` | that script's header |
| the ui-tests `npm install` step, the gate as a whole | this file |
| the `Repo Map UI` suite | `docs/internal/repo-map-ui.md` |
| `/refresh-repo`'s rules (the command `check-refresh-derivation.py` reads its pattern out of) | this file, *Refresh-repo history* |

## The ui-tests `npm install` step

Run it first: both viewport checks resolve `@playwright/test` from `templates/ui-tests`, and on a clean tree the cases
exit 1 with "CANNOT RUN". `node_modules/` is gitignored and no lockfile is written.

## Run the gate after `git add`

An untracked file passes the gate locally and fails `check-exports` in CI (#325).

## `build-logical-map.js --check` and `node --check`

`qa.yml` also runs `build-logical-map.js --check` (a committed map must match the tree) and `node --check` over the
exported JS templates, which `Repo Map UI` does not exercise.

## Retired gates

| Gate | Retired | Replaced by |
|---|---|---|
| `check-action-siblings.py` and `check-action-siblings-cases.py` | 2026-10-27 (#460 step 5) | `qa.yml`'s `Shared QA self-test`, which runs both composites from a checkout of the called commit |
| Check 6's npm-in-YAML reader in `check-refresh-derivation.py` | 2026-10-27 (#460 step 5) | Nothing: the derivation's callers are `directives/*.md` alone |
| The inline `Validate workflow YAML` step in `qa.yml` | 2026-10-12 | The parser in `.github/scripts/gh_yaml.py`, which refuses what GitHub refuses |
| `check-landing-cards.js` and the landing-page `:root` palette `diff` | 2026-10-08 | `check-paths.js`'s third pass; the two landing pages were merged |

## Refresh-repo history

The failures `/refresh-repo`'s rules prevent, by the command's own sections. Detail: git history of this file.

### Phase 1 — the tree-fetch guard

- The block runs the same under `-e`, `-u` and `-o pipefail` (#394).
- A 403's JSON error body is non-empty, so the guard tests a clean exit plus a `TREE <sha>` first line.

### Phase 1.5 — installed-copy integrity

- Phase 2 sees only what upstream changed; this pass sees local drift.
- Only a 404 is `NO-TEMPLATE`; any other failed fetch is `CANNOT-VERIFY`.
- `.github/actions/*/*`, not `*/action.yml` (#347).
- No exception list: decide each drift by its diff, and report every one kept.

### Phase 2 — the path table and the skip rule

- The ui-tests row outranks a "take it wholesale" instruction.
- A kit bug fix needs a kit-defects entry, or it reads as evolution (#327).
- The scripts row is derived, not hand-listed (#321), and a directive counts as a caller (#355).
- An absent scheduled workflow is declined when nothing depends on it.

### Deriving the referenced-script set

**Every way the derivation has failed, each one silently:**

1. A pattern with its pipes escaped for markdown matched nothing and exited 0.
2. Pointed at `templates/` paths a project does not have.
3. Ran the fetch loop inside `refs=$(…)`, so `exit 1` left only the subshell.
4. Asserted a non-empty result, which fails a legitimate delta.
5. Scoped the input to the delta, not to everything the refresh installs (#321).
6. Required an invocation prefix, missing the quoted `$GITHUB_WORKSPACE` form.
7. Concatenated callers without a delimiter (#345).
8. Excluded `/` from the character class, truncating nested scripts (#345).
9. Took only YAML callers, missing a script only a directive names (#355).

### Phase 3 — read is not applied

- A delta path read but not applied was stamped, and never came back in a later delta.
- A kit whose template did not change was never compared.
- A settings delta read but not applied left a project behind on permission entries.
