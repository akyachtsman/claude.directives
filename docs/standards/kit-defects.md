# UI-test kit defects

An entry is a bug that shipped in the UI-test kit (`templates/ui-tests/`, copied downstream as `.github/scripts/ui-tests/`), never an improvement, which is ordinary per-file diff work.
`/refresh-repo` reads this file from the upstream head BEFORE diffing the kit, runs each entry's check against the project's `.github/scripts/ui-tests/`, and applies the minimal fix unless the project states why it does not apply (#327).
Entries are never deleted and ids are never reused. Each carries a `Revision:` number, from 1. A wrong entry is corrected IN PLACE: bump `Revision:` and add a `Corrected (rN):` line. `/refresh-repo` re-runs EVERY check on EVERY refresh; a recorded decline never skips one, it only explains an `AFFECTED` result and is re-confirmed.

Every check runs from the project's kit directory (each `tests-dir:` its callers pass, or `UI_TESTS_DIR` an old full copy sets; default `.github/scripts/ui-tests/`) and prints exactly one of `AFFECTED`, `CLEAR` or `UNDECIDED`. `UNDECIDED` means the copy no longer has the shape the check reads — read the code by hand and record the verdict; it is never a pass.

## KD-1 — S2 passes when a credential is configured and no auth gate is found

- **Revision:** 1
- **Fixed upstream:** 2026-08-26, PR #316 (commit `1d57879`), the #309 follow-up found by `claude.insurance`; reported undelivered by `claude.trading` (#327).
- **Bug:** with `TEST_AUTH_CREDENTIAL` set, S2 reads "no gate detected" as `mechanism = 'none'`, every assertion after it is guarded by `mechanism !== 'none'`, so a suite that never reached the login route reports "auth gate discovered and credential accepted" green.
- **Check:**
  ```bash
  s2=$(mktemp); awk '/^test\(.S2:/,/^}\);/' tests/app.spec.js \
    | perl -0pe 's{(["\x27\x60])((?:\\.|(?!\1).)*)\1|/\*.*?\*/|//[^\n]*}
                   {defined $1 ? ($2 eq "none" ? "\x27none\x27" : "\x27\x27") : ""}gse' > "$s2"
  if [ ! -s "$s2" ]; then echo UNDECIDED
  elif perl -0ne 'my $top = sub { my $p = shift; my $pre = substr($_, 0, $p);
                                  (($pre =~ tr/{//) - ($pre =~ tr/}//)) == 1
                                  && $pre !~ /\breturn\b/ };
                  while (/if\s*\(\s*mechanism\s*===\s*.none.\s*\)\s*\{?\s*throw\s+new\s+[A-Z]\w*\s*\(
                         |if\s*\(\s*!s2Gated\s*\)\s*\{\s*(?:(?:const|let)\s+\w+\s*=[^;{}]*;\s*)*if\s*\(\s*authConfigured\s*\)\s*\{?\s*throw\s+new\s+[A-Z]\w*\s*\(/gx) {
                    exit 0 if $top->($-[0]) }
                  exit 1' "$s2"
  then echo CLEAR
  else echo AFFECTED; fi; rm -f "$s2"
  ```
  `CLEAR` only for one of two exact shapes, comments stripped and strings masked, directly in S2's body with no `return` before it: the minimal fix below, or the upstream kit's `if (!s2Gated) { … if (authConfigured) { throw new Error(…`. Anything else is `AFFECTED`, a correct fix written another way included: state why it does not apply. It catches drift, not a copy written to mislead. Accepted limits (#374), which still read `CLEAR`: a narrowed `authConfigured`, an unbraced outer guard, a brace inside a regex literal. Never add a lexical rule for them; the next step is a real parse.
- **Minimal fix** — one line directly after S2's `const mechanism = … : 'none';` (S2 already skipped when no credential is set, so reaching it means one is):
  ```js
  if (mechanism === 'none') throw new Error(`S2 FAIL | no auth gate found at ${page.url()}, but TEST_AUTH_CREDENTIAL is set — this scenario never reached the gate (set APP_URL, or point S2 at the login route). Failing rather than passing: every assertion below is vacuous without a gate (directives#327).`);
  ```
    Not the upstream rewrite: `awaitAuthReady`, `credentialFor`/prefilled credentials and the no-credential skip are ordinary per-file diffs. The line also fails a gate `detectAndAuth` found but could not act on.
