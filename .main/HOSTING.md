# Hosting and deployment

Read this before choosing a stack or a host, adding a build, changing a deploy workflow or the Pages
source, flipping a repository's visibility, or when a deploy misbehaves.

**GitHub Pages is the target.** Plain HTML/CSS/JS; dynamic via client-side Supabase + RLS.

**No build by default; a CI build is a per-project opt-in.**
- No build: what is committed is served.
- Every address in the app is relative: a leading `/` leaves the project's folder on GitHub Pages.
- A session never commits built output, except a generated file CI regenerates and
  checks with `--check` every run.
- **Opt-in** for a concrete need: build in CI, deploy via Actions-source Pages (a build forces
  Actions-source). Where a filtered copy is also required: build, filter the output,
  keep the 200/404 assertions in the deploy workflow.
- **The rule that outranks any list:** whatever tests, serves or watches the site
  acts on the build output; whatever decides whether to run counts build inputs.
  - `qa.yml`: same build, serve its output on every PR (`build-cmd` and
    `site-dir` equal to `pages-deploy.yml`'s; `BUILD_PATHS` lists inputs).
  - `qa-live.yml`: add the deploy workflow's `name:` ("Pages Deploy") to
    `workflow_run.workflows`; keep it through every refresh.
- The first opted-in project checks every workflow against the rule and reports gaps upstream.
- Deploy: `templates/workflows/pages-deploy.yml`; rest of the switch: `cmd new repo`
  step 5 and `docs/standards/hosting-mechanics.md` → *Monitoring after a switch to Actions-source*.
- Needs the user's sign-off, recorded on the `Build:` bullet under *Project Overview*
  in the project's `CLAUDE.md`; no bullet, no build. A user ask needing a build
  starts it after one confirming line. Raise only for a concrete need.
- Tailwind may sit on top of `tokens.css`/`components.css`; replacing them is a
  further decision of the user (`design.md` → *Stack*).
- Application and UI frameworks stay rejected either way.

**How Pages is sourced is a security decision:**
1. Private repo, or any file that must not be public → **deploy from GitHub
   Actions, a filtered copy** (repo minus a deny-list;
   `templates/workflows/pages-deploy.yml`, a caller of `shared-pages-deploy.yml`).
2. Otherwise → branch-source; the push is the deploy, unless opted into a build.

- The test is "must not be public", not "internal-facing"
  (`docs/standards/hosting-mechanics.md` → *Choosing the Pages source*).
- Deny-list, never allow-list; after publishing assert with `curl`: the app 200,
  each internal path 404, internal-looking public assets 200; fail otherwise
  (`docs/standards/hosting-mechanics.md` → *Deny-list, not allow-list*).
- Flipping repo visibility fires the legacy branch build ("pages build and
  deployment", event `dynamic`), which can republish the whole tree. Set Pages
  Source = **GitHub Actions** and confirm; internal paths reappearing: look for that run first.
- A plain `curl` can return a cached copy (`max-age=600`): use
  `-H "Cache-Control: no-cache"` and a cache-busting query param.

**Actions-source silently disables live QA unless handled:**
- `qa-live.yml` keeps `pages-build-deployment` AND adds your deploy workflow's name
  (`Pages Deploy`), through every refresh (`docs/standards/automations.md` →
  *Watcher Rules*, W2; `docs/standards/hosting-mechanics.md` → *Keep the existing arms*).
- `pages-deploy.yml` retries its own deploy; otherwise re-run by hand or session.
- Keeping the arm is not detection: `qa-live.yml`'s deny-list job probes every
  `.github/pages-deny.txt` path for 404 after each watched build. After any
  visibility flip, confirm a `qa-live` run followed and its deny-list job is
  green (`docs/standards/hosting-mechanics.md` → *Arms are not detection*).
- The 200/404 assertions live inside the deploy workflow; they miss a deploy that
  fails early or hangs (`docs/standards/hosting-mechanics.md` →
  *The bound on completed-run watchers*; origin: *Where these rules came from*).

**Rejected: a React / Next.js-on-Vercel tier.** Don't re-propose or scaffold toward it.
- Server-side needs (a secret at request time, rate limiting; `data.md` → *Client Auth Pattern*)
  go to Supabase Edge Functions (`data.md` → *Reversible-by-Design Backend Changes*;
  `data.md` → *Preferred Backend*).
- Outgrowing Pages: the user's stated direction is **Cloudflare**, still needing
  explicit sign-off against a real requirement.
- No other host without the user's explicit sign-off.
