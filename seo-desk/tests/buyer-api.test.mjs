import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// The buyer view's address, its corrections, the leads panel's address and both screens. Invented data,
// a temp data folder, and a stand-in for the lead tracker: nothing real is read or called.

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-buyer-api-'));
fs.mkdirSync(path.join(root, 'snap'), { recursive: true });
fs.mkdirSync(path.join(root, 'state'), { recursive: true });
process.env.SEO_DESK_DATA = root;
process.env.SEO_DESK_REPO = path.join(root, 'repo');
process.env.SEO_DESK_TODAY = '2026-12-24';
after(() => fs.rmSync(root, { recursive: true, force: true }));

const LONG = 'we are setting up a prn pool for our small hospital—who offers technology that automates it';
const SOFT = 'nurse scheduling app';
const windows = { cur: { start: '2026-11-24', end: '2026-12-21' }, prev: { start: '2026-10-27', end: '2026-11-23' } };
const num = (query, impressions) => ({ query, impressions, clicks: 0, position: 8 });
fs.writeFileSync(
  path.join(root, 'snap', 'gsc.json'),
  JSON.stringify({
    source: 'gsc',
    ok: true,
    pulledAt: '2026-12-24T01:00:00Z',
    through: '2026-12-21',
    data: {
      windows,
      siteDaily: [{ date: '2026-12-21', clicks: 0, impressions: 73, position: 8 }],
      pageDaily: [],
      queryCur: [num(SOFT, 40), num(LONG, 33)],
      qpCur: [
        { ...num(SOFT, 40), page: '/software' },
        { ...num(LONG, 33), page: '/pool' },
      ],
      querySeen: [
        { query: SOFT, days: 20, first: '2026-11-24', computer: 28, phone: 12 },
        { query: LONG, days: 26, first: '2026-11-24', computer: 33, phone: 0 },
      ],
    },
  })
);

const { routes } = await import('../lib/api/ext/buyer-questions.mjs');
const { makeLeadsRoutes } = await import('../lib/api/ext/leads.mjs');
const { buyersPanel } = await import('../static/views/buyers.js');
const { leadsBody } = await import('../static/views/leads.js');
const { fakeH, installDocument, textOf } = await import('./helpers/fake-dom.mjs');

const call = (list, method, url, body) => {
  const u = new URL(url, 'http://desk');
  const r = list.find((x) => x.method === method && x.path === u.pathname);
  return Promise.resolve().then(() => r.handler({ url: u, body: async () => body }));
};
const view = () => call(routes, 'GET', '/api/buyer-questions');

test('the view lists every search in a group, with its label, reasons and the days it covers', async () => {
  const r = await view();
  assert.equal(r.counts.all, 2);
  const cover = r.groups.find((g) => g.key === 'cover').searches[0];
  assert.equal(cover.query, LONG);
  assert.equal(cover.label, 'automated');
  assert.ok(cover.reasons.length >= 2);
  assert.equal(r.range.start, '2026-11-24');
  assert.equal('pageRows' in r, false);
  assert.match(r.note, /hides/);
});

test('a correction is saved, shown at once, and can be undone', async () => {
  await call(routes, 'POST', '/api/buyer-questions', { query: LONG, label: 'human', task: 'software' });
  let s = (await view()).groups.find((g) => g.key === 'software').searches.find((x) => x.query === LONG);
  assert.equal(s.label, 'human');
  assert.equal(s.corrected, true);
  await call(routes, 'POST', '/api/buyer-questions', { query: LONG, undo: true });
  s = (await view()).groups.find((g) => g.key === 'cover').searches.find((x) => x.query === LONG);
  assert.equal(s.label, 'automated');
});

test('a correction keeps only what differs from the desk, so setting it back is the same as undoing it', async () => {
  await call(routes, 'POST', '/api/buyer-questions', { query: LONG, label: 'human', task: 'cover' });
  const file = path.join(root, 'state', 'buyer-questions.json');
  assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(file, 'utf8'))[LONG]).sort(), ['at', 'label']);
  await call(routes, 'POST', '/api/buyer-questions', { query: LONG, label: 'automated', task: 'cover' });
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), {});
});

test('an unknown search, group or label is refused', async () => {
  const bad = (body) => assert.rejects(call(routes, 'POST', '/api/buyer-questions', body), (e) => e.status === 400);
  await bad({ query: 'never seen', label: 'human' });
  await bad({ query: LONG, label: 'robot' });
  await bad({ query: LONG, task: 'nope' });
  await bad({ query: LONG });
  await bad({ query: '__proto__', label: 'human' });
});

// ---------------------------------------------------------------- leads

const leads = (fetchImpl) => call(makeLeadsRoutes({ fetchImpl }), 'GET', '/api/leads');

test('leads: only the counts by source come through, never a name or an email', async () => {
  const website = {
    leads: 3,
    by_channel: [
      { name: 'AI assistant', leads: 3, qualified: 2, call_held: 1, pilot: 0, customer: 0, email: 'a@b.org' },
    ],
  };
  const r = await leads(async () => ({
    ok: true,
    json: async () => ({ website, people: [{ name: 'Pat', email: 'a@b.org' }] }),
  }));
  assert.deepEqual(r, {
    state: 'ok',
    total: 3,
    channels: [{ name: 'AI assistant', leads: 3, qualified: 2, callHeld: 1, pilot: 0, customer: 0 }],
  });
});

test('leads: a tracker that is closed or answers oddly is said plainly, never shown as zero', async () => {
  const closed = await leads(async () => {
    throw new Error('connect ECONNREFUSED');
  });
  assert.equal(closed.state, 'off');
  assert.equal('total' in closed, false);
  assert.equal((await leads(async () => ({ ok: true, json: async () => ({}) }))).state, 'off');
  assert.equal((await leads(async () => ({ ok: false }))).state, 'off');
});

// ---------------------------------------------------------------- the screens

const fmt = {
  num: (n) => String(n),
  position: (n) => String(n),
  range: () => '24 Nov to 21 Dec',
  plural: (n, one, many) => `${n} ${n === 1 ? one : many}`,
};

test('the buyer view draws the labels with their reasons, and says what Google hides', async () => {
  installDocument();
  const data = await view();
  const box = buyersPanel(data, { h: fakeH, fmt, params: new URLSearchParams(), api: {}, toast() {} });
  const text = textOf(box);
  assert.match(text, /Likely automated/);
  assert.match(text, /Looks human/);
  assert.match(text, /nurse scheduling app/);
  assert.match(text, /hides/);
  assert.doesNotMatch(text, /undefined|null|NaN|[\u2013\u2014]/);
});

test('the leads panel shows the sources, or says the tracker is closed', () => {
  installDocument();
  const channels = [{ name: 'AI assistant', leads: 3, qualified: 2, callHeld: 1, pilot: 0, customer: 0 }];
  assert.match(textOf(leadsBody({ state: 'ok', total: 3, channels }, { h: fakeH, fmt })), /AI assistant/);
  assert.match(textOf(leadsBody({ state: 'off' }, { h: fakeH, fmt })), /not open/);
  assert.match(textOf(leadsBody({ state: 'ok', total: 0, channels: [] }, { h: fakeH, fmt })), /No website lead/);
});
