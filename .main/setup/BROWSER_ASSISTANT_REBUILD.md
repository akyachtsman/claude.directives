# Rebuilding the Browser Assistant

If the Browser Assistant is lost or wiped, rebuild its jobs from the chat.workspaces repository and Google
Drive, plus the sign-ins. Every script named here is in chat.workspaces, under the path shown.

## What the Browser Assistant runs

| Job | Script in chat.workspaces | On the Browser Assistant | Rule |
| --- | --- | --- | --- |
| Claude browser (the Browser Assistant) and `claude remote-control` | `.main/tools/claude-browser-up.sh` | `~/browser-assistant/up.sh`, timer `browser-assistant.timer` | [BROWSER_ASSISTANT.md](../BROWSER_ASSISTANT.md), chat.workspaces `.main/tools/README.md` |
| What Claude Code on the Browser Assistant is told and what its permission check trusts | `.main/tools/penguin-claude-config.sh` | `~/browser-assistant/CLAUDE.md`, the `autoMode` section of `~/.claude/settings.json` | [BROWSER_ASSISTANT.md](../BROWSER_ASSISTANT.md), chat.workspaces `.main/tools/README.md` |
| DoorDash job (Avanti adjustments, daily 8 PM PT) | `.main/projects/business/doordash-job/doordash-watch.mjs`, `.main/projects/business/doordash-job/doordash-watch-install.sh` | `~/browser-assistant/jobs/doordash-watch.mjs`, timer `doordash-watch.timer` | chat.workspaces `.main/projects/business/DOORDASH.md`, chat.workspaces `.main/projects/business/doordash-job/README.md` |
| Billing-site PDF downloads into `___TODO` | `.main/tools/chromebook-download-prefs.sh` | a setting in the Claude Chrome profile | [BROWSER_ASSISTANT.md](../BROWSER_ASSISTANT.md) |

The Google Apps Scripts (Assistant Monitor, Email log, attachment drop) run in the user's Google
account without the Browser Assistant; their steps are in chat.workspaces `.main/setup/GOOGLE_SCRIPTS_SETUP.md`.

## Rebuild steps

Use a replacement machine for the Browser Assistant: the DoorDash job, `up.sh` and the download setting use the Drive folder
ChromeOS shares with Linux (`/mnt/chromeos/shared/GoogleDrive/MyDrive/`). On another Debian or
Ubuntu machine, change that Drive path in those three.

1. **Linux.** Settings > Developers > Linux development environment: turn it on and open the
   Terminal. In Files, share Google Drive's `___TODO` and `_Browser Assistant` folders with Linux, and with Google Drive selected tick **Allow sync on metered networks** in the three-dot menu. Power: never sleep (both
   idle rows to Turn off display, sleep on lid close off).
2. **Basics.** `sudo apt install tmux curl python3`. Node 22 (the DoorDash job needs 20.10 or
   newer): `curl -fsSL https://deb.nodesource.com/setup_22.x | sudo bash - && sudo apt install -y nodejs`.
   Claude command line in your own folder:
   `npm config set prefix ~/.npm-global && echo 'export PATH="$HOME/.npm-global/bin:$PATH"' >> ~/.bashrc && . ~/.bashrc && npm install -g @anthropic-ai/claude-code`.
   Google Chrome for Linux:
   `curl -fLO https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb && sudo apt install ./google-chrome-stable_current_amd64.deb`
   (Intel/AMD only; on ARM install `chromium` and put `CLAUDE_CHROME_BIN=chromium` in `~/browser-assistant/up.env`).
3. **Claude browser.** `mkdir -p ~/browser-assistant`. Run
   `bash penguin-claude-config.sh` (the newest `penguin-claude-config*.sh` in `_Browser Assistant/installs/`, or
   downloaded from GitHub, `.main/tools/`). Sign in with the
   user's Claude account: `cd ~/browser-assistant && claude`,
   then `/login`. The sign-in ends about 30 days later, used or not: the user repeats
   `cd ~/browser-assistant && claude /login` when `up.sh status` says `login RENEW`
   ([BROWSER_ASSISTANT.md](../BROWSER_ASSISTANT.md) "Route check"). Install the supervisor with the install line in
   chat.workspaces `.main/tools/README.md`; a thread gives it with the Drive copy's SHA-256. If
   the Drive copy is missing, download `.main/tools/claude-browser-up.sh` from GitHub and run
   `bash claude-browser-up.sh install` from any folder (it copies itself to `~/browser-assistant/up.sh`).
   Then the direct upload, with a new key: chat.workspaces `.main/setup/GOOGLE_SCRIPTS_SETUP.md`
   "BA upload", its last paragraph (delete the Script property `KEY_SHA256`, then step 3).
4. **DoorDash job** (after step 3):
   `sh "/mnt/chromeos/shared/GoogleDrive/MyDrive/_Browser Assistant/doordash-watch/doordash-watch-install.sh"`.
   If it or `doordash-watch.mjs` is missing in that Drive folder, download both from GitHub
   (`.main/projects/business/doordash-job/`) into it first. Its first check fails on the DoorDash
   sign-in until step 6.
5. **Download setting.** `~/browser-assistant/up.sh claim setup 5`, then
   `~/browser-assistant/up.sh release setup` (Chrome makes its profile), then
   `bash chromebook-download-prefs.sh` (downloaded from GitHub, `.main/tools/`).
6. **Sign-ins in the Claude Chrome**, each under a browser claim: DoorDash now, for the 8 PM
   job. PG&E (a code on the first sign-in), Yuba City, QuickBooks and the county tax site are
   signed in at the task that needs them
   ([BROWSER_ASSISTANT.md](../BROWSER_ASSISTANT.md) "Sign-ins"). Save no passwords in that Chrome.
7. **Check.** `~/browser-assistant/up.sh status` prints `remote-control ok`, `login ok` (or `login ok (sign in again by <day>)`), `net ok`,
   `___TODO ok` and `timer ok` (Chrome stays off until a claim starts it); `list_devices` in a
   thread shows the new `penguin (browser-assistant)`.

## What dies with the old machine

The Chrome profile, its sign-ins and saved passwords, `up.env` overrides (none needed), local logs and
state. Only the Remote Control environment id refers to the machine; threads read it live with
`list_devices`.

## Keeping this current

`claude-browser-up.sh` is the source of `up.sh`: change it in chat.workspaces, then install it on the Browser Assistant
(chat.workspaces `.main/tools/README.md` 3.1). `penguin-claude-config.sh` is the source of its two files: change
it in chat.workspaces, then install it on the Browser Assistant.
