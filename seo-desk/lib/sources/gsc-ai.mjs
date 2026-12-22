// Search Console's numbers for Google's AI features (AI Overviews and AI Mode together): the
// Search Analytics API with scope "generativeAi". Documented at
// https://developers.google.com/webmaster-tools/v1/searchanalytics/query (data from 18 May 2026).
//
// The Search Console connection the rest of the desk uses has no way to pass that scope, so this
// asks the API itself, with the sign-in that connection already keeps (mcp-gsc's token.json). It
// only reads that file: it never writes it, never deletes it and never starts a sign-in. When the
// sign-in no longer works it says so, and the founder signs in again through the connection.
//
// Google gives clicks and times shown here, by day and by page. It gives no positions (the API
// leaves them out for this scope) and no searches (it refuses to group by query: "Request for
// scope GENERATIVE_AI cannot be grouped by QUERY", seen on 22 December 2026).
//
// The read is an extra on the Search Console snapshot (data.generativeAi), the way Clarity's
// citations ride on the Clarity snapshot: a failure here is a note, never a failed Search Console
// pull, and the last good numbers stay.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { McpError } from '../mcp-client.mjs';
import { mergeDaily, readJson } from '../store.mjs';
import { addDays, windowsEnding } from '../dates.mjs';
import { longDate, longRange } from '../text.mjs';
import { GSC_SITE_URL, normGscRows } from './gsc.mjs';

// The first day Google has AI feature numbers for.
export const GSC_AI_START = '2026-05-18';
export const GSC_AI_HISTORY = 'history/gsc-ai-site.json';
// Pages per pull: far more than the site has.
const PAGE_LIMIT = 1000;
// Below this many Google times shown in a window, the share of them is not worked out.
export const AI_SHARE_MIN_IMPRESSIONS = 100;
const TIMEOUT_MS = 60 * 1000;
const TOKEN_HOST = 'https://oauth2.googleapis.com/';
const API = 'https://searchconsole.googleapis.com/webmasters/v3/sites';

export const AI_NOTE =
  'Google counts AI Overviews and AI Mode together here and gives clicks and times shown only. It gives no positions and no searches for its AI features, so the desk cannot say which searches showed us there.';
export const AI_PAGES_NOTE =
  'Google counts each page on its own, so one AI answer that shows two of our pages counts once for each. The pages can add up to more than the site total.';

// Each call stops after TIMEOUT_MS, or sooner when the refresh engine gives up on the pull.
const timeoutSignal = (signal) =>
  signal ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]) : AbortSignal.timeout(TIMEOUT_MS);

const trunc = (s, n = 300) => (s.length > n ? `${s.slice(0, n)}...` : s);

// ---------------------------------------------------------------- the sign-in

// Where mcp-gsc keeps its sign-in: GSC_CONFIG_DIR when set, else its config folder for this system.
export function tokenFile(env = process.env, platform = process.platform, home = os.homedir()) {
  if (env.GSC_CONFIG_DIR) return path.join(env.GSC_CONFIG_DIR, 'token.json');
  if (platform === 'darwin') return path.join(home, 'Library', 'Application Support', 'mcp-gsc', 'token.json');
  if (platform === 'win32') return path.join(env.LOCALAPPDATA || home, 'mcp-gsc', 'mcp-gsc', 'token.json');
  return path.join(env.XDG_CONFIG_HOME || path.join(home, '.config'), 'mcp-gsc', 'token.json');
}

const readTokenFile = () => {
  const file = tokenFile();
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
};

const signInError = (why) =>
  new McpError(
    `The Search Console sign-in could not be used for the AI numbers (${why}). Sign in again to the Search Console connection, then refresh.`,
    { kind: 'needs-sign-in' }
  );

