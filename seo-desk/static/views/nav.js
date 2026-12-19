// The sidebar: the five questions, a divider, then Settings. Each question is one link to its first
// page, with its own count; the pages under a question open as tabs (views/questions.js). Each page
// has a plain label, the search word it replaces (`also`), and one plain sentence saying what it is.
//
//   NAV                      the sidebar's links in order: the five questions, then Settings
//   NAV_ENTRIES              every page entry, flat, Settings last
//   entryFor(route)          one page entry, the question pages and Settings included, or undefined
//   countText, countTone, countTitle, countView, linkTitle, countSlot ...  the count helpers, which
//                            live in views/counts.js and are re-exported here
//   ASK_ENTRY                the Ask page (the fifth question has no tabs, so it is not in NAV_ENTRIES)
//   NAV_ICONS                a small line icon for each entry (do, site, improve, changes, ask, settings)
//   askBlock(h, onAsk)       the Ask link and the compact ask field
//   buildNav(h, counts, {onAsk})  the <nav> contents (browser only)
//
// The pure parts are tested in tests/shell.test.mjs.

import { QUESTIONS, QUESTION_ENTRIES, SETTINGS_ENTRY } from './questions.js';
import { countSlot, countView, linkTitle, badgeClass } from './counts.js';

// The count helpers live in views/counts.js (a leaf module, so questions.js can use them without a
// cycle); they are re-exported here for the pages and tests that import them from nav.js.
export {
  countText,
  countTone,
  countTitle,
  auditDoubt,
  countView,
  linkTitle,
  countSlot,
  NOT_AVAILABLE,
  DASH,
  TICK,
} from './counts.js';

// A question's link goes to its first tab's first page; the Ask page is its own address.
const firstRoute = (q) => q.tabs[0]?.items[0]?.route ?? q.key;

export const NAV = [...QUESTIONS, SETTINGS_ENTRY];

export const NAV_ENTRIES = [...QUESTION_ENTRIES, SETTINGS_ENTRY];

// The Ask page is the fifth question; it has no tab pages, so its entry stands alone for titles. Its
// words are the question's own, so they cannot drift from the sidebar.
const ASK_QUESTION = QUESTIONS.find((q) => q.key === 'ask');
export const ASK_ENTRY = { route: ASK_QUESTION.key, label: ASK_QUESTION.label, explain: ASK_QUESTION.explain };

// A page title (and a count's wording) comes from here: every tab page keeps its own label and sentence.
export const entryFor = (route) =>
  NAV_ENTRIES.find((e) => e.route === route) ?? (route === ASK_ENTRY.route ? ASK_ENTRY : undefined);

// A small grey line icon beside each entry: hand-written, 16 by 16, drawn in the text colour
// (`currentColor`), nothing downloaded. They carry no meaning of their own (the words beside them do),
// so they are hidden from screen readers.
const icon = (shapes) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" ' +
  'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ' +
  `aria-hidden="true" focusable="false">${shapes}</svg>`;

export const NAV_ICONS = {
  // a calendar: what to do this week
  do: icon('<rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 7h12M5.5 1.5v3M10.5 1.5v3"/>'),
  // a small rising line chart: how the site is doing
  site: icon('<path d="M2 2v12h12"/><path d="M5 10.5l3-3 2 2 3.5-4.5"/>'),
  // an arrow pointing up: what could be better
  improve: icon('<path d="M8 13.5V3M3.5 7.5L8 3l4.5 4.5"/>'),
  // a check in a circle: did the change work
  changes: icon('<circle cx="8" cy="8" r="6"/><path d="M5.5 8.2l1.8 1.8 3.2-3.6"/>'),
  // a speech bubble: ask a question
  ask: icon('<path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z"/>'),
  // two sliders: settings
  settings: icon(
    '<path d="M2 4.5h12M2 11.5h12"/><circle cx="5.5" cy="4.5" r="1.6"/><circle cx="10.5" cy="11.5" r="1.6"/>'
  ),
};

