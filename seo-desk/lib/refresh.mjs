// Refresh engine: runs the source pullers one at a time, writes their snapshots,
// reports how fresh each source is, and runs once a day on a schedule.
//
// A puller returns a snapshot {source, ok, status, pulledAt, through, error, data}
// and does not write it; this module writes data/snap/<source>.json. A puller that
// throws leaves the previous snapshot's data in place and marks it failed. A failed pull is
// tried again 20 minutes later, at most three times a local day (index checks once, Clarity only once
// and only after a hang; see the retry section below), never during a run and never while the desk is
// paused: Clarity is rate limited and the others are slow, so there is no tighter loop than that.

import { pullLocal } from './sources/local.mjs';
import { pullGsc } from './sources/gsc.mjs';
import { withGenerativeAi } from './sources/gsc-ai.mjs';
import { pullBing } from './sources/bing.mjs';
import { pullGa4 } from './sources/ga4.mjs';
import { pullClarity } from './sources/clarity.mjs';
import { pullIndex } from './sources/index.mjs';
import { pullNews } from './sources/news.mjs';
import { readJson, writeJson, dataDir } from './store.mjs';
import { todayIso } from './dates.mjs';
import { plainError } from './text.mjs';
import { planTickKey, undatedPlanTicks } from './lifecycle.mjs';
import { STALE_HOURS, DAILY_HOUR } from './config.mjs';
import { maybeRunWeeklyAudit } from './audit/run.mjs';
import { sleptDuring as deskSleptDuring, SLEEP_ERROR } from './sleep-watch.mjs';

// One MCP process at a time, local first (index checks need its live page list). Index checks
// run after the search sources, so a slow inspection never holds up the others. The news feeds for the
// Newsroom page come last: they are free public feeds, and a failure there never blocks the others.
export const ORDER = ['local', 'gsc', 'bing', 'ga4', 'clarity', 'index', 'news'];
// Reported by sourceStatus() but with no puller of its own.
export const STATUS_SOURCES = [...ORDER, 'dfs'];

// How long a source may take before the engine stops it and kills its connection.
export const PULL_TIMEOUT_MS = 10 * 60 * 1000;
// The news feeds each stop at 20 seconds and run four at a time, so three minutes is plenty.
export const SOURCE_TIMEOUT_MS = { index: 15 * 60 * 1000, news: 3 * 60 * 1000 };
export const SCHEDULE_CHECK_MS = 10 * 60 * 1000;
// The local pull reads files and one sitemap, so a page load may redo it often.
export const LOCAL_MAX_AGE_MIN = 2;
// A failed local pull is retried no sooner than this, so a broken page load is not redone each time.
export const LOCAL_RETRY_MIN = 10;
// DataForSEO citation checks run about monthly, so a week-old line is not stale.
export const DFS_STALE_DAYS = 35;

// A failed pull is tried again this long after it failed, up to this many times a local day.
export const RETRY_AFTER_MS = 20 * 60 * 1000;
export const MAX_RETRIES_PER_DAY = 3;
// Clarity is rate limited, so a failed pull is never retried; index checks are bound by a daily
// quota, so they get one retry a day, and so do the news feeds (they are read once each morning). Every
// other source gets MAX_RETRIES_PER_DAY.
export const RETRY_CAPS = { clarity: 0, index: 1, news: 1 };
// A pull that hung (no answer before a time limit) is different: Clarity hung for 10 minutes on the
// morning of 23 November 2026 and answered in 33 seconds when pressed again. So a hung Clarity pull gets
// one retry, an hour later, so a slow spell can pass. A Clarity pull that answered with an error (a
// limit, a bad answer) is still never retried.
export const HANG_RETRY = { clarity: { cap: 1, afterMs: 60 * 60 * 1000 } };
// A pull the Mac's sleep cut short is different again (lib/sleep-watch.mjs): nothing was wrong at the
// other end, so it is tried again soon after waking, up to three times a day. Clarity gets one such retry,
// because its daily question limit is small.
export const SLEEP_RETRY = { afterMs: 5 * 60 * 1000, cap: 3, caps: { clarity: 1 } };
export const retryCap = (source, hung = false, slept = false) => {
  if (slept) return SLEEP_RETRY.caps[source] ?? SLEEP_RETRY.cap;
  return hung && HANG_RETRY[source] ? HANG_RETRY[source].cap : (RETRY_CAPS[source] ?? MAX_RETRIES_PER_DAY);
};
// A failure with no answer at all: the engine's own time limit, or a connection that timed out.
const isHang = (e) => e?.timedOut === true || /timed out/i.test(String(e?.message ?? ''));
// A schedule tick that fires this much later than it should means the Mac was asleep.
export const WAKE_LATE_MS = 20 * 60 * 1000;

