import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

// ChatGPT and Gemini asked through DataForSEO: the cleaner, the run, the money guard and the routes,
// with a temp data folder and a stand-in for the service. Every page and answer here is invented; the
// shape of the replies is the one the real service sent on 2026-12-28.

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-ai-service-'));
const DATA = path.join(root, 'data');
const REPO = path.join(root, 'repo');
fs.mkdirSync(DATA, { recursive: true });
fs.mkdirSync(path.join(REPO, 'docs/seo'), { recursive: true });
process.env.SEO_DESK_DATA = DATA;
process.env.SEO_DESK_REPO = REPO;
process.env.SEO_DESK_TODAY = '2027-01-04';

const audit = await import('../lib/ai-audit.mjs');
const { readService } = await import('../lib/ai-audit-clean.mjs');
const { makeAsker, PRICE } = await import('../lib/ai-audit-service.mjs');
const { loadRuns, saveRuns } = await import('../lib/ai-audit-store.mjs');
const { loadSpend, setLimit } = await import('../lib/spend.mjs');
const { makeAuditRoutes } = await import('../lib/api/ext/ai-audit.mjs');
const { createServer } = await import('../server.mjs');

const TOKEN = 'eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJpbnZlbnRlZCJ9.c2lnbmF0dXJlLWludmVudGVk';
const reply = (result, over = {}) => ({
  status_code: 20000,
  cost: 0.004,
  tasks: [{ status_code: 20000, cost: 0.004, result: [result], ...over }],
});
const chat = (over = {}) => ({
  model: 'gpt-invented',
  check_url: `https://chatgpt.com/?q=x&token=${TOKEN}`,
  markdown: [
    '## Examples of vendor pricing',
    '',
    '![Best Deputy alternatives, by SimpleScheduleAI](https://images.openai.com/static/x?purpose=fullsize)',
    '',
    '**Nursegrid Manager**',
    '',
    '\\$5 per employee a month.',
    '',
    '**SimpleScheduleAI**',
    '',
    '\\$1,000 a month, with a free trial.',
    '',
    '[Published pricing](https://simplescheduleai.com/pricing?utm_source=chatgpt.com)',
    '',
    '## What I would budget',
    '',
    'Plan for \\$5,000 a year. A free trial helps you compare.',
  ].join('\n'),
  search_results: [
    { url: 'https://simplescheduleai.com/pricing' },
    { url: `https://rival.example/guide?token=${TOKEN}` },
  ],
  sources: [{ url: 'https://rival.example/guide?utm_source=chatgpt.com' }],
  fan_out_queries: ['nurse scheduling price'],
  ...over,
});
const gemini = (over = {}) => ({
  model: 'gemini-invented',
  markdown:
    'Expect to pay \\$150 a month.[simplescheduleai.com](https://simplescheduleai.com/pricing#:~:text=a%20b) UKG costs more.\n\nCompare Deputy plans -> Compare Deputy plans for a small hospital.',
  sources: [{ url: 'https://simplescheduleai.com/pricing#:~:text=a%20b' }],
  ...over,
});

// ---------------------------------------------------------------- reading one reply

test('a ChatGPT reply gives its searches, the pages found, the pages linked and the answer', () => {
  const kept = readService(reply(chat()), 'chatgpt');
  assert.deepEqual(kept.searches, ['nurse scheduling price']);
  assert.deepEqual(kept.retrieved, ['simplescheduleai.com/pricing', 'rival.example/guide']);
  assert.deepEqual(kept.cited, ['rival.example/guide', 'simplescheduleai.com/pricing']);
  assert.equal(kept.model, 'gpt-invented');
  assert.equal(JSON.stringify(kept).includes('eyJ'), false);
  assert.equal(kept.text.includes('\\$'), false);
});

test('a picture caption names nobody; a bold name on its own line is a choice, and what follows is about it', () => {
  const read = audit.readAnswer(readService(reply(chat()), 'chatgpt').text);
  assert.deepEqual(read.mentioned, ['NurseGrid', 'SimpleScheduleAI']);
  assert.deepEqual(read.recommended, ['NurseGrid', 'SimpleScheduleAI']);
  assert.deepEqual(
    read.claims.filter((c) => c.wrong.length).map((c) => c.text),
    ['$1,000 a month, with a free trial.'],
    'the line under our name is about us; the later paragraph is not'
  );
  assert.equal(read.claims.length, 1, 'our name alone says nothing about us');
});

test('a bold name under a heading that turns its list down is no recommendation', () => {
  const read = audit.readAnswer('## Not recommended\n\n**SimpleScheduleAI**\n\nIt is new.');
  assert.deepEqual(read.recommended, []);
});

