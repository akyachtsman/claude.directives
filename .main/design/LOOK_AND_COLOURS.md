# A project's look, its colours, charts and diagrams

Read this before establishing or moving a project's look, changing a palette, a font, a token or a
text and background pair, or drawing a chart or a diagram. The rules every screen follows:
`directives/design.md`.

## Establishing a project's look

- New project: `cmd new repo` copies `templates/styles/` (`tokens.css`, `components.css`,
  `components.js`) into `styles/`; `cmd design intake` (`cmd kickoff` calls it) builds one
  approved **reference page**; every other page matches it.
- **An existing project** moves once, by the user's ruling, with `cmd design intake` step 1c,
  *Move an existing project*, never at refresh. Three changes:
  1. **Make room, no visible change:** rename every own class under a house name
     (`.btn`, `.card`, `.input`, …) to `legacy-<name>` in CSS, HTML and JS; add the house
     `styles/components.css` verbatim, loaded before the project's sheets, and
     `styles/components.js` beside it (loaded by each screen as it moves);
     `styles/tokens.css` declares every house token name; list every unmoved screen in
     `DESIGN-GAPS.md`; mark the project (`design.md` → *Tokens & components*). Proof: before/after
     screenshots of every screen.
  2. **Move the screens**, one or a few per change: house components and patterns,
     `legacy-` classes dropped, `DESIGN-GAPS.md` lines deleted.
  3. **Finish:** no `legacy-` class left: delete the legacy stylesheet and the empty
     `DESIGN-GAPS.md`.
- **Palette or fonts** (tokens only) change only by the user's ruling. `cmd design intake`
  imports the look from an image or screenshot (default, `frontend-design` skill), Stitch
  HTML via Stitch's remote MCP, or Figma variables via a Figma MCP. Components, words,
  icons and patterns never change with the palette. Several themes: each theme's tokens
  complete. Setup: `docs/guides/design-tooling.md`.

## Contrast guardrail

The contrast guardrail (`templates/scripts/check-contrast.js`, installed as
`.github/scripts/check-contrast.js` with `.github/scripts/package.json` for local runs such
as `cmd design intake`'s, run in CI against `styles/tokens.css`) is **a floor, not a coverage
report**: it measures a fixed pair list, so a token in another role passes while rendering
wrong. Every other text pair the house draws is checked by hand at 4.5:1 whenever one of
its tokens changes:
- each status colour on its own `-bg` (section 14): the pills, the banner, the selected
  tab, a hovered Danger button;
- `--color-success` on `--color-surface` and `--color-bg`: the inline success message;
- `--color-on-danger` on `--color-danger` and `--color-danger-hover`: Delete permanently
  and the error toast;
- `--color-text-primary` on `--color-accent-light`: a menu item's hover, a type-ahead
  option's hover or selection, the upload box while a file is over it;
- `--color-text-secondary` on `--color-accent-light`: a type-ahead option's hint while the
  option is hovered or selected (4.87:1 in the house palette);
- `--color-accent` on `--color-surface` and `--color-bg` below 18.66px bold or 24px: links,
  Back, the Add card, a sort header. The guardrail holds accent/surface only to 3.0 and
  does not measure accent/bg.

- The control edge (`--color-border-input` on `--color-surface` and `--color-bg`, 3:1) is
  the guardrail's: required on a marked project (`design.md` → *Tokens & components*), skipped only
  where the token is undeclared (older starter `tokens.css`).
- A `components.css` change drawing a new pair adds it here in the same change.
- Read the guardrail's pairs against your token roles. A themed project gives each theme
  its own complete tokens file and lists every one. Limits and refused shapes:
  `docs/standards/contrast-guardrail.md`.

## Charts & data display
The native **`dataviz`** skill for chart type, palettes, legends, axes and tooltips, with
this project's `--color-*` tokens in place of its placeholder palette and section 14's
colour meanings. *Accessibility* applies to series and legends.

## Diagrams & connectors
Any node-and-edge surface: **every connector stays individually traceable to exactly one
source→target pair**, at any zoom. The native `artifact-diagramming` skill owns the rest;
read it first. Verify from edge geometry: no collinear overlap between edges of different
sources, no edge through a node.
