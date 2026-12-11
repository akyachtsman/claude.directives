# Claude Data & Backend Directives

## Purpose
Data access and backend standards for every project needing persistence, auth,
realtime or storage. A project `CLAUDE.md` may add, never relax, these security rules.

## Preferred Backend (owner ruling, 2026-08-22)
- **Supabase is THE backend, permanently.** Use it before any custom server or
  other managed backend.
- **Do not re-propose an alternative** without naming the capability Supabase
  lacks (as for the framework tier, `global.md` → *Hosting & Deployment*).
  Preference or a general comparison is no reason.
- Hosted Postgres via `supabase-js` or the Supabase MCP tools; no bespoke data layers.
- No other managed backend (Firebase, custom Express servers, etc.) without
  explicit project-level approval.

## MCP Configuration
- **Web sessions:** the Supabase connector; no project file.
- **CLI / desktop:** `.mcp.json` at the repo root (`.claude/mcp.json` is never read).
- `.mcp.json` is **gitignored** (owner ruling, 2026-10-08): it can hold an access
  token. Add it to `.gitignore` at bootstrap. Local session setup, not project state.
- **Destructive SQL from a Claude project thread.** The hosted Supabase MCP
  pauses `execute_sql` and `apply_migration` with a form when its detector fires:
  a statement starting `DROP`, `DELETE` or `TRUNCATE`; `ALTER TABLE ... DROP
  COLUMN`; `UPDATE` with no `WHERE`; an `EXECUTE` of such a string (function and
  `DO` bodies included; it splits on `;`). `REVOKE` does not fire it.
  - A project thread, Cowork session or Routine cannot draw the form; the call
    times out at 60 s. Terminal and claude.ai chat can.
  - **The form stays (owner ruling, 2026-10-30):** never use `skip_elicitations`;
    nothing answers the form for the owner.
  - So a migration the detector would stop is never applied from a project
    thread. The thread finishes the rest (committed file in the PR, header,
    inverse, scratch-database proof where kept) and hands the owner ONE line for
    a claude.ai chat with the Supabase connector (or the terminal with
    `.mcp.json`): `Apply migration <path> from <owner>/<repo> at <commit> to
    Supabase project "<name>" with apply_migration (name <migration_name>),
    answer the confirmation, then report the result and run <the header's check>.`
  - Fallback: the Dashboard SQL Editor with the SQL unchanged; the committed file
    stays the record (`list_migrations` misses editor runs).
  - Either way, verify afterwards with a read-only query through the connector.
  - `execute_sql` is never the route for destructive SQL.
  - **Never reword SQL to slip past the detector**: a knowing deviation
    (`global.md` → *A Knowing Deviation Is an Escalation*).
- **Every destructive migration is asked for one at a time, and its result is
  reported at once (owner ruling, 2026-10-30).**
  - Before `apply_migration` on SQL the detector would stop: ask the owner for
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

## Keys
- **Service-role key:** bypasses RLS. **Server-side only**: `DB_SERVICE_KEY`
  GitHub Actions secret, workflows and server functions; never in a browser.
- **Publishable / anon key:** client-side is fine; RLS is the boundary. Pair with
  the project URL: `DB_URL` repo variable in workflows; committed in client code
  on the no-build stack (`global.md` → *Backend*).
- Never fix a missing or wrong policy by moving the service-role key client-side.

## Client Auth Pattern (static app + anon key)
The hardening recipe for the standard stack: static Pages app, anon key, no
Supabase Auth (owner ruling, 2026-10-12). Never ship `USING (true)` write policies instead.
- **Login** via a `SECURITY DEFINER` function (e.g. `login_with_pin(text)`): pin
  `search_path`, return only the columns the app uses, `anon` the only caller:
  `REVOKE EXECUTE ON FUNCTION login_with_pin(text) FROM PUBLIC, authenticated;`
  then `GRANT EXECUTE ON FUNCTION login_with_pin(text) TO anon;`. Revoking from
  `authenticated` alone is not enough (`PUBLIC` default grant; advisor lints 0028/0029).
- **The credential column is never anon-readable:** revoke table SELECT, re-grant
  column SELECT on all but the credential. Login is the function, never a client `.eq()`.
- **Writes:** `INSERT` constrained by `WITH CHECK` (active actor, bounded values);
  `UPDATE`/`DELETE` limited to the editable window (e.g. same-day rows);
  column-level UPDATE grants for edited fields only.
- **Rollout order:** additive pieces first (function, new policies), deploy the
  app, verify the **live served HTML** uses the new path past the CDN window
  (~10 min), only then revoke the old path. Each migration separate and reversible.
- **Verify after every step:** security advisors, and the live QA suite against
  production before and after the revoke.
- **Record accepted residuals** in the project CLAUDE.md security-constraints
  section (e.g. editable-window rows anon-mutable, login brute-forceable, public
  objects reachable by exact URL). RLS cannot rate-limit; say so.

## Secret Columns (owner ruling, 2026-10-27, from the APFP project)
A row policy decides which rows, never which columns. Every backend security
audit, and any change adding a secret column (before merge), runs these four
checks. No backend: N/A.
1. **List every secret column:** passwords, outside-service logins, API keys,
   tokens, PINs, account numbers; anything granting access or naming a financial
   account. Include columns added since the last audit.
