// The Closed page: everything the founder closed on the desk (Done, Ignored, Seen) and everything put
// away for now (Snoozed), newest first, in one list, so nothing is done twice (founder 2026-11-26).
// Every item already keeps its own title in item.meta from the moment it was acted on (actions.mjs),
// so a row reads the same after its opportunity stops being detected.
//
//   closedList(items, {verdicts, today})  the rows and counts; pure, tested in tests/closed.test.mjs
//   GET /api/closed                       closedList over the desk's items and change-log verdicts

import { buildModel, envelope, typeLabelOf } from '../model.mjs';
import { VERDICT_TEXT } from '../work.mjs';
import { addDays } from '../../dates.mjs';
import { get } from '../kit.mjs';

export const CLOSED_STATUSES = ['done', 'ignored', 'snoozed'];
// Days after a page change before its verdict can be read: 28 days after plus the 2-day Search Console lag.
const JUDGE_AFTER_DAYS = 30;
// A verdict belongs to a Done when the change it judged landed within this many days of the Done.
const VERDICT_MATCH_DAYS = 3;

const PREFIX_KIND = [
  ['plan-post-', 'New post from your plan'],
  ['plan-improve-', 'Page change from your plan'],
  ['news:', 'Newsroom story'],
  ['competitor-change:', 'Competitor change'],
  ['source-failed:', 'Data source'],
  ['ask-to-index:', 'Ask Google to index'],
  ['verdict-due', 'Check of past changes'],
];

// What kind of thing an item was, in plain words.
export function kindOf(id, meta) {
  const hit = PREFIX_KIND.find(([p]) => String(id).startsWith(p));
  if (hit) return hit[1];
  if (meta?.kind === 'opportunity' && meta.type) return `Desk suggestion: ${typeLabelOf(meta.type)}`;
  return 'Desk task';
}

const dayDiff = (a, b) => Math.abs((Date.parse(a) - Date.parse(b)) / 86400000);

// The result of a Done page change: {state: 'judged', judgedOn, verdict}, {state: 'unreadable', judgedOn}
// (another edit overlaps it), {state: 'wait', from} (the date it can be judged from) or {state: 'ready'}.
// null for anything that is not a Done page change.
function resultOf(item, page, verdicts, today) {
  if (item.status !== 'done' || !item.isPageEdit || !page || !item.doneAt) return null;
  const v = verdicts
    .filter((r) => r.url === page && r.changeDate && dayDiff(r.changeDate, item.doneAt) <= VERDICT_MATCH_DAYS)
    .sort((a, b) => String(b.judgedOn).localeCompare(String(a.judgedOn)))[0];
  if (v) {
    if (v.overlapping) return { state: 'unreadable', judgedOn: v.judgedOn };
    return { state: 'judged', judgedOn: v.judgedOn, verdict: VERDICT_TEXT[v.verdict] ?? v.verdict };
  }
  const from = addDays(item.doneAt, JUDGE_AFTER_DAYS);
  return from > today ? { state: 'wait', from } : { state: 'ready' };
}

// items: the desk's item states by id. verdicts: change-log-verdicts.jsonl rows.
// Returns {rows, counts}: rows newest first, each {id, status, date, until, kind, title, page, size,
// reason, note, result (resultOf)}; counts by status.
export function closedList(items = {}, { verdicts = [], today } = {}) {
  const rows = Object.entries(items ?? {})
    .filter(([, it]) => CLOSED_STATUSES.includes(it?.status))
    .map(([id, it]) => {
      const meta = it.meta ?? {};
      const page = it.page ?? meta.page ?? null;
      const notes = it.notes ?? [];
      return {
        id,
        status: it.status,
        date: it.doneAt ?? it.since ?? null,
        until: it.status === 'snoozed' ? (it.snoozeUntil ?? null) : null,
        kind: kindOf(id, meta),
        title: meta.title ?? page ?? id,
        page,
        size: it.isPageEdit || meta.isPageEdit ? (it.size ?? null) : null,
        reason: it.reason ?? null,
        note: notes.length ? notes[notes.length - 1].text : null,
        result: resultOf({ ...it, isPageEdit: Boolean(it.isPageEdit ?? meta.isPageEdit) }, page, verdicts, today),
      };
    })
    .sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')) || a.id.localeCompare(b.id));
  const counts = Object.fromEntries(CLOSED_STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length]));
  return { rows, counts };
}

export function closedView(model) {
  return {
    ...envelope(model),
    ...closedList(model.items, { verdicts: model.data.local?.verdicts ?? [], today: model.today }),
  };
}

export const routes = [get('/api/closed', () => closedView(buildModel()))];
