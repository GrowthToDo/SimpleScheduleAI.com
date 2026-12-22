import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { installDocument, fakeH, textOf, walk } from './helpers/fake-dom.mjs';

// Google's AI Overviews and AI Mode numbers: the Search Analytics API with scope generativeAi, read
// with the Search Console sign-in the connection keeps, carried on the Search Console snapshot, put
// into the AI visibility reply and drawn as one section. Every number and secret here is invented.

process.env.SEO_DESK_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-google-ai-'));

const ai = await import('../lib/sources/gsc-ai.mjs');
const { McpError } = await import('../lib/mcp-client.mjs');
const { readJson } = await import('../lib/store.mjs');
const aiView = await import('../static/views/ai.js');

const NOW = Date.parse('2026-12-22T12:00:00Z');
const TOKEN = {
  token: 'invented-old-access',
  refresh_token: 'invented-refresh',
  client_id: 'invented-client',
  client_secret: 'invented-secret',
  token_uri: 'https://oauth2.googleapis.com/token',
  expiry: '2026-12-22T07:00:00Z',
};

const reply = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

// A fake fetch: the token address answers `tokenReply`; Search Console answers from `answer(body)`.
function fakeFetch({ tokenReply = reply(200, { access_token: 'invented-new-access' }), answer } = {}) {
  const calls = [];
  const fn = async (url, init = {}) => {
    calls.push({ url, init });
    if (url.startsWith('https://oauth2.googleapis.com/')) return tokenReply;
    return answer(JSON.parse(init.body), url, init);
  };
  fn.calls = calls;
  return fn;
}

// ---------------------------------------------------------------- the sign-in

test('tokenFile: the connection config folder, or GSC_CONFIG_DIR when set', () => {
  assert.equal(
    ai.tokenFile({}, 'darwin', '/Users/x'),
    path.join('/Users/x', 'Library', 'Application Support', 'mcp-gsc', 'token.json')
  );
  assert.equal(ai.tokenFile({ GSC_CONFIG_DIR: '/cfg' }, 'darwin', '/Users/x'), path.join('/cfg', 'token.json'));
  assert.equal(ai.tokenFile({}, 'linux', '/home/x'), path.join('/home/x', '.config', 'mcp-gsc', 'token.json'));
});

test('accessToken uses the stored token while it has time left, without asking Google', async () => {
  const f = fakeFetch();
  const t = await ai.accessToken({
    readToken: () => ({ ...TOKEN, expiry: '2026-12-22T13:00:00Z' }),
    fetchFn: f,
    now: NOW,
  });
  assert.equal(t, 'invented-old-access');
  assert.equal(f.calls.length, 0);
});

test('accessToken refreshes an expired token in memory, at Google only', async () => {
  const f = fakeFetch();
  const t = await ai.accessToken({ readToken: () => TOKEN, fetchFn: f, now: NOW });
  assert.equal(t, 'invented-new-access');
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].url, 'https://oauth2.googleapis.com/token');
  const body = new URLSearchParams(f.calls[0].init.body);
  assert.equal(body.get('grant_type'), 'refresh_token');
  assert.equal(body.get('refresh_token'), 'invented-refresh');
});

test('accessToken never sends the secrets to an address that is not Google', async () => {
  const f = fakeFetch();
  await assert.rejects(
    ai.accessToken({ readToken: () => ({ ...TOKEN, token_uri: 'https://example.com/token' }), fetchFn: f, now: NOW }),
    (e) => e instanceof McpError && e.kind === 'needs-sign-in'
  );
  assert.equal(f.calls.length, 0);
});

test('accessToken: a refused refresh or a missing file is a sign-in problem that names no secret', async () => {
  const f = fakeFetch({ tokenReply: reply(400, { error: 'invalid_grant' }) });
  await assert.rejects(ai.accessToken({ readToken: () => TOKEN, fetchFn: f, now: NOW }), (e) => {
    assert.equal(e.kind, 'needs-sign-in');
    assert.match(e.message, /invalid_grant/);
    assert.match(e.message, /Sign in again to the Search Console connection/);
    assert.equal(/invented-(secret|refresh|client)/.test(e.message), false);
    return true;
  });
  await assert.rejects(
    ai.accessToken({ readToken: () => null, fetchFn: f, now: NOW }),
    (e) => e.kind === 'needs-sign-in' && /no sign-in file/.test(e.message)
  );
});

// ---------------------------------------------------------------- one question