const HOUR_MS = 3600000;
const STATE_FILE = 'state/refresh.json';

// Every puller gets {today, livePages, prev, signal}: prev is its own last snapshot, and signal
// is aborted when the engine gives up on it, which closes its connection and kills the process.
export const DEFAULT_PULLERS = {
  local: ({ today }) => pullLocal({ today }),
  // Google's AI feature numbers ride on the Search Console snapshot; a failure there is only a note.
  gsc: async ({ today, prev, signal }) => withGenerativeAi(await pullGsc({ today, signal }), { prev, signal }),
  bing: ({ today, signal }) => pullBing({ today, signal }),
  ga4: ({ today, signal }) => pullGa4({ today, signal }),
  clarity: ({ today, signal }) => pullClarity({ today, signal }),
  index: ({ today, livePages, prev, signal, onlyPages }) => {
    // The first run starts from the table the Search Console pull used to keep.
    const old = prev ? null : readJson(snapFile('gsc'), null);
    return pullIndex({
      today,
      livePages,
      prev,
      signal,
      onlyPages,
      seed: old?.data?.index ?? null,
      seedCheckedAt: old?.pulledAt ?? null,
    });
  },
  news: ({ today, signal }) => pullNews({ today, signal }),
};

const snapFile = (source) => `snap/${source}.json`;

function withTimeout(promise, ms, source, onTimeout) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      onTimeout?.();
      const mins = ms >= 60000 ? `${Math.round(ms / 60000)} minutes` : `${ms} ms`;
      reject(Object.assign(new Error(`The ${source} pull timed out after ${mins}.`), { timedOut: true }));
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// ------------------------------------------------------------------ single flight

let flight = null;
let progress = { startedAt: null, finishedAt: null, current: null, queue: [], completed: {} };

// What GET /api/refresh reports: whether a run is going, which source is running now,
// and how the others finished. `last` is the previous finished run (kept across restarts).
export function refreshProgress() {
  return {
    running: flight !== null,
    startedAt: progress.startedAt,
    finishedAt: progress.finishedAt,
    current: progress.current,
    queue: progress.queue,
    completed: progress.completed,
    last: readJson(STATE_FILE, null),
  };
}

// Writes a failed snapshot that keeps the previous good data, pulledAt and through.
function writeFailure(source, prev, status, error) {
  try {
    writeJson(snapFile(source), {
      source,
      ok: false,
      status,
      pulledAt: prev?.pulledAt ?? null,
      through: prev?.through ?? null,
      error,
      failedAt: new Date().toISOString(),
      data: prev?.data ?? {},
    });
  } catch {
    // Disk trouble: the status returned to the caller still tells the screen what happened.
  }
  return status;
}

// Before a new index snapshot replaces the old one, keep the old table (and when it was pulled)
// so the health page and the worries can say what changed between two refreshes. The first
// index run compares with the table the Search Console snapshot used to carry. Nothing is kept
// when either side has no rows.
const indexRows = (snap) => (Array.isArray(snap?.data?.pages) ? snap.data.pages : snap?.data?.index);
function saveOutgoingIndex(prev, next) {
  const from = prev ?? readJson(snapFile('gsc'), null);
  const outgoing = indexRows(from);
  const incoming = indexRows(next);
  if (!Array.isArray(outgoing) || !outgoing.length || !Array.isArray(incoming) || !incoming.length) return;
  if (!from.pulledAt || from.pulledAt === next.pulledAt) return;
  try {
    writeJson('state/index-prev.json', {
      pulledAt: from.pulledAt,
      index: outgoing.map(({ page, verdict }) => ({ page, verdict })),
    });
  } catch {
    // Only the comparison is lost; the refresh itself goes on.
  }
}

