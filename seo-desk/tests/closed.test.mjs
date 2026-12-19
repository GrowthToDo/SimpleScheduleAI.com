import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.SEO_DESK_TODAY = '2026-11-26';
const { closedList, kindOf } = await import('../lib/api/ext/closed.mjs');

const TODAY = '2026-11-26';
const items = {
  // Open or in progress: not closed.
  'competitor-change:rival.com': {
    status: 'in-progress',
    since: '2026-11-14',
    meta: { kind: 'card', title: 'rival.com changed its pages' },
  },
  abc: { status: 'new', since: '2026-11-20', meta: { kind: 'opportunity', type: 'low-click-rate', title: 'Open one' } },
  // A desk suggestion done this week, not judged yet.
  c3: {
    status: 'done',
    since: '2026-11-26',
    doneAt: '2026-11-26',
    page: '/blog/eight',
    isPageEdit: true,
    size: 'small',
    meta: {
      kind: 'opportunity',
      type: 'low-click-rate',
      page: '/blog/eight',
      title: '/blog/eight gets fewer clicks',
      isPageEdit: true,
    },
  },
  // A plan change done in October and judged.
  'plan-improve-/blog/old': {
    status: 'done',
    since: '2026-10-02',
    doneAt: '2026-10-02',
    page: '/blog/old',
    isPageEdit: true,
    size: 'big',
    meta: { kind: 'card', title: 'Improve /blog/old', isPageEdit: true },
  },
  // A plan change done long enough ago but not judged.
  'plan-improve-/blog/waiting': {
    status: 'done',
    since: '2026-10-20',
    doneAt: '2026-10-20',
    page: '/blog/waiting',
    isPageEdit: true,
    size: 'big',
    meta: { kind: 'card', title: 'Improve /blog/waiting', isPageEdit: true },
  },
  'news:n1': {
    status: 'ignored',
    since: '2026-11-18',
    reason: 'Not relevant',
    meta: { kind: 'news', title: 'A story' },
  },
  s1: {
    status: 'snoozed',
    since: '2026-11-17',
    snoozeUntil: '2026-12-15',
    notes: [
      { at: '2026-11-17', text: 'first' },
      { at: '2026-11-18', text: 'Leave alone: demand fell.' },
    ],
    meta: {
      kind: 'opportunity',
      type: 'slipping',
      page: '/blog/slip',
      title: '/blog/slip lost 50% of its search views',
      isPageEdit: true,
    },
  },
  'plan-post-1': { status: 'done', since: '2026-11-16', doneAt: '2026-11-16', meta: { kind: 'card', title: 'A post' } },
};
const verdicts = [
  { url: '/blog/old', changeDate: '2026-10-01', judgedOn: '2026-11-01', verdict: 'better', overlapping: false },
  { url: '/blog/other', changeDate: '2026-11-26', judgedOn: '2026-12-26', verdict: 'worse', overlapping: false },
];

test('the closed list holds done, ignored and snoozed items, newest first, never open ones', () => {
  const { rows, counts } = closedList(items, { verdicts, today: TODAY });
  assert.deepEqual(counts, { done: 4, ignored: 1, snoozed: 1 });
  assert.deepEqual(
    rows.map((r) => r.id),
    ['c3', 'news:n1', 's1', 'plan-post-1', 'plan-improve-/blog/waiting', 'plan-improve-/blog/old']
  );
});

test('each closed row says what it was, its page and size, why, and its result', () => {
  const { rows } = closedList(items, { verdicts, today: TODAY });
  const by = Object.fromEntries(rows.map((r) => [r.id, r]));
  assert.equal(by.c3.title, '/blog/eight gets fewer clicks');
  assert.match(by.c3.kind, /^Desk suggestion: /);
  assert.equal(by.c3.size, 'small');
  assert.deepEqual(
    by.c3.result,
    { state: 'wait', from: '2026-12-26' },
    'judged 30 days on, not from a verdict of another page'
  );
  assert.deepEqual(by['plan-improve-/blog/old'].result, { state: 'judged', judgedOn: '2026-11-01', verdict: 'Better' });
  assert.deepEqual(by['plan-improve-/blog/waiting'].result, { state: 'ready' });
  assert.equal(by['news:n1'].reason, 'Not relevant');
  assert.equal(by['news:n1'].result, null, 'only page changes have a result');
  assert.equal(by.s1.until, '2026-12-15');
  assert.equal(by.s1.note, 'Leave alone: demand fell.', 'the latest note');
  assert.equal(by.s1.size, null, 'a snoozed item records no size');
  assert.equal(by['plan-post-1'].kind, 'New post from your plan');
});

test('an overlapped verdict reads as cannot be read', () => {
  const v = [
    { url: '/blog/old', changeDate: '2026-10-02', judgedOn: '2026-11-01', verdict: 'better', overlapping: true },
  ];
  const row = closedList(items, { verdicts: v, today: TODAY }).rows.find((r) => r.id === 'plan-improve-/blog/old');
  assert.deepEqual(row.result, { state: 'unreadable', judgedOn: '2026-11-01' });
});

test('kinds read plainly', () => {
  assert.equal(kindOf('verdict-due', {}), 'Check of past changes');
  assert.equal(kindOf('news:x', {}), 'Newsroom story');
  assert.equal(kindOf('zzz', {}), 'Desk task');
  assert.equal(closedList({}, { today: TODAY }).rows.length, 0);
});

test('the page words: status and result lines read plainly', async () => {
  const { statusText, resultText } = await import('../static/views/closed.js');
  const fmt = { date: (d) => `D(${d})` };
  assert.equal(statusText({ status: 'done', date: '2026-11-26' }, fmt), 'Done on D(2026-11-26)');
  assert.equal(statusText({ status: 'snoozed', until: '2026-12-15' }, fmt), 'Put away until D(2026-12-15)');
  assert.equal(resultText(null, fmt), null);
  assert.equal(resultText({ state: 'wait', from: '2026-12-26' }, fmt), 'Can be judged from D(2026-12-26).');
  assert.equal(
    resultText({ state: 'judged', verdict: 'Better', judgedOn: '2026-11-01' }, fmt),
    'Better (judged on D(2026-11-01)).'
  );
  for (const t of [
    statusText({ status: 'ignored', date: 'x' }, fmt),
    resultText({ state: 'unreadable', judgedOn: 'x' }, fmt),
    resultText({ state: 'ready' }, fmt),
  ])
    assert.ok(!/[–—]/.test(t), 'no dashes');
});

test('the Closed page names itself and the results page from the current page names', async () => {
  const { resultText } = await import('../static/views/closed.js');
  const { entryFor } = await import('../static/views/nav.js');
  const fmt = { date: (d) => d };
  assert.equal(resultText({ state: 'ready' }, fmt), `Ready to judge on the ${entryFor('results').label} page.`);
  assert.doesNotMatch(resultText({ state: 'ready' }, fmt), /Did it work/);
  const { readFile } = await import('node:fs/promises');
  const source = await readFile(new URL('../static/views/closed.js', import.meta.url), 'utf8');
  assert.match(source, /h1', \{ class: 'page-title' \}, entryFor\('closed'\)\.label/, 'the h1 is the sidebar name');
});