test('queryAi asks for web results in the generativeAi scope, finished days only', async () => {
  const f = fakeFetch({ answer: () => reply(200, { rows: [{ keys: ['2026-12-01'], clicks: 1, impressions: 9 }] }) });
  const rows = await ai.queryAi({
    token: 't',
    fetchFn: f,
    start: '2026-05-18',
    end: '2026-12-20',
    dimensions: ['date'],
    rowLimit: 25000,
  });
  assert.equal(rows.length, 1);
  const { url, init } = f.calls[0];
  assert.equal(
    url,
    'https://searchconsole.googleapis.com/webmasters/v3/sites/https%3A%2F%2Fsimplescheduleai.com%2F/searchAnalytics/query'
  );
  assert.equal(init.headers.authorization, 'Bearer t');
  assert.deepEqual(JSON.parse(init.body), {
    startDate: '2026-05-18',
    endDate: '2026-12-20',
    type: 'web',
    scope: 'generativeAi',
    dataState: 'final',
    dimensions: ['date'],
    rowLimit: 25000,
  });
});

test("queryAi passes Google's refusal on, and reads a 401 as a sign-in problem", async () => {
  const refused = fakeFetch({
    answer: () =>
      reply(400, { error: { code: 400, message: 'Request for scope GENERATIVE_AI cannot be grouped by QUERY' } }),
  });
  await assert.rejects(
    ai.queryAi({ token: 't', fetchFn: refused, start: 'a', end: 'b', dimensions: ['query'] }),
    (e) => e.kind === 'failed' && /cannot be grouped by QUERY/.test(e.message) && /\(400\)/.test(e.message)
  );
  const expired = fakeFetch({ answer: () => reply(401, { error: { message: 'Invalid Credentials' } }) });
  await assert.rejects(
    ai.queryAi({ token: 't', fetchFn: expired, start: 'a', end: 'b', dimensions: ['date'] }),
    (e) => e.kind === 'needs-sign-in'
  );
});

// ---------------------------------------------------------------- the read

const DAILY = [
  { keys: ['2026-12-01'], clicks: 2, impressions: 100, ctr: 0.02 },
  { keys: ['2026-12-03'], clicks: 1, impressions: 50, ctr: 0.02 },
  { keys: ['2026-12-20'], clicks: 0, impressions: 10, ctr: 0 },
];
const PAGES = [
  { keys: ['https://simplescheduleai.com/blog/invented-one'], clicks: 3, impressions: 90 },
  { keys: ['https://simplescheduleai.com/blog/invented-one/'], clicks: 1, impressions: 30 },
  { keys: ['https://simplescheduleai.com/'], clicks: 0, impressions: 40 },
];
const answerAll = (body) => reply(200, { rows: body.dimensions[0] === 'date' ? DAILY : PAGES });

test('pullGenerativeAi: every day since 18 May, the pages over the 28 days, page forms folded, history kept', async () => {
  const f = fakeFetch({ answer: answerAll });
  const g = await ai.pullGenerativeAi({ end: '2026-12-20', fetchFn: f, readToken: () => TOKEN, now: NOW });
  const asks = f.calls.filter((c) => c.url.includes('searchAnalytics')).map((c) => JSON.parse(c.init.body));
  assert.deepEqual(
    asks.map((b) => [b.dimensions.join(), b.startDate, b.endDate]),
    [
      ['date', '2026-05-18', '2026-12-20'],
      ['page', '2026-11-23', '2026-12-20'],
    ]
  );
  assert.deepEqual(g.daily, [
    { date: '2026-12-01', clicks: 2, impressions: 100 },
    { date: '2026-12-03', clicks: 1, impressions: 50 },
    { date: '2026-12-20', clicks: 0, impressions: 10 },
  ]);
  assert.deepEqual(g.pages, [
    { page: '/blog/invented-one', clicks: 4, impressions: 120 },
    { page: '/', clicks: 0, impressions: 40 },
  ]);
  assert.deepEqual(g.pagesRange, { start: '2026-11-23', end: '2026-12-20' });
  assert.equal(g.start, '2026-05-18');
  assert.equal(g.end, '2026-12-20');
  assert.equal(readJson(ai.GSC_AI_HISTORY, []).length, 3);
});

const okSnap = () => ({ source: 'gsc', ok: true, through: '2026-12-20', data: { siteDaily: [] } });

test('withGenerativeAi adds the numbers to a good Search Console snapshot', async () => {
  let asked = null;
  const out = await ai.withGenerativeAi(okSnap(), {
    prev: null,
    read: async (o) => ((asked = o.end), { end: o.end, daily: [] }),
  });
  assert.equal(asked, '2026-12-20');
  assert.deepEqual(out.data.generativeAi, { end: '2026-12-20', daily: [] });
  assert.equal(out.data.generativeAiError, undefined);
  assert.equal(out.ok, true);
});

