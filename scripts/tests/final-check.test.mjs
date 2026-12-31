import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { loadManifest, setMechanical, setRecorded, manifestStatus, MECHANICAL_FIELDS } from '../lib/manifest.mjs';

// Founder 2026-12-30: "keep the last final check with you". Claude reviews
// everything Codex produced, last, before the founder approves. These fixtures
// try to get a post green without that check, with someone else recording it,
// or with the check done before the other reviews finished.

const H = { mechanicalHash: 'm1', verdictHash: 'v1', imageHash: 'img1' };
let clock = 0;
const rec = (m, field, value, by, hash = 'v1', extra = {}) => {
  setRecorded(m, field, value, by, hash, extra);
  m.recorded[field].setAt = new Date(Date.UTC(2026, 11, 30, 10, clock++)).toISOString();
};

function reviewed() {
  clock = 0;
  const m = loadManifest('p', fs.mkdtempSync(path.join(os.tmpdir(), 'fc-')));
  for (const f of MECHANICAL_FIELDS) setMechanical(m, f, 'PASS', 'm1');
  rec(m, 'founderQuestions', 'ANSWERED', 'founder');
  rec(m, 'proofread', 'READY', 'reviewer');
  rec(m, 'factCheck', 'PASS', 'checker');
  rec(m, 'geoReview', 'PASS', 'codex');
  rec(m, 'imageEyeball', 'OK', 'founder', 'v1', { imageHash: 'img1' });
  return m;
}
const row = (m, f) => manifestStatus(m, H).rows.find((r) => r.field === f);

test('green only with Claude final check after the reviews and before approval', () => {
  const m = reviewed();
  rec(m, 'claudeFinalCheck', 'PASS', 'claude');
  rec(m, 'founderApproval', 'YES', 'founder');
  assert.equal(manifestStatus(m, H).green, true);
});

test('no final check: not green', () => {
  const m = reviewed();
  rec(m, 'founderApproval', 'YES', 'founder');
  assert.equal(manifestStatus(m, H).green, false);
  assert.equal(row(m, 'claudeFinalCheck').status, 'MISSING');
});

test('only Claude can record the final check', () => {
  const m = reviewed();
  for (const who of ['codex', 'founder', 'orchestrator', 'unknown', 'Claude-ish'])
    assert.throws(() => setRecorded(m, 'claudeFinalCheck', 'PASS', who, 'v1'), /only by claude/);
  // A hand-edited manifest row by someone else still does not count.
  rec(m, 'claudeFinalCheck', 'PASS', 'claude');
  m.recorded.claudeFinalCheck.setBy = 'codex';
  rec(m, 'founderApproval', 'YES', 'founder');
  assert.equal(manifestStatus(m, H).green, false);
  assert.match(row(m, 'claudeFinalCheck').why, /claude/);
});

test('final check done before the GEO review does not count', () => {
  clock = 0;
  const m = loadManifest('p', fs.mkdtempSync(path.join(os.tmpdir(), 'fc-')));
  for (const f of MECHANICAL_FIELDS) setMechanical(m, f, 'PASS', 'm1');
  rec(m, 'founderQuestions', 'ANSWERED', 'founder');
  rec(m, 'proofread', 'READY', 'reviewer');
  rec(m, 'factCheck', 'PASS', 'checker');
  rec(m, 'claudeFinalCheck', 'PASS', 'claude');
  rec(m, 'geoReview', 'PASS', 'codex');
  rec(m, 'imageEyeball', 'OK', 'founder', 'v1', { imageHash: 'img1' });
  rec(m, 'founderApproval', 'YES', 'founder');
  assert.equal(manifestStatus(m, H).green, false);
  assert.match(row(m, 'claudeFinalCheck').why, /before geoReview/);
});

test('approval before the final check does not count', () => {
  const m = reviewed();
  rec(m, 'founderApproval', 'YES', 'founder');
  rec(m, 'claudeFinalCheck', 'PASS', 'claude');
  assert.equal(manifestStatus(m, H).green, false);
  assert.match(row(m, 'founderApproval').why, /before claudeFinalCheck/);
});

test('a text edit after the final check stales it', () => {
  const m = reviewed();
  rec(m, 'claudeFinalCheck', 'PASS', 'claude', 'v0-older-text');
  rec(m, 'founderApproval', 'YES', 'founder');
  assert.equal(row(m, 'claudeFinalCheck').fresh, false);
  assert.equal(manifestStatus(m, H).green, false);
});

// Codex review 2026-12-30: GEO -> final check -> image check -> approval went
// ALL GREEN, so the final check was not last. It must follow the image check.
test('final check recorded before the image check does not count', () => {
  clock = 0;
  const m = loadManifest('p', fs.mkdtempSync(path.join(os.tmpdir(), 'fc-')));
  for (const f of MECHANICAL_FIELDS) setMechanical(m, f, 'PASS', 'm1');
  rec(m, 'founderQuestions', 'ANSWERED', 'founder');
  rec(m, 'proofread', 'READY', 'reviewer');
  rec(m, 'factCheck', 'PASS', 'checker');
  rec(m, 'geoReview', 'PASS', 'codex');
  rec(m, 'claudeFinalCheck', 'PASS', 'claude');
  rec(m, 'imageEyeball', 'OK', 'founder', 'v1', { imageHash: 'img1' });
  rec(m, 'founderApproval', 'YES', 'founder');
  assert.equal(manifestStatus(m, H).green, false);
  assert.match(row(m, 'claudeFinalCheck').why, /before imageEyeball/);
});

