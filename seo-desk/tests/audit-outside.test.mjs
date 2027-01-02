import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Links from our pages to other sites. Everything is synthetic: an injected fetch, no network.

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-outside-'));
process.env.SEO_DESK_DATA = path.join(root, 'data');
fs.mkdirSync(process.env.SEO_DESK_DATA, { recursive: true });
after(() => fs.rmSync(root, { recursive: true, force: true }));

const { isOutsideUrl, outsideTargetOf, checkOutsideLink, checkOutsideLinks } = await import('../lib/audit/outside.mjs');
const { runAudit, runAuditJob, compareAudits } = await import('../lib/audit/run.mjs');
const { JOBS, createJobs } = await import('../lib/jobs.mjs');
const { writeJson } = await import('../lib/store.mjs');

const answer = (status, headers = {}) => new Response(null, { status, headers });
const FAST = { pauseMs: 0, timeoutMs: 200 };

// fetch that answers from a {url: status | fn} table and remembers every call.
function outsideFetch(table = {}, fallback = 200) {
  const calls = [];
  const fetchImpl = async (url, opts) => {
    calls.push({ url, ...opts });
    const v = table[url] ?? fallback;
    return typeof v === 'function' ? v(url, opts) : answer(v);
  };
  return { fetchImpl, calls };
}

test('only public web addresses on other sites are ever asked about', () => {
  for (const ok of ['https://www.cms.gov/a', 'http://example.org/b?x=1', 'https://example.org:443/']) {
    assert.ok(isOutsideUrl(ok), ok);
  }
  for (const no of [
    'https://simplescheduleai.com/blog',
    'https://www.simplescheduleai.com/x',
    'http://localhost/x',
    'http://app.localhost/x',
    'http://127.0.0.1/x',
    'http://2130706433/x',
    'http://0x7f.1/x',
    'http://192.168.1.1/x',
    'http://[::1]/x',
    'http://printer.local/x',
    'http://db.internal/x',
    'http://intranet/x',
    'https://user:pw@example.org/x',
    'https://example.org:8443/x',
    'ftp://example.org/x',
    'mailto:a@example.org',
    'not a url',
    '',
    null,
  ]) {
    assert.ok(!isOutsideUrl(no), String(no));
  }
});

test('a share button that carries our own address is not a source link, and the part after # is dropped', () => {
  assert.equal(outsideTargetOf('https://www.linkedin.com/shareArticle?url=https://simplescheduleai.com/blog/a'), null);
  assert.equal(outsideTargetOf('https://x.com/intent/tweet?url=https%3A%2F%2Fsimplescheduleai.com%2Fblog%2Fa'), null);
  assert.equal(outsideTargetOf('https://example.org/law?id=5#part-2'), 'https://example.org/law?id=5');
  assert.equal(outsideTargetOf('https://simplescheduleai.com/blog/a'), null);
});

test('a link is gone only when the site says not found twice', async () => {
  for (const status of [404, 410]) {
    const f = outsideFetch({ 'https://example.org/a': status });
    const r = await checkOutsideLink('https://example.org/a', { fetchImpl: f.fetchImpl, ...FAST });
    assert.deepEqual([r.state, r.status], ['gone', status]);
    assert.equal(f.calls.length, 2);
  }
  let n = 0;
  const once = outsideFetch({ 'https://example.org/a': () => answer(n++ ? 200 : 404) });
  assert.equal((await checkOutsideLink('https://example.org/a', { fetchImpl: once.fetchImpl, ...FAST })).state, 'ok');
});

test('a site that blocks robots, has an error or does not answer is never called gone', async () => {
  for (const status of [401, 403, 429, 451, 500, 503, 999]) {
    const f = outsideFetch({
      'https://example.org/a': () => ({ status, headers: new Headers(), body: null }),
    });
    const r = await checkOutsideLink('https://example.org/a', { fetchImpl: f.fetchImpl, ...FAST });
    assert.equal(r.state, 'unsure', String(status));
  }
  const down = await checkOutsideLink('https://example.org/a', {
    fetchImpl: async () => {
      throw new TypeError('fetch failed');
    },
    ...FAST,
  });
  assert.equal(down.state, 'unsure');
  const hang = await checkOutsideLink('https://example.org/a', {
    fetchImpl: () => new Promise(() => {}),
    pauseMs: 0,
    timeoutMs: 30,
  });
  assert.equal(hang.state, 'unsure');
});

test('redirects are followed by hand, and never to a private address', async () => {
  const to = (location) => () => answer(301, { location });
  const f = outsideFetch({
    'https://example.org/old': to('/new'),
    'https://example.org/lost': to('https://example.org/none'),
    'https://example.org/none': 404,
    'https://example.org/trap': to('http://127.0.0.1:8766/api/refresh'),
    'https://example.org/loop': to('https://example.org/loop'),
  });
  const state = async (p) =>
    (await checkOutsideLink(`https://example.org${p}`, { fetchImpl: f.fetchImpl, ...FAST })).state;
  assert.equal(await state('/old'), 'ok');
  assert.equal(await state('/lost'), 'gone');
  assert.equal(await state('/trap'), 'unsure');
  assert.equal(await state('/loop'), 'unsure');
  assert.ok(!f.calls.some((c) => c.url.includes('127.0.0.1')));
  assert.ok(f.calls.every((c) => c.redirect === 'manual'));
});