// A plan row ticked with no date freezes its page from the day the desk first saw it ticked.
// That day is kept in state/plan-ticks.json the first time a local pull shows it. When the
// outgoing snapshot already showed the row ticked, the desk saw it on that snapshot's day.
function recordPlanTicks(prev, next, today) {
  const rows = undatedPlanTicks(next?.data?.plan);
  if (!rows.length) return;
  try {
    const ticks = readJson('state/plan-ticks.json', {}) || {};
    const file = next.data.plan.file;
    const before = new Set(undatedPlanTicks(prev?.data?.plan).map((r) => planTickKey(prev.data.plan.file, r.page)));
    const prevDay = prev?.pulledAt ? todayIso(new Date(prev.pulledAt)) : null;
    let changed = false;
    for (const r of rows) {
      const key = planTickKey(file, r.page);
      if (ticks[key]) continue;
      ticks[key] = before.has(key) && prevDay ? prevDay : today;
      changed = true;
    }
    if (changed) writeJson('state/plan-ticks.json', ticks);
  } catch {
    // The row is still dated from the snapshot day when the model reads it.
  }
}

async function pullOne(source, puller, timeoutMs, today, sleptDuring = deskSleptDuring) {
  const prev = readJson(snapFile(source), null);
  const ctrl = new AbortController();
  const began = Date.now();
  // A failure while the Mac slept is recorded as that, so it is retried soon (see SLEEP_RETRY).
  const slept = () => {
    try {
      return sleptDuring(began, Date.now()) === true;
    } catch {
      return false;
    }
  };
  try {
    // Index checks need the live page list from the local snapshot written just before.
    const livePages = readJson(snapFile('local'), null)?.data?.livePages ?? [];
    const snap = await withTimeout(
      Promise.resolve().then(() => puller({ today, livePages, prev, signal: ctrl.signal })),
      timeoutMs,
      source,
      () => ctrl.abort()
    );
    if (!snap || typeof snap !== 'object') throw new Error(`The ${source} pull returned nothing.`);
    // A puller may report failure by returning ok:false instead of throwing (Clarity does
    // when every question fails). Same treatment: keep the old data, record why.
    if (snap.ok === false) {
      const status = snap.status === 'needs-sign-in' ? 'needs-sign-in' : 'failed';
      if (status === 'failed' && slept())
        return { status: writeFailure(source, prev, status, SLEEP_ERROR), slept: true };
      return { status: writeFailure(source, prev, status, plainError(snap.error || `The ${source} pull failed.`)) };
    }
    if (source === 'index') saveOutgoingIndex(prev, snap);
    // Until the first index snapshot exists, the old index table rides along on the Search
    // Console snapshot, so nothing that reads it goes blank in between.
    if (source === 'gsc' && !readJson(snapFile('index'), null) && Array.isArray(prev?.data?.index)) {
      snap.data = { ...snap.data, index: prev.data.index };
    }
    writeJson(snapFile(source), { ...snap, source, error: snap.error ? plainError(snap.error) : null });
    if (source === 'local') recordPlanTicks(prev, snap, today);
    return { status: snap.status || 'fresh' };
  } catch (e) {
    ctrl.abort();
    const status = e?.kind === 'needs-sign-in' ? 'needs-sign-in' : 'failed';
    if (status === 'failed' && slept()) return { status: writeFailure(source, prev, status, SLEEP_ERROR), slept: true };
    return { status: writeFailure(source, prev, status, plainError(e)), timedOut: isHang(e) };
  }
}

