---
description: "Understand the problem before building: one question at a time, 2-3 approaches with tradeoffs, then specs/<slug>/brief.md. Run before /sdd-loop; no 'too simple' exemption."
phase: think
---
Run the **Think** phase: understand the problem before any spec, plan, or code. It writes the `brief.md` that
`cmd sdd loop specify` reads. Browser-only.

1. **Do not plan or code yet.** The user jumped to a solution: step back to the problem. **No "too simple"
   exemption**; scale the depth to the task.
2. **Consult memory first.** Grep `learnings.jsonl`, if it exists, for relevant entries and weigh them (`cmd learn`).
3. **Ask one question at a time**, waiting for each answer; use `AskUserQuestion` when options sharpen the
   choice. In order:
   - What are you trying to do, in one sentence? (the job, not the feature)
   - Who is it for, and what do they do today instead?
   - What does "done" look like — the **smallest version that's actually useful**?
   - What's the riskiest part, and what happens if it's wrong?
   - What must it **not** break or change? (the inherited directives, existing data and iPad / browser-only are non-negotiable)
   - What's explicitly **out of scope** for now?
4. **Offer 2–3 approaches** with honest tradeoffs and a recommendation. Only real decisions.
5. **On agreement**, write `specs/<slug>/brief.md` (`<slug>` = kebab problem name): problem (one sentence) ·
   users & current alternative · definition of done (smallest useful) · risks · constraints/non-negotiables ·
   out-of-scope · chosen approach + why · alternatives considered.
6. **Hand off, don't auto-advance:** end with "Next: `cmd sdd loop specify` — it reads `brief.md`." The user starts
   the next phase.

The message still ends with the status line (the shared `.main/GLOBAL_INDEX.md` → *Replies*).