// An access token: the stored one while it has more than a minute left, else a fresh one asked for
// with the stored refresh token. The fresh one is kept in memory only.
export async function accessToken({ readToken = readTokenFile, fetchFn = fetch, now = Date.now(), signal } = {}) {
  let t;
  try {
    t = readToken();
  } catch {
    throw signInError('the sign-in file could not be read');
  }
  if (!t) throw signInError('there is no sign-in file');
  const expiry = Date.parse(t.expiry ?? '');
  if (t.token && Number.isFinite(expiry) && expiry - now > 60 * 1000) return t.token;
  if (!t.refresh_token || !t.client_id || !t.client_secret) throw signInError('the sign-in file is incomplete');
  const uri = t.token_uri || `${TOKEN_HOST}token`;
  // The secrets only ever go to Google's own token address.
  if (!uri.startsWith(TOKEN_HOST)) throw signInError('the sign-in file names an unexpected address');
  let res;
  try {
    res = await fetchFn(uri, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: t.client_id,
        client_secret: t.client_secret,
        refresh_token: t.refresh_token,
        grant_type: 'refresh_token',
      }).toString(),
      signal: timeoutSignal(signal),
    });
  } catch (e) {
    throw new McpError(`Google's sign-in address did not answer: ${trunc(String(e?.message ?? e))}`);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.access_token) throw signInError(`Google said ${body.error || `status ${res.status}`}`);
  return body.access_token;
}

// ---------------------------------------------------------------- one question

// One Search Analytics question with scope generativeAi. Returns the rows (an empty list when
// Google has none). Google's own error message is passed on, shortened.
export async function queryAi({
  token,
  fetchFn = fetch,
  site = GSC_SITE_URL,
  start,
  end,
  dimensions,
  rowLimit,
  signal,
}) {
  const body = { startDate: start, endDate: end, type: 'web', scope: 'generativeAi', dataState: 'final', dimensions };
  if (rowLimit) body.rowLimit = rowLimit;
  let res;
  try {
    res = await fetchFn(`${API}/${encodeURIComponent(site)}/searchAnalytics/query`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: timeoutSignal(signal),
    });
  } catch (e) {
    throw new McpError(`Search Console did not answer the AI question: ${trunc(String(e?.message ?? e))}`);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = trunc(String(json?.error?.message ?? `status ${res.status}`));
    if (res.status === 401) throw signInError(`Search Console said ${msg}`);
    throw new McpError(`Search Console refused the AI question (${res.status}): ${msg}`, { kind: 'failed' });
  }
  return Array.isArray(json.rows) ? json.rows : [];
}

// ---------------------------------------------------------------- the read

const dayRows = (rows) =>
  normGscRows(rows, ['date'])
    .map(({ date, clicks, impressions }) => ({ date, clicks, impressions }))
    .sort((a, b) => a.date.localeCompare(b.date));

const pageRows = (rows) =>
  normGscRows(rows, ['page'])
    .map(({ page, clicks, impressions }) => ({ page: page || '/', clicks, impressions }))
    .sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks || a.page.localeCompare(b.page));

// The AI numbers up to `end` (the last day the Search Console snapshot reaches): every day since
// GSC_AI_START, merged into the desk's history, and the pages over the 28 days ending on `end`.
// Throws on any failure; withGenerativeAi turns that into a note.
export async function pullGenerativeAi({ end, fetchFn = fetch, readToken, signal, now } = {}) {
  if (!end) throw new McpError('There is no Search Console end date to read the AI numbers up to.');
  const token = await accessToken({ readToken, fetchFn, signal, now });
  const ask = (dimensions, start, rowLimit) => queryAi({ token, fetchFn, start, end, dimensions, rowLimit, signal });
  const daily = dayRows(await ask(['date'], GSC_AI_START, 25000));
  const merged = mergeDaily(GSC_AI_HISTORY, daily, (r) => r.date).filter((r) => r.date <= end);
  const pagesRange = windowsEnding(end).cur;
  const pages = pageRows(await ask(['page'], pagesRange.start, PAGE_LIMIT));
  return {
    site: GSC_SITE_URL,
    start: GSC_AI_START,
    end,
    daily: merged,
    pages,
    pagesRange,
    pulledAt: new Date().toISOString(),
  };
}

const plainMessage = (e) => trunc(String(e?.message ?? e ?? 'unknown error'), 400);

