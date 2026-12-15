# Penguin browser

Claude browser on the user's Penguin, reached by Remote Control, for every project. Penguin's
scripts and their notes are in the chat.workspaces repository (`.main/tools/`); its `git` threads
change them.

## One task, one site, one tab

The user's Penguin (Remote Control device `penguin (claude-browser)`, folder
`/home/akyachtsman/claude-browser`) is low on memory. It is the default Remote Control device for
every project: start sessions on it by that folder. Read its environment ID from `list_devices`,
not from a copy in project files or memory. Several tabs or threads at once freeze Chrome and drop
the session. Penguin stays in service; never propose retiring it.

Penguin's Claude browser is deliberately not signed in to Google: an Apps Script paste or approval
is the user's own, never done in Penguin's browser.

The Claude in Chrome extension in the user's everyday Chrome stays off until a thread needs the user's own
Chrome: never assume it is connected; ask the user to switch it on, and remind the user to switch it off
afterward. Never ask the user to switch it on for a Google account step: offer Penguin or steps the
user follows.

A Remote Control session acts on the device's files only on the user's own sentence naming the
change (what, from where, to where), typed in the thread that holds the session ("The user's
okay"). Never ask the user for a bare "yes" for a step on Penguin. A session that changes files
starts only once that message exists, and on that message (`start_remote_control`, `message_id`);
a session that only reads needs no sentence. When Penguin's own permission check refuses a step,
do not retry it and do not reach it another way: run the "End-of-task cleanup", release a claim if
held, stop the session and report the check's words; another try needs a new message from the user
("Penguin's permission check"). The one exception to the sentence: creating, filing and deleting
what the session created (work folder, screenshots, downloads, scripts, temp files) under "Penguin
folder layout" and its "End-of-task cleanup".

1. Only one thread or task, across all projects, may use that browser at a time, and a thread
   never takes it from another thread. Every thread brief from a coordinator says what Penguin is
   and that one thread holds it. Ask your project
   coordinator before starting a Remote Control session there (`start_remote_control`); the
   coordinator grants the browser to one thread and queues the rest. The first command of the
   session, before touching Chrome, is `~/claude-browser/up.sh claim "PROJECT: thread title" 15`.
   Always pass 15 minutes; never claim longer. Run the same command again to extend by 15 minutes,
   and only while work is running. Go on only when it prints `OK`.
   - `BUSY`: another thread holds the browser. Do not touch Chrome. Tell the user in your own thread
     which thread holds it and until when (`claim` also puts a "Claude browser busy" notice on the user's
     Penguin screen), tell your coordinator, and wait. Claim again only after the user or the
     coordinator says the browser is free, never in a loop (a scheduled job keeps its own few
     retries). A scheduled job turned away as `BUSY` writes the holder's name from the `BUSY` line
     in its result.
   - `LOW MEMORY` or `SECOND BROWSER`: Penguin cannot take more work. Stop and tell the user
     what it printed; never close the user's ChromeOS tabs or stop processes to make room.
     Only a claim that would start Chrome gets these.
   - `OK` with `MEMORY IS LOW` or `MEMORY IS CRITICAL`: your pages stay and the claim is
     extended. Open no new tab, finish the step in hand, get what is on screen saved, release.
   - `OK` with `DRIVE FOLDER DISCONNECTED`: the browser is yours; file nothing into `___TODO`
     ("Drive folder check", the dropped share).
   - `RESTARTING`: Chrome is still starting. Claim again in a minute.
   - `CHROME DOWN`: Chrome did not start. Tell the user (route check below).

   **No claim at a job's hour.** A job Penguin runs by timer claims the browser at its own time
   ([PENGUIN_REBUILD.md](setup/PENGUIN_REBUILD.md)). From 15
   minutes before that time until it, start no claim and extend none. Work that cannot be released
   5 minutes before the job's time starts after the job has released.

   Chrome is off between threads, and `claim` starts it.
2. While you hold the claim, every tab in the Claude Chrome is yours and the user opens none there.
   Work one site at a time: open a tab, finish and close that site before opening the next. Never
   start, restart or stop Chrome yourself; `claim` and `release` do that.
3. Never start a second browser on Penguin: no Playwright, Puppeteer or Selenium launch, no
   headless Chrome or Chromium, no new Chrome window on another profile. Drive only the Claude
   Chrome on port 9222. Headless work such as PDF rendering and screenshots runs in the cloud
   environment; a job that must run on Penguin holds the claim and uses the Claude Chrome's
   own debugging port (`Page.printToPDF`). Working files follow "Penguin folder
   layout" below, never `/tmp` (it is memory there).
4. Use this browser only when no connector and no cloud route covers the need
   ([TOOL_USE.md](TOOL_USE.md)).
5. **Release is the last step of every browser task.** At the task's final release, run the "End-of-task cleanup" below first, then run
   `~/claude-browser/up.sh release "PROJECT: thread title"`. It closes every tab and shuts Chrome down so its memory returns to Penguin. Then stop the
   Remote Control session (`stop_remote_control`) and say in your reply that the browser is free.
   - **Release before waiting on the user for anything** (a sign-in, a code, a click, an answer, the user's
     word that the user is finished). Claim again after the user's word; the work folder stays until
     the final release. A sign-in outlasts a release only as "Sign-ins" below says; finish
     signed-in work first.
   - **Unsaved edits on screen are the one exception.** A release, a claim that runs out and any
     Chrome shutdown lose them. While edits wait for the user's click (a Save or Post the
     session may not press): do not release, extend the claim before 10 minutes are left, and
     tell the user in the ask that the edits are lost if Chrome closes. Stage one screen, check
     it after the user's click, then stage the next.
   - **Never end, resolve or go idle while holding a claim.** Release first, in the same turn.
   - **A task that fails, is refused or never claims still stops its session**
     (`stop_remote_control`), in the same turn. A session left attached starts a Claude process
     on Penguin (about 0.6 GB) at every message in its thread.
   - A claim that runs out without a release has 5 minutes to be renewed (claim again under the
     same name keeps your tabs); after that Penguin's timer closes the tabs and shuts Chrome down.
     With a page open, Penguin's screen shows one notice first. While Penguin's own network is
     down the claim does not run out: the timer keeps it 10 minutes ahead.
   - A claim never shortens the one you hold.

