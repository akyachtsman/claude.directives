# Design Standard

**One house style binds every project**: familiar, universal controls and icons; never a
custom design (section 1). Each group, here and in the files this one names, gives ONE way, from conventions people know (Gmail, Drive, iOS, Windows,
Material, Apple HIG).
- **Building a screen:** do what its group says, with the shared component it names
  (→ *Tokens & components*). Never a second one beside it.
- **No group fits:** never invent. Ask the user in product terms, record the answer as a
  ruling in the project's `CLAUDE.md`, and message it to claude.directives to join the standard.
- **A project departs** only by a named exception (`.main/REPO_RULES.md` section 8).
- **Known gaps:** the project's own `DESIGN-GAPS.md` at the repo root, one line per screen
  and group with its file. A change touching a listed screen fixes it and deletes the line,
  or says in the PR why not and keeps the line.

## Establishing your project's look
The house style, on one approved **reference page** every other page matches. Palette and fonts
(tokens only) change only by the user's ruling. Read `.main/design/LOOK_AND_COLOURS.md` before
establishing or moving a look, or changing a token.

## Which part to read
| Building or changing | Read |
| --- | --- |
| Any screen | This file |
| Cards and grids (5), lists and tables (6), archive and restore (7), empty states (15), search, filter and sort (16) | `.main/design/CARDS_AND_LISTS.md` |
| Delete permanently (8), confirmations (9), pop-ups (10), pages and Back (11), forms (12), upload (13) | `.main/design/DIALOGS_PAGES_FORMS.md` |
| The look, a token or a colour pair, charts, diagrams | `.main/design/LOOK_AND_COLOURS.md` |

## Tokens & components (the consistency contract)
- **`styles/tokens.css`:** brand primitives as custom properties (`--color-*`, `--font-*`,
  `--space-*`, `--radius-*`, `--shadow-*`). Every rule uses `var(--…)`; no hardcoded value.
  A token means what its name says. House font: Inter where loaded, else `--font-sans`
  falls back to the platform UI font; the shared files load no outside font.
- **`styles/components.css`:** the page base (canvas, text, font, headings, links),
  `.link-action` (Back, Clear filters, any standalone link), buttons (`.btn`,
  `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-delete`), card with `.card-open`
  and corner actions, the Add card, a self-scrolling table (`.th-sort`, `.row-open`,
  `.row-actions`), field and label, checkbox, status pill and tag, empty state, dialog
  shell, Archived (N) pop-over, ⋮ menu, type-ahead list (`.list-pop`), upload box, inline
  message, toast, segmented control, section header, search box and toolbar (`.search`,
  `.toolbar`, `.toolbar-add`), page box (`.page`).
- A screen never adds its own button, card, pill or dialog class; a size or layout need is
  a modifier on the shared one, in the project's own stylesheet
  loaded after it; page code in its own script.
- **Never edit `styles/components.css` or `styles/components.js`:** house files, kept
  current by `cmd refresh repo`.
- **The marker:** `.claude/directive-sync.json` → `"house_style": true` = the components
  and script verbatim, `tokens.css` declaring every house token name with the project's
  values. `cmd new repo`, `cmd design intake` and the move write it. Marked: `cmd refresh repo`
  keeps them current (exact; tokens by name) and the contrast guardrail measures every
  house pair. Unmarked: nothing compares them.
- **`styles/components.js`:** ONE shared script, plain JS, no build, loaded with
  `<script src="styles/components.js" defer>`, called as `House.*` on `DOMContentLoaded`:
  confirmation dialog, archived pop-over, ⋮ menu, empty state, inline message, icon set,
  table comparator, segmented-control keys, dialog focus, `aria-disabled` guard; its
  header lists them by section. A screen calls it, never writes its own.
- Every generator uses this project's `tokens.css` and `components.css`; never a parallel system.

## Stack
Plain HTML, CSS, vanilla JS on GitHub Pages, no build by default; owned by
`global.md` → *Hosting & Deployment*. A utility library (Tailwind) needs the CI-build
opt-in; replacing `tokens.css`/`components.css` with one is a further decision of the user.

