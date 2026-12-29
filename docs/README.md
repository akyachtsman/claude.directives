# docs/ — index

Reference material, split by audience. This is **supporting** documentation; the
shared rules live in `../.main/` (index `GLOBAL_INDEX.md`), and the five code
directives in `../directives/`.

`standards/` and `guides/` are **exported**, `site/` holds the **GitHub Pages assets**, `internal/` is
**this-repo-only**. The three `*.html` files at this root are legacy-URL redirect stubs: edit the real pages in
`site/`.

## `standards/` — exported standards (downstream projects inherit these)
Referenced by the exported directives and the qa agents.

| File | What it covers |
|------|----------------|
| `standards/automations.md` | The agent-session automation standard: email, watcher rules, in-session subscription, cross-session messaging, new-session checklist |
| `standards/cicd-setup.md` | Canonical CI/CD install procedure — workflow templates to copy, secrets/variables, verification checklist |
| `standards/ci-triage.md` | **Project** CI triage: expected vs real Playwright failures, two-tier CI, when to trigger `qa-live.yml` |
| `standards/contrast-guardrail.md` | The limits of the per-project contrast guardrail and every tokens-file shape it refuses (`design.md` → *Accessibility*) |
| `standards/code-review-standard.md` | Blocking vs non-blocking review criteria and output format |
| `standards/pr-mechanics.md` | The mechanics behind `git.md` → *PR Lifecycle*: missed wakes, verdict-gate exits, reactions, Codex delivery forms, review metering and triggers |
| `standards/kit-defects.md` | UI-test kit defects that shipped downstream: a mechanical check and the minimal fix each; `/refresh-repo` reads it before every kit diff |
| `standards/session-mechanics.md` | The mechanics behind session rules in `global.md`: provenance and sinks, parallel-tasking boundaries, wake coverage, stale recorded SHAs, API equivalents for a blocked command |
| `standards/hosting-mechanics.md` | The mechanics behind `global.md` → *Hosting & Deployment*: choosing the Pages source, deny-list verification, monitoring after a switch to Actions-source |
| `standards/viewport-classes-history.md` | The mechanics behind `test.md`'s three-viewport-classes gate (*UI coverage gates*, fifth gate) |

## `guides/` — exported working guidance and setup
| File | What it covers |
|------|----------------|
| `guides/ai-first-principles.md` | Nine working principles for collaborating with an AI agent; orientation, not enforced policy |
| `guides/dev-pipeline.md` | The toolkit as one ordered procedure (Think→…→Reflect): phase map, hand-off artifacts, frontmatter schema, delegation map |
| `guides/usage-guide.md` | How agents/skills bootstrap into a project, the `/sdd-loop` quickstart, and where reports go |
| `guides/cron-email-notifications.md` | Standing up the scheduled-job + email-notification kit |
| `guides/design-tooling.md` | Design generators (the `frontend-design` skill, wiring Google Stitch's remote MCP) and the `/design-intake` flow |

## `internal/` — this repo only (not inherited downstream)
| File | What it covers |
|------|----------------|
| `internal/repo-monitors.md` | This repo's own CI (`qa.yml`) **and self-test triage** |
| `internal/repo-map-ui.md` | How the repo map is built and what the `Repo Map UI` suite covers. Read before changing the map, the generator or the suite |
| `internal/layout.md` | This repo's layout: every path and its role, and how projects import it (routed from `CLAUDE.md`) |
| `internal/local-gate.md` | The local gate, the by-hand checks and this repo's self-test CI; run before every commit |
| `internal/toolkit.md` | The toolkit's commands, skills, agents and hooks, how to add one, and what a live session sees when they change |
| `internal/gate-history.md` | Where each gate script's history lives, retired gates, and the failures `/refresh-repo`'s rules prevent |
| `internal/skill-eval-notes.md` | How the auto-skill eval runs and is scored, and its baseline |
| `internal/native-parity.md` | This repo's half of the `/audit-repo` native-parity pass: where the verdicts live, how the inventory is matched, what counts as a finding |
| `internal/accepted-residuals.md` | Security trade-offs the owner explicitly accepted |
| `internal/shared-workflows.md` | The callable workflows projects call (#460 step 4): releases, how each differs from the retired full copies, the self-tests |

## `site/` — GitHub Pages assets
| File | What it is |
|------|------------|
| `site/logical-map.js` | The map's hand-written behaviour: pan/zoom, search, trace |
| `site/logical-map.html` | The repo map, self-contained (no CDN). **Generated** by `.github/scripts/build-logical-map.js`; never hand-edit it |
| `site/commands.html` | Commands reference — all 13 toolkit slash commands by pipeline phase, what each does and when to use it |
| `site/index.html` | Legacy-URL redirect stub to the site-root `../index.html` |
| `site/.htmlvalidate.json` | html-validate config for the site pages |

> Fill-in **templates** (project CLAUDE.md scaffold, PR checklist, test plan,
> implementation summary) live in `../templates/`, not here.
