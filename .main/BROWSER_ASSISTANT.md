# Browser Assistant

The Browser Assistant (BA), reached by Remote Control, for every project. Its scripts and their
notes: chat.workspaces `.main/tools/`; its `git` threads change them.

## One task, one site, one tab

- The Browser Assistant (Remote Control device `penguin (browser-assistant)`, folder
  `/home/akyachtsman/browser-assistant`) is low on memory. It is every project's default Remote
  Control device: start sessions on it by that folder. Read its environment ID from
  `list_devices`, never from a copy in project files or memory.
- Several tabs or threads at once freeze Chrome and drop the session. The Browser Assistant stays in service;
  never propose retiring it.
- The Browser Assistant is deliberately not signed in to Google: an Apps Script paste or
  approval is the user's own, never done in the Browser Assistant's browser.
- The Claude in Chrome extension in the user's everyday Chrome stays off until a thread needs the
  user's own Chrome: never assume it is connected; ask the user to switch it on and remind the
  user to switch it off afterward. Never ask for it for a Google account step: offer the Browser Assistant or
  steps the user follows.
- **The user's sentence.** A Remote Control session acts on the device's files only on the user's
  own sentence naming the change (what, from where, to where), typed in the thread holding the
  session ("The user's okay"). Never ask for a bare "yes" for a BA step.
  - A session that changes files starts only once that message exists, and on it
    (`start_remote_control`, `message_id`); a read-only session needs no sentence.
  - The Browser Assistant's permission check refuses a step: no retry, no other route. Run the "End-of-task
    cleanup", release a held claim, stop the session, report the check's words; another try
    needs a new message from the user ("The Browser Assistant's permission check").
  - The one exception: creating, filing and deleting what the session created (work folder,
    screenshots, downloads, scripts, temp files) under "BA folder layout" and its
    "End-of-task cleanup".

