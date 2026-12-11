# Testing — [Project Name]

<!-- The project's `.main/TESTING.md`, routed by the project index for test and QA work. -->

## UI Test Configuration
Read by `ui-tester` at runtime — fill in before invoking agents. The Playwright
kit reads none of this: it takes the URL from the `APP_URL` variable, and the
credential from the `TEST_AUTH_CREDENTIAL` secret or, when that is unset, from a
login form that ships a working one in a visible, editable password field. An
app with no login needs neither (`cicd-setup.md` Step 5).
| Key | Value |
|---|---|
| App URL | `https://akyachtsman.github.io/[repo-name]/` |
| Valid test credential | the `TEST_AUTH_CREDENTIAL` repository secret, or `none — no login` / `none — prefilled password field` (leave the secret unset for both) — **never write the value here** |
| Invalid test credential | `[any value the app rejects — safe to write, it unlocks nothing]` |
| Primary nav button | `[label of the first feature button]` |
| Primary content selector | `[CSS selector for loaded content, e.g. .task]` |
| Nav cards | `[top-level menu labels, e.g. ['Morning','Evening','Dashboard']]` |
| Playwright test directory | `.github/scripts/ui-tests` |
| Key selectors | `[login / home / error element selectors]` |

## Project-Specific Test Scenarios
Authoritative list of coverage beyond the generic suite (S1–S4 plus the
NAV, CTRL, ENTRY and DISMISS scenarios) — the ui-tester
adds one `app.spec.js` scenario per row, numbered from S5. Fill in before
invoking agents (the ui-tester stops and asks if this table is missing).
| # | Feature | What to verify | Failure indicator |
|---|---|---|---|
| S5 | [feature name] | [what correct behavior looks like] | [what broken looks like] |
