---
description: "Use when a lesson should outlive this session — the user asks to remember something, note it for next time, or make sure future sessions know it, or a pitfall, preference, architecture decision or tool fact just cost real time. Appends a confidence-scored entry to learnings.jsonl."
phase: reflect
---
Run the **Reflect** phase: capture a durable lesson in project memory. Browser-only.

**Store:** `learnings.jsonl` at the repo root, **committed**, one JSON object per line:

```json
{"ts":"2026-06-21T07:00:00Z","type":"pitfall","key":"apt-blocked-pip-ok","text":"Web env blocks apt mirrors but PyPI is reachable — install CLI tools via pip wheels, not apt.","confidence":8,"files":[],"slug":null}
```

Fields: `ts` (ISO-8601) · `type` (`pattern` | `pitfall` | `preference` |
`architecture` | `tool`) · `key` (short stable id) · `text` (the lesson) ·
`confidence` (1–10) · `files` (paths it concerns) · `slug` (optional feature).

**Recording (this command):**
1. Decide the `type` and a short stable `key`. Grep `learnings.jsonl` for that key first.
2. **Append** a new line (never rewrite history), even if the key exists: **latest-key-wins**. Set `confidence`
   honestly (raise it when a lesson re-confirms).
3. Create `learnings.jsonl` if absent; keep it valid JSONL.
4. **Cap `text` at ~60 words**: the lesson and the trigger that should recall it. The incident and diagnosis go
   in the commit or PR (`.main/RULE_WRITING.md` → *1. Writing a rule*). Longer: two entries, or a rule in CLAUDE.md.

**Budget and compaction:** keep the file under **40 live entries**. On exceeding it, run a **compaction**: drop
lines superseded by a later same-key entry, merge entries that state one lesson, delete any whose rule now lives
in CLAUDE.md or a directive. It is the **one** exception to append-only:
- its own commit, touching nothing else;
- every rewritten entry re-stamped with the compaction date;
- superseded lines stay recoverable in git history.

**Consulting (done by other phases):** before recommending, grep `learnings.jsonl` for entries relevant to the
files or topic and weigh them by `confidence`. `cmd diagnose` does this first; high-confidence
`pitfall`/`preference` entries steer the work.

`cmd handoff session` writes the one-shot snapshot; `cmd learn` is the durable layer. Keep both.
