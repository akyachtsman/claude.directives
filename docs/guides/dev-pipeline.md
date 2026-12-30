# Development Pipeline — the toolkit as one ordered procedure

How `directives-toolkit` commands, skills, and agents compose into a single, ordered project-development
procedure: a *chain*, not a menu. Sources: `cmd sdd loop` + the inherited directives (the spine), `obra/superpowers`
(MIT) and `garrytan/gstack` (MIT) for methods only.

> **Constraint:** the user is browser-only, with no terminal, so nothing may depend on the user running a command
> (`.main/TOOL_USE.md` → *5. A refused command*). The site has no build by default; a CI build is a per-project
> opt-in, and a step that reads the site reads the deployed build output where one exists (`global.md` → *Hosting &
> Deployment*). Nothing may depend on a local server or daemon outliving the session.

## The pipeline at a glance

| # | Phase | Command / skill / agent | Status | Hand-off artifact |
|---|-------|-------------------------|--------|-------------------|
| 0 | **Think** | `cmd diagnose` | exists | `brief.md` |
| 1–2 | **Plan** | `cmd sdd loop specify` → `cmd sdd loop plan` (`cmd kickoff`) | exists — gated | `spec.md → plan.md` |
| — | **Plan-gate** | folded into `cmd sdd loop plan` (consistency check + self-review) | exists | `plan.md` → `## Consistency` |
| 5 | **Build** | `cmd design intake` (look-gate) · `cmd sdd loop` implement | exists — gated | `design.md` + built pages |
| 6 | **Review** | `pr-review-toolkit`, `/code-review`, `/security-review`, Codex; `cmd audit repo` (drift) | **delegated** | `.agent-reports/` review reports |
| 7 | **Test** | `test-verifier`, `ui-tester`, `cmd commit chk` (`test.md` → *QA before merge*) | exists — gated | `.agent-reports/` test reports |
| 8 | **Ship** | `push-gate` hook, `update-pages`, `qa-live.yml` (live check) | exists — gated | none — the PR and the reported live check |
| 9 | **Reflect** | `cmd learn` (alongside `cmd handoff session`) | exists | `learnings.jsonl` |
| — | **Cross-cutting** | `cmd env chk`, `scope-chk` (preflight); `cmd refresh repo` (re-sync); `cmd do repo`, `doc-comp` (utilities) | exists | — |

Numbers **3 and 4 are retired**: folded into `cmd sdd loop plan` as `## Tasks` and `## Consistency`.

## The artifact chain

Each phase **reads the prior artifact and writes its own**; context flows through files, not the conversation.

```
specs/<slug>/
  brief.md       ← 0 Think    (cmd diagnose)
  spec.md        ← 1 specify+clarify (WHAT/WHY)
  plan.md        ← 2 plan + one adaptive plan-review (HOW)
                 (plan.md also carries `## Tasks`, 2–5 min each, and the
                  `## Consistency` gate — formerly tasks.md and analysis.md)
  design.md      ← 5 Build (cmd design intake look-gate → tokens.css + components.css)
.agent-reports/  ← 6 Review + 7 Test (repo-root, written by the agents:
                   code-review-report.md, security-review-report.md,
                   test-report.md, ui-test-report.md — see test.md)
                 ← 8 Ship writes no file: the PR and update-pages' reported
                   live check are the record
