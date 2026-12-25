// Searches grouped by what the person is trying to get done, each with an honest guess about whether
// a person typed it. Pure functions only.
//
// The label is a guess from four plain facts (how long the search is, on how many days it came back
// word for word, whether anyone clicked, phone or computer), so it always carries its reasons and
// never hides a search. The founder can correct a label or a group; the desk's own answer is kept
// beside the correction.

import { realQueryCounts } from './query-counts.mjs';

export const LONG_SEARCH = 60; // characters: people rarely repeat a question this long word for word
export const MIN_VIEWS = 10; // under this, nothing can be said
export const MOST_DAYS = 0.5; // back on this share of the days or more
export const MIN_PHONE_VIEWS = 3;
export const BUYER_MIN_VIEWS = 30; // a page needs this many human-looking buyer views to carry a buyer

export const LABELS = {
  human: 'Looks human',
  automated: 'Likely automated',
  unknown: 'Not enough data',
};

// In the order the page lists them. `buying`: people doing this job may be looking for help to buy.
export const TASKS = [
  {
    key: 'outsource',
    label: 'Have someone else build the schedule',
    doing: 'to have someone else build the schedule',
    buying: true,
  },
  { key: 'cover', label: 'Fill callouts and open shifts', doing: 'to fill callouts and open shifts', buying: true },
  { key: 'software', label: 'Choose scheduling software', doing: 'to choose scheduling software', buying: true },
  { key: 'cost', label: 'Work out the cost', doing: 'to work out the cost', buying: true },
  { key: 'excel', label: 'Find a free tool or template', doing: 'to find a free tool or template', buying: true },
  { key: 'rules', label: 'Follow staffing rules and law', doing: 'to follow staffing rules', buying: false },
  { key: 'byhand', label: 'Build the schedule by hand', doing: 'to build the schedule by hand', buying: false },
  { key: 'other', label: 'Something else', doing: 'something else', buying: false },
];
const TASK = new Map(TASKS.map((t) => [t.key, t]));

const keyOf = (s) =>
  String(s ?? '')
    .trim()
    .toLowerCase();
const plural = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

// ---------------------------------------------------------------- the job behind a search

// Studying, job hunting, signing in to a product already owned, or a word's meaning: not buying.
const NOT_BUYING =
  /\b(python|algorithms?|scheduling problem|leetcode|github|meaning|definition|salary|salaries|pay rate|jobs?(?! schedul)|careers?|interview|resume|outfits?|password|phone number)\b|\b(log|sign) ?in$/;
// Somewhere other than a hospital's nursing units.
const OTHER_SETTING =
  /\b(private duty|home (care|health)|nursing homes?|long[- ]term care|clinical (placement|simulation)|nursing schools?|students?|physicians?|radiology|imaging|dental|veterinary)\b/;
const SCHED = /\b(schedul\w*|roster\w*|staffing|shifts?)\b/;
const RULES = [
  [
    'outsource',
    /\b(outsourc\w*|done for you)\b|\b(schedul\w*|staffing) (services?|compan(y|ies)|firms?|consult\w*)\b|\bmanaged (nurse |staff )?schedul|\bwho (can|could|will|should i (pay|hire) to) (build|make|do|create|write|run)\b|\b(hire|pay|get) (someone|somebody|a company)\b/,
  ],
  [
    'cover',
    /\bcall(ing|ed|s)?[- ]?(outs?|offs?|ins?)\b|\b(prn|per diem|float pool|open shifts?|unfilled shifts?|shift coverage|last minute)\b/,
  ],
  ['excel', /\b(free|excel|spreadsheets?|templates?|google sheets?)\b/],
  ['cost', /\b(costs?|price|prices|pricing|budgets?|roi|cheap\w*|affordable)\b/],
  [
    'software',
    /\b(software|apps?|platforms?|tools?|vendors?|automat\w*|solutions?|alternatives?|competitors?|reviews?|vs|versus|scheduling systems?)\b/,
  ],
  [
    'rules',
    /\b(laws?|legal\w*|illegal|regulations?|complian\w*|requirements?|cms|cfr|flsa|osha|joint commission|ratios?|mandat\w*|standards?|overtime)\b/,
  ],
];
const RULE = Object.fromEntries(RULES);
const BY_HAND = /\b(grid|matrix|relief factor|self[- ]schedul\w*|rotations?|patterns?)\b/;

