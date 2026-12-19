// The tabs of the question "How is the site doing?": one tab per measuring area. Each tab groups
// pages that already exist; the routes and view modules do not change. views/questions.js uses
// DATA_TABS as that question's tabs and draws the strip (questionStrip).
//
//   DATA_TABS              the tabs, in order, each with its items: {route, label, explain, help, count?, tone?, unit?}
//   DATA_ENTRIES           every item, flat
//
// Every item also carries `help`, the sentence that opens its page (helpLine in questions.js). The
// tab of a route is found with tabFor in questions.js.
//
// The pure parts are tested in tests/shell.test.mjs.

export const DATA_TABS = [
  {
    tab: 'search',
    label: 'Search',
    items: [
      {
        route: 'performance',
        label: 'Performance',
        explain: 'Clicks, impressions and click rate from Google.',
        help: 'Use this page to see how many people Google sent to the site, and whether that is up or down. Press a date button above the numbers to look at a different stretch.',
      },
      {
        route: 'queries',
        label: 'Queries',
        explain: 'Every search Google showed the site for.',
        help: 'Use this page to see every search Google showed the site for. Type in the search box to find one, or press a column heading to sort.',
      },
      {
        route: 'pages',
        label: 'Pages',
        explain: 'Every page on the site and how search treats it.',
        help: 'Use this page to see every live page and how Google treats it. Click a page to see every search it shows for.',
      },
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
        help: 'Use this page to see the searches you want to win and the page meant to win each. Press Import a CSV to add more, or Download CSV to take them out.',
      },
    ],
  },
  {
    tab: 'competitors',
    label: 'Competitors',
    items: [
      {
        route: 'competitors',
        label: 'Competitors',
        explain: 'What competing sites changed.',
        help: 'Use this page to see what competing sites changed. Press Check competitors now to look again, then press Seen on each change once you have read it.',
      },
    ],
  },
  {
    tab: 'health',
    label: 'Site health',
    items: [
      {
        route: 'audit',
        label: 'Technical audit',
        explain: 'Problems on the pages themselves that can keep them out of search.',
        help: 'Use this page to find problems on your pages that can keep them out of Google. Press Run site check to look again, then read What to fix.',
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
    items: [
      {
        route: 'ai',
        label: 'AI visibility',
        explain: 'Whether AI assistants name the site when asked.',
        help: 'Use this page to see whether AI assistants name the site when asked. Press Run citation check to look again; it asks you first and says what it costs.',
      },
    ],
  },
  {
    tab: 'visitors',
    label: 'Visitors',
    items: [
      {
        route: 'visitors',
        label: 'Visitors',
        explain: 'Who came to the site and what they did.',
        help: 'Use this page to see who came to the site and what they did. There is nothing to press here; start with where the visits came from.',
      },
    ],
  },
  {
    tab: 'spend',
    label: 'Spend',
    items: [
      {
        route: 'spend',
        label: 'Spend',
        explain: 'What the paid checks cost this month, against your limit.',
        help: 'Use this page to see what the paid checks cost this month. Change the limit here if you need more room.',
      },
    ],
  },
];

export const DATA_ENTRIES = DATA_TABS.flatMap((t) => t.items);