// `full` is true when no `only` list was given. Only a full run that tried every source counts
// as "today's run". A source that times out has its connection killed by the abort, so the run
// goes on with the next one.
async function run(names, pullers, timeoutMs, full, afterFull, now, sleptDuring) {
  const startedAt = new Date().toISOString();
  const began = now();
  const today = todayIso();
  progress = { startedAt, finishedAt: null, current: null, queue: names, completed: {} };
  const results = {};
  const hung = new Set();
  const asleep = new Set();
  for (const name of names) {
    progress.current = name;
    const ms = timeoutMs ?? SOURCE_TIMEOUT_MS[name] ?? PULL_TIMEOUT_MS;
    const { status, timedOut, slept } = await pullOne(name, pullers[name], ms, today, sleptDuring);
    results[name] = status;
    if (timedOut) hung.add(name);
    if (slept) asleep.add(name);
    progress.completed[name] = status;
  }
  const finishedAt = new Date().toISOString();
  progress = { ...progress, finishedAt, current: null };
  const complete = full && names.every((n) => results[n] !== undefined && results[n] !== 'skipped');
  // The retry book is kept in memory first, so a state file that cannot be written never makes a
  // retry come round again every tick; the file is a copy.
  const retries = nextRetries(retryBook(), results, now(), began, hung, asleep);
  keepBook(retries, (all) => ({
    ...all,
    startedAt,
    finishedAt,
    full,
    results,
    // The run's own clock (injectable), so "today's run" is judged on the same clock as the schedule.
    lastFullRunAt: complete ? began.toISOString() : (all?.lastFullRunAt ?? null),
    retries,
  }));
  const out = { startedAt, finishedAt, results };
  // Whatever keeps a copy of something the pulls change (the lessons' saved statuses) brings it up
  // to date now; a listener never breaks a refresh.
  for (const fn of runListeners) {
    try {
      Promise.resolve(fn(out)).catch(() => {});
    } catch {
      // ignored
    }
  }
  // Any completed full refresh (the morning schedule or Refresh now) gives the weekly audit its
  // turn: it starts only on a Monday, with the switch on, when no audit has started that day.
  if (complete) {
    try {
      Promise.resolve(afterFull(out)).catch(() => {});
    } catch {
      // the audit hook never breaks a refresh
    }
  }
  return out;
}

// Functions to call after every run (full or not), with {startedAt, finishedAt, results}.
const runListeners = new Set();
export function onRunFinished(fn) {
  runListeners.add(fn);
  return () => runListeners.delete(fn);
}

// Runs the sources in order, one at a time. A second call during a run returns the
// same promise (its `only` is ignored). Passing `pullers` runs only the sources that
// map has. The promise never rejects: a failing source becomes a failed snapshot.
// timeoutMs, when given, is the limit for every source (tests); otherwise each source has its own.
// afterFull runs after a completed full run (tests inject it); by default it is the weekly audit hook.
// now (tests inject it) is the clock the retry schedule is worked out from. sleptDuring (tests inject
// it) says whether the Mac slept between two times; by default the desk's own sleep watch answers.
export function refreshAll({
  only,
  pullers,
  timeoutMs,
  afterFull = () => maybeRunWeeklyAudit(),
  now = () => new Date(),
  sleptDuring = deskSleptDuring,
} = {}) {
  if (flight) return flight;
  const map = pullers ?? DEFAULT_PULLERS;
  const names = ORDER.filter((n) => (!only || only.includes(n)) && typeof map[n] === 'function');
  flight = run(names, map, timeoutMs, !only, afterFull, now, sleptDuring).finally(() => {
    flight = null;
  });
  return flight;
}

// True while a refresh is going (the index-all job waits its turn).
export const refreshRunning = () => flight !== null;