**Memory guard.** Penguin's own timer runs `up.sh` every minute and watches free memory.
Under 10% free it shows the user one ChromeOS notification per drop (no second one until free memory
is back above 20%). Under 8% it warns that a restart is coming and, if memory is still that low 5
minutes after the warning reached the user's screen, closes browsers a Claude task started (Playwright,
headless), then shuts the Claude Chrome down and tells the user so on screen. It never restarts while a thread holds the browser with `claim` (claim
before signing in anywhere), never without a warning
the user could see, never stops a browser the user started personally, restarts Chrome at most once every 15
minutes, and not again while memory stays full (it tells the user something else is using it
instead). If Chrome disappears in the middle of a task, run
`claim` again once, report what it printed, and do not retry in a loop. `~/claude-browser/up.sh
mem` shows memory, the browsers running and their size, and the last alerts. How it works:
chat.workspaces `.main/tools/README.md`.

## The user's okay

This covers every okay a Penguin step waits on. Penguin's check counts only what the user types in
the thread that holds the Remote Control session. A user message attached or forwarded from
another thread or the coordinator does not count there ("Penguin's permission check").

1. **Ask there, only there.** The Penguin thread asks in its own thread, giving the exact sentence
   to type (the step: what, from where, to where). No other thread and not the coordinator asks
   for it, collects it or relays it. The coordinator's project-chat post of the ask links the
   Penguin thread and says to answer there.
2. **Okay before sign-in.** When the work needs an okay, get it before asking the user to sign
   in, so the signed-in work runs at once and the sign-in does not time out ("Sign-ins").