test('withGenerativeAi: a failure is only a note, the last good numbers stay, and it never throws', async () => {
  const old = { end: '2026-12-10', daily: [{ date: '2026-12-10', clicks: 1, impressions: 5 }] };
  const fail = async () => {
    throw new McpError('Search Console refused the AI question (403): User does not have sufficient permission');
  };
  const out = await ai.withGenerativeAi(okSnap(), { prev: { data: { generativeAi: old } }, read: fail });
  assert.equal(out.ok, true);
  assert.deepEqual(out.data.generativeAi, old);
  assert.match(out.data.generativeAiError, /sufficient permission/);

  const none = await ai.withGenerativeAi(okSnap(), { prev: { data: {} }, read: fail });
  assert.equal(none.data.generativeAi, undefined);
  assert.ok(none.data.generativeAiError);

  const failed = { source: 'gsc', ok: false, status: 'failed', data: {} };
  assert.equal(await ai.withGenerativeAi(failed, { read: fail }), failed);
});

test('the refresh engine adds the AI numbers to the Search Console pull', () => {
  const src = fs.readFileSync(new URL('../lib/refresh.mjs', import.meta.url), 'utf8');
  assert.match(
    src,
    /gsc: async \(\{ today, prev, signal \}\) => withGenerativeAi\(await pullGsc\(\{ today, signal \}\)/
  );
});

// ---------------------------------------------------------------- the API model

// Every day from 18 May to 20 December: 10 AI times shown a day from 23 November, 4 before; 100 Google
// times shown a day in all.
const days = (from, to) => {
  const out = [];
  for (let d = new Date(`${from}T00:00:00Z`); d <= new Date(`${to}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1))
    out.push(d.toISOString().slice(0, 10));
  return out;
};
const GSC = {
  siteDaily: days('2026-05-01', '2026-12-20').map((date) => ({ date, clicks: 5, impressions: 100, position: 8 })),
  generativeAi: {
    site: 'https://simplescheduleai.com/',
    start: '2026-05-18',
    end: '2026-12-20',
    daily: days('2026-05-18', '2026-12-20')
      .filter((d) => d !== '2026-12-05')
      .map((date) => ({ date, clicks: date >= '2026-11-23' ? 1 : 0, impressions: date >= '2026-11-23' ? 10 : 4 })),
    pages: [{ page: '/blog/invented-one', clicks: 20, impressions: 200 }],
    pagesRange: { start: '2026-11-23', end: '2026-12-20' },
    pulledAt: '2026-12-22T06:00:00Z',
  },
};

test('googleAiOf: null with no data, the error alone when nothing older is kept', () => {
  assert.equal(ai.googleAiOf(null), null);
  assert.equal(ai.googleAiOf({ siteDaily: [] }), null);
  assert.deepEqual(ai.googleAiOf({ generativeAiError: 'Search Console refused.' }), {
    error: 'Search Console refused.',
  });
});

test('googleAiOf: the 28 days, the 28 before, since 18 May, the share of all Google times shown', () => {
  const g = ai.googleAiOf(GSC);
  // 23 November to 20 December, with 5 December left out by Google: 27 days of 10.
  assert.equal(g.cur.range.text, '23 November to 20 December');
  assert.equal(g.cur.impressions, 270);
  assert.equal(g.cur.clicks, 27);
  assert.equal(g.cur.allImpressions, 2800);
  assert.equal(g.cur.share, 0.0964);
  assert.equal(g.cur.ctr, 0.1);
  assert.equal(g.prev.range.text, '26 October to 22 November');
  assert.equal(g.prev.impressions, 112);
  assert.equal(g.all.range.text, '18 May to 20 December');
  // The day Google left out is on the line as 0.
  assert.equal(g.series.length, 217);
  assert.deepEqual(
    g.series.find((d) => d.date === '2026-12-05'),
    { date: '2026-12-05', clicks: 0, impressions: 0 }
  );
  assert.equal(g.pages[0].ctr, 0.1);
  assert.equal(g.pagesRange.text, '23 November to 20 December');
  assert.match(g.about, /no positions and no searches/);
  assert.equal(g.note, undefined);
});

test('googleAiOf: no share under the minimum, no earlier 28 days before 18 May, a stale note after a failure', () => {
  const young = ai.googleAiOf({
    siteDaily: [{ date: '2026-06-01', impressions: 50 }],
    generativeAi: {
      start: '2026-05-18',
      end: '2026-06-01',
      daily: [{ date: '2026-06-01', clicks: 0, impressions: 5 }],
    },
    generativeAiError: 'Search Console did not answer.',
  });
  assert.equal(young.cur.share, null);
  assert.equal(young.prev, null);
  assert.equal(young.note, 'Search Console did not answer. These numbers are from the last read that worked.');
});

// ---------------------------------------------------------------- the view

installDocument();
globalThis.ResizeObserver ??= class {
  observe() {}
  disconnect() {}
};

const fmt = {
  NOT_ENOUGH: 'not enough data yet',
  num: (n) => Number(n).toLocaleString('en-US'),
  plural: (n, one, many) => `${Number(n).toLocaleString('en-US')} ${Number(n) === 1 ? one : many}`,
  range: (r) => r?.text ?? '',
  share: (v) => `${(v * 100).toFixed(1)}%`,
};
const ctx = { h: fakeH, fmt };
const MODEL = ai.googleAiOf(GSC);

test('googleAiSentence: times shown, clicks and the share, with the dates', () => {
  assert.equal(
    aiView.googleAiSentence(MODEL),
    'From 23 November to 20 December, Google showed our pages in its AI features 270 times and they brought 27 clicks. That is 9.6% of all the times Google showed us in that time.'
  );
  assert.equal(aiView.googleAiSentence({ ...MODEL, cur: { ...MODEL.cur, share: null } }).includes('That is'), false);
});

test('the Google AI section: header, what Google leaves out, four tiles with dates, the line and the pages', () => {
  const sec = aiView.googleAiSection(MODEL, ctx);
  const text = textOf(sec);
  const head = walk(sec).find((e) => e.attrs?.class === 'panel-head');
  assert.equal(textOf(walk(head).find((e) => e.attrs?.class === 'section-title')), 'Google AI Overviews and AI Mode');
  assert.ok(text.includes('It gives no positions and no searches for its AI features'));
  const tiles = walk(sec).filter((e) => e.attrs?.class === 'tile');
  assert.equal(tiles.length, 4);
  assert.ok(textOf(tiles[0]).includes('270'));
  assert.ok(
    textOf(tiles[0]).includes('23 November to 20 December; 112 in the 28 days before, 26 October to 22 November')
  );
  assert.ok(textOf(tiles[2]).includes('9.6%'));
  assert.ok(textOf(tiles[2]).includes('out of 2,800 times shown in all of Google search'));
  assert.ok(textOf(tiles[3]).includes('18 May to 20 December'));
  assert.ok(text.includes('Google has no AI numbers before 18 May 2026'));
  assert.ok(text.includes('can add up to more than the site total'));
  const link = walk(sec).find((e) => e.tag === 'a');
  assert.equal(link.attrs.href, '#/pages?page=%2Fblog%2Finvented-one');
  assert.ok(text.includes('200 times shown, 20 clicks'));
  const buttons = walk(sec).filter((e) => e.tag === 'button');
  assert.deepEqual(
    buttons.map((b) => textOf(b)),
    ['Times shown', 'Clicks']
  );
  assert.equal(/[–—]/.test(text), false, 'no em or en dash');
});

test('the Google AI section with no data, an error, or a stale read', () => {
  const none = aiView.googleAiSection(null, ctx);
  assert.ok(textOf(none).includes("No numbers for Google's AI features read yet."));
  const err = aiView.googleAiSection({ error: 'The Search Console sign-in could not be used.' }, ctx);
  assert.ok(textOf(err).includes('The Search Console sign-in could not be used.'));
  assert.equal(walk(err).filter((e) => e.attrs?.class === 'tile').length, 0);
  const stale = aiView.googleAiSection({ ...MODEL, note: 'Search Console did not answer. From the last read.' }, ctx);
  assert.ok(textOf(stale).includes('Search Console did not answer.'));
  assert.ok(textOf(stale).includes('270'));
  const share = aiView.googleAiSection({ ...MODEL, cur: { ...MODEL.cur, share: null } }, ctx);
  assert.ok(textOf(walk(share).filter((e) => e.attrs?.class === 'tile')[2]).includes('not enough data yet'));
});

test('the section sits on the AI visibility page before the split, and no text has a dash', () => {
  const src = fs.readFileSync(new URL('../static/views/ai.js', import.meta.url), 'utf8');
  assert.ok(src.indexOf('googleAiSection(data.googleAi, ctx)') < src.indexOf('splitSection(split, ctx),'));
  const lib = fs.readFileSync(new URL('../lib/sources/gsc-ai.mjs', import.meta.url), 'utf8');
  assert.equal(/[–—]/.test(lib), false);
});
