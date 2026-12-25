# Browser Assistant: when the Drive folder fails, and direct upload

Read this when the heartbeat is old, the share is dropped, a file is missing at the last look, or
before using the outbox. The heartbeat rule and step 1 (the looks) are in
[BROWSER_ASSISTANT.md](BROWSER_ASSISTANT.md), "Drive folder check"; section names in quotes are in
that file unless this file holds them.

## Why it stops

**The metered pause.** ChromeOS pauses Drive sync, both directions, on a connection it rates as
metered (a phone hotspot), unless **Allow sync on metered networks** is ticked: Files app,
**Google Drive** selected, the three-dot menu at the top right
([BROWSER_ASSISTANT_REBUILD.md](setup/BROWSER_ASSISTANT_REBUILD.md) step 1). Unticked, a pause starts when the
internet comes back after a dropout and lasts, for hours, until the Browser Assistant's network state
next changes. A paused client still opens a file on request; `up.sh status` shows nothing.

**The dropped share.** ChromeOS can drop the share of `___TODO` into Linux, and
`_Browser Assistant` with it: the folder's name stays and every use fails with "Transport endpoint is not connected". Nothing in Linux puts it
back, and the Files app still shows the folder as shared with Linux. A restart of the Browser Assistant's Chromebook
returns it; try a Linux restart first (right-click the Terminal icon > **Shut down Linux**, then
open Terminal). `up.sh` sees it within about a minute (chat.workspaces `.main/tools/README.md`
3.1): `___TODO DISCONNECTED since …` in `up.sh status`, one `drive:` line in `logs/up.log`, one
notice on the Browser Assistant's screen, `DRIVE FOLDER DISCONNECTED` on a claim's `OK`. In Drive the heartbeat stops.

- **Its thread** tells a chat.EA `git` thread and sends the coordinator the hold: what waits,
  since when (`grep -h "drive:" ~/browser-assistant/logs/up.log | tail -3`), and that a restart of
  Linux or of the Browser Assistant's Chromebook frees it. Steps 2 to 4 do not apply; steps 5 and 6 do.
- **A chat.EA `git` thread** opens the analysis of [TOOL_USE.md](TOOL_USE.md) for every dropped share.

## Steps after the last look

2. **The tick first, then no fix before the cause.** Ask the user whether **Allow sync on
   metered networks** is ticked ("The metered pause"). Unticked is the cause: the user ticks it,
   the thread looks for the file once more, steps 3 to 5 fall away, step 6 reports the tick and
   the looks. Ticked: until the log (step 4) shows the cause, suggest no restart, no sign-out and
   no second share of a folder whose path exists. Never suggest "Clear local data" on
   `chrome://drive-internals`.
