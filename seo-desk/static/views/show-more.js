// One way for every long list to start short: the first few items, then "Show 10 more" and
// "Show all 25 items". Pressing either draws more in place, without a reload, and keeps what is
// already drawn (an open row stays open). When what is left fits in one step, only "Show all" is drawn.
//
//   showFirst(h, items, { first = 10, step = 10, render, noun = ['item', 'items'], tag, listClass, slotClass, onShow })
//
//   render(item, index)  draws one item
//   noun                 [one, many]: "Show all 25 stories"
//   tag, listClass       the element that holds the items (a ul, a stack) and its class
//   slotClass            a class for the box under the items that holds Show more (none by default)
//   The returned box carries `.list`, the element that holds the items.
//   onShow(count)        called with how many items are on view, at the start and after each press
//
// `foldCount(first, total)` is the pure part: how many show now and how many are left.
//
// `fold(h, { title, count, open, body })` (below) folds a whole section behind its title.

export function foldCount(first, total) {
  const all = Math.max(0, Number(total) || 0);
  const shown = Math.min(Math.max(0, Number(first) || 0), all);
  return { shown, left: all - shown };
}

export function showFirst(
  h,
  items,
  { first = 10, step = 10, render, noun = ['item', 'items'], tag = 'div', listClass, slotClass, onShow } = {}
) {
  const total = items.length;
  const list = h(tag, listClass ? { class: listClass } : {});
  const slot = h('div', slotClass ? { class: slotClass } : {});
  let drawn = 0;

  const draw = (upTo) => {
    const next = foldCount(upTo, total).shown;
    const fresh = items.slice(drawn, next).map((item, i) => render(item, drawn + i));
    list.append(...fresh);
    drawn = next;
    const left = total - drawn;
    if (!left) {
      slot.replaceChildren();
    } else {
      const more = Math.min(step, left);
      const showAll = h(
        'button',
        {
          type: 'button',
          class: 'btn btn-small btn-quiet',
          onclick: () => press(total),
        },
        `Show all ${total} ${total === 1 ? noun[0] : noun[1]}`
      );
      // When what is left fits in one step, "Show 5 more" and "Show all" would do the same thing: one button.
      slot.replaceChildren(
        h(
          'div',
          { class: 'show-more-row' },
          left > step
            ? h(
                'button',
                { type: 'button', class: 'btn btn-small', onclick: () => press(drawn + more) },
                `Show ${more} more`
              )
            : null,
          showAll
        )
      );
    }
    if (onShow) onShow(drawn);
    return fresh;
  };

  // A button that was pressed is gone after the draw: keep keyboard focus on the next one, or on the
  // first new item when nothing is left to press.
  const press = (upTo) => {
    const fresh = draw(upTo);
    const target = slot.querySelector ? slot.querySelector('button') : slot.children?.[0]?.children?.[0];
    const into = fresh[0]?.querySelector?.('button, a, input, summary') ?? fresh[0];
    (target ?? into)?.focus?.();
  };

  draw(first);
  const box = h('div', {}, list, slot);
  box.list = list;
  return box;
}

// A section folded behind its title: the title and a count, "Verdicts (39)", with the body drawn only
// the first time it opens, so a closed fold costs nothing. The h2 stays inside the summary, so
// headings and screen reader navigation still find every section.
//
//   fold(h, { title, count, open = false, body, id, remember })
//
//   count      a number: 0 shows "(0)". Left out (or null), no count is shown.
//   body()     draws the inside (an element, a list of them, or null); called once
//   id         the id of the details element, for a link that scrolls to it
//   remember   a Map from title to {open, count}. The page keeps one, so a fold the founder opened
//              (or closed) is drawn the same way after the page redraws. It beats `open`. A fold the
//              founder closed opens again by itself when its count rises above the count it had when
//              it was closed (something new arrived).
//
// The element carries `openFold()`: it opens the fold and draws the body at once, for a link that
// scrolls to something inside a closed fold.
export function fold(h, { title, count, open = false, body, id, remember } = {}) {
  const hasCount = count !== null && count !== undefined && count !== '' && Number.isFinite(Number(count));
  const kept = remember?.get(title);
  const startOpen = kept
    ? Boolean(kept.open) || (hasCount && Number.isFinite(kept.count) && Number(count) > kept.count)
    : Boolean(open);
  const inside = h('div', { class: 'fold-body' });
  let built = false;
  const build = () => {
    if (built) return;
    built = true;
    const drawn = [body ? body() : null].flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
    inside.append(...drawn);
  };
  const el = h(
    'details',
    { class: 'fold fold-section', id, open: startOpen },
    h(
      'summary',
      {},
      // The count sits in muted type after the title; the heading still reads "Verdicts (39)".
      h('h2', { class: 'section-title' }, title, hasCount ? h('span', { class: 'fold-count' }, ` (${count})`) : null)
    ),
    inside
  );
  // Only a change the founder makes is remembered: the toggle event a browser fires for a fold that was
  // drawn open says nothing new, and must not pin a default (Worries open) after the data changes.
  let known = startOpen;
  el.addEventListener('toggle', () => {
    if (Boolean(el.open) !== known) {
      known = Boolean(el.open);
      remember?.set(title, { open: known, count: hasCount ? Number(count) : null });
    }
    if (el.open) build();
  });
  el.openFold = () => {
    el.open = true;
    known = true;
    remember?.set(title, { open: true, count: hasCount ? Number(count) : null });
    build();
  };
  if (startOpen) build();
  return el;
}
