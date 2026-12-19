import { test } from 'node:test';
import assert from 'node:assert/strict';

// Navigation redesign, task 6: This week and Did it work? open on what matters and fold every other
// section behind a title that shows a count. The page views are drawn here with a tiny stand-in for
// the browser (no jsdom in this repo). Every name and number is invented.

const { fold } = await import('../static/views/show-more.js');
// The page modules reach app.js, which starts the shell when a document exists: import them first.
const weekView = await import('../static/views/week.js');
const resultsView = await import('../static/views/results.js');

// ---------------------------------------------------------------- a tiny stand-in for the browser

const flatten = (xs) => xs.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
const registry = new Map();
function fakeH(tag, attrs = {}, ...children) {
  const el = {
    tag,
    attrs: attrs ?? {},
    children: flatten(children),
    listeners: {},
    open: Boolean(attrs?.open),
    scrolled: 0,
    addEventListener(type, fn) {
      (el.listeners[type] ??= []).push(fn);
    },
    append(...xs) {
      el.children.push(...flatten(xs));
    },
    replaceChildren(...xs) {
      el.children = flatten(xs);
    },
    scrollIntoView() {
      el.scrolled += 1;
    },
    focus() {},
    setAttribute(k, v) {
      el.attrs[k] = v;
    },
  };
  if (attrs?.id) registry.set(attrs.id, el);
  return el;
}
globalThis.document = {
  addEventListener() {},
  getElementById: (id) => registry.get(id) ?? null,
  contains: () => true,
};
const textOf = (el) =>
  typeof el === 'string' || typeof el === 'number' ? String(el) : (el.children ?? []).map(textOf).join('');
const walk = (el, out = []) => {
  if (el && typeof el === 'object') {
    out.push(el);
    for (const c of el.children ?? []) walk(c, out);
  }
  return out;
};
const folds = (root) => walk(root).filter((e) => e.tag === 'details' && /\bfold\b/.test(e.attrs?.class ?? ''));
const summaryOf = (d) => textOf(d.children.find((c) => c.tag === 'summary'));
const byTitle = (root, start) => folds(root).find((d) => summaryOf(d).startsWith(start));
const toggle = (d, open) => {
  d.open = open;
  for (const fn of d.listeners.toggle ?? []) fn({ target: d });
};
const press = (el) => {
  for (const fn of [el.attrs.onclick, ...(el.listeners.click ?? [])].filter(Boolean)) fn({ currentTarget: el });
};

// ---------------------------------------------------------------- fold itself

test('fold: closed draws a details with "Title (count)" in an h2 inside the summary, and does not call body', () => {
  let calls = 0;
  const d = fold(fakeH, { title: 'Verdicts', count: 39, open: false, body: () => ((calls += 1), fakeH('p', {}, 'x')) });
  assert.equal(d.tag, 'details');
  assert.match(d.attrs.class, /\bfold\b/);
  assert.equal(d.attrs.open, false);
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
  assert.equal(d.attrs.open, true);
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
  assert.equal(first.attrs.open, false);
  toggle(first, true);
  const second = make(false);
  assert.equal(second.attrs.open, true, 'opened by the founder, so it is drawn open again');
  toggle(second, false);
  const third = make(true);
  assert.equal(third.attrs.open, false, 'closed by the founder, so it stays closed even where it opens by default');
});

