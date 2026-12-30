# Cards, lists, tables, archive, empty states, search

Read this before building or changing any of them. Section numbers are those of `directives/design.md`, which holds the sections not here (principles,
words, icons, buttons, colours, messages, phones, accessibility).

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
- A missing number shows `–`, never `0`.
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
  option's hint in `.list-hint`. It fits the screen and scrolls by finger (`design.md`). `House.typeahead(field, list)` binds it: the page fills the list as the text
  changes and listens for `house:pick`; the script opens and places it, moves with ↓ ↑,
  picks with Enter or a tap, closes with Esc or a press outside, and keeps focus (and a
  phone's keyboard) in the field.
- Tables sort by their header (section 6); a sorting card grid uses a "Sort by" dropdown.
