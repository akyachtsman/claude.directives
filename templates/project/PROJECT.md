# [Project Name]

<!-- The project's `.main/PROJECT.md`, read at every start. Keep it under 8 KB;
     move a growing section into its own `.main/` file and route it from the index.
     It holds only what is this project's own: a line the shared rules already say
     never goes here. Delete a line below that does not apply. -->

## Project Overview
- **Project name:** [fill in]
- **Thread label:** `[one lowercase word]`
- **Live URL:** https://akyachtsman.github.io/[repo-name]/
- **Stack:** [fill in]
- **Build:** none
  <!-- The default. An opted-in build replaces "none" with the need it serves,
  the user's sign-off with its date, the build command and output directory
  that the pages-deploy.yml and qa.yml callers pass as build-cmd and site-dir, and the
  build inputs qa.yml carries as BUILD_PATHS (global.md, Hosting & Deployment). -->
- **Release gate:** [only when a release is not a merge to `main`: name it]
- **Database:** [project ref, or none]
  - **Write rule:** [when a session may write, or none]
  - **Uses pg_net:** [yes, or no]
  - **Read by other projects:** [which, on the user's decision; delete the line when none]
- **Standing approvals:** [only the project's own, with the user's decision]

## Design
- **Reference page:** `[set at cmd design intake]`
- **Own palette or fonts:** [only by the user's ruling, with its date]

## Application Architecture
- [main source file/folder] — [brief description]

## Required Commands
| Purpose | Command |
|---|---|
| [tests, lint, type checks] | [the project's own command] |

## Level-2 list
Only work the shared list (`.main/TOKEN_OPTIMIZATION.md` section 3) does not name.
- [fill in, as "`id`: work", or write "none"]

## Project-Specific Security Constraints
- [an accepted security trade-off the shared rules do not already accept]
- [every "readable by all, tighten later" deferral, or the security audit fails (`data.md` → *Secret Columns*)]

## Project-Specific Coding Standards
- [Add project-specific rules here]