test('fold: the toggle a browser fires for a fold drawn open does not pin it open', () => {
  const remember = new Map();
  const d = fold(fakeH, { title: 'Worries', count: 2, open: true, remember, body: () => null });
  toggle(d, true);
  assert.equal(remember.has('Worries'), false, 'nothing the founder did, so nothing remembered');
  const next = fold(fakeH, { title: 'Worries', count: 0, open: false, remember, body: () => null });
  assert.equal(next.attrs.open, false, 'the default decides again when the data changes');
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
  change: (n) => String(n),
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
  mount(el, ...children) {
    el.children = flatten(children);
    return el;
  },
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
const worry = (n) => ({ id: `w-${n}`, title: `Worry ${n}`, measured: 'down 40 clicks', fix: 'Look at it' });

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

async function drawWeek(data) {
  const { render } = weekView;
  const el = fakeH('div', {});
  await render(el, makeCtx({ '/api/week': data }));
  return el;
}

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
  assert.match(textOf(el), /This week's priorities \(0\)/);
  assert.equal(
    folds(el).some((d) => summaryOf(d).startsWith("This week's priorities")),
    false,
    'the priorities are never folded'
  );
  const w = byTitle(el, 'Worries');
  assert.equal(w.attrs.open, true, 'worries are open when there are some');
  assert.equal(w.attrs.id, 'week-worries');
  const worryRows = walk(w).filter((e) => e.tag === 'li' && e.attrs.class === 'worry');
  assert.equal(worryRows.length, 3, 'the first 3 show');
  assert.ok(
    walk(w).some((e) => e.tag === 'button' && textOf(e) === 'Show all 5 worries'),
    'and Show all names the rest'
  );
  for (const t of ['Biggest opportunities', 'Pages to leave alone', 'Waiting', 'Waiting on you', 'Past weeks']) {
    assert.equal(byTitle(el, t).attrs.open, false, `${t} starts closed`);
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
  assert.equal(w.attrs.open, false);
});

test('This week: the Worries tile opens the closed fold before it scrolls there', async () => {
  const el = await drawWeek(weekData());
  const tile = walk(el).find((e) => e.tag === 'button' && e.attrs.title === 'Show the worries');
  const w = byTitle(el, 'Worries');
  assert.equal(w.open, false);
  press(tile);
  assert.equal(w.open, true, 'opened first');
  assert.equal(w.scrolled, 1, 'then scrolled to');
  assert.match(textOf(w), /Nothing needs you this week/, 'and the body is drawn');
});

test('This week: a fold the founder opened stays open after a redraw', async () => {
  const first = await drawWeek(weekData({ pastWeeks: [{ weekLabel: 'W', doneCount: 1, cards: [], locked: true }] }));
  toggle(byTitle(first, 'Past weeks'), true);
  const second = await drawWeek(weekData({ pastWeeks: [{ weekLabel: 'W', doneCount: 1, cards: [], locked: true }] }));
  assert.equal(byTitle(second, 'Past weeks').attrs.open, true);
  assert.equal(byTitle(second, 'Biggest opportunities').attrs.open, false, 'what was not opened stays closed');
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
  before: null,
  after: null,
  control: null,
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
  assert.equal(v.attrs.open, true);
  assert.equal(walk(v).filter((e) => e.tag === 'article').length, 10, 'the newest 10');
  assert.ok(walk(v).some((e) => e.tag === 'button' && textOf(e) === 'Show all 39 verdicts'));
  assert.equal(byTitle(el, 'Due for a verdict').attrs.open, false);
  for (const t of ['Waiting for a verdict', 'Pages to leave alone', 'Your notes', 'What we have learned', 'Timeline']) {
    assert.equal(byTitle(el, t).attrs.open, false, `${t} starts closed`);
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
  assert.equal(d.attrs.open, true);
});

test('Did it work?: a verdict filter still applies to the whole list, then shows its newest 10', async () => {
  const verdicts = Array.from({ length: 39 }, (_, i) => verdict(i + 1)); // 20 better, 19 worse
  const el = await drawResults(resultsData({ verdicts }));
  const v = byTitle(el, 'Verdicts');
  const better = walk(v).find((e) => e.tag === 'button' && /^Better/.test(textOf(e)));
  press(better);
  assert.equal(walk(v).filter((e) => e.tag === 'article').length, 10);
  assert.ok(walk(v).some((e) => e.tag === 'button' && textOf(e) === 'Show all 20 verdicts'));
});

test('Did it work?: opening a closed fold draws its body, and a redraw keeps it open', async () => {
  const data = () => resultsData({ annotations: [{ id: 'a1', date: '2026-12-01', title: 'Core update' }] });
  const first = await drawResults(data());
  const notes = byTitle(first, 'Your notes');
  toggle(notes, true);
  assert.match(textOf(notes), /Core update/);
  const second = await drawResults(data());
  assert.equal(byTitle(second, 'Your notes').attrs.open, true, 'still open after the page redraws');
  assert.equal(byTitle(second, 'Timeline').attrs.open, false);
});
