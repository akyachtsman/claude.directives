---
description: "Set up a project's look — adopt the house tokens.css + components.css (or, by user ruling, import a palette into them), or move an existing project onto them, build an approved reference page, then hand off to /sdd-loop."
phase: build
benefits-from: [kickoff]
---

In this command, the project's `CLAUDE.md` means `CLAUDE.md`, the project index and the files it names for every start (`.main/REPO_RULES.md` section 10). Read another `.main/` file only when a step names it.

Set up this project's **design contract**, at kickoff (`cmd kickoff` calls this) or when the user rules a
re-theme. There is ONE house style for every project (`design.md`): adopt it, never invent a look.
Browser-only throughout.

## 1. Adopt the house style (default)
Copy `templates/styles/tokens.css`, `templates/styles/components.css` and `templates/styles/components.js`
from claude.directives into `styles/` unchanged, if `cmd new repo` has not already, and mark the project as on
the house style (`design.md` → *Tokens & components*), creating the file as `{}` first if absent:

```bash
jq '.house_style = true' .claude/directive-sync.json > .claude/directive-sync.tmp \
  && mv .claude/directive-sync.tmp .claude/directive-sync.json
```

- `cmd refresh repo` then keeps the three files current.
- A project that already has its own stylesheets starts at 1c instead.
- A palette the user ruled keeps its values (1b).
- The words, icons, components and patterns in `design.md` (sections 1 to 19) apply as they are.

## 1b. Import a palette (only by user ruling)
Only when the user has ruled this project gets its own palette or fonts: **replace token values, never
names**. Components, words, icons and patterns stay the house ones.
- **Image (default):** ask the user to attach a screenshot or mockup; the `frontend-design` skill reads it.
- **Stitch HTML:** Stitch's remote MCP, if wired (`docs/guides/design-tooling.md`): generate a screen and pull
  its markup (`getHtml()`); or paste a Stitch download.
- **Figma:** a Figma MCP, if wired: read the file's variables + styles; prefer a *descriptive* MCP (structure
  as JSON) and let Claude author the markup.

Every status token (`--color-success`, `--color-warning`, …) keeps meaning its colour.

## 1c. Move an existing project (#470)
For a project with its own screens and stylesheets. It moves once, by user ruling, in three steps that are
each their own PR, never from `cmd refresh repo`. First the user's palette decision: keep the project's own
colours and fonts (a palette ruling in its `CLAUDE.md`, so 1b applies) or take the house's. Use a ruling
`CLAUDE.md` already records; otherwise ask once.

**Step 1: make room, with no visible change.**
1. Run the inventory, from the project root:
   ```bash
   bash "${CLAUDE_PLUGIN_ROOT}/scripts/house-style-inventory.sh"
   ```
   `COLLISION`: a class name the project's stylesheets share with the house `components.css`. `TOKENS`: house
   token names nothing declares yet. Exit 1 while any collision remains.
2. Screenshot every screen first: each view, in the states that matter (empty, with data, a dialog or
   pop-over open), at 390 px and 1440 px wide, with the project's Playwright kit. Keep them out of git.
3. Rename each collision to `legacy-<name>` in the project's CSS, HTML, JS and tests.
   - Match the whole class token, never a word (`btn` must not catch `btn--primary` or `btn-sm`); rename its
     `--` and `__` family with it.
   - Search strings, `className`, `classList`, `querySelector`, `closest`, `matches`, template literals, data
     passed into a template, and the prefix of any class built by joining strings.
   - Give each screen's root element `legacy-screen` as well (used in 7).
4. A `styles/components.css` that is the project's becomes `styles/legacy.css`. Its other stylesheets stay.
5. Put the tokens in `styles/tokens.css` (moving them there and repointing what loads them), declaring every
   house token name; the project's own tokens stay in the file.
   - Keeping the palette: the project's values stay; each new name gets a value in that palette (a dark
     palette needs dark status pairs). Taking the house's: copy the house values.
   - Run the contrast guardrail, then the hand-check list in `design.md` → *Accessibility*.
