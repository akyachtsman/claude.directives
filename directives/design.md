# Design Standard

**One house style binds every project**: familiar, universal controls and icons; never a
custom design (section 1). Each group below gives ONE way, from conventions people know (Gmail, Drive, iOS, Windows,
Material, Apple HIG).
- **Building a screen:** do what its group says, with the shared component it names
  (→ *Tokens & components*). Never a second one beside it.
- **No group fits:** never invent. Ask the user in product terms, record the answer as a
  ruling in the project's `CLAUDE.md`, and message it to claude.directives to join the standard.
- **A project ruling disagrees:** it wins in that project; tell the user, so this file is
  corrected or the exception recorded here.
- **Known gaps:** the project's own `DESIGN-GAPS.md` at the repo root, one line per screen
  and group with its file. A change touching a listed screen fixes it and deletes the line,
  or says in the PR why not and keeps the line.

## Establishing your project's look
- New project: `/new-repo` copies `templates/styles/` (`tokens.css`, `components.css`,
  `components.js`) into `styles/`; `/design-intake` (`/kickoff` calls it) builds one
  approved **reference page**; every other page matches it.
- **An existing project** moves once, by the user's ruling, with `/design-intake` step 1c,
  *Move an existing project*, never at refresh. Three changes:
  1. **Make room, no visible change:** rename every own class under a house name
     (`.btn`, `.card`, `.input`, …) to `legacy-<name>` in CSS, HTML and JS; add the house
     `styles/components.css` verbatim, loaded before the project's sheets, and
     `styles/components.js` beside it (loaded by each screen as it moves);
     `styles/tokens.css` declares every house token name; list every unmoved screen in
     `DESIGN-GAPS.md`; mark the project (→ *Tokens & components*). Proof: before/after
     screenshots of every screen.
  2. **Move the screens**, one or a few per change: house components and patterns,
     `legacy-` classes dropped, `DESIGN-GAPS.md` lines deleted.
  3. **Finish:** no `legacy-` class left: delete the legacy stylesheet and the empty
     `DESIGN-GAPS.md`.
- **Palette or fonts** (tokens only) change only by the user's ruling. `/design-intake`
  imports the look from an image or screenshot (default, `frontend-design` skill), Stitch
  HTML via Stitch's remote MCP, or Figma variables via a Figma MCP. Components, words,
  icons and patterns never change with the palette. Several themes: each theme's tokens
  complete. Setup: `docs/guides/design-tooling.md`.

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
  a modifier on the shared one, in the project's own stylesheet (e.g. `styles/project.css`)
  loaded after it; page code in its own script.
- **Never edit `styles/components.css` or `styles/components.js`:** house files, kept
  current by `/refresh-repo`.
- **The marker:** `.claude/directive-sync.json` → `"house_style": true` = the components
  and script verbatim, `tokens.css` declaring every house token name with the project's
  values. `/new-repo`, `/design-intake` and the move write it. Marked: `/refresh-repo`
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
3. **Simple, elegant, calm.** Cards show the essentials; details live in the opened view.
4. **Safe by default.** Nothing irreversible on one press. A reversible act is always
   undoable from where the person expects.
5. **Never lose the person.** After any button in a window finishes or is cancelled, the
   person is back in that window. Back returns to where they were, scroll position included.
6. **Never hide information the user relied on**; **never truncate a label**: wrap it.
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
- Size: at least 44×44 px (→ *Cross-platform & responsive*). Full-width only on a
  phone-width sign-in form.
- **While working:** natively `disabled`, showing its busy label until the answer
  arrives; on error, enabled again with its label.
- A button this person can never press is not shown. One that will become pressable stays
  focusable with `aria-disabled="true"` and says why in its `title` and, when pressed, in an
  inline message. `aria-disabled` alone stops nothing: the shared script cancels its
  click, Enter and Space. A link is never shown disabled.

## 5. Cards and grids
- **The whole card opens it:** one press anywhere. A card with no actions of its own may
  itself be a native `<button>` or link, never an element given `role="button"`. A card
  WITH actions is a plain container: its title is the opening `<button>` (or link),
  stretched over the card with a `::after` overlay; the action buttons sit above that
  overlay. Never a button inside a button; an action's press never opens the card.
