// Microsoft Clarity pulls and normalisers.
//
// The Clarity tool answers one simple free-text question per call and only for the
// last three days, and it is rate limited. A refresh asks at most six questions, each
// for "last 1 day" (yesterday), once, with no retries. A question that fails leaves its
// key null; the snapshot still succeeds. Days are kept in history/clarity.json so a
// trend builds up over time.
//
// The same server also reads Clarity's citation report (how often Copilot, Bing's AI answers and
// partners that use Bing cited our pages). After the six questions the pull reads its three tools once
// each for the 28 days ending yesterday and keeps the answers in the snapshot only (data.citations),
// never in history. A failed citations read keeps the old citations and sets data.citationsError; it
// never fails the pull.

import { openServer, McpError } from '../mcp-client.mjs';
import { readJson, writeJson } from '../store.mjs';
import { addDays } from '../dates.mjs';
import { longDate } from '../text.mjs';

const HISTORY = 'history/clarity.json';
const KEEP_DAYS = 120;
const DAY = 'last 1 day';

// key -> the question. Order is the order asked.
export const QUESTIONS = [
  ['sessions', `Total number of sessions for the ${DAY}`],
  ['rage', `Top URLs by rage clicks for the ${DAY}`],
  ['dead', `Top URLs by dead clicks for the ${DAY}`],
  ['quickBack', `Top URLs by quick backs for the ${DAY}`],
  ['scroll', `Average scroll depth by URL for the ${DAY}`],
  ['jsErrors', `Top JavaScript errors for the ${DAY}`],
];

const num = (v) => {
  const n = Number(String(v ?? '').replace(/[,%\s]/g, ''));
  return Number.isFinite(n) ? n : null;
};

// Rows of one answer. Clarity answers {query, data:[row, ...], dataErrorType}; each row
// is a flat object such as {VisitedUrl, AvgScrollDepthPercent}. An empty data array is a
// real "nothing happened" and gives []. Anything that is not such an answer, or that
// reports a data error, gives null.
function rowsOf(raw) {
  let v = raw;
  if (typeof v === 'string') {
    try {
      v = JSON.parse(v);
    } catch {
      return null;
    }
  }
  if (Array.isArray(v)) return v.filter((r) => r && typeof r === 'object');
  if (!v || typeof v !== 'object' || !Array.isArray(v.data)) return null;
  if (v.dataErrorType) return null;
  return v.data.filter((r) => r && typeof r === 'object');
}

const urlField = (row) => {
  for (const [k, v] of Object.entries(row)) if (typeof v === 'string' && /url|page/i.test(k)) return v;
  return undefined;
};

// First numeric field whose name does not look like a url or page.
const numField = (row) => {
  for (const [k, v] of Object.entries(row)) if (!/url|page/i.test(k) && num(v) !== null) return num(v);
  return null;
};

// "https://simplescheduleai.com/blog/x/?a=1" to "/blog/x"; other strings unchanged.
export function clarityPage(url) {
  const s = String(url ?? '').trim();
  if (!s) return '';
  try {
    const u = new URL(s);
    return u.pathname.replace(/\/$/, '') || '/';
  } catch {
    return s.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  }
}

export function normSessions(raw) {
  const rows = rowsOf(raw);
  if (rows === null) return null;
  return rows.length ? numField(rows[0]) : 0;
}

// [{page, count}] for rage clicks, dead clicks and quick backs, highest first.
export function normCountByPage(raw) {
  const rows = rowsOf(raw);
  if (rows === null) return null;
  const out = [];
  for (const r of rows) {
    const page = urlField(r);
    const count = numField(r);
    if (page && count !== null) out.push({ page: clarityPage(page), count });
  }
  return out.sort((a, b) => b.count - a.count);
}

// [{page, depth}] where depth is a percentage, 0 to 100.
export function normScroll(raw) {
  const rows = rowsOf(raw);
  if (rows === null) return null;
  const out = [];
  for (const r of rows) {
    const page = urlField(r);
    const depth = numField(r);
    if (page && depth !== null) out.push({ page: clarityPage(page), depth });
  }
  return out;
}

// [{message, count}], highest first.
export function normJsErrors(raw) {
  const rows = rowsOf(raw);
  if (rows === null) return null;
  const out = [];
  for (const r of rows) {
    const entry = Object.entries(r).find(([, v]) => typeof v === 'string' && v.trim());
    if (entry) out.push({ message: entry[1].slice(0, 300), count: numField(r) ?? 0 });
  }
  return out.sort((a, b) => b.count - a.count);
}