3. **Ask once.** The Penguin thread never repeats the ask, except after Penguin's check refuses a
   step (top of this file). Any other thread, or the coordinator, that gets the okay replies with
   one line linking the Penguin thread and acts on nothing.

## Sign-ins

`up.sh` keeps a site's sign-in from one claim to the next: `release` asks Chrome to close itself,
which writes every cookie to disk, and `claim` starts it so that cookies without an expiry date
stay (chat.workspaces `.main/tools/README.md` 3.1). It cannot keep:

- **A sign-in the site ends.** Banks, utilities and loan portals sign out by themselves after a
  spell without use, often 10 to 30 minutes, whatever the browser does.
- **A sign-in a page keeps only in its tab.** `release` closes every tab.

1. Never tell the user, a thread or the coordinator that Penguin "is signed in" to a site. Open
   the site under a claim and look.
2. A site that asks for a sign-in: stop, release, ask the user once in the thread, and claim
   again on the user's word typed there. The okay for the work comes first ("The user's okay"),
   so the sign-in is used at once. The user types the password and any code; a thread never does, and
   no password is saved in that Chrome.
3. Do the signed-in work of one site in one claim, right after the user signs in.
4. A sign-in lost between two claims minutes apart, on a site that did not ask before: run
   `grep -h "stop:" ~/claude-browser/logs/up.log | tail -5` in a session that only reads. A
   `stop:` line means Chrome was ended by a signal and lost its last cookie changes. This is
   the first check only; report the loss to a chat.EA `git` thread either way.

## Penguin folder layout

`~/claude-browser/` holds only: `up.sh`, `up.env`, `upload.env`, `CLAUDE.md`,
`logs/`, `outbox/`, every dot file and `work/`. No other file goes in it. Never edit `up.sh`, `up.env`
or `upload.env`, and never read, print or copy `upload.env` (it holds the upload key). Never
save a file in `~/Downloads` or `/tmp`. Outside the root, only the synced `___TODO` copy (item 4),
the user's `~/delete/` (item 7) and a file the user put on **Linux files** for a session ("Drive
folder check") are allowed. Any other file or folder still in the root is a
"loose" file; item 7 clears it. Drive is the one central location: a task's work folder holds files
only while the task runs, and nothing is stored on Penguin.

1. **`work/<project>-<task>/`:** everything a session creates. The name starts with the project
   label from the project's entry file. Subfolders: `shots/` (screenshots),
   `files/` (downloads and exports), `scripts/`. Move every download into `files/`. Name each screenshot
   `<site>-<what>-<YYYY-MM-DD>.png`.
2. **Nothing is kept on Penguin.** Raw mail exports, locked originals and anything else that must
   last are filed to `___TODO` (item 4); the user names the final Drive folder, and the Penguin copy
   is deleted after the checksum matches.
3. **Scripts:** a one-off script stays in `scripts/` and goes with its work folder. A reusable
   script is handed to a chat.EA `git` thread, which adds it to chat.workspaces `.main/tools/` by pull request.
4. **Filing to Drive:** before release, copy every PDF, statement, estimate, agreement and export
   the project needs later to `___TODO` as [DRIVE_RULES.md](DRIVE_RULES.md) says. A screenshot that is the only record of a submitted form, confirmation, payment or
   changed setting is filed the same way. Every other screenshot is not filed. File each one
   under its final name with one command,
   `cp -n <file> /mnt/chromeos/shared/GoogleDrive/MyDrive/___TODO/`, into the subfolder of
   `___TODO` the thread names when Penguin shows that subfolder, otherwise at the top.
5. **Personal data:** a download or screenshot with an SSN, credit authorization, application or
   account number is filed (item 4) and goes at release with the rest of the work folder
   (item 6).
6. **Retention:** the "End-of-task cleanup" below deletes every screenshot you took, then your work
   folder, once item 4 is done and each filed file's SHA-256 matches its copy in `___TODO`. A work
   folder left behind is named in the next session's first reply, with its age; at 7 days or more,
   ask the user to say to delete it. Never delete a file you did not create without the user's own
   sentence naming that file or folder.
