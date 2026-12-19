import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Task 8: the OpenSEO habits. One panel header line, filter chips with counts, a segmented switch.
// The helpers take `h`, so they are drawn here with a tiny stand-in for it. Every name and number is
// invented.

const { panelHead, filterChips, segmented, updatedText } = await import('../static/views/panel.js');

const flatten = (xs) => xs.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
function fakeH(tag, attrs = {}, ...children) {
  const el = {
    tag,
    attrs: attrs ?? {},
    children: flatten(children),
    setAttribute(k, v) {
      el.attrs[k] = v;
    },
  };
  return el;
}
const walk = (el, out = []) => {
  if (el && typeof el === 'object') {
    out.push(el);
    for (const c of el.children ?? []) walk(c, out);
  }
  return out;
};
const textOf = (el) => (typeof el === 'object' ? (el.children ?? []).map(textOf).join('') : String(el));
const byClass = (root, cls) => walk(root).filter((e) => new RegExp(`(^| )${cls}( |$)`).test(e.attrs?.class ?? ''));
const one = (root, cls) => {
  const found = byClass(root, cls);
  assert.equal(found.length, 1, `exactly one .${cls}`);
  return found[0];
};

// ---------------------------------------------------------------- panelHead

test('panelHead: title, a muted count, and the buttons on the right', () => {
  const x = fakeH('button', { class: 'btn btn-small' }, 'Export');
  const head = panelHead(fakeH, { title: 'Keyword ideas', count: 104, actions: [x] });
  assert.equal(head.tag, 'div');
  assert.equal(head.attrs.class, 'panel-head');
  const title = head.children[0];
  assert.equal(title.tag, 'h2');
  assert.equal(title.attrs.class, 'section-title');
  assert.equal(textOf(title), 'Keyword ideas');
  assert.equal(textOf(one(head, 'panel-count')), '104');
  assert.ok(walk(one(head, 'panel-actions')).includes(x), 'the button sits inside .panel-actions');
});

test('panelHead: the count only draws when it is a number, and a big one has its comma', () => {
  for (const count of [undefined, null, '', 'many', NaN]) {
    assert.equal(byClass(panelHead(fakeH, { title: 'Ideas', count }), 'panel-count').length, 0, String(count));
  }
  assert.equal(textOf(one(panelHead(fakeH, { title: 'Ideas', count: 0 }), 'panel-count')), '0');
  assert.equal(textOf(one(panelHead(fakeH, { title: 'Ideas', count: 12345 }), 'panel-count')), '12,345');
});

test('panelHead: no buttons draws no actions box, and the heading level can change', () => {
  const head = panelHead(fakeH, { title: 'Ideas', count: 3, level: 'h3' });
  assert.equal(byClass(head, 'panel-actions').length, 0);
  assert.equal(head.children[0].tag, 'h3');
  assert.equal(head.children[0].attrs.class, 'section-title');
});

test('panelHead: "Updated" shows a date or a time, and only when the data has one', () => {
  const stamp = new Date(2026, 11, 16, 14, 29);
  const year = new Date().getFullYear();
  const shown = (updated) => {
    const found = byClass(panelHead(fakeH, { title: 'Ideas', updated }), 'panel-updated');
    return found.length ? textOf(found[0]) : null;
  };
  assert.equal(shown(stamp), `Updated 16 Dec${year === 2026 ? '' : ' 2026'}, 2:29 pm`);
  assert.equal(shown('2026-12-16T09:05:00'), `Updated 16 Dec${year === 2026 ? '' : ' 2026'}, 9:05 am`);
  assert.equal(shown('2026-12-16'), `Updated 16 Dec${year === 2026 ? '' : ' 2026'}`);
  assert.equal(shown(new Date(2026, 11, 16, 0, 5)), `Updated 16 Dec${year === 2026 ? '' : ' 2026'}, 12:05 am`);
  assert.equal(shown(new Date(2026, 11, 16, 12, 0)), `Updated 16 Dec${year === 2026 ? '' : ' 2026'}, 12:00 pm`);
  for (const nothing of [undefined, null, '', 'yesterday', new Date('nope'), 5]) assert.equal(shown(nothing), null);
  assert.equal(updatedText('2025-03-02'), 'Updated 2 Mar 2025');
});

test('panelHead: no dash in what it draws', () => {
  const head = panelHead(fakeH, { title: 'Ideas', count: 4, updated: '2026-12-16T14:29:00' });
  assert.equal(/[–—]/.test(textOf(head)), false);
});

// ---------------------------------------------------------------- filterChips

const OPTIONS = [
  { key: 'all', label: 'All keywords', count: 20 },
  { key: 'comparison', label: 'Comparison', count: 5 },
  { key: 'glossary', label: 'Glossary', count: 2 },
  { key: 'plain', label: 'No count here' },
];
const press = (el) => el.attrs.onclick({ currentTarget: el });

test('filterChips: one group of chip buttons, each with its count, the current one pressed', () => {
  const chips = filterChips(fakeH, {
    label: 'Filter the keywords',
    options: OPTIONS,
    current: 'comparison',
    onPick() {},
  });
  assert.equal(chips.attrs.class, 'chips');
  assert.equal(chips.attrs.role, 'group');
  assert.equal(chips.attrs['aria-label'], 'Filter the keywords');
  const buttons = chips.children;
  assert.equal(buttons.length, 4);
  for (const b of buttons) {
    assert.equal(b.tag, 'button');
    assert.equal(b.attrs.type, 'button');
    assert.equal(b.attrs.class, 'chip chip-btn');
  }
  assert.deepEqual(
    buttons.map((b) => textOf(b).trim()),
    ['All keywords 20', 'Comparison 5', 'Glossary 2', 'No count here']
  );
  assert.deepEqual(
    buttons.map((b) => b.attrs['aria-pressed']),
    ['false', 'true', 'false', 'false']
  );
  assert.equal(textOf(byClass(buttons[1], 'count')[0]), '5');
  assert.equal(byClass(buttons[3], 'count').length, 0, 'a filter with no count draws none');
});

