# [Project Name]

<!-- The project's `.main/PROJECT.md`, read at every start. Keep it under 8 KB;
     move a growing section into its own `.main/` file and route it from the index. -->

## Project Overview
- **Project name:** [fill in]
- **Live URL:** https://akyachtsman.github.io/[repo-name]/
- **Stack:** [fill in]
- **Build:** none
  <!-- The default. An opted-in build replaces "none" with the need it serves,
  the owner's sign-off with its date, the build command and output directory
  that the pages-deploy.yml and qa.yml callers pass as build-cmd and site-dir, and the
  build inputs qa.yml carries as BUILD_PATHS (global.md, Hosting & Deployment). -->
- **Branch policy:** Develop on a `claude/<name>` feature branch; PRs target `main`

## Design
This project uses the house style (`directives/design.md`), adopted at kickoff
via `/design-intake`; a palette or fonts of its own only by owner ruling,
recorded here with its date. It lives in:
- `styles/tokens.css` — brand primitives (color, type, spacing, radius, shadow)
- `styles/components.css` — the house components
- **Reference page:** `[set at /design-intake]`

## Application Architecture
- [main source file/folder] — [brief description]

## Required Commands
| Purpose | Command |
|---|---|
| Validate HTML | `npm_config_legacy_peer_deps=true npx html-validate index.html` (the env var stops npm 10 crashing on html-validate's optional peers since vitest 5.0.5; with a `Build:`: run the build, then validate the generated HTML under `SITE_DIR`, never the source root) |

## Opus-Start List
Per `global.md` → *Token Cost and Session Models*: every thread starts on Sonnet 5.5
unless its job is on this list, and whoever starts the thread picks its model then.
- [fill in: the jobs where being wrong costs more than the model does — or write
  "none" to keep every thread on Sonnet 5.5]

## Project-Specific Security Constraints
- [List any accepted security trade-offs, e.g. client-side token usage]
- [List every "readable by all, tighten later" deferral here, or the security audit fails (`data.md` → *Secret Columns*)]
- [If the project uses pg_net: its `net.http_request_queue` grant and the three rules that keep it safe (`data.md` → *Supabase Defaults*)]
- [On Supabase: `supabase_admin`'s own default privileges in `public`, which `postgres` cannot revoke and which reach nothing while it owns no object there (`data.md` → *Supabase Defaults*)]

## Project-Specific Coding Standards
- [Add project-specific rules here]
