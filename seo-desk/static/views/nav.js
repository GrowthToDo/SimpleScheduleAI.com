// The sidebar: the five questions, a divider, then Settings. Each question is one link to its first
// page, with its own count; the pages under a question open as tabs (views/questions.js). Each page
// has a plain label, the search word it replaces (`also`), and one plain sentence saying what it is.
//
//   NAV                      the sidebar's links in order: the five questions, then Settings
//   NAV_ENTRIES              every page entry, flat, Settings last
//   entryFor(route)          one page entry, the question pages and Settings included, or undefined
//   countText(value)         the number as shown; null (source never pulled) is a dash
//   countTone(entry, value)  'warn', 'danger' or '' (a tint only when the count is above zero)
//   countTitle(entry, value) the hover text for a count
//   ASK_ENTRY                the Ask page (the fifth question has no tabs, so it is not in NAV_ENTRIES)
//   askBlock(h, onAsk)       the Ask link and the compact ask field
//   buildNav(h, counts, {onAsk})  the <nav> contents (browser only)
//
// The pure parts are tested in tests/shell.test.mjs.

import { QUESTIONS, QUESTION_ENTRIES } from './questions.js';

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

// What each count needs before it can be counted, for the hover text of a dash.
const NEEDS = {
  keywordMap: 'Search Console',
  cannibalization: 'Search Console',
  runnerUp: 'Search Console',
  secondaryKeywords: 'Search Console',
  contentGaps: 'Search Console',
  decay: 'Search Console',
  internalLinks: 'the repo files',
  auditToFix: 'a technical audit',
  opportunities: 'any search source',
  worries: 'any search source',
  newsroom: 'the news feed source',
};

export const DASH = '-';

const isNum = (v) => v !== null && v !== undefined && Number.isFinite(Number(v));

export function countText(value) {
  return isNum(value) ? Number(value).toLocaleString('en-US') : DASH;
}

export function countTone(entry, value) {
  if (!entry?.tone || !isNum(value) || Number(value) <= 0) return '';
  return entry.tone;
}

// The tick the Technical audit entry shows when nothing critical or high is open.
export const TICK = '\u2713';

export function countTitle(entry, value, counts = null) {
  if (!entry?.count) return '';
  if (entry.count === 'auditScore') {
    return isNum(value) ? `Audit score: ${value} out of 100` : 'No technical audit has run yet.';
  }
  if (entry.count === 'auditToFix') {
    if (!isNum(value)) return 'No technical audit has run yet.';
    const doubt = auditDoubt(counts);
    if (doubt && Number(value) === 0) return `Nothing critical or high was found, but ${doubt}`;
    const open = isNum(counts?.auditOpen) ? Number(counts.auditOpen) : null;
    const rest = open === null ? 0 : open - Number(value);
    const lower =
      rest > 0 ? ` ${countText(rest)} lower priority ${rest === 1 ? 'issue is' : 'issues are'} on the page.` : '';
    return Number(value) > 0
      ? `${countText(value)} critical or high ${Number(value) === 1 ? 'issue' : 'issues'} to fix.${lower}`
      : `Nothing critical or high to fix.${lower}`;
  }
  if (!isNum(value)) return `Not counted yet: ${NEEDS[entry.count] ?? 'its source'} has not been pulled on this Mac.`;
  const [one, many] = entry.unit ?? ['item', 'items'];
  return `${countText(value)} ${Number(value) === 1 ? one : many}`;
}

// Why the latest audit cannot vouch for "nothing to fix": it stopped early, or it is old. Null when
// it can. Reads auditStoppedEarly and auditOld from /api/nav when the reply carries them.
export function auditDoubt(counts) {
  if (counts?.auditStoppedEarly === true) return 'the last audit stopped early, so some pages were not read.';
  if (counts?.auditOld === true) return 'the last audit is more than two weeks old. Run it again.';
  return null;
}

// What a count slot shows, from the whole counts object of GET /api/nav:
//   counts not loaded yet (null)       nothing at all
//   the key is not in the reply        a dash, "Not available yet."
//   the value is null (never pulled)   a dash, which source has not been pulled
//   a number                           the number, and what it counts
// `label` is the same sentence for screen readers (the visible number is hidden from them).
export const NOT_AVAILABLE = 'Not available yet.';

export function countView(entry, counts) {
  const none = { text: '', title: '', tone: '', label: '' };
  if (!entry?.count || !counts) return none;
  if (!Object.hasOwn(counts, entry.count)) return { text: DASH, title: NOT_AVAILABLE, tone: '', label: NOT_AVAILABLE };
  const value = counts[entry.count];
  const title = countTitle(entry, value, counts);
  // The audit shows "2 to fix", or a tick when nothing critical or high is open and the audit is
  // recent and whole; otherwise a dash, with the reason in the title.
  const text =
    entry.count === 'auditToFix' && isNum(value)
      ? Number(value) > 0
        ? `${countText(value)} to fix`
        : auditDoubt(counts)
          ? DASH
          : TICK
      : countText(value);
  return { text, title, tone: countTone(entry, value), label: title };
}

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
      { class: 'nav-link', href: `#/${route}`, dataset: { route: key }, title: e.explain },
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

// The count beside a link (also on the question tab strip): the visible number (hidden from screen
// readers) and the same fact in words, visually hidden, so it is part of the link's name.
export function countSlot(h, entry, counts) {
  const v = countView(entry, counts);
  return h(
    'span',
    { class: 'nav-count-slot', dataset: { count: entry.count, for: entry.key ?? entry.route } },
    h('span', { class: badgeClass(v), 'aria-hidden': 'true', title: v.title || null, hidden: !v.text }, v.text),
    h('span', { class: 'sr-only' }, v.label ? `, ${v.label}` : '')
  );
}

const badgeClass = (v) => `nav-count${v.tone ? ` is-${v.tone}` : ''}`;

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
  }
}
