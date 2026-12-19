// Spend: what the desk's paid DataForSEO checks have cost this month against the limit the founder
// set, the box to change the limit, and the log of every paid check (newest first).
// Data: GET /api/spend; the limit is saved with POST /api/spend/limit (lib/api/ext/spend.mjs).

import { tile } from './jobs.js';
import { dataTable } from './table.js';

// $0.002 below one cent, else two decimals: $0.62, $10.00 (the same as the server's dollars()).
export function dollarsText(n) {
  const v = Number(n) || 0;
  return `$${v > 0 && v < 0.01 ? v.toFixed(3) : v.toFixed(2)}`;
}

// What a check really cost: the charged figure, or "not reported" when DataForSEO gave none.
export function chargedText(actual) {
  return typeof actual === 'number' ? dollarsText(actual) : 'not reported';
}

// A paid button's confirm text plus this month's line from GET /api/spend, after a blank line. With no
// spend reply (the fetch failed) or no line in it, the text is unchanged, so the dialog still opens.
export function withSpendLine(body, spend) {
  return spend?.line ? `${body}\n\n${spend.line}` : body;
}

// The calendar date of a stored UTC time in this browser's own zone, like the server's localDay(): the
// desk runs on the same Mac, so both give the same day. '' when it is not a time.
export function localDayText(iso) {
  if (typeof iso !== 'string' || iso === '') return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// '2026-12-19' gives '19 December' (no year, like the line under the tiles).
export function sinceText(iso) {
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(String(iso ?? ''));
  return m ? `${Number(m[2])} ${MONTHS[Number(m[1]) - 1]}` : '';
}

// The note under the account tile.
export function accountNote(data) {
  if (typeof data.account !== 'number') return 'DataForSEO could not be read just now';
  const from = data.since ? sinceText(data.since) : '';
  return `Spent on the account in ${data.monthName}${from ? `, counted from ${from}` : ''}`;
}

export async function render(el, ctx) {
  const { h, fmt, api } = ctx;
  const data = await api.get('/api/spend');
  ctx.envelope(data);

  const accountKnown = typeof data.account === 'number';
  const tiles = h(
    'div',
    { class: 'tiles', role: 'group', 'aria-label': `Spend in ${data.monthName}` },
    tile(h, 'DataForSEO account', accountKnown ? dollarsText(data.account) : 'not available', accountNote(data), {
      warn: !accountKnown,
    }),
    tile(h, 'Checks run from the desk', dollarsText(data.desk), `Logged below for ${data.monthName}`),
    tile(h, 'Monthly limit', dollarsText(data.limit), 'A paid button stops when it would pass this')
  );

  const field = h('input', {
    class: 'input input-small',
    id: 'spend-limit',
    type: 'text',
    inputmode: 'decimal',
    value: String(data.limit),
    autocomplete: 'off',
    onkeydown: (e) => e.key === 'Enter' && save(),
  });
  const button = h('button', { type: 'button', class: 'btn btn-primary', onclick: () => save() }, 'Save');
  async function save() {
    button.disabled = true;
    try {
      const reply = await api.post('/api/spend/limit', { limit: field.value });
      ctx.toast(reply.message, 'success');
      ctx.reload();
    } catch (err) {
      ctx.toast(err.message, 'error');
    } finally {
      button.disabled = false;
    }
  }

  const box = h('div', {});
  dataTable(box, {
    columns: [
      { key: 'at', label: 'When', format: (v) => fmt.date(localDayText(v)) },
      { key: 'what', label: 'What', wrap: true },
      { key: 'page', label: 'Page', wrap: true, format: (v) => v || h('span', { class: 'muted' }, 'none') },
      { key: 'quoted', label: 'Price quoted', align: 'right', format: (v) => dollarsText(v) },
      {
        key: 'actual',
        label: 'Charged',
        align: 'right',
        format: (v) => (typeof v === 'number' ? dollarsText(v) : h('span', { class: 'muted' }, chargedText(v))),
      },
    ],
    rows: data.log,
    label: 'Paid checks, newest first',
    emptyText: 'No paid check has been run from the desk yet.',
  });

  ctx.mount(
    el,
    h(
      'div',
      { class: 'page-head' },
      h(
        'div',
        {},
        h('h1', { class: 'page-title' }, 'Spend'),
        h(
          'p',
          { class: 'page-sub' },
          "What the desk's paid checks have cost this month, against the limit you set. Every paid button asks you first."
        )
      )
    ),
    h(
      'section',
      { class: 'section' },
      h('div', { class: 'section-head' }, h('h2', { class: 'section-title' }, `This month, ${data.monthName}`)),
      tiles,
      h('p', { class: 'tiles-note' }, data.line)
    ),
    h(
      'section',
      { class: 'section' },
      h('div', { class: 'section-head' }, h('h2', { class: 'section-title' }, 'Limit')),
      h(
        'p',
        { class: 'muted small' },
        'The most the desk lets paid checks cost in one month, in dollars, from 1 to 1000. A check that would pass it does not run.'
      ),
      h(
        'div',
        { class: 'row' },
        h('label', { class: 'sr-only', for: 'spend-limit' }, 'Monthly limit in dollars'),
        h('span', {}, '$'),
        field,
        button
      )
    ),
    h(
      'section',
      { class: 'section' },
      h(
        'div',
        { class: 'section-head' },
        h('h2', { class: 'section-title' }, 'Log'),
        h('span', { class: 'section-note' }, 'The newest 200 paid checks.')
      ),
      box
    )
  );
}
