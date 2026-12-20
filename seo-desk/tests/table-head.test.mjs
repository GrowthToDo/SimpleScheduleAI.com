import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installDocument, fakeH, walk } from './helpers/fake-dom.mjs';

// The table's header line: the title is a heading whose tag the page chooses, so a page that has no h2
// above the table does not jump from h1 to h3. The module is imported before the fake document exists,
// because app.js starts the shell when it finds one.
const { dataTable } = await import('../static/views/table.js');

installDocument();

const headings = (el) => walk(el).filter((n) => /^h\d$/.test(n.tag));
const draw = (extra = {}) => {
  const el = fakeH('div');
  dataTable(el, { label: 'Things', title: 'Things', rows: [{ a: 1 }], columns: [{ key: 'a', label: 'A' }], ...extra });
  return el;
};

test('dataTable: the title is an h3 unless the page says titleLevel', () => {
  assert.deepEqual(
    headings(draw()).map((n) => n.tag),
    ['h3']
  );
  assert.deepEqual(
    headings(draw({ titleLevel: 'h2' })).map((n) => [n.tag, n.className]),
    [['h2', 'section-title']]
  );
});

test('dataTable: the count sits beside the title and follows update()', () => {
  const el = fakeH('div');
  const table = dataTable(el, {
    label: 'Things',
    title: 'Things',
    rows: [{ a: 1 }],
    columns: [{ key: 'a', label: 'A' }],
  });
  const count = () => el.querySelector('.panel-count').textContent;
  assert.equal(count(), '1');
  table.update([{ a: 1 }, { a: 2 }, { a: 3 }]);
  assert.equal(count(), '3');
});

test('the pages with no h2 above their table ask for one', async () => {
  const { readFile } = await import('node:fs/promises');
  for (const f of ['insight.js', 'keyword-map.js', 'keywords.js']) {
    const src = await readFile(new URL(`../static/views/${f}`, import.meta.url), 'utf8');
    assert.match(src, /titleLevel: 'h2'/, f);
  }
});

test('dataTable: with a searchSlot the search and CSV go there and the table draws no header line', () => {
  const slot = fakeH('div');
  const el = fakeH('div');
  dataTable(el, {
    label: 'Things',
    rows: [{ a: 1 }],
    columns: [{ key: 'a', label: 'A' }],
    searchKeys: ['a'],
    onCsv() {},
    searchSlot: slot,
  });
  assert.deepEqual(
    slot.children.map((n) => n.tag),
    ['input', 'button']
  );
  assert.equal(
    walk(el).some((n) => n.tag === 'input'),
    false,
    'no second header line above the table'
  );
});
