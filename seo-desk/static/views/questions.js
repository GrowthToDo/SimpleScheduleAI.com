// The five questions the sidebar is made of, and the tabs under each. Every page of the desk sits
// under exactly one question (Settings and the print view aside); the routes and view modules did
// not change, only where they are reached and what they are called.
//
//   QUESTIONS          the five questions in order: {key, label, explain, count?, tone?, unit?, tabs}
//                      each tab is {tab, label, items}; each item is
//                      {route, label, explain, also?, count?, tone?, unit?}
//                      (`also` is the search word the plain name replaces)
//   QUESTION_ENTRIES   every item of every question, flat
//   questionFor(route) the question a route belongs to, or undefined (Settings, the print view)
//   tabFor(route)      the tab a route belongs to, or undefined
//   questionStrip(h, route, counts)  the tab row above a page, and a row of sub-tabs when the current
//                      tab holds several pages
//
// `counts` is the reply of GET /api/nav, or null before it arrives (the strip then shows no number).
// The pure parts are tested in tests/shell.test.mjs.
//
// The strip draws its counts with counts.js, a leaf module, so this module imports nothing from
// nav.js (nav.js builds the sidebar from QUESTIONS) and can be loaded on its own.

import { DATA_TABS } from './data-tabs.js';
import { countSlot, linkTitle } from './counts.js';

// A tab holding one page, named after it (the Improve and Did my changes tabs).
const single = (item, tab = item.route) => ({ tab, label: item.label, items: [item] });

const WEEK = {
  route: 'week',
  label: 'This week',
  explain: 'The few things worth doing this week, and what may be going wrong.',
  count: 'worries',
  tone: 'danger',
  unit: ['worry', 'worries'],
};

const NEWSROOM = {
  route: 'newsroom',
  label: 'Newsroom',
  explain: 'Up to five news stories suggested for this week, checked against what you have written.',
  count: 'newsroom',
  unit: ['suggested story', 'suggested stories'],
};

const MONTH = {
  route: 'month',
  label: 'Monthly report',
  explain: 'One calendar month on one page, against the month before, to save as a PDF.',
};

export const QUESTIONS = [
  {
    key: 'do',
    label: 'What should I do this week?',
    explain: 'The few things worth doing this week, the news worth writing about, and the monthly report.',
    count: 'worries',
    tone: 'danger',
    unit: ['worry', 'worries'],
    tabs: [single(WEEK), single(NEWSROOM), single(MONTH)],
  },
  {
    key: 'site',
    label: 'How is the site doing?',
    explain: 'Every number the desk measures: search, keywords, competitors, site health, AI, visitors and spend.',
    count: 'auditToFix',
    tone: 'danger',
    unit: ['issue to fix', 'issues to fix'],
    tabs: DATA_TABS,
  },
  {
    key: 'improve',
    label: 'What could I improve?',
    explain: 'Every idea the desk found for making a page do better, ranked.',
    count: 'opportunities',
    unit: ['idea', 'ideas'],
    tabs: [
      single({
        route: 'opportunities',
        label: 'All ideas, ranked',
        explain: 'Every open opportunity of every kind, in one list.',
        count: 'opportunities',
        unit: ['open opportunity', 'open opportunities'],
      }),
      single({
        route: 'decay',
        label: 'Pages losing views',
        also: 'Decay',
        explain: 'Pages that are being shown less than before.',
        count: 'decay',
        tone: 'warn',
        unit: ['page', 'pages'],
      }),
      single({
        route: 'runner-up',
        label: 'Almost on page one',
        also: 'Runner-up keywords',
        explain: 'Searches where you sit just off page one.',
        count: 'runnerUp',
        unit: ['search', 'searches'],
      }),
      single({
        route: 'cannibalization',
        label: 'Two pages, one search',
        also: 'Cannibalization',
        explain: 'Two of your pages are competing for the same search.',
        count: 'cannibalization',
        tone: 'warn',
        unit: ['search', 'searches'],
      }),
      single({
        route: 'content-gaps',
        label: 'Searches with no page',
        also: 'Content gaps',
        explain: 'Searches you already appear for that no page is written for.',
        count: 'contentGaps',
        unit: ['gap', 'gaps'],
      }),
      single({
        route: 'secondary-keywords',
        label: 'Extra searches a page could win',
        also: 'Secondary keywords',
        explain: 'Searches a page already appears for but does not target.',
        count: 'secondaryKeywords',
        unit: ['search', 'searches'],
      }),
      single({
        route: 'links',
        label: 'Pages that need links',
        also: 'Internal links',
        explain: 'Pages that would gain from more links, with how many pages link to each now.',
        count: 'internalLinks',
        unit: ['link to add', 'links to add'],
      }),
      single({
        route: 'keyword-map',
        label: 'Every search and its page',
        also: 'Keyword map',
        explain: 'Every keyword you target or already show for, and the page it maps to.',
        count: 'keywordMap',
        unit: ['keyword', 'keywords'],
      }),
    ],
  },
  {
    key: 'changes',
    label: 'Did my changes work?',
    explain: 'Whether each page change helped, judged 28 days on, and everything you have finished.',
    tabs: [
      single({ route: 'results', label: 'Verdicts', explain: 'The verdict on each page change, 28 days on.' }),
      single({
        route: 'closed',
        label: 'Done and put away',
        explain: 'Everything marked Done, Ignored or put away, so nothing is done twice.',
      }),
    ],
  },
  {
    key: 'ask',
    label: 'Ask a question',
    explain: "Ask a question about your search data. Claude is given the desk's numbers and changes nothing.",
    // The Ask page has no tabs; the sidebar keeps the ask field under its link.
    tabs: [],
  },
];

export const QUESTION_ENTRIES = QUESTIONS.flatMap((q) => q.tabs.flatMap((t) => t.items));

export const questionFor = (route) =>
  QUESTIONS.find((q) => q.tabs.some((t) => t.items.some((i) => i.route === route))) ??
  QUESTIONS.find((q) => q.key === 'ask' && q.key === route);

export const tabFor = (route) => QUESTIONS.flatMap((q) => q.tabs).find((t) => t.items.some((i) => i.route === route));

// The strip above a page: one link per tab of its question (each opens the tab's first page), the
// current tab marked; under it, when the tab holds several pages, one link per page with the
// current one marked. A route with no tabs (Ask, Settings, print) gets an empty strip.
export function questionStrip(h, route, counts = null) {
  const question = questionFor(route);
  const current = tabFor(route);
  const tabs = h(
    'nav',
    { class: 'tabs q-tabs', 'aria-label': question?.label ?? '' },
    (question?.tabs ?? []).map((t) => {
      const counted = t.items.find((i) => i.count);
      return h(
        'a',
        {
          class: 'tab',
          href: `#/${t.items[0].route}`,
          'aria-current': t === current ? 'page' : null,
          dataset: { explain: t.items[0].explain },
          title: linkTitle({ ...counted, explain: t.items[0].explain }, counts),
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
          { class: 'insight-links q-subtabs', 'aria-label': `${current.label} pages` },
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
  return h('div', { class: 'q-strip' }, tabs, subs);
}
