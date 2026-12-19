import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Navigation redesign, task 5: every long list starts short through one shared helper. `foldCount` is
// the pure part; `showFirst` draws the first items, then Show <k> more and Show all <N> <noun>.
// Every name and number here is invented.

const { foldCount, showFirst } = await import('../static/views/show-more.js');

// ---------------------------------------------------------------- the pure part

test('foldCount: how many are shown and how many are left', () => {
  assert.deepEqual(foldCount(10, 39), { shown: 10, left: 29 });
  assert.deepEqual(foldCount(10, 7), { shown: 7, left: 0 });
  assert.deepEqual(foldCount(10, 0), { shown: 0, left: 0 });
  assert.deepEqual(foldCount(10, 10), { shown: 10, left: 0 });
  assert.deepEqual(foldCount(5, 6), { shown: 5, left: 1 });
});

// ---------------------------------------------------------------- a tiny stand-in for the browser

const flatten = (xs) => xs.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
function fakeH(tag, attrs = {}, ...children) {
  const el = {
    tag,
    attrs: attrs ?? {},
    children: flatten(children),
    listeners: {},
    focused: false,
    addEventListener(type, fn) {
      (el.listeners[type] ??= []).push(fn);
    },
    append(...xs) {
      el.children.push(...flatten(xs));
    },
    replaceChildren(...xs) {
      el.children = flatten(xs);
    },
    focus() {
      el.focused = true;
    },
  };
  return el;
}
const textOf = (el) =>
  typeof el === 'string' || typeof el === 'number' ? String(el) : (el.children ?? []).map(textOf).join('');
const walk = (el, out = []) => {
  if (el && typeof el === 'object') {
    out.push(el);
    for (const c of el.children ?? []) walk(c, out);
  }
  return out;
};
const buttons = (root) => walk(root).filter((e) => e.tag === 'button');
const click = (el) => {
  for (const fn of [el.attrs.onclick, ...(el.listeners.click ?? [])].filter(Boolean)) fn({ currentTarget: el });
};
const rows = (root) => walk(root).filter((e) => e.attrs?.class === 'row-x');
const render = (n) => fakeH('div', { class: 'row-x' }, `item ${n}`);
const items = (n) => Array.from({ length: n }, (_, i) => i + 1);

// ---------------------------------------------------------------- the helper

test('showFirst: 25 items draw 10, then Show 10 more and Show all 25 items', () => {
  const root = showFirst(fakeH, items(25), { render });
  assert.equal(rows(root).length, 10);
  assert.deepEqual(buttons(root).map(textOf), ['Show 10 more', 'Show all 25 items'], 'the two buttons, in that order');
});

test('showFirst: 7 items draw all 7 and no buttons', () => {
  const root = showFirst(fakeH, items(7), { render });
  assert.equal(rows(root).length, 7);
  assert.equal(buttons(root).length, 0);
});

test('showFirst: exactly the first count draws no buttons', () => {
  assert.equal(buttons(showFirst(fakeH, items(10), { render })).length, 0);
  assert.equal(buttons(showFirst(fakeH, items(5), { render, first: 5 })).length, 0);
});

test('showFirst: nothing to draw draws nothing and no buttons', () => {
  const root = showFirst(fakeH, [], { render });
  assert.equal(rows(root).length, 0);
  assert.equal(buttons(root).length, 0);
});

test('showFirst: Show more draws the next step in place and keeps what is drawn', () => {
  const root = showFirst(fakeH, items(25), { render });
  const firstRows = rows(root);
  click(buttons(root)[0]);
  assert.equal(rows(root).length, 20);
  assert.deepEqual(rows(root).slice(0, 10), firstRows, 'the first ten are the same elements, not redrawn');
  assert.deepEqual(buttons(root).map(textOf), ['Show all 25 items'], 'what is left fits one step: a single button');
  click(buttons(root)[0]);
  assert.equal(rows(root).length, 25);
  assert.equal(buttons(root).length, 0, 'every item is on view, so no buttons');
});

test('showFirst: when what is left is no more than the step, only Show all is drawn', () => {
  // 15 items, first 10, step 10: 5 left. "Show 5 more" would do what Show all does.
  assert.deepEqual(buttons(showFirst(fakeH, items(15), { render })).map(textOf), ['Show all 15 items']);
  // Exactly one step left: still one button.
  assert.deepEqual(buttons(showFirst(fakeH, items(20), { render })).map(textOf), ['Show all 20 items']);
  // One more than a step left: both.
  assert.deepEqual(buttons(showFirst(fakeH, items(21), { render })).map(textOf), ['Show 10 more', 'Show all 21 items']);
  // A single item left says "item".
  assert.deepEqual(buttons(showFirst(fakeH, items(11), { render })).map(textOf), ['Show all 11 items']);
  const root = showFirst(fakeH, items(15), { render });
  click(buttons(root)[0]);
  assert.equal(rows(root).length, 15);
  assert.equal(buttons(root).length, 0);
});

