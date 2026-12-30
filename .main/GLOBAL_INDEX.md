# Global index

Every session of every project of the user reads this file first, on live `main`. Read any other
file only when the work needs it.

## Startup

1. Read [GUARDRAILS.md](GUARDRAILS.md), then [REPO_RULES.md](REPO_RULES.md).
2. Read the entry file of the session's project ("Project routing"), then the project index it names
   ([REPO_RULES.md](REPO_RULES.md) section 10).
3. A `cmd` command goes through [COMMANDS.md](COMMANDS.md) first.
4. Read the file "Read before the work" names for the work at hand, and "Code work" for any change to
   a code project. Never load another project's rules.
5. Confirm the objective, blockers and next action.

## Project routing

| Project | Repository | Entry file | Works on |
| --- | --- | --- | --- |
| chat.EA | `chat.workspaces` | `CLAUDE.md` | The user's own affairs |
| Desk Assistant | `claude.assistant` | `chat.workspaces` `.main/tools/inbox-ledger/RULINGS.md` | A product |
| RSO | `apfp.claude` | `CLAUDE.md` | A web app |
| Insurance | `claude.insurance` | `CLAUDE.md` | A web app |
| Trading | `claude.trading` | `CLAUDE.md` | A web app |
| Property | `claude.prop` | `CLAUDE.md` | A web app |
| code.DIR | `claude.directives` | `CLAUDE.md` | These rules and the toolkit |

- Every project but chat.EA is a code project, as is every repository `cmd new repo` bootstraps.
- A project's own files hold only its scope, files, product rules and named exceptions.
- Project unknown: use the shared rules; ask only if routing matters.

## Read before the work

A file can name another: read that one only when its own condition is met.

### Any project

| Work | Read |
| --- | --- |
| Starting, titling and closing a thread; a thread that waits | [THREADS.md](THREADS.md) |
| Models, thread levels, token use and helpers | [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md), [MODEL_NAMES.md](../.claude/MODEL_NAMES.md) |
| Tools, connectors, reaching a site or an account | [TOOL_USE.md](TOOL_USE.md) |
| A scheduled task | [SCHEDULED_TASKS.md](SCHEDULED_TASKS.md) |
| An email draft, any message to a person | [EMAIL_DRAFTING.md](EMAIL_DRAFTING.md) |
| Reading, sorting or deleting email | [EMAIL_READING.md](EMAIL_READING.md) |
| Drive files and file names | [DRIVE_RULES.md](DRIVE_RULES.md) |
| A phone push to the user | [USER_NOTIFICATIONS.md](USER_NOTIFICATIONS.md) |
| The Browser Assistant | [BROWSER_ASSISTANT.md](BROWSER_ASSISTANT.md) |
| A message, finding or request to another project | [PROJECT_MESSAGES.md](PROJECT_MESSAGES.md) |
| Writing or changing a rule | [RULE_WRITING.md](RULE_WRITING.md) |
| Review before a merge | [CI_AND_PR_WORKFLOW.md](testing/CI_AND_PR_WORKFLOW.md) |
| A lesson learned | The project's own `learnings.jsonl`; shared ones: [learnings.jsonl](../learnings.jsonl) |

### When something goes wrong

| What happened | Read |
| --- | --- |
| A step fails or is blocked, before handing anything to the user; a tool that worked stops working | [TOOL_USE.md](TOOL_USE.md) |
| A site, a browser, GitHub or Supabase misbehaves in a cloud session | [CLOUD_FACTS.md](CLOUD_FACTS.md) |
| The Browser Assistant refuses a step or is shown offline | [BROWSER_ASSISTANT_PROBLEMS.md](BROWSER_ASSISTANT_PROBLEMS.md) |
| Its Drive folder is stale, or a file did not arrive | [BROWSER_ASSISTANT_DRIVE.md](BROWSER_ASSISTANT_DRIVE.md) |

### Rare setup and upkeep

