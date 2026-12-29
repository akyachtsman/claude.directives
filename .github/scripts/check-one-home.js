// One home for each rule (.main/RULE_WRITING.md section 2). The five directives and
// the .main/ files are read by the same code sessions, so a rule written in both
// drifts and the older copy wins. Five checks:
//   1. A section listed in POINTERS stays a pointer: its body names its home
//      file and holds at most MAX_POINTER_LINES non-blank lines. A section in
//      MOVED has no heading left: its name stays in the "Sections that moved"
//      table, in the row of its home.
//   2. No sentence of MIN_SENTENCE characters or more also appears in a .main/
//      file or .claude/MODEL_NAMES.md (whitespace, case, emphasis, links and
//      table pipes ignored).
//   3. Every .main/ file is routed: the shared index or directives/global.md
//      names it, so no rule sits in a file nothing sends a session to.
//   4. No directive calls the user "the owner" (.main/GLOBAL_INDEX.md → Words).
//   5. The guardrails .main/GUARDRAILS.md repeats from their home files are word
//      for word the same in both (.main/RULE_WRITING.md section 2, "The repeats").
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

const MAX_POINTER_LINES = 4;
const MIN_SENTENCE = 60;

const POINTERS = {
  'directives/global.md': {
    'Scheduling Tools Never Prompt': '.main/TOOL_PERMISSIONS.md',
    'Projects and claude.directives Talk by Message': '.main/PROJECT_MESSAGES.md',
    'Network Access Playbook (cloud sessions)': '.main/CLOUD_FACTS.md',
    'Hosting & Deployment': '.main/HOSTING.md',
  },
  'directives/git.md': {
    'When Codex cannot review': '.main/testing/CODEX_EXCEPTIONS.md',
    'Repo-settings preflight (warn once per session)': '.main/setup/GITHUB_SETTINGS_AND_LIMITS.md',
  },
  'directives/test.md': {
    'Playwright': '.main/testing/UI_TESTS.md',
    'Escalation': '.main/GUARDRAILS.md',
  },
  'directives/data.md': {
    'Secret Columns': '.main/SUPABASE_AUDIT.md',
    'Supabase Defaults': '.main/SUPABASE_AUDIT.md',
  },
  'directives/design.md': {
    "Establishing your project's look": '.main/design/LOOK_AND_COLOURS.md',
    'Charts & data display': '.main/design/LOOK_AND_COLOURS.md',
    'Diagrams & connectors': '.main/design/LOOK_AND_COLOURS.md',
  },
};

// Sections of directives/global.md that left it whole: one row per home in its
// "Sections that moved" table, so an older reference to the name still lands.
const MOVED = {
  '.main/GLOBAL_INDEX.md': ['Plain Language First', 'Say It in Verbs', 'Pasteable Messages Go in Chat, Quoted',
    'Progress Visibility', 'Status Line on Every Stop', 'User Actions Come as Numbered Steps',
    'Handoffs Carry Only What Dies With the Session', '"Proceed" — the Standing Directive'],
  '.main/CODE_RULES.md': ['Behavior Rules', 'Reuse Before Rewrite', 'Standing Authorization', 'Automations',
    'Pre-Push Verification (Local Gate)', 'Escalation Rules'],
  '.main/COMMANDS.md': ['User-Only Commands'],
  '.main/REPO_RULES.md': ['A Knowing Deviation Is an Escalation'],
  '.main/TOKEN_OPTIMIZATION.md': ['Subagent Model Selection', 'Token Cost and Session Models'],
  '.main/TOOL_USE.md': ['A Blocked Command Is Not a Blocked Capability'],
  '.main/REVIEW_ROUNDS.md': ['Review Rounds Have to Terminate'],
  '.main/PARALLEL_WORK.md': ['Pipelined Execution', 'Burst Intake — Multiple Asks at Once'],
  '.main/setup/TOOLKIT_AND_LAYOUT.md': ['Repo Structure Standard'],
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

// 1b. Moved sections: named in the row of their home, and not back as a heading.
{
  const file = 'directives/global.md';
  const text = stripFences(readFileSync(file, 'utf8'));
  const rows = (sectionBody(text, 'Sections that moved') || []).filter((l) => l.startsWith('|'))
    .map((l) => l.split('|').map((c) => c.trim()));
  for (const [home, names] of Object.entries(MOVED)) {
    if (!existsSync(home)) { fail(`${file} "Sections that moved": home ${home} does not exist`); continue; }
    const row = rows.find((c) => c[1].includes(`\`${home}\``));
    for (const name of names) {
      if (!row || !row[2].includes(name)) fail(`${file} "Sections that moved": no row sends "${name}" to ${home}`);
      if (sectionBody(text, name) !== null) fail(`${file}: "${name}" is a section again; its rule lives in ${home}`);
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

// 3. Every .main/ file is routed.
{
  const routers = ['.main/GLOBAL_INDEX.md', 'directives/global.md'].map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const { p } of mainText) {
    if (p === '.main/GLOBAL_INDEX.md') continue;
    if (!new RegExp(`(?<![\\w-])${p.split('/').pop().replace(/\./g, '\\.')}`).test(routers)) {
      fail(`${p}: neither .main/GLOBAL_INDEX.md nor directives/global.md sends anyone to it`);
    }
  }
}

// 4. "the owner" for the user.
const OWNER_OK = /`[^`]*`|<owner>|\{owner\}|owner-request-only|\bits owner\b|relowner|ownership/gi;
for (const file of directives) {
  readFileSync(file, 'utf8').replace(/^```[\s\S]*?^```/gm, (m) => m.replace(/[^\n]/g, ''))
    .split('\n').forEach((line, i) => {
    if (/\bowner/i.test(line.replace(OWNER_OK, ''))) {
      fail(`${file}:${i + 1}: says "owner" for the user; write "the user" (.main/GLOBAL_INDEX.md → Words)`);
    }
  });
}

// 5. The repeated guardrails. The capital lines are compared; a plain bullet under
// them in the home file is that file's own detail.
const REPEATS = {
  '3. **EMAIL GUARDRAILS**': '.main/EMAIL_DRAFTING.md',
  '4. **DRIVE GUARDRAILS**': '.main/DRIVE_RULES.md',
};
for (const [heading, home] of Object.entries(REPEATS)) {
  const capitals = (file, h) => (sectionBody(readFileSync(file, 'utf8'), h) || [])
    .map((l) => l.trim()).filter((l) => /^(\d+\. )?\*\*/.test(l));
  const here = capitals('.main/GUARDRAILS.md', heading);
  const there = capitals(home, '2. **GUARDRAILS**');
  if (!here.length || !there.length) { fail(`guardrails "${heading}": none found in .main/GUARDRAILS.md or ${home}`); continue; }
  for (const l of here.filter((x) => !there.includes(x))) fail(`${home} lacks or rewords a guardrail of .main/GUARDRAILS.md: "${l.slice(0, 90)}"`);
  for (const l of there.filter((x) => !here.includes(x))) fail(`.main/GUARDRAILS.md lacks or rewords a guardrail of ${home}: "${l.slice(0, 90)}"`);
}

if (failed) {
  console.error(`${failed} one-home failure(s).`);
  process.exit(1);
}
console.log(`OK: ${Object.values(POINTERS).reduce((n, s) => n + Object.keys(s).length, 0)} pointer sections, ` +
  `${Object.values(MOVED).flat().length} moved sections, every .main/ file routed, ` +
  `no directive sentence restates a .main/ file, no "owner" for the user, repeated guardrails identical.`);