7. **Cleanup of older files:** a chat.EA `git` thread lists each loose file against Drive (same name and
   checksum) and proposes delete or file-then-delete. Nothing moves or goes until the user names
   each file or folder in a sentence of the user's own. To make review easy, the user may ask for
   the candidates to be moved into `~/delete/` first; that folder holds only files waiting for the
   user's own deletion and is emptied by the user or on the user's sentence.

## End-of-task cleanup

Every Penguin task ends with this routine, browser or not, as its last step before `release` (or,
for file work, before `stop_remote_control`). It is part of the task, not an extra:
1. **File** what is needed later to `___TODO` (item 4) and check each file's SHA-256 against its copy.
2. **Delete what you created:** the local copy of every screenshot, download, export, script and
   temporary file. Delete your work folder
   `work/<project>-<task>/` only when every file the task needs later is filed and its checksum
   matches (step 1); otherwise leave the folder and name it in step 4. The delete is this
   command alone, with nothing before or after it on the line:
   `cd ~/claude-browser && rm -r work/<project>-<task>`. Check `~/claude-browser/`,
   `~/Downloads` and `/tmp` for anything else you left, and delete that too. Never delete a file
   you did not create without the user's own sentence naming it (item 6).
3. **Leave nothing waiting:** none of the files you created left in `~/Downloads`, `/tmp` or the
   root of `~/claude-browser`; no background process you started; Chrome is closed next by
   `release`.
4. **Report** in the reply, in one line: "Cleanup: filed N (checksums match), deleted M, left
   behind: none" or the names of what stayed and why. A file that could not be filed (Drive not
   synced, checksum differs) stays in the work folder and is named for the user.
5. A task that fails or is cancelled still runs steps 1 to 4 for what it created; whatever cannot
   be filed and checked stays in its work folder and is named in step 4.

## Penguin's permission check

Sessions on Penguin run in Claude Code's auto mode. Its check reads the user's own messages in
the thread, which reach the session word for word, the session's commands and Penguin's
`CLAUDE.md`. A thread's instruction, or a user message attached from elsewhere, is never the
user's word to it, and nobody at Penguin is asked.
Without settings it trusts only `~/claude-browser`.

`penguin-claude-config.sh` (chat.workspaces `.main/tools/README.md`) holds Penguin's `CLAUDE.md` and
what the check trusts:

- `___TODO` on Penguin is the user's own Drive folder.
- Filing one file with `cp -n` from the task's work folder into the top of `___TODO` or a task
  subfolder is allowed; never a folder, a link or an overwrite, and never into `_MAILBOX`,
  `_ATTACHMENTS`, `Inbox Ledger` or `doordash-watch`.
- Deleting the task's own work folder is allowed.
- A secret (credentials, keys, tokens, cookies, browser profile data) never goes into a synced
  folder without the user's own words naming it.

Everything else is judged as Claude Code ships it. A session never adds an allow rule, changes a
permission mode or passes a flag. What the check trusts changes only in that script, by pull
request, and is installed on Penguin on the user's own sentence naming the change. The check is
a model's judgment: it can still refuse an allowed step, and the rule at the top of this file
holds then too.

The two refusals, by their words:

1. **"denied by the Claude Code auto mode classifier":** the step is covered neither by the user's
   words nor by what the check trusts. Follow the rule at the top of this file. When the step was
   a filing or a work-folder delete, a session that only reads runs
   `claude auto-mode config | grep -c -e "Trusted storage" -e "Filing to the user's Drive" -e "Own work folder cleanup"`:
   under 3, the settings are missing and the script is installed again; 3 and a second refusal
   of such a step, the check itself changed ([TOOL_USE.md](TOOL_USE.md)).
2. **"denied by a built-in Claude Code safety check"** ("Dangerous rm"): the delete named the
   folder the shell stood in, a folder above it, or a shell variable. Only the command in
   "End-of-task cleanup" step 2 deletes a work folder.

