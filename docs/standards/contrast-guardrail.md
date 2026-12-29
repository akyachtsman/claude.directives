# Contrast guardrail: limits and what it refuses

Reference for `templates/scripts/check-contrast.js` (`design.md` → *Accessibility*). Read when a
contrast run disagrees with what renders, or a tokens file is refused.

**The contrast guardrail is a floor, not a coverage report.** Per project:
1. Read the pair list in `check-contrast.js`; confirm each token plays the role assumed.
2. Check small accent-coloured text by hand: 3.0 is only for ≥18.66px bold or ≥24px, else 4.5.
3. Derive further pairs from `styles/components.css`: each rule setting both `color:` and
   `background:` from tokens.

Never measured: a pair not on the list, and text that inherits its background.

**The control edge:** `--color-border-input` on `--color-surface` and on `--color-bg`, 3:1.
- Marked project (`.claude/directive-sync.json` with a literal `"house_style": true`): the token is
  required; the count reads `11/11`.
- Unmarked: measured only when a tokens file declares it; otherwise `9/9` and one line saying so. A
  sync file that is not valid JSON counts as unmarked.

**One declaration per measured token, in `#hex`.** A non-hex override, or a second different hex
under `[data-theme]` or `prefers-color-scheme`, is refused.
- Themes: one tokens file per theme, each a **complete** palette, every one listed: repeated
  `--tokens <file>`, `CHECK_CONTRAST_TOKENS`, or `CANDIDATES` at the top of the script.
- A listed file that does not exist fails the run.
- Nothing listed: the script checks `styles/tokens.css` or `css/tokens.css`. Neither: a notice in a
  fresh repo, a failure in a repo with other CSS.

**Where measured tokens must live:** in a **`:root` rule at the top level of the file**, never in a
media query, cascade layer, `[data-theme]` block or other selector. Tokens no pair measures may live
anywhere.

**Refused outright:**
- a measured token outside a top-level `:root`;
- any at-rule but `@media`, `@supports`, `@layer`, `@container`, `@scope`, `@font-face`,
  `@keyframes` and `@charset`. That covers `@import`, `@use`, `@forward`, a default `@namespace` and
  every new at-rule until someone checks that it cannot change what a top-level `:root` means;
- an `@property` registration of a *measured* token;
- a backslash escape outside a string: **spell identifiers plainly**;
- an HTML comment delimiter (`<!--` / `-->`);
- a custom property whose value is a `{ }` block;
- a custom-property name outside `[A-Za-z0-9_-]`: **plain ASCII**;
- a non-UTF-8 `@charset`, unless the file starts with a UTF-8 BOM;
- an unterminated string or comment, or an unbalanced bracket.

Keep `styles/tokens.css` self-contained.