- **A card shows the essentials only:** name, one line of context (type, person, date),
  status pill. Everything else is in the opened view.
- **Card actions** (besides opening): at most two icon buttons in the **top-right
  corner**, left to right **Edit**, then **Archive**. Three or more: one ⋮ menu there
  instead. Never actions above the card, never hover-only (they must show on a phone).
- **The ⋮ menu** (`.menu-btn`, `.menu-pop`, `.menu-item`) is a disclosure, not an ARIA
  menu: a native `<button aria-label="More actions">` with `aria-expanded` and
  `aria-controls` opens a pop-over of native buttons, one per action, same order (Edit,
  Archive, then the rest). Opening focuses the first action; Tab moves through them; Esc
  or a press outside closes it; Esc returns focus to ⋮. It stays inside the window by the
  same shared fit as Archived (N) (section 7).
- **The Add card**, where a grid offers adding, is the LAST card: dashed border, `+` and
  **Add** *thing*.
- Grids: 3 columns on a laptop (1200px and wider), 2 on a tablet, 1 on a phone (below
  700px). `.grid` sets exactly these.
- **Names wrap; never cut with "…"** or a line clamp. A picture preview in a card may be
  clipped; its name may not.
- Things of one kind (every document, every form) use ONE card design across the project.

## 6. Lists and tables
- A row opens its detail page through its name: the name cell holds the opening link (or
  button), `.row-open`, a 44px target keyboard users reach with Tab. A press elsewhere on
  the row may open it too. Extra actions sit in the row's last cell (`.row-actions`), as
  on a card: at most two icon buttons (Edit, then Archive); three or more: one ⋮ menu.
  An action's press never opens the row. Never give the `<tr>` a button or link role.
- **Sortable columns:** a native `<button>` in each sortable header cell sorts it (keyboard
  reachable), shows " ▲" or " ▼" after a space; the header cell carries `aria-sort`. One
  shared comparator sorts every table, blanks last.
- **A table wider than the screen scrolls inside its own box** with a visible scroll bar;
  the page never scrolls sideways.
- The header row stays visible on vertical scroll.
- An editable grid (spreadsheet-style table) saves as you type (section 12).

## 7. Archive and restore: the one pattern
Every screen, for anything a person can put away and get back:
1. **The control:** the archive-box icon button on the card or row (section 5),
   **Archive** in the ⋮ menu, or a destructive **Archive** button in the opened view.
   Never ✕ or × (those mean *close*).
2. **Confirmation:** the shared confirmation dialog (section 9). Title "Archive *name*?",
   one sentence saying where it can be restored from, buttons **Cancel** and **Archive**.
3. **After archiving:** the item leaves the list; a toast says "*Name* archived." Cancel or
   a backdrop press returns to the window the person was in.
4. **Where archived things live:** an **Archived (N)** button (archive icon, then the
   words) opening a pop-over listing what is archived, so the list never pushes the page
   down. Hidden when N is 0; shown only to people allowed to restore. It sits with the
   list's own tools, or under the grid where the list has none. One shared renderer draws
   every Archived (N); a screen never builds its own markup.
   **The pop-over always stays inside the visible window:** never under a sidebar, never
   past a card's edge. It moves sideways and opens upward where the room is; a long list
   scrolls inside it. Esc or a press outside closes it; Esc returns focus to the Archived
   (N) button, which carries `aria-expanded`. One shared fit does this for every Archived
   (N) on every page.
5. **Each archived row:** the item's full name, wrapped, never cut (with when and by whom
   it was archived, if useful) on the left; a secondary **Restore** button on the right.
   Restore needs no confirmation: it puts the item back and toasts "*Name* restored."
6. **Nothing that says "can be restored" may be unrestorable.** A screen with no Archived
   (N) button promises no recovery in its dialog.
7. **Reasons:** archiving asks for none, unless the user rules one is needed for a
   specific record.
8. **Exceptions are the user's rulings, not choices:** a one-way **Permanently archive**
   has no restore and says so before it happens; a thing held by someone else shows the
   padlock instead of the archive icon.