learnings.jsonl  ← 9 Reflect (repo-root, append-only + compaction, auto-consulted)
```

`benefits-from` frontmatter declares each edge (`check-plugin.js` fails on an edge to a deleted/renamed node).

## Per-phase detail

### 0 · Think — `cmd diagnose`
Understand the problem before any code: one question per message, alternatives mandatory, no "too simple" exemption.
Writes `brief.md`; gates entry to `specify`.

### 1–2 · Plan — `cmd sdd loop specify|plan` *(exists — gated)*
WHAT/HOW split, constitution binding; **one adaptive review** (a fresh subagent scores `plan.md` 0–10, revise under
~8, data-flow/failure-mode note); **2–5 min tasks**; no placeholders.

### Plan-gate — folded into `cmd sdd loop plan` *(exists)*
Cross-artifact consistency: every finding quotes the motivating code or is suppressed; split **AUTO-FIX vs ASK**.

### 5 · Build — `cmd design intake` + `cmd sdd loop` implement *(exists — gated)*
- `cmd design intake` (`design.md`) copies the house `styles/tokens.css` + `styles/components.css` unchanged, builds an
  approved reference page (the **look-gate**), and writes `specs/<slug>/design.md`. A palette is imported into the
  tokens' values only by owner ruling.
- `cmd sdd loop` implements the remaining tasks against that contract: plain semantic HTML/CSS, no framework, no build
  unless the project's `CLAUDE.md` records an approved CI build opt-in (`global.md` → *Hosting & Deployment*).
- Non-UI work goes straight to implement.

### 6 · Review — official plugins + Codex *(delegated — do not rebuild)*
`pr-review-toolkit`, the built-in `/code-review` and `/security-review`, and Codex's review. `cmd audit repo` covers
directive↔code drift only. Handling a review: no sycophancy; restate the requirement, push back with technical
reasoning.

### 7 · Test — `test-verifier` / `ui-tester` *(exists — gated)*
- Before claiming done: identify the proving command, run it *fresh*, read full output.
- Stop after 3 failed fix attempts; flag large/unrelated diffs.
- Two-tier CI: `qa.yml` static, `qa-live.yml`/Playwright gated.

### 8 · Ship — `push-gate` + `update-pages` + `qa-live.yml` *(exists — gated)*
`pr-readiness-reviewer` marks the PR Not Ready unless the `.agent-reports/` reports and the CI results cover the
current HEAD.

### 9 · Reflect — `cmd learn` *(alongside `cmd handoff session`)*
`learnings.jsonl`: append-only, compacted on budget, **typed**, **confidence 1–10**, latest-key-wins; consulted
before recommendations.

## Frontmatter schema

Every command and skill carries:

| Field | Required | Purpose |
|-------|----------|---------|
| `description` | yes | what it does (and, for skills, the auto-trigger) |
| `phase` | yes | pipeline position — one of `think · plan · build · review · test · ship · reflect · cross-cutting` |
| `benefits-from` | optional | upstream command/skill whose artifact it consumes (chain edge); each target must resolve |

**Deliberately *not* adopted:** per-skill `version` (updates track `main` by git SHA; `check-plugin.js` forbids one
in `plugin.json`), `allowed-tools`, `triggers`.

## Delegation map — what we do NOT build

| Capability | Owned by |
|------------|----------|
| Code review (multi-lens) | `pr-review-toolkit` (official) + `/code-review` |
| Security review | `/security-review` + `security-guidance` (official) |
| Second-opinion review | Codex (verdict per `git.md` → *PR Lifecycle*) |
| GitHub ops | GitHub MCP |
| Backend / data | Supabase MCP + `supabase` agent (per `data.md`) |
| Browser UI testing | Playwright (kit in `templates/ui-tests/`) / `ui-tester` |
| Design generation | `frontend-design` skill (primary) + Google Stitch remote MCP — screens in the house style (a palette of its own only by owner ruling); see `design.md` / `docs/guides/design-tooling.md` |

## Deliberate rejects (simplicity discipline)

- **gstack runtime** — browser daemon, redaction/egress server, tunnels, iOS skills, `claude -p` evals.
- **superpowers** — the `using-git-worktrees` skill, local `finishing-a-development-branch`, the bash `session-start`
  hook, multi-platform packaging. The named **tools** only, never `git worktree` itself (`global.md` → *Parallel
  Tasking via Subagents*).
- **frameworked AI UI generators** (v0, Lovable, Bolt, 21st.dev, official Figma codegen).

## Complete standard scaffold (Phase 4)

**No opt-in modules: every new project gets the complete standard set automatically.** `cmd new repo` scaffolds in
**every** project:
- `CLAUDE.md` (from `CLAUDE-template.md`), with the five directive URLs, `.main/` (from `templates/project/`), and
  `styles/` (`tokens.css` + `components.css`, set by `cmd design intake`); not `index.html`, which the first build writes
- the `directives-toolkit` plugin
- the standard workflows: `qa.yml` and `qa-live.yml` **unconditionally**; `cron-notify.yml` only with a scheduled
  task; never `keepalive.yml` (`cicd-setup.md` Step 9f)
- **plus `pages-deploy.yml` on an Actions-source project only**, with `Pages Deploy` added to the `qa-live.yml`
  caller's watch list (`cicd-setup.md` → *9d-bis — Pages Deploy (Actions-source only)*)
- the Playwright kit (`.github/scripts/ui-tests/`) and the scripts a directive names (`.github/scripts/`:
  `browser-ladder.js`, `check-contrast.js`)

**Setup, each only where it applies** (NEW-REPO-USER-INSTRUCTIONS Step 1): the data keys (`DB_URL` variable,
`DB_SERVICE_KEY` secret); the test credential (`TEST_AUTH_CREDENTIAL`; `cicd-setup.md` Step 5); the email transport
(`SMTP_PASS` secret; `SMTP_HOST`, `SMTP_USER`, `ALERT_TO` variables). The Supabase connection (`.mcp.json`) stays
per-repo + gitignored, never committed.

**Graceful when unconfigured:** `notify-task.js` emits a GitHub Actions **notice** and exits 0 when a required SMTP
setting is missing.
