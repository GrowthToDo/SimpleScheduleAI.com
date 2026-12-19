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
//   askBlock(h, onAsk)       the Ask link and the compact ask field
//   buildNav(h, counts, {onAsk})  the <nav> contents (browser only)
//
// The pure parts are tested in tests/shell.test.mjs.

import { QUESTIONS, QUESTION_ENTRIES } from './questions.js';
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

const SETTINGS_ENTRY = {
  route: 'settings',
  label: 'Settings',
  explain: 'Data sources, schedules and the desk itself.',
};

// A question's link goes to its first tab's first page; the Ask page is its own address.
const firstRoute = (q) => q.tabs[0]?.items[0]?.route ?? q.key;

export const NAV = [...QUESTIONS, SETTINGS_ENTRY];

export const NAV_ENTRIES = [...QUESTION_ENTRIES, SETTINGS_ENTRY];

// The Ask page is the fifth question; it has no tab pages, so its entry stands alone for titles.
export const ASK_ENTRY = {
  route: 'ask',
  label: 'Ask a question',
  explain: "Ask a question about your search data. Claude is given the desk's numbers and changes nothing.",
};

// A page title (and a count's wording) comes from here: every tab page keeps its own label and sentence.
export const entryFor = (route) =>
  NAV_ENTRIES.find((e) => e.route === route) ?? (route === ASK_ENTRY.route ? ASK_ENTRY : undefined);

// ------------------------------------------------------------------ the DOM part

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
