# Toolkit

<!-- Internal: this repo only. Routed from `CLAUDE.md` → *Where to read*. -->

## Toolkit (commands, skills, agents, hooks)
Everything ships in the `directives-toolkit` plugin (`plugins/directives-toolkit/`, the live source of truth; edit
there). Commands are written `cmd <name>`; the one list is `.main/COMMANDS.md`; auto-skills (`update-pages`, `scope-chk`, `doc-comp`) fire on description match;
agents are namespaced `directives-toolkit:*`.

**Auto-skills are the only surface nothing else proves.** Those three and the model-invocable `cmd learn` stop firing
silently when a description drifts. The owner-only `cmd refresh repo` and `cmd kickoff` (`.main/COMMANDS.md` → *Commands only the user starts*) ride on their descriptions the same way: they must fire on the owner's `cmd <name>` and stay silent on another Claude's request (the one exception: that section). `claude plugin eval` runs the cases in `plugins/directives-toolkit/evals/`;
run it when a description changes, from the plugin directory:
`claude plugin eval --no-publish .`
and re-run the negatives whenever a description is widened. It costs real tokens and is NOT in CI. Details and baseline:
`docs/internal/skill-eval-notes.md`.

## Toolkit changes

**Authoring authority (owner ruling, 2026-09-24).** `plugin-dev` (Anthropic) is the spec for plugin structure (commands,
agents, hooks, MCP, settings, frontmatter; `hook-development` for hook events and matchers). Read it before
hand-writing either. `hookify` is deliberately not installed (`EXPORTS.json` → `considered`).

To add a command, skill, or agent:
1. Drop the file into the right `plugins/directives-toolkit/` subdir (commands: flat md; each skill: a SKILL.md in its
   own directory; agents: flat md with unique `name:` frontmatter).
2. A command also gets its row in `.main/COMMANDS.md` (`build-commands-page.js` fails without it).
3. Run the plugin check from `docs/internal/local-gate.md`.
4. Ship through the normal PR flow. Projects with the `SessionStart` hook pick it up next session; legacy ones when
   their environment's cached setup script rebuilds (`directives/global.md` → Skill Bootstrap).

## Mid-session change semantics
- `CLAUDE.md` and `directives/` — **stale until re-read**. The plugin's PostToolUse hook reminds on CLAUDE.md edits;
  `cmd refresh repo` Phase 0 re-reads CLAUDE.md + directives.
- `plugins/directives-toolkit/` — the running session keeps its installed copy; a merged change applies in the session
  AFTER the one whose `SessionStart` hook fetched it.
- `.claude/settings.json` — **loaded at session start only**.
