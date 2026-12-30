---
description: "Spec-driven build loop with the inherited directives as the constitution."
argument-hint: "[specify|plan|implement|status] [feature-slug]"
phase: plan
benefits-from: [kickoff, diagnose]
---
Run a Spec-Driven Development (SDD) loop: refine a feature through ordered phases, each emitting a Markdown
artifact that feeds the next. **Separate WHAT from HOW, and refine in phases — never one-shot.** (Method from
`github/spec-kit`, MIT; not its CLI.)

Invoked as `cmd sdd loop <phase> [feature-slug]`. Run ONE phase per invocation; never auto-run all phases. With no
phase, print `status` (below).

## Where artifacts live
One directory per feature, committed in the project repo:
```
specs/<feature-slug>/
  brief.md      ← written by cmd diagnose (Think), when run — `specify` reads it first
  spec.md       ← specify (WHAT & WHY, plus the clarifications it resolved)
  plan.md       ← plan (HOW: stack, architecture, task list, consistency check)
  research.md   ← written by cmd kickoff (competitive discovery), when run
  design.md     ← written by cmd design intake (house style, or the palette ruling), when run
```
Derive `<feature-slug>` (kebab-case) from the feature name if omitted. Each phase first **reads the prior
artifact** and refuses if it's missing: specify → plan → implement.

**Constitution: inherited, never regenerated.** The shared rules and the directives bind every phase: read the
ones the indexes route this phase's work to, cite the rule a decision rests on, flag any violation. Generate no
principles file.

## Phase 1 — specify  (`cmd sdd loop specify <feature>`)
- Read `specs/<slug>/brief.md` first if it exists (written by `cmd diagnose`).
- Write `specs/<slug>/spec.md`: WHAT and WHY only — user stories, functional requirements, success criteria,
  explicit non-goals. **No tech stack, no "how".** Each requirement maps to something verifiable.
- **Resolve the unknowns in the same pass.** Mark each open assumption, gap, ambiguity and contradiction, ask
  the user, and append the answers under `## Clarifications`. Planning may not start while one is unresolved.

## Phase 2 — plan  (`cmd sdd loop plan <feature>`)
- Write `specs/<slug>/plan.md`: tech stack, architecture, data shapes, key decisions and their trade-offs.
- Stack: plain HTML + JS, no framework, no build (`global.md` → *Hosting & Deployment*). A build is allowed only
  when the `Build:` bullet under *Project Overview* (`.main/PROJECT.md`, or `CLAUDE.md` before the split)
  records it with its need and the user's sign-off; a missing bullet is no build. A plan that needs a new one
  follows the opt-in procedure in `global.md`.
- Application and UI frameworks stay out either way. A spec that asks for one is raised per
  `.main/REPO_RULES.md` → *4. Which rule wins*: quote the spec and the ruling, ask which stands, record the answer.
- Reference the spec's requirements; introduce no scope it didn't ask for.
- **Build to the brief's ambition bar.** Honor its **Ambition & references** and the project's look
  (`styles/tokens.css` + `styles/components.css` from `cmd design intake`). Phasing/MVP-slicing is the user's
  deliberate choice, not the default.
- **End the plan with the task list**, under `## Tasks`: ordered, numbered, **every task with an explicit
  `depends:` line** (task IDs or `none`; `global.md` → *Parallel Tasking via Subagents*), parallel-safe tasks
  tagged `[P]`. Each task is roughly **2–5 minutes**, ideally failing test → implement → verify → commit, and
  names concrete files and changes. **Reject placeholders** ("TBD", "similar to Task N").
- **Consistency check before you show it.** Every requirement traces to a task and every task to a requirement;
  record contradictions, missing coverage or over-engineering under `## Consistency`. Delegate to the official
  `pr-review-toolkit` reviewers (or `/code-review`) over spec + plan.
- **Plan self-review (one pass) before showing it.** A **fresh reviewer subagent** (Agent tool, clean context,
  the level-1 model per `.main/TOKEN_OPTIMIZATION.md` section 4) scores the plan 0–10 on completeness vs the
  spec, simplicity matched to the brief's ambition, **failure-mode coverage**, and constitution-fit. Revise
  anything under ~8; the plan must spell out the **data flow and main failure modes**.
- **Never gate on an unseen artifact.** At every approval point, **present the artifact in the chat**: a tight
  summary of the key decisions + trade-offs, plus the file path.

## Phase 3 — implement  (`cmd sdd loop implement <feature>`)
**Look gate.** The look comes from **`cmd design intake`** (tokens, components, an approved reference page); if it
hasn't run for an ambitious build, run it first. For an elaborate brief, **deploy 1–2 key screens to Pages (or
attach a screenshot) and get the user's sign-off on the *look*** before the rest.

Then execute the plan's `## Tasks` **pipelined, not step-serialized** (`global.md` → *Parallel Tasking via
Subagents*): implement a task, launch its verification, and start the next task whose `depends:` are satisfied.
- **Batch verification**: group completed independent tasks and run the QA agents once over the batch, from this
  session, per `test.md` → *QA before merge* (test-verifier → ui-tester with its bounded fix loop → reviews →
  pr-readiness-reviewer).
- ⛔ **While they run, nothing else writes this checkout**; the next tasks keep going in an **isolated
  worktree** and land after the reports are collected.
- A failure is the priority: its downstream tasks pause, the rest keep going. Loop until every task is done AND
  every verification round is green.
- Honor the Pre-Push gate (`cmd commit chk`) and PR lifecycle. Check tasks off in `plan.md` as they land.

**Polish pass before "done" (elaborate builds).** Hold the feature to `design.md`'s house standard (sections 1
to 19): consistent `styles/tokens.css`/`components.css`, strong visual hierarchy, considered
empty/loading/success states, accessibility (WCAG AA, `:focus-visible`), tasteful motion
(`prefers-reduced-motion` honored), judged against the brief's named references.

## status  (`cmd sdd loop` with no phase)
List each `specs/*/` feature, which artifacts exist, and its next phase.

## Notes
- Delegate review, test and PR machinery to the toolkit's agents and `test.md` → *QA before merge*.
- Keep WHAT (spec) and HOW (plan) in separate artifacts; no stack decision in `spec.md`.