9. **People** (staff, members) follow the same pattern: the menu says **Archive**;
   archived people are in **Archived (N)**, not behind a "Show archived" switch.

## 8. Delete permanently
- Only for things truly destroyed, never coming back.
- Trash-can icon, or **Delete permanently** in the ⋮ menu.
- Always confirmed in the shared dialog with "This cannot be undone." and a filled red
  **Delete permanently** button. Default focus on Cancel.

## 9. Confirmations
- **One dialog for every confirmation**: the shared confirmation dialog, loaded by every
  page, never copied into one. Three forms: yes / no; typed text, or nothing on Cancel; a
  notice with one **Close** button. Disable the asking control while the question is
  open; re-check anything that may have changed once the answer comes back.
- **No native `confirm()`, `alert()` or `prompt()` anywhere.** Every project's QA fails one
  (the native-dialog guard, `docs/standards/cicd-setup.md` → *Step 2*).
- Ask only when the act loses something or is hard to reverse (archive, delete, revoke,
  send to everyone, lock down). Never confirm Restore, Save or Cancel.
- Title: a question naming the act and the thing ("Archive Walk-in fridge?"). Body: one or
  two sentences: what happens, and how to undo it (or that it cannot be undone).
- Buttons: **Cancel** (secondary), then the act's verb (destructive or primary),
  right-aligned.
- Renaming, naming and typing a link: a small dialog with a labelled field, never `prompt()`.

## 10. Pop-ups (dialogs)
- **Small pop-ups over big forms:** a dialog is one short task (confirm, rename, set a
  date, add an attachment). Many fields or a long list: its own page (section 11).
- **One dialog shell for every page** (`.dialog` in `components.css`).
- **Header:** title left, × right (`aria-label="Close"`).
- **Semantics and focus:** a native `<dialog>` opened with `showModal()`, or `role="dialog"`
  with `aria-modal="true"`, labelled by its title (`aria-labelledby`). Opening focuses: the
  first field; else **Cancel** when the act is red (`.btn-danger`, `.btn-delete`), so Enter
  never confirms a delete; else the primary button. Tab stays inside while open.
- **Body:** labelled fields (section 12); scrolls inside the dialog when tall.
- **Footer:** right-aligned, **Cancel** (secondary) left, the primary act right. A
  read-only dialog has one **Close** button.
- **Closing:** ×, Cancel, Esc and a backdrop press all close it, unless it is busy saving
  or holds unsaved typing; then Esc and the backdrop do nothing.
- **Returning:** closing puts the person back in the opening window, focus on the button
  that opened it.
- **Size:** `width: min(<cap>px, 94vw)` and `max-height: 88dvh` (after an `88vh`
  fallback, → *iPhone and iPad*), never a fixed pixel width.
- **Stacking:** one dialog at a time where possible; one opened from another sits above
  it; Esc closes only the top one. Stacking comes from one shared scale of layers, never
  per-dialog z-index values.

## 11. Pages, detail views and Back
- **A detail view is its own page** (a person, a document, a report, a conversation).
- **Exactly one Back control per page:** ← at the top-left (in the top bar, or
  "← *Parent name*" at the top-left of the content), drawn as `.link-action` (a 44px
  target). Always ←, never ‹, never a second Back inside the content.
- **Back returns to the exact place left:** same list, filters and scroll position. The
  phone's back gesture does the same (history entries).
- Tabs and segmented choices (Draw / Type, Live / Archived): one segmented control with
  `role="tablist"` / `role="tab"` / `aria-selected`; the selected one filled in the
  neutral-selection blue (`--color-info-bg`, `--color-info` text; section 14), never the
  brand accent. Each tab is a native `<button role="tab">`, never a `<div>` with the role.
  Tab reaches the selected tab only (`tabindex="0"`, others `-1`); ← and → move to and
  select the previous and next tab, wrapping at the ends; Home and End go to the first and
  last. Where tabs switch content: each content area is a `role="tabpanel"` labelled by
  its tab (`aria-labelledby`), each tab names its panel (`aria-controls`), only the
  selected tab's panel shows (others carry `hidden`). One shared script gives every
  segmented control this behaviour.

