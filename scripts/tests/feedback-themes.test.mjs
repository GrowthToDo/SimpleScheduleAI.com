import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Founder 2026-12-30: the themes file had grown to 32 themes and ~4,000 words,
// read in full twice per post. It was cut to a rule plus a check per theme, in
// a core list and trigger groups, with the examples moved to founder-feedback-examples.md (T32 and
// T33 are summarised there: their full text is in the no-tax-on-overtime brief's FOUNDER-NOTES.md, and
// their general rules are in review-lessons.md, Newsroom). These checks keep the structure in place.

const THEMES = 'docs/seo/founder-feedback-themes.md';
const EXAMPLES = 'docs/seo/founder-feedback-examples.md';
const MAX_THEMES = 25;
const MAX_WORDS = 60;
// Every old theme number (T21 retired to check-blog on 2026-08-31).
const OLD = Array.from({ length: 33 }, (_, i) => `T${i + 1}`).filter((t) => t !== 'T21');

export function themes(text) {
  const heads = [...text.matchAll(/^\*\*([A-Z]\d+)\. (.*?)\*\*\n/gm)];
  return heads.map((m) => {
    const body = text.slice(m.index + m[0].length).split(/\n\n/)[0];
    return { id: m[1], title: m[2], body, words: body.split(/\s+/).filter(Boolean).length };
  });
}

export function groupsWithoutTrigger(text) {
  const groups = text.split(/^## /m).find((s) => s.startsWith('Groups')) || '';
  const out = [];
  let trigger = false;
  for (const line of groups.split('\n')) {
    if (/^\*\*[A-Z][a-z][^*]*\.\*\* Applies /.test(line)) trigger = true;
    const m = line.match(/^\*\*([A-Z]\d+)\. /);
    if (m && !trigger) out.push(m[1]); // a trigger covers the themes after it, until the next one
  }
  return out;
}

// Which themes each trigger covers. A trigger covers the themes after it until the
// next trigger, so a deleted trigger silently hands its themes to the group above
// (Codex, 2026-12-31). Pinning the map makes that fail. Change it on purpose only.
const GROUPS = {
  'Worked numbers': ['W1', 'W2', 'W4'],
  Tables: ['W3'],
  Comparisons: ['V1'],
  'Research and policy': ['R1'],
  'Legal, tax, Newsroom and rule comparisons': ['L1'],
};

export function groupMap(text) {
  const groups = text.split(/^## /m).find((s) => s.startsWith('Groups')) || '';
  const out = {};
  let cur = null;
  for (const line of groups.split('\n')) {
    const t = line.match(/^\*\*([A-Z][a-z][^*]*)\.\*\* Applies /);
    if (t) out[(cur = t[1])] = [];
    const m = line.match(/^\*\*([A-Z]\d+)\. /);
    if (m) (out[cur ?? '(no trigger)'] ??= []).push(m[1]);
  }
  return out;
}

const text = fs.readFileSync(THEMES, 'utf8');

test('at most 25 themes', () => {
  const n = themes(text).length;
  assert.ok(n > 0, 'no themes parsed: heading format changed?');
  assert.ok(n <= MAX_THEMES, `${n} themes; merge before adding (cap ${MAX_THEMES})`);
});

test('each theme is a rule plus a check, 60 words or fewer', () => {
  for (const t of themes(text)) {
    assert.ok(t.words <= MAX_WORDS, `${t.id} is ${t.words} words; move examples to ${EXAMPLES}`);
    assert.match(t.body, /Check:/, `${t.id} has no "Check:"`);
  }
});

test('every theme heading names the old theme numbers it carries', () => {
  for (const t of themes(text)) assert.match(t.title, /\(was .*T\d+/, `${t.id} heading lacks "(was Tn)"`);
});

test('every group theme sits under an "Applies when" trigger', () => {
  assert.deepEqual(groupsWithoutTrigger(text), []);
});

test('each trigger covers exactly its own themes', () => {
  assert.deepEqual(groupMap(text), GROUPS);
});

test('every old theme is carried by a theme and kept in the examples file', () => {
  const ex = fs.readFileSync(EXAMPLES, 'utf8');
  const titles =
    themes(text)
      .map((t) => t.title)
      .join(' ') + text;
  for (const t of OLD) {
    assert.match(titles, new RegExp(`\\b${t}\\b`), `${t} is carried by no theme`);
    assert.match(ex, new RegExp(`^\\*\\*${t}\\. `, 'm'), `${t}'s original text is missing from ${EXAMPLES}`);
  }
});

test('fixtures: the parsers catch a long theme and a group with no trigger', () => {
  const long = `**C1. X (was T1).**\n${'word '.repeat(61)}Check: y.\n\n`;
  assert.ok(themes(long)[0].words > MAX_WORDS);
  const bad = `## Groups\n\n**W1. X (was T30).**\nRule. Check: y.\n`;
  assert.deepEqual(groupsWithoutTrigger(bad), ['W1']);
  const good = `## Groups\n\n**Tables.** Applies when the post has a table.\n\n**W3. X (was T17).**\nRule. Check: y.\n`;
  assert.deepEqual(groupsWithoutTrigger(good), []);
  // A later trigger removed: its theme falls under the earlier group and the map fails.
  const noTables = text.replace(/^\*\*Tables\.\*\* Applies [^\n]*\n/m, '');
  assert.notEqual(noTables, text, 'fixture did not remove the Tables trigger');
  assert.deepEqual(groupsWithoutTrigger(noTables), []); // the old check alone misses it
  assert.notDeepEqual(groupMap(noTables), GROUPS);
  // A trigger whose text wraps onto a second line still counts.
  const wrapped = `## Groups\n\n**Tables.** Applies when the post\nhas a table.\n\n**W3. X (was T17).**\nRule. Check: y.\n`;
  assert.deepEqual(groupMap(wrapped), { Tables: ['W3'] });
});
