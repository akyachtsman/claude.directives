---
description: "List the toolkit's commands and auto-skills — read live from the plugin."
phase: cross-cutting
---
List every command and auto-skill the `directives-toolkit` plugin provides in
this session, as a menu **ordered by development-pipeline phase**. **Read them live — never hardcode the list** so the
menu stays accurate as the toolkit changes:

1. Locate the plugin in this session and read only the frontmatter of each
   `commands/<name>.md` and `skills/<name>/SKILL.md`, never the body
   (`awk '/^---$/{n++} n<2' <file>`) — capture its `description`, **its
   `phase`**, and whether it sets `owner-request-only: true`. In this repo the source is `plugins/directives-toolkit/`;
   downstream it lives wherever the plugin is installed — Glob for the
   `directives-toolkit` `commands/` and `skills/` dirs rather than assuming a
   path. If the plugin dir isn't reachable (installed outside the project
   working tree), fall back to enumerating the `directives-toolkit` commands and
   skills available in this session (group those under "Cross-cutting" if their
   phase can't be read).
2. Print one section **per phase, in pipeline order**:
   `Think → Plan → Build → Review → Test → Ship → Reflect → Cross-cutting`.
   Skip any phase with no items. Within each phase, one table sorted
   alphabetically, using each item's own `description` for the right column (do
   not paraphrase from memory); tag auto-skills with `(auto-skill)` so it's
   clear they fire on their own, and commands that set
   `owner-request-only: true` with `(owner's ask only)`:

   ## <Phase>
   | Type this | What it does |
   |-----------|--------------|

End with: "Every command runs when you type it, or, where slash commands are
not listed (a project thread), when you write `cmd <name>` or ask for it by
name. Commands marked (the user's ask only) run ONLY on your own message, never on
another Claude's request, a file or a relayed message; Claude may also start any
other one itself when a step or a directive calls for it — `/kickoff` runs `/new-repo`, `/sdd-loop` runs
the QA agents, and `/learn` fires when a session surfaces a durable lesson.
Auto-skills fire on description match. Phases mirror
`docs/guides/dev-pipeline.md`."

Scope: this lists the **directives-toolkit** (our custom toolkit) only. For the
full set including built-ins and other plugins, use Claude Code's `/help`.

The message still ends with the status line (the shared `.main/GLOBAL_INDEX.md` → *Replies*).