2. **Check every reader inside the tenant, not only across tenants.** Per column,
   name which roles in the same tenant and branch (whatever scope the app
   partitions by) read it, by every path: tables, views,
   functions/RPCs. Test as the lowest role. A view runs as its owner unless
   `security_invoker` is set; a `SECURITY DEFINER` function reads past every
   grant and policy.
3. **Lock each one behind a named permission:** a column grant leaving it out,
   plus a `SECURITY DEFINER` function returning it only to permission holders,
   for their scope (*Client Auth Pattern*'s shape; elsewhere its equivalent). A
   row policy alone is never the lock.
4. **A "readable by all, tighten later" note fails the audit unless it is on the
   accepted-risks list.** Search code, migrations and comments for deferrals
   ("for now", "if the threat model changes", a TODO by a grant or policy). Fix
   each or record it (*Record accepted residuals* above). A deferral only in a
   comment is a finding.

## Supabase Defaults (owner ruling, 2026-10-27, from the prop and trade audits)
Every Supabase security audit runs these, beside *Secret Columns*; a new project
applies part 1 in its first migration.
1. **Revoke the table privileges the browser never uses.** Defaults give `anon`
   and `authenticated` everything on new `public` tables, incl. `TRUNCATE`
   (bypasses RLS), `REFERENCES`, `TRIGGER`. Revoke all three, now and for future
   tables, in a migration whose header names the inverse (`GRANT` the same):
   ```sql
   REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
   ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
     REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLES FROM anon, authenticated;
   ```
   - Postgres 17+: add `MAINTAIN` to both lists and the checks (older versions reject it).
   - The detector does not fire on these (*MCP Configuration* above): apply
     through the connector from any session.
   - A project gate that fails closed on `ALTER DEFAULT PRIVILEGES` must accept
     this revoke-only form.
   - Check 1 (existing tables), no rows:
   ```sql
   SELECT c.oid::regclass AS object, r.role, p.priv
   FROM pg_class c
   CROSS JOIN (VALUES ('anon'), ('authenticated')) r(role)
   CROSS JOIN (VALUES ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')) p(priv)
   WHERE c.relnamespace = 'public'::regnamespace
     AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
     AND has_table_privilege(r.role, c.oid, p.priv);
   ```
   - Check 2 (the defaults; check 1 misses a missing `ALTER DEFAULT PRIVILEGES`), no rows:
   ```sql
   SELECT a.grantee::regrole AS role, a.privilege_type
   FROM pg_default_acl d, aclexplode(d.defaclacl) a
   WHERE d.defaclrole = 'postgres'::regrole
     AND d.defaclnamespace = 'public'::regnamespace
     AND d.defaclobjtype = 'r'
     AND a.grantee IN ('anon'::regrole, 'authenticated'::regrole)
     AND a.privilege_type IN ('TRUNCATE', 'REFERENCES', 'TRIGGER');
   ```
   - It reads only `postgres`'s defaults on purpose: `supabase_admin`'s own
     `public` defaults grant the browser roles everything and `postgres` cannot
     revoke them. Accepted residual, recorded in the project CLAUDE.md beside the
     pg_net entry; harmless while `supabase_admin` owns nothing in `public`.
   - Check 3 (that ownership), no rows:
   ```sql
   SELECT c.oid::regclass AS object, c.relkind
   FROM pg_class c
   WHERE c.relnamespace = 'public'::regnamespace
     AND c.relkind IN ('r', 'p', 'v', 'm', 'f')
     AND c.relowner = 'supabase_admin'::regrole;
   ```
   - A row in check 3 is a finding for the owner, not a migration (`postgres`
     cannot revoke it).
2. **Record pg_net's queue as an accepted risk, with the rules that keep it
   safe.** `net.http_request_queue` holds queued request headers (cron secrets
   from Vault) under a `PUBLIC` grant `postgres` cannot revoke; safe only while
   `net` is not an exposed API schema. A project with pg_net lists it in its
   CLAUDE.md security constraints with these rules, and the audit confirms each:
   - never expose `net`, `extensions`, `cron` or `vault` through the Data API;
   - never enable `pg_graphql` without re-running this audit first;
   - never write a function in an exposed schema that reads `net.*`.
   No pg_net: N/A.
3. **Leaked-password protection, where the project uses Supabase Auth
   passwords.** Dashboard → Auth; Pro plan or above. Read the plan with
   `get_organization`. Pro+: the owner's switch, a finding until on. Free:
   accepted residual; never upgrade without the owner's ruling. No Auth passwords
   (PIN pattern): N/A.

## Reversible-by-Design Backend Changes
Every Supabase change is undoable by a later session with no memory of this one:
1. **Everything through versioned migrations:** schema, RPCs, RLS, grants. Never
   ad-hoc. Repo + `list_migrations` are the undo record.
2. **Pair backend and repo in one PR:** an edge function or migration change
   carries its versioned source in the diff.
3. **State the inverse at change time** in each migration's header ("revert: DROP
   FUNCTION x; restore y from migration desk_004").
4. **Additive over destructive:** deprecate (rename, null, ignore) over
   DROP/DELETE. Destroying data needs owner approval before it hits the live
   database, per migration, result reported at once (*MCP Configuration*). It
   governs the operation, never the merge (`git.md` → *Conditional Auto-Merge on
   Green*). Undo is backups/PITR only.

**Revert procedure** (owner: "undo PR #N"):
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
- Stop and ask before disabling RLS on any table.
- Stop and ask before using the service-role key anywhere a browser can reach it.
- Stop and ask before committing `.mcp.json` or any key material.
