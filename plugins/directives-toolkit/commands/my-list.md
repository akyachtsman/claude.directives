---
description: "List the toolkit's commands and auto-skills — read live from the plugin."
phase: cross-cutting
---
List every command and auto-skill the `directives-toolkit` plugin provides in this session, **ordered by
development-pipeline phase**. **Read them live — never hardcode the list**:

1. Read only the frontmatter of each `commands/<name>.md` and `skills/<name>/SKILL.md`, never the body
   (`awk '/^---$/{n++} n<2' <file>`): its `description`, **its `phase`**, and whether it sets
   `owner-request-only: true`. In this repo the source is `plugins/directives-toolkit/`; downstream, Glob for the
   `directives-toolkit` `commands/` and `skills/` dirs. Plugin dir unreachable: enumerate the
   `directives-toolkit` commands and skills available in this session (unknown phase goes under "Cross-cutting").
2. Print one section **per phase, in pipeline order**:
   `Think → Plan → Build → Review → Test → Ship → Reflect → Cross-cutting`.
   Skip empty phases. Per phase, one table sorted alphabetically, with each item's own `description` (never a
   paraphrase); tag auto-skills `(auto-skill)`, and commands that set `owner-request-only: true` `(owner's ask only)`:

   ## <Phase>
   | Type this | What it does |
   |-----------|--------------|

End with: "Every command runs when you type it, or, where slash commands are not listed (a project thread), when
you write `cmd <name>` or ask for it by name. Commands marked (owner's ask only) run ONLY on your own message.
Claude may start any other one itself when a step or a directive calls for it. Auto-skills fire on description
match. Phases mirror `docs/guides/dev-pipeline.md`."

Scope: the **directives-toolkit** only; for the full set, Claude Code's `/help`.

The message still ends with the status line (the shared `.main/GLOBAL_INDEX.md` → *Replies*).
