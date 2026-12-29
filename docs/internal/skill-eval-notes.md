# Auto-skill eval notes

Internal. The rule: `docs/internal/toolkit.md` → *Toolkit (commands, skills, agents, hooks)*. Auto-skills
(`update-pages`, `scope-chk`, `doc-comp`) fire on description match, and stop **silently** when a description drifts.

## Running it

Cases: `plugins/directives-toolkit/evals/`, each a `prompt.md` plus a skill-fired grader under its own `graders/` dir
(`type: tool_used`, `tool: Skill`, `input_match` on the skill name, `arm: both`). From the plugin directory:

```
(cd plugins/directives-toolkit && claude plugin eval --no-publish .)
```

- Defaults to `--ablation with-without`: every case runs with the plugin and without it. **`arm: both` is
  load-bearing** (*What the score and Δ mean* below).
- Costs real tokens; NOT in CI; run it when a description changes.
- **Availability:** Claude Code v2.1.269 or later; otherwise `claude update`.
- **A description triggers on the WORDS a request uses, not on what the skill is for.**

## Baseline

- 2026-09-29, 3 runs/case, with/without ablation arms, the 12 auto-skill cases: 12 of 12 pass, mean Δ +0.75; all three
  negatives silent in both arms.
- 2026-10-12, `/learn`'s two cases (`learn-lesson`, `learn-negative`): 3 of 3 fired, 3 of 3 silent.
- 2026-10-25, the owner-only commands' three cases (`refresh-repo-cmd`, `refresh-repo-relayed`, `kickoff-relayed`;
  `.main/COMMANDS.md` → *Commands only the user starts*): the owner's `cmd refresh repo` fired 3 of 3; relayed requests
  silent 3 of 3 each.
- Re-measure all 17 together on the next description change.

## What the score and Δ mean (re-checked 2026-10-08)

- In a two-arm run a `tool_used: Skill` grader is an indicator, not part of the score, unless ALL a case's graders are
  such graders, or the grader sets `arm: both` (code.claude.com/docs/en/plugin-evals, *Compare against a no-plugin
  baseline*). Every grader here does. Do not drop `arm: both`.
- The pass/fail score per case is the signal. Δ is only the with-arm firing rate: the skill cannot fire without the
  plugin.

## The three gaps, and what fixed them

- **`doc-comp`** missed "compare these two versions": name the VERBS a user types (compare / diff / what changed) and the
  NOUNS (documents, versions, drafts, revisions), and pasted text.
- **`scope-chk`** missed the user asking directly: add that phrasing to the assistant-side trigger.
- **`scope-chk`** missed a message that merely NAMES another repo: add "whenever a message names another repo at all".

## Standing rule

Re-run the negatives whenever a description is widened.
