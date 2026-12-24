import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Buyer evidence from the pull to the week and the brief. Invented searches and pages, no network.

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-buyer-week-'));
process.env.SEO_DESK_DATA = root;
after(() => fs.rmSync(root, { recursive: true, force: true }));

const { seenOf, pullGsc } = await import('../lib/sources/gsc.mjs');
const { proposeTop5 } = await import('../lib/week.mjs');
const { brief } = await import('../lib/brief.mjs');
const { detectAiGap } = await import('../lib/rules.mjs');
const { parseLinkOnlyEdits, readContentEdits } = await import('../lib/sources/local.mjs');

const TODAY = '2026-12-24';

// ---------------------------------------------------------------- the pull

test('seenOf counts the days a search came back, its first day, and phones apart from computers', () => {
  const days = [
    { query: 'A b', date: '2026-12-02', impressions: 2 },
    { query: 'A b', date: '2026-12-01', impressions: 1 },
  ];
  const devices = [
    { query: 'A b', device: 'DESKTOP', impressions: 1 },
    { query: 'A b', device: 'MOBILE', impressions: 1 },
    { query: 'A b', device: 'TABLET', impressions: 1 },
  ];
  assert.deepEqual(seenOf(days, devices), [{ query: 'A b', days: 2, first: '2026-12-01', computer: 1, phone: 2 }]);
});

const session = (failOn = null) => ({
  async call(_tool, { dimensions }) {
    if (dimensions === failOn) throw new Error('one pull failed');
    const row = { query: 'nurse roster', page: '/a', date: '2026-12-20', device: 'MOBILE', country: 'usa' };
    return { rows: [{ ...row, clicks: 0, impressions: 5, position: 4 }] };
  },
  close() {},
});

test('the pull keeps the days and devices of each search', async () => {
  const snap = await pullGsc({ today: TODAY, session: session() });
  assert.deepEqual(snap.data.querySeen, [
    { query: 'nurse roster', days: 1, first: '2026-12-20', computer: 0, phone: 5 },
  ]);
});

test('when only the days cannot be pulled, the rest of the refresh still counts', async () => {
  const snap = await pullGsc({ today: TODAY, session: session('query,date') });
  assert.equal(snap.ok, true);
  assert.equal(snap.data.querySeen, null);
  assert.equal(snap.data.queryCur.length, 1);
});

// ---------------------------------------------------------------- the week

const opp = (id, page, more = {}) => ({
  id,
  type: 'strengthen-page',
  title: `Edit ${page}`,
  measured: 'It was shown often.',
  action: 'Add a section.',
  test: 'Judged later.',
  page,
  isPageEdit: true,
  size: 'big',
  score: { total: 50 },
  ...more,
});
const buyer = {
  task: 'software',
  label: 'Choose scheduling software',
  text: 'For people trying to choose scheduling software.',
};
const week = (ranked, more = {}) =>
  proposeTop5({
    plan: null,
    ranked,
    due: [],
    worries: [],
    openWork: [],
    frozen: new Map(),
    recent: new Map(),
    items: {},
    today: TODAY,
    size: 5,
    through: '2026-12-21',
    ...more,
  });
const edits = (cards) => cards.filter((c) => c.slot === 'page-edit').map((c) => c.page);

test('the week prefers the page buyers look for, says why, and carries the evidence', () => {
  const cards = week([opp('a', '/blog/a'), opp('b', '/blog/b', { buyer })]);
  assert.deepEqual(edits(cards), ['/blog/b']);
  const card = cards.find((c) => c.page === '/blog/b');
  assert.match(card.why, /trying to choose scheduling software/);
  assert.equal(card.buyer.task, 'software');
});

test('at most one buyer idea a week: the other slot goes to the best ranked edit', () => {
  const cards = week([
    opp('s1', '/blog/s1', { size: 'small' }),
    opp('b1', '/blog/b1', { buyer }),
    opp('s2', '/blog/s2', { size: 'small', buyer }),
  ]);
  assert.deepEqual(edits(cards), ['/blog/b1', '/blog/s1']);
});