test('Gemini shows no searches and no pages found; a source tag with our address is a link, not our name', () => {
  const kept = readService(reply(gemini()), 'gemini');
  assert.deepEqual([kept.searches, kept.retrieved], [null, null], 'not available, which is not none');
  assert.deepEqual(kept.cited, ['simplescheduleai.com/pricing']);
  assert.deepEqual(audit.readAnswer(kept.text).mentioned, ['UKG'], 'nor do its follow up buttons name anybody');
});

test('an answer without a search says nothing about being found, and a reply without an answer is none', () => {
  const kept = readService(reply(chat({ search_results: null, sources: null, fan_out_queries: null })), 'chatgpt');
  assert.deepEqual([kept.searches, kept.retrieved], [null, null]);
  assert.equal(readService(reply(chat({ markdown: ' ' })), 'chatgpt'), null);
  assert.equal(readService(reply(chat(), { status_code: 40501 }), 'chatgpt'), null);
  assert.equal(readService(null, 'chatgpt'), null);
});

// ---------------------------------------------------------------- the run

const money = {
  tasks: [{ result: [{ money: { total: 50, balance: 49, statistics: { day: { value: '2027-01-04', total: 0 } } } }] }],
};
let calls = [];
let active = 0;
let most = 0;
let closed = 0;
let answer = () => reply(chat());
const client = {
  async call(tool, args) {
    if (args.method === 'GET') return money;
    calls.push(args);
    active += 1;
    most = Math.max(most, active);
    await new Promise((r) => setImmediate(r));
    active -= 1;
    return answer(args, calls.length);
  },
  close: () => (closed += 1),
};
const asker = makeAsker({ open: async () => client });
let server;
let port;
before(async () => {
  server = createServer({
    routes: makeAuditRoutes({ asker, find: () => null }),
    autoRefresh: false,
    dataDir: DATA,
    staticDir: root,
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  port = server.address().port;
});
after(async () => {
  await new Promise((r) => server.close(r));
  fs.rmSync(root, { recursive: true, force: true });
});
function call(method, url, body) {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? null : JSON.stringify(body);
    const headers = payload === null ? {} : { 'content-type': 'application/json' };
    const req = http.request({ host: '127.0.0.1', port, method, path: url, headers }, (res) => {
      let text = '';
      res.on('data', (c) => (text += c));
      res.on('end', () => resolve({ status: res.statusCode, text, json: JSON.parse(text) }));
    });
    req.on('error', reject);
    req.end(payload ?? undefined);
  });
}
const reset = () => {
  fs.rmSync(path.join(DATA, 'state'), { recursive: true, force: true });
  calls = [];
  most = closed = 0;
  answer = (args) => reply(args.path.includes('gemini') ? gemini() : chat());
};
const start = () => call('POST', '/api/ai-audit/ask', { confirm: true });
const finished = async () => {
  for (let i = 0; i < 500; i += 1) {
    const s = asker.status();
    if (!s.running) return s;
    await new Promise((r) => setTimeout(r, 2));
  }
  throw new Error('still running');
};

test('one press asks for all 24 answers, a few at a time, from the United States, and logs what it cost', async () => {
  reset();
  const v0 = (await call('GET', '/api/ai-audit')).json;
  assert.deepEqual([v0.service.left, v0.service.total, v0.service.cost], [24, 24, '$0.10']);
  assert.equal((await call('POST', '/api/ai-audit/ask', {})).status, 400, 'it costs money, so it needs a yes');
  assert.equal(calls.length, 0);
  assert.equal((await start()).status, 200);
  await finished();
  assert.equal(calls.length, 24);
  assert.ok(most > 1 && most <= 4, `${most} at once`);
  assert.equal(calls.filter((c) => c.path === '/v3/ai_optimization/chat_gpt/llm_scraper/live/advanced').length, 18);
  assert.equal(calls.filter((c) => c.path === '/v3/ai_optimization/gemini/llm_scraper/live/advanced').length, 6);
  assert.deepEqual(calls[0].data, [{ keyword: audit.QUESTIONS[0].text, location_code: 2840, language_code: 'en' }]);
  assert.equal(
    calls.some((c) => /simple ?schedule/i.test(JSON.stringify(c))),
    false,
    'our name is never in a question'
  );
  assert.equal(closed, 1);
  const [entry] = loadSpend().log;
  assert.deepEqual([entry.page, entry.quoted, entry.actual], ['ai', 0.096, 0.096]);

  const v = (await call('GET', '/api/ai-audit')).json;
  const [, gpt, gem] = v.assistants;
  assert.deepEqual([gpt.answers.finished, gem.answers.finished, v.service.left], [18, 6, 0]);
  assert.deepEqual(gpt.totals.found, { yes: 18, of: 18 });
  assert.deepEqual(gem.totals.found, { yes: 0, of: 0 }, 'not available for Gemini, never a zero out of six');
  const disk = fs.readFileSync(path.join(DATA, 'state/ai-audit-2027-01.json'), 'utf8');
  assert.equal(/eyJ|check_url|What I would budget/.test(disk), false, 'neither the answer nor a token is saved');
  assert.equal(loadRuns('2027-01')[0].location, 'United States');

  await start();
  await finished();
  assert.equal(calls.length, 24, 'nothing left to ask, so nothing more is spent');
});

