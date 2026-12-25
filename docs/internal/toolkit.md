# Toolkit

<!-- Internal: this repo only. Routed from `CLAUDE.md` → *Where to read*. -->

## Toolkit (commands, skills, agents, hooks)
Everything ships in the `directives-toolkit` plugin (`plugins/directives-toolkit/`
— the live source of truth; edit there). Commands invoke as `/env-chk`,
`/refresh-repo`, `/audit-repo`, …; auto-skills (`update-pages`, `scope-chk`,
`doc-comp`) fire on description match; agents are namespaced
`directives-toolkit:*`. Notable:
- `/do-repo` — run a command (`inspect` / `compare <target>` / `audit`) against
  any public GitHub repo, read-only, over raw URLs and git, with no checkout.
- `update-pages` (auto-skill) — Pages deploy procedure: gates, push, watch to a
  terminal state, report live/stuck/failed proactively (encodes the
  stuck-pipeline toggle and cache gotchas).
- `scope-chk` (auto-skill) — fires before any cross-repo offer; reports the
  session's true repository scope so access is never overclaimed.

**Auto-skills are the only surface nothing else proves.** `update-pages`,
`scope-chk`, `doc-comp` and the model-invocable `/learn` fire on description match, so a description that
drifts stops firing silently — no error, just absence. The owner-only `/refresh-repo` and `/kickoff` (`.main/COMMANDS.md` → *Commands only the user starts*) ride on their descriptions the same way: they must fire on the owner's `cmd <name>` and stay silent on another Claude's request. `claude plugin eval`
(Anthropic; owner ruling, 2026-10-12) runs the cases in `plugins/directives-toolkit/evals/`;
run it when a description changes, from the plugin directory:
`claude plugin eval --no-publish .`
and re-run the negatives whenever a description is widened. It costs real tokens
and is NOT in CI. How the cases are built, what the score and Δ mean, the Claude
Code version it needs and the measured baseline: `docs/internal/skill-eval-notes.md`.


## Toolkit changes

**Authoring authority (owner ruling, 2026-09-24).** `plugin-dev` (Anthropic) is the spec for plugin
structure — commands, agents, hooks, MCP, settings, frontmatter — and its
`hook-development` skill covers hook events and matchers. Read it before
hand-writing either; `meta` is permanent, so it informs this toolkit rather than
replacing it (`CLAUDE.md` → *Purpose*, the upkeep mandate). `hookify` is deliberately not
installed (`EXPORTS.json` → `considered`).

To add a command, skill, or agent: drop the file into the right
`plugins/directives-toolkit/` subdir (commands are flat md files; each skill is
a SKILL.md in its own directory; agents are flat md files with unique `name:`
frontmatter), run the plugin check from `docs/internal/local-gate.md`, and ship through
the normal PR flow. Downstream projects carrying the `SessionStart` hook pick it
up on their next session; legacy projects without it wait for their environment's
cached setup script to rebuild (web: on a setup-script or network-allowlist change, or ~weekly expiry). The
install/distribution model lives in
`directives/global.md` → Skill Bootstrap.

## Mid-session change semantics
What a live session sees when these files change mid-session — don't assume
everything hot-reloads:
- `CLAUDE.md` and `directives/` — **stale until re-read**: the copy injected at
  session start does not update. The plugin's PostToolUse hook reminds on
  CLAUDE.md edits; `/refresh-repo` Phase 0 re-reads CLAUDE.md + directives.
- `plugins/directives-toolkit/` — editing files here changes what the NEXT
  install delivers; the running session keeps its installed copy. On web the
  `SessionStart` hook re-runs the installer every session, so a merged change is
  picked up by the session AFTER the one that fetched it ("Restart to apply
  changes"). The environment's cached setup script no longer gates this; it only
  performs the first install.
- `.claude/settings.json` — **loaded at session start only**; changes take
  effect in the NEXT session.
