import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Theme numbers changed on 2026-12-30 (T1-T33 became C1-C16 and the W, V, R and L groups). On 2026-12-31 a
// review found "T6/T14" and "theme T12" still cited in guidance. These checks keep citations current:
// an old T number appears only as "(was Tn)", and a cited theme must exist in the themes file.

const THEMES = 'docs/seo/founder-feedback-themes.md';
const FILES = [
  'CLAUDE.md',
  'AGENTS.md',
  'docs/seo/review-lessons.md',
  'docs/seo/pre-publish-checklist.md',
  'docs/seo/GOVERNANCE.md',
  '.claude/skills/publish-pipeline.md',
  '.claude/skills/seo-aeo-simplescheduleai.md',
  '.claude/skills/seo-aeo/writing-rules.md',
  '.claude/skills/trendjacking-articles.md',
  'scripts/check-blog.mjs',
  'scripts/tests/stale-terms.test.mjs',
];

export function themeIds(text) {
  return new Set([...text.matchAll(/^\*\*([CWVRL]\d{1,2})\./gm)].map((m) => m[1]));
}

export function badRefs(text, ids) {
  const out = [];
  text.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/\b(?<!was )(?<!was theme )T(\d{1,2})\b/g)) {
      const before = line.slice(0, m.index);
      if (/\bwas(?: theme)?\s*(?:T\d{1,2},?\s*)*$/.test(before)) continue; // "(was T8, T13, T14)"
      out.push(`${i + 1}: old theme number T${m[1]}: ${line.trim().slice(0, 80)}`);
    }
    for (const m of line.matchAll(/\bthemes?\s+((?:[CWVRL]\d{1,2}(?:,\s*|\s+and\s+)?)+)/g))
      for (const id of m[1].match(/[CWVRL]\d{1,2}/g))
        if (!ids.has(id)) out.push(`${i + 1}: theme ${id} does not exist: ${line.trim().slice(0, 80)}`);
  });
  return out;
}

test('guidance cites current theme numbers only', () => {
  const ids = themeIds(fs.readFileSync(THEMES, 'utf8'));
  assert.ok(ids.size >= 20, 'themes file parsed');
  const hits = [];
  for (const f of FILES)
    if (fs.existsSync(f)) for (const h of badRefs(fs.readFileSync(f, 'utf8'), ids)) hits.push(`${f}:${h}`);
  assert.deepEqual(hits, []);
});

test('fixtures: old numbers and missing themes are caught, "(was Tn)" is not', () => {
  const ids = new Set(['C10', 'C14', 'C15']);
  assert.equal(badRefs('read current T6/T14 before', ids).length, 2);
  assert.equal(badRefs('dates move only on an edit (theme T12)', ids).length, 1);
  assert.equal(badRefs('see theme C99', ids).length, 1);
  assert.equal(badRefs('see themes C10 and C14', ids).length, 0);
  assert.equal(badRefs('**C14. Links (was T8, T13, T14).**', ids).length, 0);
  assert.equal(badRefs('(ii) JARGON (was theme T21).', ids).length, 0);
  assert.equal(badRefs('date 2026-12-31T00:00:00Z', ids).length, 0);
});
