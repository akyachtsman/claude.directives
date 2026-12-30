# Which tools never prompt

Read this before changing a project's `.claude/settings.json`, or when a scheduling or read-only tool
asks for permission.

Self-scheduling resumes work after CI; never schedule a wake for liveness alone
([GLOBAL_INDEX.md](GLOBAL_INDEX.md), status word). Every project's `.claude/settings.json` carries
`templates/claude-settings.json` → `permissions.allow` verbatim:
- The six scheduling tools: `send_later`, `create_trigger`, `update_trigger`,
  `delete_trigger`, `fire_trigger`, `list_triggers`.
- Read-only tools: `list_sessions`, `get_session`, `get_trigger`,
  `read_documentation`, `list_repos`, `list_environments`, and GitHub getters
  only collaborators write (branches, tags, releases, labels, collaborators,
  teams, issue types and fields, `get_me`).

**Admission test, both must pass:**
1. It cannot change anything a person would want to be asked about.
2. It returns no content an outsider can write:
   issue and PR text, comments, PR files, commit messages, CI output, search.

- **Private repos** may add the outsider-content reads: `get_file_contents`,
  `list_commits`, `get_commit`, `list_pull_requests`, `pull_request_read`,
  `list_issues`, `issue_read`, `get_check_run`, `get_job_logs`, `actions_get`,
  `actions_list`, each `mcp__github__<name>`, with reason "private repository"
  for `cmd refresh repo`. Going public removes them in the same change.
- **`search_*` stays gated everywhere**: a search spans all of GitHub.
  Residual: https://github.com/akyachtsman/claude.directives/blob/main/docs/internal/accepted-residuals.md.
- A project keeps every template entry (`cmd refresh repo` holds its stamp while one is
  missing); leaving one out is a deviation ([REPO_RULES.md](REPO_RULES.md) section 4),
  recorded in `refresh_declined` once agreed.
- Remote-server entries carry both spellings (`mcp__Claude_Code_Remote__*`,
  `mcp__claude-code-remote__*`); GitHub tools one.
- **Keep prompting** (`permissions.ask`): deployment tools
  (`mcp__Supabase__deploy_edge_function` above all) and
  `add_repo`, `create_session`, `archive_session`, `unarchive_session`,
  `interrupt_session`.
- A session never edits its own live permission settings. The project's `.claude/settings.json`
  changes only through a reviewed pull request.
- Settings load at session start: a widened allowlist reaches the next session.
  No `.claude/settings.json` at all pre-approves nothing; check that first.
- Accepted trade-offs: https://github.com/akyachtsman/claude.directives/blob/main/docs/internal/accepted-residuals.md.
- An older repo without the current `permissions` block: at Session Start check
  the file exists; PR the template's whole block (`allow` + `ask`, both spellings)
  into it; it applies from the next session
  (`docs/standards/session-mechanics.md` → *The settings block nobody noticed*).
