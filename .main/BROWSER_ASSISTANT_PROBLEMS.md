# Browser Assistant: a refused step, shown offline

Read this when the Browser Assistant refuses a step or is shown offline. Section names in quotes are
in [BROWSER_ASSISTANT.md](BROWSER_ASSISTANT.md) unless this file holds them.

## A refused step

The two refusals, by their words:
1. **"denied by the Claude Code auto mode classifier":** the step is covered neither by the
   user's words nor by what the check trusts. Follow "The user's sentence" at the top of
   [BROWSER_ASSISTANT.md](BROWSER_ASSISTANT.md). For a
   refused filing or work-folder delete, a read-only session runs
   `claude auto-mode config | grep -c -e "Trusted storage" -e "Filing to the user's Drive" -e "Own work folder cleanup"`:
   under 3, the settings are missing and the script is installed again; 3 and a second refusal
   of such a step, the check itself changed ([TOOL_USE.md](TOOL_USE.md)).
2. **"denied by a built-in Claude Code safety check"** ("Dangerous rm"): the delete named the
   folder the shell stood in, a folder above it, or a shell variable. Only the command in
   "End-of-task cleanup" step 2 deletes a work folder.

## Shown offline

The Browser Assistant is shown offline when the cloud cannot reach its Remote Control: `list_devices` gives
`offline: true` or a `remote_control` state of `offline`, `remote_control_status` gives
`connected: false` and `served: false`, or the thread shows "went offline". The Browser Assistant can be on
and awake while shown offline. `last_activity_at` is the time of the last message sent to the
session. A missing device and "Your device didn't respond" follow "Route check".

1. **Never say the Browser Assistant is off, closed or asleep;** never ask the user to open it, wake it or
   restart anything. Say the Browser Assistant cannot be reached right now and the work runs by itself when it
   is back.
2. **A brief sent to a running session while the Browser Assistant is offline is held** and starts within
   seconds of its return, unwatched. Send one only if it may run at any hour: it says when it
   was written, has the session read the clock first, and carries "No claim at a job's hour".
   Work that must not run late waits for the link. A failed start is not retried before the next look.
3. **Look again three times:** `list_devices` 15 minutes, 1 hour and 3 hours after the flag
   (`send_later`), then no more.
4. **Still offline at the 3-hour look:** tell the user and the coordinator once, in one line:
   since when the Browser Assistant cannot be reached, what waits for it, and that it comes back when the Browser Assistant
   is on with its Wi-Fi connected.
5. **A claim held when the flag appears:** tell the coordinator. While the Browser Assistant's own network is
   down `up.sh` keeps the claim; extend it at once on the return. With the Browser Assistant's network up it
   runs out by itself; claim again only after the return.
6. **Read the cause 2 minutes after the return.** The session the held brief started, or else a
   read-only session (the coordinator's go, no `claim`), runs
   `~/browser-assistant/up.sh status` and `grep -h "network:" ~/browser-assistant/logs/up.log.1 ~/browser-assistant/logs/up.log 2>/dev/null | tail -20`
   and reports each outage's start and end and every kind its lines name:
   - `no internet`: the Wi-Fi or the internet provider.
   - `no DNS, …`: ChromeOS's name lookup for Linux has stopped.
   - `the Claude API does not answer, …`: Claude's side.

   `status` without a `net` part = an older `up.sh`: read Remote Control's own timed lines
   instead, with
   `cat ~/browser-assistant/logs/remote-control.log.1 ~/browser-assistant/logs/remote-control.log 2>/dev/null | sed 's/\x1b\[[0-9;?]*[ -/]*[@-~]//g; s/\r/\n/g' | grep -a -E "^ *\[[0-9:]+\] (Reconnected|Error)" | tail -8`.
   They give times on the Browser Assistant's clock and no kind: report them with each log file's date. An
   `Error` line followed by `Reconnected` explains the spell. Tell the coordinator, who gives the
   user the install line (chat.workspaces `.main/tools/README.md`).
7. **A deep thread** ([TOOL_USE.md](TOOL_USE.md)) for: an offline spell neither `up.log` nor
   Remote Control's lines explain, every `no DNS` outage, and outages on three days of one week.
