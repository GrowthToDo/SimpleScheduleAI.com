import { test } from 'node:test';
import assert from 'node:assert/strict';

// Everything here is synthetic except the shape of the rows: invented searches and pages, no network.

const B = await import('../lib/buyer-questions.mjs');

const LONG = 'we are setting up a prn pool for our small hospital who offers technology that automates it';
const windows = { cur: { start: '2026-11-24', end: '2026-12-21' } };
const q = (query, impressions, clicks = 0, position = 8) => ({ query, impressions, clicks, position });
const qp = (query, page, impressions, clicks = 0) => ({ query, page, impressions, clicks, position: 8 });
const seen = (query, days, computer, phone = 0) => ({ query, days, first: '2026-11-24', computer, phone });
const build = (gsc, more = {}) => B.buyerQuestions({ gsc: { windows, ...gsc }, brands: ['acme sched'], ...more });
const find = (r, query) => r.searches.find((s) => s.query === query);

// ---------------------------------------------------------------- labels

test('a long question repeated word for word on most days with no click is likely automated, with its reasons', () => {
  const r = build({ queryCur: [q(LONG, 33)], querySeen: [seen(LONG, 26, 33)] });
  const s = find(r, LONG);
  assert.equal(s.label, 'automated');
  assert.match(s.reasons.join(' '), /26 of 28 days/);
  assert.match(s.reasons.join(' '), /Nobody clicked/);
  assert.match(s.reasons.join(' '), /only on computers/i);
});

test('phone showings do not clear a long question repeated on most days', () => {
  const r = build({ queryCur: [q(LONG, 40)], querySeen: [seen(LONG, 24, 15, 25)] });
  assert.equal(find(r, LONG).label, 'automated');
  assert.doesNotMatch(find(r, LONG).reasons.join(' '), /only on computers/i);
});

test('one click makes any search look human, on Google or on Bing', () => {
  const r = build(
    { queryCur: [q(LONG, 33, 1)], querySeen: [seen(LONG, 26, 33)] },
    { bing: { queries: [q('how do i fill a nite shift when 2 nurses call out at my 20 bed hospital please', 2, 1)] } }
  );
  assert.equal(find(r, LONG).label, 'human');
  assert.equal(r.searches.find((s) => s.bing).label, 'human');
});

test('a short search with phone showings looks human; computers only is not enough to tell', () => {
  const r = build({
    queryCur: [q('nurse scheduling app', 40), q('nurse roster software', 40)],
    querySeen: [seen('nurse scheduling app', 20, 28, 12), seen('nurse roster software', 27, 40)],
  });
  assert.equal(find(r, 'nurse scheduling app').label, 'human');
  const other = find(r, 'nurse roster software');
  assert.equal(other.label, 'unknown');
  assert.match(other.reasons.join(' '), /rank/i);
});

test('under ten showings, or a few days only, is not enough data', () => {
  const r = build({
    queryCur: [q(LONG, 9), q(`${LONG} today`, 30)],
    querySeen: [seen(LONG, 9, 9), seen(`${LONG} today`, 3, 30)],
  });
  assert.ok(r.searches.every((s) => s.label === 'unknown' && s.reasons.length));
});

test('old saved data without the daily counts never gets an automated label, and says what to do', () => {
  const r = build({ queryCur: [q(LONG, 33)] });
  assert.equal(r.seenKnown, false);
  assert.equal(find(r, LONG).label, 'unknown');
  assert.match(find(r, LONG).reasons.join(' '), /Refresh now/);
});

test('no data at all gives an empty answer, not an error', () => {
  const r = B.buyerQuestions({ gsc: null, bing: null, brands: [] });
  assert.deepEqual(r.searches, []);
  assert.equal(r.counts.all, 0);
});

// ---------------------------------------------------------------- buyer tasks

