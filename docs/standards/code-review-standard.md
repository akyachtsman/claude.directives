# Code Review Standard

## Review Priorities

1. Correctness and requirement fit
2. Safety and regression risk
3. Test coverage and test quality
4. Maintainability and simplicity
5. Architecture and project convention alignment
6. Naming, readability, and cleanup

## Blocking Issues

- Incorrect behavior or broken contracts
- Missing handling for common failure paths
- Missing tests for important behavior
- Risky hidden dependencies or global state
- Unjustified complexity that makes the code hard to maintain
- Security issues that should be fixed before merge

## Non-Blocking Suggestions

- Minor naming improvements
- Small refactors not required for correctness
- Additional tests for rare edge cases
- Documentation or observability improvements

## Review Output

- Recommendation: Approve, Approve with follow-ups, or Request changes
- Risk level: Low, Medium, or High
- Critical issues
- Suggested improvements
- Optional improvements
- Test coverage assessment
- Merge recommendation

## Fail-Open Guards — what does this look like when it fails?

- Ask it of every check, timeout, filter, catch and skip. "The same as when it passes": it is not a
  guard.
- Shapes seen, not a complete list: a default that means "no limit"; a pipeline that swallows its
  failure (no `pipefail`, or `-e` inside an `if`); a filter narrower than what it filters; a `catch`
  that eats a programming error.
- **A skip is not a pass:** assert the skip's reason, not only the exit code.
- Find them by reading the diff against the current template, not by running the suite.

### The social instance — a review loop where every answer confirms

1. Have someone who never ran a new procedure read it, and give them the case that FAILS under the
   wrong reading. Their confusion is a finding.
2. When confirming, state what you MEASURED, not the rule.
3. An arriving confirmation is the prompt to look for a contradicting case.