test('filterChips: pressing a chip says which, and moves the pressed state', () => {
  const heard = [];
  const chips = filterChips(fakeH, { label: 'Pick', options: OPTIONS, current: 'all', onPick: (k) => heard.push(k) });
  press(chips.children[2]);
  assert.deepEqual(heard, ['glossary']);
  assert.deepEqual(
    chips.children.map((b) => b.attrs['aria-pressed']),
    ['false', 'false', 'true', 'false']
  );
});

test('filterChips: a count of 0 still draws, and a big count has its comma', () => {
  const chips = filterChips(fakeH, {
    label: 'Pick',
    options: [
      { key: 'a', label: 'Zero', count: 0 },
      { key: 'b', label: 'Big', count: 1349 },
    ],
    current: 'a',
    onPick() {},
  });
  assert.deepEqual(
    chips.children.map((b) => textOf(b).trim()),
    ['Zero 0', 'Big 1,349']
  );
});

// ---------------------------------------------------------------- segmented

test('segmented: a small button group for two or three views of the same data', () => {
  const heard = [];
  const seg = segmented(fakeH, {
    label: 'Show',
    options: [
      { key: 'keywords', label: 'Top keywords', count: 403 },
      { key: 'pages', label: 'Top pages' },
    ],
    current: 'keywords',
    onPick: (k) => heard.push(k),
  });
  assert.equal(seg.attrs.class, 'segmented');
  assert.equal(seg.attrs.role, 'group');
  assert.equal(seg.attrs['aria-label'], 'Show');
  assert.deepEqual(
    seg.children.map((b) => textOf(b).trim()),
    ['Top keywords 403', 'Top pages']
  );
  assert.deepEqual(
    seg.children.map((b) => b.attrs['aria-pressed']),
    ['true', 'false']
  );
  press(seg.children[1]);
  assert.deepEqual(heard, ['pages']);
  assert.deepEqual(
    seg.children.map((b) => b.attrs['aria-pressed']),
    ['false', 'true']
  );
});

// ---------------------------------------------------------------- the module itself

test('panel.js has no colour literal, no dash and no innerHTML', async () => {
  const src = await readFile(new URL('../static/views/panel.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
  assert.doesNotMatch(src, /[–—]/);
  assert.doesNotMatch(src, /innerHTML|outerHTML|insertAdjacentHTML/);
});

// ---------------------------------------------------------------- the stylesheet's side of it

const css = await readFile(new URL('../static/app.css', import.meta.url), 'utf8');
const ruleOf = (selector) => {
  const at = css.indexOf(`\n${selector} {`);
  assert.notEqual(at, -1, `${selector} has a rule`);
  return css.slice(at, css.indexOf('}', at));
};

test('the number strip is slim: 22px numbers, 15px words, one row down to a phone', () => {
  assert.match(ruleOf('.tile-value'), /font-size:\s*22px/);
  assert.match(ruleOf('.tile-value.is-text'), /font-size:\s*15px/);
  assert.match(ruleOf('.tile'), /padding:\s*9px 16px/);
  assert.match(
    ruleOf('.tile'),
    /flex-wrap:\s*wrap/,
    'the words sit beside the number, or under it when they do not fit'
  );
  assert.match(ruleOf('.tile-change'), /flex:\s*1 1 8em/);
  // The four-tile strip only becomes two columns on a phone, never at 1100 or 900 px.
  // (900 and 899 are the same breakpoint written two ways: under 900 is narrow, and the sidebar rule uses 899.)
  for (const width of [1100, 900, 899]) {
    const starts = [...css.matchAll(new RegExp(`@media \\(max-width: ${width}px\\) \\{`, 'g'))].map((m) => m.index);
    assert.notEqual(starts.length, 0);
    for (const at of starts) {
      const block = css.slice(at, css.indexOf('\n}\n', at));
      assert.doesNotMatch(block, /\.tiles-four\s*\{[^}]*repeat\(2/, `no two-column strip at ${width}px`);
      assert.doesNotMatch(block, /\.tile-value\s*\{/, `no bigger numbers at ${width}px`);
    }
  }
  assert.match(css, /@media \(max-width: 640px\) \{\s*\.tiles,\s*\.tiles-four \{\s*grid-template-columns: repeat\(2/);
});

test('the header line, count, updated date and segmented control are styled with the desk variables', () => {
  for (const sel of ['.panel-head', '.panel-updated', '.panel-actions', '.segmented', '.segmented-btn']) ruleOf(sel);
  assert.match(css, /\.panel-count,\s*\.fold-count \{[^}]*color:\s*var\(--muted\)/);
  assert.match(ruleOf(".segmented-btn[aria-pressed='true']"), /background:\s*var\(--raised\)/);
  assert.match(ruleOf('.segmented'), /border-radius:\s*var\(--radius-sm\)/);
});

test('every section heading is 18px: a .section-head title and a list header title read alike', () => {
  assert.match(ruleOf('.section-title'), /font-size:\s*18px/);
  assert.match(ruleOf('.panel-head .section-title'), /font-size:\s*18px/);
});
