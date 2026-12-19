// A list on the left, the item you picked open on the right, as on OpenSEO's Site Audit screen. The
// Improve pages use it, so an item is read in full without pressing Details on every row.
//
//   listDetail(h, { groups, rowOf, detailOf, keyOf, selected, label, memoryKey, keepPlace, first, step, noun, onShow })
//       -> div.list-detail
//
//   groups     [{ title, items }]: the list's groups, each with its title and a count. A group with no title
//              draws no header; a group with no items is not drawn.
//   rowOf(item)     the one line of a row (see rowLine below). A row carries no buttons: they are in the detail.
//   detailOf(item)  the detail: today's full card, drawn when the item is picked, never before.
//   keyOf(item)     the item's key (its id).
//   selected        the key to start on. Unset, the page's remembered pick, else the first item.
//   label           the listbox's name for screen readers.
//   memoryKey       the page and the filter it is showing (for example `opportunities:slipping:open:true`). The
//                   pick is remembered per page and filter, so another filter never inherits it, and a redraw after
//                   a button keeps it; when the item is gone (it was marked Done) the item that slid into its
//                   place is picked.
//   keepPlace       false while a search narrows the list: an item that is gone is then replaced by the first
//                   item, not by whatever now sits at its old place (default true).
//   first, step     how many rows each group starts with, and how many Show more adds (10 and 10).
//   noun            [one, many] for "Show all 25 ideas".
//   onShow(items)   called with every item on view, at the start and after each Show more.
//
// Each group's rows are a listbox (named by the group title, or the page `label`): each row is an option
// with aria-selected, an id and a roving tabindex, so the picked row is the one in the tab order. Under 900
// pixels the roles go and the picked row says aria-current. Up and Down move the pick, Home and End go to
// the first and last row on view, Enter or Space on a row moves focus into the detail. The detail box is a
// live region.
//
// Under 900 pixels (the same width as the CSS, and as the sidebar panel in app.js) the detail is drawn directly under the picked row and the
// right column is not drawn at all.
//
// Pure under node: `h` is passed in and the browser is only touched through `matchMedia`, when it exists.

import { showFirst } from './show-more.js';

// Under 900 is narrow: the same query as app.js and the CSS use for the sidebar panel and this list.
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
export function pickSelection(keys, { wanted = null, remembered = null, byPlace = true } = {}) {
  if (!keys.length) return -1;
  if (wanted !== null && wanted !== undefined) {
    const at = keys.indexOf(String(wanted));
    if (at >= 0) return at;
  }
  if (remembered) {
    const at = keys.indexOf(String(remembered.key));
    if (at >= 0) return at;
    // A list a search has narrowed is a different list: the place the old pick held means nothing in it.
    if (byPlace && Number.isFinite(remembered.index)) return Math.min(Math.max(0, remembered.index), keys.length - 1);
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

// Brings a row into view inside the list's own scroll box by moving its scrollTop. The window is never
// scrolled: the page has just been put back where it was.
export function scrollToRow(box, row) {
  if (!box?.getBoundingClientRect || !row?.getBoundingClientRect) return;
  const b = box.getBoundingClientRect();
  const r = row.getBoundingClientRect();
  if (r.top < b.top) box.scrollTop += r.top - b.top;
  else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom;
}

// One change listener on the 900 pixel query serves every list on the page; a list leaves it when its page
// has been drawn again. (A new query object is made only if `matchMedia` itself is a different function.)
const followers = new Set();
let watched = { fn: null, query: null };
function narrowQuery() {
  const fn = globalThis.matchMedia;
  if (!fn) return null;
  if (watched.fn !== fn) {
    watched = { fn, query: fn(NARROW) };
    followers.clear();
    watched.query.addEventListener?.('change', () => {
      for (const f of [...followers]) f();
    });
  }
  return watched.query;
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
    keepPlace = true,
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
        { wanted: selected, remembered: memoryKey ? memory.get(memoryKey) : null, byPlace: keepPlace }
      )
    ];
  // Only a pick the person made is remembered: a list drawn again by a search that hides the pick must not
  // overwrite it.
  const remember = () => {
    if (memoryKey) memory.set(memoryKey, { key: current.key, index: entries.indexOf(current) });
  };

  const media = narrowQuery();
  const narrow = () => Boolean(media?.matches);
  const rowLists = []; // each group's element of rows, with the label it has as a listbox

  const list = h('div', { class: 'ld-list' });
  const detail = h('div', {
    class: 'ld-detail',
    role: 'region',
    'aria-live': 'polite',
    'aria-label': 'The item you picked',
    tabindex: '-1',
  });
  const side = h('div', { class: 'ld-side' });
  const root = h('div', { class: 'list-detail' });

  // Where the detail sits: in the right column, or under the picked row when the window is narrow. Wide, each
  // group's rows are a listbox of options. Narrow, they are a plain list (the picked row says aria-current):
  // the detail sits among them, and a listbox may hold only options.
  const place = () => {
    const small = narrow();
    detail.setAttribute('class', `ld-detail${small ? ' is-inline' : ''}`);
    for (const { el, name } of rowLists) {
      if (small) {
        el.removeAttribute('role');
        el.removeAttribute('aria-label');
      } else {
        el.setAttribute('role', 'listbox');
        el.setAttribute('aria-label', name);
      }
    }
    for (const e of onView()) paint(e);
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
    const picked = e === current;
    if (narrow()) {
      e.option.removeAttribute('role');
      e.option.removeAttribute('aria-selected');
      if (picked) e.option.setAttribute('aria-current', 'true');
      else e.option.removeAttribute('aria-current');
    } else {
      e.option.setAttribute('role', 'option');
      e.option.setAttribute('aria-selected', String(picked));
      e.option.removeAttribute('aria-current');
    }
    e.option.setAttribute('tabindex', picked ? '0' : '-1');
    // A box inside a row is reached from the picked row only; arrows are the way between rows.
    const box = e.option.querySelector?.('input');
    if (box) {
      if (picked) box.removeAttribute('tabindex');
      else box.setAttribute('tabindex', '-1');
    }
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
    const option = h('div', { class: 'ld-row', id: entry.id }, rowOf(entry.item));
    option.addEventListener('click', onClick(entry));
    option.addEventListener('keydown', onKey(entry));
    entry.option = option;
    entry.wrap = h('div', { class: 'ld-item' }, option);
    paint(entry);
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
      const rows = showFirst(h, g.items, {
        first: startFor(gi),
        step,
        noun,
        listClass: 'ld-rows',
        slotClass: 'ld-more',
        render: (item, i) => drawRow(entries[start + i]),
        onShow: () => onShow?.(onView().map((e) => e.item)),
      });
      rowLists.push({ el: rows.list, name: g.title || label });
      return h('div', { class: 'ld-group' }, head, rows);
    })
  );

  drawDetail();
  place();

  // The window can cross 900 pixels while the page is open (a rotated tablet, a resized window).
  if (media) {
    const follow = () => {
      if (settled && !root.isConnected) followers.delete(follow);
      else place();
    };
    let settled = false;
    followers.add(follow);
    // Once the page is on screen: a list that never got there (drawn and thrown away) stops following, and
    // the picked row is brought into the list's own scroll box. Only the box moves, never the window.
    globalThis.requestAnimationFrame?.(() => {
      settled = true;
      if (!root.isConnected) followers.delete(follow);
      else if (!narrow()) scrollToRow(list, current.option);
    });
  } else {
    globalThis.requestAnimationFrame?.(() => {
      if (root.isConnected !== false) scrollToRow(list, current.option);
    });
  }
  return root;
}
