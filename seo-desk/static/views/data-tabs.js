// The tabs of the question "How is the site doing?": one tab per measuring area. Each tab groups
// pages that already exist; the routes and view modules do not change. views/questions.js uses
// DATA_TABS as that question's tabs and draws the strip (questionStrip).
//
//   DATA_TABS              the tabs, in order, each with its items: {route, label, explain, count?, tone?, unit?}
//   DATA_ENTRIES           every item, flat
//   dataTabFor(route)      the tab a route belongs to, or undefined (the route is not a measuring page)
//
// The pure parts are tested in tests/shell.test.mjs.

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
