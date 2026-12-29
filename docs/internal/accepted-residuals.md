# Accepted residuals

Security trade-offs the owner has explicitly accepted. The RULES they attach to live in the directives. Internal-only,
not exported.

## Scheduling-tool allowlist (owner-approved 2026-08-18)

Attaches to `global.md` → *Scheduling Tools Never Prompt*. Accepted:

1. **Auto-allowed trigger mutation is a persistence vector**: hijacked content could schedule itself future
   instructions without a prompt. The tools only message the owner's own sessions, and `list_triggers` keeps the
   schedule auditable.
2. **Carrying both server-name spellings widens the grant**: a future MCP server under the unused spelling would
   inherit the allows. The owner controls their own MCP config.

Re-evaluate either if the remote toolset gains a tool that can reach beyond the
owner's own sessions, or if MCP server names stop being owner-controlled.

## Read-only tool allowlist (owner-approved 2026-08-26)

Attaches to the same rule: pre-approve the scheduling tools plus tools that only ANSWER; keep everything that changes
something gated.

- **Admitted**: `list_sessions`, `get_session`, `list_repos`, `list_environments`, and the GitHub MCP getters whose
  content collaborators alone write.
- **Admission tests**, both: "can it change anything a person would want to be asked about", and (owner ruling,
  2026-10-07) "does it return content an outsider can write". On a public repository the issue and PR reads, file and
  commit reads at any ref, CI run and log reads, and the `search_*` family stay gated. A private repository may add the
  rest locally, except `search_*`, gated everywhere.
- **Refused** (owner's instruction): `mcp__Supabase__deploy_edge_function` and any other live-backend deploy (also an
  explicit `permissions.ask` entry); `add_repo`, `create_session`, `archive_session`, `unarchive_session`,
  `interrupt_session`.

Accepted residuals:

1. **An allowed getter can be pointed at a repository an attacker controls** (owner, 2026-10-07; Codex on #404). A web
   session's GitHub access is scoped to its own repositories; a local session has no such scope.
2. **Read-only is a property of today's tool, not of its name.** The list is enumerated, never wildcarded; re-check it
   when the GitHub or remote MCP server version changes.
3. **A wide read grant is a wide READ grant**: a hijacked session can enumerate the owner's sessions, repos and
   environments, and read any file in an attached repo, without a prompt.

Re-evaluate if a tool on this list gains write behaviour, or if sessions begin
running against repos the owner does not own.
