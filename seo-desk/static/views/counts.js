// The count shown beside a sidebar link or a question tab: what it says, its tint, its hover text,
// and the slot that holds it. This module is a leaf (it imports nothing from the desk), so both
// views/nav.js and views/questions.js can use it without importing each other.
//
//   countText(value)         the number as shown; null (source never pulled) is a dash
//   countTone(entry, value)  'warn', 'danger' or '' (a tint only when the count is above zero)
//   countTitle(entry, value) the hover text for a count
//   auditDoubt(counts)       why the audit cannot vouch for "nothing to fix", or null
//   countView(entry, counts) what a slot shows: {text, title, tone, label} (`entry.noTick`: no tick at zero)
//   linkTitle(entry, counts) a link's hover text: its sentence, then the reason when no number shows
//   countSlot(h, entry, counts)  the slot element (browser only)
//
// The pure parts are tested in tests/shell.test.mjs.

// What each count needs before it can be counted, for the hover text of a missing count.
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
export const TICK = '✓';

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
//   the key is not in the reply        no badge; the reason is in the title, "Not available yet."
//   the value is null (never pulled)   no badge; the reason is which source has not been pulled
//   a number                           the number, and what it counts
// A slot never shows a bare dash. `label` is the same sentence for screen readers (the visible
// number is hidden from them).
export const NOT_AVAILABLE = 'Not available yet.';

export function countView(entry, counts) {
  const none = { text: '', title: '', tone: '', label: '' };
  if (!entry?.count || !counts) return none;
  if (!Object.hasOwn(counts, entry.count)) return { text: '', title: NOT_AVAILABLE, tone: '', label: NOT_AVAILABLE };
  const value = counts[entry.count];
  const title = countTitle(entry, value, counts);
  // The audit shows "2 to fix", or a tick when nothing critical or high is open and the audit is
  // recent and whole; otherwise no badge, with the reason in the title. An entry marked `noTick` (the
  // question "How is the site doing?", which is about more than the audit) shows no tick at zero; the
  // Site health tab keeps it.
  const text =
    entry.count === 'auditToFix' && isNum(value)
      ? Number(value) > 0
        ? `${countText(value)} to fix`
        : auditDoubt(counts) || entry.noTick
          ? ''
          : TICK
      : isNum(value)
        ? countText(value)
        : '';
  return { text, title, tone: countTone(entry, value), label: title };
}

// The hover text of the link that holds a count slot: the page's sentence, and, when the badge shows
// nothing, the reason why (the badge itself is hidden then, so its own title cannot be hovered).
export function linkTitle(entry, counts) {
  const v = countView(entry, counts);
  const explain = entry?.explain ?? '';
  return !v.text && v.title ? `${explain} ${v.title}`.trim() : explain;
}

export const badgeClass = (v) => `nav-count${v.tone ? ` is-${v.tone}` : ''}`;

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