## Route check

Remote Control can show as connected while the Chrome it drives through the remote-debugging port
on Penguin is dead. Check this route only when a task needs it and before relying on it;
run no watchdog, background loop, scheduled check or queue of checks, except the three looks of
"Shown offline".

1. Call `list_devices` first. If `penguin (claude-browser)` is missing, Remote Control is not
   running on Penguin: do not call `start_remote_control` (it would post a "Get the desktop
   app" card, which [TOOL_USE.md](TOOL_USE.md) forbids). Give the user this one line for
   Penguin's Linux terminal; it starts Remote Control if it is down (and Chrome when a claim
   holds it) and is safe to repeat: `~/claude-browser/up.sh`
   (chat.workspaces `.main/tools/README.md`;
   if it says the file is missing, the older line
   `cd ~/claude-browser && tmux kill-session -t claude; tmux new -d -s claude 'cd ~/claude-browser && claude remote-control'`
   still works, and its "no server running" message is harmless).
   Then wait for the user's word. A listed device can still be dead: the session start then fails with
   "Your device didn't respond", which also means the line above. A device or session shown
   offline follows "Shown offline" below, not this step. Do
   not reconnect or restart it yourself beyond starting and stopping it as the one-task rule
   allows. Penguin's own timer (`claude-browser.timer`) restarts Remote Control within a
   minute or two of Linux being up, keeps Chrome running only while a claim holds it and runs the
   memory guard; sessions run no checks of their own.
2. **Claude's sign-in.** Claude Code's claude.ai sign-in on Penguin ends about 30 days after
   `/login`; use does not extend it. Once it has ended, `list_devices` still shows Penguin and
   every session fails at its first turn, as `unrecognized_error_text` in the second it connects.
   Before `start_remote_control`, read `___TODO/penguin-heartbeat/status.txt` in Drive
   ("Drive folder check"); its `login` part says:
   - `login ok`, `login ok (…)`: start.
   - `login RENEW by <day>` or `login RENEW now`: start, and give the user once the line
     `cd ~/claude-browser && claude /login` for Penguin's Linux terminal.
   - `login NEEDED`: do not start. Give the user that line and wait for the user's word.
   A session that fails with `unrecognized_error_text` as it connects is not started again: stop
   it (`stop_remote_control`), give the user that line and wait for the user's word.
3. After `claim` prints `OK`, from the Remote Control session on Penguin (not a cloud or
   other-host shell, whose loopback is a different machine), confirm Chrome answers:
   `curl -s -m 3 http://127.0.0.1:9222/json/version` returns JSON when Chrome is up and fails or
   prints nothing when it is down.
4. If `claim` prints `CHROME DOWN`, or Chrome dies while you hold the claim, tell the user to run
   `~/claude-browser/up.sh` (it starts Chrome while a claim holds it and never stops one a claim
   holds), then wait for the user's word and
   re-check. Never start, restart or kill Chrome yourself other
   than through `claim` and `release`, and never start or stop the session except as the one-task
   rule allows.

## Shown offline

Penguin is shown offline when the cloud cannot reach its Remote Control: `list_devices` gives
`offline: true` or a `remote_control` state of `offline`, `remote_control_status` gives
`connected: false` and `served: false`, or the thread shows "went offline". Penguin can be on and
awake while shown offline. `last_activity_at` is the time of the last message sent to the session.
A missing device and "Your device didn't respond" follow "Route check".

1. **Never say Penguin is off, closed or asleep,** and never ask the user to open it, wake it or
   restart anything. Say that Penguin cannot be reached right now and that the work runs by
   itself when it is back.
2. **A brief sent to a running session while Penguin is offline is held** and starts within
   seconds of its return, with nobody watching. Send one only if it may run at any hour: it says
   when it was written, has the session read the clock first, and carries "No claim at a job's
   hour". Work that must not run late waits for the link. A start that fails is not retried
   before the next look.
