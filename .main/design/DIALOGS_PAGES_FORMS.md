# Deleting, confirmations, pop-ups, pages, forms, upload

Read this before building or changing any of them. Section numbers are those of `directives/design.md`, which holds the sections not here (principles,
words, icons, buttons, colours, messages, phones, accessibility).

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
  fallback, `design.md` → *iPhone and iPad*), never a fixed pixel width.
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
- **Leaving with unsaved typing** (Back, refresh, closing the tab, a link in the app): ask
  "Leave without saving?" first.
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