// Share the refresh lock, but a single inspection cannot clear a pending batch retry,
// advance the batch's freshness date or turn a healthy batch red on failure.
export function recheckIndexPage(page, livePages, puller = DEFAULT_PULLERS.index) {
  if (flight) return null;
  const startedAt = new Date().toISOString();
  const prev = readJson(snapFile('index'), null);
  const controller = new AbortController();
  progress = { startedAt, finishedAt: null, current: 'index', queue: ['index'], completed: {} };
  flight = withTimeout(
    Promise.resolve().then(() =>
      puller({
        today: todayIso(),
        livePages,
        prev,
        signal: controller.signal,
        onlyPages: [page],
      })
    ),
    SOURCE_TIMEOUT_MS.index,
    'index',
    () => controller.abort()
  )
    .then((snap) => {
      const row = snap?.data?.pages?.find((r) => r.page === page);
      if (!snap?.ok || !row?.checkedAt || row.checkedAt < startedAt)
        throw new Error(snap?.error || 'Search Console did not return a fresh answer for this URL.');
      const next = prev
        ? {
            ...prev,
            through: snap.through,
            data: { ...snap.data, checkedThisRun: prev.data?.checkedThisRun },
          }
        : snap;
      writeJson(snapFile('index'), next);
      progress.completed.index = 'fresh';
      return { results: {}, row, note: snap.error ? plainError(snap.error) : null };
    })
    .catch((e) => {
      progress.completed.index = 'failed';
      return { results: {}, error: plainError(e) };
    })
    .finally(() => {
      progress = { ...progress, current: null, finishedAt: new Date().toISOString() };
      flight = null;
    });
  return flight;
}

// ------------------------------------------------------------------ freshness

const ageHoursOf = (iso, now) => {
  const t = Date.parse(iso ?? '');
  return Number.isFinite(t) ? Math.round(((now - t) / HOUR_MS) * 10) / 10 : null;
};

// One entry per source: {source, status, pulledAt, through, error, ageHours, paused}.
// status: fresh | stale | failed | needs-sign-in | never. A fresh snapshot becomes
// stale once it is older than STALE_HOURS.
// `snapshots` ({source: snapshot}) lets a caller that already holds them avoid reading the files again.
export function sourceStatus({ now = Date.now(), snapshots } = {}) {
  const read = (source) => (snapshots ? (snapshots[source] ?? null) : readJson(snapFile(source), null));
  const out = ORDER.map((source) => {
    const snap = read(source);
    if (!snap) return { source, status: 'never', pulledAt: null, through: null, error: null, ageHours: null };
    const ageHours = ageHoursOf(snap.pulledAt, now);
    let status = snap.status || (snap.ok === false ? 'failed' : 'fresh');
    if (status === 'fresh' && (ageHours === null || ageHours > STALE_HOURS)) status = 'stale';
    return {
      source,
      status,
      pulledAt: snap.pulledAt ?? null,
      through: snap.through ?? null,
      // Older snapshots may hold a raw error with a stack or a stderr tail: one plain sentence.
      error: snap.error ? plainError(snap.error) : null,
      ageHours,
      ...(snap.failedAt ? { failedAt: snap.failedAt } : {}),
    };
  });

  // DataForSEO has no puller here; its freshness is the date of the last citation-check line.
  const aeo = read('local')?.data?.aeo ?? [];
  const date = aeo.length ? String(aeo[aeo.length - 1]?.date ?? '') : '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const pulledAt = `${date}T00:00:00.000Z`;
    const ageHours = ageHoursOf(pulledAt, now);
    out.push({
      source: 'dfs',
      status: ageHours !== null && ageHours > DFS_STALE_DAYS * 24 ? 'stale' : 'fresh',
      pulledAt,
      through: date,
      error: null,
      ageHours,
    });
  } else {
    out.push({ source: 'dfs', status: 'never', pulledAt: null, through: null, error: null, ageHours: null });
  }
  // Every row says whether the desk is paused (the switch in Settings), so any page can show it,
  // and when a failed pull will be tried again (null when none is waiting or the desk is paused).
  const paused = isPaused();
  const retries = retryBook();
  return out.map((r) => ({
    ...r,
    paused,
    retryAt: !paused && r.status === 'failed' ? (retries[r.source]?.nextAt ?? null) : null,
  }));
}