## 12. Forms and fields
- **Labels sit above their field, always visible.** A placeholder is only an example ("e.g.
  Walk-in fridge"), never the label. Exception: a search box, labelled by the magnifying
  glass and the placeholder "Search *things*…", plus an `aria-label`.
- **Required fields:** a red `*` after the label, "* required" once per form. Missing
  required fields are named next to the field when Save is pressed, not only in a toast.
- **Locked fields** (the person may not change them): greyed, not focusable, a padlock
  after the label, and one sentence on the form saying who can change them.
- **Read-only values** never editable are plain text, not greyed inputs; never both on one form.
- **Saving:**
  - A **form or dialog**: explicit **Save** (primary) and **Cancel**; nothing stored until Save.
  - A **spreadsheet-style grid**: saves each cell as you type or leave it, like Google
    Sheets, showing a brief "Saved" or the error beside it. No Save button.
  - A **switch** (on/off setting): takes effect when switched, no Save.

## 13. Upload
One upload control wherever a person adds a file:
1. **The box:** a bordered area, upload icon at the top, the words "Drag a file here, or",
   a visible secondary **Choose file** button, one small line naming allowed types and
   size limit ("PDF only, up to 10 MB").
2. **Drag and drop** works on the whole box, highlighted while a file is over it; the
   button opens the device's file picker (camera and photos on a phone).
3. **Accepted types are declared** on the input (`accept`) **and** checked by contents
   where it matters (a PDF is read as a PDF, not trusted by its name).
4. **After choosing:** the file's name (and a photo's thumbnail) shows in the box with a ×
   to remove it before saving.
5. **While uploading:** box and button show **Uploading…** and cannot be pressed again; a
   long upload shows a progress bar.