3. **Read three views, changing nothing.** On the Browser Assistant: a Remote Control session that does not
   touch Chrome (the coordinator's go, no `claim`).
   - **Drive:** `get_file_metadata` on the file's id: present, in `___TODO`, not trashed.
   - **The mount:**
     `find /mnt/chromeos/shared/GoogleDrive/MyDrive/___TODO -type f -newermt '<DATE TIME>' -printf '%TY-%Tm-%Td %TT %s %p\n' | sort`,
     with a date and time on the Browser Assistant's clock an hour before the write. The last line is the
     newest file; a file's time is its Drive modified time, not its arrival. No line, or a last
     line older than a file Drive holds: incoming has stopped.
   - **Outgoing:** `heartbeat.txt` in the heartbeat folder, read in Drive. A line over 30 minutes old
     while the Browser Assistant's network is up: outgoing has stopped. A file a task wrote on the Browser Assistant: look it
     up in Drive by name; missing, or with another size than the mount's copy, means the same.
     Judge arrival by a look in Drive, never by the file's Drive times (a file made on the Browser Assistant
     carries the Browser Assistant's own file times there). Write no test file into the mount.
4. **Name what stopped and ask the user in one message,** saying what step 3 found and carrying
   step 5. Name the direction that stopped; name no cause the three views and the log do not
   show. A second ask only under "One more ask" below.
   - **The log, in every case:** in the Browser Assistant's own ChromeOS Chrome (not the Claude Chrome) the
     user opens `chrome://drive-internals`, presses **Export logs** under "Service Log", then
     drags `drivefs_logs.zip` from Downloads onto **Linux files** or attaches it in the thread.
     A session reading a zip on Linux files unpacks a copy into its work folder, leaves the
     user's zip where it is and names it in the cleanup report. The cloud thread reads an
     attached zip in its own scratch folder. The log never goes into the repository, Drive or
     the project files.
   - **Reading the log:** `drivefs.txt` in the zip is the current log, the highest-numbered
     `drivefs_N.txt` the one before; times are UTC. `Background syncing has been disabled`
     beside `got notified of network change to online` is the metered pause;
     `Background syncing has been enabled` ends it.
   - **Both directions:** also ask what the Browser Assistant is connected to (home Wi-Fi, another Wi-Fi, a
     phone hotspot).
   - **One more ask, only when the log shows the file received:** a picture of `___TODO` in the
     ChromeOS Files app, sorted by date. Files there the mount lacks: the Linux share is stale;
     the user shares the folder with Linux again ([DRIVE_RULES.md](DRIVE_RULES.md)).
5. **Meanwhile,** without waiting for the folder:
   - **A new version of a text file the mount holds:** the cloud thread sends the difference
     (`diff -u`) in its brief, in parts, each with its size and SHA-256, plus the size and
     SHA-256 of the old file and of the uploaded file. A difference needing a backslash-u escape
     does not go this way. The session copies the old file from the mount into its work folder,
     checks the copy's SHA-256 against the brief's, applies the parts with `patch`, and checks
     the result's size and SHA-256 against the brief's values for the uploaded file.
   - **Any other file for the Browser Assistant:** the user downloads it from drive.google.com in the Browser Assistant's own
     ChromeOS Chrome and drags it from Downloads onto **Linux files**. The session copies it into
     its work folder, checks its size and SHA-256 the same way, leaves the user's copy where it
     is and names it in the cleanup report.
   - **A file from the Browser Assistant:** stays in the task's work folder; the cleanup keeps that folder and
     the report names it.
   - **Two files of one name in `___TODO` afterwards:** leave both; tell the user.
6. **Report** in the thread and to the coordinator: which direction stopped, the newest file time
   the mount showed, what the log showed, what the user said about the connection, each look's
   time, and the look at which the file was first seen whole, if it was.

## Direct upload

The Browser Assistant also sends files to `___TODO` straight over the internet, through a web app in the
user's Google account (chat.workspaces `.main/tools/README.md` 3.1); it does not need the share.
- **Status:** `upload ok` in `up.sh status` = set up and working; `upload off` = not set up;
  `upload FAILING since …` names the error, and the timer retries every minute.
- **From the cloud:** the first line of `upload.txt` in Drive's heartbeat folder starts with the
  time of the last send, about every 30 minutes; the second, `status: …`, is the `up.sh status`
  line. With the Browser Assistant reachable, a time over 75 minutes old means the upload is down: tell a
  chat.EA `git` thread.
- **Jobs:** the DoorDash job's results in `~/browser-assistant/jobs/out/` go to
  `_Browser Assistant/doordash-watch` by themselves (an older `up.sh`: `___TODO/doordash-watch`).
- **A session files** by moving the file, under its final name, into `~/browser-assistant/outbox/`,
  in the subfolder path it should have under `___TODO`:
  `mkdir -p ~/browser-assistant/outbox/<subfolder> && mv <file> ~/browser-assistant/outbox/<subfolder>/`.
  The timer sends it within about two minutes and removes it from the outbox; a file gone from
  the outbox is in Drive with matching content. The session records size and SHA-256 before the
  move; its thread checks the Drive copy against them. Use it whenever the share is down; with
  the share up either route serves.
- **What it takes:** `json txt csv log md png jpg jpeg webp gif pdf xlsx docx`, 10 MB at most,
  plain names (letters, digits, space, `. _ ( ) + -`). A text file replaces one of the same name
  in Drive; any other file never replaces one. A refused file stays in the outbox, named by an
  `upload:` line in `logs/up.log`: move it back to the work folder and name it in the cleanup
  report. A file that keeps failing is named in the status line.
- **Never** put a file in the outbox that is not meant for `___TODO`; never touch `upload.env`.
