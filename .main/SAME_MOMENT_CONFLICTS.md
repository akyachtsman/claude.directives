# Same-moment conflicts

Every code project follows this file when two things can happen at the same moment: two presses,
two tabs, two people, a change and its use.

## 1. Every project

- A same-moment conflict is a timing question with its answer here. Never put it to the user.
- A conflict that crosses a permission, an account or a customer is a security defect. Fix it.
- The latest request wins. A load that finishes after a newer one started changes nothing the
  user sees.
- Clearing state is half of a boundary. Refuse every completion that started before the clear.
- After a wait, every value held from before it is stale. Read it again before acting on it.
- A control that is working cannot be pressed again until it finishes or fails.
- A screen the user returns to reads its data again.
- Steps that must see one moment run as one step or not at all.
- A stale tab is refused by the server, never trusted to refresh itself.

## 2. A database

- A check that decides a write from other rows locks the rows it reads, then decides. A screen
  or report that only reads takes no lock.
- A change across many rows takes their parent row first.
- One lock order: parent, link, child.
- Steps that must see one moment run in one transaction.
- A row a check reads through cannot move: make the link unchangeable.
- Name the lock's mode and check it against every other lock the row receives.
- A save sends only the fields this person changed.
- A save asks for the changed row back. No row back means it was not saved: say so.
- Prove it with a real second session. Calls that run one after another prove nothing.

## 3. Named exceptions

A project with its own answer names it in its own index ([REPO_RULES.md](REPO_RULES.md) section 8).
