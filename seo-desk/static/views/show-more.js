// One way for every long list to start short: the first few items, then "Show 10 more" and
// "Show all 25 items". Pressing either draws more in place, without a reload, and keeps what is
// already drawn (an open row stays open).
//
//   showFirst(h, items, { first = 10, step = 10, render, noun = ['item', 'items'], tag, listClass, onShow })
//
//   render(item, index)  draws one item
//   noun                 [one, many]: "Show all 25 stories"
//   tag, listClass       the element that holds the items (a ul, a stack) and its class
//   onShow(count)        called with how many items are on view, at the start and after each press
//
// `foldCount(first, total)` is the pure part: how many show now and how many are left.

export function foldCount(first, total) {
  const all = Math.max(0, Number(total) || 0);
  const shown = Math.min(Math.max(0, Number(first) || 0), all);
  return { shown, left: all - shown };
}

export function showFirst(
  h,
  items,
  { first = 10, step = 10, render, noun = ['item', 'items'], tag = 'div', listClass, onShow } = {}
) {
  const total = items.length;
  const list = h(tag, listClass ? { class: listClass } : {});
  const slot = h('div', {});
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
      slot.replaceChildren(
        h(
          'div',
          { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' } },
          h(
            'button',
            { type: 'button', class: 'btn btn-small', onclick: () => press(drawn + more) },
            `Show ${more} more`
          ),
          h(
            'button',
            { type: 'button', class: 'btn btn-small btn-quiet', onclick: () => press(total) },
            `Show all ${total} ${total === 1 ? noun[0] : noun[1]}`
          )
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
  return h('div', {}, list, slot);
}
