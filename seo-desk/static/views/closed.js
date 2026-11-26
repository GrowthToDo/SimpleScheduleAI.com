// Closed: everything marked Done, Ignored or put away for now (Snoozed), newest first, so nothing is
// done twice (founder 2026-11-26). Data: GET /api/closed (lib/api/ext/closed.mjs). Reopen sends the
// item back to the lists through POST /api/item/<id>.

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'done', label: 'Done' },
  { key: 'ignored', label: 'Ignored' },
  { key: 'snoozed', label: 'Put away for now' },
];

// The status words of one row.
export function statusText(row, fmt) {
  if (row.status === 'done') return `Done on ${fmt.date(row.date)}`;
  if (row.status === 'ignored') return `Ignored on ${fmt.date(row.date)}`;
  return row.until ? `Put away until ${fmt.date(row.until)}` : 'Put away for now';
}

// The result line of a Done page change, or null.
export function resultText(result, fmt) {
  if (!result) return null;
  if (result.state === 'judged') return `${result.verdict} (judged on ${fmt.date(result.judgedOn)}).`;
  if (result.state === 'unreadable')
    return `Cannot be read: other edits landed in the same weeks (judged on ${fmt.date(result.judgedOn)}).`;
  if (result.state === 'wait') return `Can be judged from ${fmt.date(result.from)}.`;
  return 'Ready to judge on Did it work.';
}

export async function render(el, ctx) {
  const { h, fmt, api, params } = ctx;
  const data = await api.get('/api/closed');
  ctx.envelope(data);
  const pick = FILTERS.some((f) => f.key === params.get('status')) ? params.get('status') : 'all';
  const total = data.rows.length;
  const countOf = (key) => (key === 'all' ? total : (data.counts[key] ?? 0));
  const rows = pick === 'all' ? data.rows : data.rows.filter((r) => r.status === pick);

  async function reopen(row) {
    const ok = await ctx.confirmBox({
      title: 'Reopen this item?',
      body: `"${row.title}" goes back to the lists as new. A page change already made stays recorded in git.`,
      confirmLabel: 'Reopen',
    });
    if (!ok) return;
    await api.post(`/api/item/${encodeURIComponent(row.id)}`, { action: 'reopen' });
    ctx.toast('Reopened.', 'success');
    ctx.reload();
  }

  const chips = h(
    'div',
    { class: 'chips', role: 'group', 'aria-label': 'Status' },
    FILTERS.filter((f) => f.key === pick || countOf(f.key) > 0).map((f) =>
      h(
        'button',
        {
          type: 'button',
          class: 'chip chip-btn',
          'aria-pressed': String(f.key === pick),
          onclick: () => ctx.navigate(f.key === 'all' ? '#/closed' : `#/closed?status=${f.key}`),
        },
        `${f.label} `,
        h('span', { class: 'count' }, fmt.num(countOf(f.key)))
      )
    )
  );

  const line = (label, text) => (text ? h('p', { class: 'item-row-line' }, h('strong', {}, `${label}: `), text) : null);

  const list = rows.length
    ? h(
        'ul',
        { class: 'side-list' },
        rows.map((r) =>
          h(
            'li',
            {},
            h(
              'div',
              { class: 'row' },
              h('span', { class: r.status === 'done' ? 'chip chip-accent' : 'chip' }, statusText(r, fmt)),
              h('span', { class: 'chip' }, r.kind),
              r.size ? h('span', { class: 'chip' }, `${r.size === 'big' ? 'Big' : 'Small'} page change`) : null
            ),
            h('div', { style: { fontWeight: 600, overflowWrap: 'anywhere', marginTop: '6px' } }, r.title),
            r.page && r.title !== r.page ? line('Page', r.page) : null,
            line('Reason', r.reason),
            line('Note', r.note),
            line('Result', resultText(r.result, fmt)),
            h(
              'div',
              { class: 'row', style: { marginTop: '8px' } },
              r.page
                ? h(
                    'a',
                    {
                      class: 'btn btn-quiet btn-small',
                      href: `https://simplescheduleai.com${r.page}`,
                      target: '_blank',
                      rel: 'noopener',
                    },
                    'Open the page'
                  )
                : null,
              h('button', { type: 'button', class: 'btn btn-quiet btn-small', onclick: () => reopen(r) }, 'Reopen')
            )
          )
        )
      )
    : h(
        'p',
        { class: 'empty' },
        total
          ? 'Nothing here with this status.'
          : 'Nothing closed yet. Items you mark Done, Ignore or Snooze on any page show up here.'
      );

  ctx.mount(
    el,
    h(
      'div',
      { class: 'page-head' },
      h(
        'div',
        {},
        h('h1', { class: 'page-title' }, 'Closed'),
        h(
          'p',
          { class: 'page-sub' },
          'Everything you marked Done, Ignored or put away for now, newest first. Look here before starting something, so nothing is done twice. A page change shows its result once it can be judged.'
        )
      )
    ),
    h('div', { class: 'section' }, chips, h('div', { style: { marginTop: '12px' } }, list))
  );
}
