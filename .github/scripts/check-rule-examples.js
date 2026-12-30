// A shared rule is the action alone, with no example (.main/RULE_WRITING.md
// section 1). Fails on a line of a rule file that holds an example marker.
// Quoted text a rule prescribes ("e.g. Walk-in fridge" as a field's placeholder)
// is not an example, so a marker right after a double quote passes.
//
// Rule files: CLAUDE.md, .main/**/*.md and directives/*.md. Templates and guides
// are filled in or read by a person, so they may show one.
//   node .github/scripts/check-rule-examples.js            # self-test, then the tree
import { execFileSync } from 'child_process';
import { readFileSync } from 'fs';

const MARKER = /(^|[^\p{L}\p{N}"“])(e\.g\.|for example|for instance|example:)/iu;
const hits = (text) => text.split('\n').flatMap((line, i) => (MARKER.test(line) ? [i + 1] : []));

const CASES = [
  ['File it by date.', 0],
  ['Name it by date (e.g. 2026-01-02).', 1],
  ['For example, call them.', 1],
  ['Call them, for instance on Monday.', 1],
  ['**Example:** a dated name.', 1],
  ['A placeholder reads "e.g. Walk-in fridge".', 0],
  ['Add no example, history or reason.', 0],
];
for (const [line, want] of CASES) {
  if (hits(line).length !== want) {
    console.error(`FAIL: self-test: ${want ? 'missed' : 'refused'} "${line}"`);
    process.exit(1);
  }
}

const files = execFileSync('git', ['ls-files', 'CLAUDE.md', '.main/*.md', 'directives/*.md'], { encoding: 'utf8' })
  .split('\n').filter(Boolean);
if (files.length < 10) {
  console.error(`FAIL: only ${files.length} rule files found; run from the repository root`);
  process.exit(1);
}
let bad = 0;
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const n of hits(text)) {
    bad += 1;
    console.error(`FAIL: ${file}:${n} holds an example; state the action alone: ${text.split('\n')[n - 1].trim().slice(0, 120)}`);
  }
}
if (bad) process.exit(1);
console.log(`OK: no example in ${files.length} rule files (${CASES.length} self-test cases)`);
