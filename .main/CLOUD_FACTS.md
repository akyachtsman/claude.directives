# Cloud session facts

Read this when a site, a browser, GitHub or Supabase behaves unexpectedly in a cloud session, and
before launching a browser outside a project's own test command. Routes and a blocked host: [TOOL_USE.md](TOOL_USE.md) sections 1 and 2.

## 1. Network and browser

- **GitHub side-door:** `raw.githubusercontent.com` and git transport for other
  public repos (`global.md` → *Repository Scope*). Never pre-check a private repo with
  curl (404 even with access).
- **WebFetch:** `getaddrinfo ENOTFOUND <host>` can mean a policy denial; confirm with curl
  (CONNECT 403) or `curl -sS "$HTTPS_PROXY/__agentproxy/status"` (`recentRelayFailures`). A 403
  from a reached host may be its bot protection.
- **Sandbox browser:** launch what the project's Playwright resolves
  (`PLAYWRIGHT_BROWSERS_PATH`=`/opt/pw-browsers`); never pin `executablePath`
  to `/opt/pw-browsers/chromium` (one fixed old build). Launch fails: the
  ladder (`test.md` → *Sandboxed local runs*). ERR_CONNECTION_RESET while curl
  works: curl for content; for UI, serve locally (`python3 -m http.server`,
  demo mode; build output when opted in) and screenshot.

## 2. Measured facts

Each fact carries the date it was measured. Re-measure before relying on one in a new container.
A session that finds one wrong corrects it here in the same change.

| Fact | Measured |
| --- | --- |
| Web search runs outside the container and is not subject to its network policy. | 2026-10-12 |
| Web fetch is subject to the network policy. A refused host fails with `getaddrinfo ENOTFOUND`. Confirm with `curl` (a 403 on CONNECT is the policy) or `curl -sS "$HTTPS_PROXY/__agentproxy/status"`. | 2026-10-12 |
| A 403 from a host that is reached may be the site's own bot protection. | 2026-10-12 |
| Running sessions follow a change to the allowed domains within about a minute. | 2026-10-12 |
| Raw GitHub files and git transport work where general web requests do not. | 2026-10-15 |
| An unauthenticated request to a private repository returns 404 even when access exists. | 2026-10-12 |
| Some hosts reset connections from the environment's browser while `curl` succeeds. Use `curl` for content and serve the project locally for a screen check. | 2026-10-08 |
| Launch the browser the project's own Playwright resolves. Never pin a fixed browser path. | 2026-10-08 |
| A browser binary that is present, or an install that exits 0, is not a browser that launches. Run the browser ladder in each new container. | 2026-10-25 |
| A deployed site may be unreachable from a session. Read deploy state from the run's commit and result. | 2026-10-15 |
| The Supabase tool asks the user in a form before a `DROP`, and applies nothing if 60 seconds pass with no answer. Follow [data.md](../directives/data.md). Never wrap the `DROP` to get past the form. | 2026-12-28 |
| A session cannot open a client session against a Supabase project over the web. Inside the database, `set local role authenticated` with `set local "request.jwt.claims"` does enforce row rules and column grants. | 2026-10-13 |
| Supabase logs: `query_logs` takes ClickHouse SQL over one table, `logs`, filtered by `source`. The window is the last 24 hours at most. | 2026-10-14 |
