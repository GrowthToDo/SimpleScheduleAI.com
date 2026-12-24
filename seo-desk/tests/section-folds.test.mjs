import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  installDocument,
  fakeH,
  mount,
  textOf,
  walk,
  hasClass,
  click,
  clickAsync,
  fireNow,
} from './helpers/fake-dom.mjs';

// Navigation redesign, task 6: This week and Did it work? open on what matters and fold every other
// section behind a title that shows a count. The page views are drawn here with the shared fake
// document (no jsdom in this repo). Every name and number is invented.

const { fold } = await import('../static/views/show-more.js');
// The page modules reach app.js, which starts the shell when a document exists: import them first.
const weekView = await import('../static/views/week.js');
const printWeek = await import('../static/views/print-week.js');
const resultsView = await import('../static/views/results.js');
const { entryFor } = await import('../static/views/nav.js');

installDocument();

const folds = (root) => walk(root).filter((e) => e.tag === 'details' && hasClass(e, 'fold'));
const summaryOf = (d) => textOf(d.children.find((c) => c.tag === 'summary'));
const byTitle = (root, start) => folds(root).find((d) => summaryOf(d).startsWith(start));
const toggle = (d, open) => {
  d.open = open;
  fireNow(d, 'toggle', { target: d });
};
const isRow = (e) => hasClass(e, 'verdict-row');

// ---------------------------------------------------------------- fold itself

test('fold: closed draws a details with "Title (count)" in an h2 inside the summary, and does not call body', () => {
  let calls = 0;
  const d = fold(fakeH, { title: 'Verdicts', count: 39, open: false, body: () => ((calls += 1), fakeH('p', {}, 'x')) });
  assert.equal(d.tag, 'details');
  assert.match(d.attrs.class, /\bfold\b/);
  assert.equal(d.open, false);
  const summary = d.children.find((c) => c.tag === 'summary');
  assert.equal(textOf(summary), 'Verdicts (39)');
  assert.equal(summary.children[0].tag, 'h2', 'the heading stays inside the summary');
  assert.equal(summary.children[0].attrs.class, 'section-title');
  assert.equal(calls, 0, 'a closed fold costs nothing');
});

test('fold: open calls body once, at once', () => {
  let calls = 0;
  const d = fold(fakeH, {
    title: 'Verdicts',
    count: 3,
    open: true,
    body: () => ((calls += 1), fakeH('p', {}, 'inside')),
  });
  assert.equal(calls, 1);
  assert.equal(d.open, true);
  assert.match(textOf(d), /inside/);
  toggle(d, false);
  toggle(d, true);
  assert.equal(calls, 1, 'closing and opening again does not draw it twice');
});

test('fold: a closed fold draws its body once, on the first open', () => {
  let calls = 0;
  const d = fold(fakeH, { title: 'Timeline', count: 8, body: () => ((calls += 1), fakeH('p', {}, 'events')) });
  assert.equal(calls, 0);
  toggle(d, true);
  assert.equal(calls, 1);
  assert.match(textOf(d), /events/);
  toggle(d, false);
  toggle(d, true);
  assert.equal(calls, 1);
});

test('fold: count 0 shows (0); an unknown count shows no count', () => {
  assert.equal(summaryOf(fold(fakeH, { title: 'Past weeks', count: 0, body: () => null })), 'Past weeks (0)');
  assert.equal(summaryOf(fold(fakeH, { title: 'Notes', body: () => null })), 'Notes');
  assert.equal(summaryOf(fold(fakeH, { title: 'Notes', count: null, body: () => null })), 'Notes');
});

test('fold: openFold opens it and draws the body at once (a link into a closed fold)', () => {
  let calls = 0;
  const d = fold(fakeH, { title: 'Worries', count: 2, id: 'x-fold', body: () => ((calls += 1), fakeH('p', {}, 'w')) });
  d.openFold();
  assert.equal(d.open, true);
  assert.equal(calls, 1);
  toggle(d, true);
  assert.equal(calls, 1);
});