const NORMALISERS = {
  sessions: normSessions,
  rage: normCountByPage,
  dead: normCountByPage,
  quickBack: normCountByPage,
  scroll: normScroll,
  jsErrors: normJsErrors,
};

// One day record from the raw answers {key: answer|null}. A missing answer, or one
// that does not parse, leaves its key null; an empty answer is an empty list (or 0).
export function buildDay(answers) {
  const day = {};
  for (const [key] of QUESTIONS) {
    const raw = answers?.[key];
    day[key] = raw === undefined || raw === null ? null : NORMALISERS[key](raw);
  }
  return day;
}

// Ask each question once, in order. A question that throws gets null; a sign-in
// error stops the run and propagates, since the rest would fail the same way.
export async function askAll(session) {
  const answers = {};
  for (const [key, question] of QUESTIONS) {
    try {
      answers[key] = await session.call('query-analytics-dashboard', { query: question });
    } catch (e) {
      if (e instanceof McpError && e.kind === 'needs-sign-in') throw e;
      answers[key] = null;
    }
  }
  return answers;
}

// ------------------------------------------------------------------ citations

const CITATION_DAYS = 28;
const CITATION_LIMIT = 20;
const CITATION_TOOLS = ['get-citation-overview', 'list-citation-queries', 'list-top-cited-pages'];

// A number, or null for anything that is not one (num() reads a missing value as 0).
const strictNum = (v) => (v === null || v === undefined || (typeof v === 'string' && !v.trim()) ? null : num(v));