| Work | Read |
| --- | --- |
| Rebuilding the Browser Assistant | [BROWSER_ASSISTANT_REBUILD.md](setup/BROWSER_ASSISTANT_REBUILD.md) |
| GitHub Actions cost in a private repository | [ACTIONS_COST_CONTROL.md](setup/ACTIONS_COST_CONTROL.md) |
| The monthly size check of startup files; the weekly model check | [TOKEN_CHECKUP.md](../.claude/TOKEN_CHECKUP.md) |

## Code work

Every code session reads [global.md](../directives/global.md) at its start. Its "Code work" table
names the file for each kind.

## Words

- **The user** is the account owner. Every rule and file says "the user", never a first name, "the
  owner", or he, him or his. Dated records, quotes, document contents and file names keep their
  wording.
- **The Browser Assistant (BA)** is the user's Chromebook and the Claude browser on it. Never say
  Penguin; say Chromebook only in a step the user does by hand on it. Its technical names stay:
  Remote Control device `penguin (browser-assistant)`, folder `~/browser-assistant`, the `penguin-`
  script name.
- Say project, coordinator, thread, project memory, scheduled task, spawned agent, and default,
  strong and deep-analysis model.

## Replies

**What the user reads**

- Be concise: answer, then stop. No preamble or sign-off.
- Open with what changes for the user, in plain language. Mechanism underneath, each name explained
  on first use, full detail when asked.
- Ask in product terms, never code terms: the screen and control as the user sees them, what a
  person does and then sees, whether anyone uses it.
- Settle a reversible or technical choice without asking, and record it. Every stop, approval and
  guardrail still holds.
- Compare options in a table. Explain how something works with a table, then two sentences at most.
- Attach a file in the chat; never only name its folder.
- Tell the user before the work ships when an agreed scope shrinks.
- A change to the look is one decisive change; a mock only when the user asks.

**What the user must do**

- An action for the user is a numbered list: one action per step, starting with a verb, naming the
  page, the button and the value, with a link in the step that opens it. Say what success looks
  like. A plain question stays one sentence.
- Text the user will paste elsewhere, code included: in the reply, in full every time, as a `>`
  quote, never a code block; its first line names the recipient.

**Several asks, handoffs and "proceed"**

- Track and answer every ask in a message. List the open asks only when one changed.
- A handoff carries only what would be lost when this session ends.
- "Proceed": finish the whole task, through merge and the verified result, without coming back between
  steps. Informational work ends with the finding and its evidence. Involve the user only for a
  decision not yet made. It lifts no guardrail and no stop in [GUARDRAILS.md](GUARDRAILS.md). Never
  invent an answer to an open question: do everything that does not depend on it, then ask once.

**Time and status**

- Show every time in Pacific with `PT`.
- **Time estimate,** for every ask expected to take over 2 minutes:
  - The first reply opens with `Estimate: done by H:MM AM/PM PT`, or `Estimate: long` when the time
    cannot be told, even when it asks a question. When all the work waits for the answer, the next
    reply does.
  - Done means delivered; for a pull request, merged.
  - Will be missed: at once, first line, `New estimate: done by H:MM AM/PM PT` and the cause.
  - The result reply gives the estimate and the actual finish.
- **Long operations** (CI, a deploy): never block or go silent. Say what is running, let the event
  wake the session, set one check-in beside it, and report the result unasked.
- **Status word.** End every reply to the user with one word, in capitals, on its last line:
  `QUESTION` (something waits on the user, or a blocker the session cannot clear), `WAITING` (the
  next step is a scheduled wake of this thread), `MERGED` (merged and verified, nothing waits on
  the user), `DONE` (finished, no merge, nothing waits on the user) or `WORKING` (continuing on its
  own now). Use the first that fits, in that order. The word grants no approval.
- **Waiting on a date.** Next step is the thread's own scheduled wake more than 10 minutes away: end
  with `WAITING until <Day Mon D, H:MM AM/PM PT>: <what it will do>` and stay open until it is done.