test('fold: a fold the founder opened stays open when the page is drawn again', () => {
  const remember = new Map();
  const make = (open) => fold(fakeH, { title: 'Timeline', count: 8, open, remember, body: () => null });
  const first = make(false);
  assert.equal(first.open, false);
  toggle(first, true);
  const second = make(false);
  assert.equal(second.open, true, 'opened by the founder, so it is drawn open again');
  toggle(second, false);
  const third = make(true);
  assert.equal(third.open, false, 'closed by the founder, so it stays closed even where it opens by default');
});

test('fold: the toggle a browser fires for a fold drawn open does not pin it open', () => {
  const remember = new Map();
  const d = fold(fakeH, { title: 'Worries', count: 2, open: true, remember, body: () => null });
  toggle(d, true);
  assert.equal(remember.has('Worries'), false, 'nothing the founder did, so nothing remembered');
  const next = fold(fakeH, { title: 'Worries', count: 0, open: false, remember, body: () => null });
  assert.equal(next.open, false, 'the default decides again when the data changes');
});

test('fold: a fold the founder closed reopens by itself when its count rises past the count it had', () => {
  const remember = new Map();
  const make = (count, open = true) => fold(fakeH, { title: 'Worries', count, open, remember, body: () => null });
  const first = make(3);
  toggle(first, false);
  assert.equal(make(3).open, false, 'same count: stays closed');
  assert.equal(make(2).open, false, 'fewer: stays closed');
  const grown = make(4);
  assert.equal(grown.open, true, 'more than when it was closed: opens again');
  toggle(grown, false);
  assert.equal(make(4).open, false, 'closed again at 4: stays closed at 4');
  assert.equal(make(5).open, true);
  const unknown = fold(fakeH, { title: 'Worries', open: true, remember, body: () => null });
  assert.equal(unknown.open, false, "no count to compare: the founder's choice stands");
});

test('fold: no dash in the summary and no colour literal needed', () => {
  const d = fold(fakeH, { title: 'Past weeks', count: 4, body: () => null });
  assert.equal(/[–—]/.test(summaryOf(d)), false);
});

// ---------------------------------------------------------------- This week

const fmt = {
  num: (n) => String(n),
  plural: (n, a, b) => `${n} ${n === 1 ? a : b}`,
  date: (d) => String(d),
  dateShort: (d) => String(d),
  change: (n) => (Number(n) > 0 ? `+${n}` : String(n)),
  range: () => '',
  position: (n) => String(n),
  isoPlus: () => '2026-12-19',
  ago: () => 'now',
};
const makeCtx = (routes) => ({
  h: fakeH,
  fmt,
  api: {
    get: async (url) => {
      const key = url.split('?')[0];
      if (!(key in routes)) throw new Error(`no fixture for ${url}`);
      return routes[key];
    },
    post: async () => ({}),
  },
  envelope() {},
  mount,
  toast() {},
  reload: async () => {},
  menu() {},
  openDrawer() {},
  closeDrawer() {},
});

const card = (n) => ({
  kind: 'opp',
  id: `opp-${n}`,
  title: `Opportunity ${n}`,
  label: 'Page change',
  chipClass: '',
  measured: 'm',
  action: 'a',
  page: `/blog/p${n}`,
});
const worry = (n) => ({
  id: `w-${n}`,
  kind: 'drop',
  title: `Worry ${n}`,
  measured: 'down 40 clicks',
  fix: 'Look at it',
});

const weekData = (extra = {}) => ({
  weekLabel: 'Week of 14 December',
  top5: [],
  top5Source: 'proposed',
  locked: false,
  sinceLastVisit: ['Nothing changed'],
  counts: { worries: { total: 0, needLook: 0, waiting: 0 }, openOpportunities: 0 },
  worries: [],
  watching: [],
  opportunities: [],
  leaveAlone: [],
  waiting: [],
  blockedOnYou: [],
  pastWeeks: [],
  ...extra,
});