// ------------------------------------------------------------------ the DOM part

// The icon span: the SVG is parsed from the string above (never from data), so it is a real SVG
// element. Under node there is no DOMParser; the span still carries the icon's key.
function iconEl(h, key) {
  const span = h('span', { class: 'nav-icon', 'aria-hidden': 'true', dataset: { icon: key } });
  if (typeof DOMParser !== 'undefined' && NAV_ICONS[key]) {
    const svg = new DOMParser().parseFromString(NAV_ICONS[key], 'image/svg+xml').documentElement;
    span.append(document.importNode(svg, true));
  }
  return span;
}

// The compact ask field under the Ask link. `onAsk(question)` is called with the trimmed question
// when the field is sent (the shell opens #/ask with it).
export function askBlock(h, onAsk = () => {}) {
  const field = h('input', {
    class: 'input side-ask-input',
    type: 'text',
    id: 'side-ask',
    placeholder: 'Ask a question',
    maxlength: 500,
    autocomplete: 'off',
    'aria-label': 'Ask about your search data',
  });
  return h(
    'form',
    {
      class: 'side-ask',
      role: 'search',
      'aria-label': 'Ask a question',
      onsubmit: (e) => {
        e.preventDefault();
        const q = field.value.trim();
        if (!q) return field.focus();
        field.value = '';
        onAsk(q);
      },
    },
    field,
    h('button', { type: 'submit', class: 'btn btn-small side-ask-go' }, 'Ask')
  );
}

// Builds the <nav> contents: a link per question (with its count), the ask field under the last,
// a divider, then Settings. `h` is the shell's element helper, passed in so this module needs no DOM
// under node.
export function buildNav(h, counts = null, { onAsk } = {}) {
  const link = (e, route, key) =>
    h(
      'a',
      {
        class: 'nav-link',
        href: `#/${route}`,
        dataset: { route: key, explain: e.explain },
        title: e.count ? linkTitle(e, counts) : e.explain,
      },
      iconEl(h, key),
      h('span', { class: 'nav-text' }, e.label),
      e.count ? countSlot(h, e, counts) : null
    );
  return [
    h(
      'div',
      { class: 'nav-group' },
      h(
        'ul',
        { class: 'nav-list', 'aria-label': 'Questions' },
        QUESTIONS.map((q) => h('li', {}, link(q, firstRoute(q), q.key), q.key === 'ask' ? askBlock(h, onAsk) : null))
      )
    ),
    h('hr', { class: 'nav-divider' }),
    h(
      'div',
      { class: 'nav-group' },
      h('ul', { class: 'nav-list' }, h('li', {}, link(SETTINGS_ENTRY, SETTINGS_ENTRY.route, SETTINGS_ENTRY.route)))
    ),
  ];
}

// Updates the counts in a nav already on the page, without rebuilding the links.
export function updateCounts(navEl, counts) {
  for (const slot of navEl.querySelectorAll('.nav-count-slot')) {
    // A slot belongs to one question link or one tab page (data-for); the count key alone is not
    // enough, because a question and its first tab can share one (Improve and All ideas, ranked).
    const entry =
      [...QUESTIONS, ...NAV_ENTRIES].find((e) => (e.key ?? e.route) === slot.dataset.for && e.count) ??
      [...QUESTIONS, ...NAV_ENTRIES].find((e) => e.count === slot.dataset.count);
    const v = countView(entry, counts);
    const [badge, words] = slot.children;
    badge.textContent = v.text;
    badge.hidden = !v.text;
    badge.className = badgeClass(v);
    if (v.title) badge.title = v.title;
    else badge.removeAttribute('title');
    words.textContent = v.label ? `, ${v.label}` : '';
    // The link that holds the slot carries the reason when no number shows.
    const link = slot.closest('a');
    if (link && entry) link.title = linkTitle({ ...entry, explain: link.dataset.explain ?? entry.explain }, counts);
  }
}
