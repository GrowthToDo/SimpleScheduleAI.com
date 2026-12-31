import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Instruction audit 2026-12-30 (docs/seo/instruction-audit-2026-12-30.md):
// CLAUDE.md and AGENTS.md had drifted apart, AGENTS.md had grown to 32 KB, and
// Codex kept 17 diverging copies of the shared skill files. These checks keep
// the fix in place: one shared block, small root files, pointer-only Codex skills.

const ROOT_BUDGET = { 'CLAUDE.md': 9000, 'AGENTS.md': 9000 };
const POINTER_BUDGET = 2500; // bytes for a .agents/skills/<name>/SKILL.md pointer
const OWN_CODEX_SKILLS = ['handoff']; // Codex-only skills with real content
const read = (p) => fs.readFileSync(p, 'utf8');
// Paths that exist only on the founder's Mac: seo-geo is a git-excluded symlink
// to ~/.claude/library/skills/seo-geo, so CI never has it (CI failure 3bec9458).
const LOCAL_ONLY = ['.agents/skills/seo-geo'];

export function sharedBlock(text) {
  const m = text.match(/<!-- shared:start[\s\S]*?<!-- shared:end -->/);
  return m ? m[0] : null;
}

export function pointerProblems(skillsDir, root = '.') {
  const problems = [];
  if (!fs.existsSync(skillsDir)) return problems;
  for (const name of fs.readdirSync(skillsDir)) {
    const dir = path.join(skillsDir, name);
    if (fs.lstatSync(dir).isSymbolicLink()) continue; // a linked folder is the same source
    if (!fs.statSync(dir).isDirectory()) {
      problems.push(`${name}: stray file in ${skillsDir}`);
      continue;
    }
    if (OWN_CODEX_SKILLS.includes(name)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (f !== 'SKILL.md') problems.push(`${name}/${f}: copies belong in .claude/skills, not here`);
    }
    const skill = path.join(dir, 'SKILL.md');
    if (!fs.existsSync(skill)) {
      problems.push(`${name}: no SKILL.md`);
      continue;
    }
    const text = read(skill);
    if (Buffer.byteLength(text) > POINTER_BUDGET)
      problems.push(`${name}/SKILL.md is ${Buffer.byteLength(text)} B: a pointer, not a copy, is allowed`);
    const targets = [...text.matchAll(/`(\.claude\/skills\/[^`]+?\.md)`/g)].map((m) => m[1]);
    if (!targets.length) problems.push(`${name}/SKILL.md names no .claude/skills/*.md target`);
    for (const t of targets) if (!fs.existsSync(path.join(root, t))) problems.push(`${name}: target ${t} missing`);
  }
  return problems;
}

test('CLAUDE.md and AGENTS.md carry the same shared block', () => {
  const a = sharedBlock(read('CLAUDE.md'));
  const b = sharedBlock(read('AGENTS.md'));
  assert.ok(a, 'CLAUDE.md has no shared block');
  assert.ok(b, 'AGENTS.md has no shared block');
  assert.equal(a, b, 'the shared block differs: edit it in both files');
});

test('root instruction files stay within budget', () => {
  for (const [f, max] of Object.entries(ROOT_BUDGET)) {
    const size = Buffer.byteLength(read(f));
    assert.ok(size <= max, `${f} is ${size} B (budget ${max}). Move detail to a skill or doc, or add a check.`);
  }
});

// Ratchet (2026-12-31 review): the files below grew back during the cleanup itself. Each limit is its size
// that day plus a little room. Growing past one needs a visible edit here; cut or move detail first, and
// raise a limit only on the founder's say.
const GUIDANCE_BUDGET = {
  'docs/seo/review-lessons.md': 17000,
  '.claude/skills/publish-pipeline.md': 17000,
  'docs/seo/pre-publish-checklist.md': 31000,
  '.claude/skills/seo-aeo/writing-rules.md': 24500,
  '.claude/skills/seo-aeo-simplescheduleai.md': 13000,
  '.claude/skills/trendjacking-articles.md': 9700,
  'docs/seo/GOVERNANCE.md': 8600,
};
const THEMES_WORD_BUDGET = 2000; // the whole themes file, intro and trigger lines included

test('guidance files stay within their ratchet budgets', () => {
  const over = [];
  for (const [f, max] of Object.entries(GUIDANCE_BUDGET)) {
    const n = Buffer.byteLength(read(f));
    if (n > max) over.push(`${f} is ${n} B, budget ${max} B`);
  }
  const words = read('docs/seo/founder-feedback-themes.md').split(/\s+/).filter(Boolean).length;
  if (words > THEMES_WORD_BUDGET)
    over.push(`founder-feedback-themes.md is ${words} words, budget ${THEMES_WORD_BUDGET}`);
  assert.deepEqual(over, [], 'cut or move detail before raising a budget:\n' + over.join('\n'));
});

test('every repo path named in the root files exists', () => {
  for (const f of Object.keys(ROOT_BUDGET)) {
    const paths = [...read(f).matchAll(/`((?:\.claude|\.agents|docs|scripts|src)\/[^`<>* ]+)`/g)].map((m) => m[1]);
    assert.ok(paths.length > 10, `${f}: expected the file to name its sources`);
    for (const p of paths) {
      if (LOCAL_ONLY.some((l) => p === l || p.startsWith(`${l}/`))) continue;
      assert.ok(fs.existsSync(p.replace(/\/$/, '')), `${f} names ${p}, which does not exist`);
    }
  }
});

test('Codex skills are pointers to the shared files, not copies', () => {
  assert.deepEqual(pointerProblems('.agents/skills'), []);
});

test('the pipeline names no fixed theme range (themes get added)', () => {
  const t = read('.claude/skills/publish-pipeline.md');
  assert.doesNotMatch(t, /\bT\d+\s*(?:-|to|through)\s*T\d+\b/);
});

// Fixtures that try to slip a copy past the pointer check.
test('pointer check catches copies, oversize pointers and dead targets', () => {
  const tmp = fs.mkdtempSync(path.join(fs.realpathSync('/tmp'), 'gb-'));
  const sk = path.join(tmp, '.agents', 'skills');
  fs.mkdirSync(path.join(tmp, '.claude', 'skills'), { recursive: true });
  fs.writeFileSync(path.join(tmp, '.claude', 'skills', 'real.md'), 'x');
  const mk = (name, body, extra = {}) => {
    fs.mkdirSync(path.join(sk, name), { recursive: true });
    fs.writeFileSync(path.join(sk, name, 'SKILL.md'), body);
    for (const [f, c] of Object.entries(extra)) fs.writeFileSync(path.join(sk, name, f), c);
  };
  mk('good', 'Read `.claude/skills/real.md`.');
  assert.deepEqual(pointerProblems(sk, tmp), []);
  mk('copy', 'Read `.claude/skills/real.md`.', { 'writing-rules.md': 'copied content' });
  mk('fat', 'Read `.claude/skills/real.md`.\n' + 'rule text '.repeat(400));
  mk('dead', 'Read `.claude/skills/gone.md`.');
  mk('none', 'No target named here.');
  const p = pointerProblems(sk, tmp).join('\n');
  assert.match(p, /copy\/writing-rules\.md/);
  assert.match(p, /fat\/SKILL\.md is \d+ B/);
  assert.match(p, /dead: target \.claude\/skills\/gone\.md missing/);
  assert.match(p, /none\/SKILL\.md names no/);
});

test('shared-block check sees a one-word drift', () => {
  const a = '<!-- shared:start x -->\nRule one.\n<!-- shared:end -->';
  assert.notEqual(sharedBlock(a), sharedBlock(a.replace('one', 'two')));
  assert.equal(sharedBlock('no markers'), null);
});
