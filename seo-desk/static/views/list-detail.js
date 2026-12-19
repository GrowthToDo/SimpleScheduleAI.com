// A list on the left, the item you picked open on the right, as on OpenSEO's Site Audit screen. The
// Improve pages use it, so an item is read in full without pressing Details on every row.
//
//   listDetail(h, { groups, rowOf, detailOf, keyOf, selected, label, memoryKey, first, step, noun, onShow })
//       -> div.list-detail
//
//   groups     [{ title, items }]: the list's groups, each with its title and a count. A group with no title
//              draws no header; a group with no items is not drawn.
//   rowOf(item)     the one line of a row (see rowLine below). A row carries no buttons: they are in the detail.
//   detailOf(item)  the detail: today's full card, drawn when the item is picked, never before.
//   keyOf(item)     the item's key (its id).
//   selected        the key to start on. Unset, the page's remembered pick, else the first item.
//   label           the listbox's name for screen readers.
//   memoryKey       the page (its route). The pick is remembered per page, so a redraw after a button keeps it;
//                   when the item is gone (it was marked Done) the item that slid into its place is picked.
//   first, step     how many rows each group starts with, and how many Show more adds (10 and 10).
//   noun            [one, many] for "Show all 25 ideas".
//   onShow(items)   called with every item on view, at the start and after each Show more.
//
// The list is a listbox: each row is an option with aria-selected and a roving tabindex, and the listbox
// carries aria-activedescendant. Up and Down move the pick, Home and End go to the first and last row on
// view, Enter or Space on a row moves focus into the detail. The detail box is a live region.
//
// Under 900 pixels (the same width as the CSS) the detail is drawn directly under the picked row and the
// right column is not drawn at all.
//
// Pure under node: `h` is passed in and the browser is only touched through `matchMedia`, when it exists.

import { showFirst } from './show-more.js';

const NARROW = '(max-width: 899px)';

// The pick of each page, kept for the length of the session: { key, index } where index is where the item
// sat in the flat list, so that an item that left the list is replaced by the one that took its place.
const memory = new Map();
export function forgetSelection(memoryKey) {
  if (memoryKey === undefined) memory.clear();
  else memory.delete(memoryKey);
}

// Which row to start on, as an index into `keys`: the key asked for, else the remembered one, else the
// item now at the remembered place (the next one after a Done), else the first. -1 for an empty list.
export function pickSelection(keys, { wanted = null, remembered = null } = {}) {
  if (!keys.length) return -1;
  if (wanted !== null && wanted !== undefined) {
    const at = keys.indexOf(String(wanted));
    if (at >= 0) return at;
  }
  if (remembered) {
    const at = keys.indexOf(String(remembered.key));
    if (at >= 0) return at;
    if (Number.isFinite(remembered.index)) return Math.min(Math.max(0, remembered.index), keys.length - 1);
  }
  return 0;
}

// One line of a row: an optional checkbox, the title, and a small muted piece (a score or a count).
//   check { checked, key, label, onToggle(bool) }   the bulk select box (All ideas)
export function rowLine(h, { title, titleHint = null, note = null, noteTitle = null, check = null } = {}) {
  return h(
    'div',
    { class: 'ld-line' },
    check
      ? h('input', {
          type: 'checkbox',
          class: 'ld-check',
          checked: check.checked,
          'aria-label': check.label ?? `Select ${title}`,
          'data-key': check.key,
          onchange: (e) => check.onToggle(e.target.checked),
        })
      : null,
    h('span', { class: 'ld-title', title: titleHint ?? title }, title),
    note !== null && note !== undefined && note !== '' && note !== false
      ? h('span', { class: 'ld-note', title: noteTitle }, note)
      : null
  );
}

// The score of an idea as the muted piece of a row: the number, with "Score" for screen readers.
export function scoreNote(h, fmt, score) {
  return Number.isFinite(score?.total) ? [h('span', { class: 'sr-only' }, 'Score '), fmt.num(score.total)] : null;
}

let boxes = 0;

