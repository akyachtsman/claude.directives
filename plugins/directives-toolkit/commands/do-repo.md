---
description: "Inspect, compare, or audit any public GitHub repo over raw URLs and git — read-only, no checkout."
argument-hint: "<owner/repo> [inspect|compare <target>|audit]"
phase: cross-cutting
---
Generic cross-repo operator: `cmd do repo <repo> <command>`, where `<repo>` is `owner/name` (or a bare name under
`akyachtsman`) and `<command>` is one of the verbs below. **Read-only**: never write to, branch, or open PRs
against the target repo, and never touch this session's working tree or `.git`.

**Transport: raw URLs for files, git for refs and listings — never the API** (`api.github.com`, `gh api`,
codeload and WebFetch are refused for other repos). For a listing: a blob-less shallow clone into a scratch
directory, deleted after.

Set `repo=` (and `path=` where named) at the top of each block; shell state does not carry between blocks.

The verb list is **closed**: unknown verb → refuse and list the supported verbs. Current-repo lifecycle is
`cmd new repo`, `cmd refresh repo`, `cmd audit repo`.

## Commands

### inspect
List every file (full recursive tree) at the default branch's head, paths only:
```bash
repo="<owner/name>"
src="https://github.com/$repo.git"
# The default branch, from the remote's own HEAD symref. `|| ref=`: under
# `-e -o pipefail` a failed ls-remote would otherwise end the block unreported.
ref=$(git ls-remote --symref "$src" HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p') || ref=
# An EMPTY $objs must stop everything: `git -C ""` runs against THIS session's repo.
objs=$(mktemp -d) || objs=
if [ -n "$ref" ] && [ -n "$objs" ] \
   && git clone -q --depth 1 --filter=blob:none --no-checkout --branch "$ref" "$src" "$objs"; then
  echo "TREE $repo@$ref $(git -C "$objs" rev-parse HEAD)"
  # Names only: `--filter=blob:none` fetched no contents, and `ls-tree -l`
  # would fetch every blob back, one request each, just to size it.
  git -C "$objs" ls-tree -r --name-only HEAD
else
  echo "CANNOT READ $repo: default branch or tree not fetched — report it, never an empty repo"
fi
if [ -n "$objs" ]; then rm -rf "$objs"; fi
```
Report the file list, grouped by directory, with the count. Where sizes matter, read the few candidates by raw
URL and report their byte counts. To read a specific file:
```bash
repo="<owner/name>"; path="<path>"
ref=$(git ls-remote --symref "https://github.com/$repo.git" HEAD \
      | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p') || ref=
[ -n "$ref" ] && curl -fsSL "https://raw.githubusercontent.com/$repo/$ref/$path" \
  || echo "CANNOT READ $repo:$path — not fetched, which is not the same as absent"
```

### compare <target>
Diff the repo (or a path within it) against `<target>`: another `owner/name`, a `repo:path`, or a local file.
1. `inspect` both sides to get their file/section inventories.
2. For overlapping files, fetch both by raw URL into temp files and show a content diff (`git diff --no-index -- a b`).
3. Summarize: only on the left, only on the right, what differs.

### audit
Run `cmd audit repo`'s checklist against the FETCHED tree: read-only, findings-only, same severity grouping. For
many files, clone without `--filter=blob:none` (still `--depth 1 --no-checkout`, into a scratch directory) and
read each with `git -C "$objs" show HEAD:<path>`. With `audit <repo> expects:<a,b,c>`, also verify each listed
path/section exists and report which are missing.

## Output
End with a compact verdict: `inspect`, the file count and tree; `compare`, the only-left / only-right / differs
summary; `audit`, a pass/fail list of checks. A failed fetch is CANNOT READ, never a missing file.

The message still ends with the status line (the shared `.main/GLOBAL_INDEX.md` → *Replies*).
