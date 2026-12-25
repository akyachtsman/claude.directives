# Toolkit install and repository layout

Read this when the toolkit is missing or stale in a session, or when creating or auditing a project
repository.

## 1. The toolkit

- The toolkit (commands, auto-skills, agents, guard hooks) ships as the
  **`directives-toolkit` plugin** from this repo's marketplace; nothing is fetched into `.claude/`.
- **Web:** the environment's setup script installs it
  (`NEW-REPO-USER-INSTRUCTIONS.md` Step 0). `enabledPlugins` enables, never installs.
- **CLI / desktop:** `scripts/install-toolkit.sh`; `.claude/settings.json` also enables the
  official plugins it installs alongside.
  - Review and security: Anthropic-maintained plugins.
  - `frontend-design`, `plugin-dev`: current practice, not a ruling; a session may propose an alternative.
- Each project's `.claude/settings.json` carries `extraKnownMarketplaces` +
  `enabledPlugins` (copy `templates/claude-settings.json`).
- Updates track `main`: with the `SessionStart` hook (`.claude/hooks/session-start.sh`), in the
  session after the one that fetched it; without it, at the cached setup script's rebuild (about weekly).

## 2. The repository

```
CLAUDE.md        ← project context + imported directive URLs
index.html       ← entry page, written by the first build (more pages fine,
                   each on the styles/ contract, per design.md)
styles/          ← tokens.css + components.css
.github/
  workflows/     ← callers from templates/workflows/, each running a
                   shared-*.yml of claude.directives at its pin:
    qa.yml, qa-live.yml
                 ← + cron-notify.yml ONLY with a scheduled task
                 ← + pages-deploy.yml ONLY on an Actions-source project
                 ← keepalive.yml is NOT standard (cicd-setup.md → Step 9f)
  scripts/       ← browser-ladder.js + package.json, and the project's own
    ui-tests/
```