test('a plan row and a pinned page both come before a buyer idea', () => {
  const ranked = [opp('a', '/blog/a'), opp('b', '/blog/b', { buyer })];
  const plan = { posts: [], improve: [{ page: '/blog/p', search: 'x', todo: 'BIG: do it', done: false }] };
  assert.deepEqual(edits(week(ranked, { plan })), ['/blog/p']);
  const items = { a: { status: 'new', pinnedWeek: '2026-12-21' } };
  assert.deepEqual(edits(week(ranked, { items })), ['/blog/a']);
});

test('a held page is never proposed, whoever looks for it', () => {
  const frozen = new Map([['/blog/b', { since: '2026-12-10', until: '2027-01-07', size: 'big' }]]);
  assert.deepEqual(edits(week([opp('b', '/blog/b', { buyer })], { frozen })), []);
});

test('an edit aimed at a search that looks automated is not chosen, and an empty week stays empty', () => {
  assert.deepEqual(week([opp('x', '/blog/x', { automated: 'Came back on 26 of 28 days.' })]), []);
  assert.deepEqual(week([]), []);
});

test('a pinned edit is chosen even when its search looks automated', () => {
  const items = { x: { status: 'new', pinnedWeek: '2026-12-21' } };
  assert.deepEqual(edits(week([opp('x', '/blog/x', { automated: 'Reasons.' })], { items })), ['/blog/x']);
});

// ---------------------------------------------------------------- the brief

test('the brief says who the change is for, or warns that the search looks automated', () => {
  assert.match(brief(opp('b', '/blog/b', { buyer })), /Who it is for: For people trying to choose/);
  assert.match(brief(opp('x', '/blog/x', { automated: 'Came back on 26 of 28 days.' })), /Caution: .*26 of 28 days/);
  assert.doesNotMatch(brief(opp('a', '/blog/a')), /Who it is for|Caution/);
});

// ---------------------------------------------------------------- the AI answer wording

test('the AI answer card says what the check measured: being cited, not being named', () => {
  const row = { keyword: 'nurse roster', platform: 'chat_gpt', ourPresent: false, competitors: [['rival.com', 2]] };
  const local = { aeo: [{ date: '2026-12-01', rows: [row] }], livePages: [], registry: [] };
  const [o] = detectAiGap({ gsc: null, local }, { moneyPages: [], brands: [], thresholds: {}, today: TODAY });
  assert.match(o.measured, /without citing our site/);
  assert.match(o.test, /is our site cited/);
  assert.doesNotMatch(`${o.measured} ${o.test}`, /nam(ed|ing)/);
});

// ---------------------------------------------------------------- link swaps

const FILE = 'src/data/post/a-guide.md';
const patch = (hash, removed, added, file = FILE) =>
  [
    `@@${hash}`,
    '',
    `diff --git a/${file} b/${file}`,
    `--- a/${file}`,
    `+++ b/${file}`,
    '@@ -5 +5 @@',
    ...removed.map((l) => `-${l}`),
    ...added.map((l) => `+${l}`),
  ].join('\n');

test('an edit that only swaps links, with the name of the source, is found; a rewritten line is a real edit', () => {
  const old = 'See [the rule](https://old.org/a), Old Library.';
  const log = [
    patch('aaa', [old], ['See [the rule](https://new.gov/b), Old Library.']),
    patch('bbb', [old], ['See [the rule](https://new.gov/b), eCFR.']),
    patch('ccc', [old], ['Hospitals must follow [the rule](https://new.gov/b) from January, Old Library.']),
    patch('ddd', [], ['See [the rule](https://new.gov/b).']),
    patch('eee', ['Rest is 8 hours.'], ['Rest is 10 hours.']),
  ].join('\n');
  assert.deepEqual([...parseLinkOnlyEdits(log)], [`aaa|${FILE}`, `bbb|${FILE}`]);
});

test('a commit that only swaps link addresses does not count as a page change', () => {
  const calls = [];
  const git = (args) => {
    calls.push(args);
    return args.includes('-p')
      ? patch('aaa', ['[x](https://old.org)'], ['[x](https://new.org)'])
      : `@@aaa|2026-12-23|fix links\n\n20\t20\t${FILE}\n@@bbb|2026-12-22|new section\n\n30\t2\t${FILE}\n`;
  };
  const out = readContentEdits({ repoRoot: '/nowhere', today: TODAY, git });
  assert.deepEqual(
    out.map((e) => e.commit),
    ['bbb']
  );
  assert.equal(calls.length, 2);
});
