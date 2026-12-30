# Claude Data & Backend Directives

## Purpose
Data and backend standards for every project needing persistence, auth, realtime or
storage. A project `CLAUDE.md` may add to these security rules, never relax them.

## Preferred Backend
- **Supabase is THE backend, permanently.** Use it before any custom server or
  other managed backend.
- **Never re-propose an alternative** without naming the capability Supabase lacks
  (as for the framework tier, `global.md` → *Hosting & Deployment*); preference or a
  general comparison is no reason.
- Hosted Postgres via `supabase-js` or the Supabase MCP tools; no bespoke data layers.
- No other managed backend (Firebase, custom Express servers, etc.) without
  explicit project-level approval.

## App Logic
Applies to code being written or changed. Moving logic an app already has is its own change, on the
user's go-ahead.
- **Calculations, formulas, business rules and checks run in the database**, in a function or a
  view; in an edge function when they need a secret or an outside service.
- **The page only shows and asks:** layout, formatting, sorting and filtering rows it already
  holds, calls to the database, and typing hints the database checks again.
- A function returns only what the screen needs, never the formula or its settings.
- It runs as its caller (`SECURITY INVOKER`). `SECURITY DEFINER` only when it must read past a row
  policy: pin `search_path`, and check inside it who is calling and what they may see.
- Revoke `EXECUTE` from `PUBLIC`, `anon` and `authenticated`, then grant it only to the role that
  calls it. A helper the page never calls sits in a schema the Data API does not expose.
- SQL committed to a public repository is public. Before putting logic there that must stay
  private, tell the user.

## MCP Configuration
- **Web sessions:** the Supabase connector; no project file.
- **CLI / desktop:** `.mcp.json` at the repo root (`.claude/mcp.json` is never read).
- `.mcp.json` is **gitignored** (it can hold an access token): add it to `.gitignore` at
  bootstrap. Local session setup, not project state.
- **Before the first database call of a session,** measure what the login reaches: run
  `select current_user, session_user, (select rolsuper from pg_roles where rolname = session_user), (select rolbypassrls from pg_roles where rolname = session_user), (select application_name from pg_stat_activity where pid = pg_backend_pid());`
  and `list_projects`. Expected: `postgres | postgres | false | true | mgmt-api`, and only the
  user's own projects. Report anything wider (`.main/GUARDRAILS.md` section 5).
- **Destructive SQL from a Claude project thread.** The hosted Supabase MCP
  pauses `execute_sql` and `apply_migration` with a form when its detector fires:
  a statement starting `DROP`, `DELETE` or `TRUNCATE`; `ALTER TABLE ... DROP
  COLUMN`; `UPDATE` with no `WHERE`; an `EXECUTE` of such a string (function and
  `DO` bodies included; it splits on `;`). `REVOKE` does not fire it.
  - A project thread draws the form on the web and in the Claude desktop app, for
    the user with that thread open; so do claude.ai chat and the terminal. The
    phone app's threads, Cowork, Routines and scheduled runs do not. Unanswered,
    the call times out at 60 s.
  - **The form stays:** never `skip_elicitations`; nothing answers the form for the user.
  - The thread finishes the rest first (committed file in the PR, header, inverse,
    scratch-database proof), then asks for the migration (below),
    saying to keep this thread open on a computer and answer the form within 60
    seconds. On the user's yes, the thread itself calls `apply_migration`, never
    a spawned agent.
  - A timeout: check `list_migrations`, never retry unasked. With no row, or when
    the user has no computer, hand over ONE line for a claude.ai chat with the
    Supabase connector (or the terminal with `.mcp.json`): `Apply migration <path> from <owner>/<repo> at <commit> to
    Supabase project "<name>" with apply_migration (name <migration_name>),
    answer the confirmation, then report the result and run <the header's check>.`
  - Fallback: the Dashboard SQL Editor with the SQL unchanged; the committed file
    stays the record (`list_migrations` misses editor runs).
  - Either way, verify afterwards with a read-only query through the connector.
  - `execute_sql` is never the route for destructive SQL. The one exception is a committed test
    script that rolls back everything it does, and only when all of these hold: it passed on a
    scratch copy first; the user said yes to that one run; the thread itself runs it unchanged; the
    user answers the form. A timeout is reported, never retried unasked.
  - **Never reword SQL to slip past the detector**: a knowing deviation
    (`.main/REPO_RULES.md` section 4).
- **Every destructive migration is asked for one at a time, and its result is
  reported at once.**
  - Before `apply_migration` on SQL the detector would stop: ask the user for
    THAT migration, in your own words, naming the file, the project and the
    destructive statements; wait. A standing go-ahead, PR approval or another
    migration's answer is not it.
  - The moment the call returns, post verbatim: the tool's response (success,
    error or decline), the `list_migrations` row for its version, and the output
    of the header's read-only check. A failure is reported the same way, in the
    same message.

