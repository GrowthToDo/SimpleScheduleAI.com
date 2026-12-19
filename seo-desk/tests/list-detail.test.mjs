import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Improve pages, task 9: the list sits on the left and the item you picked opens on the right
// (views/list-detail.js). The helper is pure under node: `h` is passed in, so a stand-in draws it.
// Every name and number here is invented.

const { listDetail, rowLine, pickSelection, forgetSelection, scrollToRow } = await import(
  '../static/views/list-detail.js'
);

// ---------------------------------------------------------------- a tiny stand-in for the browser

const flatten = (xs) => xs.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
let focusedEl = null;
function fakeH(tag, attrs = {}, ...children) {
  const el = {
    tag,
    attrs: { ...(attrs ?? {}) },
    children: flatten(children),
    listeners: {},
    isConnected: false,
    addEventListener(type, fn) {
      (el.listeners[type] ??= []).push(fn);
    },
    setAttribute(k, v) {
      el.attrs[k] = String(v);
    },
    removeAttribute(k) {
      delete el.attrs[k];
    },
    append(...xs) {
      // A browser turns an array into the text "[object HTMLDivElement],..." instead of drawing it.
      if (xs.some(Array.isArray)) throw new TypeError('append was given an array: spread it');
      for (const x of xs.filter((c) => c !== null && c !== undefined && c !== false)) {
        const at = x.parent ? x.parent.children.indexOf(x) : -1;
        if (at >= 0) x.parent.children.splice(at, 1);
        if (typeof x === 'object') x.parent = el;
        el.children.push(x);
      }
    },
    replaceChildren(...xs) {
      if (xs.some(Array.isArray)) throw new TypeError('replaceChildren was given an array: spread it');
      el.children = [];
      el.append(...xs);
    },
    focus() {
      focusedEl = el;
    },
    // Only tag names, as the helper asks ('button, a[href], input').
    querySelector(selector) {
      const tags = selector.split(',').map((t) => t.trim().replace(/\[.*\]$/, ''));
      return walk(el).find((e) => e !== el && tags.includes(e.tag)) ?? null;
    },
  };
  for (const c of el.children) if (typeof c === 'object') c.parent = el;
  if (attrs?.onclick) el.listeners.click = [attrs.onclick];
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
const byRole = (root, role) => walk(root).filter((e) => e.attrs?.role === role);
const byClass = (root, cls) =>
  walk(root).filter((e) =>
    String(e.attrs?.class ?? '')
      .split(' ')
      .includes(cls)
  );
const fire = (el, type, event = {}) => {
  for (const fn of el.listeners[type] ?? []) fn({ target: el, preventDefault() {}, ...event });
};
const key = (el, k, event = {}) => fire(el, 'keydown', { key: k, ...event });

const people = (n, from = 1) => Array.from({ length: n }, (_, i) => ({ id: `p${from + i}`, name: `Page ${from + i}` }));

let drawnDetails;
let drawnRows;
function make(groups, extra = {}) {
  drawnDetails = [];
  drawnRows = [];
  return listDetail(fakeH, {
    label: 'Pages losing views',
    groups,
    keyOf: (p) => p.id,
    rowOf: (p) => {
      drawnRows.push(p.id);
      return fakeH('span', { class: 'line' }, p.name);
    },
    detailOf: (p) => {
      drawnDetails.push(p.id);
      return fakeH('article', {}, fakeH('h3', {}, `Title of ${p.name}`), fakeH('button', {}, `Done ${p.id}`));
    },
    ...extra,
  });
}
const options = (root) => byRole(root, 'option');
const selectedOf = (root) => options(root).filter((o) => o.attrs['aria-selected'] === 'true');
const detailOf = (root) => byClass(root, 'ld-detail')[0];

beforeEach(() => {
  forgetSelection();
  focusedEl = null;
  delete globalThis.matchMedia;
});

// ---------------------------------------------------------------- the pure part

test('pickSelection: the wanted key, else the remembered one, else the item that slid into its place', () => {
  const keys = ['a', 'b', 'c', 'd'];
  assert.equal(pickSelection(keys, { wanted: 'c' }), 2, 'the key asked for');
  assert.equal(pickSelection(keys, { remembered: { key: 'b', index: 1 } }), 1, 'the remembered key');
  assert.equal(pickSelection(keys, { wanted: 'zz', remembered: { key: 'b', index: 1 } }), 1, 'an unknown wanted key');
  assert.equal(pickSelection(['a', 'c', 'd'], { remembered: { key: 'b', index: 1 } }), 1, 'b is gone: the next one');
  assert.equal(pickSelection(['a', 'b'], { remembered: { key: 'z', index: 5 } }), 1, 'past the end: the last one');
  assert.equal(pickSelection(keys, {}), 0, 'nothing asked for: the first');
  assert.equal(pickSelection([], {}), -1);
});

test('pickSelection: byPlace false (a search narrowed the list) opens the first item when the pick is gone', () => {
  const keys = ['a', 'c', 'd'];
  assert.equal(pickSelection(keys, { remembered: { key: 'b', index: 2 }, byPlace: false }), 0);
  assert.equal(
    pickSelection(keys, { remembered: { key: 'd', index: 0 }, byPlace: false }),
    2,
    'a pick still there stays'
  );
});

// ---------------------------------------------------------------- the list

test('listDetail: two groups show their titles with counts, and every row is an option with its own id', () => {
  const root = make([
    { title: 'Needs a look', items: people(2) },
    { title: 'Only watching', items: people(1, 3) },
  ]);
  const heads = byClass(root, 'ld-group-head').map(textOf);
  assert.deepEqual(heads, ['Needs a look2', 'Only watching1']);
  assert.equal(byClass(root, 'ld-group-count').length, 2);
  const rows = options(root);
  assert.equal(rows.length, 3);
  assert.equal(new Set(rows.map((r) => r.attrs.id)).size, 3, 'ids are unique');
  assert.ok(
    rows.every((r) => r.attrs.id),
    'every row has an id'
  );
});

test('listDetail: each group is a labelled listbox (its title, or the page label with no title); no header without a title', () => {
  const root = make([{ title: null, items: people(3) }]);
  const [list] = byRole(root, 'listbox');
  assert.equal(list.attrs['aria-label'], 'Pages losing views');
  assert.equal(byClass(root, 'ld-group-head').length, 0);
  const two = make([
    { title: 'Needs a look', items: people(2) },
    { title: 'Only watching', items: people(1, 3) },
  ]);
  assert.deepEqual(
    byRole(two, 'listbox').map((l) => l.attrs['aria-label']),
    ['Needs a look', 'Only watching']
  );
  assert.equal(byRole(two, 'group').length, 0, 'no group role: the listbox carries the title');
  assert.equal(byClass(two, 'ld-list')[0].attrs.role, undefined, 'the column itself is not a listbox');
});

test('listDetail: a group with no items is not drawn', () => {
  const root = make([
    { title: 'Needs a look', items: [] },
    { title: 'Only watching', items: people(1) },
  ]);
  assert.deepEqual(byClass(root, 'ld-group-head').map(textOf), ['Only watching1']);
});

test('listDetail: the first item is selected on arrival and its detail is drawn', () => {
  const root = make([{ title: 'Needs a look', items: people(3) }]);
  const rows = options(root);
  assert.deepEqual(
    rows.map((r) => r.attrs['aria-selected']),
    ['true', 'false', 'false']
  );
  assert.deepEqual(
    rows.map((r) => r.attrs.tabindex),
    ['0', '-1', '-1'],
    'roving tabindex'
  );
  assert.equal(
    walk(root).filter((e) => e.attrs?.['aria-activedescendant']).length,
    0,
    'the roving tabindex is the one pointer; no aria-activedescendant'
  );
  assert.deepEqual(drawnDetails, ['p1']);
  const detail = detailOf(root);
  assert.equal(detail.attrs['aria-live'], 'polite');
  assert.ok(
    walk(detail).some((e) => e.tag === 'h3'),
    'the detail has a heading'
  );
  assert.match(textOf(detail), /Title of Page 1/);
});

test('listDetail: the right column holds the detail on a wide window', () => {
  const root = make([{ title: null, items: people(2) }]);
  const side = byClass(root, 'ld-side')[0];
  assert.ok(side, 'a right column');
  assert.ok(walk(side).includes(detailOf(root)), 'the detail is in it');
  assert.equal(root.attrs.class, 'list-detail');
});

test('listDetail: selected sets the starting row', () => {
  const root = make([{ title: null, items: people(3) }], { selected: 'p2' });
  assert.equal(selectedOf(root)[0].attrs.id, options(root)[1].attrs.id);
  assert.deepEqual(drawnDetails, ['p2']);
});

test('listDetail: clicking a row selects it and redraws the detail only, not the rows', () => {
  const root = make([{ title: null, items: people(3) }]);
  const rowsBefore = drawnRows.length;
  fire(options(root)[2], 'click');
  assert.deepEqual(drawnDetails, ['p1', 'p3']);
  assert.equal(drawnRows.length, rowsBefore, 'the rows were not drawn again');
  assert.equal(selectedOf(root).length, 1);
  assert.equal(selectedOf(root)[0], options(root)[2]);
  assert.deepEqual(
    options(root).map((r) => r.attrs.tabindex),
    ['-1', '-1', '0']
  );
  assert.match(textOf(detailOf(root)), /Title of Page 3/);
});

test('listDetail: pressing a checkbox or a button inside a row does not change the selection', () => {
  const root = make([{ title: null, items: people(2) }]);
  const row = options(root)[1];
  fire(row, 'click', { target: { closest: (sel) => (sel.includes('input') ? {} : null) } });
  assert.equal(selectedOf(root)[0], options(root)[0]);
});

// ---------------------------------------------------------------- the keyboard

test('keyboard: ArrowDown and ArrowUp move the selection and the focus, and stop at the ends', () => {
  const root = make([{ title: null, items: people(3) }]);
  const rows = options(root);
  key(rows[0], 'ArrowDown');
  assert.equal(selectedOf(root)[0], rows[1]);
  assert.equal(focusedEl, rows[1], 'focus follows the selection');
  assert.match(textOf(detailOf(root)), /Title of Page 2/);
  key(rows[1], 'ArrowUp');
  assert.equal(selectedOf(root)[0], rows[0]);
  key(rows[0], 'ArrowUp');
  assert.equal(selectedOf(root)[0], rows[0], 'no wrap above the first');
  key(rows[0], 'End');
  assert.equal(selectedOf(root)[0], rows[2]);
  key(rows[2], 'ArrowDown');
  assert.equal(selectedOf(root)[0], rows[2], 'no wrap below the last');
  key(rows[2], 'Home');
  assert.equal(selectedOf(root)[0], rows[0]);
});

test('keyboard: arrows go across groups in the order the rows are drawn', () => {
  const root = make([
    { title: 'Needs a look', items: people(1) },
    { title: 'Only watching', items: people(2, 2) },
  ]);
  const rows = options(root);
  key(rows[0], 'ArrowDown');
  assert.equal(selectedOf(root)[0], rows[1]);
  assert.match(textOf(detailOf(root)), /Title of Page 2/);
});

test('keyboard: Enter and Space on a row move focus into the detail', () => {
  const root = make([{ title: null, items: people(2) }]);
  const rows = options(root);
  key(rows[1], 'Enter');
  assert.equal(selectedOf(root)[0], rows[1], 'it also selects the row');
  assert.equal(focusedEl.tag, 'button');
  assert.equal(textOf(focusedEl), 'Done p2');
  focusedEl = null;
  key(rows[1], ' ');
  assert.equal(textOf(focusedEl), 'Done p2');
});

test('keyboard: Space on a checkbox inside a row is left to the checkbox', () => {
  const root = make([{ title: null, items: people(2) }]);
  const row = options(root)[0];
  focusedEl = null;
  key(row, ' ', { target: { tag: 'input' } });
  assert.equal(focusedEl, null, 'focus did not move');
});

// ---------------------------------------------------------------- show first

test('showFirst: a group draws 10 rows with Show 10 more, inside the list column', () => {
  const root = make([{ title: null, items: people(25) }]);
  assert.equal(options(root).length, 10);
  const list = byRole(root, 'listbox')[0];
  assert.equal(
    walk(list).filter((e) => e.tag === 'button').length,
    0,
    'Show more and Show all sit outside the listbox'
  );
  const buttons = walk(byClass(root, 'ld-list')[0]).filter((e) => e.tag === 'button');
  assert.deepEqual(buttons.map(textOf), ['Show 10 more', 'Show all 25 items']);
  assert.ok(
    buttons.every((b) => byClass(root, 'ld-more').some((m) => walk(m).includes(b))),
    'in the ld-more slot'
  );
  fire(buttons[0], 'click');
  assert.equal(options(root).length, 20);
  key(options(root)[9], 'ArrowDown');
  assert.equal(selectedOf(root)[0], options(root)[10], 'a row drawn later is reachable by arrow');
});

test('showFirst: a selected item past the first ten is drawn, so the selection is never hidden', () => {
  const root = make([{ title: null, items: people(25) }], { selected: 'p13' });
  assert.ok(options(root).length >= 13);
  assert.equal(textOf(selectedOf(root)[0]), 'Page 13');
});

test('showFirst: onShow gets every item on view, across groups', () => {
  const seen = [];
  make(
    [
      { title: 'A', items: people(12) },
      { title: 'B', items: people(2, 20) },
    ],
    { onShow: (items) => seen.push(items.length) }
  );
  assert.equal(seen.at(-1), 12);
});

// ---------------------------------------------------------------- the memory

test('memory: the selected key survives a redraw of the same page', () => {
  const groups = [{ title: null, items: people(4) }];
  const first = make(groups, { memoryKey: 'decay' });
  fire(options(first)[2], 'click');
  const again = make(groups, { memoryKey: 'decay' });
  assert.equal(textOf(selectedOf(again)[0]), 'Page 3');
  assert.deepEqual(drawnDetails, ['p3']);
});

test('memory: a page that was done leaves the list and the next item is selected', () => {
  const first = make([{ title: null, items: people(4) }], { memoryKey: 'decay' });
  fire(options(first)[1], 'click');
  const after = make([{ title: null, items: people(4).filter((p) => p.id !== 'p2') }], { memoryKey: 'decay' });
  assert.equal(textOf(selectedOf(after)[0]), 'Page 3', 'the item that slid into its place');
});

test('memory: when the last item leaves, the new last item is selected', () => {
  const first = make([{ title: null, items: people(3) }], { memoryKey: 'decay' });
  fire(options(first)[2], 'click');
  const after = make([{ title: null, items: people(2) }], { memoryKey: 'decay' });
  assert.equal(textOf(selectedOf(after)[0]), 'Page 2');
});

test('memory: each page keeps its own', () => {
  const a = make([{ title: null, items: people(3) }], { memoryKey: 'decay' });
  fire(options(a)[2], 'click');
  const b = make([{ title: null, items: people(3) }], { memoryKey: 'content-gaps' });
  assert.equal(textOf(selectedOf(b)[0]), 'Page 1');
});

test('memory: keepPlace false opens the first item when the pick is gone, instead of the one now in its place', () => {
  const first = make([{ title: null, items: people(4) }], { memoryKey: 'decay' });
  fire(options(first)[2], 'click');
  const after = make([{ title: null, items: people(4).filter((p) => p.id !== 'p3') }], {
    memoryKey: 'decay',
    keepPlace: false,
  });
  assert.equal(textOf(selectedOf(after)[0]), 'Page 1');
});

test('memory: nothing is remembered without a memoryKey', () => {
  const a = make([{ title: null, items: people(3) }]);
  fire(options(a)[2], 'click');
  const b = make([{ title: null, items: people(3) }]);
  assert.equal(textOf(selectedOf(b)[0]), 'Page 1');
});

// ---------------------------------------------------------------- a narrow window

test('narrow: under 900 pixels the detail sits under the selected row and there is no right column', () => {
  globalThis.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  const root = make([{ title: null, items: people(3) }]);
  assert.equal(byClass(root, 'ld-side').length, 0, 'no right column');
  const items = byClass(root, 'ld-item');
  const rows = byClass(root, 'ld-row');
  assert.ok(items[0].children.includes(detailOf(root)), 'under the first row');
  fire(rows[2], 'click');
  assert.ok(items[2].children.includes(detailOf(root)), 'it moves under the row picked');
  assert.ok(!items[0].children.includes(detailOf(root)));
  assert.equal(items[2].children[0], rows[2], 'the row stays first, the detail follows it');
});

test('narrow: a plain list, no listbox roles; the picked row says aria-current and the keys still work', () => {
  globalThis.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  const root = make([
    { title: 'Needs a look', items: people(2) },
    { title: 'Only watching', items: people(1, 3) },
  ]);
  for (const role of ['listbox', 'option', 'group']) assert.equal(byRole(root, role).length, 0, role);
  const rows = byClass(root, 'ld-row');
  assert.deepEqual(
    rows.map((r) => r.attrs['aria-current']),
    ['true', undefined, undefined]
  );
  assert.equal(
    rows.filter((r) => r.attrs['aria-selected'] !== undefined).length,
    0,
    'aria-selected only belongs to options'
  );
  assert.deepEqual(
    rows.map((r) => r.attrs.tabindex),
    ['0', '-1', '-1']
  );
  key(rows[0], 'ArrowDown');
  assert.deepEqual(
    rows.map((r) => r.attrs['aria-current']),
    [undefined, 'true', undefined]
  );
  assert.equal(focusedEl, rows[1]);
  key(rows[1], 'ArrowDown');
  assert.equal(rows[2].attrs['aria-current'], 'true', 'arrows cross the groups');
});

test('narrow: the layout follows the window when it is resized', () => {
  let narrow = false;
  let onChange = null;
  globalThis.matchMedia = () => ({
    get matches() {
      return narrow;
    },
    addEventListener: (type, fn) => (onChange = fn),
    removeEventListener() {},
  });
  const root = make([{ title: null, items: people(2) }]);
  assert.equal(byClass(root, 'ld-side').length, 1);
  assert.equal(byRole(root, 'listbox').length, 1);
  narrow = true;
  onChange();
  assert.equal(byClass(root, 'ld-side').length, 0);
  assert.equal(byRole(root, 'listbox').length, 0, 'the listbox roles go on a narrow window');
  assert.equal(byRole(root, 'option').length, 0);
  assert.ok(byClass(root, 'ld-item')[0].children.includes(detailOf(root)));
  narrow = false;
  onChange();
  assert.equal(byClass(root, 'ld-side').length, 1);
  assert.equal(byRole(root, 'listbox').length, 1, 'and come back on a wide one');
  assert.equal(byRole(root, 'option').length, 2);
  assert.equal(options(root)[0].attrs['aria-current'], undefined);
  assert.ok(walk(byClass(root, 'ld-side')[0]).includes(detailOf(root)));
});

test('narrow: one change listener serves every list drawn, not one per redraw', () => {
  let listeners = 0;
  let onChange = null;
  let narrow = false;
  globalThis.matchMedia = () => ({
    get matches() {
      return narrow;
    },
    addEventListener: (type, fn) => {
      listeners++;
      onChange = fn;
    },
    removeEventListener() {},
  });
  const a = make([{ title: null, items: people(2) }]);
  const b = make([{ title: null, items: people(2) }]);
  make([{ title: null, items: people(2) }]);
  assert.equal(listeners, 1);
  narrow = true;
  onChange();
  assert.equal(byClass(a, 'ld-side').length, 0, 'every list follows the one listener');
  assert.equal(byClass(b, 'ld-side').length, 0);
});

// ---------------------------------------------------------------- checkboxes, ids, keys, scroll

test('checkboxes: only the picked row keeps its box in the tab order', () => {
  const root = make([{ title: null, items: people(3) }], {
    rowOf: (p) => rowLine(fakeH, { title: p.name, check: { checked: false, key: p.id, onToggle() {} } }),
  });
  const tab = () =>
    walk(root)
      .filter((e) => e.tag === 'input')
      .map((e) => e.attrs.tabindex);
  assert.deepEqual(tab(), [undefined, '-1', '-1']);
  key(options(root)[0], 'ArrowDown');
  assert.deepEqual(tab(), ['-1', undefined, '-1']);
});

test('keys: the same key in two groups is two rows; each is picked on its own', () => {
  const root = make([
    { title: 'A', items: people(2) },
    { title: 'B', items: people(2) },
  ]);
  const rows = options(root);
  assert.equal(rows.length, 4);
  assert.equal(new Set(rows.map((r) => r.attrs.id)).size, 4, 'four ids');
  key(rows[0], 'ArrowDown');
  key(rows[1], 'ArrowDown');
  assert.equal(selectedOf(root).length, 1);
  assert.equal(selectedOf(root)[0], rows[2], 'the row in the second group, not the first with that key');
  fire(rows[3], 'click');
  assert.equal(selectedOf(root)[0], rows[3]);
  assert.equal(drawnDetails.at(-1), 'p2');
});

test('ids: two lists on one page never share an id', () => {
  const a = make([{ title: null, items: people(3) }]);
  const b = make([{ title: null, items: people(3) }]);
  const ids = [...options(a), ...options(b)].map((r) => r.attrs.id);
  assert.equal(new Set(ids).size, 6);
});

test('memory: a pick the user did not make is not remembered, so a hidden pick is not forgotten', () => {
  const first = make([{ title: null, items: people(4) }], { memoryKey: 'decay' });
  fire(options(first)[2], 'click');
  // A search hides the pick: the list is drawn again without it, and nobody picks anything.
  make([{ title: null, items: people(4).filter((p) => p.id !== 'p3') }], { memoryKey: 'decay' });
  const back = make([{ title: null, items: people(4) }], { memoryKey: 'decay' });
  assert.equal(textOf(selectedOf(back)[0]), 'Page 3', 'the search cleared: the pick is back');
});

test('scroll: the picked row is brought into the list box by adjusting its scrollTop, never the window', () => {
  const frames = [];
  globalThis.requestAnimationFrame = (fn) => frames.push(fn);
  let windowScrolled = 0;
  const rect = (top, bottom) => ({ top, bottom });
  try {
    const root = make([{ title: null, items: people(25) }], { selected: 'p9' });
    const list = byClass(root, 'ld-list')[0];
    const row = selectedOf(root)[0];
    list.scrollTop = 0;
    list.getBoundingClientRect = () => rect(100, 500);
    row.getBoundingClientRect = () => rect(620, 660);
    row.scrollIntoView = () => {
      windowScrolled++;
    };
    root.isConnected = true; // the page is on screen by the next frame
    frames.forEach((f) => f());
    assert.equal(list.scrollTop, 160, 'moved by how far the row sits below the box');
    assert.equal(windowScrolled, 0, 'the window is left where it was');
    // Above the box: scrolls up. Inside the box: left alone.
    row.getBoundingClientRect = () => rect(40, 80);
    scrollToRow(list, row);
    assert.equal(list.scrollTop, 100);
    row.getBoundingClientRect = () => rect(200, 240);
    scrollToRow(list, row);
    assert.equal(list.scrollTop, 100);
  } finally {
    delete globalThis.requestAnimationFrame;
  }
});

test('app.js: after a reload, focus that was in the detail goes to the picked row without scrolling', () => {
  const app = fs.readFileSync(new URL('../static/app.js', import.meta.url), 'utf8');
  assert.match(app, /closest\?\.\('\.ld-detail'\)/);
  assert.match(app, /\.ld-row\[tabindex="0"\]/);
  assert.match(app, /preventScroll: true/);
});

// ---------------------------------------------------------------- the row line

test('rowLine: the title, a small muted second piece and, on All ideas, the checkbox; no buttons', () => {
  const picked = [];
  const line = rowLine(fakeH, {
    title: 'Rewrite the lilac shifts intro',
    note: '42',
    noteTitle: 'Score',
    check: { checked: true, key: 'opp-1', onToggle: (on) => picked.push(on) },
  });
  assert.equal(textOf(byClass(line, 'ld-title')[0]), 'Rewrite the lilac shifts intro');
  assert.equal(textOf(byClass(line, 'ld-note')[0]), '42');
  const box = walk(line).find((e) => e.tag === 'input');
  assert.equal(box.attrs.type, 'checkbox');
  assert.equal(box.attrs['aria-label'], 'Select Rewrite the lilac shifts intro');
  assert.equal(box.attrs['data-key'], 'opp-1');
  assert.equal(walk(line).filter((e) => e.tag === 'button').length, 0, 'rows carry no buttons');
  box.attrs.onchange({ target: { checked: false } });
  assert.deepEqual(picked, [false]);
});

test('rowLine: no checkbox and no note when they are not given', () => {
  const line = rowLine(fakeH, { title: 'A search' });
  assert.equal(walk(line).filter((e) => e.tag === 'input').length, 0);
  assert.equal(byClass(line, 'ld-note').length, 0);
});

// ---------------------------------------------------------------- the pages use it

const src = (name) => fs.readFileSync(new URL(`../static/views/${name}`, import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../static/app.css', import.meta.url), 'utf8');

test('pages: the five Improve pages draw their items through listDetail, and the tables stay tables', () => {
  assert.match(src('opportunities.js'), /listDetail\(/);
  const insight = src('insight.js');
  assert.match(insight, /from '\.\/list-detail\.js'/);
  for (const fn of ['cannibalizationPage', 'secondaryPage', 'gapsPage', 'decayPage']) {
    assert.ok(insight.includes(`function ${fn}`), fn);
  }
  assert.equal((insight.match(/\bitemDetail\(ctx/g) ?? []).length, 4, 'one call per insight page that lists items');
  assert.match(insight, /listDetail\(h,/, 'itemDetail is the one place the helper is called');
  assert.match(insight, /dataTable\(box/, 'Runner-up is still a table');
  assert.doesNotMatch(src('opportunities.js'), /variant: 'row'/, 'All ideas has no row cards now');
});

test('pages: the detail is the same full card with the same options (BRIEF_HINT and choices stay in card.js)', () => {
  const insight = src('insight.js');
  assert.doesNotMatch(insight, /asRow/, 'no row variant is left on the insight pages');
  for (const opt of ["ignoreLabel: 'Dismiss'", "ignoreAs: 'dismiss'", 'afterFacts: choiceRow', 'featured: true']) {
    assert.ok(insight.includes(opt), `${opt} is still passed to the card`);
  }
});

test('style: two columns, an own scrolling list, a sticky detail, the selected row marked, narrow under 900', () => {
  assert.match(css, /\.list-detail\s*\{[^}]*grid-template-columns:\s*minmax\(260px,\s*2fr\)\s*3fr/);
  assert.match(css, /\.ld-list\s*\{[^}]*overflow:\s*auto/);
  assert.match(css, /\.ld-detail\s*\{[^}]*position:\s*sticky/);
  assert.match(
    css,
    /\.ld-row\[aria-selected='true'\],\s*\.ld-row\[aria-current='true'\]\s*\{[^}]*inset 2px 0 0 var\(--accent\)/
  );
  // Narrow windows mark the picked row with aria-current, so the mark and the forced-colors outline key on it too.
  assert.match(css, /\.ld-row\[aria-current='true'\]\s*\{\s*outline: 2px solid Highlight/);
  assert.match(css, /@media \(max-width: 899px\)\s*\{[^@]*\.ld-side/);
});

test('list-detail.js and its style have no em or en dash and no colour literal', () => {
  const mod = src('list-detail.js');
  assert.doesNotMatch(mod, /[–—]/);
  assert.doesNotMatch(mod, /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/);
  const block = css.slice(css.indexOf('.list-detail'));
  assert.doesNotMatch(block, /[–—]/);
});

// ---------------------------------------------------------------- the pages, drawn with a stand-in document

// The pages are imported before the stand-in document exists, as the card tests do (app.js starts itself
// when it finds a document).
const { renderInsight } = await import('../static/views/insight.js');
const { render: renderOpportunities } = await import('../static/views/opportunities.js');

// A document whose elements are the same stand-ins, so card.js and the pages draw into something the helpers
// above can walk. Only what these pages touch is there.
function pageElement(tag) {
  const el = fakeH(tag, {});
  // dataset.key reads and writes the data-key attribute, as in a browser.
  el.dataset = new Proxy(
    {},
    {
      get: (_, k) => el.attrs[`data-${k}`],
      set: (_, k, v) => {
        el.attrs[`data-${k}`] = String(v);
        return true;
      },
    }
  );
  el.style = {};
  Object.defineProperty(el, 'className', {
    get: () => el.attrs.class ?? '',
    set: (v) => {
      el.attrs.class = v;
    },
  });
  el.removeAttribute = (k) => delete el.attrs[k];
  el.closest = () => null;
  const matches = (e, part) => {
    if (typeof e !== 'object') return false;
    const [, name = '', cls = '', attr = '', val = ''] =
      /^([a-z0-9]*)(?:\.([\w-]+))?(?:\[([\w-]+)="([^"]*)"\])?$/.exec(part) ?? [];
    return (
      (!name || e.tag === name) &&
      (!cls ||
        String(e.attrs?.class ?? '')
          .split(' ')
          .includes(cls)) &&
      (!attr || e.attrs?.[attr] === val)
    );
  };
  el.querySelectorAll = (selector) => {
    const parts = selector.split(' ');
    const last = parts.pop();
    return walk(el).filter((e) => {
      if (e === el || !matches(e, last)) return false;
      let up = e.parent;
      for (const part of parts.reverse()) {
        while (up && !matches(up, part)) up = up.parent;
        if (!up) return false;
        up = up.parent;
      }
      return true;
    });
  };
  el.querySelector = (selector) => el.querySelectorAll(selector)[0] ?? null;
  return el;
}
globalThis.Node = class {
  static [Symbol.hasInstance](x) {
    return typeof x === 'object' && x !== null && 'tag' in x;
  }
};
globalThis.document = {
  contains: () => true,
  createElement: pageElement,
  createTextNode: (t) => String(t),
  body: pageElement('body'),
};
const pageH = (tag, attrs = {}, ...children) => {
  const el = pageElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k === 'style') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.attrs[k] = v === true ? '' : typeof v === 'string' ? v : v;
  }
  el.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
};

const pageFmt = {
  num: (v) => String(v),
  plural: (n, a, b) => `${n} ${n === 1 ? a : b}`,
  date: (s) => String(s),
  dateShort: (s) => String(s),
  isoPlus: (d) => `plus ${d}`,
  range: () => '1 Nov to 28 Nov',
  position: (v) => String(v),
  share: (v) => `${v}%`,
  change: (v) => String(v),
};

function pageCtx(replies, { params = '' } = {}) {
  const calls = { posts: [], reloads: 0 };
  const ctx = {
    route: 'x',
    params: new URLSearchParams(params),
    h: pageH,
    fmt: pageFmt,
    api: {
      get: async (path) => {
        const reply = replies[path.split('?')[0]];
        if (reply === undefined) throw new Error(`no reply for ${path}`);
        return reply;
      },
      post: async (path, body) => {
        calls.posts.push({ path, body });
        return { item: {} };
      },
    },
    envelope: () => {},
    mount: (el, ...children) => {
      el.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
      return el;
    },
    setParams: () => {},
    navigate: () => {},
    reload: async () => {
      calls.reloads++;
    },
    closeDrawer: () => {},
    openDrawer: () => {},
    confirmBox: async () => true,
    promptBox: async () => null,
    menu: () => {},
    toast: () => {},
    copyText: async () => true,
  };
  return { ctx, calls };
}

const opp = (n, extra = {}) => ({
  id: `opp-${n}`,
  type: 'slipping',
  typeLabel: 'Decay',
  title: `Page ${n} lost views`,
  measured: `${n * 10} fewer views`,
  action: 'Refresh the page',
  page: `/blog/p${n}`,
  isPageEdit: true,
  score: { total: 40 + n },
  status: 'new',
  item: { status: 'new' },
  brief: 'Task for the site',
  links: { live: `https://example.test/blog/p${n}` },
  eligibility: null,
  upside: null,
  ...extra,
});

const labelsIn = (root) =>
  walk(root)
    .filter((e) => e.tag === 'button')
    .map(textOf);

test('Pages losing views: two groups (needs a look, only watching), rows with no buttons, the card on the right', async () => {
  forgetSelection();
  const data = {
    count: 3,
    lookCount: 2,
    watchCount: 1,
    items: [
      opp(1, { priority: 'high', dropKind: 'lost-rankings', recommendation: 'Hypothesis: fix it' }),
      opp(2, { dropKind: 'lost-demand' }),
      opp(3, { watch: 'The page has its own change under way.', priority: null, dropKind: 'lost-demand' }),
    ],
    pages: { decaying: [], growing: [] },
    queries: { decaying: [], growing: [] },
    totals: {},
  };
  const { ctx } = pageCtx({ '/api/insights/decay': data, '/api/nav': {} });
  const el = pageH('div');
  await renderInsight(el, ctx, 'decay');
  assert.deepEqual(byClass(el, 'ld-group-head').map(textOf), ['Needs a look2', 'Only watching1']);
  const rows = options(el);
  assert.equal(rows.length, 3);
  assert.deepEqual(
    rows.map(textOf),
    ['Page 1 lost views41', 'Page 2 lost views42', 'Page 3 lost views43'].map((t) => t.replace(/(\d+)$/, 'Score $1'))
  );
  for (const r of rows) assert.equal(labelsIn(r).length, 0, 'a row carries no buttons');
  const detail = detailOf(el);
  assert.match(textOf(detail), /Page 1 lost views/);
  assert.ok(labelsIn(detail).includes('Copy brief for Claude'), 'the card keeps its brief button');
  assert.ok(labelsIn(detail).includes('Done'), 'and Done');
  assert.ok(
    labelsIn(detail).some((l) => l.startsWith('More')),
    'and More'
  );
  fire(rows[2], 'click');
  assert.match(textOf(detailOf(el)), /Why watching/);
  assert.match(textOf(detailOf(el)), /Watching/);
});

test('Two pages one search: the row is the search, the detail keeps the choice row and Dismiss', async () => {
  forgetSelection();
  const split = (n) => ({
    id: `split-${n}`,
    query: `night shift pay ${n}`,
    term: 'Cannibalization',
    explain: 'Two pages answer one search.',
    impressions: 100 * n,
    measured: 'Split',
    recommendation: 'Hypothesis: merge them',
    test: 'Wait 28 days',
    priority: 'high',
    shouldWin: '/blog/a',
    pages: [
      { page: '/blog/a', impressions: 60, position: 4, share: 0.6 },
      { page: '/blog/b', impressions: 40, position: 8, share: 0.4 },
    ],
    state: { status: 'new' },
    editPages: ['/blog/a'],
    brief: 'Task',
    eligibility: null,
  });
  const data = { count: 2, items: [split(1), split(2)], clusterConflicts: [], leftAlone: [], together: [] };
  const { ctx } = pageCtx({ '/api/insights/cannibalization': data, '/api/nav': {} });
  const el = pageH('div');
  await renderInsight(el, ctx, 'cannibalization');
  const rows = options(el);
  assert.deepEqual(rows.map(textOf), ['night shift pay 1100 views', 'night shift pay 2200 views']);
  const labels = labelsIn(detailOf(el));
  for (const word of ['Consolidate', 'Differentiate', 'Leave alone']) {
    assert.ok(labels.includes(word), `${word} is on the detail`);
  }
  assert.ok(
    labels.some((l) => l.startsWith('More')),
    'the card keeps its More menu'
  );
});

test('Extra searches a page could win: Free to edit chips stay, Adopt as secondary stays featured on the detail', async () => {
  forgetSelection();
  const item = (n, held = false) => ({
    id: `sec-${n}`,
    page: `/blog/p${n}`,
    query: `extra search ${n}`,
    impressions: 50 * n,
    targetKeyword: 'target',
    evidence: 'Shown a lot',
    recommendation: 'Hypothesis: work it in',
    test: 'Wait',
    brief: 'Task',
    state: { status: 'new' },
    eligibility: null,
    held,
    adopted: false,
    upside: null,
    priority: 'low',
  });
  const data = { count: 2, items: [item(1), item(2, true)], finished: [] };
  const { ctx } = pageCtx({ '/api/insights/secondary-keywords': data, '/api/nav': {} });
  const el = pageH('div');
  await renderInsight(el, ctx, 'secondary-keywords');
  assert.deepEqual(
    options(el).map((r) => textOf(r)),
    ['extra search 150 views', 'extra search 2100 views']
  );
  const chips = walk(el)
    .filter((e) => e.tag === 'button' && /chip-btn/.test(e.attrs.class ?? ''))
    .map(textOf);
  assert.deepEqual(chips, ['All 2', 'Free to edit 1', 'Pages to leave alone 1']);
  const labels = labelsIn(detailOf(el));
  assert.ok(labels.includes('Adopt as secondary'), 'the featured extra stays on view');
  assert.ok(labels.some((l) => l.startsWith('More')));
});

test('Extra searches a page could win: the pick under one filter does not carry into another', async () => {
  forgetSelection();
  const item = (n, held) => ({
    id: `sec-${n}`,
    page: `/blog/p${n}`,
    query: `extra search ${n}`,
    impressions: 50 * n,
    targetKeyword: 'target',
    evidence: 'Shown a lot',
    recommendation: 'Hypothesis: work it in',
    test: 'Wait',
    brief: 'Task',
    state: { status: 'new' },
    eligibility: null,
    held,
    adopted: false,
    upside: null,
    priority: 'low',
  });
  const data = { count: 4, items: [item(1, false), item(2, true), item(3, false), item(4, true)], finished: [] };
  const { ctx } = pageCtx({ '/api/insights/secondary-keywords': data, '/api/nav': {} });
  const el = pageH('div');
  await renderInsight(el, ctx, 'secondary-keywords');
  fire(options(el)[1], 'click');
  assert.match(textOf(detailOf(el)), /^2 of 4/);
  const chip = (word) => walk(el).find((e) => e.tag === 'button' && textOf(e).startsWith(word));
  fire(chip('Free to edit'), 'click');
  assert.deepEqual(
    options(el).map((r) => textOf(r)),
    ['extra search 150 views', 'extra search 3150 views']
  );
  assert.equal(selectedOf(el).length, 1);
  assert.match(textOf(selectedOf(el)[0]), /extra search 1/, 'the new filter opens on its first item');
  // Back to All: the pick made there is remembered for All.
  fire(chip('All'), 'click');
  assert.match(textOf(selectedOf(el)[0]), /extra search 2/);
});

test('All ideas: the pick under one status or search does not leak into another', async () => {
  forgetSelection();
  const items = [opp(1, { typeLabel: 'Decay' }), opp(2, { typeLabel: 'Keep' }), opp(3, { typeLabel: 'Keep' })];
  const data = {
    counts: { byType: { slipping: 3 }, byStatus: { open: 3, done: 0 } },
    types: [{ type: 'slipping', label: 'Decay', explain: 'x', unit: ['page', 'pages'] }],
    items,
    range: null,
    held: null,
    warnings: [],
  };
  const draw = async (params) => {
    const { ctx } = pageCtx(
      { '/api/opportunities': data, '/api/link-suggestions': { open: 0, pages: [] } },
      { params }
    );
    const el = pageH('div');
    await renderOpportunities(el, ctx);
    return el;
  };
  // Highest score first: page 3, page 2, page 1. Pick the last (page 1) under status=open.
  const open = await draw('type=slipping&status=open');
  fire(options(open)[2], 'click');
  assert.match(textOf(detailOf(open)), /Page 1 lost views/);
  // The same page drawn again (a Done elsewhere) keeps the pick.
  assert.match(textOf(detailOf(await draw('type=slipping&status=open'))), /Page 1 lost views/);
  // Another status is another list: it opens on its first idea.
  assert.match(textOf(detailOf(await draw('type=slipping&status=all'))), /Page 3 lost views/);
  // A search that hides the pick opens the first idea, not whatever now sits at the old place.
  assert.match(textOf(detailOf(await draw('type=slipping&status=open&q=keep'))), /Page 3 lost views/);
});

test('Searches with no page: the row is the gap, the detail keeps its searches and Dismiss', async () => {
  forgetSelection();
  const gap = (n) => ({
    id: `gap-${n}`,
    title: `Gap about topic ${n}`,
    term: 'Content gaps',
    explain: 'No page for this.',
    topic: `topic ${n}`,
    impressions: 30 * n,
    why: 'Because',
    searches: [{ query: `search ${n}`, impressions: 10, position: 12 }],
    linkFrom: [],
    recommendation: 'Hypothesis: write a post',
    test: 'Wait',
    brief: 'Task',
    state: { status: 'new' },
    priority: 'medium',
  });
  const data = { count: 2, items: [gap(1), gap(2)] };
  const { ctx } = pageCtx({ '/api/insights/content-gaps': data, '/api/nav': {} });
  const el = pageH('div');
  await renderInsight(el, ctx, 'content-gaps');
  assert.deepEqual(options(el).map(textOf), ['Gap about topic 130 views', 'Gap about topic 260 views']);
  assert.match(textOf(detailOf(el)), /search 1/);
  assert.match(textOf(detailOf(el)), /Searches behind it/);
});

test('a Done on the detail reloads the page and the next item is the one picked', async () => {
  forgetSelection();
  const items = [opp(1), opp(2), opp(3)];
  const base = (list) => ({
    count: list.length,
    items: list,
    pages: { decaying: [], growing: [] },
    queries: { decaying: [], growing: [] },
    totals: {},
  });
  const first = pageCtx({ '/api/insights/decay': base(items), '/api/nav': {} });
  const el = pageH('div');
  await renderInsight(el, first.ctx, 'decay');
  fire(options(el)[1], 'click');
  assert.match(textOf(detailOf(el)), /Page 2 lost views/);
  // Page 2 is marked done; the page draws again from a list that no longer has it.
  const second = pageCtx({ '/api/insights/decay': base([items[0], items[2]]), '/api/nav': {} });
  const again = pageH('div');
  await renderInsight(again, second.ctx, 'decay');
  assert.match(textOf(detailOf(again)), /Page 3 lost views/);
  assert.equal(selectedOf(again).length, 1);
});

test('All ideas: rows have the checkbox and the score, the bulk bar still counts them, the detail is the full card', async () => {
  forgetSelection();
  const items = [opp(1), opp(2, { status: 'done', item: { status: 'done' } }), opp(3)];
  const data = {
    counts: { byType: { slipping: 3 }, byStatus: { open: 2, done: 1 } },
    types: [{ type: 'slipping', label: 'Decay', explain: 'x', unit: ['page', 'pages'] }],
    items,
    range: null,
    held: null,
    warnings: [],
  };
  const { ctx } = pageCtx({
    '/api/opportunities': data,
    '/api/link-suggestions': { open: 0, pages: [] },
  });
  const el = pageH('div');
  await renderOpportunities(el, ctx);
  const rows = options(el);
  assert.equal(rows.length, 3);
  const boxes = (r) => walk(r).filter((e) => e.tag === 'input');
  assert.equal(boxes(rows[0]).length, 1, 'a box to tick');
  assert.equal(boxes(rows[1]).length, 0, 'a done idea has none');
  assert.equal(labelsIn(rows[0]).length, 0, 'no buttons on a row');
  // Highest score first: page 3, then the done page 2, then page 1.
  assert.match(textOf(detailOf(el)), /Page 3 lost views/);
  assert.ok(labelsIn(detailOf(el)).includes('Done'));
  // Ticking a box does not move the pick, and the bulk bar counts it.
  boxes(rows[2])[0].attrs.onchange?.({ target: { checked: true } });
  for (const fn of boxes(rows[2])[0].listeners.change ?? []) fn({ target: { checked: true } });
  assert.equal(selectedOf(el)[0], rows[0]);
  const said = () =>
    walk(el)
      .map((e) => e.textContent)
      .filter(Boolean);
  assert.ok(said().includes('1 selected'), said().join('|'));
  // "Select all shown" ticks every box that can be ticked.
  const selectAll = walk(el).find((e) => e.attrs?.['aria-label'] === 'Select every item shown');
  for (const fn of selectAll.listeners.change ?? []) fn({ target: { checked: true } });
  assert.ok(said().includes('2 selected'), 'the done idea has no box, so it is not counted');
  assert.equal(boxes(rows[0])[0].checked, true, 'the boxes on the rows follow it');
  assert.equal(boxes(rows[2])[0].checked, true);
});
