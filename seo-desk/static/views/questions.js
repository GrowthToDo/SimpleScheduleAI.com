// The five questions the sidebar is made of, and the tabs under each. Every page of the desk sits
// under exactly one question (Settings and the print view aside); the routes and view modules did
// not change, only where they are reached and what they are called.
//
//   QUESTIONS          the five questions in order: {key, label, explain, help?, count?, noTick?, tone?, unit?, tabs}
//                      each tab is {tab, label, items}; each item is
//                      {route, label, explain, help, also?, count?, tone?, unit?}
//                      (`also` is the search word the plain name replaces; `help` is the sentence
//                      that opens the page: "Use this page to ...", then what to press first)
//   QUESTION_ENTRIES   every item of every question, flat
//   SETTINGS_ENTRY     Settings, which sits under no question, with its own help
//   questionFor(route) the question a route belongs to, or undefined (Settings, the print view)
//   tabFor(route)      the tab a route belongs to, or undefined
//   helpFor(route)     the help sentence of a page, or undefined (the print view has none)
//   helpLine(h, route) the line drawn under a page's heading: the help, then "Also called <also>."
//   placeHelp(box, line) puts it after the first h1 (before the element marked data-help-before)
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

// Settings sits under no question (the sidebar lists it below the five), so it is an entry of its own.
export const SETTINGS_ENTRY = {
  route: 'settings',
  label: 'Settings',
  explain: 'Data sources, schedules and the desk itself.',
  help: 'Use this page to choose what the desk puts first, and to see where its data comes from. Press one of the ranking settings to change the order of the ideas.',
};

const WEEK = {
  route: 'week',
  label: 'This week',
  explain: 'The few things worth doing this week, and what may be going wrong.',
  help: 'Use this page to see the few things worth doing this week, most important first. Press the first button on the top one, usually Copy brief for Claude, and paste it into Claude Code.',
  count: 'worries',
  tone: 'danger',
  unit: ['worry', 'worries'],
};

const NEWSROOM = {
  route: 'newsroom',
  label: 'Newsroom',
  explain: 'Up to five news stories suggested for this week, checked against what you have written.',
  help: 'Use this page to pick a news story to write about this week. Press Copy brief for Claude on a suggested story and paste it into Claude Code.',
  count: 'newsroom',
  unit: ['suggested story', 'suggested stories'],
};