async function drawWeek(data, { posts, menus } = {}) {
  const { render } = weekView;
  const el = fakeH('div', {});
  const ctx = makeCtx({ '/api/week': data });
  if (posts) ctx.api.post = async (url, body) => (posts.push([url, body]), {});
  if (menus) ctx.menu = (anchor, items) => menus.push(items);
  // On the page, the view sits in the document: the Worries tile finds its fold by id.
  document.body.replaceChildren(el);
  await render(el, ctx);
  return el;
}

// ---------------------------------------------------------------- the priorities

const priority = (n, status = 'new') => ({
  id: `c${n}`,
  slot: 'new-post',
  title: `Priority ${n} title`,
  why: `Because reason ${n}`,
  measured: 'm',
  action: `Recommendation ${n}`,
  test: 't',
  state: { status, ...(status === 'done' ? { doneAt: '2026-12-16' } : {}) },
});
const buttonLabels = (root) =>
  walk(root)
    .filter((e) => e.tag === 'button')
    .map(textOf);
const ledgerItems = (el) => walk(el).find((e) => e.tag === 'ol' && e.attrs.class === 'ledger').children;

test('This week: a done priority is one line with no Why or Recommendation text until Details is pressed', async () => {
  const el = await drawWeek(weekData({ top5: [priority(1), priority(2, 'done'), priority(3)] }));
  const [open, done] = ledgerItems(el);
  const line = textOf(done);
  assert.match(line, /Priority 2 title/);
  assert.match(line, /Done on 2026-12-16/);
  assert.match(line, /2/, 'its number');
  assert.equal(/Because reason|Recommendation 2/.test(line), false, 'no Why or Recommendation text');
  assert.ok(buttonLabels(done).includes('Reopen'), 'Reopen stays on the line');
  assert.ok(buttonLabels(done).includes('Details'));
  assert.equal(buttonLabels(done).includes('More ▾') || buttonLabels(done).includes('More'), false);
  click(walk(done).find((e) => e.tag === 'button' && textOf(e) === 'Details'));
  assert.match(textOf(done), /Because reason 2/, 'Details draws the full item');
  assert.match(textOf(open), /Because reason 1/, 'a not-done priority is full from the start');
  assert.equal(buttonLabels(open).includes('Details'), false);
  // leave the shared state as it was found
  click(walk(done).find((e) => e.tag === 'button' && textOf(e) === 'Show less'));
});

test('This week: a completed external page change occupies its numbered slot in the same priority ledger', async () => {
  const small = { ...priority(2), slot: 'page-edit', size: 'small' };
  const el = await drawWeek(
    weekData({
      top5: [priority(1, 'done'), small],
      completedPageChanges: [
        {
          page: '/blog/float-pool',
          size: 'big',
          doneAt: '2026-12-22',
          holdUntil: '2027-01-19',
          judgeFrom: '2027-01-21',
          note: 'Revised float-pool guidance',
          links: { live: 'https://example.com/blog/float-pool' },
        },
      ],
    })
  );
  assert.match(textOf(el), /Done this week\s*2 of 3/);
  const items = ledgerItems(el);
  assert.equal(items.length, 3);
  const [first, completed, third] = items;
  assert.match(textOf(first), /Priority 1 title/);
  assert.match(textOf(completed), /Big page change/);
  assert.equal(walk(completed).find((e) => e.attrs['aria-label'] === 'Priority 2').textContent, '2');
  assert.match(textOf(completed), /float-pool/);
  assert.match(textOf(completed), /Done on 2026-12-22/);
  assert.equal(completed.className, 'is-done-line');
  assert.doesNotMatch(textOf(completed), /Revised float-pool guidance/);
  assert.deepEqual(buttonLabels(completed), ['Details'], 'no reopen or mutation on an already published change');
  assert.ok(walk(third).some((e) => e.attrs['aria-label'] === 'Priority 3'));
  click(walk(completed).find((e) => e.tag === 'button' && textOf(e) === 'Details'));
  assert.match(textOf(completed), /2027-01-19/);
  assert.match(textOf(completed), /2027-01-21/);
  assert.match(textOf(completed), /Revised float-pool guidance/);
  click(walk(completed).find((e) => e.tag === 'button' && textOf(e) === 'Show less'));
  assert.equal(completed.className, 'is-done-line');
});

