# Repo Map — how it is built and what the suite covers

Internal. Read before changing `docs/site/logical-map.html`, `docs/site/logical-map.js`,
`.github/scripts/build-logical-map.js`, or `.github/scripts/check-repo-map-ui.js`.

## What the map is (owner ruling, 2026-10-05)

A **lifecycle flow**: *Publish → Bootstrap → Session start → Build → PR & review → Merge & deploy → Upkeep*, with the
vendors as a last column. Every exported file sits in exactly one stage, where it first acts. The arrows are the
connections that DO something, drawn at rest, **derived + checked**, never a hand-kept list.

## The evidence rule

A connection is drawn only if the files say so.
- Each declared connection names which end carries the reference (`a` by default, `b` where the flow runs opposite).
  The build looks for the other file's NAME in that file's text: path, unique basename, `/command`, agent or skill
  name, `actions/<x>`, a workflow's `name:`, or an alias in the generator. The first matching line is stored (file and
  text, no line number) and shown in the side panel, cut around the name past 180 characters.
- Code is preferred to comments. A **negated** mention before the name in the same clause never counts.
- Declare the evidence on the side that performs the connection.
- **Every ACTIVE connection must carry a quote** (owner ruling, 2026-10-05): publishes, copies, adds when needed,
  installs, hands off, runs, fills in, checks, retires, re-syncs. A SPECIFIC phrase from the instruction that makes it
  happen, on the name's line or in the same paragraph. Reword that instruction and the build fails. Passive kinds
  (governs, details in, imports, explains) need only the mention.
- To choose a quote: `node .github/scripts/build-logical-map.js --candidates`.
- Evidence cannot prove the KIND; a reviewer does. When many connections change at once, re-read them all against
  their sources, for passing mentions and wrong actors.
- **The arrow starts at the actor.** A check that acts later than what it checks is linked from the rule that requires
  it. A **set** is drawn whole or not at all.
- **Derived, never declared** (declaring one fails the build): a workflow's `uses: ./.github/actions/<x>`; a
  `workflow_run` watcher and what it watches; every shipped script a workflow or composite runs; every shipped
  `package.json` a step installs; the scripts the plugin's hooks run; everything the plugin installs; everything
  `cmd refresh repo` re-syncs (its Phase 2 path table); every vendor socket in `EXPORTS.json` → `externals`.
- The manifest and the map files are never evidence.

## Start to finish

- Every box is reachable from the first stage by following arrows; the build names one that is not.
- A **copied** template must arrive by a *copies* arrow (or be *retired*); fill-in artifacts are exempt.
- Only the **re-sync** kind may point backwards or stay in its own column; the trace does not follow it.
- A file that invokes, enables or configures a vendor is its socket; a passing mention is not. Several sockets in one
  box make one arrow listing them all.

## Layout

Computed by the generator. Columns are stages; within one, boxes are ordered by repeated barycenter sweeps. A
connection that skips columns reserves a slot in each. Same-column links and the re-sync loop travel in the gutters.
**Boxes cannot be dragged.**

## What the suite asserts

Run in the `Repo Map UI` job of `qa.yml` against the rendered page:

- every box and every connection in the data is rendered, in its stage column
- every connection is visibly drawn at rest
- **no connection crosses a box it does not connect**, measured on the rendered SVG path, and no two boxes overlap
- the trace for **every** box equals an independent walk of the same data
- panel links move the trace; Escape and a second click clear it
- search marks matches, and Enter traces the first and brings it into view
- every toggle (exports only, hide vendors, each kind in the legend) hides and **reverses**
- input surface: scroll pans on both axes without zooming, ctrl/pinch zooms, the zoom buttons, fit, canvas drag pans
  without selecting text, a drag that starts on a box pans without selecting it, middle-drag, arrow keys, Tab + Enter
  on a box, two-finger touch pinch, two-finger drag, one-finger touch pan; search finds a file inside a group box
- at phone width the page does not scroll sideways, the panel stays on screen, and a search result is revealed above
  the bottom-sheet panel
- no console or page errors

A new assertion is proven able to fail before it ships.

## Sandbox ceiling

The record `test.md` → *Sandboxed local runs* asks for is in `docs/internal/local-gate.md` → *Local gate — CI scripts
(this repo)*. The measurements behind it:

- `templates/scripts/browser-ladder.js`, run as `node <that path> chromium` from `templates/ui-tests`: **LAUNCHES**
  (2026-08-26, 2026-09-05, 2026-10-08 with Playwright 1.64.0). It may install, and prunes `/opt/pw-browsers`; use it to
  re-derive the record, and `TIME-SENSITIVE.md`'s check, which installs nothing, to confirm it.
- `check-repo-map-ui.js` passes, all cases, exit 0: the map loads no external resource and the suite drives chromium.
  A local failure here is evidence about the map, not the environment.

Re-derive the record when chromium stops **launching** here (presence is not usability), when the suite's **browser
matrix or runner changes** (not preinstalled is not unavailable: attempt the install), or when the map gains **any
external resource**.

## Retired

The class view with draggable frames (2026-10-05) and the physical-folders view (2026-07-21).