## 1. Principles
1. **Familiar over clever.** The control and icon a person already knows (paperclip to
   attach, trash can to delete, up-arrow cloud and **Choose file** to upload). Never a new
   look for a known job.
2. **One job, one look, everywhere.** Same act: same word, icon, place and confirmation on
   every screen.
3. **Simple, elegant, calm.** A screen shows the minimum a person needs; details live in the
   opened view.
4. **Safe by default.** Nothing irreversible on one press. A reversible act is always
   undoable from where the person expects.
5. **Never lose the person.** After any button in a window finishes or is cancelled, the
   person is back in that window. Back returns to where they were, scroll position included.
6. **Never hide information the user relied on**; **never truncate a label**: wrap it.
   Whatever expands shows a clear control that collapses it again.
7. **Say what happened, in plain words** (section 18).

## 2. Words: one verb per act
| Act | Say | Never say for this act |
|---|---|---|
| Put something away, recoverably | **Archive** | Remove, Delete, Deactivate, Retire, Hide, ✕ |
| Bring an archived thing back | **Restore** | Unarchive, Reactivate, Activate, Undo |
| Destroy for good (rare) | **Delete permanently** | Remove, Archive |
| A one-way archive (only by the user's ruling) | **Permanently archive** | Archive, Retire, Delete |
| Take an assignment off (access, a group member, an attachment not yet saved); nothing is lost | **Remove** | Delete, Archive |
| Create a new thing | **Add** *thing* (`+ Add item`) | New, Create, ＋ alone; **Create** only where the product already names the act so |
| Keep the changes in a form | **Save** | OK, Done, Apply, Submit |
| Leave a dialog without changing anything | **Cancel** | Close (when changes are discarded), No |
| Leave a read-only dialog | **Close** | Cancel, OK |
| Withdraw an invitation | **Revoke invite** | Delete, Cancel |

- Button label: a verb, plus the thing when it helps (**Save**, **Send invitation**,
  **Archive document**).
- Busy label: the same verb in -ing form with one "…" character (**Saving…**,
  **Uploading…**, **Archiving…**).
- The product's own nouns come from the project's `CLAUDE.md`. A translated screen sends
  every word above through the project's dictionary.

## 3. Icons: one icon per act
Action icons: **one line-icon set** (Lucide shapes), drawn by one shared icon helper. An act
needing an icon the set lacks: add that Lucide shape to the set, never draw one inline.
Emoji: decoration and content only, never an action's icon.

| Act | Icon | Notes |
|---|---|---|
| Add | `+` followed by a word (`+ Add row`) | plain ASCII plus; never `＋` alone |
| Edit / rename | pencil | |
| Archive | archive box | never ✕, ×, a cabinet or a parcel |
| Restore | text button **Restore** | |
| Delete permanently | trash can | only where the act really destroys |
| Close a dialog / remove a chip or an unsaved attachment | × | top-right of a dialog; right of a chip |
| More actions | ⋮ (vertical ellipsis) | opens a menu; use when a card or row has 3+ actions |
| Upload | cloud or tray with an up arrow, beside a **Choose file** button | section 13 |
| Attach (small composer) | paperclip | |
| Photo | camera, with the word **Photo** | |
| Download | down arrow into a tray | |
| Search | magnifying glass inside the field | |
| Lock: "you cannot change this" | padlock | that meaning only, apart from the lock toggle below; a permission note ("Only a manager can see …") is words |
| Lock toggle: lock or unlock a thing the person may change | padlock (`lock`) while locked, open padlock (`lock-open`) while unlocked | one button with `aria-pressed` (pressed = locked); its `aria-label` and `title` name the act ("Lock price") |
| Favourite | star, outline / filled | |
| Reorder by dragging | ⋮⋮ grip | |
| Sort direction | ▲ ascending / ▼ descending | |
| Back | ← | section 11 |
| Undo / Redo | curved arrow back (`undo`) / forward (`redo`) | a product-wide undo only (section 19) |

**Every icon-only button has both `aria-label` and `title`** naming the act and the thing
("Archive Walk-in fridge").

## 4. Buttons
Three kinds only:

| Kind | Look | Use |
|---|---|---|
| **Primary** (`.btn-primary`) | filled accent, on-accent text | the one main act of the view or dialog: at most ONE per view and ONE per dialog |
| **Secondary** (`.btn` / `.btn-secondary`) | surface with a grey border | every other act, including Cancel |
| **Destructive** (`.btn-danger`) | red text and red border | archive, revoke, delete |

The filled red **`.btn-delete`** is only the final button of a Delete permanently or
Permanently archive confirmation.
- Placement: end of the row the act applies to; right-aligned in toolbars, dialog footers
  and forms.
- Size: → *Cross-platform & responsive*. Full-width only on a
  phone-width sign-in form.
- **Every press answers at once:** within 100 ms, before any request or work starts, on
  everything pressable (button, icon button, link, card, row, tab, menu item, switch),
  by touch, mouse and keyboard. The screen never stands still after a press.
  - **Pressed look:** it sinks in while held. The house draws it; a control outside the
    house set gets the same, drawn with an inner shadow, never `transform`, `translate`,
    `scale` or `filter` (they move the press area, and the press is lost).
  - **The act finishes at once:** its result is the answer.
  - **The act waits** (a request, a file, a long calculation): *While working*, set as the
    handler's first step, before anything it waits for. Work that freezes the page starts
    only after the busy look is painted.
  - **It opens a page or view:** that view, or its "Loading…" (section 17), shows at once.
  - **A switch** moves at once, and moves back with an error if the change fails.
- **While working:** natively `disabled` and still pressed in, showing its busy label until
  the answer arrives (`House.busy`); an icon-only button shows "…" and carries the busy label
  in its `aria-label` and `title`. On error, enabled again with its label, and the error
  beside it (section 18).
- **No answer comes:** one time limit per app, 30 seconds, set once in its shared request
  code, never per button; longer only for slow work (an upload, an AI run). An act that
  finishes at once has none. At the limit the button is enabled again, and the message beside
  it says no answer came and, where repeating the act could do it twice, to check first
  whether it was done. An answer that arrives later still updates the screen.
  Pressing again after the act did go through says it is done, never that it already exists
  or that somebody else changed it.
- A button this person can never press is not shown. One that will become pressable stays
  focusable with `aria-disabled="true"` and says why in its `title` and, when pressed, in an
  inline message. `aria-disabled` alone stops nothing: the shared script cancels its
  click, Enter and Space. A link is never shown disabled.

## 14. Status pills and colours
A status is always **words in a pill**, never colour alone. One meaning per colour across
the product, each from its own token pair in `tokens.css`:

| Colour | Means | Examples |
|---|---|---|
| **Green** (`--color-success`) | good, done, approved, active, paid | Verified, Signed, Paid |
| **Amber** (`--color-warning`) | waiting, needs attention soon | Awaiting approval, Expiring soon, Due |
| **Red** (`--color-danger`) | problem, refused, failed, overdue | Rejected, Payment failed, Action needed |
| **Grey** (`--color-neutral`) | not started, inactive, archived | Not uploaded, Draft, Archived |
| **Blue** (`--color-info`) | information, neutral selection | Info, the active tab |
| **Purple** (`--color-expired`) | **Expired** only | Expired |

- Kinds of things (a post type, a shift, a tier) are **tags**, not statuses: neutral or
  their own tag colours, never the status colours.
- Pills: fully rounded, 11–12 px, sentence case. At that size each pill's text needs 4.5:1
  on its own background (→ *Accessibility*).

## 17. Loading and busy
- **Loading a list or page:** "Loading…" (or a grey placeholder shape) where the content
  will appear, never a blank area.
- **A press:** section 4, *Every press answers at once* and *While working*.
- **A full-screen spinner** only for acts that must not be interrupted (signing in,
  reading a long document). Uploads use the upload box's own progress.
- A wait over about 10 s says what it is doing ("Reading the invoice…").

## 18. Messages: success, errors, warnings
- **Success:** a short past-tense toast naming the thing ("Document saved."), disappearing
  by itself, announced politely.
- **Errors:** **next to what failed** (under the field, under the upload box, in the
  dialog), red, `role="alert"`, staying until the person acts. A toast alone is not enough;
  a toast that does carry an error is red, stays longer the longer it is, and is announced.
- **Error wording:** what happened, then what to do, in plain words. Never a code, never a
  control the product lacks. "That file is larger than 10 MB. Choose a smaller file."
- **Warnings before an act:** in the confirmation dialog (section 9), never after it.
- **Announcements and banners** (new version, maintenance, lockdown): full-width bars at
  the top of the content, in the flow, never floating over controls.
- The product sends no automatic message to a person that nobody asked for.
- One shared helper writes a message next to what it is about; a screen never writes its own.

## 19. Undo
- A product-wide undo, where a project has one, covers the person's last quick act
  (posting, ticking a task, adding an entry).
- Undo and redo sit inside the screen they act on, never in the app's top bar.
- Archive is undone by **Restore** from **Archived (N)** (section 7), not by undo.

## 20. A screen left open
A screen showing data another person or device can change updates itself, with no refresh and no
press: about a second after the save, a minute at most.
What a scheduled job writes counts as a save; live outside data (prices, news, weather) keeps its
own pace.
- **One piece of update code per app,** as small as it can be, used by all its screens and windows; none
  has update code, a timer or a listener of its own. Each app has its own piece, never another app's.
  The app listens for changes its database pushes, and one check a minute catches a lost one. A
  database that cannot push: the check alone.
- **Each screen names the data it shows** to that piece, data a database function reads for
  it included. A change that adds a screen, or data to one, updates the names in the same PR.
- **The signal names which data changed,** never a value or a person. The screen reads the data
  itself, with the rights of the person signed in.
- **Never under the person's hands:** the update waits while a press is held or working, a form or
  a question is open, or something typed or marked is not saved; then it comes at once. One of
  these begins during the read: drop the answer and read again after.
- **Nothing jumps:** what is chosen, open, scrolled to or in focus stays, and so does a message
  beside a control (section 18). "Loading…" never replaces what is shown.
- **The person's own request goes first:** an update never delays, restarts or overwrites it.
- **A failed read changes nothing on the screen** and is tried again until it succeeds. An answer
  from the device's offline copy is a failed read. An answer that the person's access has ended is
  not: what they may no longer see leaves the screen at once, a form or a question open or not.
- **A change that lands during a read** is read again after it.
- **An update only reads;** it never saves.
- **Every act finds its row by its id,** Undo included, never by its place in the list.

Two people saving the same thing: `.main/SAME_MOMENT_CONFLICTS.md`. The test:
`.main/testing/UI_TESTS.md` → *Required UI scenario patterns*.

## Script loading
An inline `<script>` binding listeners goes at the end of `<body>`, or wraps its bindings
in `DOMContentLoaded` (with a `document.readyState` fast-path).

## Cross-platform & responsive
Every UI works on desktop, tablet and phone; design responsive-first:
- **Fluid layout:** content reflows from phone to desktop. Every screen fits a 1440×900
  laptop and works at phone width (390 px); the page never scrolls sideways.
- **A frame keeps its size:** a screen, panel, card or pop-up keeps its width whatever it
  holds; only the part that changed (the message, the list) grows or shrinks inside it. Its
  width comes from the window or the person's own act (folding a panel, turning a phone),
  never from a tab, tick box, message, loading line or empty list. That width is no more than
  its content needs, on a wide screen too. A centred block capped by
  `max-width` also gets `width: 100%`. Proof: the project's own scenario asserts the frame's left and
  right edges are unchanged after each state change.
- **Touch and pointer:** every action works by tap, click and keyboard. **No hover-only
  states or controls**; pair every `:hover` with a tap or focus equivalent.
- **By touch:** targets min **44×44px**, fields min **48px** high, field text **never below
  16px** (prevents iOS zoom on focus).
- **With a mouse** (`(hover: hover) and (pointer: fine)`), compact: buttons and fields
  **30px** high, field text **14px**, a list row on one line where the width allows.
- Both: checkboxes min **24×24px**; min **8px** between adjacent targets. A link inside a
  sentence is exempt; a standalone action link is `.link-action`.
- These sizes are tokens in `tokens.css`; a screen never sets its own. An existing screen
  is tightened when it is next changed.

### iPhone and iPad
Every design works on iPhone and iPad (WebKit, whatever the browser):
- **Lists that pop up scroll by finger and fit the screen.** Every pop-over, ⋮ menu,
  type-ahead list and dialog fits the visible screen; a longer list scrolls inside itself.
  House: pop-overs `position: fixed`, placed by the shared fit; they and the dialog body
  `overscroll-behavior: contain`.
- **A scrolling box in the page's own flow never uses `overscroll-behavior: contain`**, only
  `overscroll-behavior-x`: containing both directions stops the mouse wheel over the box.
- **Picking from a fixed list is a native `<select>`**: on a phone it opens the phone's
  own picker, which always fits and scrolls. Choices filtered by typing use the house
  type-ahead list (`.list-pop`, section 16), never a list a screen builds itself.
- **Heights tied to the screen use `dvh`**, after a `vh` fallback (`max-height: 88vh;
  max-height: 88dvh`).
- **The on-screen keyboard shrinks the screen; the layout does not move.** A pop-over
  opened from a field is placed inside `window.visualViewport` (the part not under the
  keyboard) and re-placed when it changes.
- **Never lock scrolling by cancelling `touchmove`**; never `touch-action: none` on
  anything that scrolls. Behind an open dialog the house sets `overflow: hidden` on the page.
- **Clear of the notch and the home bar.** Anything fixed to an edge (toast, bottom bar)
  adds `env(safe-area-inset-*)` (the house toast and `.page` already do); a page opts in
  to full screen with `viewport-fit=cover`.
- **Never stop zooming.** Viewport meta `width=device-width, initial-scale=1` (plus
  `viewport-fit=cover` where wanted), never `maximum-scale=1` or `user-scalable=no`; the
  16px input font stops zoom on focus.
- **Proof:** the UI kit's `iphone` project runs every scenario in WebKit at iPhone size;
  DISMISS checks every overlay fits and scrolls (`.main/testing/UI_TESTS.md` → *UI coverage gates*); an
  overlay opened by typing gets it from the project's own scenario.

## Accessibility
Non-negotiable, whatever the palette:
- **WCAG AA contrast:** normal text ≥ 4.5:1, large text and icons ≥ 3.0:1. Large =
  ≥ 18.66px bold or ≥ 24px; anything smaller needs 4.5.
- **A control's edge** is ≥ 3.0:1 against its surroundings (WCAG 1.4.11) wherever the
  edge shows the control is there: a field, a secondary button, a segmented group, the
  Add card, an upload box. The house draws every such edge in `--color-border-input`.
  `--color-border` is for an edge nothing depends on: a card (its title says what it is),
  a tag, a pop-over, a divider.
- **Every menu and pop-over closes on Esc or a press outside it.** Every control that opens or
  expands something carries `aria-expanded`.
- Visible keyboard focus on everything pressable: pair `:hover` with `:focus-visible`.
- Honor `prefers-reduced-motion`.
- Status is never conveyed by colour alone.
- `textContent` for DOM text from any backend or user input, never `innerHTML`
  (`.main/CODE_RULES.md` section 3). Never HTML-escape what goes into `textContent`, a
  `title`, a field's value or a dialog; escape only for `innerHTML`. QA fails the other
  (the escape-sink guard).

A changed token, or a `components.css` change drawing a new colour pair: run
`.github/scripts/check-contrast.js` (it needs .github/scripts/package.json beside it) and the checks by
hand in `.main/design/LOOK_AND_COLOURS.md` → *Contrast guardrail*.

## Motion
Short, calm transitions (≈0.15s ease). No bounce, spin, flash or heavy keyframes;
`prefers-reduced-motion` honored (→ *Accessibility*).

## Charts & data display
`.main/design/LOOK_AND_COLOURS.md`, with the native **`dataviz`** skill.

## Diagrams & connectors
`.main/design/LOOK_AND_COLOURS.md`, with the native `artifact-diagramming` skill.
