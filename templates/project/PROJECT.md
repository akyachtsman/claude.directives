# [Project Name]

<!-- The project's `.main/PROJECT.md`, read at every start. Keep it under 8 KB;
     move a growing section into its own `.main/` file and route it from the index. -->

## Project Overview
- **Project name:** [fill in]
- **Thread label:** `[one lowercase word]` (`.main/THREADS.md` section 2)
- **Live URL:** https://akyachtsman.github.io/[repo-name]/
- **Stack:** [fill in]
- **Build:** none
  <!-- The default. An opted-in build replaces "none" with the need it serves,
  the user's sign-off with its date, the build command and output directory
  that the pages-deploy.yml and qa.yml callers pass as build-cmd and site-dir, and the
  build inputs qa.yml carries as BUILD_PATHS (global.md, Hosting & Deployment). -->
- **Branch policy:** Develop on a `claude/<name>` feature branch; PRs target `main`
- **Release gate:** merge to `main`
  <!-- A release that is not a merge (a publish, a script handed over to paste) names its gate
  here (.main/testing/CI_AND_PR_WORKFLOW.md). -->
- **Reviewer:** Codex (`git.md`)
- **Database:** [project ref, or none]
  - **Write rule:** [when a session may write, or none]
  - **Read by other projects:** none
- **Standing approvals:** none beyond the shared ones (`.main/GUARDRAILS.md` section 8)

## Design
This project uses the house style (`directives/design.md`), adopted at kickoff
via `cmd design intake`; a palette or fonts of its own only by user ruling,
recorded here with its date. It lives in:
- `styles/tokens.css` — brand primitives (color, type, spacing, radius, shadow)
- `styles/components.css` — the house components
- **Reference page:** `[set at cmd design intake]`

## Application Architecture
- [main source file/folder] — [brief description]

## Required Commands
| Purpose | Command |
|---|---|
| Validate HTML | `npm_config_legacy_peer_deps=true npx html-validate index.html` (the env var stops npm 10 crashing on html-validate's optional peers since vitest 5.0.5; with a `Build:`: run the build, then validate the generated HTML under `SITE_DIR`, never the source root) |

## Level-2 list
This project's own level-2 list (`.main/TOKEN_OPTIMIZATION.md` section 3): work that starts on
level 2 here besides `investigate`, `design` and `negotiate`, each with a category id.
- [fill in: the jobs where being wrong costs more than the model does, as "`id`: work", or write "none"]

## Project-Specific Security Constraints
- [List any accepted security trade-offs, e.g. client-side token usage]
- [List every "readable by all, tighten later" deferral here, or the security audit fails (`data.md` → *Secret Columns*)]
- [If the project uses pg_net: its `net.http_request_queue` grant and the three rules that keep it safe (`data.md` → *Supabase Defaults*)]
- [On Supabase: `supabase_admin`'s own default privileges in `public`, which `postgres` cannot revoke and which reach nothing while it owns no object there (`data.md` → *Supabase Defaults*)]

## Project-Specific Coding Standards
- [Add project-specific rules here]
