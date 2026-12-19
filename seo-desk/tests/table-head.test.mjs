import { test } from 'node:test';
import assert from 'node:assert/strict';

// The table's header line: the title is a heading whose tag the page chooses, so a page that has no h2
// above the table does not jump from h1 to h3. The module is imported before the fake document exists,
// because app.js starts the shell when it finds one.
const { dataTable } = await import('../static/views/table.js');

class FakeNode {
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
  replaceChildren(...xs) {
    this.children = xs;
  }
  querySelector(sel) {
    const cls = sel.replace(/^\./, '');
    const find = (n) => {
      if (n.className === cls || n.attrs?.class === cls) return n;
      for (const c of n.children ?? []) {
        const r = typeof c === 'object' ? find(c) : null;
        if (r) return r;
      }
      return null;
    };
    return find(this);
  }
}
globalThis.Node = FakeNode;
globalThis.document = { createElement: (t) => new FakeNode(t), createTextNode: (t) => t, addEventListener() {} };

const walk = (n, out = []) => {
  if (n && typeof n === 'object') {
    out.push(n);
    for (const c of n.children ?? []) walk(c, out);
  }
  return out;
};
const headings = (el) => walk(el).filter((n) => /^h\d$/.test(n.tag));
const draw = (extra = {}) => {
  const el = new FakeNode('div');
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
  const el = new FakeNode('div');
  const table = dataTable(el, {
    label: 'Things',
    title: 'Things',
    rows: [{ a: 1 }],
    columns: [{ key: 'a', label: 'A' }],
  });
  const count = () => {
    const n = el.querySelector('.panel-count');
    return n.textContent ?? n.children.join('');
  };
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
  const slot = new FakeNode('div');
  const el = new FakeNode('div');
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