// A finished Search Console snapshot with the AI numbers added: data.generativeAi (new, or the
// last good ones when this read failed) and data.generativeAiError when it failed. Never throws.
// A failed Search Console snapshot is returned as it is.
export async function withGenerativeAi(snap, { prev, read = pullGenerativeAi, signal } = {}) {
  if (!snap || snap.ok === false || !snap.data) return snap;
  const old = (prev ?? readJson('snap/gsc.json', null))?.data?.generativeAi ?? null;
  try {
    const generativeAi = await read({ end: snap.through, signal });
    return { ...snap, data: { ...snap.data, generativeAi } };
  } catch (e) {
    return {
      ...snap,
      data: { ...snap.data, ...(old ? { generativeAi: old } : {}), generativeAiError: plainMessage(e) },
    };
  }
}

// ---------------------------------------------------------------- for the page

const sum = (rows, field) => rows.reduce((s, r) => s + (Number(r[field]) || 0), 0);
const inRange = (rows, r) => (rows ?? []).filter((x) => x.date >= r.start && x.date <= r.end);
const rate = (clicks, impressions) => (impressions > 0 ? Math.round((clicks / impressions) * 10000) / 10000 : null);
const range = (start, end) => ({ start, end, text: longRange(start, end) });

// AI times shown out of all Google times shown, over the same days; null under the minimum.
function shareIn(aiRows, allRows, r) {
  const all = sum(inRange(allRows, r), 'impressions');
  if (all < AI_SHARE_MIN_IMPRESSIONS) return { share: null, allImpressions: all };
  return { share: Math.round((sum(inRange(aiRows, r), 'impressions') / all) * 10000) / 10000, allImpressions: all };
}

// Every day from start to end, with 0 on the days Google left out (it omits days with no data).
function filledSeries(rows, start, end) {
  const byDate = new Map(rows.map((r) => [r.date, r]));
  const out = [];
  for (let d = start; d <= end; d = addDays(d, 1)) {
    const r = byDate.get(d);
    out.push({ date: d, clicks: r?.clicks ?? 0, impressions: r?.impressions ?? 0 });
  }
  return out;
}

// The Search Console snapshot's data to what the AI visibility page shows: null before the first
// read, {error} when it could not be read and nothing older is kept, else the numbers (with
// `note` when this read failed and these are the last good ones, and `about`, what Google leaves out).
export function googleAiOf(gsc) {
  const g = gsc?.generativeAi;
  const error = typeof gsc?.generativeAiError === 'string' && gsc.generativeAiError ? gsc.generativeAiError : null;
  if (!g || !Array.isArray(g.daily) || !g.end) return error ? { error } : null;
  const end = g.end;
  const start = g.start ?? GSC_AI_START;
  const w = windowsEnding(end);
  const daily = g.daily.filter((r) => r.date >= start && r.date <= end);
  const allDaily = Array.isArray(gsc?.siteDaily) ? gsc.siteDaily : [];
  const window = (r) => {
    const rows = inRange(daily, r);
    const clicks = sum(rows, 'clicks');
    const impressions = sum(rows, 'impressions');
    return {
      range: range(r.start, r.end),
      clicks,
      impressions,
      ctr: rate(clicks, impressions),
      ...shareIn(daily, allDaily, r),
    };
  };
  const prevStart = w.prev.start < start ? null : w.prev;
  const pagesRange = g.pagesRange ?? w.cur;
  return {
    site: g.site ?? GSC_SITE_URL,
    pulledAt: g.pulledAt ?? null,
    dateText: longDate(end),
    cur: window(w.cur),
    prev: prevStart ? window(prevStart) : null,
    all: window({ start, end }),
    series: filledSeries(daily, start, end),
    pages: (g.pages ?? []).map((p) => ({ ...p, ctr: rate(p.clicks, p.impressions) })),
    pagesRange: range(pagesRange.start, pagesRange.end),
    about: AI_NOTE,
    pagesNote: AI_PAGES_NOTE,
    ...(error ? { note: `${error} These numbers are from the last read that worked.` } : {}),
  };
}