1. **One thread or task, across all projects, uses that browser at a time**; a thread never takes
   it from another. Every coordinator brief says what the Browser Assistant is and that one thread holds it.
   Ask your project coordinator before starting a Remote Control session there
   (`start_remote_control`); the coordinator grants the browser to one thread and queues the
   rest. The session's first command, before touching Chrome:
   `~/browser-assistant/up.sh claim "PROJECT: thread title" 15`. Always 15 minutes, never longer;
   the same command extends by 15 minutes, only while work runs or during the two waits rule 5
   allows. Go on only on `OK`.
   - `BUSY`: another thread holds it. Don't touch Chrome. Tell the user in your own thread which
     thread holds it and until when (`claim` also shows a "Claude browser busy" notice on
     the Browser Assistant's screen), tell your coordinator, wait. Claim again only after the user or the
     coordinator says it is free, never in a loop (a scheduled job keeps its own few retries). A
     scheduled job turned away writes the holder's name from the `BUSY` line in its result.
   - `LOW MEMORY` or `SECOND BROWSER`: the Browser Assistant cannot take more work. Stop and tell the user what
     it printed; never close the user's ChromeOS tabs or stop processes to make room. Only a
     claim that would start Chrome gets these.
   - `OK` with `MEMORY IS LOW` or `MEMORY IS CRITICAL`: your pages stay, the claim is extended.
     Open no new tab, finish the step in hand, get what is on screen saved, release.
   - `OK` with `DRIVE FOLDER DISCONNECTED`: the browser is yours; file nothing into `___TODO`
     ("Drive folder check", the dropped share).
   - `RESTARTING`: Chrome is still starting. Claim again in a minute.
   - `CHROME DOWN`: Chrome did not start. Tell the user (route check below).

   **No claim at a job's hour.** A job the Browser Assistant runs by timer claims the browser at its own time
   ([BROWSER_ASSISTANT_REBUILD.md](setup/BROWSER_ASSISTANT_REBUILD.md)). From 15 minutes before that time until it,
   start and extend no claim. Work that cannot be released 5 minutes before the job's time
   starts after the job has released.

   Chrome is off between threads; `claim` starts it.
2. While you hold the claim, every tab in the Claude Chrome is yours and the user opens none
   there. One site at a time: open a tab, finish and close that site before the next. Never
   start, restart or stop Chrome yourself; `claim` and `release` do that.
3. Never start a second browser on the Browser Assistant: no Playwright, Puppeteer or Selenium launch, no
   headless Chrome or Chromium, no Chrome window on another profile. Drive only the Claude
   Chrome on port 9222. Headless work (PDF rendering, screenshots) runs in the cloud
   environment; a job that must run on the Browser Assistant holds the claim and uses the Claude Chrome's own
   debugging port (`Page.printToPDF`). Working files follow "BA folder layout" below, never
   `/tmp` (it is memory there).
4. Use this browser only when no connector and no cloud route covers the need
   ([TOOL_USE.md](TOOL_USE.md)).
5. **Release is the last step of every browser task.** At the final release run the
   "End-of-task cleanup" below, then `~/browser-assistant/up.sh release "PROJECT: thread title"`
   (closes every tab, shuts Chrome down so its memory returns to the Browser Assistant). Then stop the Remote
   Control session (`stop_remote_control`) and say in your reply that the browser is free.
   - **Release before waiting on the user for anything** (a sign-in, a code, a click, an answer,
     the user's word that the user is finished), except in two waits: the user typing a sign-in
     ("Sign-ins" step 2) and unsaved edits on screen (next line).
     Claim again after the user's word; the work folder stays until the final release. A sign-in outlasts a release only as "Sign-ins" says;
     finish signed-in work first.
   - **Unsaved edits on screen.** A release, an expired claim and any
     Chrome shutdown lose them. While edits wait for the user's click (a Save or Post the session
     may not press): don't release, extend the claim before 10 minutes are left, and tell the
     user in the ask that the edits are lost if Chrome closes. Stage one screen, check it after
     the user's click, then stage the next.
   - **Never end, resolve or go idle while holding a claim.** Release first, in the same turn.
   - **A task that fails, is refused or never claims still stops its session**
     (`stop_remote_control`) in the same turn: a session left attached starts a Claude process on
     the Browser Assistant (about 0.6 GB) at every message in its thread.
   - A claim that runs out without a release can be renewed for 5 minutes (claiming again under
     the same name keeps your tabs); then the Browser Assistant's timer closes the tabs and shuts Chrome down,
     with one notice on the Browser Assistant's screen first when a page is open. While the Browser Assistant's own network
     is down the claim does not run out: the timer keeps it 10 minutes ahead.
   - A claim never shortens the one you hold.

**Memory guard.** The Browser Assistant's timer runs `up.sh` every minute and watches free memory:
- Under 10% free: one ChromeOS notification per drop (none again until free memory is back
  above 20%).
- Under 8%: a warning that a restart is coming; still that low 5 minutes after the warning
  reached the user's screen, it closes browsers a Claude task started (Playwright, headless),
  then shuts the Claude Chrome down and says so on screen.
- It never restarts while a thread holds the browser with `claim` (claim before signing in
  anywhere), never without a warning the user could see, and never stops a browser the user
  started; it restarts Chrome at most once every 15 minutes, and not again while memory stays
  full (it tells the user something else is using it instead).
- Chrome disappears mid-task: run `claim` once, report what it printed, never retry in a loop.
- `~/browser-assistant/up.sh mem`: memory, the browsers running and their size, the last alerts.
  How it works: chat.workspaces `.main/tools/README.md`.

## The user's okay

Every okay a BA step waits on. The Browser Assistant's check counts only what the user types in the
thread holding the Remote Control session; a user message attached or forwarded from another
thread or the coordinator does not count there ("The Browser Assistant's permission check").

1. **Ask there, only there.** The BA thread asks in its own thread, giving the exact
   sentence to type (the step: what, from where, to where). No other thread and not the
   coordinator asks for it, collects it or relays it. The coordinator's project-chat post of the
   ask links the BA thread and says to answer there.
2. **Okay before sign-in.** Get a needed okay before asking the user to sign in, so the
   signed-in work runs at once and the sign-in does not time out ("Sign-ins").
3. **Ask once.** The BA thread never repeats the ask, except after the Browser Assistant's check refuses a
   step (top of this file). Any other thread, or the coordinator, that gets the okay replies
   with one line linking the BA thread and acts on nothing.

## Sign-ins

`up.sh` keeps a site's sign-in from one claim to the next: `release` asks Chrome to close
itself (writing every cookie to disk), and `claim` starts it so cookies without an expiry date
stay (chat.workspaces `.main/tools/README.md` 3.1). It cannot keep:
- **A sign-in the site ends.** Banks, utilities and loan portals sign out by themselves after a
  spell without use, often 10 to 30 minutes, whatever the browser does.
- **A sign-in a page keeps only in its tab.** `release` closes every tab.

1. Never tell the user, a thread or the coordinator that the Browser Assistant "is signed in" to a site. Open
   the site under a claim and look.
2. A site asks for a sign-in: stop, release, ask the user once in the thread, claim again on the
   user's word typed there. The okay for the work comes first ("The user's okay"), so the
   sign-in is used at once. Under that claim, open the sign-in page and say so: the
   user types the password and any code there; a thread never does; no password is saved in that
   Chrome. Extend the claim while the user types. The user has left: release.
3. Do one site's signed-in work in one claim, right after the user signs in.
4. A sign-in lost between two claims minutes apart, on a site that did not ask before: run
   `grep -h "stop:" ~/browser-assistant/logs/up.log | tail -5` in a read-only session. A `stop:`
   line means Chrome was ended by a signal and lost its last cookie changes. This is the first
   check only; report the loss to a chat.EA `git` thread either way.

## BA folder layout

- `~/browser-assistant/` holds only `up.sh`, `up.env`, `upload.env`, `CLAUDE.md`, `logs/`,
  `jobs/`, `outbox/`, every dot file and `work/`. No other file goes in it.
- Never edit `up.sh`, `up.env` or `upload.env`; never read, print or copy `upload.env` (it holds
  the upload key). Never save a file in `~/Downloads` or `/tmp`.
- Outside the root only these are allowed: the synced `___TODO` copy (item 4), the user's
  `~/delete/` (item 7) and a file the user put on **Linux files** for a session ("Drive folder
  check"). Any other file or folder still in the root is "loose"; item 7 clears it.
- Drive is the one central location: a work folder holds files only while its task runs; nothing
  is stored on the Browser Assistant.

1. **`work/<project>-<task>/`:** everything a session creates. The name starts with the project
   label from the project's entry file. Subfolders: `shots/` (screenshots), `files/` (downloads
   and exports), `scripts/`. Move every download into `files/`. Screenshot name:
   `<site>-<what>-<YYYY-MM-DD>.png`.
2. **Nothing is kept on the Browser Assistant.** Raw mail exports, locked originals and anything else that must
   last are filed to `___TODO` (item 4); the user names the final Drive folder; the BA copy
   is deleted after the checksum matches.
3. **Scripts:** a one-off script stays in `scripts/` and goes with its work folder. A reusable
   script goes to a chat.EA `git` thread, which adds it to chat.workspaces `.main/tools/` by pull request.
4. **Filing to Drive:** before release, copy every PDF, statement, estimate, agreement and export
   the project needs later to `___TODO` as [DRIVE_RULES.md](DRIVE_RULES.md) says. A screenshot
   that is the only record of a submitted form, confirmation, payment or changed setting is
   filed the same way; no other screenshot is. File each under its final name with one command,
   `cp -n <file> /mnt/chromeos/shared/GoogleDrive/MyDrive/___TODO/`, into the `___TODO`
   subfolder the thread names when the Browser Assistant shows that subfolder, otherwise at the top.
5. **Personal data:** a download or screenshot with an SSN, credit authorization, application or
   account number is filed (item 4) and goes at release with the rest of the work folder (item 6).
6. **Retention:** the "End-of-task cleanup" deletes every screenshot you took, then your work
   folder, once item 4 is done and each filed file's SHA-256 matches its `___TODO` copy. A work
   folder left behind is named in the next session's first reply, with its age; at 7 days or
   more, ask the user to say to delete it. Never delete a file you did not create without the
   user's own sentence naming that file or folder.
7. **Cleanup of older files:** a chat.EA `git` thread lists each loose file against Drive (same
   name and checksum) and proposes delete or file-then-delete. Nothing moves or goes until the
   user names each file or folder in a sentence of the user's own. For easy review the user may
   ask for the candidates to be moved into `~/delete/` first; it holds only files waiting for the
   user's deletion and is emptied by the user or on the user's sentence.

## End-of-task cleanup

Every BA task's last step before `release` (for file work, before `stop_remote_control`),
browser or not; part of the task, not an extra:
1. **File** what is needed later to `___TODO` (item 4); check each file's SHA-256 against its copy.
2. **Delete what you created:** the local copy of every screenshot, download, export, script and
   temporary file. Delete your work folder `work/<project>-<task>/` only when every file the task
   needs later is filed with a matching checksum (step 1); otherwise leave it and name it in
   step 4. The delete is this command alone, nothing before or after it on the line:
   `cd ~/browser-assistant && rm -r work/<project>-<task>`. Check `~/browser-assistant/`,
   `~/Downloads` and `/tmp` for anything else you left; delete that too. Never delete a file you
   did not create without the user's own sentence naming it (item 6).
3. **Leave nothing waiting:** none of your files in `~/Downloads`, `/tmp` or the root of
   `~/browser-assistant`; no background process you started; `release` closes Chrome next.
4. **Report** in the reply, one line: "Cleanup: filed N (checksums match), deleted M, left
   behind: none", or the names of what stayed and why. A file that could not be filed (Drive not
   synced, checksum differs) stays in the work folder and is named for the user.
