// Index checks: asks Search Console whether each live page is on Google. Its own source, so a
// slow inspection never holds up the performance pulls.
//
// Each run inspects at most INDEX_PER_RUN pages: those not on Google, those never checked, and then the
// ones checked longest ago. It carries every earlier result forward with the time it was checked.
// So the whole site is covered over a few mornings, and the job "Check every page on Google
// now" runs this again and again until every page has a fresh answer.

import { openServer, McpError } from '../mcp-client.mjs';
import { pathOf } from '../../../scripts/lib/gsc-diagnose-core.mjs';
import { GSC_SITE_URL, normIndex } from './gsc.mjs';
import { plainError } from '../text.mjs';

export const INDEX_PER_RUN = 40;
// Pages per Search Console call. Ten took 73 seconds on a good day (16 November 2026) and ran past the
// call's 3 minute limit on two slow mornings, so a run checked nothing. Three keep each call well inside.
export const INDEX_BATCH = 3;
const CHUNK = INDEX_BATCH;
// The engine stops the source at 15 minutes; the puller stops starting new batches a little
// before that, so what it checked is saved instead of thrown away.
export const INDEX_DEADLINE_MS = 12 * 60 * 1000;
const QUOTA_RE = /quota|rate.?limit|\b429\b|resource.?exhausted/i;

const urlFor = (page) => GSC_SITE_URL.replace(/\/$/, '') + (page.startsWith('/') ? page : `/${page}`);

// pathOf (shared with the scripts) turns the home page path '/' into '', which a filter would then
// drop. Here the home page stays '/'; only an empty value stays empty.
export const pagePathOf = (p) => {
  const raw = String(p ?? '').trim();
  return pathOf(raw) || (raw ? '/' : '');
};

// The day of the oldest answer among the pages that have one, 'YYYY-MM-DD', or null.
export function oldestAnswerDay(rows) {
  const at = (rows ?? [])
    .map((r) => r?.checkedAt)
    .filter(Boolean)
    .sort();
  return at.length ? String(at[0]).slice(0, 10) : null;
}

// The pages to check next: never checked first, then the oldest check, then by path. Pages last seen as
// not on Google come before all of them and take half the run at most: the week asks the founder to act on
// that answer, so it must not be days old (28 December 2026: Google had indexed a page two hours after the
// check, and the desk still asked for it two days later).
export function pickPages(livePaths, rows, cap = INDEX_PER_RUN) {
  const at = new Map((rows ?? []).map((r) => [r.page, r.checkedAt ?? '']));
  const missing = new Set((rows ?? []).filter((r) => r.verdict === 'not-indexed').map((r) => r.page));
  const inTurn = [...livePaths].sort((a, b) => (at.get(a) ?? '').localeCompare(at.get(b) ?? '') || a.localeCompare(b));
  const again = inTurn.filter((p) => missing.has(p)).slice(0, Math.ceil(cap / 2));
  return [...again, ...inTurn.filter((p) => !again.includes(p))].slice(0, cap);
}

const notChecked = (page) => ({
  page,
  verdict: 'unknown',
  reason: 'Not checked yet',
  lastCrawl: null,
  checkedAt: null,
});

// URL inspection examines exact URLs, unlike the normalized paths used for ranking statistics.
// Never fold a trailing-slash answer into a no-slash request (or vice versa).
const exactResults = (response) =>
  new Map(
    (Array.isArray(response?.results) ? response.results : []).map((r) => [String(r.url ?? r.page_url ?? ''), r])
  );
const exactInspection = (responses, url) =>
  normIndex({ ...(responses.get(url) ?? { error: 'No result returned' }), url });

