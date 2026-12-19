// The habits that keep the desk's screens calm, as three small helpers. A list sits in a panel whose
// first line says what it is, how many there are, and where its own buttons are; filters are one
// row of chips with counts; two views of the same data switch with a small segmented control.
//
//   panelHead(h, { title, count, actions = [], updated, level = 'h2' }) -> div.panel-head
//       the title (a heading, `section-title`; none when there is no title), `span.panel-count` with the count (only when it is a
//       number), `span.panel-updated` with "Updated 16 Dec, 2:29 pm" (only when `updated` is a Date or
//       an ISO string), and `div.panel-actions` with the list's own buttons on the right.
//   filterChips(h, { label, options: [{ key, label, count }], current, onPick }) -> div.chips
//       buttons `chip chip-btn`, "Label count", the current one `aria-pressed="true"`. A count that is
//       not given draws no count.
//   segmented(h, { label, options: [{ key, label, count }], current, onPick }) -> div.segmented
//       the same buttons, as one joined control, for a panel that switches between two or three views.
//   updatedText(value) -> 'Updated 16 Dec, 2:29 pm' | 'Updated 16 Dec' | null
//
// Pure under node: `h` is passed in, so the tests draw these with a stand-in.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const isCount = (n) => typeof n === 'number' && Number.isFinite(n);
const countText = (n) => (isCount(n) ? n.toLocaleString('en-US') : String(n));

// A Date or an ISO string as "Updated 16 Dec, 2:29 pm" (the time of day on this computer's clock).
// A bare date ("2026-12-16") has no time of day, so it shows only the day. The year shows when it is
// not this year. Anything else is no date at all.
export function updatedText(value) {
  let day = null;
  let time = null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    day = value;
    time = value;
  } else if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const [y, m, d] = value.trim().split('-').map(Number);
    day = new Date(y, m - 1, d);
    if (day.getMonth() !== m - 1) return null;
  } else if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(value.trim())) {
    day = new Date(value.trim());
    if (Number.isNaN(day.getTime())) return null;
    time = day;
  } else {
    return null;
  }
  const year = day.getFullYear() === new Date().getFullYear() ? '' : ` ${day.getFullYear()}`;
  let text = `Updated ${day.getDate()} ${MONTHS[day.getMonth()]}${year}`;
  if (time) {
    const hours = time.getHours();
    const minutes = String(time.getMinutes()).padStart(2, '0');
    text += `, ${hours % 12 || 12}:${minutes} ${hours < 12 ? 'am' : 'pm'}`;
  }
  return text;
}

export function panelHead(h, { title, count, actions = [], updated, level = 'h2' } = {}) {
  const when = updatedText(updated);
  const buttons = [actions].flat(Infinity).filter((a) => a !== null && a !== undefined && a !== false);
  return h(
    'div',
    { class: 'panel-head' },
    title ? h(level, { class: 'section-title' }, title) : null,
    isCount(count) ? h('span', { class: 'panel-count' }, countText(count)) : null,
    when ? h('span', { class: 'panel-updated' }, when) : null,
    buttons.length ? h('div', { class: 'panel-actions' }, buttons) : null
  );
}

// One button per option, one pressed at a time. Pressing moves the pressed state by itself, so a page
// that does not redraw still shows which is current, then tells the page which key was picked.
function buttonGroup(h, { className, buttonClass, label, options, current, onPick }) {
  const buttons = [];
  const press = (key) => {
    options.forEach((o, i) => buttons[i].setAttribute?.('aria-pressed', String(o.key === key)));
    if (onPick) onPick(key);
  };
  options.forEach((o) => {
    buttons.push(
      h(
        'button',
        {
          type: 'button',
          class: buttonClass,
          'aria-pressed': String(o.key === current),
          onclick: () => press(o.key),
        },
        o.count === undefined || o.count === null || o.count === ''
          ? o.label
          : [`${o.label} `, h('span', { class: 'count' }, countText(o.count))]
      )
    );
  });
  return h('div', { class: className, role: 'group', 'aria-label': label }, buttons);
}

export function filterChips(h, { label, options = [], current, onPick } = {}) {
  return buttonGroup(h, { className: 'chips', buttonClass: 'chip chip-btn', label, options, current, onPick });
}

export function segmented(h, { label, options = [], current, onPick } = {}) {
  return buttonGroup(h, { className: 'segmented', buttonClass: 'segmented-btn', label, options, current, onPick });
}
