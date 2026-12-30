---
description: "Write a delta-only handoff for a fresh session."
phase: reflect
---

In this command, the project's `CLAUDE.md` means `CLAUDE.md`, the project index and the files it names for every start (`.main/REPO_RULES.md` section 10). Read another `.main/` file only when a step names it.

Produce a session handoff as a **paste-ready chat message**; never write a handoff file.

## 0. The only test for including anything
The rule (the test, what fails it, where everything else routes) is the shared `.main/GLOBAL_INDEX.md` →
*Replies*. Apply it to every line *before* writing it. **Almost nothing survives; two lines is a good handoff.**

Passes the test:
- a question you asked the user that they have **not answered yet**
- something the user said in chat that **contradicts or overrides** a file
- an approach **already tried and abandoned**, with no trace in the repo
- a commitment made to **another session or repo** that nothing here records
- a constraint you were **told**, not read

Nothing passes: say exactly that in one line and stop. **Hard cap: 5 items, ~15 lines inside the block.** More
seem to qualify: re-apply the test.

## 1. Settle the working state first
- Commit and push everything; `git status` clean, nothing unpushed.
- Drive every open PR to a terminal state: merged, closed, or reported blocked with its reason (`git.md` → *PR Lifecycle*).
- Branch hygiene, **verified against the remote** (`git ls-remote --heads origin`), never local state. Unmerged
  work on a branch is yours to finish. A merged branch still there is **not** yours to delete: with
  **Settings → General → "Automatically delete head branches"** off, give the one warning of `git.md` →
  *Repo-settings preflight*, with the settings path.

## 2. Write the handoff
**Deliver it as one self-contained `>` quote block (every line starts with `> `), never a code block**; the user
pastes it verbatim into the new session.

**Use this exact visual format** in every repo. UNRESOLVED comes first; drop an empty section. Nothing pending:
the one line from §0, no sections, never a status summary. No header restates a standing instruction.

```text
════════════════════ SESSION HANDOFF — <repo-name> ════════════════════

── UNRESOLVED ─────────────────────────────────────────────────────────
1. SHORT CAPS TITLE (tracker ref + state, e.g. "PR #62, draft, CI
   pending") — one-line stance: what's contested/undecided and by whom.
   • The state that is actually IN DISPUTE — not a status report; the
     next session can look. Only what it would misread without you.
   • The load-bearing facts or numbers the next session must not
     re-derive (measurements, thresholds, root cause).
2. NEXT ITEM …

── CONTEXT (in no file) ───────────────────────────────────────────────
• Only what you were TOLD and never wrote down: cross-repo commitments,
  scope limits, access constraints. If it can be read anywhere, cut it.

═══════════════════════════════════════════════════════════════════════
```

Framing rules for UNRESOLVED items:
- **Title states the dispute/decision, not the task.**
- One bullet for the state *in dispute*, one for the constraint that explains it. The next session can look and
  see it: cut the bullet.
- **Carry the numbers**: measurements, breakpoints, IDs.
- **A claim about an UPSTREAM file names the SHA it was verified at**, re-resolved from the upstream tip as the item is written: `global.md` → *One Session, One Repo*.
- **A next step that is a user-only command is the USER's to ask for** (`owner-request-only: true`:
  `cmd refresh repo`, `cmd kickoff`; `.main/COMMANDS.md` → *Commands only the user starts*). Say it in the chat reply,
  outside the block: the user sends `cmd refresh repo` in the receiving session or thread.

Self-check every line against §0. Already in a rule file (`CLAUDE.md`, `.main/`, a directive), the README, a
workflow file, **a PR body, a commit message, an issue thread or the diff**: drop it, or move it THERE and drop
it. Never paraphrase a directive rule. A decision about a directive's *application* to this repo goes in the
project's `.main/` file that owns it.

## 3. Leave the remote clean (hard exit gate)
Re-run `git ls-remote --heads origin 'refs/heads/claude/*'` as the last act before handing off.
- A branch with unmerged work is **this** session's to finish. The block never carries a "branches to delete" list.
- A merged branch still there is a request for the **human, now**, in the chat reply outside the block: *its
  merged PR → "Delete branch"*, or the repo's **`/branches/all`** page (not the plain Branches overview), plus
  the auto-delete setting if it is off.

The message still ends with the status line (the shared `.main/GLOBAL_INDEX.md` → *Replies*).
