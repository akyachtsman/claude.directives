# When a local run fails for the environment's reasons

Read this when a test or a browser cannot run in the sandbox, or when recording what a project cannot
run here. The two absolute rules: `directives/test.md` → *Sandboxed local runs*.

A sandbox run can fail for environment reasons alone.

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