// Starts a background refresh of whatever needs one and returns at once with the
// source names it asked for (an empty list when nothing needed it or a run is going).
// Local is redone when it is a couple of minutes old. The others only when stale or
// never pulled; one that failed is retried only after STALE_HOURS, so opening the page
// never hammers a rate limited or signed-out source.
export function ensureFresh({ pullers, now = Date.now() } = {}) {
  if (flight || isPaused()) return [];
  const names = [];
  for (const s of sourceStatus({ now })) {
    if (s.source === 'dfs') continue;
    const retryAge = ageHoursOf(s.failedAt, now);
    const failed = s.status === 'failed' || s.status === 'needs-sign-in';
    if (s.source === 'local') {
      if (failed) {
        const sinceFail = now - Date.parse(s.failedAt ?? '');
        if (!(sinceFail <= LOCAL_RETRY_MIN * 60000)) names.push('local');
      } else {
        const ageMs = now - Date.parse(s.pulledAt ?? '');
        if (s.status !== 'fresh' || !(ageMs <= LOCAL_MAX_AGE_MIN * 60000)) names.push('local');
      }
    } else if (s.status === 'never' || s.status === 'stale') {
      names.push(s.source);
    } else if (failed && (retryAge === null || retryAge > STALE_HOURS)) {
      names.push(s.source);
    }
  }
  if (!names.length) return [];
  refreshAll({ only: names, pullers }).catch(() => {});
  return names;
}

// ------------------------------------------------------------------ pause switch

// The desk is paused when the founder turned the switch on in Settings. A paused desk starts no
// refresh by itself (the morning schedule and the stale check on a page load); "Refresh now" still works.
export const isPaused = () => readJson('state/settings.json', null)?.paused === true;

// ------------------------------------------------------------------ retries

const localDay = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// The retry book, kept in memory as the truth and written to state/refresh.json as a copy. The copy
// is read again only when it holds something other than what the desk last read or wrote there (it
// was changed from outside, or another data folder is in use), so a write that failed is never undone
// by reading the old file back.
let mem = null; // {dir, synced: the file's retries as text when last in step, retries}

function retryBook() {
  const fromFile = readJson(STATE_FILE, null)?.retries;
  const retries = fromFile && typeof fromFile === 'object' && !Array.isArray(fromFile) ? fromFile : {};
  const text = JSON.stringify(retries);
  if (!mem || mem.dir !== dataDir() || mem.synced !== text) mem = { dir: dataDir(), synced: text, retries };
  return mem.retries;
}

// Keeps `retries` as the book, then writes the state file through `build(previousState)`. A failed
// write leaves the book in memory, ahead of the file.
function keepBook(retries, build) {
  retryBook();
  mem.retries = retries;
  try {
    writeJson(STATE_FILE, build(readJson(STATE_FILE, null) ?? {}));
    mem.synced = JSON.stringify(retries);
  } catch {
    // The book in memory still holds the count, so the retry does not come round again.
  }
}

// The retry book after a run: state/refresh.json keeps retries: {source: {day, count, nextAt}}, where
// count is how many retries that source has had on `day` (a local day) and nextAt is when the next
// one is due (null when none is waiting). A failed pull waits RETRY_AFTER_MS for its next try, while
// the day's count is under the source's cap (retryCap). A source that pulled fine (or needs the founder to
// sign in, which waiting does not fix) loses its entry; a source the run did not pull keeps its own.
//
// `began` is when the run started: the attempt counts for that day even when it fails after midnight,
// so a retry that starts before midnight never earns an extra one. nextAt is counted from `now`, the end.
// `hung` names the sources that failed without any answer; a source in HANG_RETRY then gets that cap
// and wait instead, and its entry says hung: true so dueRetries applies the same cap. `slept` names the
// sources whose pull the Mac's sleep cut short: they get SLEEP_RETRY's cap and wait (slept: true), ahead
// of any hang rule.
export function nextRetries(prev, results, now = new Date(), began = now, hung = new Set(), slept = new Set()) {
  const out = { ...(prev && typeof prev === 'object' && !Array.isArray(prev) ? prev : {}) };
  const day = localDay(began);
  for (const [source, status] of Object.entries(results ?? {})) {
    const onSleep = slept.has(source);
    const onHang = !onSleep && hung.has(source) && Boolean(HANG_RETRY[source]);
    const cap = retryCap(source, onHang, onSleep);
    if (status !== 'failed' || cap === 0) {
      delete out[source];
      continue;
    }
    const had = out[source];
    const count = had?.day === day ? Number(had.count) || 0 : 0;
    const wait = onSleep ? SLEEP_RETRY.afterMs : onHang ? HANG_RETRY[source].afterMs : RETRY_AFTER_MS;
    out[source] = {
      day,
      count,
      nextAt: count < cap ? new Date(now.getTime() + wait).toISOString() : null,
      ...(onHang ? { hung: true } : {}),
      ...(onSleep ? { slept: true } : {}),
    };
  }
  return out;
}

