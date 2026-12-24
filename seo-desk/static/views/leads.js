// Visitors, the leads panel: how many website leads came from each source and how far they got, as the
// lead tracker on this computer counts them. Counts only: the people stay in the tracker.

import { fold } from './show-more.js';

const COLUMNS = [
  ['leads', 'Leads'],
  ['qualified', 'Qualified'],
  ['callHeld', 'Call held'],
  ['pilot', 'Pilot'],
  ['customer', 'Customer'],
];

export function leadsBody(data, { h, fmt }) {
  if (data.state !== 'ok')
    return h(
      'p',
      { class: 'empty' },
      'The lead tracker is not open on this computer, so these counts are not known. Open it, then load this page again.'
    );
  if (!data.channels.length) return h('p', { class: 'empty' }, 'No website lead has been recorded yet.');
  return h(
    'div',
    {},
    h(
      'p',
      { class: 'section-note', style: { marginBottom: '10px' } },
      'Website leads since the first one, from the lead tracker. "Not known" is a lead with no source: it came in before the forms kept one, or the browser hid it.'
    ),
    h(
      'div',
      { class: 'table-wrap table-flush' },
      h(
        'table',
        { class: 'table table-compact', 'aria-label': 'Website leads by source' },
        h(
          'thead',
          {},
          h(
            'tr',
            {},
            h('th', { scope: 'col' }, 'Where they came from'),
            COLUMNS.map(([, label]) => h('th', { scope: 'col', class: 'num' }, label))
          )
        ),
        h(
          'tbody',
          {},
          data.channels.map((c) =>
            h(
              'tr',
              {},
              h('td', {}, c.name),
              COLUMNS.map(([key]) => h('td', { class: 'num' }, fmt.num(c[key])))
            )
          )
        )
      )
    )
  );
}

// Folded at first; the tracker is asked only when the panel is opened.
export function leadsSection(ctx) {
  const { h, api } = ctx;
  return fold(h, {
    title: 'Website leads by source',
    id: 'website-leads',
    body: () => {
      const box = h('div', { 'aria-live': 'polite' }, h('p', { class: 'muted' }, 'Asking the lead tracker.'));
      api
        .get('/api/leads')
        .catch(() => ({ state: 'off' }))
        .then((data) => box.replaceChildren(leadsBody(data, ctx)));
      return box;
    },
  });
}
