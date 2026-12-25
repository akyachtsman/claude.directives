# Global index

Every session of every project of the user reads this file first, on live `main`. It names the file
to read for each kind of work. Read a file only when the work needs it.

## Startup

1. Read [GUARDRAILS.md](GUARDRAILS.md), then [REPO_RULES.md](REPO_RULES.md).
2. Find the session's project under "Project routing". Read its entry file, then the project index
   it names ([REPO_RULES.md](REPO_RULES.md) section 10).
3. A `cmd` command goes through [COMMANDS.md](COMMANDS.md) first.
4. Read the file "Read before the work" names for the work at hand. A code project, and any
   session that changes a code project's repository, also reads "Code work". Never load another
   project's rules.
5. Confirm the objective, blockers and next action before continuing.

## Project routing

| Project | Repository | Entry file | Works on |
| --- | --- | --- | --- |
| chat.EA | `chat.workspaces` | `CLAUDE.md` | The user's own affairs |
| Desk Assistant | `claude.assistant` | `chat.workspaces` `.main/tools/inbox-ledger/RULINGS.md` | A product |
| RSO | `apfp.claude` | `CLAUDE.md` | A web app |
| Insurance | `claude.insurance` | `CLAUDE.md` | A web app |
| Trading | `claude.trading` | `CLAUDE.md` | A web app |
| Property | `claude.prop` | `CLAUDE.md` | A web app |

- Every project but chat.EA is a code project, as is every repository `/new-repo` bootstraps.
- A project's entry file and the files its index names hold only what is its own: its scope, its files, its product rules and
  its named exceptions ([REPO_RULES.md](REPO_RULES.md)).
- When the project cannot be identified, use the shared rules and ask only if routing matters.

## Read before the work

Read a row's file only when its work comes up. A file can name another: read that one only when its
own condition is met.

### Any project

| Work | Read |
| --- | --- |
| Starting, titling and closing a thread; a thread that waits | [THREADS.md](THREADS.md) |
| Models, thread levels, token use and helpers | [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.md), [MODEL_NAMES.md](../.claude/MODEL_NAMES.md) |
| A `cmd` command | [COMMANDS.md](COMMANDS.md) |
| Tools, connectors, reaching a site or an account | [TOOL_USE.md](TOOL_USE.md) |
| A scheduled task | [SCHEDULED_TASKS.md](SCHEDULED_TASKS.md) |
| Writing an email draft, and every other message to a person | [EMAIL_DRAFTING.md](EMAIL_DRAFTING.md) |
| Reading or searching email | [EMAIL_READING.md](EMAIL_READING.md) |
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

Startup step 4 says who reads [global.md](../directives/global.md): every code session, at its start.
Its "Code work" table names the file for each kind of code work.

## Words

- **The user** is the account owner. Every rule and file says "the user", never a first name, "the
  owner", or he, him or his. Dated records, quotes, document contents and file names keep their
  wording.
- **The Browser Assistant (BA)** is the user's Chromebook and the Claude browser on it. Say Browser
  Assistant or BA in every message and file, never Penguin or Chromebook; name the Chromebook only
  in a step the user does by hand on it. Its technical names stay: Remote Control device
  `penguin (browser-assistant)`, folder `~/browser-assistant`, and the `penguin-` script name.
- These rules say project, coordinator, thread, project memory, scheduled task, spawned agent, and
  default, strong and deep-analysis model.

## Replies

**What the user reads**

- Be concise, practical and direct. Answer, then stop: no preamble, no sign-off, no account of
  following the rules.
- Open with what changes for the user, in plain language. Mechanism goes underneath, and each name
  is explained on first use. Give all the detail when asked.
- Ask the user in product terms, never in code terms: name the screen and the control as the user
  sees them, say what a person does and then sees, and say whether anyone uses it. A decision that
  cannot be put that way is the session's to make and record.
- An explanation of how something works leads with a simple table, then at most two sentences.
- Use tables to compare options.
- Never make an agreed scope smaller without telling the user before the work ships.
- A change to the look is one decisive change. Make a mock only when the user asks for one.

**What the user must do**

- An action for the user is a numbered list: one action per step, starting with a verb, naming the
  page, the button and the value, with a link in the step that opens it. Say what success looks
  like. A plain question stays one sentence.
- Text the user will paste elsewhere, code included, goes in the reply as a `>` quote, never a code
  block, so it wraps on a phone; its first line names the recipient.

**Several asks, handoffs and "proceed"**

- Two or more asks in one message are each tracked and each answered. List the open asks only when
  one of them changed.
- A handoff to a later session carries only what would be lost when this session ends.
- "Proceed" means finish the whole task without coming back between steps, through merge and the
  verified result. Informational work is done when the finding is reported with its evidence.
  Involve the user only for a decision not yet made. It lifts no guardrail and no stop in [GUARDRAILS.md](GUARDRAILS.md). Never
  invent an answer to an open question: do everything that does not depend on it, then ask once.

**Time and status**

- Show every time in Pacific with `PT`.
- **Time estimate.** Every ask expected to take over 2 minutes opens its first reply with
  `Estimate: done by H:MM AM/PM PT`. Done means delivered; for a pull request, merged. When the
  time will be missed, post `New estimate: done by H:MM AM/PM PT` and the cause as the first line
  at once. The result reply gives the estimate and the actual finish. Work under 2 minutes gets no
  estimate.
- **Long operations.** After starting CI, a deploy or another long run, do not block and do not go
  silent: let the event wake the session, set one check-in beside it, and report the result
  unasked. Say what is running before ending the turn.
- **Status word.** End every reply to the user with one word, in capitals, on its last line:
  `QUESTION` (something waits on the user, or a blocker the session cannot clear), `WAITING` (the
  next step is a scheduled wake of this thread), `MERGED` (merged and verified, nothing waits on
  the user), `DONE` (finished, no merge, nothing waits on the user) or `WORKING` (continuing on its
  own now). Use the first that fits, in that order. The word grants no approval.
- **Waiting on a date.** A thread whose next step is its own scheduled wake more than 10 minutes
  away ends its reply with `WAITING until <Day Mon D, H:MM AM/PM PT>: <what it will do>` and stays
  open until that step is done.
