# claude.directives

Consolidated home for the company-wide Claude Code agent directives.

**Start here:** [.main/GLOBAL_INDEX.md](.main/GLOBAL_INDEX.md) says what every session reads first and
which file holds the rules for each kind of work. [.main/GUARDRAILS.md](.main/GUARDRAILS.md) is the
list of things no session does. Each file in `.main/` covers one subject and says at its top when to
read it.

The directives for code projects live in `directives/`:

- `directives/global.md` — what every code session reads at its start, and the file for each kind of code work
- `directives/git.md` — git/GitHub directive (PR lifecycle, conditional auto-merge, repo-settings preflight)
- `directives/design.md` — design standard (one house style for every project: words, icons, components, patterns, tokens)
- `directives/test.md` — test / QA directive
- `directives/data.md` — data / backend directive (backend provider, keys, RLS, MCP config)

Repo-internal operating instructions are in `CLAUDE.md`, and project bootstrap
lives in `NEW-REPO-USER-INSTRUCTIONS.md`. Supporting directories:

- `plugins/directives-toolkit/` — the installable toolkit (commands, auto-skills,
  QA/data agents, guard hooks); this repo doubles as its plugin marketplace
- `docs/` — reference material, including the interactive repo map at
  `docs/site/logical-map.html` and the [AI-first working principles](docs/guides/ai-first-principles.md)
- `templates/` — installable workflows and the Playwright test kit

**Live demos:** https://akyachtsman.github.io/claude.directives/ — rendered UI
references, including the [interactive logical map](https://akyachtsman.github.io/claude.directives/docs/site/logical-map.html).