function parsed(raw) {
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

// The rows of a list answer: a bare array, or an object holding one under a usual key.
function listOf(raw) {
  const v = parsed(raw);
  if (Array.isArray(v)) return v;
  if (v && typeof v === 'object') {
    for (const k of ['data', 'result', 'items', 'rows']) if (Array.isArray(v[k])) return v[k];
  }
  return null;
}

// The three citation answers as one record the screen reads, or null when any of them is not a shape
// this knows. {citations, share (percent of all sources cited), sourcesTotal, updated (date only),
// queries: [{query, citations, share}], pages: [{page (a path), citations}]}, highest first.
export function normCitations(rawOverview, rawQueries, rawPages) {
  const overview = parsed(rawOverview);
  const queries = listOf(rawQueries);
  const pages = listOf(rawPages);
  if (!overview || typeof overview !== 'object' || Array.isArray(overview) || !queries || !pages) return null;
  const citations = strictNum(overview.pageCitationsCount);
  if (citations === null) return null;
  const sa =
    overview.shareOfAuthority && typeof overview.shareOfAuthority === 'object' ? overview.shareOfAuthority : {};
  const stamp = /^\d{4}-\d{2}-\d{2}/.exec(String(overview.latestUpdateTimestamp ?? ''));
  const rows = (list, make) =>
    list
      .filter((r) => r && typeof r === 'object')
      .map(make)
      .filter(Boolean)
      .sort((a, b) => b.citations - a.citations);
  return {
    citations,
    share: strictNum(sa.percentage),
    sourcesTotal: strictNum(sa.total),
    updated: stamp ? stamp[0] : null,
    queries: rows(queries, (r) => {
      const n = strictNum(r.totalCitationCount);
      return typeof r.query === 'string' && r.query.trim() && n !== null
        ? { query: r.query.trim(), citations: n, share: strictNum(r.shareOfAuthority) }
        : null;
    }),
    pages: rows(pages, (r) => {
      const n = strictNum(r.totalCitationCount);
      const page = typeof r.pageUrl === 'string' ? clarityPage(r.pageUrl) : '';
      return page && n !== null ? { page, citations: n } : null;
    }),
  };
}

// What the AI visibility reply carries as `bingCopilot`, from the clarity snapshot's data: null when
// nothing has been read, {error} when the first read failed (such as an unverified domain), else the
// numbers, with `note` when the latest read failed and these are the older ones.
export function bingCopilotOf(data) {
  const c = data?.citations;
  const norm = c ? normCitations(c.overview, c.queries, c.pages) : null;
  const error = typeof data?.citationsError === 'string' && data.citationsError ? data.citationsError : null;
  if (!norm) return error ? { error } : null;
  const end = norm.updated ?? c.range?.end ?? null;
  return {
    ...norm,
    range: c.range ?? null,
    pulledAt: c.pulledAt ?? null,
    dateText: end ? longDate(end) : null,
    ...(error ? { note: error } : {}),
  };
}

const callTool = (session, tool, args) => session.call(tool, args);

// Read the three tools once each. Returns {citations} (new, or the old ones when this read failed) and
// {citationsError} when it failed. A sign-in error propagates; anything else is only a note.
export async function readCitations(session, yesterday, old = null) {
  const start = addDays(yesterday, -(CITATION_DAYS - 1));
  const filters = { date: { start: `${start}T00:00:00.000Z`, end: `${yesterday}T23:59:59.999Z` } };
  try {
    const overview = await callTool(session, CITATION_TOOLS[0], { filters });
    const queries = await callTool(session, CITATION_TOOLS[1], { filters, limit: CITATION_LIMIT });
    const pages = await callTool(session, CITATION_TOOLS[2], { filters, limit: CITATION_LIMIT });
    if (!normCitations(overview, queries, pages)) {
      throw Object.assign(new Error('unreadable'), { unreadable: true });
    }
    return {
      citations: {
        range: { start, end: yesterday },
        overview,
        queries,
        pages,
        pulledAt: new Date().toISOString(),
      },
    };
  } catch (e) {
    const message = String(e?.message ?? '');
    // The 403 for an unverified domain says "its domain has not been verified"; a sign-in error that merely
    // contains the word "verify" must still count as a sign-in error.
    const unverified = /not (been )?verified|domain.{0,40}verif/i.test(message);
    if (e instanceof McpError && e.kind === 'needs-sign-in' && !unverified) throw e;
    return {
      ...(old ? { citations: old } : {}),
      citationsError: unverified
        ? 'Clarity says the domain is not verified for AI Visibility yet.'
        : e?.unreadable
          ? "Clarity's citations came back in a shape the desk cannot read."
          : 'Clarity could not be asked for citations this time.',
    };
  }
}

// A stored day counts only when at least one question got an answer.
const hasData = (day) => Boolean(day) && Object.values(day).some((v) => v !== null && v !== undefined);

function snapshot(days, through, extra = {}) {
  const keys = Object.keys(days).sort();
  const kept = Object.fromEntries(keys.slice(-KEEP_DAYS).map((d) => [d, days[d]]));
  return {
    source: 'clarity',
    ok: true,
    status: 'fresh',
    pulledAt: new Date().toISOString(),
    through,
    error: null,
    data: { days: kept, ...extra },
  };
}

// Store one day into history/clarity.json and return the merged days.
export function saveDay(date, day) {
  const days = { ...(readJson(HISTORY, { days: {} }).days || {}), [date]: day };
  const kept = Object.fromEntries(
    Object.keys(days)
      .sort()
      .slice(-KEEP_DAYS)
      .map((d) => [d, days[d]])
  );
  writeJson(HISTORY, { days: kept });
  return kept;
}

// {today, session?, prev?} -> snapshot. Skips the six questions when yesterday is already stored, and
// the citation tools when the snapshot already holds citations ending yesterday; opens no connection
// when both are current. A session passed in is left open for the caller. `prev` is the last snapshot
// (read from snap/clarity.json when not given), the source of the citations to keep.
export async function pullClarity({ today, session, signal, open = openServer, prev } = {}) {
  const yesterday = addDays(today, -1);
  const stored = readJson(HISTORY, { days: {} }).days || {};
  const last = (prev ?? readJson('snap/clarity.json', null))?.data ?? {};
  const old = last.citations ?? null;
  const carried = (extra = {}) => ({
    ...(old ? { citations: old } : {}),
    ...(last.citationsError && !extra.citations ? { citationsError: last.citationsError } : {}),
    ...extra,
  });
  const needDay = !hasData(stored[yesterday]);
  const needCitations = !old || old.range?.end !== yesterday;
  if (!needDay && !needCitations) return snapshot(stored, yesterday, carried());

  const own = !session;
  const s = session || (await open('microsoft-clarity', { signal }));
  try {
    let days = stored;
    if (needDay) {
      const day = buildDay(await askAll(s));
      if (!hasData(day)) {
        // Every question failed: store nothing, so the next refresh asks again.
        return {
          ...snapshot(stored, yesterday, carried()),
          ok: false,
          status: 'failed',
          error: 'Clarity answered none of the questions.',
        };
      }
      days = saveDay(yesterday, day);
    }
    if (!needCitations) return snapshot(days, yesterday, carried());
    return snapshot(days, yesterday, await readCitations(s, yesterday, old));
  } finally {
    if (own) s.close();
  }
}
