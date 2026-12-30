---
name: scope-chk
description: "Use BEFORE offering, proposing, promising, or starting work on any repository other than this session's — including when the user asks directly (\"also do this in my other repo\"), and whenever a message names another repo at all, even only to ask where things stand or what the next step is. Verifies true repo scope so cross-repo access is never overclaimed."
phase: cross-cutting
---
Establish and report the **real** repository scope of this session (the Repository Scope rule in `global.md`).
Read-only. Run it, then report; do not guess.

Execute in order:

1. **In-scope repo(s):** the repo(s) this session was OPENED for: `git remote -v`. A repo the GitHub MCP can merely
   see is NOT actionable (`global.md` → *One Session, One Repo*).

2. **Attach tools are not permission.** Check via **ToolSearch** whether the `add_repo` / `list_repos` tools
   (claude-code-remote server) exist in THIS session, and report that as a capability fact only: attaching another
   repository mid-session is forbidden either way (`global.md` → *One Session, One Repo*). A request targeting a
   different repo is answered by naming the repo it belongs to and doing none of it here. It reaches that repo's own
   session by a direct message (heads-up to the user first) or a paste-ready hand-off;
   a report for claude.directives goes the same way, never as an issue or comment there (`global.md` → *Projects and claude.directives Talk by Message*).

3. **READ scope is never restricted for public repos.** Raw URLs (`raw.githubusercontent.com`) for files, git
   transport (`git ls-remote`, a blob-less shallow clone into a scratch directory) for refs and listings;
   `cmd do repo` packages this. The GitHub API, codeload tarballs and the GitHub MCP do NOT reach other repos
   (`global.md` → *Repository Scope*). Never report a public repo as inaccessible: fetch it and answer from data.

4. **Report** a compact verdict:
   - **In scope (can ACT on):** `<owner/repo …>`
   - **Readable regardless:** any public repo, via raw URLs and git (`cmd do repo`)
   - **Add-repo tools:** present | absent — either way attaching is off-policy
     (`global.md` → *One Session, One Repo*)
   - **Rule:** never offer to add, reach, or act on any repo not listed in
     scope, an issue or a comment included; a cross-repo ask is redirected to that repo's own session.

Use it at **session start** and **any time** drift toward cross-repo work is suspected; in doubt about another repo,
run this before saying anything about it.