// {today, livePages, prev, seed?, seedCheckedAt?, session?, signal?, cap?, deadlineMs?, onlyPages?} -> snapshot.
// prev: the last index snapshot. seed: the old Search Console index table, used once when there
// is no index snapshot yet. A sign-in error propagates; a quota or other error keeps what this run
// checked. A run that checked nothing at all is a failure (the engine then keeps the old data).
export async function pullIndex({
  today,
  livePages = [],
  prev = null,
  seed = null,
  seedCheckedAt = null,
  session,
  signal,
  cap = INDEX_PER_RUN,
  onlyPages = null,
  deadlineMs = INDEX_DEADLINE_MS,
  open = openServer,
} = {}) {
  const started = Date.now();
  const live = [
    ...new Set((livePages ?? []).map((p) => pagePathOf(typeof p === 'string' ? p : p?.page)).filter(Boolean)),
  ];
  if (!live.length) throw new McpError('The live page list is empty, so there is nothing to check.');

  const earlier = Array.isArray(prev?.data?.pages)
    ? prev.data.pages
    : (seed ?? []).map((r) => ({ ...r, page: pagePathOf(r.page), checkedAt: r.checkedAt ?? seedCheckedAt ?? null }));
  const byPage = new Map(earlier.map((r) => [r.page, r]));
  const targets = onlyPages === null ? null : [...new Set(onlyPages.map(pagePathOf))];
  if (targets && (!targets.length || targets.some((page) => !live.includes(page))))
    throw new McpError('Only live page paths can be rechecked.');
  const todo = targets ?? pickPages(live, earlier, cap);

  const own = !session;
  const s = session || (await open('google-search-console', { signal }));
  const fresh = new Map();
  let error = null;
  try {
    for (let i = 0; i < todo.length; i += CHUNK) {
      if (signal?.aborted) {
        error = 'The check was stopped before it finished.';
        break;
      }
      if (Date.now() - started > deadlineMs) {
        error = `Stopped after ${fresh.size} pages to stay inside the time limit. The rest are checked next time.`;
        break;
      }
      const chunk = todo.slice(i, i + CHUNK);
      try {
        const res = await s.call('batch_url_inspection', {
          site_url: GSC_SITE_URL,
          urls: chunk.map(urlFor).join('\n'),
        });
        const byUrl = exactResults(res);
        const primaryRows = chunk.map((page) => ({
          page,
          url: urlFor(page),
          row: exactInspection(byUrl, urlFor(page)),
        }));
        // The same article may be indexed under its slash URL even though the preferred URL
        // says "Crawled - currently not indexed". Check only negative non-home results.
        const candidates = primaryRows.filter(({ page, row }) => page !== '/' && row.verdict === 'not-indexed');
        let alternatives = new Map();
        let alternateError = null;
        if (candidates.length) {
          try {
            if (signal?.aborted || Date.now() - started > deadlineMs)
              throw new Error('The check was stopped before the trailing-slash inspection.');
            alternatives = exactResults(
              await s.call('batch_url_inspection', {
                site_url: GSC_SITE_URL,
                urls: candidates.map(({ url }) => `${url}/`).join('\n'),
              })
            );
          } catch (e) {
            if (e instanceof McpError && e.kind === 'needs-sign-in' && !QUOTA_RE.test(e.message)) throw e;
            alternateError = String(e?.message ?? e);
          }
        }
        const at = new Date().toISOString();
        for (const { page, url, row } of primaryRows) {
          const base = { ...row, page, checkedAt: at, primaryUrl: url };
          if (row.verdict === 'indexed') {
            fresh.set(page, { ...base, indexedUrl: url });
            continue;
          }
          if (page === '/' || row.verdict !== 'not-indexed') {
            fresh.set(page, base);
            continue;
          }
          const alternateUrl = `${url}/`;
          const alternate = exactInspection(alternatives, alternateUrl);
          const evidence = {
            ...base,
            primaryVerdict: row.verdict,
            primaryReason: row.reason,
            alternateUrl,
            alternateVerdict: alternate.verdict,
            alternateReason: alternate.reason,
          };
          if (alternate.verdict === 'indexed') {
            fresh.set(page, {
              ...evidence,
              verdict: 'indexed',
              indexedUrl: alternateUrl,
              lastCrawl: alternate.lastCrawl,
              reason:
                'Indexed under trailing-slash URL; preferred non-slash URL is not indexed. Check canonical and redirect consistency.',
            });
          } else if (alternate.verdict === 'not-indexed') {
            fresh.set(page, evidence);
          } else {
            // An unverified alternate cannot prove that the article dropped out of Google.
            fresh.set(page, {
              ...evidence,
              verdict: 'unknown',
              reason:
                'Preferred URL is not indexed; trailing-slash URL not confirmed. Recheck before treating this as an indexing problem.',
            });
          }
        }
        if (alternateError) {
          error = QUOTA_RE.test(alternateError)
            ? `Search Console said its daily inspection quota is used up after ${fresh.size} pages. The rest are checked next time.`
            : `Search Console stopped answering after ${fresh.size} pages: ${plainError(alternateError)}`;
          break;
        }
      } catch (e) {
        if (e instanceof McpError && e.kind === 'needs-sign-in' && !QUOTA_RE.test(e.message)) throw e;
        error = QUOTA_RE.test(String(e?.message))
          ? `Search Console said its daily inspection quota is used up after ${fresh.size} pages. The rest are checked next time.`
          : `Search Console stopped answering after ${fresh.size} pages: ${plainError(e)}`;
        break;
      }
    }
  } finally {
    if (own) s.close();
  }

  if (!fresh.size && todo.length) {
    return { source: 'index', ok: false, status: 'failed', pulledAt: null, through: null, error, data: {} };
  }
  const pages = live.map((page) => fresh.get(page) ?? byPage.get(page) ?? notChecked(page));
  // "Data through" is the day of the oldest answer: every answer shown is at least that recent. A
  // run that stopped early keeps its reason in `error`, so the source line never reads clean.
  return {
    source: 'index',
    ok: true,
    status: 'fresh',
    pulledAt: new Date().toISOString(),
    through: oldestAnswerDay(pages) ?? today,
    error,
    data: {
      pages,
      live: live.length,
      checked: pages.filter((r) => r.checkedAt).length,
      checkedThisRun: fresh.size,
      cap,
    },
  };
}
