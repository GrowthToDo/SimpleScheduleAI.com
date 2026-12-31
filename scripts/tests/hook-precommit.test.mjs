import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectDraftFlips } from '../hook-precommit.mjs';

const show = (staged) => (p) => staged[p] ?? '';
const diffOld = (olds) => (p) => olds[p]; // undefined = new file

test('flip true->false detected', () => {
  const flips = detectDraftFlips(
    [{ status: 'M', path: 'src/data/post/a.md' }],
    show({ 'src/data/post/a.md': '---\ndraft: false\n---\nx' }),
    diffOld({ 'src/data/post/a.md': '---\ndraft: true\n---\nx' })
  );
  assert.deepEqual(
    flips.map((f) => f.slug),
    ['a']
  );
  assert.deepEqual(
    flips.map((f) => f.collection),
    ['post']
  );
});

test('new file with draft:false detected', () => {
  const flips = detectDraftFlips(
    [{ status: 'A', path: 'src/data/article/b.md' }],
    show({ 'src/data/article/b.md': '---\ndraft: false\n---\nx' }),
    diffOld({})
  );
  assert.deepEqual(
    flips.map((f) => f.slug),
    ['b']
  );
  assert.deepEqual(
    flips.map((f) => f.collection),
    ['article']
  );
});

test('new file with NO draft key is gated as live', () => {
  const flips = detectDraftFlips(
    [{ status: 'A', path: 'src/data/post/nokey.md' }],
    show({ 'src/data/post/nokey.md': '---\ntitle: X\n---\nx' }),
    diffOld({})
  );
  assert.deepEqual(
    flips.map((f) => f.slug),
    ['nokey']
  );
});

test('already-live edit and unrelated files ignored', () => {
  const flips = detectDraftFlips(
    [
      { status: 'M', path: 'src/data/post/live.md' },
      { status: 'M', path: 'scripts/check-blog.mjs' },
    ],
    show({ 'src/data/post/live.md': '---\ndraft: false\n---\nedited' }),
    diffOld({ 'src/data/post/live.md': '---\ndraft: false\n---\nx' })
  );
  assert.equal(flips.length, 0);
});

// Live-post edits (founder 2026-12-31): Claude's final check must be recorded on the staged text.
import { detectLiveEdits, liveEditProblem } from '../hook-precommit.mjs';
import { verdictHash } from '../lib/publish-shared.mjs';

const LIVE_OLD = '---\ndraft: false\nupdateDate: 2026-12-01\n---\nold body';
const LIVE_NEW = '---\ndraft: false\nupdateDate: 2026-12-31\n---\nnew body';
const ns1 = (p) => [{ status: 'M', path: p }];

test('a body edit to a live post is a live edit; a date bump alone is not', () => {
  const p = 'src/data/post/live.md';
  const e = detectLiveEdits(ns1(p), show({ [p]: LIVE_NEW }), diffOld({ [p]: LIVE_OLD }));
  assert.deepEqual(
    e.map((x) => x.slug),
    ['live']
  );
  const bump = '---\ndraft: false\nupdateDate: 2026-12-31\n---\nold body';
  assert.equal(detectLiveEdits(ns1(p), show({ [p]: bump }), diffOld({ [p]: LIVE_OLD })).length, 0);
});

test('flips, drafts, new files and other paths are not live edits', () => {
  const p = 'src/data/article/x.md';
  const draftOld = '---\ndraft: true\n---\nold body';
  assert.equal(detectLiveEdits(ns1(p), show({ [p]: LIVE_NEW }), diffOld({ [p]: draftOld })).length, 0);
  assert.equal(
    detectLiveEdits(ns1(p), show({ [p]: '---\ndraft: true\n---\nnew' }), diffOld({ [p]: LIVE_OLD })).length,
    0
  );
  assert.equal(detectLiveEdits([{ status: 'A', path: p }], show({ [p]: LIVE_NEW }), diffOld({})).length, 0);
  assert.equal(detectLiveEdits(ns1('src/pages/x.astro'), show({}), diffOld({ 'src/pages/x.astro': 'a' })).length, 0);
  assert.equal(detectLiveEdits([{ status: 'D', path: p }], show({}), diffOld({ [p]: LIVE_OLD })).length, 0);
});

test('a live edit passes only with a fresh PASS recorded by claude', () => {
  const v = verdictHash(LIVE_NEW);
  const m = (row) => ({ recorded: row ? { claudeFinalCheck: row } : {} });
  assert.match(liveEditProblem(m(null), v), /no final check/);
  assert.match(liveEditProblem(m({ value: 'PASS', setBy: 'codex', contentHash: v }), v), /not claude/);
  assert.match(
    liveEditProblem(m({ value: 'PASS', setBy: 'claude', contentHash: verdictHash(LIVE_OLD) }), v),
    /different text/
  );
  assert.equal(liveEditProblem(m({ value: 'PASS', setBy: 'claude', contentHash: v }), v), null);
});

import { overrideReason } from '../hook-precommit.mjs';

test('the emergency override needs a real reason', () => {
  assert.equal(overrideReason(undefined), null);
  assert.equal(overrideReason('   '), null);
  assert.equal(overrideReason('why'), null);
  assert.equal(overrideReason('unspecified'), null);
  assert.equal(
    overrideReason('  sweep of 150 posts: pilot line, reviewed by Claude  '),
    'sweep of 150 posts: pilot line, reviewed by Claude'
  );
});

import { stagedManifest } from '../hook-precommit.mjs';

test('a live edit reads the manifest staged with it, not the working file', () => {
  const row = { recorded: { claudeFinalCheck: { value: 'PASS', setBy: 'claude', contentHash: 'h' } } };
  assert.deepEqual(
    stagedManifest('a', (p) => (p === '.publish/a.json' ? JSON.stringify(row) : null)),
    row
  );
  assert.equal(
    stagedManifest('a', () => null),
    null
  );
  assert.equal(
    stagedManifest('a', () => '{not json'),
    null
  );
});

import { geoSkillNotes } from '../publish-gate.mjs';

test('publish-gate --status names a missing seo-geo skill link', () => {
  assert.deepEqual(
    geoSkillNotes('/r', () => true),
    []
  );
  const notes = geoSkillNotes('/r', (p) => !p.includes('.agents/'));
  assert.equal(notes.length, 1);
  assert.match(notes[0], /\.agents\/skills\/seo-geo is missing/);
});