// "8 vs 12 hour shifts" compares shift lengths, not products.
const SHIFT_LENGTHS = /\b(8|10|12)\b[- ]?(h|hrs?|hours?)?\b.*\b(vs|versus)\b.*\b(8|10|12)[- ]?(h|hrs?|hours?)\b/;
// "Who can build a website" is not about us: having it done for you counts only with a schedule in it.
const SCHEDULING = /\b(schedul\w*|roster\w*|rotas?|staffing|shifts?)\b/;
const PRODUCT = /\b(software|apps?|platforms?|tools?|systems?)\b/;

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// brands: the product and company names of the site's own list. A name alone is most often a customer
// of that product looking for it; a name inside a comparison or a longer question is someone choosing.
export function taskOf(query, brands = []) {
  const q = keyOf(query);
  if (NOT_BUYING.test(q) || OTHER_SETTING.test(q)) return 'other';
  const brand = brands.map(keyOf).find((b) => b && new RegExp(`(^|\\W)${escape(b)}($|\\W)`).test(q));
  if (brand) {
    const rest = q.replace(brand, ' ').split(/\s+/).filter(Boolean);
    if (RULE.cost.test(q)) return 'cost';
    return RULE.software.test(q) || rest.length >= 5 ? 'software' : 'other';
  }
  if (SHIFT_LENGTHS.test(q) && !PRODUCT.test(q)) return 'byhand';
  for (const [task, re] of RULES) {
    if (task === 'outsource' && !SCHEDULING.test(q)) continue;
    if (!re.test(q)) continue;
    // "Software" or "cost" with nothing about schedules or staff is about something else.
    if (['cost', 'software', 'excel'].includes(task) && !SCHED.test(q)) continue;
    return task;
  }
  return BY_HAND.test(q) || SCHED.test(q) ? 'byhand' : 'other';
}

// ---------------------------------------------------------------- did a person type it

// {query, google: {views, clicks}|null, bing: {views, clicks}|null, seen: {days, computer, phone}|null}
// to {label, reasons}.
export function labelOf({ query, google, bing, seen }, { windowDays = 28 } = {}) {
  const clicks = (google?.clicks ?? 0) + (bing?.clicks ?? 0);
  if (clicks) return { label: 'human', reasons: [`${plural(clicks, 'click', 'clicks')} from this search.`] };
  const views = google?.views ?? 0;
  if (!google)
    return {
      label: 'unknown',
      reasons: ['Only Bing showed the site, and Bing does not say on which days or devices.'],
    };
  if (views < MIN_VIEWS)
    return { label: 'unknown', reasons: [`Shown ${plural(views, 'time', 'times')}, and ${MIN_VIEWS} are needed.`] };
  if (!seen)
    return {
      label: 'unknown',
      reasons: ['The desk has not pulled the days and devices of this search yet. Press Refresh now.'],
    };
  const length = keyOf(query).length;
  const daysText = `on ${seen.days} of ${windowDays} days`;
  const onlyComputers = seen.phone === 0 && seen.computer > 0;
  if (length >= LONG_SEARCH) {
    if (seen.days / windowDays >= MOST_DAYS)
      return {
        label: 'automated',
        reasons: [
          `The same ${length} character question came back word for word ${daysText}.`,
          `Nobody clicked in ${plural(views, 'showing', 'showings')}.`,
          ...(onlyComputers ? ['It was shown only on computers, never on a phone.'] : []),
        ],
      };
    return { label: 'unknown', reasons: [`A long question seen ${daysText}, with no click.`] };
  }
  if (seen.phone >= MIN_PHONE_VIEWS)
    return {
      label: 'human',
      reasons: [
        `${seen.phone} of ${plural(seen.phone + seen.computer, 'showing', 'showings')} were on a phone or tablet.`,
      ],
    };
  return {
    label: 'unknown',
    reasons: onlyComputers
      ? [`No click, and shown only on computers ${daysText}. Tools that check rankings look like this too.`]
      : [`No click, and too few phone showings to tell. Seen ${daysText}.`],
  };
}

// ---------------------------------------------------------------- the whole list

const daysIn = (w) =>
  w?.start && w?.end
    ? Math.round((Date.parse(`${w.end}T00:00:00Z`) - Date.parse(`${w.start}T00:00:00Z`)) / 864e5) + 1
    : 28;

