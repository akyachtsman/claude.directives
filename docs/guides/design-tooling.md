# Design tooling — generators & MCP wiring

The house design standard is `directives/design.md`. The generators below are for importing a palette when the owner
rules a project gets its own. Browser-only.

## Generators
- **`frontend-design` (Anthropic skill)** — the primary author. In-session, no
  server or key; installed by the environment setup script
  (`scripts/install-toolkit.sh`). Steer it explicitly: *"plain semantic HTML/CSS,
  no framework, reference `styles/tokens.css` and `styles/components.css`, add
  no new classes."* It reads attached images, so it
  also covers the image-import path.
- **Google Stitch (optional, visual generator)** — generates UI as HTML/CSS from a
  prompt or image. Wire its **remote** MCP into a Claude Code web session (no
  install): add an MCP server with URL `stitch.googleapis.com/mcp` and an
  `X-Goog-Api-Key` header (key from the Stitch app). Never the third-party `npx` Stitch MCPs.
- **Figma (optional)** — only if you design visually in Figma. For plain-HTML
  output use a *descriptive* Figma MCP (returns structure as JSON; Claude authors
  the markup); the official Figma codegen MCP is React/Tailwind-biased.

## The flow
`cmd design intake` (called by `cmd kickoff`): **adopt** the house `styles/tokens.css` +
`styles/components.css` (or, by owner ruling, **import** a palette into their
values) → build a reference page → **look-gate**
(sign off on the reference page) → `cmd sdd loop` **builds the rest** against the
contract. Re-run `cmd design intake` to re-theme when the owner rules one.

## Accessibility guardrail
`templates/scripts/check-contrast.js` (copied into each project's
`.github/scripts/`, run from its `qa.yml`) checks a fixed list of
foreground/background token pairs in `styles/tokens.css` (or `css/tokens.css`, or
whatever `--tokens <file>` names) and fails CI if one is
below WCAG AA. No CSS at all: a notice. CSS but no tokens file: a hard failure. A token with an alpha channel: refused.

It is a **floor, not a coverage report**: read the pair list against your own token roles before trusting the count
(`directives/design.md` → *Accessibility*).
