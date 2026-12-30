# CLAUDE.md — [Project Name]

<!-- Canonical project entry file. `cmd new repo` copies it to the repo root as
     CLAUDE.md and copies `templates/project/` to `.main/`. Keep this file to the
     entry; everything else lives in `.main/` (`.main/REPO_RULES.md` section 10
     of claude.directives). -->

1. Read the shared index:
   https://raw.githubusercontent.com/akyachtsman/claude.directives/main/.main/GLOBAL_INDEX.md
2. Read this project's index, [.main/GLOBAL_INDEX.md](.main/GLOBAL_INDEX.md), and the files it
   names for every start.
3. Read only the files the two indexes route the work to.

## Imported Directives
The shared index routes to these: `global.md` at every start, the others when the work needs them:
https://raw.githubusercontent.com/akyachtsman/claude.directives/main/directives/global.md
https://raw.githubusercontent.com/akyachtsman/claude.directives/main/directives/git.md
https://raw.githubusercontent.com/akyachtsman/claude.directives/main/directives/design.md
https://raw.githubusercontent.com/akyachtsman/claude.directives/main/directives/test.md
https://raw.githubusercontent.com/akyachtsman/claude.directives/main/directives/data.md

If a URL fails, run `claude plugin marketplace update claude-directives` and read the same path under `~/.claude/plugins/marketplaces/claude-directives/` (`global.md` → *Session Start*).
