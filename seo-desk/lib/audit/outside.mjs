// Links from our pages to other sites: does the page they point at still exist?
//
// crawl.mjs only ever asks our own site. This file is the one place that asks other sites, and only
// about addresses our live pages link to. A link is called gone only when the site itself says "not
// found" (404 or 410) twice. A site that blocks robots, has an error or does not answer proves
// nothing, so it is counted as unsure and never reported as broken.

import { SITE_HOST } from './crawl.mjs';

export const OUTSIDE_TIMEOUT_MS = 12000;
export const OUTSIDE_PAUSE_MS = 300;
export const OUTSIDE_AT_ONCE = 8;
const MAX_HOPS = 5;
// Says what it is without saying who asks.
const HEADERS = { 'user-agent': 'Mozilla/5.0 (compatible; link-check/1.0)', accept: 'text/html,*/*;q=0.8' };
const PRIVATE_ENDING = /\.(localhost|local|internal|lan|home|test|invalid|arpa)$/;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// True for a public web address on another site. Numbers as a host (any way of writing an IP), names
// without a dot, private endings, other ports and addresses with a login are never asked.
export function isOutsideUrl(value) {
  let u;
  try {
    u = new URL(String(value));
  } catch {
    return false;
  }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.port) return false;
  const host = u.hostname.toLowerCase().replace(/\.$/, '');
  if (host === SITE_HOST || host.endsWith(`.${SITE_HOST}`)) return false;
  return /\.[a-z][a-z0-9-]*$/.test(host) && !PRIVATE_ENDING.test(host);
}

// The address to ask for a link, without its #part; null when it is not a source on another site.
// A share button carries our own address in its query, so it is left out.
export function outsideTargetOf(href) {
  if (!isOutsideUrl(href)) return null;
  const u = new URL(href);
  u.hash = '';
  return u.search.toLowerCase().includes(SITE_HOST) ? null : u.href;
}

function withDeadline(promise, ms) {
  let timer;
  const late = new Promise((_, no) => {
    timer = setTimeout(() => no(new Error('timeout')), ms);
  });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

// The final answer code after at most MAX_HOPS redirects; 0 when there is none to trust.
async function finalStatus(url, { fetchImpl, timeoutMs }) {
  let current = url;
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    const res = await withDeadline(
      fetchImpl(current, { redirect: 'manual', headers: HEADERS, signal: AbortSignal.timeout(timeoutMs) }),
      timeoutMs
    );
    res.body?.cancel?.().catch(() => {});
    const location = res.status >= 300 && res.status < 400 ? res.headers.get('location') : null;
    if (!location) return res.status;
    current = new URL(location, current).href;
    if (!isOutsideUrl(current)) return 0;
  }
  return 0;
}

const isGone = (status) => status === 404 || status === 410;

// {state: 'ok' | 'gone' | 'unsure', status, answered}. Never throws.
export async function checkOutsideLink(
  url,
  { fetchImpl = fetch, timeoutMs = OUTSIDE_TIMEOUT_MS, pauseMs = OUTSIDE_PAUSE_MS } = {}
) {
  if (!isOutsideUrl(url)) return { state: 'unsure', status: 0, answered: false };
  try {
    let status = await finalStatus(url, { fetchImpl, timeoutMs });
    if (isGone(status)) {
      await wait(pauseMs);
      status = await finalStatus(url, { fetchImpl, timeoutMs });
    }
    const state = isGone(status) ? 'gone' : status >= 200 && status < 300 ? 'ok' : 'unsure';
    return { state, status, answered: true };
  } catch {
    return { state: 'unsure', status: 0, answered: false };
  }
}

// Asks about every address once: several sites at a time, one request at a time per site. When a site
// does not answer at all, its other addresses are marked unsure without asking.
// Returns {results: Map(address -> {state, status}), complete}.
export async function checkOutsideLinks(
  urls,
  {
    fetchImpl = fetch,
    timeoutMs = OUTSIDE_TIMEOUT_MS,
    pauseMs = OUTSIDE_PAUSE_MS,
    signal,
    atOnce = OUTSIDE_AT_ONCE,
    onProgress = () => {},
  } = {}
) {
  const all = [...new Set(urls)];
  const bySite = new Map();
  for (const u of all) {
    const host = new URL(u).hostname;
    if (!bySite.has(host)) bySite.set(host, []);
    bySite.get(host).push(u);
  }
  const sites = [...bySite.values()];
  const results = new Map();
  const worker = async () => {
    for (let list = sites.shift(); list; list = sites.shift()) {
      let silent = false;
      for (const u of list) {
        if (signal?.aborted) return;
        const r = silent
          ? { state: 'unsure', status: 0, answered: false }
          : await checkOutsideLink(u, { fetchImpl, timeoutMs, pauseMs });
        if (!r.answered) silent = true;
        results.set(u, { state: r.state, status: r.status });
        onProgress({ done: results.size, total: all.length });
        if (!silent) await wait(pauseMs);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(atOnce, sites.length) }, worker));
  return { results, complete: results.size === all.length };
}