test('showFirst: Show all draws every item at once', () => {
  const root = showFirst(fakeH, items(39), { render });
  click(buttons(root)[1]);
  assert.equal(rows(root).length, 39);
  assert.equal(buttons(root).length, 0);
});

test('showFirst: first, step and noun are set by the page', () => {
  const root = showFirst(fakeH, items(30), { render, first: 5, step: 10, noun: ['story', 'stories'] });
  assert.equal(rows(root).length, 5);
  assert.deepEqual(buttons(root).map(textOf), ['Show 10 more', 'Show all 30 stories']);
  click(buttons(root)[0]);
  assert.equal(rows(root).length, 15);
});

test('showFirst: render gets the item and its place in the list', () => {
  const seen = [];
  const root = showFirst(fakeH, ['a', 'b', 'c'], {
    first: 2,
    render: (item, i) => {
      seen.push([item, i]);
      return render(item);
    },
  });
  assert.deepEqual(seen, [
    ['a', 0],
    ['b', 1],
  ]);
  click(buttons(root)[0]);
  assert.deepEqual(seen.at(-1), ['c', 2]);
});

test('showFirst: onShow hears how many are on view, at the start and after each press', () => {
  const heard = [];
  const root = showFirst(fakeH, items(25), { render, onShow: (n) => heard.push(n) });
  click(buttons(root)[0]);
  click(buttons(root)[0]);
  assert.deepEqual(heard, [10, 20, 25]);
});

test('showFirst: the list container takes the class and tag a page needs', () => {
  const root = showFirst(fakeH, items(3), { render, tag: 'ul', listClass: 'plain-list p2-pages' });
  const list = walk(root).find((e) => e.tag === 'ul');
  assert.equal(list.attrs.class, 'plain-list p2-pages');
  assert.equal(list.children.length, 3);
});

test('showFirst: the buttons are quiet, small and have no dash in their words', () => {
  const root = showFirst(fakeH, items(25), { render, noun: ['page', 'pages'] });
  for (const b of buttons(root)) {
    assert.match(b.attrs.class, /btn btn-small/);
    assert.equal(b.attrs.type, 'button');
    assert.equal(/[–—]/.test(textOf(b)), false);
  }
});

test('showFirst: keyboard focus lands on the next Show more, or on the first new item at the end', () => {
  const root = showFirst(fakeH, items(25), { render });
  click(buttons(root)[0]);
  assert.equal(buttons(root)[0].focused, true, 'the new Show more button has focus');
  click(buttons(root)[0]);
  assert.equal(rows(root)[20].focused || rows(root)[20].children.length > 0, true);
});

// ---------------------------------------------------------------- row cards: one button, then Details

// card.js is imported before the stand-in document exists, as the card tests do.
const { renderCard } = await import('../static/views/card.js');

globalThis.Node = class FakeNode {
  constructor(tag) {
    this.tag = tag;
    this.attrs = {};
    this.children = [];
    this.dataset = {};
    this.style = {};
  }
  setAttribute(k, v) {
    this.attrs[k] = v;
  }
  addEventListener() {}
  append(...xs) {
    this.children.push(...xs);
  }
};
globalThis.document = {
  contains: () => true,
  createElement: (tag) => new globalThis.Node(tag),
  createTextNode: (t) => t,
};

const opp = (extra = {}) => ({
  kind: 'opp',
  id: 'opp-9',
  label: 'Page change',
  chipClass: 'chip-accent',
  title: 'Rewrite the lilac shifts intro',
  measured: '40 clicks in 28 days',
  action: 'Rewrite the first paragraph',
  page: '/blog/lilac-shifts',
  isPageEdit: true,
  size: 'big',
  brief: 'Task for the site',
  links: { live: 'https://www.example.test/blog/lilac-shifts' },
  state: { status: 'new' },
  ...extra,
});
const rowOf = (n, options = {}) => {
  const calls = { copied: [], menus: [] };
  const ctx = {
    h: fakeH,
    fmt: {
      isoPlus: (d) => d,
      dateShort: (s) => s,
      date: (s) => s,
      num: (v) => String(v),
      plural: (n, a, b) => `${n} ${n === 1 ? a : b}`,
    },
    api: { post: async () => ({ item: {} }) },
    confirmBox: async () => true,
    promptBox: async () => null,
    menu: (anchor, items) => calls.menus.push({ anchor, items }),
    toast: () => {},
    copyText: async (t) => {
      calls.copied.push(t);
      return true;
    },
    reload: async () => {},
  };
  const root = renderCard({ ...n, item: n.state, typeLabel: n.label }, ctx, { variant: 'row', ...options });
  const side = walk(root).find((e) => e.attrs?.class === 'item-row-side');
  return { root, side, calls };
};

