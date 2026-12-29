# Model names

The only file that names the model for each level, and the home of Claude's platform limits and
prices. What each level is for: [TOKEN_OPTIMIZATION.md](../.main/TOKEN_OPTIMIZATION.md).

| Level | Model | Model id | Price per million tokens, input / output |
| --- | --- | --- | --- |
| 0 | Haiku 5.5 | `claude-haiku-5-5` | $0.10 / $0.50; $0.50 / $2.50 for prompts over 100,000 tokens |
| 1 | Sonnet 5.6 | `claude-sonnet-5-6` | $2 / $10 |
| 2 | Opus 5.6 | `claude-opus-5-6` | $4 / $20 |
| 3 | Fable 5.2 | `claude-fable-5-2` | $8 / $40 |

- Level 3 uses Fable 5.1 (`claude-fable-5-1`, $10 / $50) where the model picker does not offer
  Fable 5.2.
- When a new model ships or a price changes, update this file in one pull request and change no
  other rule file, except the short name in the frontmatter of the toolkit agents `test-verifier` and
  `pr-readiness-reviewer`, which run on level 1. The weekly model check
  ([TOKEN_CHECKUP.md](TOKEN_CHECKUP.md)) checks this file.

## Claude platform

- A Claude scheduled task cannot set its run's model: a run that starts a thread follows the
  project's thread-model setting; a task that wakes an existing thread runs on that thread's
  model. Recurring level-2 work is a standing thread started on level 2.
- A helper call names its model by the short name of the level's model. A call with no model
  runs the thread's own model, unless the helper's definition or the environment names another.
  A fork always runs the thread's model. Build work goes to a helper type whose definition says
  `model: inherit`.
- `CLAUDE_CODE_SUBAGENT_MODEL` and `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` are the user's environment
  settings, never a session's. While set, a call with no model runs the variable's model; FORCE
  overrides every call and definition.

## Cost figures

Level-2 list prices per million tokens (level 1 is half): cache read $0.20, one-hour cache write
$8, output $20. Cache writes are about half of spend, re-reads a third, output the rest.

| Fact | Figure |
| --- | --- |
| Cold wake of a 300k thread (idle over an hour) | about $2.10; a warm wake about $0.17 |
| Fresh session | about 175k tokens ($1.40 of writes); a small scheduled run about $0.45, a heads-up run about $2.30 |
| Swap in a warm conversation | $1.40; pays back after about 280, 93, 56 or 42 requests at 200k, 250k, 300k or 340k; free at a cold wake; compaction (384k) resets a thread anyway |
| Reviewer over 21 rounds | about $7 within the hour, $40 when rounds are over an hour apart, $10 fresh each round |
| Savings per day by lever | level choice $19, records to files $5, one job per thread and fewer requests $3 to $8, lean startup $1 to $3, the one-hour rule $1 to $3 |
