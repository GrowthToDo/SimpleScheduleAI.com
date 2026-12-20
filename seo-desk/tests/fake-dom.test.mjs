import { test } from 'node:test';
import assert from 'node:assert/strict';

// The shared stand-in for the browser (tests/helpers/fake-dom.mjs) must refuse what a browser draws
// wrongly, or a bug like "[object HTMLDivElement]" on the Improve pages passes every test again.

import { installDocument, fakeH, mount, textOf, byClass, click, FakeElement } from './helpers/fake-dom.mjs';

installDocument();

test('fake-dom: append refuses an array, as a browser would print it as text', () => {
  const list = fakeH('div', {});
  const rows = [fakeH('div', {}, 'a'), fakeH('div', {}, 'b')];
  assert.throws(() => list.append(rows), /array/);
  assert.throws(() => list.replaceChildren(rows), /array/);
  assert.throws(() => list.prepend(rows), /array/);
  list.append(...rows);
  assert.equal(textOf(list), 'ab');
});

test('fake-dom: append refuses null, undefined, booleans and plain objects', () => {
  const box = fakeH('div', {});
  for (const bad of [null, undefined, true, false, { a: 1 }]) assert.throws(() => box.append(bad), TypeError);
  box.append('text', 3);
  assert.equal(textOf(box), 'text3');
});

test('fake-dom: the desk h flattens arrays and skips empty children, as in the browser', () => {
  const el = fakeH('ul', { class: 'x y' }, [fakeH('li', {}, 'one'), [null, fakeH('li', {}, 'two')]], false, 0);
  assert.equal(textOf(el), 'onetwo0');
  assert.equal(el.className, 'x y');
  assert.equal(mount(fakeH('p', {}), ['a', null, ['b']]).textContent, 'ab');
});

test('fake-dom: onclick is a listener, and hidden, disabled and open are attributes too', () => {
  let pressed = 0;
  const b = fakeH('button', { onclick: () => (pressed += 1), disabled: true, 'aria-label': 'Go' });
  click(b);
  assert.equal(pressed, 1);
  assert.equal(b.disabled, true);
  assert.equal(b.hasAttribute('disabled'), true);
  assert.equal(b.getAttribute('aria-label'), 'Go');
  const d = fakeH('details', { open: true });
  assert.equal(d.open, true);
  d.open = false;
  assert.equal(d.hasAttribute('open'), false);
});

test('fake-dom: moving a node takes it out of its old parent', () => {
  const a = fakeH('div', {});
  const b = fakeH('div', {});
  const child = fakeH('span', {}, 'x');
  a.append(child);
  b.append(child);
  assert.equal(a.children.length, 0);
  assert.equal(child.parentNode, b);
});

test('fake-dom: querySelector reads tags, classes, attributes, descendants and :last-child', () => {
  const root = fakeH(
    'div',
    { class: 'item-row' },
    fakeH(
      'div',
      { class: 'item-row-side' },
      fakeH('a', { class: 'btn', href: '#x' }, 'A'),
      fakeH('button', { class: 'btn' }, 'B')
    ),
    fakeH('div', { class: 'ld-row', tabindex: '0' }, 'row')
  );
  assert.equal(textOf(root.querySelector('.item-row-side .btn:last-child')), 'B');
  assert.equal(textOf(root.querySelector('button, a[href], input')), 'A');
  assert.equal(textOf(root.querySelector('.ld-row[tabindex="0"]')), 'row');
  assert.equal(root.querySelector('input'), null);
  assert.equal(root.querySelectorAll('.btn').length, 2);
  assert.equal(byClass(root, 'btn').length, 2);
  assert.equal(root.querySelector('button').closest('.item-row'), root);
  assert.throws(() => root.querySelector('div > span'), /cannot read the selector/);
});

test('fake-dom: a node is connected only once it hangs from the document', () => {
  const doc = installDocument();
  const el = fakeH('div', { id: 'toasts' });
  assert.equal(el.isConnected, false);
  assert.equal(doc.getElementById('toasts'), null);
  doc.body.append(el);
  assert.equal(el.isConnected, true);
  assert.equal(doc.getElementById('toasts'), el);
  el.focus();
  assert.equal(doc.activeElement, el);
  assert.equal(globalThis.Node, FakeElement);
});

test('fake-dom: dataset is the data-* attributes, as in a browser', () => {
  const el = fakeH('div', { dataset: { key: 'opp-1', rowIndex: 3 } });
  assert.equal(el.getAttribute('data-key'), 'opp-1');
  assert.equal(el.getAttribute('data-row-index'), '3');
  el.setAttribute('data-picked', 'yes');
  assert.equal(el.dataset.picked, 'yes');
  assert.deepEqual({ ...el.dataset }, { key: 'opp-1', rowIndex: '3', picked: 'yes' });
});