test('each search goes to the job the person is trying to do', () => {
  const cases = {
    'outsourced nurse scheduling': 'outsource',
    'nurse scheduling services': 'outsource',
    'last minute nurse callout coverage': 'cover',
    'prn pool management': 'cover',
    'nurse scheduling software': 'software',
    'acme sched alternatives': 'software',
    'nurse scheduling software cost': 'cost',
    'nurse schedule template excel': 'excel',
    'cms nurse staffing requirements': 'rules',
    'how to make a nursing schedule': 'byhand',
    'nurse scheduling problem python': 'other',
    'prn meaning nursing': 'other',
    'nurse scheduling software free': 'excel',
    'staffing agency software for private duty nursing': 'other',
    'physician scheduling software': 'other',
    'setting up a prn pool, who automates prn nursing jobs scheduling': 'cover',
    'acme sched': 'other',
    'acme sched login': 'other',
    'best outfit for a night shift nurse': 'other',
  };
  Object.assign(cases, {
    'who can build the nurse schedule for a 25 bed hospital?': 'outsource',
    'hire someone to make our nurse schedule': 'outsource',
    'who makes the nurse schedule': 'byhand',
    'who can build a website': 'other',
    'hire someone to clean house': 'other',
    'pay someone to make a staff roster': 'outsource',
    'best 8 vs 12 hour nursing shifts schedule': 'byhand',
    '12 hour shifts vs 8 hour shifts': 'byhand',
    '8 hr vs 12 hr shifts': 'byhand',
    'software for 8 vs 12 hour nursing shifts': 'software',
  });
  for (const [query, task] of Object.entries(cases)) assert.equal(B.taskOf(query, ['acme sched']), task, query);
});

test('no group claims to know a job title or gives a score', () => {
  const text = JSON.stringify(B.TASKS);
  assert.doesNotMatch(text, /\b(CEO|DON|administrator|persona|score)\b/i);
  assert.doesNotMatch(text, /[\u2013\u2014]/);
});

test('a correction moves a search or changes its label, and keeps what the desk thought', () => {
  const r = build(
    { queryCur: [q(LONG, 33)], querySeen: [seen(LONG, 26, 33)] },
    { fixes: { [LONG]: { label: 'human', task: 'software' } } }
  );
  const s = find(r, LONG);
  assert.equal(s.label, 'human');
  assert.equal(s.task, 'software');
  assert.equal(s.deskLabel, 'automated');
  assert.equal(s.deskTask, 'cover');
  assert.equal(s.corrected, true);
});

test('a search called constructor is only a search', () => {
  const r = build({ queryCur: [q('constructor', 12)] }, { fixes: {} });
  assert.equal(find(r, 'constructor').corrected, false);
});

test('no search is hidden: every one is in exactly one group, and the counts add up', () => {
  const r = build({
    queryCur: [q(LONG, 33), q('nurse scheduling software', 50), q('zebra', 1)],
    querySeen: [seen(LONG, 26, 33)],
  });
  assert.equal(
    r.groups.reduce((n, g) => n + g.searches.length, 0),
    3
  );
  assert.equal(r.counts.all, 3);
  assert.equal(r.counts.human + r.counts.automated + r.counts.unknown, 3);
});

// ---------------------------------------------------------------- evidence on the opportunities

const opp = (id, page, query, more = {}) => ({ id, type: 'low-ctr', page, query, isPageEdit: true, ...more });
const SOFT = 'nurse scheduling app';
const buyers = (views = 40) =>
  build({
    queryCur: [q(SOFT, views), q(LONG, 33)],
    qpCur: [qp(SOFT, '/software', views), qp(LONG, '/pool', 33)],
    querySeen: [seen(SOFT, 20, views - 12, 12), seen(LONG, 26, 33)],
  });

test('a page edit carries who it is for and the searches that say so', () => {
  const [o] = B.attachBuyers([opp('a', '/software', SOFT)], buyers());
  assert.equal(o.buyer.task, 'software');
  assert.match(o.buyer.text, /nurse scheduling app/);
  assert.match(o.buyer.text, /40/);
});

test('too few views, a search with no buying job, or an automated search carries no buyer', () => {
  assert.equal(B.attachBuyers([opp('a', '/software', SOFT)], buyers(20))[0].buyer, undefined);
  assert.equal(B.attachBuyers([opp('a', '/software', 'zebra stripes')], buyers())[0].buyer, undefined);
  const [bot] = B.attachBuyers([opp('b', '/pool', LONG)], buyers());
  assert.equal(bot.buyer, undefined);
  assert.match(bot.automated, /26 of 28 days/);
});

test('an AI gap never becomes a buyer idea by itself, but it adds to the evidence of its page', () => {
  const gap = opp('g', '/software', SOFT, { type: 'ai-gap', isPageEdit: false });
  assert.equal(B.attachBuyers([gap], buyers())[0].buyer, undefined);
  const out = B.attachBuyers([gap, opp('a', '/software', SOFT)], buyers());
  assert.match(out[1].buyer.text, /AI answers/);
});
