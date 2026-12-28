// Two things the week page must not lose: a change the founder added from the monthly AI search check
// while it waits its turn in the plan, and the pages he has already asked Google to index.
import test from 'node:test';
import assert from 'node:assert/strict';
import { proposeTop5, queuedAuditLines } from '../lib/week.mjs';
import { indexRequestsOf } from '../lib/api/work.mjs';

const TODAY = '2026-12-28';
const row = (page, more = {}) => ({ page, size: 'big', done: false, ...more });
const mine = row('/blog/excel', { fromAudit: true });
const lines = (improve, more = {}) =>
  queuedAuditLines({ plan: { improve }, items: {}, shown: [], today: TODAY, ...more });

test('a change he added says how many changes of its size come first', () => {
  const [line, ...rest] = lines([row('/blog/a'), row('/blog/b'), row('/blog/s', { size: 'small' }), mine]);
  assert.equal(rest.length, 0);
  assert.match(line, /\/blog\/excel/);
  assert.match(line, /2 big page changes come before it/);
  assert.match(line, /one a week/);
});

test('finished and closed changes are not counted as coming first', () => {
  const items = { 'plan-improve-/blog/b': { status: 'done', doneAt: '2026-12-01' } };
  const [line] = lines([row('/blog/a', { done: true }), row('/blog/b'), row('/blog/c'), mine], { items });
  assert.match(line, /1 big page change comes before it/);
});

test('a change he added that now has its own row in the plan still gets its line', () => {
  const [line] = lines([row('/blog/a'), row('/blog/excel', { added: true }), row('/blog/z')]);
  assert.match(line, /\/blog\/excel.*1 big page change comes before it/);
});

test('nothing before it reads as next in line', () => {
  assert.match(lines([mine])[0], /next in line/);
});

test('no line once it is in this week, finished, or when he added nothing', () => {
  assert.deepEqual(lines([mine], { shown: ['plan-improve-/blog/excel'] }), []);
  const items = { 'plan-improve-/blog/excel': { status: 'done', doneAt: '2026-12-01' } };
  assert.deepEqual(lines([mine], { items }), []);
  assert.deepEqual(lines([row('/blog/a')]), []);
  assert.deepEqual(queuedAuditLines({ plan: null, items: {}, shown: [], today: TODAY }), []);
});

test('the card asking Google to index pages names every page, so Done can remember them', () => {
  const opp = (page) => ({
    id: page,
    type: 'not-indexed',
    adviceGroup: 'not-indexed-linked',
    inbound: 8,
    page,
    title: page,
  });
  const cards = proposeTop5({ plan: null, ranked: [opp('/blog/a'), opp('/blog/b')], today: TODAY });
  assert.deepEqual(cards.find((c) => c.id.startsWith('ask-to-index:')).pages, ['/blog/a', '/blog/b']);
});

test('a finished ask card counts as asking Google about each of its pages, the latest day winning', () => {
  const done = (doneAt, more) => ({ status: 'done', doneAt, ...more });
  const items = {
    'ask-to-index:1': done('2026-12-01', { page: '/blog/a' }),
    'ask-to-index:2': done('2026-12-17', { meta: { pages: ['/blog/a', '/blog/b'] } }),
    'ask-to-index:3': { status: 'new', meta: { pages: ['/blog/c'] } },
    'plan-improve-/blog/d': done('2026-12-17', { page: '/blog/d' }),
  };
  const edits = [
    { kind: 'manual', page: '/blog/b', date: '2026-12-20', subject: 'Requested indexing in Search Console' },
  ];
  assert.deepEqual(
    [...indexRequestsOf({ edits, items })],
    [
      ['/blog/b', '2026-12-20'],
      ['/blog/a', '2026-12-17'],
    ]
  );
});
