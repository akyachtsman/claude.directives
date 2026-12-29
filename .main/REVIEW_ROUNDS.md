# Review rounds

Every code project follows this file once a review returns findings or the user reports a
defect. Who reviews: [CI_AND_PR_WORKFLOW.md](testing/CI_AND_PR_WORKFLOW.md).

## 1. When a round ends

- A review that returns nothing ends the rounds.
- A round ends only when every remaining item cannot be checked: a guess about code not yet
  written, a plan for work that does not exist, a wish for other wording.
- A finding that can be checked is fixed, in test code too. A wording finding that names a fact
  the tree contradicts is fixed.
- A finding the session lacks the access to prove is handed off or raised by name. Never end a
  round on it.
- In a mixed review, fix the checkable findings first.

## 2. Each round

- Before opening the pull request, make each new check fail for its own named reason, then
  restore it.
- Record each round's findings in the pull request by cause: new, caused by an earlier fix, or
  left open by one.
- Fix the whole class a finding names, in that round, the way [CODE_RULES.md](CODE_RULES.md) fixes
  a bug.

## 3. The same failure again

- When the same mechanism, or the same broken rule, fails again across rounds or in defects the
  user reports on the live product, the fix is in the wrong place. Revert or redesign. Never
  patch a third time.
- Two separate defects that share a label are ordinary work.
- When the redesign fails the same way, revert the whole change and stop. Tell the user what is
  blocked. A change the user directed is reverted only on the user's answer.

## 4. The thing under test

- Prove the page or service under test is this checkout, and the baseline too.
- Compare the bytes served with the bytes on disk. Where a build changes them, use a digest the
  build derives.
- A separate port is not a separate checkout. A checkout named `main` may be stale.

## 5. A review that never answers

Ask for the review once more, wait a stated time, then tell the user what is blocked. Never
merge without it, unless the user says to
([CI_AND_PR_WORKFLOW.md](testing/CI_AND_PR_WORKFLOW.md)). Never wait in silence.