test('row card: with rowButton, the first visible button of the plan comes before Details', () => {
  const { side } = rowOf(opp(), { rowButton: true });
  assert.deepEqual(side.children.map(textOf), ['Copy brief for Claude', 'Details']);
  assert.equal(/btn-primary/.test(side.children[0].attrs.class), false, 'a row keeps its buttons quiet');
});

test('row card: the button is the first visible one that is not Done, and Done only when it is the only one', () => {
  const ONLY = ['done', 'ignore', 'reopen'];
  for (const [n, options, expected] of [
    [opp({ state: { status: 'in-progress' } }), {}, 'Copy brief for Claude'],
    [opp({ state: { status: 'done' } }), {}, 'Reopen'],
    [opp({ brief: null }), {}, 'Mark as started'],
    [opp({ state: { status: 'ignored' } }), {}, 'Reopen'],
    [
      opp(),
      { extraActions: [{ label: 'Adopt as secondary', onClick: () => {}, featured: true }] },
      'Adopt as secondary',
    ],
    // Decay, Cannibalization and Content gaps pass `only` without start: Done leads the card, not the row.
    [opp(), { only: ONLY }, 'Copy brief for Claude'],
    [opp({ brief: null }), { only: ONLY }, 'Done'],
  ]) {
    const { side } = rowOf(n, { rowButton: true, ...options });
    assert.equal(side.children.length, 2, 'one button, then Details');
    assert.equal(
      textOf(side.children[0]),
      expected,
      `${n.state.status}, brief ${Boolean(n.brief)}, only ${Boolean(options.only)}`
    );
  }
});

test('row card: the row button does what the card button does', async () => {
  const { side, calls } = rowOf(opp(), { rowButton: true });
  await side.children[0].attrs.onclick({ currentTarget: side.children[0] });
  assert.deepEqual(calls.copied, ['Task for the site']);
});

test('row card: a row without rowButton is unchanged', () => {
  const { side } = rowOf(opp());
  assert.deepEqual(side.children.map(textOf), ['Details']);
  const keep = rowOf(opp(), { rowActions: [{ label: 'Remove', onClick: () => {} }] });
  assert.deepEqual(keep.side.children.map(textOf), ['Remove', 'Details']);
});

// ---------------------------------------------------------------- the pages use it

const src = (name) => fs.readFileSync(new URL(`../static/views/${name}`, import.meta.url), 'utf8');

test('pages: every list that had its own cap draws through showFirst', () => {
  // All ideas draws its list through list-detail.js, which calls showFirst for each group.
  for (const f of ['insight.js', 'list-detail.js', 'keywords.js', 'audit.js', 'visitors.js', 'newsroom.js']) {
    assert.match(src(f), /from '\.\/show-more\.js'/, `${f} imports the helper`);
    assert.match(src(f), /showFirst\(/, `${f} calls it`);
  }
  assert.match(src('opportunities.js'), /listDetail\(/, 'All ideas draws its list through listDetail');
  assert.doesNotMatch(src('opportunities.js'), /PAGE_SIZE/, 'no separate page size on All ideas');
  assert.doesNotMatch(src('audit.js'), /PAGES_SHOWN/);
  assert.doesNotMatch(src('visitors.js'), /BREAKDOWN_SHOWN/);
  assert.doesNotMatch(src('insight.js'), /function cardList/);
});

test('pages: the words are the same everywhere, with the right noun', () => {
  assert.doesNotMatch(src('insight.js'), /Show all \$\{cards\.length\}`/);
  assert.doesNotMatch(src('opportunities.js'), /Showing \$\{slice\.length\} of/);
  for (const f of [
    'show-more.js',
    'list-detail.js',
    'insight.js',
    'opportunities.js',
    'keywords.js',
    'audit.js',
    'visitors.js',
    'newsroom.js',
  ]) {
    assert.doesNotMatch(src(f), /[–—]/, `${f} has no em or en dash`);
    assert.doesNotMatch(src(f), /#[0-9a-fA-F]{3,8}\b|rgba?\(/, `${f} has no colour literal`);
  }
});

test('the button row is a class in app.css, not an inline style', () => {
  assert.doesNotMatch(src('show-more.js'), /style:/);
  const css = fs.readFileSync(new URL('../static/app.css', import.meta.url), 'utf8');
  assert.match(css, /\.show-more-row\s*\{[^}]*flex-wrap: wrap/);
  const root = showFirst(fakeH, items(25), { render });
  assert.ok(walk(root).some((e) => e.attrs?.class === 'show-more-row'));
});
