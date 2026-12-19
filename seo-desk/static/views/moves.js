// "Biggest moves, last 28 days against the 28 before": a short panel of the target searches that rose and fell in
// Google, from the rows `targetsView` already serves (keyword, position, prevPosition, change). It sits
// on Performance and on Did it work?. No new data, no buttons, no links.
//
//   biggestMoves(rows, { max = 5 }) -> { up, down, enough, comparable, total }
//       a comparable row has a place in both periods. `up` holds the ones that rose by a place or more,
//       biggest first; `down` the ones that fell by a place or more, biggest first; each holds at most
//       `max`, and a tie keeps the order it came in. `enough` is true from three comparable rows.
//   movesPanel(h, moves, { since, level = 'h2' }) -> section
//       Rose and Fell side by side (stacked under 700 px). With too few comparable rows it is one muted line.
//   sinceText(prevRange, rangeText) -> 'Compared with 22 October to 18 November.' | null
//   movesBlock(h, fmt, data, { level }) -> section | null
//       the panel for a /api/search reply, or nothing when the reply has no targets.
//
// Pure under node: `h` and the date formatter are passed in, so the tests draw it with a stand-in.

import { panelHead } from './panel.js';

// The desk's own rule for improved and slipped (TARGET_MOVE_PLACES in lib/api/search.mjs).
const MOVE_PLACES = 1;
export const MOVES_MAX = 5;
export const MOVES_MIN_COMPARABLE = 3;

const isNum = (v) => v !== null && v !== undefined && Number.isFinite(Number(v));

const changeOf = (r) => (isNum(r.change) ? Number(r.change) : Number(r.prevPosition) - Number(r.position));

export function biggestMoves(rows, { max = MOVES_MAX } = {}) {
  const all = Array.isArray(rows) ? rows : [];
  const comparable = all.filter((r) => r && isNum(r.position) && isNum(r.prevPosition));
  // Array.prototype.sort is stable, so a tie keeps the input order.
  const up = comparable
    .filter((r) => changeOf(r) >= MOVE_PLACES)
    .sort((a, b) => changeOf(b) - changeOf(a))
    .slice(0, max);
  const down = comparable
    .filter((r) => changeOf(r) <= -MOVE_PLACES)
    .sort((a, b) => changeOf(a) - changeOf(b))
    .slice(0, max);
  return {
    up,
    down,
    enough: comparable.length >= MOVES_MIN_COMPARABLE,
    comparable: comparable.length,
    total: all.length,
  };
}

export function sinceText(prevRange, rangeText) {
  const text = prevRange ? rangeText(prevRange) : '';
  return text ? `Compared with ${text}.` : null;
}

// One decimal for every change, like the places beside it: 6 -> '6.0', 1.5 -> '1.5'.
const placesText = (n) => Math.abs(n).toFixed(1);
const place = (v) => Number(v).toFixed(1);

function moveRow(h, r, kind) {
  const n = placesText(changeOf(r));
  return h(
    'li',
    { class: 'moves-row' },
    h('span', { class: 'moves-keyword', title: r.keyword }, r.keyword),
    // The arrow is drawn by the stylesheet; the words beside it carry the meaning.
    h('span', { class: `moves-mark ${kind === 'up' ? 'is-up' : 'is-down'}`, 'aria-hidden': 'true' }, n),
    h('span', { class: 'moves-words' }, `${kind === 'up' ? 'up' : 'down'} ${n} ${n === '1.0' ? 'place' : 'places'}`),
    h('span', { class: 'moves-places' }, `${place(r.prevPosition)} to ${place(r.position)}`)
  );
}

function column(h, { title, level, rows, kind, none }) {
  return h(
    'div',
    { class: 'moves-col' },
    h(level, { class: 'moves-col-title' }, title),
    rows.length
      ? h(
          'ul',
          { class: 'moves-list' },
          rows.map((r) => moveRow(h, r, kind))
        )
      : h('p', { class: 'moves-none small muted' }, none)
  );
}

export function movesPanel(h, moves, { since, level = 'h2' } = {}) {
  if (!moves.enough) {
    return h(
      'section',
      { class: 'section moves-section' },
      h(
        'p',
        { class: 'moves-few small muted' },
        `Too few target searches show in both periods to list the biggest moves (${moves.comparable} of ${moves.total}).`
      )
    );
  }
  const inner = `h${Math.min(6, Number(String(level).slice(1)) + 1)}`;
  return h(
    'section',
    { class: 'section panel moves-section' },
    panelHead(h, { title: 'Biggest moves, last 28 days against the 28 before', level }),
    since ? h('p', { class: 'moves-since section-note' }, since) : null,
    h(
      'div',
      { class: 'moves-cols' },
      column(h, { title: 'Rose', level: inner, rows: moves.up, kind: 'up', none: 'None rose by a place or more.' }),
      column(h, { title: 'Fell', level: inner, rows: moves.down, kind: 'down', none: 'None fell by a place or more.' })
    )
  );
}

export function movesBlock(h, fmt, data, { level = 'h2' } = {}) {
  const rows = data?.targets;
  if (!Array.isArray(rows) || !rows.length) return null;
  const since = sinceText(data.likeForLike?.prevRange, (r) => fmt.range(r));
  return movesPanel(h, biggestMoves(rows), { since, level });
}