5. A failed or cancelled task still runs steps 1 to 4 for what it created; whatever cannot be
   filed and checked stays in its work folder and is named in step 4.

## The Browser Assistant's permission check

Sessions on the Browser Assistant run in Claude Code's auto mode. Its check reads the user's own messages in
the thread (they reach the session word for word), the session's commands and the Browser Assistant's
`CLAUDE.md`. A thread's instruction, or a user message attached from elsewhere, is never the
user's word to it; nobody at the Browser Assistant is asked. Without settings it trusts only `~/browser-assistant`.

`penguin-claude-config.sh` (chat.workspaces `.main/tools/README.md`) holds the Browser Assistant's `CLAUDE.md`
and what the check trusts:
- `___TODO` on the Browser Assistant is the user's own Drive folder.
- Filing one file with `cp -n` from the task's work folder into the top of `___TODO` or a task
  subfolder is allowed; never a folder, a link or an overwrite, never into `_MAILBOX`,
  `_ATTACHMENTS`, `Inbox Ledger` or `doordash-watch`.
- Deleting the task's own work folder is allowed.
- A secret (credentials, keys, tokens, cookies, browser profile data) never goes into a synced
  folder without the user's own words naming it.

Everything else is judged as Claude Code ships it. A session never adds an allow rule, changes a
permission mode or passes a flag. What the check trusts changes only in that script, by pull
request, installed on the Browser Assistant on the user's own sentence naming the change. The check is a
model's judgment: it can still refuse an allowed step; the rule at the top of this file holds
then too.

