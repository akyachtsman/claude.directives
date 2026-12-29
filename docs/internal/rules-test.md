# Shared rules test

<!-- Internal: this repo only. Routed from `docs/internal/layout.md`. -->

Measures whether Claude follows the shared rules. Spends API credit, so it runs only when started by hand.

## How it works
- `.github/rules-test/cases.json`: invented tasks, each with checks that quote the rule they come from.
- `.github/rules-test/run.py`: gives a simulated session the startup files and the task, lets it read
  other rule files on demand, and collects its planned actions and its reply. Nothing is carried out.
- A simulated session of another project gets an invented `CLAUDE.md` (in `run.py`), never this repository's.
- A second call (level 2) grades each check; a failure is graded again on level 3, and counts only when both agree.
  With no second look (cap reached, API error) it counts on the first alone, and the summary lists it.
- Models and prices: `.claude/MODEL_NAMES.md`, by level.

## Running it
- Start `.github/workflows/rules-test.yml` (Actions → Shared Rules Test → Run workflow).
- `max-usd` stops new calls at that list-price cost; calls already running finish, so allow about $1 over.
- Key: the repository secret `RULES_TEST_API_KEY`. It runs in GitHub Actions because the API can refuse
  a Console key inside a cloud session.
- `python3 .github/rules-test/run.py --check` validates the cases without a key. A run does this first.
- The empty answer (`null` in `levels`) must fail the checks that ask for an action; if it passes them, the grading is too soft.

## Reading a result
- The run page shows the summary; the `rules-test-results` artifact holds every answer, the files it read and both grades.
- Read the answers behind a failure before changing a rule: cause `bad_case` or a judge disagreement points at the test, not the rule.
- One run of a case proves little. Compare rates over several `reps`.

## Changing the cases
- This repository is public: no real person, account, amount or private repository content.
- A rule whose words change can leave a quote stale: `--check` names it.
