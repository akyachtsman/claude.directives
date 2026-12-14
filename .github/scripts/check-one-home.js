// One home for each rule (.main/REPO_RULES.md section 6). The five directives and
// the .main/ files are read by the same code sessions, so a rule written in both
// drifts and the older copy wins. Three checks over directives/*.md:
//   1. A section listed in POINTERS stays a pointer: its body names its home
//      file and holds at most MAX_POINTER_LINES non-blank lines.
//   2. No sentence of MIN_SENTENCE characters or more also appears in a .main/
//      file or .claude/MODEL_NAMES.md (whitespace, case, emphasis, links and
//      table pipes ignored).
//   3. No directive calls the user "the owner" (.main/GLOBAL_INDEX.md → Words).
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

const MAX_POINTER_LINES = 4;
const MIN_SENTENCE = 60;

const POINTERS = {
  'directives/global.md': {
    'User-Only Commands': '.main/COMMANDS.md',
    'Behavior Rules': '.main/CODE_RULES.md',
    'Reuse Before Rewrite': '.main/CODE_RULES.md',
    'Plain Language First': '.main/GLOBAL_INDEX.md',
    'Say It in Verbs': '.main/GLOBAL_INDEX.md',
    'Pasteable Messages Go in Chat, Fenced': '.main/GLOBAL_INDEX.md',
    'Progress Visibility': '.main/GLOBAL_INDEX.md',
    'Status Line on Every Stop': '.main/GLOBAL_INDEX.md',
    'User Actions Come as Numbered Steps': '.main/GLOBAL_INDEX.md',
    'Handoffs Carry Only What Dies With the Session': '.main/GLOBAL_INDEX.md',
    'Escalation Rules': '.main/GUARDRAILS.md',
    'A Knowing Deviation Is an Escalation': '.main/REPO_RULES.md',
    'Standing Authorization': '.main/CODE_RULES.md',
    '"Proceed" — the Standing Directive': '.main/GLOBAL_INDEX.md',
    'Subagent Model Selection': '.main/TOKEN_OPTIMIZATION.md',
    'Token Cost and Session Models': '.main/TOKEN_OPTIMIZATION.md',
    'A Blocked Command Is Not a Blocked Capability': '.main/TOOL_USE.md',
    'Automations': '.main/CODE_RULES.md',
    'Pre-Push Verification (Local Gate)': '.main/CODE_RULES.md',
    'Review Rounds Have to Terminate': '.main/REVIEW_ROUNDS.md',
  },
  'directives/test.md': {
    'Escalation': '.main/GUARDRAILS.md',
  },
};

const stripFences = (s) => s.replace(/^```[\s\S]*?^```/gm, '');
const norm = (s) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`|]/g, '')
  .replace(/\s+/g, ' ').trim().toLowerCase();

// Body of `## <heading>` up to the next heading of the same or a higher level;
// its subsections count as body.
const sectionBody = (text, heading) => {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^#{2,6} /.test(l) && l.replace(/^#+ /, '').trim() === heading);
  if (start === -1) return null;
  const level = lines[start].match(/^#+/)[0].length;
  const body = [];
  for (const l of lines.slice(start + 1)) {
    const h = l.match(/^(#{1,6}) /);
    if (h && h[1].length <= level) break;
    body.push(l);
  }
  return body.filter((l) => l.trim() !== '');
};

const directives = readdirSync('directives').filter((f) => f.endsWith('.md')).map((f) => join('directives', f));
const mainFiles = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.md')) mainFiles.push(p);
  }
};
walk('.main');
mainFiles.push('.claude/MODEL_NAMES.md');
const mainText = mainFiles.map((p) => ({ p, t: norm(stripFences(readFileSync(p, 'utf8'))) }));

let failed = 0;
const fail = (msg) => { console.error(`FAIL: ${msg}`); failed++; };

// 1. Pointer sections.
for (const [file, sections] of Object.entries(POINTERS)) {
  const text = stripFences(readFileSync(file, 'utf8'));
  for (const [heading, home] of Object.entries(sections)) {
    if (!existsSync(home)) { fail(`${file} "${heading}": home ${home} does not exist`); continue; }
    const body = sectionBody(text, heading);
    if (body === null) { fail(`${file}: pointer section "${heading}" is missing`); continue; }
    if (!body.join('\n').includes(home)) fail(`${file} "${heading}": does not point to ${home}`);
    if (body.length > MAX_POINTER_LINES) {
      fail(`${file} "${heading}": ${body.length} lines; a pointer holds at most ${MAX_POINTER_LINES}. The rule belongs in ${home}`);
    }
  }
}

// 2. Sentences restated from a .main/ file.
for (const file of directives) {
  const text = stripFences(readFileSync(file, 'utf8'))
    .split('\n').filter((l) => !/^#{1,6} /.test(l)).join('\n');
  const sentences = text.split(/(?<=[.!?])\s+|\n\s*\n|\n\s*[-*] |\n\s*\d+\. /);
  for (const raw of sentences) {
    const s = norm(raw.replace(/^[-*]\s+|^\d+\.\s+/, '')).replace(/[.!?:;,]+$/, '');
    if (s.length < MIN_SENTENCE) continue;
    const hit = mainText.find(({ t }) => t.includes(s));
    if (hit) fail(`${file} restates ${hit.p}: "${s.slice(0, 90)}…"; point to the home instead`);
  }
}

// 3. "the owner" for the user.
const OWNER_OK = /`[^`]*`|<owner>|\{owner\}|owner-request-only|\bits owner\b|relowner|ownership/gi;
for (const file of directives) {
  readFileSync(file, 'utf8').replace(/^```[\s\S]*?^```/gm, (m) => m.replace(/[^\n]/g, ''))
    .split('\n').forEach((line, i) => {
    if (/\bowner/i.test(line.replace(OWNER_OK, ''))) {
      fail(`${file}:${i + 1}: says "owner" for the user; write "the user" (.main/GLOBAL_INDEX.md → Words)`);
    }
  });
}

if (failed) {
  console.error(`${failed} one-home failure(s).`);
  process.exit(1);
}
console.log(`OK: ${Object.values(POINTERS).reduce((n, s) => n + Object.keys(s).length, 0)} pointer sections, ` +
  `no directive sentence restates a .main/ file, no "owner" for the user.`);