const MONTH = {
  route: 'month',
  label: 'Monthly report',
  explain: 'One calendar month on one page, against the month before, to save as a PDF.',
  help: 'Use this page to read one calendar month on one page, against the month before. Press Save as PDF to keep a copy once the month has numbers.',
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
    // The question is about the whole site, so a tick here would say more than the audit knows.
    noTick: true,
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
        help: 'Use this page to see every idea for making a page do better, best first. Start with the top one: press its first button, usually Copy brief for Claude, and paste the brief into Claude Code.',
        count: 'opportunities',
        unit: ['open opportunity', 'open opportunities'],
      }),
      single({
        route: 'decay',
        label: 'Pages losing views',
        also: 'Decay',
        explain: 'Pages that are being shown less than before.',
        help: 'Use this page to find pages that are being shown less than before. Start with the top one: press Copy brief for Claude, paste the brief into Claude Code, and press Done only once the change is live.',
        count: 'decay',
        tone: 'warn',
        unit: ['page', 'pages'],
      }),
      single({
        route: 'runner-up',
        label: 'Almost on page one',
        also: 'Runner-up keywords',
        explain: 'Searches where you sit just off page one.',
        help: 'Use this page to find searches where the site sits just off page one of Google. Press Details on the top one to see what to change.',
        count: 'runnerUp',
        unit: ['search', 'searches'],
      }),
      single({
        route: 'cannibalization',
        label: 'Two pages, one search',
        also: 'Cannibalization',
        explain: 'Two of your pages are competing for the same search.',
        help: 'Use this page to find searches where two of your pages compete with each other. Start with the top one: press Copy brief for Claude, paste the brief into Claude Code, and press Done only once the change is live.',
        count: 'cannibalization',
        tone: 'warn',
        unit: ['search', 'searches'],
      }),
      single({
        route: 'content-gaps',
        label: 'Searches with no page',
        also: 'Content gaps',
        explain: 'Searches you already appear for that no page is written for.',
        help: 'Use this page to find searches you already appear for that no page is written for. Start with the top one: press Copy brief for Claude, paste the brief into Claude Code, and press Done only once the change is live.',
        count: 'contentGaps',
        unit: ['gap', 'gaps'],
      }),
      single({
        route: 'secondary-keywords',
        label: 'Extra searches a page could win',
        also: 'Secondary keywords',
        explain: 'Searches a page already appears for but does not target.',
        help: 'Use this page to find searches a page already shows up for but does not aim at. Press Adopt as secondary to note one against its page.',
        count: 'secondaryKeywords',
        unit: ['search', 'searches'],
      }),
      single({
        route: 'links',
        label: 'Pages that need links',
        also: 'Internal links',
        explain: 'Pages that would gain from more links, with how many pages link to each now.',
        help: 'Use this page to find pages that would gain from more links. Press Copy brief for Claude on a suggestion and paste it into Claude Code, then press Done once the link is live.',
        count: 'internalLinks',
        unit: ['link to add', 'links to add'],
      }),
      single({
        route: 'keyword-map',
        label: 'Every search and its page',
        also: 'Keyword map',
        explain: 'Every keyword you target or already show for, and the page it maps to.',
        help: 'Use this page to see every search you target or already show for, and the page each belongs to. Press a filter button, such as Unmapped, to see only some of them.',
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
      single({
        route: 'results',
        label: 'Verdicts',
        explain: 'The verdict on each page change, 28 days on.',
        help: 'Use this page to see whether each page change helped, judged 28 days after you made it. Press Judge now to check the changes that are due.',
      }),
      single({
        route: 'closed',
        label: 'Done and put away',
        explain: 'Everything marked Done, Ignored or put away, so nothing is done twice.',
        help: 'Use this page to look up everything you have finished or put away, so nothing is done twice. Press Reopen on an item you want back.',
      }),
    ],
  },
  {
    key: 'ask',
    label: 'Ask a question',
    explain: "Ask a question about your search data. Claude is given the desk's numbers and changes nothing.",
    help: "Use this page to ask a question about your search data. Type it in the box and press Ask; Claude reads the desk's numbers and changes nothing.",
    // The Ask page has no tabs; the sidebar keeps the ask field under its link.
    tabs: [],
  },
];

export const QUESTION_ENTRIES = QUESTIONS.flatMap((q) => q.tabs.flatMap((t) => t.items));

export const questionFor = (route) =>
  QUESTIONS.find((q) => q.tabs.some((t) => t.items.some((i) => i.route === route))) ??
  QUESTIONS.find((q) => q.key === 'ask' && q.key === route);

export const tabFor = (route) => QUESTIONS.flatMap((q) => q.tabs).find((t) => t.items.some((i) => i.route === route));

// The entry that holds a page's help: a tab page, Settings, or the Ask question (which has no tab pages).
const helpEntry = (route) =>
  QUESTION_ENTRIES.find((e) => e.route === route) ??
  (route === SETTINGS_ENTRY.route ? SETTINGS_ENTRY : undefined) ??
  (route === 'ask' ? QUESTIONS.find((q) => q.key === 'ask') : undefined);

export const helpFor = (route) => helpEntry(route)?.help;

// The line under a page's heading: what the page is for and what to press first, then, when the
// page has a plainer name for a search word, "Also called <word>." A page with no help (the print
// view) gets nothing.
export function helpLine(h, route) {
  const entry = helpEntry(route);
  if (!entry?.help) return null;
  return h(
    'p',
    { class: 'help-line' },
    entry.help,
    entry.also ? h('span', { class: 'help-also' }, `Also called ${entry.also}.`) : null
  );
}

// Puts a help line under a drawn page's first heading. A heading inside an element marked
// `data-help-before` (the monthly report's printed sheet) puts the line above that element instead.
// No heading or no line: nothing happens. `box` is the detached box the view drew into.
export function placeHelp(box, line) {
  const h1 = box.querySelector('h1');
  if (!h1 || !line) return;
  const marked = h1.closest('[data-help-before]');
  if (marked) marked.before(line);
  else h1.after(line);
}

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