3. **Look again three times:** `list_devices` 15 minutes, 1 hour and 3 hours after the flag
   (`send_later`), then no more.
4. **Still offline at the 3-hour look:** tell the user and the coordinator once, in one line:
   since when Penguin cannot be reached, what waits for it, and that it comes back when Penguin
   is on with its Wi-Fi connected.
5. **A claim held when the flag appears:** tell the coordinator. While Penguin's own network is
   down `up.sh` keeps the claim; extend it at once on the return. With Penguin's network up it
   runs out by itself; claim again only after the return.
6. **Read the cause 2 minutes after the return.** The session the held brief started, or else a
   session that only reads (the coordinator's go, no `claim`), runs
   `~/claude-browser/up.sh status` and `grep -h "network:" ~/claude-browser/logs/up.log.1 ~/claude-browser/logs/up.log 2>/dev/null | tail -20`
   and reports each outage's start and end and every kind its lines name:
   - `no internet`: the Wi-Fi or the internet provider.
   - `no DNS, …`: ChromeOS's name lookup for Linux has stopped.
   - `the Claude API does not answer, …`: Claude's side.

   Where `status` has no `net` part, Penguin runs an older `up.sh`: read Remote Control's own
   timed lines instead, with
   `cat ~/claude-browser/logs/remote-control.log.1 ~/claude-browser/logs/remote-control.log 2>/dev/null | sed 's/\x1b\[[0-9;?]*[ -/]*[@-~]//g; s/\r/\n/g' | grep -a -E "^ *\[[0-9:]+\] (Reconnected|Error)" | tail -8`.
   They give times on Penguin's clock and no kind: report them with each log file's date. An
   `Error` line followed by `Reconnected` explains the spell. Tell the coordinator, who gives the
   user the install line (chat.workspaces `.main/tools/README.md`).
7. **A deep thread** ([TOOL_USE.md](TOOL_USE.md)) for: an offline spell that neither `up.log`
   nor Remote Control's lines explain, every `no DNS` outage, and outages on three days of one
   week.

## Drive folder check

`___TODO` on Penguin is ChromeOS's own Drive client, shared into Linux. `___TODO ok` in
`up.sh status` means mounted, not syncing. Penguin's timer rewrites
`penguin-heartbeat/heartbeat.txt` in it about every ten minutes and when the network comes back
(chat.workspaces `.main/tools/README.md` 3.1); its line starts with the time Penguin wrote it.
Beside it, `status.txt` holds the `up.sh status` line, rewritten as often and at once when the
sign-in's word changes ("Route check" step 2), and `upload.txt` the upload's two lines
("Direct upload").

**The metered pause.** ChromeOS pauses Drive sync, in both directions, on a connection it rates
as metered (a phone hotspot), unless **Allow sync on metered networks** is ticked: Files app,
**Google Drive** selected, the three-dot menu at the top right
([PENGUIN_REBUILD.md](setup/PENGUIN_REBUILD.md) step 1). Without the tick a pause starts when
the internet comes back after a dropout and lasts, for hours, until the Chromebook's network
state next changes. A paused client still opens a file on request, and `up.sh status` shows
nothing.

**The dropped share.** ChromeOS can drop the share of `___TODO` into Linux. The folder's name
stays and every use of it fails with "Transport endpoint is not connected". Nothing in Linux
puts the share back, and the Files app still shows the folder as shared with Linux. It returns
with a restart of the Chromebook; try a restart of Linux first (right-click the Terminal icon >
**Shut down Linux**, then open Terminal). `up.sh` sees it within about a minute
(chat.workspaces `.main/tools/README.md` 3.1): `___TODO DISCONNECTED since …` in `up.sh status`, one
`drive:` line in `logs/up.log`, one notice on Penguin's screen, and `DRIVE FOLDER DISCONNECTED`
on a claim's `OK`. In Drive the heartbeat stops.

- **Heartbeat first.** Before a thread passes a file through `___TODO`, or counts on one
  arriving there, it reads the heartbeat's line in Drive. With Penguin reachable
  (`list_devices`), a time more than 30 minutes old means the folder is down, paused or dropped:
  pass nothing through it, skip the looks of step 1 and use step 5.
- **A session that meets the dropped share** (the claim's warning, the status line or the error)
  files nothing into `___TODO` in Linux and does not try again. With `upload ok` in the status
  line it files through the outbox ("Direct upload"). Otherwise its files stay in the
  work folder, and the cleanup report names them.
- **Its thread** tells a chat.EA `git` thread and sends the coordinator the hold: what waits, since when
  (`grep -h "drive:" ~/claude-browser/logs/up.log | tail -3`), and that a restart of Linux or
  of the Chromebook frees it. Steps 2 to 4 do not apply; steps 5 and 6 do.
- **A chat.EA `git` thread** opens the analysis of [TOOL_USE.md](TOOL_USE.md) for every dropped share.

1. **A few looks, then stop.** A thread that passes a file through `___TODO`, to Penguin or from
   it, records the file's size and SHA-256 in the thread when the write has finished. It looks
   for the file on the far side then and once a minute after that; the last look is 6 minutes
   after the write finished (10 minutes for a file over 25 MB). The first look that finds the
   file whole ends the looks.
   - **Whole:** the size and SHA-256 match the recorded values. A look in Drive that finds the
     recorded size ends the looks; the thread checks the SHA-256 when it reads the file, and a
     file that fails that check is missing from step 2 on. A file with another size or SHA-256,
     or one that cannot be read, counts as missing.
   - **No claim for the looks:** to Penguin, a session looks on the mount before `claim`; from
     Penguin, the session releases and ends its task before the first look, and the cloud thread
     looks in Drive.
   - **Missing at the last look:** look no more, note the time of each look and run steps 2 to 6.
2. **The tick first, then no fix before the cause.** Ask the user whether **Allow sync on
   metered networks** is ticked ("The metered pause" above). An unticked box is the cause:
   the user ticks it, the thread looks for the file once more, steps 3 to 5 fall away and
   step 6 reports the tick and the looks. With
   the box ticked, until the log (step 4) shows the cause, suggest no restart, no sign-out and
   no second share of a folder whose path exists. Never suggest "Clear local data" on
   `chrome://drive-internals`.
3. **Read three views, changing nothing.** On Penguin this is a Remote Control session that does
   not touch Chrome: the coordinator's go, no `claim`.
   - **Drive:** `get_file_metadata` on the file's id: present, in `___TODO`, not trashed.
   - **The mount:**
     `find /mnt/chromeos/shared/GoogleDrive/MyDrive/___TODO -type f -newermt '<DATE TIME>' -printf '%TY-%Tm-%Td %TT %s %p\n' | sort`,
     with a date and time on Penguin's clock an hour before the write. The last line is the newest
     file; a file's time is its Drive modified time, not its arrival. No line, or a last line
     older than a file Drive holds, means incoming has stopped.
   - **Outgoing:** `penguin-heartbeat/heartbeat.txt`, read in Drive. A line whose time is more
     than 30 minutes old while Penguin's network is up means outgoing has stopped. For a file a
     task wrote on Penguin, look it up in Drive by name: missing, or there with another size
     than the mount's copy, means the same. Judge arrival by a look in Drive, never by the
     file's Drive times: a file made on Penguin carries Penguin's own file times there. Write no
     test file into the mount.
4. **Name what stopped and ask the user in one message,** which says what step 3 found and also
   carries step 5. Name the direction that stopped; name no cause that the three views and the
   log do not show. A second ask follows only under "One more ask" below.
   - **The log, in every case:** in Penguin's own ChromeOS Chrome (not the Claude Chrome) the
     user opens `chrome://drive-internals`, presses **Export logs** under the heading "Service
     Log", then drags `drivefs_logs.zip` from Downloads onto **Linux files** or attaches it in the
     thread. A session reads a zip on Linux files: it unpacks a copy into its work folder, leaves
     the user's zip where it is and names it in the cleanup report. The cloud thread reads an
     attached zip in its own scratch folder. The log never goes into the repository, Drive or
     the project files.
   - **Reading the log:** `drivefs.txt` in the zip is the current log, the highest-numbered
     `drivefs_N.txt` the one before; times are UTC. `Background syncing has been disabled`
     beside `got notified of network change to online` is the metered pause, and
     `Background syncing has been enabled` ends it.
   - **Both directions:** also ask what Penguin is connected to (home Wi-Fi, another Wi-Fi, a
     phone hotspot).
   - **One more ask, only when the log shows the file received:** a picture of `___TODO` in the
     ChromeOS Files app, sorted by date. Files there that the mount lacks mean the Linux share is
     stale, and the user shares the folder with Linux again ([DRIVE_RULES.md](DRIVE_RULES.md)).
5. **Meanwhile,** without waiting for the folder:
   - **A new version of a text file the mount holds:** the cloud thread sends the difference
     (`diff -u`) in its brief, in parts, each with its size and SHA-256, and with them the size
     and SHA-256 of the old file and of the file it uploaded. A difference that needs a
     backslash-u escape does not go this way. The session copies the old file from the mount into
     its work folder, checks the copy's SHA-256 against the brief's, applies the parts to the
     copy with `patch`, and checks the result's size and SHA-256 against the brief's values for
     the uploaded file.
   - **Any other file for Penguin:** the user downloads it from drive.google.com in Penguin's own
     ChromeOS Chrome and drags it from Downloads onto **Linux files**. The session copies it from
     there into its work folder, checks its size and SHA-256 the same way, leaves the user's copy
     where it is and names it in the cleanup report.
   - **A file from Penguin:** it stays in the task's work folder; the cleanup keeps that folder and
     the report names it.
   - **Two files of one name in `___TODO` afterwards:** leave both and tell the user.
6. **Report** in the thread and to the coordinator: which direction stopped, the newest file time
   the mount showed, what the log showed, what the user said about the connection when asked,
   the time of each look, and the look at which the file was first seen whole, if it was.

## Direct upload

Penguin also sends files to `___TODO` straight
over the internet, through a web app in the user's Google account
(chat.workspaces `.main/tools/README.md` 3.1). It does not need the share.

- **Status:** `upload ok` in `up.sh status` means set up and working; `upload off` not set up;
  `upload FAILING since …` names the error, and the timer tries again every minute.
- **From the cloud:** the first line of `penguin-heartbeat/upload.txt` in Drive starts with the
  time of the last send, about every 30 minutes; the second, `status: …`, is the `up.sh status`
  line. With Penguin reachable, a time more than 75
  minutes old means the upload is down: tell a chat.EA `git` thread.
- **Jobs:** the DoorDash job's results in `~/claude-jobs/out/` go to `___TODO/doordash-watch` by
  themselves.
- **A session files** by moving the file, under its final name, into
  `~/claude-browser/outbox/`, in the subfolder path it should have under `___TODO`:
  `mkdir -p ~/claude-browser/outbox/<subfolder> && mv <file> ~/claude-browser/outbox/<subfolder>/`.
  The timer sends it within about two minutes and removes it from the outbox; a file that has
  left the outbox is in Drive with matching content. The session records size and SHA-256
  before the move, and its thread checks the Drive copy against them. Use it whenever the
  share is down; with the share up either route serves.
- **What it takes:** `json txt csv log md png jpg jpeg webp gif pdf xlsx docx`, 10 MB at
  most, plain names (letters, digits, space, `. _ ( ) + -`). A text file replaces one of the
  same name in Drive; any other file never replaces one. A file it will not take stays in the
  outbox and is named by an `upload:` line in `logs/up.log`: move it back to the work folder
  and name it in the cleanup report. A file that keeps failing is named in the status line.
- **Never** put a file in the outbox that is not meant for `___TODO`, and never touch
  `upload.env`.