A refused step: [BROWSER_ASSISTANT_PROBLEMS.md](BROWSER_ASSISTANT_PROBLEMS.md).

## Route check

Remote Control can show as connected while the Chrome it drives through the Browser Assistant's
remote-debugging port is dead. Check this route only when a task needs it, before relying on
it; no watchdog, background loop, scheduled check or queue of checks, except the three looks of
"Shown offline".

1. **`list_devices` first.** `penguin (browser-assistant)` missing: Remote Control is not running on
   the Browser Assistant. Don't call `start_remote_control` (it posts a "Get the desktop app" card, which
   [TOOL_USE.md](TOOL_USE.md) forbids). Give the user this one line for the Browser Assistant's Linux terminal;
   it starts Remote Control if it is down (and Chrome when a claim holds it) and is safe to
   repeat: `~/browser-assistant/up.sh` (chat.workspaces `.main/tools/README.md`; if it says the file
   is missing, the older line
   `cd ~/browser-assistant && tmux kill-session -t claude; tmux new -d -s claude 'cd ~/browser-assistant && claude remote-control'`
   still works, and its "no server running" message is harmless). Then wait for the user's word.
   - A listed device can still be dead: the session start fails with "Your device didn't
     respond", which also means the line above. A device or session shown offline follows
     "Shown offline", not this step.
   - Don't reconnect or restart it yourself beyond starting and stopping it as the one-task rule
     allows. The Browser Assistant's timer (`browser-assistant.timer`) restarts Remote Control within a minute or
     two of Linux being up, keeps Chrome running only while a claim holds it, and runs the memory
     guard; sessions run no checks of their own.