test('Copy plan and print show both completed changes once, in the same order as This week', async () => {
  const data = weekData({
    top5: [priority(1), { ...priority(2), slot: 'other' }],
    completedPageChanges: ['small', 'big'].map((size) => ({
      page: '/blog/' + size,
      size,
      doneAt: '2026-12-22',
      holdUntil: '2027-01-19',
      judgeFrom: '2027-01-21',
      links: { live: 'https://example.com/blog/' + size },
    })),
  });
  const el = fakeH('div', {});
  const ctx = makeCtx({ '/api/week': data });
  let copied = '';
  ctx.copyText = async (value) => {
    copied = value;
    return true;
  };
  await weekView.render(el, ctx);
  await clickAsync(walk(el).find((e) => e.tag === 'button' && textOf(e) === 'Copy plan'));
  const printEl = fakeH('div', {});
  await printWeek.render(printEl, ctx);
  const printed = textOf(printEl);
  assert.match(printed, /priorities \(4\)/);
  for (const text of [copied, printed]) {
    assert.match(text, /Priority 1 title.*\/blog\/big.*\/blog\/small.*Priority 2 title/s);
    assert.equal(text.match(/2027-01-21/g)?.length, 2);
    assert.equal(text.match(/\/blog\//g)?.length, 2);
  }
});

test('This week: an opened done priority stays open after the page is drawn again', async () => {
  const data = () => weekData({ top5: [priority(1, 'done'), priority(2)] });
  const first = await drawWeek(data());
  click(walk(ledgerItems(first)[0]).find((e) => e.tag === 'button' && textOf(e) === 'Details'));
  const second = await drawWeek(data());
  assert.match(textOf(ledgerItems(second)[0]), /Because reason 1/);
  click(walk(ledgerItems(second)[0]).find((e) => e.tag === 'button' && textOf(e) === 'Show less'));
  const third = await drawWeek(data());
  assert.equal(/Because reason 1/.test(textOf(ledgerItems(third)[0])), false);
});

test('This week: reordering lives under More, Move up and Move down, only where they apply', async () => {
  const posts = [];
  const menus = [];
  const el = await drawWeek(weekData({ top5: [priority(1), priority(2), priority(3)] }), { posts, menus });
  const items = ledgerItems(el);
  for (const li of items) {
    assert.equal(
      walk(li).some((e) => /icon-btn/.test(e.attrs?.class ?? '')),
      false,
      'no arrow buttons on the item'
    );
    assert.ok(
      walk(li).some((e) => e.attrs?.class === 'handle'),
      'the drag handle stays'
    );
  }
  // The note over the list says where reordering is now (no arrows are left to use).
  const note = textOf(el);
  assert.match(note, /Drag the handle, or use Move up and Move down under More, to reorder\./);
  assert.doesNotMatch(note, /arrows/);
  const labelsOf = (li) => {
    menus.length = 0;
    click(walk(li).find((e) => e.tag === 'button' && /^More/.test(textOf(e))));
    return menus.at(-1).map((x) => x.label);
  };
  const first = labelsOf(items[0]);
  assert.ok(first.includes('Move down') && !first.includes('Move up'), `first: ${first}`);
  const mid = labelsOf(items[1]);
  assert.ok(mid.includes('Move up') && mid.includes('Move down'), `middle: ${mid}`);
  const last = labelsOf(items[2]);
  assert.ok(last.includes('Move up') && !last.includes('Move down'), `last: ${last}`);
  // The same reorder the arrows did.
  labelsOf(items[1]);
  await menus
    .at(-1)
    .find((x) => x.label === 'Move up')
    .onSelect();
  assert.deepEqual(posts.at(-1), ['/api/week/top5', { ids: ['c2', 'c1', 'c3'] }]);
  labelsOf(items[0]);
  await menus
    .at(-1)
    .find((x) => x.label === 'Move down')
    .onSelect();
  assert.deepEqual(posts.at(-1), ['/api/week/top5', { ids: ['c2', 'c1', 'c3'] }]);
  labelsOf(items[2]);
  await menus
    .at(-1)
    .find((x) => x.label === 'Move up')
    .onSelect();
  assert.deepEqual(posts.at(-1), ['/api/week/top5', { ids: ['c1', 'c3', 'c2'] }]);
});

test('This week: a locked plan has no Move up or Move down and no drag handle', async () => {
  const menus = [];
  const el = await drawWeek(weekData({ locked: true, top5: [priority(1), priority(2)] }), { menus });
  const li = ledgerItems(el)[0];
  assert.equal(
    walk(li).some((e) => e.attrs?.class === 'handle'),
    false
  );
  const more = walk(li).find((e) => e.tag === 'button' && /^More/.test(textOf(e)));
  if (more) {
    click(more);
    assert.equal(
      menus.at(-1).some((x) => /^Move/.test(x.label)),
      false
    );
  }
});

test('This week: priorities stay a plain section; worries open with their first 3; the rest are closed folds with counts', async () => {
  const el = await drawWeek(
    weekData({
      worries: [1, 2, 3, 4, 5].map(worry),
      counts: { worries: { total: 5, needLook: 5, waiting: 0 }, openOpportunities: 12 },
      opportunities: [1, 2, 3, 4].map(card),
      leaveAlone: [{ page: '/blog/a', reason: 'edited lately' }],
      waiting: [{ dateText: '1 Jan', title: 'A verdict' }],
      blockedOnYou: [{ id: 'b1', title: 'Pick a date:', section: 'Open work' }],
      pastWeeks: [{ weekLabel: 'Week of 7 December', doneCount: 2, cards: [], locked: true }],
    })
  );
  const titles = folds(el).map(summaryOf);
  assert.deepEqual(titles, [
    'Waiting on you (1)',
    'Worries (5)',
    'Biggest opportunities (4)',
    'Pages to leave alone (1)',
    'Waiting (1)',
    'Past weeks (1)',
  ]);
  // The title and its count are two things: the heading, and a muted count beside it.
  const priorities = walk(el).find((e) => e.tag === 'h2' && textOf(e) === "This week's priorities");
  assert.ok(priorities, 'the priorities heading has no count in its words');
  assert.equal(
    walk(el).filter((e) => e.attrs?.class === 'panel-count' && textOf(e) === '0').length,
    1,
    'the count is a panel-count'
  );
  assert.equal(
    folds(el).some((d) => summaryOf(d).startsWith("This week's priorities")),
    false,
    'the priorities are never folded'
  );
  const w = byTitle(el, 'Worries');
  assert.equal(w.open, true, 'worries are open when there are some');
  assert.equal(w.attrs.id, 'week-worries');
  const worryRows = walk(w).filter((e) => e.attrs?.class === 'item-row');
  assert.equal(worryRows.length, 3, 'the first 3 show, each as a row card');
  assert.equal(
    walk(w).some((e) => e.tag === 'li' && e.attrs.class === 'worry'),
    false,
    'no full worry block any more'
  );
  for (const r of worryRows) {
    const labels = walk(r)
      .filter((e) => e.tag === 'button')
      .map(textOf);
    assert.ok(labels.includes('Details'), 'every row has Details');
    assert.ok(labels.length <= 2, `a row shows its one button and Details, not the whole card: ${labels}`);
  }
  assert.ok(
    walk(w).some((e) => e.tag === 'button' && textOf(e) === 'Show all 5 worries'),
    'and Show all names the rest'
  );
  for (const t of ['Biggest opportunities', 'Pages to leave alone', 'Waiting', 'Waiting on you', 'Past weeks']) {
    assert.equal(byTitle(el, t).open, false, `${t} starts closed`);
  }
  // A closed fold has drawn nothing: the opportunities' cards are not built yet.
  assert.equal(
    walk(byTitle(el, 'Biggest opportunities')).some((e) => e.tag === 'article'),
    false
  );
});

test('This week: with no worries the Worries fold is closed and says (0)', async () => {
  const el = await drawWeek(weekData());
  const w = byTitle(el, 'Worries');
  assert.equal(summaryOf(w), 'Worries (0)');
  assert.equal(w.open, false);
});

test('This week: the Worries tile opens the closed fold before it scrolls there', async () => {
  const el = await drawWeek(weekData());
  const tile = walk(el).find((e) => e.tag === 'button' && e.attrs.title === 'Show the worries');
  const w = byTitle(el, 'Worries');
  assert.equal(w.open, false);
  click(tile);
  assert.equal(w.open, true, 'opened first');
  assert.equal(w.scrolled, 1, 'then scrolled to');
  assert.match(textOf(w), /Nothing needs you this week/, 'and the body is drawn');
});

test('This week: a fold the founder opened stays open after a redraw', async () => {
  const first = await drawWeek(weekData({ pastWeeks: [{ weekLabel: 'W', doneCount: 1, cards: [], locked: true }] }));
  toggle(byTitle(first, 'Past weeks'), true);
  const second = await drawWeek(weekData({ pastWeeks: [{ weekLabel: 'W', doneCount: 1, cards: [], locked: true }] }));
  assert.equal(byTitle(second, 'Past weeks').open, true);
  assert.equal(byTitle(second, 'Biggest opportunities').open, false, 'what was not opened stays closed');
});

// ---------------------------------------------------------------- Did it work?

const verdict = (n) => ({
  id: `v-${n}`,
  page: `/blog/post-${n}`,
  changeDate: `2026-11-${String((n % 28) + 1).padStart(2, '0')}`,
  judgedOn: '2026-12-10',
  verdict: n % 2 ? 'better' : 'worse',
  verdictText: n % 2 ? 'Better' : 'Worse',
  batch: false,
  pages: [],
  before: { impressions: 100, clicks: 10, position: 8 },
  after: { impressions: 172, clicks: 40, position: 7 },
  impChange: 72.6,
  control: { impPct: 0.05 },
  nearUpdates: [],
});
const row = (n, extra = {}) => ({
  page: `/blog/q${n}`,
  changeDate: '2026-12-01',
  subject: `edit ${n}`,
  kind: 'git',
  judgeFrom: '2027-01-01',
  judgeFromText: '1 January',
  ...extra,
});

const resultsData = (extra = {}) => ({
  through: '2026-12-17',
  frozen: [],
  pending: [],
  due: [],
  verdicts: [],
  moneyPageVerdicts: [],
  verdictCounts: { changes: 0, text: '', pageResults: 0 },
  dueReady: { readable: 0, unreadable: 0, judgeText: '' },
  leaveAlone: [],
  leaveAloneSummary: { name: 'Pages to leave alone', count: 0, text: '' },
  annotations: [],
  timeline: [],
  ...extra,
});

async function drawResults(data, { lessons = null } = {}) {
  const { render } = resultsView;
  const el = fakeH('div', {});
  await render(
    el,
    makeCtx({
      '/api/results': data,
      '/api/search': null,
      '/api/jobs': { jobs: [], running: null },
      '/api/lessons': lessons,
    })
  );
  return el;
}

test('Did it work?: verdicts open with the newest 10; due is closed when nothing can be judged; the rest are closed folds with counts', async () => {
  const verdicts = Array.from({ length: 39 }, (_, i) => verdict(i + 1));
  const el = await drawResults(
    resultsData({
      verdicts,
      pending: [row(1), row(2), row(3)],
      leaveAlone: [{ page: '/blog/a', reason: 'edited', until: '2027-01-01' }],
      annotations: [{ id: 'a1', date: '2026-12-01', title: 'Core update' }],
      timeline: [{ date: '2026-12-01', kind: 'edit', label: 'Edit', count: 1 }],
    }),
    {
      lessons: {
        counts: { trial: 1, proven: 0, dropped: 0 },
        items: [{ id: 'l1', text: 'A lesson', status: 'trial', createdOn: '2026-12-01', verdicts: [] }],
      },
    }
  );
  assert.deepEqual(folds(el).map(summaryOf), [
    'Verdicts (39)',
    'Due for a verdict (0)',
    'Waiting for a verdict (3)',
    'Pages to leave alone (1)',
    'Your notes (1)',
    'What we have learned (1)',
    'Timeline (1)',
  ]);
  const v = byTitle(el, 'Verdicts');
  assert.equal(v.open, true);
  assert.equal(walk(v).filter((e) => isRow(e)).length, 10, 'the newest 10, one line each');
  assert.equal(
    walk(v).some((e) => e.tag === 'article'),
    false,
    'no full card until Details'
  );
  assert.ok(walk(v).some((e) => e.tag === 'button' && textOf(e) === 'Show all 39 verdicts'));
  assert.equal(byTitle(el, 'Due for a verdict').open, false);
  for (const t of ['Waiting for a verdict', 'Pages to leave alone', 'Your notes', 'What we have learned', 'Timeline']) {
    assert.equal(byTitle(el, t).open, false, `${t} starts closed`);
  }
  // Closed folds have drawn nothing.
  assert.equal(
    walk(byTitle(el, 'Timeline')).some((e) => e.tag === 'ul'),
    false
  );
  assert.equal(
    walk(byTitle(el, 'Your notes')).some((e) => e.tag === 'ul'),
    false
  );
});

test('Did it work?: Due for a verdict opens when something can be judged now', async () => {
  const el = await drawResults(
    resultsData({
      due: [row(1, { judgeFrom: '2026-12-10' })],
      dueReady: { readable: 1, unreadable: 0, judgeText: 'One change can be judged today.' },
    })
  );
  const d = byTitle(el, 'Due for a verdict');
  assert.equal(summaryOf(d), 'Due for a verdict (1)');
  assert.equal(d.open, true);
});

test('Did it work?: a verdict filter still applies to the whole list, then shows its newest 10', async () => {
  const verdicts = Array.from({ length: 39 }, (_, i) => verdict(i + 1)); // 20 better, 19 worse
  const el = await drawResults(resultsData({ verdicts }));
  const v = byTitle(el, 'Verdicts');
  const better = walk(v).find((e) => e.tag === 'button' && /^Better/.test(textOf(e)));
  click(better);
  assert.equal(walk(v).filter((e) => isRow(e)).length, 10);
  assert.ok(walk(v).some((e) => e.tag === 'button' && textOf(e) === 'Show all 20 verdicts'));
});

test('Did it work?: the page heading is the name the tab shows', async () => {
  const el = await drawResults(resultsData());
  const h1 = walk(el).find((e) => e.tag === 'h1');
  assert.equal(textOf(h1), entryFor('results').label);
});

test('Did it work?: the Verdicts header counts page results, the same set the filter chips count', async () => {
  const judged = Array.from({ length: 4 }, (_, i) => verdict(i + 1));
  const waiting = [
    { ...verdict(5), verdict: 'too-early', verdictText: 'Too early' },
    { ...verdict(6), verdict: 'too-early', verdictText: 'Too early' },
  ];
  const el = await drawResults(resultsData({ verdicts: [...judged, ...waiting] }));
  assert.equal(summaryOf(byTitle(el, 'Verdicts')), 'Verdicts (4)', 'the two waiting rows are not page results');
  const v = byTitle(el, 'Verdicts');
  const all = walk(v).find((e) => e.tag === 'button' && /^All/.test(textOf(e)));
  assert.match(textOf(all), /All\s*4/, 'the All chip says the same number');
});

test('Did it work?: the empty lessons line says where Add a lesson is', async () => {
  const el = await drawResults(resultsData(), { lessons: { counts: {}, items: [] } });
  const learned = byTitle(el, 'What we have learned');
  toggle(learned, true);
  const text = textOf(learned);
  assert.match(
    text,
    /No lesson yet\. Press Add a lesson here, or open Details on a verdict above and press Add a lesson there/
  );
  assert.ok(
    walk(learned).some((e) => e.tag === 'button' && textOf(e) === 'Add a lesson'),
    'the button the line points to is there'
  );
});

test('Did it work?: opening a closed fold draws its body, and a redraw keeps it open', async () => {
  const data = () => resultsData({ annotations: [{ id: 'a1', date: '2026-12-01', title: 'Core update' }] });
  const first = await drawResults(data());
  const notes = byTitle(first, 'Your notes');
  toggle(notes, true);
  assert.match(textOf(notes), /Core update/);
  const second = await drawResults(data());
  assert.equal(byTitle(second, 'Your notes').open, true, 'still open after the page redraws');
  assert.equal(byTitle(second, 'Timeline').open, false);
});

test('Did it work?: a verdict is one line with five parts, and no table until Details is pressed', async () => {
  const el = await drawResults(resultsData({ verdicts: [verdict(1)] }));
  const v = byTitle(el, 'Verdicts');
  const rowEl = walk(v).find((e) => isRow(e));
  const line = textOf(rowEl);
  assert.match(line, /Better/, 'the verdict word');
  assert.match(line, /\/blog\/post-1/, 'the page path');
  assert.match(line, /2026-11-02/, 'the change date');
  assert.match(line, /\+72\.6/, 'the views change');
  assert.match(line, /\+30/, 'the clicks change');
  assert.equal(
    walk(rowEl).some((e) => e.tag === 'table'),
    false,
    'no table yet'
  );
  const details = walk(rowEl).find((e) => e.tag === 'button' && textOf(e) === 'Details');
  assert.ok(details, 'a Details button');
  click(details);
  const open = walk(v).find((e) => isRow(e));
  assert.equal(
    walk(open).some((e) => e.tag === 'table'),
    true,
    'the before and after table'
  );
  assert.match(textOf(open), /typical page/, 'the typical page line');
  assert.match(textOf(open), /See this page/);
  const less = walk(open).find((e) => e.tag === 'button' && textOf(e) === 'Show less');
  assert.ok(less);
  click(less); // leave the shared state as it was found
});

test('Did it work?: a verdict that was opened stays open after the page is drawn again', async () => {
  const data = () => resultsData({ verdicts: [verdict(1), verdict(2)] });
  const first = await drawResults(data());
  const rows = walk(byTitle(first, 'Verdicts')).filter((e) => isRow(e));
  click(walk(rows[1]).find((e) => e.tag === 'button' && textOf(e) === 'Details'));
  const second = await drawResults(data());
  const again = walk(byTitle(second, 'Verdicts')).filter((e) => isRow(e));
  assert.equal(
    walk(again[0]).some((e) => e.tag === 'table'),
    false,
    'the other one is still a line'
  );
  assert.equal(
    walk(again[1]).some((e) => e.tag === 'table'),
    true,
    'the opened one is open'
  );
  // Show less puts it back to a line and forgets it.
  click(walk(again[1]).find((e) => e.tag === 'button' && textOf(e) === 'Show less'));
  const third = await drawResults(data());
  const last = walk(byTitle(third, 'Verdicts')).filter((e) => isRow(e));
  assert.equal(
    walk(last[1]).some((e) => e.tag === 'table'),
    false
  );
});

test('Did it work?: a due change is one line too, and opens into the full change on Details', async () => {
  const el = await drawResults(
    resultsData({
      due: [row(1, { judgeFrom: '2026-12-10' }), row(2, { judgeFrom: '2026-12-10' })],
      dueReady: { readable: 2, unreadable: 0, judgeText: 'Two can be judged today.' },
    })
  );
  const d = byTitle(el, 'Due for a verdict');
  const lines = walk(d).filter((e) => isRow(e));
  assert.equal(lines.length, 2);
  assert.match(textOf(lines[0]), /\/blog\/q1/);
  assert.match(textOf(lines[0]), /Can be read now/);
  assert.equal(
    walk(lines[0]).some((e) => e.tag === 'li'),
    false,
    'the full change is not drawn yet'
  );
  click(walk(lines[0]).find((e) => e.tag === 'button' && textOf(e) === 'Details'));
  assert.match(textOf(lines[0]), /edit 1/, 'the subject shows when it is opened');
});
