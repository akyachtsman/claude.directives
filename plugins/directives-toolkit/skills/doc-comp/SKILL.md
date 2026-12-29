---
name: doc-comp
description: "Use whenever asked to compare, diff, redline, or say what changed between two documents, contracts, agreements, versions, drafts or revisions — whether they are files or pasted inline. Produces a side-by-side HTML diff with margin notes on substantive changes."
phase: cross-cutting
---
Produce a self-contained HTML file with a line-by-line side-by-side comparison, delivered by the first path that
fits:
- **A project thread:** attach the HTML file to the reply.
- **Publish it with the `Artifact` tool** (default) and hand the user the returned URL. Load the
  `artifact-design` skill first, and `artifact-capabilities` if the page needs runtime behaviour. Promise no
  "downloadable file" or local path in a web/remote session.
- **Sensitive documents** (marked confidential, a contract under negotiation, personal data): write the HTML file
  and give its path; offer to publish it, and publish only on a yes.
- **No `Artifact` tool in this session**: write the HTML file locally, give its path, and say it opens in any browser.

Reading the inputs:
- Compare only the two documents supplied or clearly identified in the request. One missing or ambiguous: ask
  first. Never substitute or invent source text.
- `.docx` or `.pdf`: the session's `anthropic-skills:docx` / `anthropic-skills:pdf` skill where listed, for text
  extraction only (OCR for a scanned PDF). Never write a tracked-changes `.docx` with them.
- No such skill: extract with what is available and say so under *Uncertainty handling* below.

Layout:
- Left column:  original / baseline document
- Right column: revised / new document
- Columns aligned by section heading, exhibit, schedule, notice, and signature block

Change markup:
- Deletions from original:  black text with strikethrough
- Additions in revised:     red underlined text
- Unchanged text:           default styling, no markup

Annotation rules:
- A brief margin note only when a change has legal or business significance, never for stylistic or formatting-only changes
- Do not omit sections because numbering changed — compare by substance, not numbering

Uncertainty handling:
- Text extraction from either document incomplete or ambiguous: state so explicitly at the top of the output

Default assumption (override only when context clearly indicates otherwise):
- First document provided = original / baseline
- Second document provided = revised / new

This prepares the comparison only: never sign, and never publish it outside the user's account.