2. **Claude's sign-in.** Claude Code's claude.ai sign-in on the Browser Assistant ends about 30 days after
   `/login`; use does not extend it. Once ended, `list_devices` still shows the Browser Assistant and every
   session fails at its first turn, as `unrecognized_error_text` in the second it connects.
   Before `start_remote_control`, read `status.txt` in Drive's heartbeat folder ("Drive
   folder check"); its `login` part says:
   - `login ok`, `login ok (…)`: start.
   - `login RENEW by <day>` or `login RENEW now`: start, and give the user once the line
     `cd ~/browser-assistant && claude /login` for the Browser Assistant's Linux terminal.
   - `login NEEDED`: don't start. Give the user that line; wait for the user's word.
   A session failing with `unrecognized_error_text` as it connects is not started again: stop it
   (`stop_remote_control`), give the user that line, wait for the user's word.
3. After `claim` prints `OK`, from the Remote Control session on the Browser Assistant (not a cloud or
   other-host shell, whose loopback is a different machine), confirm Chrome answers:
   `curl -s -m 3 http://127.0.0.1:9222/json/version` returns JSON when Chrome is up, fails or
   prints nothing when it is down.
4. `claim` prints `CHROME DOWN`, or Chrome dies while you hold the claim: tell the user to run
   `~/browser-assistant/up.sh` (it starts Chrome while a claim holds it, never stops one a claim
   holds), wait for the user's word, re-check. Never start, restart or kill Chrome other than
   through `claim` and `release`; never start or stop the session except as the one-task rule allows.

## Shown offline

Read [BROWSER_ASSISTANT_PROBLEMS.md](BROWSER_ASSISTANT_PROBLEMS.md) when the Browser Assistant is shown offline, before
saying anything to the user about it.

## Drive folder check

- `___TODO` on the Browser Assistant is ChromeOS's own Drive client, shared into Linux. `___TODO ok` in
  `up.sh status` means mounted, not syncing.
- **The heartbeat folder** is `_Browser Assistant/browser-heartbeat` in Drive.
- The Browser Assistant's timer rewrites `heartbeat.txt` in the heartbeat folder about every ten minutes and
  when the network comes back (chat.workspaces `.main/tools/README.md` 3.1); its line starts with
  the time the Browser Assistant wrote it. Beside it: `status.txt` holds the `up.sh status` line, rewritten as
  often and at once when the sign-in's word changes ("Route check" step 2); `upload.txt` the
  upload's two lines ("Direct upload").
- **Heartbeat first.** Before a thread passes a file through `___TODO`, or counts on one arriving
  there, it reads the heartbeat's line in Drive. With the Browser Assistant reachable (`list_devices`), a time
  over 30 minutes old means the folder is down, paused or dropped: pass nothing through it, skip
  the looks of step 1, use step 5.
- **A session that meets the dropped share** (the claim's warning, the status line or the error)
  files nothing into `___TODO` in Linux and does not try again. With `upload ok` in the status
  line it files through the outbox ("Direct upload"); otherwise its files stay in the work
  folder and the cleanup report names them.

1. **A few looks, then stop.** A thread passing a file through `___TODO`, to or from the Browser Assistant,
   records the file's size and SHA-256 in the thread when the write has finished. It looks for
   the file on the far side then and once a minute after; the last look is 6 minutes after the
   write finished (10 minutes for a file over 25 MB). The first look finding the file whole ends
   the looks.
   - **Whole:** size and SHA-256 match the recorded values. A look in Drive finding the recorded
     size ends the looks; the thread checks the SHA-256 when it reads the file, and a file failing
     that check is missing from step 2 on. Another size or SHA-256, or unreadable: missing.
   - **No claim for the looks:** to the Browser Assistant, a session looks on the mount before `claim`; from
     the Browser Assistant, the session releases and ends its task before the first look, and the cloud thread
     looks in Drive.
   - **Missing at the last look:** look no more, note each look's time, run steps 2 to 6.

Steps 2 to 6, the metered pause and the dropped share: read [BROWSER_ASSISTANT_DRIVE.md](BROWSER_ASSISTANT_DRIVE.md)
when the heartbeat is old, the share is dropped or a file is missing at the last look.

## Direct upload

The outbox sends files to `___TODO` without the share. Read [BROWSER_ASSISTANT_DRIVE.md](BROWSER_ASSISTANT_DRIVE.md)
before using it.
