import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Log entries store `at` as a UTC ISO time, but the founder's month and the Spend page's When column
// follow the machine's local calendar. The zone is set before anything loads, so the test does not
// depend on where it runs: Asia/Kolkata is UTC+5:30, so 20:00 UTC on 31 December is 01:30 on 1 January.
process.env.TZ = 'Asia/Kolkata';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-spend-dates-'));
process.env.SEO_DESK_DATA = root;
process.env.SEO_DESK_TODAY = '2027-01-01';
after(() => fs.rmSync(root, { recursive: true, force: true }));

const { localDay, deskMonthSpend } = await import('../lib/spend.mjs');
const { localDayText } = await import('../static/views/spend.js');

const EVENING_UTC = '2026-12-31T20:00:00.000Z';

test('localDay gives the calendar date in the machine zone, not the UTC date', () => {
  assert.equal(localDay(EVENING_UTC), '2027-01-01');
  assert.equal(localDay('2026-12-31T10:00:00.000Z'), '2026-12-31');
  assert.equal(localDay('2026-12-31T18:29:59.000Z'), '2026-12-31');
  assert.equal(localDay('2026-12-31T18:30:00.000Z'), '2027-01-01');
});

test('localDay is empty for anything that is not a time', () => {
  for (const v of [undefined, null, '', 'not a date', 12]) assert.equal(localDay(v), '');
});

test('a check run on a local evening counts in the local month', () => {
  const log = [{ at: EVENING_UTC, quoted: 0.62, actual: 0.5 }];
  assert.equal(deskMonthSpend(log, '2027-01'), 0.5);
  assert.equal(deskMonthSpend(log, '2026-12'), 0);
});

test('the Spend page shows the same local day', () => {
  assert.equal(localDayText(EVENING_UTC), '2027-01-01');
  assert.equal(localDayText('2026-12-31T10:00:00.000Z'), '2026-12-31');
  assert.equal(localDayText(undefined), '');
});