export function listDetail(
  h,
  {
    groups = [],
    rowOf,
    detailOf,
    keyOf,
    selected = null,
    label = 'Items',
    memoryKey = null,
    first = 10,
    step = 10,
    noun = ['item', 'items'],
    onShow = null,
  } = {}
) {
  const uid = `ld${++boxes}`;
  const live = groups.filter((g) => g.items?.length);
  const entries = [];
  live.forEach((g, gi) =>
    g.items.forEach((item, i) =>
      entries.push({
        item,
        key: String(keyOf(item)),
        group: gi,
        index: i,
        id: `${uid}-${entries.length}`,
        option: null,
        wrap: null,
      })
    )
  );
  if (!entries.length) return h('div', { class: 'list-detail' });

  let current =
    entries[
      pickSelection(
        entries.map((e) => e.key),
        { wanted: selected, remembered: memoryKey ? memory.get(memoryKey) : null }
      )
    ];
  const remember = () => {
    if (memoryKey) memory.set(memoryKey, { key: current.key, index: entries.indexOf(current) });
  };
  remember();

  const media = globalThis.matchMedia ? globalThis.matchMedia(NARROW) : null;
  const narrow = () => Boolean(media?.matches);

  const list = h('div', {
    class: 'ld-list',
    role: 'listbox',
    'aria-label': label,
    'aria-activedescendant': current.id,
  });
  const detail = h('div', {
    class: 'ld-detail',
    role: 'region',
    'aria-live': 'polite',
    'aria-label': 'The item you picked',
    tabindex: '-1',
  });
  const side = h('div', { class: 'ld-side' });
  const root = h('div', { class: 'list-detail' });

  // Where the detail sits: in the right column, or under the picked row when the window is narrow.
  const place = () => {
    const small = narrow();
    detail.setAttribute('class', `ld-detail${small ? ' is-inline' : ''}`);
    if (small) {
      root.replaceChildren(list);
      current.wrap.append(detail);
    } else {
      side.replaceChildren(detail);
      root.replaceChildren(list, side);
    }
  };

  const drawDetail = () => {
    const at = entries.indexOf(current) + 1;
    detail.replaceChildren(h('p', { class: 'ld-detail-count' }, `${at} of ${entries.length}`), detailOf(current.item));
  };

  const paint = (e) => {
    if (!e.option) return;
    e.option.setAttribute('aria-selected', String(e === current));
    e.option.setAttribute('tabindex', e === current ? '0' : '-1');
  };

  const select = (entry, { focus = false } = {}) => {
    if (entry === current) {
      if (focus) entry.option?.focus();
      return;
    }
    const was = current;
    current = entry;
    paint(was);
    paint(entry);
    list.setAttribute('aria-activedescendant', entry.id);
    remember();
    drawDetail();
    if (narrow()) entry.wrap.append(detail);
    if (focus) entry.option.focus();
  };

  const onView = () => entries.filter((e) => e.option);
  const move = (entry, to) => {
    const rows = onView();
    const at = rows.indexOf(entry);
    const next = to === 'first' ? rows[0] : to === 'last' ? rows.at(-1) : rows[at + to];
    if (next) select(next, { focus: true });
  };

  const intoDetail = () => {
    const target = detail.querySelector?.('button, a[href], input, select, summary');
    (target ?? detail).focus();
  };

  const onKey = (entry) => (e) => {
    const own = !e.target || e.target === entry.option;
    const moves = { ArrowDown: 1, ArrowUp: -1, Home: 'first', End: 'last' };
    if (e.key in moves && !e.altKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      move(entry, moves[e.key]);
    } else if (own && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      select(entry);
      intoDetail();
    }
  };

  const onClick = (entry) => (e) => {
    // A checkbox, a button or a link inside the row does its own job and leaves the pick alone.
    if (e.target?.closest?.('input, button, a, select, label')) return;
    select(entry);
  };

  // A group starts with `first` rows, or more when the remembered pick sits further down, so the
  // selected row is never hidden behind Show more.
  const startFor = (gi) => {
    const need = current.group === gi ? current.index + 1 : 0;
    return need > first ? first + Math.ceil((need - first) / step) * step : first;
  };

  const drawRow = (entry) => {
    const option = h(
      'div',
      {
        class: 'ld-row',
        role: 'option',
        id: entry.id,
        'aria-selected': String(entry === current),
        tabindex: entry === current ? '0' : '-1',
      },
      rowOf(entry.item)
    );
    option.addEventListener('click', onClick(entry));
    option.addEventListener('keydown', onKey(entry));
    entry.option = option;
    entry.wrap = h('div', { class: 'ld-item' }, option);
    return entry.wrap;
  };

  let offset = 0;
  list.append(
    ...live.map((g, gi) => {
      const start = offset;
      offset += g.items.length;
      const head = g.title
        ? h(
            'div',
            { class: 'ld-group-head', id: `${uid}-g${gi}` },
            h('span', { class: 'ld-group-title' }, g.title),
            h('span', { class: 'ld-group-count' }, String(g.items.length))
          )
        : null;
      return h(
        'div',
        { class: 'ld-group', role: g.title ? 'group' : null, 'aria-labelledby': g.title ? `${uid}-g${gi}` : null },
        head,
        showFirst(h, g.items, {
          first: startFor(gi),
          step,
          noun,
          listClass: 'ld-rows',
          render: (item, i) => drawRow(entries[start + i]),
          onShow: () => onShow?.(onView().map((e) => e.item)),
        })
      );
    })
  );

  drawDetail();
  place();

  // The window can cross 900 pixels while the page is open (a rotated tablet, a resized window).
  if (media?.addEventListener) {
    let seen = false;
    const follow = () => {
      if (root.isConnected) seen = true;
      else if (seen) {
        media.removeEventListener?.('change', follow);
        return;
      }
      place();
    };
    media.addEventListener('change', follow);
  }
  return root;
}
