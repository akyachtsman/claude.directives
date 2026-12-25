# Supabase security audit

Read this for every backend security audit, before any change that adds a secret column, before a new
project's first migration, and before exposing a schema, enabling `pg_graphql` or using pg_net.

## Secret Columns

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
   for their scope (*Client Auth Pattern*'s shape, `directives/data.md`; elsewhere its equivalent). A
   row policy alone is never the lock.
4. **A "readable by all, tighten later" note fails the audit unless it is on the
   accepted-risks list.** Search code, migrations and comments for deferrals
   ("for now", "if the threat model changes", a TODO by a grant or policy). Fix
   each or record it (*Record accepted residuals*, `directives/data.md`). A deferral only in a
   comment is a finding.

## Supabase Defaults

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
   - The detector does not fire on these (*MCP Configuration*, `directives/data.md`): apply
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
   - A row in check 3 is a finding for the user, not a migration (`postgres`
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
   `get_organization`. Pro+: the user's switch, a finding until on. Free:
   accepted residual; never upgrade without the user's ruling. No Auth passwords
   (PIN pattern): N/A.
