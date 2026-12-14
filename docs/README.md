# docs/ — index

Reference material, split by audience. This is **supporting** documentation; the
canonical exported directives live in `../directives/` (`global.md`, `git.md`,
`design.md`, `test.md`, `data.md`).

**Provenance is now the directory structure** (the split `EXPORTS.json` encodes):
`standards/` and `guides/` are **exported** (downstream projects inherit or
reference them), `site/` holds the **GitHub Pages assets**, `internal/` is
**this-repo-only**. The three `*.html` files at this root are legacy-URL redirect
stubs kept so published `/docs/*.html` links keep resolving — edit the real pages
in `site/`. `site/index.html` is one too: it redirects to the site-root
`../index.html`, the only landing page.

## `standards/` — exported standards (downstream projects inherit these)
Referenced by the exported directives and the qa agents.

| File | What it covers |
|------|----------------|
| `standards/automations.md` | The agent-session automation standard — email, the watcher rules, in-session subscription, cross-session messaging, and the new-session activation checklist |
| `standards/cicd-setup.md` | Canonical CI/CD install procedure — workflow templates to copy, secrets/variables, verification checklist |
| `standards/ci-triage.md` | **Project** CI triage — expected vs real Playwright failures, two-tier CI, when to trigger `qa-live.yml` (this repo's own self-test triage lives in `internal/repo-monitors.md`) |
| `standards/contrast-guardrail.md` | The limits of the per-project contrast guardrail and every tokens-file shape it refuses — the reference behind `design.md` → *Accessibility*; read on demand |
| `standards/code-review-standard.md` | Blocking vs non-blocking review criteria and output format |
| `standards/pr-mechanics.md` | The mechanism and evidence behind `git.md` → *PR Lifecycle* — missed wakes, verdict-gate exits, reading reactions, the reaction ladder, Codex delivery forms, review metering and triggers; read on demand (#299) |
| `standards/kit-defects.md` | UI-test kit defects that shipped downstream — one entry per bug, each with a mechanical check and the minimal fix; `/refresh-repo` reads it from the upstream head before every kit diff, so it lives here rather than inside the kit a refresh copies (#327) |
| `standards/session-mechanics.md` | The mechanism and evidence behind session rules in `global.md` — provenance and sinks, parallel-tasking boundaries, wake coverage and the in-flight test, stale recorded SHAs, the scheduling-allowlist history, and the API equivalents for a blocked command; read on demand (#299) |
| `standards/hosting-mechanics.md` | The mechanism and evidence behind `global.md` → *Hosting & Deployment* — choosing the Pages source, deny-list verification, monitoring after a switch to Actions-source, and the incident behind them; read on demand (#299) |
| `standards/viewport-classes-history.md` | The evidence behind `test.md`'s three-viewport-classes gate (*UI coverage gates*, fifth gate) — why the config is imported, why both flags, why the verdict is SCHEDULED and how RENDERED was earned, DRIFT not FORGERY, the override routes; read on demand |

## `guides/` — exported working guidance and setup
| File | What it covers |
|------|----------------|
| `guides/ai-first-principles.md` | Nine working principles for collaborating with an AI agent (adapted from TechWolf's MIT-licensed AI-First Toolkit) — orientation, not enforced policy |
| `guides/dev-pipeline.md` | The toolkit as one ordered procedure (Think→…→Reflect) — phase map, hand-off artifacts, frontmatter schema, delegation map; the working spec behind the `phase`/`benefits-from` frontmatter |
| `guides/usage-guide.md` | How agents/skills bootstrap into a project, the `/sdd-loop` quickstart, and where reports go |
| `guides/cron-email-notifications.md` | Standing up the scheduled-job + email-notification kit |
| `guides/design-tooling.md` | Design generators (the `frontend-design` skill, wiring Google Stitch's remote MCP) and the `/design-intake` flow |

## `internal/` — this repo only (not inherited downstream)
| File | What it covers |
|------|----------------|
| `internal/repo-monitors.md` | This repo's own CI (`qa.yml`) **and self-test triage** |
| `internal/repo-map-ui.md` | How the repo map is built and what the `Repo Map UI` suite covers — the evidence rule, the start-to-finish check, the layout and its invariants, and the measurements behind this repo's sandbox ceiling. Read before changing the map, the generator or the suite |
| `internal/layout.md` | This repo's layout: every path and its role, and how projects import it (routed from `CLAUDE.md`) |
| `internal/local-gate.md` | The local gate, the by-hand checks and this repo's self-test CI; run before every commit |
| `internal/toolkit.md` | The toolkit's commands, skills, agents and hooks, how to add one, and what a live session sees when they change |
| `internal/gate-history.md` | Why the local gate looks like it does — the history `internal/local-gate.md` no longer carries, and where each script's history now lives (its own header) |
| `internal/skill-eval-notes.md` | How the auto-skill eval runs and is scored, its baseline, and the worked description-tuning cases behind it |
| `internal/native-parity.md` | This repo's half of the `/audit-repo` native-parity pass — where the verdicts live in `EXPORTS.json`, how the inventory is matched against them, and what counts as a finding |
| `internal/accepted-residuals.md` | Security trade-offs the owner explicitly accepted, with the reasoning (currently: the scheduling-tool allowlist) |
| `internal/shared-workflows.md` | The callable workflows projects call instead of carrying copies (#460 step 4): releases, how each differs from the retired full copies, the pilots' findings, the Phase A spike, and what the self-tests cover |

## `site/` — GitHub Pages assets
| File | What it is |
|------|------------|
| `site/logical-map.js` | The map's hand-written behaviour — pan/zoom, search, and trace (click a file to light its whole chain, with the line in the files behind each link). The layout is computed by the generator, not here. Generated HTML loads it; never generated itself |
| `site/logical-map.html` | The repo map — a lifecycle flow from *Publish* to *Upkeep*, every exported file in its stage, every connection backed by a line in the files, vendors as the last column; self-contained (no CDN). **Generated** by `.github/scripts/build-logical-map.js` — never hand-edit it; `qa.yml` fails a committed copy that no longer matches. Replaced the class view 2026-10-05; the physical-folders view was retired 2026-07-21 |
| `site/commands.html` | Commands reference — all 13 toolkit slash commands by pipeline phase, what each does and when to use it |
| `site/index.html` | Legacy-URL redirect stub to the site-root `../index.html` — the demo gallery that used to live here was merged into that page (owner decision 2026-10-08); kept so published `/docs/site/` links keep resolving |
| `site/.htmlvalidate.json` | html-validate config for the site pages |

> Fill-in **templates** (project CLAUDE.md scaffold, PR checklist, test plan,
> implementation summary) live in `../templates/`, not here.