// gsc and bing: the snapshot data. fixes: {[search]: {task?, label?}}, the founder's corrections.
export function buyerQuestions({ gsc, bing, brands = [], fixes = {} } = {}) {
  const windowDays = daysIn(gsc?.windows?.cur);
  const seenKnown = Array.isArray(gsc?.querySeen);
  const seenBy = new Map((gsc?.querySeen ?? []).map((r) => [keyOf(r.query), r]));
  const rows = new Map();
  const at = (query) => {
    const key = keyOf(query);
    if (!rows.has(key)) rows.set(key, { key, query: String(query).trim(), google: null, bing: null, pages: [] });
    return rows.get(key);
  };
  for (const r of realQueryCounts(gsc, 'cur')?.values() ?? [])
    at(r.query).google = { views: r.impressions, clicks: r.clicks, position: r.position };
  for (const r of bing?.queries ?? []) {
    if (!keyOf(r.query)) continue;
    const row = at(r.query);
    row.bing = {
      views: (row.bing?.views ?? 0) + (Number(r.impressions) || 0),
      clicks: (row.bing?.clicks ?? 0) + (Number(r.clicks) || 0),
    };
  }
  for (const r of gsc?.qpCur ?? []) rows.get(keyOf(r.query))?.pages.push({ page: r.page, views: r.impressions });

  const viewsOf = (s) => (s.google?.views ?? 0) + (s.bing?.views ?? 0);
  const searches = [...rows.values()].map((r) => {
    const seen = seenBy.get(r.key) ?? null;
    const desk = labelOf({ ...r, seen }, { windowDays });
    const deskTask = taskOf(r.query, brands);
    const fix = Object.hasOwn(fixes, r.key) ? fixes[r.key] : null;
    return {
      ...r,
      pages: r.pages.sort((a, b) => b.views - a.views).slice(0, 3),
      seen: seen ? { days: seen.days, computer: seen.computer, phone: seen.phone } : null,
      task: TASK.has(fix?.task) ? fix.task : deskTask,
      label: Object.hasOwn(LABELS, fix?.label ?? '') ? fix.label : desk.label,
      reasons: desk.reasons,
      deskTask,
      deskLabel: desk.label,
      corrected: Boolean(fix),
    };
  });
  searches.sort((a, b) => viewsOf(b) - viewsOf(a) || a.key.localeCompare(b.key));
  const count = (label) => searches.filter((s) => s.label === label).length;
  return {
    windowDays,
    seenKnown,
    searches,
    groups: TASKS.map((t) => ({ ...t, searches: searches.filter((s) => s.task === t.key) })),
    counts: { all: searches.length, human: count('human'), automated: count('automated'), unknown: count('unknown') },
    pageRows: gsc?.qpCur ?? [],
  };
}

// ---------------------------------------------------------------- the evidence on an opportunity

// Adds `buyer` {task, label, views, searches, text} to each page edit whose page real-looking buyers
// find, and `automated` (the reasons, in words) to anything whose own search looks automated. Nothing
// is scored and nothing is removed. An AI gap is not a page edit, so it never becomes a buyer idea by
// itself; it adds one sentence to the page edit of the same page.
export function attachBuyers(opps, view) {
  const byKey = new Map(view.searches.map((s) => [s.key, s]));
  const byPage = new Map();
  for (const r of view.pageRows) {
    const s = byKey.get(keyOf(r.query));
    if (!s || s.label !== 'human' || !TASK.get(s.task).buying) continue;
    const tasks = byPage.get(r.page) ?? byPage.set(r.page, new Map()).get(r.page);
    const t = tasks.get(s.task) ?? tasks.set(s.task, { views: 0, searches: [] }).get(s.task);
    t.views += r.impressions;
    t.searches.push({ query: s.query, views: r.impressions });
  }
  const gaps = new Map(opps.filter((o) => o.type === 'ai-gap' && o.page).map((o) => [o.page, o.query]));
  return opps.map((o) => {
    const own = o.query ? byKey.get(keyOf(o.query)) : null;
    if (own?.label === 'automated')
      return { ...o, automated: own.corrected ? 'You marked this search as automated.' : own.reasons.join(' ') };
    if (!o.isPageEdit || !o.page) return o;
    // An edit aimed at one search is for the people behind that search, or for no buyer at all.
    const tasks = byPage.get(o.page);
    const task = o.query
      ? own?.task
      : [...(tasks ?? [])].sort((a, b) => b[1].views - a[1].views || a[0].localeCompare(b[0]))[0]?.[0];
    const ev = task ? tasks?.get(task) : null;
    if (!ev || ev.views < BUYER_MIN_VIEWS) return o;
    const top = ev.searches.sort((a, b) => b.views - a.views).slice(0, 3);
    const t = TASK.get(task);
    const gap = gaps.get(o.page);
    const text = [
      `For people trying ${t.doing}.`,
      `Searches that look human showed this page ${plural(ev.views, 'time', 'times')} in ${view.windowDays} days, led by ${top
        .map((s) => `"${s.query}" (${s.views.toLocaleString('en-US')})`)
        .join(', ')}.`,
      ...(gap ? [`AI answers for "${gap}" cite other sites and not us.`] : []),
    ].join(' ');
    return { ...o, buyer: { task, label: t.label, views: ev.views, searches: top, text } };
  });
}