6. Install verbatim: `templates/styles/components.css` at `styles/components.css`, loaded on every page after
   `tokens.css` and BEFORE the project's own stylesheets; `templates/styles/components.js` at
   `styles/components.js`, loaded on no page yet (a screen loads it when it moves, step 2).
7. Screenshot again and compare. With the palette kept, every difference comes from the house page base. Keep
   one only if it moves toward the house look and breaks nothing, and show it in the PR. Otherwise pin the old
   value in `styles/legacy.css`, scoped to the `legacy-` class that needs it or under `.legacy-screen` for an
   element, never on a bare element selector.
   - Look for: `body`'s `overflow-wrap: anywhere`, the h1 to h3 sizes and margins, the font of buttons and
     fields, and `a:focus-visible` (it outranks a bare `:focus-visible`).
   - Taking the house palette changes colours on every screen: say so in the PR, with before and after.
8. Run the inventory again: it must print no `COLLISION`.
9. Write `DESIGN-GAPS.md` (the known-gaps file `design.md` describes at its top): one line per screen and
   group that does not meet the standard yet, each with its file.
10. Mark the project as on the house style (the `jq` line in 1). In `CLAUDE.md`, replace any line saying the
    look is the project's own with the house-style ruling, and record a kept palette's ruling. Update every
    other list that names the stylesheets (asset manifest, cache-busting version, `<noscript>` fallback).

**Step 2: move the screens**, one (or a few small ones) per PR, in the order the user picks from
`DESIGN-GAPS.md`. Each screen:
- takes the house components and the patterns in `design.md` (words, icons, archive and restore,
  confirmations, never a native `confirm()`), mapped by meaning, not by name;
- drops its `legacy-` classes and `legacy-screen`, and deletes the gap lines it fixes;
- loads `styles/components.js`, calls `House.*`, and drops its own copy of what that covers
  (`design.md` → *Tokens & components*).

**Step 3: finish.** When `git grep -n 'legacy-'` finds no use outside the legacy stylesheet, delete it, what
loads it, and the emptied `DESIGN-GAPS.md`. The project's remaining rules live in its own stylesheet, never in
`styles/components.css`.

## 2. Build the reference page
One **reference page** (`index.html` or a representative screen) built only from `styles/tokens.css` +
`styles/components.css`, its behaviour from `styles/components.js` (`House.*`, never a page's own copy):
semantic, plain HTML/CSS/JS, no framework, no new classes, its content inside `.page`. It shows at least the
buttons, a card grid with its Add card, a form, a status pill of each colour, an empty state, a confirmation
dialog and an Archived (N) pop-over.

Honor `design.md`'s universal rules: 44px targets, 48px inputs at 16px, WCAG AA contrast, `:focus-visible`,
`prefers-reduced-motion`, `textContent` for dynamic text.

## 3. Verify & gate
- Run the contrast guardrail against the new tokens (`node .github/scripts/check-contrast.js`); fix any pair below AA.
- **Then read its pair list against the roles this project gives its tokens**: it measures assumed roles, so a
  token used the other way round passes vacuously.
- Check by hand, at 4.5:1, every pair on the list in `design.md` → *Accessibility*.
- **Present the reference page for sign-off** (deploy to Pages or attach a screenshot): the look-gate. Don't
  build out until the user approves the look.

## 4. Hand off
Record the look decisions (house style, or the ruling behind an imported palette) + the reference-page path in
`specs/<slug>/design.md`, then: "Next: `cmd sdd loop` — it builds the remaining pages against
`styles/tokens.css` + `styles/components.css`, so every page matches this one."

Writes: `styles/tokens.css`, `styles/components.css`, `styles/components.js`, the `house_style` marker
in `.claude/directive-sync.json`, the reference page, `specs/<slug>/design.md`;
for a move (1c), also the renames, `styles/legacy.css` and `DESIGN-GAPS.md`.