6. **Refusals:** red text directly under the box, naming the file and why ("menu.docx is
   not a PDF. Save it as a PDF first."). Never only a toast.
7. **Small places** (a message composer, one table row): the paperclip **Attach** button
   instead of the box; photo posts: the camera with the word **Photo**. Same refusal and
   progress rules.
8. **Limits:** 10 MB per file unless a ruling or the storage says otherwise; the control
   states the limit it enforces.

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

## 15. Empty states
- One shared empty-state component (`.empty-state`), centred where the list would be; a
  small variant inside a card or table cell.
- One sentence **"No *things* yet."**, then one sentence on what to do.
- **When the viewer can add one, the empty state carries the Add button itself**
  (`+ Add thing`), not a sentence pointing elsewhere.
- Distinguish **nothing exists**, **nothing matches** ("No items match your search." with
  **Clear search**) and **you cannot see this** ("Only a manager can see …").
- Icon optional; when used, the screen's own icon from the icon set.

## 16. Search, filter and sort
- Toolbar, left to right: **search box**, filters, and at the right end the primary
  **+ Add** *thing* (`.toolbar`, the Add button `.toolbar-add`).
- Search box: `type="search"`, magnifying glass, placeholder "Search *things*…", an
  `aria-label`; filters as you type. It is the shared `.search` wrapper: the icon set's
  magnifying glass, then the `.input`.
- Filters: dropdowns with a visible label, or chips for a small fixed set; a **Clear
  filters** link (`.link-action`) while any is on. A dropdown is a native `<select>`.
- **Choices that filter as you type** (a /command, an @mention, an autocomplete): the house
  type-ahead list. The field is a `role="combobox"`, the list a `.list-pop`
  (`role="listbox"`) of 44px `.list-option`s under it, a heading in `.list-head`, each
  option's hint in `.list-hint`. It fits the screen and scrolls by finger (→ *iPhone and
  iPad*). `House.typeahead(field, list)` binds it: the page fills the list as the text
  changes and listens for `house:pick`; the script opens and places it, moves with ↓ ↑,
  picks with Enter or a tap, closes with Esc or a press outside, and keeps focus (and a
  phone's keyboard) in the field.
- Tables sort by their header (section 6); a sorting card grid uses a "Sort by" dropdown.

## 17. Loading and busy
- **Loading a list or page:** "Loading…" (or a grey placeholder shape) where the content
  will appear, never a blank area.
- **A button's act:** section 4, *While working*.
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
- One shared helper writes a message next to what it is about; a screen never writes its own.

## 19. Undo
- A product-wide undo, where a project has one, covers the person's last quick act
  (posting, ticking a task, adding an entry).
- Archive is undone by **Restore** from **Archived (N)** (section 7), not by undo.

## Script loading
An inline `<script>` binding listeners goes at the end of `<body>`, or wraps its bindings
in `DOMContentLoaded` (with a `document.readyState` fast-path). Binding to an unparsed
element silently kills every later handler (`test.md`'s console-error gate catches it).

## Cross-platform & responsive
Every UI works on desktop, tablet and phone; design responsive-first:
- **Fluid layout:** content reflows from phone to desktop. Every screen fits a 1440×900
  laptop and works at phone width (390 px); the page never scrolls sideways.
- **A frame keeps its size:** a screen, panel, card or pop-up keeps its width whatever it
  holds; only the part that changed (the message, the list) grows or shrinks inside it. Its
  width comes from the window or the person's own act (folding a panel, turning a phone),
  never from a tab, tick box, message, loading line or empty list. A centred block capped by
  `max-width` also gets `width: 100%`: as a grid or flex item it shrinks to its content
  (the house `.page` does). Proof: the project's own scenario asserts the frame's left and
  right edges are unchanged after each state change.
- **Touch and pointer:** every action works by tap, click and keyboard. **No hover-only
  states or controls**; pair every `:hover` with a tap or focus equivalent.
- Targets: tap/click min **44×44px**; checkboxes min **24×24px**; min **8px** between
  adjacent targets. A link inside a sentence is exempt; a standalone action link is
  `.link-action`.
- Inputs: min **48px** high; input font **never below 16px** (prevents iOS zoom on focus).

### iPhone and iPad
Every design works on iPhone and iPad (WebKit, whatever the browser):
- **Lists that pop up scroll by finger and fit the screen.** Every pop-over, ⋮ menu,
  type-ahead list and dialog fits the visible screen; a longer list scrolls inside itself.
  House: pop-overs `position: fixed`, placed by the shared fit; lists and dialog body
  `overscroll-behavior: contain`.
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
  DISMISS checks every overlay fits and scrolls (`test.md` → *UI coverage gates*); an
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
- Visible keyboard focus on everything pressable: pair `:hover` with `:focus-visible`.
- Honor `prefers-reduced-motion`.
- Status is never conveyed by colour alone.
- `textContent` for DOM text from any backend or user input, never `innerHTML`
  (`.main/CODE_RULES.md` section 3). Never HTML-escape what goes into `textContent`, a
  `title`, a field's value or a dialog; escape only for `innerHTML`. QA fails the other
  (the escape-sink guard).

The contrast guardrail (`templates/scripts/check-contrast.js`, installed as
`.github/scripts/check-contrast.js` with `.github/scripts/package.json` for local runs such
as `/design-intake`'s, run in CI against `styles/tokens.css`) is **a floor, not a coverage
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
  the guardrail's: required on a marked project (→ *Tokens & components*), skipped only
  where the token is undeclared (older starter `tokens.css`).
- A `components.css` change drawing a new pair adds it here in the same change.
- Read the guardrail's pairs against your token roles. A themed project gives each theme
  its own complete tokens file and lists every one. Limits and refused shapes:
  `docs/standards/contrast-guardrail.md`.

## Motion
Short, calm transitions (≈0.15s ease). No bounce, spin, flash or heavy keyframes;
`prefers-reduced-motion` honored (→ *Accessibility*).

## Charts & data display
The native **`dataviz`** skill for chart type, palettes, legends, axes and tooltips, with
this project's `--color-*` tokens in place of its placeholder palette and section 14's
colour meanings. *Accessibility* applies to series and legends.

## Diagrams & connectors
Any node-and-edge surface: **every connector stays individually traceable to exactly one
source→target pair**, at any zoom. The native `artifact-diagramming` skill owns the rest;
read it first. Verify from edge geometry: no collinear overlap between edges of different
sources, no edge through a node.
