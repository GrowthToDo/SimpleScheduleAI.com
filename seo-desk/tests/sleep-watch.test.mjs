// The Mac's sleep cutting a pull short (lib/sleep-watch.mjs, lib/refresh.mjs SLEEP_RETRY, lib/week.mjs).
// Found 5 December 2026: Clarity and the index check failed within seconds of the Mac waking.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.SEO_DESK_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-sleep-'));
const store = await import('../lib/store.mjs');
const refresh = await import('../lib/refresh.mjs');
const week = await import('../lib/week.mjs');
const { makeSleepWatch, SLEEP_ERROR, GAP_MS } = await import('../lib/sleep-watch.mjs');

const T0 = new Date(2026, 11, 5, 10, 0, 0); // 5 December 2026, 10:00 local
const at = (minutes) => new Date(T0.getTime() + minutes * 60000);
const dayOf = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const freshDir = () => {
  process.env.SEO_DESK_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-sleep-'));
};
const okSnap = (source) => ({
  source,
  ok: true,
  status: 'fresh',
  pulledAt: new Date().toISOString(),
  through: '2026-12-02',
  error: null,
  data: {},
});
function pullers(failing = []) {
  const map = {};
  for (const s of refresh.ORDER)
    map[s] = async () => {
      if (failing.includes(s)) throw new Error(`${s} tools/call timed out after 180000ms.`);
      return okSnap(s);
    };
  return map;
}
const settle = async () => {
  for (let i = 0; i < 400 && refresh.refreshRunning(); i++) await new Promise((r) => setTimeout(r, 5));
};
const run = (opts) => refresh.refreshAll({ afterFull: () => {}, ...opts });

test('the sleep watch sees a long gap between beats as a sleep, and only around that gap', () => {
  let t = T0.getTime();
  const w = makeSleepWatch({ now: () => t });
  for (let i = 0; i < 5; i++) {
    w.beat();
    t += 30000;
  }
  assert.equal(w.sleptDuring(T0.getTime(), t), false, 'regular beats: awake');
  const asleepFrom = t - 30000;
  t += 20 * 60000; // the Mac sleeps for 20 minutes
  w.beat();
  assert.equal(w.sleeps().length, 1);
  assert.equal(w.sleptDuring(asleepFrom - 60000, asleepFrom + 60000), true, 'a pull running into the sleep');
  assert.equal(w.sleptDuring(t - 1000, t + 60000), true, 'a pull that began during the sleep');
  assert.equal(w.sleptDuring(T0.getTime(), asleepFrom - 1000), false, 'a pull before it');
  assert.equal(w.sleptDuring(t + 1, t + 60000), false, 'a pull after waking');
  // A gap just under the limit is not a sleep (a busy moment).
  w.beat();
  t += GAP_MS - 1000;
  w.beat();
  assert.equal(w.sleeps().length, 1);
});

test('a pull the Mac slept through says so and is tried again five minutes later', async () => {
  freshDir();
  const map = pullers(['gsc']);
  await run({ pullers: map, now: () => at(0), sleptDuring: () => true });
  const snap = store.readJson('snap/gsc.json');
  assert.equal(snap.status, 'failed');
  assert.equal(snap.error, SLEEP_ERROR);
  const s = store.readJson('state/refresh.json');
  assert.deepEqual(s.retries.gsc, { day: dayOf(T0), count: 0, nextAt: at(5).toISOString(), slept: true });
  assert.deepEqual(refresh.retryFailed({ pullers: map, now: () => at(4) }), [], 'not before five minutes');
  assert.deepEqual(refresh.retryFailed({ pullers: map, now: () => at(5) }), ['gsc']);
  await settle();
});

test('Clarity, never retried after an error, gets one retry after a sleep; the index check up to three', async () => {
  freshDir();
  const map = pullers(['clarity', 'index']);
  const slept = () => true;
  await run({ pullers: map, now: () => at(0), sleptDuring: slept });
  let s = store.readJson('state/refresh.json');
  assert.equal(s.retries.clarity.slept, true);
  assert.equal(s.retries.clarity.nextAt, at(5).toISOString());
  assert.equal(s.retries.index.nextAt, at(5).toISOString());
  assert.deepEqual(refresh.retryFailed({ pullers: map, now: () => at(5) }).sort(), ['clarity', 'index']);
  await settle();
  // The retry slept too: Clarity has used its one, the index check has two left.
  await run({ only: ['clarity', 'index'], pullers: map, now: () => at(6), sleptDuring: slept });
  s = store.readJson('state/refresh.json');
  assert.equal(s.retries.clarity.nextAt, null);
  assert.equal(s.retries.index.nextAt, at(11).toISOString());
  assert.equal(refresh.retryCap('clarity', false, true), 1);
  assert.equal(refresh.retryCap('index', false, true), 3);
  assert.equal(refresh.retryCap('clarity'), 0, 'an ordinary Clarity error is still never retried');
});

test('a failure while the Mac stayed awake keeps its own error and retry rule', async () => {
  freshDir();
  const map = pullers(['clarity']);
  await run({ pullers: map, now: () => at(0), sleptDuring: () => false });
  assert.match(store.readJson('snap/clarity.json').error, /timed out/);
  const r = store.readJson('state/refresh.json').retries.clarity;
  assert.equal(r.hung, true, 'a timeout is still a hang');
  assert.equal(r.slept, undefined);
  assert.equal(r.nextAt, at(60).toISOString());
});

test('This Week words a sleep failure as retried soon after waking, not at the next morning refresh', () => {
  const sources = [{ source: 'clarity', status: 'failed', ageHours: 3, error: SLEEP_ERROR }];
  const [w] = week.worries({ sources, today: '2026-12-05' });
  assert.match(w.watch, /a few minutes after the Mac wakes by itself/);
  assert.match(w.fix, /a few minutes after the Mac wakes, or press Refresh now/);
  assert.doesNotMatch(w.watch, /next morning/);
});