## Row-Level Security (RLS)
- **RLS is always enabled** on every table.
- Explicit policies per access pattern; default-deny baseline.
- No policies = no rows, by design; never disable RLS to work around it.
- One customer never reaches another's data, by any table, view, function or file.
- Plan and feature limits are enforced in the database, never only on the screen.
- A person's role or name never comes from data that person can edit (`user_metadata`).
- Save what people type in; recompute the results from it.

## Edge Functions
- `verify_jwt` lets the public key through, so it does not prove a sign-in: the function
  itself checks who is signed in.
- Deploy from the checked-out files, never from retyped code.

## Keys
- **Service-role key:** bypasses RLS. **Server-side only**: `DB_SERVICE_KEY`
  GitHub Actions secret, workflows and server functions; never in a browser.
- **Publishable / anon key:** client-side is fine; RLS is the boundary. Pair with
  the project URL: `DB_URL` repo variable in workflows; committed in client code
  on the no-build stack (`global.md` → *Backend*).
- Never fix a missing or wrong policy by moving the service-role key client-side.

## Client Auth Pattern (static app + anon key)
The hardening recipe for the standard stack: static Pages app, anon key, no
Supabase Auth. Never ship `USING (true)` write policies instead.
- **Login** via a `SECURITY DEFINER` function (here `login_with_pin(text)`): pin
  `search_path`, return only the columns the app uses, `anon` the only caller:
  `REVOKE EXECUTE ON FUNCTION login_with_pin(text) FROM PUBLIC, authenticated;`
  then `GRANT EXECUTE ON FUNCTION login_with_pin(text) TO anon;`. Revoking from
  `authenticated` alone is not enough (`PUBLIC` default grant; advisor lints 0028/0029).
- **The credential column is never anon-readable:** revoke table SELECT, re-grant
  column SELECT on all but the credential. Login is the function, never a client `.eq()`.
- **Writes:** `INSERT` constrained by `WITH CHECK` (active actor, bounded values);
  `UPDATE`/`DELETE` limited to the editable window;
  column-level UPDATE grants for edited fields only.
- **Rollout order:** additive pieces (function, new policies), deploy the app, verify the
  **live served HTML** uses the new path past the CDN window (~10 min), only then revoke the old path. Each migration separate and reversible.
- **Verify after every step:** security advisors, and the live QA suite against
  production before and after the revoke.
- **Record accepted residuals** in the project's security constraints (`.main/PROJECT.md`):
  rows anyone may edit, a login open to guessing (RLS cannot rate-limit), public objects
  reachable by exact URL.

## Secret Columns
Read `.main/SUPABASE_AUDIT.md` before any change that adds a secret column (a password, key, token, PIN
or account number), and for every backend security audit.

## Supabase Defaults
Read `.main/SUPABASE_AUDIT.md` before a new project's first migration, after every new table, before
exposing a schema, enabling `pg_graphql` or using pg_net, and for every Supabase security audit.

## Reversible-by-Design Backend Changes
Every Supabase change is undoable by a later session with no memory of this one:
1. **Everything through versioned migrations:** schema, RPCs, RLS, grants. Never
   ad-hoc. Repo + `list_migrations` are the undo record.
2. **Pair backend and repo in one PR:** an edge function or migration change
   carries its versioned source in the diff.
3. **State the inverse at change time** in each migration's header ("revert: DROP
   FUNCTION x; restore y from migration desk_004").
4. **Scratch copy first:** run every migration on a scratch copy of the database, then live.
5. **Additive over destructive:** deprecate (rename, null, ignore) over
   DROP/DELETE. Destroying data needs the user's approval before it hits the live
   database, per migration, result reported at once (*MCP Configuration*). It
   governs the operation, never the merge (`git.md` → *Conditional Auto-Merge on
   Green*). Undo is backups/PITR only.

**Revert procedure** (the user: "undo PR #N"):
1. `git revert` the squash commit (or GitHub's Revert) → PR → green → merge.
2. Apply the compensating migration from the stated inverse (or rebuild from history).
3. Redeploy affected edge functions from the reverted source.
4. Verify: `get_advisors` clean, spot-check the RPC/table via `execute_sql`,
   confirm the live site against the reverted Pages deploy.

Backend PRs merge on green like any class (`git.md` → *Conditional Auto-Merge on Green*);
applying to the live database follows the escalation rules here.

## Escalation
- Stop and ask before adopting any backend other than Supabase, or adding a
  second one alongside it (→ *Preferred Backend*).
- Never ask to disable RLS, to use the service-role key where a browser can reach it, or to commit
  `.mcp.json` or a secret: the sections above forbid all three.