// Codex review 2026-12-30: with identical timestamps the time comparison could
// not tell order, so a wrong order went green. Each row now carries the order
// it was recorded in (seq), which never ties.
function sameInstant(order) {
  const m = loadManifest('p', fs.mkdtempSync(path.join(os.tmpdir(), 'fc-')));
  for (const f of MECHANICAL_FIELDS) setMechanical(m, f, 'PASS', 'm1');
  const args = {
    founderQuestions: ['ANSWERED', 'founder'],
    proofread: ['READY', 'reviewer'],
    factCheck: ['PASS', 'checker'],
    geoReview: ['PASS', 'codex'],
    imageEyeball: ['OK', 'founder'],
    claudeFinalCheck: ['PASS', 'claude'],
    founderApproval: ['YES', 'founder'],
  };
  for (const f of order) {
    const [v, by] = args[f];
    setRecorded(m, f, v, by, 'v1', f === 'imageEyeball' ? { imageHash: 'img1' } : {});
    m.recorded[f].setAt = '2026-12-30T10:00:00.000Z';
  }
  return manifestStatus(m, H).green;
}
const RIGHT = [
  'founderQuestions',
  'proofread',
  'factCheck',
  'geoReview',
  'imageEyeball',
  'claudeFinalCheck',
  'founderApproval',
];

test('identical timestamps: the right recording order is green', () => {
  assert.equal(sameInstant(RIGHT), true);
});

test('identical timestamps: a wrong recording order is still red', () => {
  const swap = (a, b) => {
    const o = [...RIGHT];
    const i = o.indexOf(a);
    const j = o.indexOf(b);
    [o[i], o[j]] = [o[j], o[i]];
    return o;
  };
  assert.equal(sameInstant(swap('claudeFinalCheck', 'founderApproval')), false);
  assert.equal(sameInstant(swap('imageEyeball', 'claudeFinalCheck')), false);
  assert.equal(sameInstant(swap('geoReview', 'claudeFinalCheck')), false);
  assert.equal(sameInstant(swap('proofread', 'claudeFinalCheck')), false);
});

// Codex review 2026-12-30: older rows have no seq, so a timestamp tie could not
// prove order. A tie on that fallback now counts as out of order.
test('rows without seq: a timestamp tie does not count as in order', () => {
  const m = reviewed();
  rec(m, 'claudeFinalCheck', 'PASS', 'claude');
  rec(m, 'founderApproval', 'YES', 'founder');
  for (const r of Object.values(m.recorded)) if (r) delete r.seq;
  m.recorded.founderApproval.setAt = m.recorded.claudeFinalCheck.setAt;
  assert.equal(manifestStatus(m, H).green, false);
  m.recorded.founderApproval.setAt = new Date(Date.parse(m.recorded.claudeFinalCheck.setAt) + 1000).toISOString();
  assert.equal(manifestStatus(m, H).green, true);
});

// Codex review 2026-12-31: equal seq numbers, or identical timestamps on rows without seq, passed.
// Order now needs strictly later evidence; a tie or a missing value never proves it.
import { recordedAfter } from '../lib/manifest.mjs';

test('order needs strictly later evidence', () => {
  assert.equal(recordedAfter({ seq: 2 }, { seq: 1 }), true);
  assert.equal(recordedAfter({ seq: 1 }, { seq: 1 }), false);
  const t = '2026-12-31T10:00:00.000Z';
  assert.equal(recordedAfter({ setAt: t }, { setAt: t }), false);
  assert.equal(recordedAfter({ setAt: '2026-12-31T10:00:01.000Z' }, { setAt: t }), true);
  assert.equal(recordedAfter({}, { setAt: t }), false);
  assert.equal(recordedAfter({ seq: 2 }, {}), false);
});

test('the full gate refuses a final check that ties with a review', () => {
  const m = reviewed();
  rec(m, 'claudeFinalCheck', 'PASS', 'claude');
  rec(m, 'founderApproval', 'YES', 'founder');
  assert.equal(manifestStatus(m, H).green, true);
  const last = Math.max(...['proofread', 'factCheck', 'geoReview', 'imageEyeball'].map((f) => m.recorded[f].seq));
  m.recorded.claudeFinalCheck.seq = last; // ties with the last review; approval still comes after
  assert.equal(manifestStatus(m, H).green, false);
});

test('timestamps are compared as times, and a bad timestamp proves nothing', () => {
  // 10:00 in India is 04:30 UTC, so it is EARLIER than 05:00 UTC, though the string sorts later.
  assert.equal(recordedAfter({ setAt: '2026-12-31T10:00:00+05:30' }, { setAt: '2026-12-31T05:00:00Z' }), false);
  assert.equal(recordedAfter({ setAt: '2026-12-31T05:00:00Z' }, { setAt: '2026-12-31T10:00:00+05:30' }), true);
  assert.equal(recordedAfter({ setAt: 'not a date' }, { setAt: '2026-12-31T05:00:00Z' }), false);
  assert.equal(recordedAfter({ setAt: '2026-12-31T05:00:00Z' }, { setAt: '' }), false);
});

test('the full gate never accepts an image check on a missing hero', () => {
  const m = reviewed();
  rec(m, 'claudeFinalCheck', 'PASS', 'claude');
  rec(m, 'founderApproval', 'YES', 'founder');
  m.recorded.imageEyeball.imageHash = 'missing';
  assert.equal(manifestStatus(m, { ...H, imageHash: 'missing' }).green, false);
});

test('a final check goes stale when any local image of the post changes', () => {
  const m = reviewed();
  rec(m, 'claudeFinalCheck', 'PASS', 'claude');
  m.recorded.claudeFinalCheck.assetsHash = 'a1';
  rec(m, 'founderApproval', 'YES', 'founder');
  assert.equal(manifestStatus(m, { ...H, assetsHash: 'a1' }).green, true);
  assert.equal(manifestStatus(m, { ...H, assetsHash: 'a2' }).green, false);
});