// The sources whose retry is due at `now` and still allowed today.
export function dueRetries({ now = new Date(), pullers } = {}) {
  const book = retryBook();
  const day = localDay(now);
  const map = pullers ?? DEFAULT_PULLERS;
  return ORDER.filter((source) => {
    const r = book[source];
    if (!r?.nextAt || typeof map[source] !== 'function') return false;
    if (!(Date.parse(r.nextAt) <= now.getTime())) return false;
    return (r.day === day ? Number(r.count) || 0 : 0) < retryCap(source, r.hung === true, r.slept === true);
  });
}

// Starts the retries that are due (one background run for all of them) and returns their names.
// Nothing starts while a run is going or while the desk is paused. The attempt is counted before it
// starts, so a crash cannot make it free.
export function retryFailed({ pullers, now = () => new Date() } = {}) {
  if (flight || isPaused()) return [];
  const t = now();
  const names = dueRetries({ now: t, pullers });
  if (!names.length) return [];
  const retries = { ...retryBook() };
  const day = localDay(t);
  for (const source of names) {
    const r = retries[source];
    retries[source] = { day, count: (r?.day === day ? Number(r.count) || 0 : 0) + 1, nextAt: null };
  }
  // Counted in memory even when the file cannot be written, so a crash or a full disk never makes
  // the same retry due again.
  keepBook(retries, (state) => ({ ...state, retries }));
  refreshAll({ only: names, pullers, now }).catch(() => {});
  return names;
}

// ------------------------------------------------------------------ daily schedule

// True at the first check at or after the daily hour (local time) when no full run has
// completed today, so a Mac asleep at 06:00 still runs when it wakes.
export function shouldRunDaily(now, lastFullRunAt) {
  if (now.getHours() < DAILY_HOUR) return false;
  if (!lastFullRunAt) return true;
  const last = new Date(lastFullRunAt);
  return Number.isNaN(last.getTime()) || localDay(last) !== localDay(now);
}

// A tick that fires more than WAKE_LATE_MS later than its interval means the Mac was asleep.
export const wokeUp = (lastMs, nowMs, intervalMs) => nowMs - lastMs > intervalMs + WAKE_LATE_MS;

// One check of the schedule. The morning run goes first; otherwise a tick that woke the Mac brings
// stale sources up to date (ensureFresh), and a due retry runs. Nothing starts during a run or
// while the desk is paused. `now` is injectable, so tests need no real time.
export function makeTick({ pullers, intervalMs = SCHEDULE_CHECK_MS, now = () => new Date() } = {}) {
  let lastAt = now().getTime();
  return () => {
    const t = now();
    const woke = wokeUp(lastAt, t.getTime(), intervalMs);
    lastAt = t.getTime();
    if (flight || isPaused()) return;
    const last = readJson(STATE_FILE, null)?.lastFullRunAt ?? null;
    // The weekly audit follows any completed full refresh (see run), this one included.
    if (shouldRunDaily(t, last)) {
      refreshAll({ pullers, now }).catch(() => {});
      return;
    }
    if (woke && ensureFresh({ pullers, now: t.getTime() }).length) return;
    retryFailed({ pullers, now });
  };
}

// Checks every ten minutes (and once straight away). Returns a function that stops it.
export function startSchedule({ pullers, intervalMs = SCHEDULE_CHECK_MS, now = () => new Date() } = {}) {
  const tick = makeTick({ pullers, intervalMs, now });
  tick();
  const timer = setInterval(tick, intervalMs);
  timer.unref();
  return () => clearInterval(timer);
}