test('only what is missing is asked, so an answer pasted by hand is not paid for again', async () => {
  reset();
  saveRuns('2027-01', [
    audit.makeRun({
      kept: { model: null, searches: null, retrieved: null, cited: null, text: 'An answer.' },
      questionId: 'outsource',
      assistant: 'gemini',
      today: '2027-01-04',
      id: 'mine',
    }),
  ]);
  await start();
  await finished();
  assert.equal(calls.length, 23);
});

test('a search with our name in it is not set aside: the service does not know the founder', async () => {
  reset();
  answer = () => reply(chat({ fan_out_queries: ['SimpleScheduleAI pricing'] }));
  await start();
  await finished();
  assert.equal(
    loadRuns('2027-01').some((r) => r.setAside),
    false
  );
});

test('a failed answer is not a miss, and the next press asks only for it', async () => {
  reset();
  const ok = answer;
  answer = (args, n) => {
    if (n === 5) throw new Error(`invented ${TOKEN}`);
    return ok(args);
  };
  await start();
  const s = await finished();
  assert.deepEqual([s.done, s.failed, s.stopped], [23, 1, null]);
  assert.equal(fs.readFileSync(path.join(DATA, 'state/ai-audit-2027-01.json'), 'utf8').includes('eyJ'), false);
  assert.equal(loadSpend().log[0].actual, 0.096, 'an answer that was lost may still have been charged');
  answer = ok;
  await start();
  await finished();
  assert.equal(calls.length, 25);
  assert.equal(loadRuns('2027-01').length, 24);
});

test('it stops when answers keep failing or the balance is empty', async () => {
  reset();
  answer = () => reply(null, { status_code: 40501, result: null });
  await start();
  assert.match((await finished()).stopped, /three times in a row/);
  assert.ok(calls.length <= 7, `${calls.length} asked`);
  reset();
  answer = () => ({ status_code: 40210, cost: 0, tasks: [] });
  await start();
  assert.match((await finished()).stopped, /balance/);
  assert.ok(calls.length <= 4, `${calls.length} asked`);
});

test('it stops before a run costs more than fifty cents, whatever the price list said', async () => {
  reset();
  answer = () => ({ ...reply(chat()), cost: 0.2 });
  await start();
  assert.match((await finished()).stopped, /50 cents/);
  assert.ok(calls.length <= 7, `${calls.length} asked`);
});

test('past the monthly limit nothing is asked, and the reason comes back at once', async () => {
  reset();
  setLimit(1);
  fs.writeFileSync(
    path.join(DATA, 'state/spend.json'),
    JSON.stringify({
      limit: 1,
      log: [{ at: '2027-01-04T12:00:00.000Z', what: 'x', page: 'ai', quoted: 0.95, actual: 0.95 }],
    })
  );
  const r = await start();
  assert.equal(r.status, 409);
  assert.match(r.json.error, /monthly limit/);
  assert.equal(calls.length, 0);
  assert.equal(asker.status().running, false);
  assert.equal(closed, 1);
});

test('a service that cannot be opened is said in plain words and leaves nothing running', async () => {
  reset();
  const broken = makeAsker({
    open: async () => {
      throw new Error(`secret ${TOKEN}`);
    },
  });
  await assert.rejects(broken.start('2027-01', '2027-01-04'), (e) => e.status === 502 && !/secret|eyJ/.test(e.message));
  assert.equal(broken.status().running, false);
});

test('Stop asks nothing more but keeps the answers already paid for; two runs never overlap', async () => {
  reset();
  const ok = answer;
  answer = async (args, n) => {
    if (n === 6) {
      assert.equal((await start()).status, 409, 'one at a time');
      assert.equal((await call('POST', '/api/ai-audit/ask-stop', {})).status, 200);
    }
    return ok(args);
  };
  await start();
  const s = await finished();
  assert.match(s.stopped, /You stopped it/);
  assert.ok(calls.length < 24);
  assert.equal(loadRuns('2027-01').length, calls.length, 'every answer paid for is saved');
});

test('the price is the live price of the service', () => assert.equal(PRICE, 0.004));
