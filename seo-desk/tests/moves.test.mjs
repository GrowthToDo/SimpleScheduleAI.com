import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Task 10: "Biggest moves, last 28 days against the 28 before". A short panel of the target searches that rose and
// fell, drawn from the rows targetsView already serves. Every keyword and number is invented.

const { biggestMoves, movesPanel, sinceText } = await import('../static/views/moves.js');

const flatten = (xs) => xs.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
function fakeH(tag, attrs = {}, ...children) {
  return { tag, attrs: attrs ?? {}, children: flatten(children) };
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

// change = prevPosition - position, so a positive change rose.
const row = (keyword, prevPosition, position) => ({
  keyword,
  page: `/${keyword.replace(/ /g, '-')}`,
  position,
  prevPosition,
  change: position === null || prevPosition === null ? null : Math.round((prevPosition - position) * 10) / 10,
});

// 4 risers, 2 fallers, 1 held, 1 with no place now.
const ROWS = [
  row('cah nurse scheduling', 12, 10), // +2
  row('rural hospital staffing', 8, 5), // +3
  row('nurse float pool', 20, 9), // +11
  row('swing bed staffing', 6, 5), // +1
  row('shift swap policy', 4, 9), // -5
  row('overtime rules nurses', 5, 6.5), // -1.5
  row('on call pay', 7, 7.4), // held
  row('lost keyword', 3, null), // no place now
];

// ---------------------------------------------------------------- biggestMoves

test('biggestMoves: risers by size, fallers by size, capped, null changes ignored', () => {
  const m = biggestMoves(ROWS);
  assert.deepEqual(
    m.up.map((r) => r.keyword),
    ['nurse float pool', 'rural hospital staffing', 'cah nurse scheduling', 'swing bed staffing']
  );
  assert.deepEqual(
    m.down.map((r) => r.keyword),
    ['shift swap policy', 'overtime rules nurses']
  );
  assert.equal(m.enough, true);
  assert.equal(m.comparable, 7);
  assert.equal(m.total, 8);
  const capped = biggestMoves(ROWS, { max: 2 });
  assert.deepEqual(
    capped.up.map((r) => r.keyword),
    ['nurse float pool', 'rural hospital staffing']
  );
  assert.equal(capped.down.length, 2);
});

test('biggestMoves: the cap is 5 by default, and a move under one place is neither rose nor fell', () => {
  const many = Array.from({ length: 8 }, (_, i) => row(`kw ${i}`, 10 + i, 5));
  assert.equal(biggestMoves(many).up.length, 5);
  const small = biggestMoves([row('a', 5, 4.5), row('b', 5, 5.5), row('c', 5, 5)]);
  assert.deepEqual([small.up.length, small.down.length], [0, 0]);
  assert.equal(small.enough, true, 'three comparable rows are enough, even when none moved');
});

test('biggestMoves: a row with no place in either period is not comparable', () => {
  const m = biggestMoves([row('a', null, 5), row('b', 5, null), { keyword: 'c', position: 4, prevPosition: 6 }]);
  assert.equal(m.comparable, 1, 'only c has both places');
  assert.equal(m.enough, false);
});

test('biggestMoves: ties keep the input order, and bad input is safe', () => {
  const tied = biggestMoves([row('first', 10, 8), row('second', 10, 8), row('third', 10, 8)]);
  assert.deepEqual(
    tied.up.map((r) => r.keyword),
    ['first', 'second', 'third']
  );
  const fell = biggestMoves([row('x', 5, 7), row('y', 5, 7), row('z', 5, 7)]);
  assert.deepEqual(
    fell.down.map((r) => r.keyword),
    ['x', 'y', 'z']
  );
  for (const bad of [null, undefined, []]) {
    const m = biggestMoves(bad);
    assert.deepEqual([m.up, m.down, m.enough, m.comparable, m.total], [[], [], false, 0, 0]);
  }
});

test('biggestMoves: it does not change the rows it is given', () => {
  const copy = JSON.parse(JSON.stringify(ROWS));
  biggestMoves(ROWS);
  assert.deepEqual(ROWS, copy);
});

// ---------------------------------------------------------------- movesPanel

test('movesPanel: a section with the shared header, no buttons, no links', () => {
  const panel = movesPanel(fakeH, biggestMoves(ROWS), { since: 'Compared with 22 October to 18 November.' });
  assert.equal(panel.tag, 'section');
  const head = byClass(panel, 'panel-head')[0];
  assert.ok(head, 'uses panelHead');
  assert.equal(head.children[0].tag, 'h2');
  assert.equal(textOf(head.children[0]), 'Biggest moves, last 28 days against the 28 before');
  assert.equal(textOf(byClass(panel, 'moves-since')[0]), 'Compared with 22 October to 18 November.');
  assert.deepEqual(
    walk(panel).filter((e) => ['button', 'a'].includes(e.tag)),
    []
  );
});

test('movesPanel: the heading level is the one the page asks for, and the columns sit one below', () => {
  const panel = movesPanel(fakeH, biggestMoves(ROWS), { level: 'h3' });
  assert.equal(byClass(panel, 'panel-head')[0].children[0].tag, 'h3');
  const colHeads = byClass(panel, 'moves-col-title');
  assert.deepEqual(
    colHeads.map((e) => [e.tag, textOf(e)]),
    [
      ['h4', 'Rose'],
      ['h4', 'Fell'],
    ]
  );
  const normal = movesPanel(fakeH, biggestMoves(ROWS));
  assert.equal(byClass(normal, 'moves-col-title')[0].tag, 'h3');
});

test('movesPanel: a row is the keyword, a marker with the places, the words and old to new', () => {
  const panel = movesPanel(fakeH, biggestMoves(ROWS));
  const cols = byClass(panel, 'moves-col');
  assert.equal(cols.length, 2);
  const rose = byClass(cols[0], 'moves-row');
  const fell = byClass(cols[1], 'moves-row');
  assert.equal(rose.length, 4);
  assert.equal(fell.length, 2);
  const first = rose[0];
  assert.equal(textOf(byClass(first, 'moves-keyword')[0]), 'nurse float pool');
  const mark = byClass(first, 'moves-mark')[0];
  assert.equal(textOf(mark), '11.0');
  assert.match(mark.attrs.class, /is-up/);
  assert.equal(mark.attrs['aria-hidden'], 'true');
  assert.equal(textOf(byClass(first, 'moves-words')[0]), 'up 11.0 places');
  assert.equal(textOf(byClass(first, 'moves-places')[0]), '20.0 to 9.0');
  const slip = fell[0];
  assert.match(byClass(slip, 'moves-mark')[0].attrs.class, /is-down/);
  assert.equal(textOf(byClass(slip, 'moves-words')[0]), 'down 5.0 places');
  assert.equal(textOf(byClass(slip, 'moves-places')[0]), '4.0 to 9.0');
  // every change has one decimal, like the places beside it
  assert.equal(textOf(byClass(fell[1], 'moves-words')[0]), 'down 1.5 places');
  assert.equal(textOf(byClass(fell[1], 'moves-places')[0]), '5.0 to 6.5');
});

test('movesPanel: one place is "1.0 place", singular, in both directions', () => {
  const m = biggestMoves([row('a', 6, 5), row('b', 5, 6), row('c', 5, 5)]);
  const panel = movesPanel(fakeH, m);
  assert.deepEqual(byClass(panel, 'moves-words').map(textOf), ['up 1.0 place', 'down 1.0 place']);
});

test('movesPanel: a column with nothing in it says so in one muted line', () => {
  const noFall = movesPanel(fakeH, biggestMoves([row('a', 9, 5), row('b', 8, 5), row('c', 5, 5)]));
  const note = byClass(noFall, 'moves-none');
  assert.deepEqual(note.map(textOf), ['None fell by a place or more.']);
  assert.match(note[0].attrs.class, /muted/);
  assert.equal(byClass(noFall, 'moves-row').length, 2);
  const noRise = movesPanel(fakeH, biggestMoves([row('a', 5, 9), row('b', 5, 8), row('c', 5, 5)]));
  assert.deepEqual(byClass(noRise, 'moves-none').map(textOf), ['None rose by a place or more.']);
});

test('movesPanel: too few comparable searches is one plain muted line, with N of M', () => {
  const m = biggestMoves([row('a', 9, 5), row('b', 8, 6), row('c', 5, null), row('d', null, 4)]);
  assert.equal(m.enough, false);
  const panel = movesPanel(fakeH, m, { since: 'Compared with 22 October to 18 November.' });
  assert.equal(byClass(panel, 'panel-head').length, 0, 'no panel header');
  assert.equal(byClass(panel, 'moves-row').length, 0);
  assert.equal(byClass(panel, 'moves-col').length, 0);
  const lines = walk(panel).filter((e) => e.tag === 'p');
  assert.equal(lines.length, 1);
  assert.equal(textOf(lines[0]), 'Too few target searches show in both periods to list the biggest moves (2 of 4).');
  assert.match(lines[0].attrs.class, /muted/);
});

test('movesPanel: no since line when the caller has none', () => {
  assert.equal(byClass(movesPanel(fakeH, biggestMoves(ROWS)), 'moves-since').length, 0);
});

test('sinceText: names the earlier period, or nothing', () => {
  const range = (r) => `${r.start} to ${r.end}`;
  assert.equal(
    sinceText({ start: '22 October', end: '18 November' }, range),
    'Compared with 22 October to 18 November.'
  );
  assert.equal(sinceText(null, range), null);
  assert.equal(sinceText(undefined, range), null);
});

// ---------------------------------------------------------------- the files

test('moves.js and its CSS: no colour literal, no dash, no innerHTML', async () => {
  const js = await readFile(new URL('../static/views/moves.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../static/app.css', import.meta.url), 'utf8');
  const literal = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
  js.split('\n').forEach((line, i) => {
    if (/^\s*\/\//.test(line)) return;
    assert.ok(!literal.test(line), `moves.js:${i + 1} has a colour literal`);
  });
  assert.ok(!/[–—]/.test(js), 'no em or en dash in moves.js');
  assert.ok(!/innerHTML/.test(js));
  const start = css.indexOf('.moves-');
  assert.ok(start >= 0, 'the panel has CSS');
  // every rule block that mentions .moves-: no literal inside it
  const blocks = css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]*\.moves-[^{}]*\{[^}]*\}/g) ?? [];
  assert.ok(blocks.length >= 5, 'several moves rules');
  for (const b of blocks) {
    assert.ok(!literal.test(b), `colour literal in: ${b.trim().slice(0, 60)}`);
    assert.ok(!/[–—]/.test(b));
  }
  assert.match(blocks.join('\n'), /var\(--bad\)/);
  assert.match(blocks.join('\n'), /var\(--accent-text\)/);
});

test('the Performance and Did it work? pages draw the panel after the numbers', async () => {
  const overview = await readFile(new URL('../static/views/overview.js', import.meta.url), 'utf8');
  const results = await readFile(new URL('../static/views/results.js', import.meta.url), 'utf8');
  assert.match(overview, /\/api\/search\?range=28/);
  assert.match(overview, /movesBlock\(/);
  assert.ok(overview.indexOf('movesBlock(') < overview.indexOf("title: 'Top queries'"), 'above the top lists');
  assert.match(results, /movesBlock\(/);
  assert.ok(results.indexOf('movesBlock(') < results.indexOf('verdictSection(verdicts'), 'before the first fold');
});