test('other sites are not told who is asking', async () => {
  const f = outsideFetch();
  await checkOutsideLink('https://example.org/a', { fetchImpl: f.fetchImpl, ...FAST });
  assert.doesNotMatch(JSON.stringify(f.calls[0].headers), /ssai|simpleschedule|seo.?desk|@/i);
});

test('each address is asked once, one at a time per site, and a silent site is not asked again and again', async () => {
  const open = new Map();
  let most = 0;
  const asked = [];
  const r = await checkOutsideLinks(
    [
      'https://a.org/1',
      'https://a.org/2',
      'https://a.org/1',
      'https://down.org/1',
      'https://down.org/2',
      'https://b.org/1',
    ],
    {
      ...FAST,
      fetchImpl: async (url) => {
        const host = new URL(url).hostname;
        asked.push(url);
        open.set(host, (open.get(host) ?? 0) + 1);
        most = Math.max(most, open.get(host));
        await new Promise((res) => setTimeout(res, 5));
        open.set(host, open.get(host) - 1);
        if (host === 'down.org') throw new TypeError('fetch failed');
        return answer(200);
      },
    }
  );
  assert.equal(most, 1);
  assert.equal(asked.filter((u) => u === 'https://a.org/1').length, 1);
  assert.equal(asked.filter((u) => u.includes('down.org')).length, 1);
  assert.equal(r.results.get('https://down.org/2').state, 'unsure');
  assert.equal(r.results.size, 5);
  assert.equal(r.complete, true);
});

test('a stop request ends the outside check and marks it unfinished', async () => {
  const stop = new AbortController();
  const r = await checkOutsideLinks(['https://a.org/1', 'https://a.org/2', 'https://a.org/3'], {
    ...FAST,
    signal: stop.signal,
    fetchImpl: async () => {
      stop.abort();
      return answer(200);
    },
  });
  assert.equal(r.complete, false);
  assert.ok(r.results.size < 3);
});

// ---------------------------------------------------------------- inside the audit

const page = (links) =>
  new Response(
    `<!doctype html><html lang="en"><head><title>A page</title></head><body><main><h1>Hi</h1>${links
      .map((u) => `<a href="${u}">source</a>`)
      .join(' ')}</main></body></html>`,
    { status: 200, headers: { 'content-type': 'text/html' } }
  );
const site = (links) => async (url) =>
  url === 'http://simplescheduleai.com/' ? answer(301, { location: 'https://simplescheduleai.com/' }) : page(links);
const LINKS = ['https://example.org/gone', 'https://example.org/blocked', 'https://example.org/fine'];
const table = { 'https://example.org/gone': 404, 'https://example.org/blocked': 403 };

test('the audit names the page and the dead address, and counts what it could not read', async () => {
  const r = await runAudit({
    pages: ['/blog/a'],
    fetchImpl: site(LINKS),
    outsideFetch: outsideFetch(table).fetchImpl,
    ...FAST,
  });
  const issue = r.issues.find((i) => i.id === 'outside-link-gone');
  assert.deepEqual(
    issue.pages.map((p) => p.page),
    ['/blog/a']
  );
  assert.match(issue.pages[0].detail, /example\.org\/gone/);
  assert.doesNotMatch(issue.pages[0].detail, /blocked|fine/);
  assert.equal(issue.editsPage, false);
  assert.deepEqual(r.outside, { checked: 3, gone: 1, unsure: 1 });
  assert.ok(r.checksRun.includes('outside-link-gone'));
});

test('without the outside check nothing outside is asked and the check does not claim to have run', async () => {
  const r = await runAudit({ pages: ['/blog/a'], fetchImpl: site(LINKS), ...FAST });
  assert.ok(!r.checksRun.includes('outside-link-gone'));
  assert.equal(r.outside, null);
  const before = await runAudit({
    pages: ['/blog/a'],
    fetchImpl: site(LINKS),
    outsideFetch: outsideFetch(table).fetchImpl,
    ...FAST,
  });
  assert.ok(!compareAudits(before, r).fixed.some((i) => i.id === 'outside-link-gone'));
});

test('the audit job passes the outside check through and the desk runner turns it on', async () => {
  writeJson('snap/local.json', { data: { livePages: [{ page: '/blog/a' }] } });
  const f = outsideFetch(table);
  const out = await runAuditJob({ fetchImpl: site(LINKS), outsideFetch: f.fetchImpl, ...FAST });
  assert.equal(out.ok, true);
  assert.ok(f.calls.length >= 3);

  let given;
  const jobs = createJobs({
    auditRun: async (o) => {
      given = o;
      return { ok: true, note: 'done' };
    },
    afterJob: async () => {},
  });
  jobs.start('audit');
  await new Promise((res) => setTimeout(res, 20));
  assert.equal(typeof given.outsideFetch, 'function');
  assert.match(JOBS.find((j) => j.key === 'audit').description, /other sites/);
});
