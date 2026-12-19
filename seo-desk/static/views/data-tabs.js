// The Data tabs: one sidebar entry (Data) and a strip of tabs across the top of every measuring
// page. Each tab groups pages that already exist; the routes and view modules do not change.
//
//   DATA_TABS              the tabs, in order, each with its items: {route, label, explain, count?, tone?, unit?}
//   DATA_ENTRIES           every item, flat
//   dataTabFor(route)      the tab a route belongs to, or undefined (the route is not a Data page)
//   dataStrip(h, route, counts)  the tab row, and a row of sub-tabs when the tab has several pages
//
// `counts` is the reply of GET /api/nav, or null before it arrives (the strip then shows no number).
// The pure parts are tested in tests/shell.test.mjs.

import { countSlot } from './nav.js';

export const DATA_TABS = [
  {
    tab: 'search',
    label: 'Search',
    items: [
      { route: 'performance', label: 'Performance', explain: 'Clicks, impressions and click rate from Google.' },
      { route: 'queries', label: 'Queries', explain: 'Every search Google showed the site for.' },
      { route: 'pages', label: 'Pages', explain: 'Every page on the site and how search treats it.' },
    ],
  },
  {
    tab: 'keywords',
    label: 'Keywords',
    items: [
      {
        route: 'keywords',
        label: 'Keywords',
        explain: 'The keywords you target and the page meant to win each.',
      },
    ],
  },
  {
    tab: 'competitors',
    label: 'Competitors',
    items: [{ route: 'competitors', label: 'Competitors', explain: 'What competing sites changed.' }],
  },
  {
    tab: 'health',
    label: 'Site health',
    items: [
      {
        route: 'audit',
        label: 'Technical audit',
        explain: 'Problems on the pages themselves that can keep them out of search.',
        // The open critical and high issues ("2 to fix"), or a tick when there are none. The score
        // stays on the page: it is not a to-do count.
        count: 'auditToFix',
        tone: 'danger',
        unit: ['issue to fix', 'issues to fix'],
      },
    ],
  },
  {
    tab: 'ai',
    label: 'AI visibility',
    items: [{ route: 'ai', label: 'AI visibility', explain: 'Whether AI assistants name the site when asked.' }],
  },
  {
    tab: 'visitors',
    label: 'Visitors',
    items: [{ route: 'visitors', label: 'Visitors', explain: 'Who came to the site and what they did.' }],
  },
  {
    tab: 'spend',
    label: 'Spend',
    items: [{ route: 'spend', label: 'Spend', explain: 'What the paid checks cost this month, against your limit.' }],
  },
];

export const DATA_ENTRIES = DATA_TABS.flatMap((t) => t.items);

export const dataTabFor = (route) => DATA_TABS.find((t) => t.items.some((i) => i.route === route));

// The strip above a Data page: one link per tab (each opens the tab's first page), the current tab
// marked; under it, when the tab holds several pages, one link per page with the current one marked.
export function dataStrip(h, route, counts = null) {
  const current = dataTabFor(route);
  const tabs = h(
    'nav',
    { class: 'tabs data-tabs', 'aria-label': 'Data' },
    DATA_TABS.map((t) => {
      const counted = t.items.find((i) => i.count);
      return h(
        'a',
        {
          class: 'tab',
          href: `#/${t.items[0].route}`,
          'aria-current': t === current ? 'page' : null,
          title: t.items[0].explain,
        },
        t.label,
        counted ? countSlot(h, counted, counts) : null
      );
    })
  );
  const subs =
    current && current.items.length > 1
      ? h(
          'nav',
          { class: 'insight-links data-subtabs', 'aria-label': `${current.label} pages` },
          current.items.map((i) =>
            h(
              'a',
              {
                class: 'insight-link',
                href: `#/${i.route}`,
                'aria-current': i.route === route ? 'page' : null,
                title: i.explain,
              },
              i.label
            )
          )
        )
      : null;
  return h('div', { class: 'data-strip' }, tabs, subs);
}
