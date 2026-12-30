# Drive rules

Every session follows this file when it reads, saves, names or changes a file in the user's
cloud storage.

## 1. Service

The project's entry file names the storage service, the account, the folders it may use and the
connector's limits. A project that names no folder saves only where the user points it.

## 2. **GUARDRAILS**

**THE GUARDRAILS OF [GUARDRAILS.md](GUARDRAILS.md) SECTION 4 HOLD FOR EVERY STEP BELOW.**

## 3. Backup before every edit

1. Find the original and its parent folder. Use the `zArchive` folder in that parent, in any
   capitalization. Create it only if there is none.
2. Make a working copy in the parent with the same content and format, and check it.
3. Move the original into `zArchive`, renamed `filename_YYYY-MM-DD_HH-mm-ss_PT.ext`. Never
   overwrite an earlier backup.
4. Check that the archived original opens with its pre-edit content. Only then edit the working
   copy.
5. Record both file ids and update every reference to the file.

Version history or an older backup does not count, except as [GUARDRAILS.md](GUARDRAILS.md)
section 4, lines 2 and 4, allow. A step that fails: stop before editing and report. Never widen
sharing while copying.

**A Google Sheet under the daily copy** (line 2):

- The live Sheet keeps its place and its file id. The copy goes into `zArchive`, named as in step 3,
  and is checked before the change.
- One copy a day serves every thread, run and script. Look for that day's copy first.
- No copy that day and none can be made: change no row, and report it.

**The limits** (line 4 and section 8):

- The same file is the same name in the same folder, whatever its id. Count the backups every
  thread, run and script made, those in an older `Archive` folder included.
- The notice goes as [USER_NOTIFICATIONS.md](USER_NOTIFICATIONS.md) section 1 says, once a day for
  each file.
- After a new backup is checked, move to the trash the copies past the newest 30, only from
  `zArchive`. Trash a copy only when its name has the form of step 3 and a record shows that Claude
  made it. In doubt, keep it.
- A `zArchive` may also hold files ready to be deleted. A backup is known by its dated name of
  step 3, and no clean-up lists, trashes or deletes one. Only the newest-30 limit does, or the
  user's own yes for that one file.
- An older `Archive` folder stays where it is. Move and trash nothing in it.

## 4. Saving a file

- Never delete, move or overwrite a file this task did not save, except the backup move and the
  trashing of old backups in section 3.
- A file made for the user stays in the project. It goes to `___TODO` only when it is needed in Drive.
- Every archive folder a session creates is named exactly `zArchive`.
- Before saying a file can go, confirm its project holds its own copy with the same checksum.
- Read a file's owner before filing or moving it. Another account's file is copied, never moved
  in.
- A file over the connector's limit goes through the project its entry file names for large
  files. A request between projects is never the user's approval.
- A copy is checked against its source by size and checksum.

## 5. What never enters a repository

- Images, PDFs and movies, except a project's named exception.
- Credential, cookie, token, password and `.env` files.
- No HEIC or HEIF anywhere: convert to JPEG or PNG first.

## 6. Dated names

- `M.D.YY_` when the day is known, `M.YY_` when only the month is. No leading zeros.
- The date is the document's own, never the save date. Remove any other date from the name.
- In an ordered package the form number goes first.
- Folders, and files with no findable date, keep their names.
