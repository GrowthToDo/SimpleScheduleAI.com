import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { EventEmitter } from 'node:events';

// The monthly AI search check through a real server, with a temp data folder and a stand-in for Claude.
// Every page, answer and token here is invented.

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-ai-audit-'));
const DATA = path.join(root, 'data');
const REPO = path.join(root, 'repo');
fs.mkdirSync(DATA, { recursive: true });
fs.mkdirSync(path.join(REPO, 'docs/seo'), { recursive: true });
process.env.SEO_DESK_DATA = DATA;
process.env.SEO_DESK_REPO = REPO;
process.env.SEO_DESK_TODAY = '2027-01-04';

const store = await import('../lib/store.mjs');
const audit = await import('../lib/ai-audit.mjs');
const runs = await import('../lib/ai-audit-run.mjs');
const lock = await import('../lib/claude-lock.mjs');
const { makeAuditRoutes } = await import('../lib/api/ext/ai-audit.mjs');
const { buildModel, invalidate } = await import('../lib/api/model.mjs');
const { createServer } = await import('../server.mjs');

const TOKEN = 'eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJpbnZlbnRlZCJ9.c2lnbmF0dXJlLWludmVudGVk';
const KEY = 'sess-Zx81kLmQ09aBcD47eFgH22iJ';
const Q = (key) => audit.questionOf(key).text;

let server;
let port;
const fake = { ask: null, found: '/fake/claude' };
const runner = runs.makeRunner({ ask: (q, o) => fake.ask(q, o), wait: () => new Promise((r) => setImmediate(r)) });
before(async () => {
  server = createServer({
    routes: makeAuditRoutes({ runner, find: () => fake.found }),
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

function call(method, url, body, type = 'application/json') {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? null : typeof body === 'string' ? body : JSON.stringify(body);
    const req = http.request(
      {
        host: '127.0.0.1',
        port,
        method,
        path: url,
        headers: payload === null ? {} : { 'content-type': type, 'content-length': Buffer.byteLength(payload) },
      },
      (res) => {
        let text = '';
        res.on('data', (c) => (text += c));
        res.on('end', () => resolve({ status: res.statusCode, text, json: text ? JSON.parse(text) : null }));
      }
    );
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}
const paste = (text, { question = 'outsource', assistant = 'chatgpt', chat = 'temporary' } = {}) =>
  call('POST', `/api/ai-audit/paste?question=${question}&assistant=${assistant}&chat=${chat}`, text, 'text/plain');
const reset = () => {
  for (const f of fs.readdirSync(DATA, { recursive: true }))
    if (/ai-audit/.test(String(f))) fs.rmSync(path.join(DATA, String(f)), { force: true });
  invalidate();
};
const onDisk = () =>
  fs
    .readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => fs.readFileSync(path.join(f.parentPath, f.name), 'utf8'))
    .join('\n');

const chatOf = (question, answer) =>
  JSON.stringify({
    title: 'Private title',
    conversation_id: KEY,
    accessToken: TOKEN,
    current_node: 'b',
    mapping: {
      a: { parent: null, message: { author: { role: 'user' }, content: { content_type: 'text', parts: [question] } } },
      b: {
        parent: 'a',
        message: {
          author: { role: 'assistant' },
          recipient: 'all',
          content: { content_type: 'text', parts: [answer] },
          metadata: {
            resume_token: TOKEN,
            search_queries: [{ q: `nurse schedule service ${KEY}` }],
            search_result_groups: [{ entries: [{ url: `https://rival.example/guide?token=${TOKEN}` }] }],
          },
        },
      },
    },
  });

// ---------------------------------------------------------------- pastes

test('a pasted answer with tokens all through it leaves no trace of them on disk or in the reply', async () => {
  reset();
  const r = await paste(chatOf(Q('outsource'), `Try SimpleScheduleAI. My key is ${KEY} and ${TOKEN}.`));
  assert.equal(r.status, 200, r.text);
  const disk = onDisk();
  assert.ok(disk.includes('rival.example/guide'), 'the page it found is kept');
  for (const secret of [TOKEN, KEY, 'eyJ', 'sess-', 'Private title', 'c2lnbmF0'])
    for (const [where, text] of [
      ['disk', disk],
      ['reply', r.text],
    ])
      assert.equal(text.includes(secret), false, `${secret.slice(0, 8)} in the ${where}`);
  assert.equal(disk.includes('Try SimpleScheduleAI.'), true, 'what it said about us is kept');
  assert.deepEqual([r.json.kept.searches, r.json.kept.found, r.json.kept.linked], [1, 1, 0]);
});

test('a refused paste saves nothing and its reply repeats nothing from it', async () => {
  reset();
  for (const text of [
    `authorization: Bearer ${TOKEN}`,
    `{"broken": "${TOKEN}`,
    JSON.stringify({ log: { entries: [{ cookie: KEY }] } }),
    chatOf('What is wrong with my knee?', 'Private knee answer'),
  ]) {
    const r = await paste(text);
    assert.equal(r.status, 400);
    assert.equal(/eyJ|sess-|knee/.test(r.text), false, r.text);
  }
  assert.equal(/eyJ|sess-|knee/.test(onDisk()), false);
});

test('a paste must name a real question, a hand asked assistant and a kind of chat', async () => {
  for (const over of [{ question: 'nope' }, { assistant: 'claude' }, { assistant: 'nope' }, { chat: 'nope' }])
    assert.equal((await paste('An answer.', over)).status, 400, JSON.stringify(over));
});

test('the same answer twice, or one more than the month needs, is refused; Remove makes room', async () => {
  reset();
  assert.equal((await paste('Answer one.')).status, 200);
  const twice = await paste('Answer one.');
  assert.equal(twice.status, 400);
  assert.match(twice.json.error, /already/);
  await paste('Answer two.');
  const third = await paste('Answer three.');
  const over = await paste('Answer four.');
  assert.match(over.json.error, /All 3 ChatGPT answers/);
  assert.equal((await call('POST', '/api/ai-audit/remove', { id: third.json.id })).status, 200);
  assert.equal((await paste('Answer four.')).status, 200);
  assert.equal((await call('POST', '/api/ai-audit/remove', { id: 'nope' })).status, 404);
});

test('a normal account chat is saved apart and does not use up the neutral places', async () => {
  reset();
  await paste('SimpleScheduleAI one.', { chat: 'normal' });
  const v = (await call('GET', '/api/ai-audit')).json;
  const gpt = v.assistants.find((a) => a.key === 'chatgpt');
  assert.deepEqual([gpt.answers.finished, gpt.answers.personal, gpt.totals.named.of], [0, 1, 0]);
});

// ---------------------------------------------------------------- the Claude runs

const good = async () => ({
  model: 'claude-invented',
  searches: ['nurse schedule service'],
  retrieved: ['rival.example/a'],
  cited: ['rival.example/a'],
  text: 'Rival builds it.',
});
const finished = async () => {
  for (let i = 0; i < 5000 && runner.status().running; i++) await new Promise((r) => setImmediate(r));
  return runner.status();
};

test('one press asks Claude every question five times, evenly, and saves each answer as it comes', async () => {
  reset();
  const asked = [];
  fake.ask = async (q) => (asked.push(q), good());
  assert.equal((await call('POST', '/api/ai-audit/run', {})).status, 400, 'it needs a yes');
  assert.equal((await call('POST', '/api/ai-audit/run', { confirm: true })).status, 200);
  await finished();
  assert.equal(asked.length, 50);
  assert.deepEqual(
    asked.slice(0, 10),
    audit.QUESTIONS.map((q) => q.text),
    'a full round before the second one'
  );
  const v = (await call('GET', '/api/ai-audit')).json;
  assert.equal(v.assistants[0].answers.finished, 50);
  assert.equal(lock.claudeBusy(), false);
  await call('POST', '/api/ai-audit/run', { confirm: true });
  await finished();
  assert.equal(asked.length, 50, 'nothing left to ask this month');
});

test('a failed answer is kept as failed, is not a miss, and the next press asks it again', async () => {
  reset();
  let n = 0;
  fake.ask = async () => {
    n += 1;
    if (n === 2) throw Object.assign(new Error('Claude took too long to answer. Try again.'), { askError: true });
    return good();
  };
  await call('POST', '/api/ai-audit/run', { confirm: true });
  await finished();
  const claude = async () => (await call('GET', '/api/ai-audit')).json.assistants[0];
  let c = await claude();
  assert.deepEqual([c.answers.finished, c.answers.failed], [49, 1]);
  assert.equal(c.questions[1].named.of, 4);
  await call('POST', '/api/ai-audit/run', { confirm: true });
  await finished();
  c = await claude();
  assert.equal(c.answers.finished, 50);
});

test('three failures in a row, or a plan limit, stop the run and say why', async () => {
  reset();
  let n = 0;
  fake.ask = async () => ((n += 1), null);
  await call('POST', '/api/ai-audit/run', { confirm: true });
  assert.match((await finished()).stopped, /three times in a row/);
  assert.equal(n, 3);
  reset();
  n = 0;
  fake.ask = async () => {
    n += 1;
    throw Object.assign(new Error("You have reached your Claude plan's limit for now. Try again later."), {
      askError: true,
    });
  };
  await call('POST', '/api/ai-audit/run', { confirm: true });
  assert.match((await finished()).stopped, /plan's limit/);
  assert.equal(n, 1);
});

test('Stop ends the answer being written, and it counts as neither finished nor failed', async () => {
  reset();
  let stoppedByUs = false;
  fake.ask = (q, { signal }) =>
    new Promise((_, reject) => {
      signal.addEventListener('abort', () => {
        stoppedByUs = true;
        reject(new Error('stopped'));
      });
    });
  await call('POST', '/api/ai-audit/run', { confirm: true });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal((await call('GET', '/api/ai-audit/status')).json.running, true);
  await call('POST', '/api/ai-audit/stop', {});
  const s = await finished();
  assert.equal(stoppedByUs, true);
  assert.equal(s.stopped, 'You stopped it.');
  const c = (await call('GET', '/api/ai-audit')).json.assistants[0];
  assert.deepEqual([c.answers.finished, c.answers.failed], [0, 0]);
  assert.equal(lock.claudeBusy(), false);
});

test('the run waits while the Ask box is using Claude, and never runs twice at once', async () => {
  reset();
  let n = 0;
  fake.ask = async () => ((n += 1), good());
  assert.equal(lock.takeClaude(), true);
  await call('POST', '/api/ai-audit/run', { confirm: true });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(n, 0);
  assert.equal((await call('POST', '/api/ai-audit/run', { confirm: true })).status, 409);
  lock.releaseClaude();
  await finished();
  assert.equal(n, 50);
});

test('without Claude on this Mac the run is refused in plain words', async () => {
  fake.found = null;
  const r = await call('POST', '/api/ai-audit/run', { confirm: true });
  fake.found = '/fake/claude';
  assert.equal(r.status, 400);
  assert.match(r.json.error, /not found on this Mac/);
});

test('Claude is asked from an empty folder whose name says nothing about us, with search and no other tool', async () => {
  let seen = null;
  const spawn = (cmd, args, opts) => {
    seen = { args, env: opts.env, cwd: opts.cwd, there: fs.existsSync(opts.cwd), files: fs.readdirSync(opts.cwd) };
    const c = new EventEmitter();
    c.stdout = new EventEmitter();
    c.stderr = new EventEmitter();
    c.stdin = { on() {}, end: (text) => (seen.user = text) };
    setImmediate(() => {
      for (const e of [
        {
          type: 'assistant',
          message: { content: [{ type: 'tool_use', id: 't', name: 'WebSearch', input: { query: 'x' } }] },
        },
        {
          type: 'user',
          message: { content: [{ type: 'tool_result', tool_use_id: 't' }] },
          tool_use_result: { results: [] },
        },
        { type: 'result', is_error: false, result: 'An answer.' },
        { type: 'system' },
      ])
        c.stdout.emit('data', `${JSON.stringify(e)}\n`);
      c.emit('exit', 0);
      c.emit('close', 0);
    });
    return c;
  };
  const kept = await runs.askClaude(Q('prn'), { spawn, bin: '/fake/claude' });
  assert.equal(kept.text, 'An answer.');
  assert.equal(seen.user, Q('prn'), 'the question word for word and nothing else');
  assert.equal(/ssai|schedul|seo|desk/i.test(seen.cwd), false, seen.cwd);
  assert.deepEqual([seen.there, seen.files], [true, []]);
  assert.equal(fs.existsSync(seen.cwd), false, 'the folder is removed after');
  const at = (flag) => seen.args[seen.args.indexOf(flag) + 1];
  // With this switch on, Claude searches an older way that returned almost only our own pages
  // (55 of 59 against 0 of 99, tested 2026-12-24), so the check must run without it.
  assert.equal('CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC' in seen.env, false);
  assert.match(at('--system-prompt'), /Search the web before you answer/);
  assert.equal(at('--tools'), 'WebSearch');
  assert.equal(at('--allowedTools'), 'WebSearch');
  assert.ok(seen.args.includes('--safe-mode') && seen.args.includes('--no-session-persistence'));
  assert.equal(/simple|schedul/i.test(at('--system-prompt')), false);
});

// ---------------------------------------------------------------- claims and the suggestion

test('a claim can be marked wrong, then fixed; an unknown one is refused', async () => {
  reset();
  await paste('SimpleScheduleAI is only for clinics.');
  const view = async () => (await call('GET', '/api/ai-audit')).json;
  const said = (await view()).saidAboutUs[0];
  assert.equal(said.text, 'SimpleScheduleAI is only for clinics.');
  await call('POST', '/api/ai-audit/claim', { key: said.key, status: 'wrong' });
  assert.equal((await view()).corrections.length, 1);
  await call('POST', '/api/ai-audit/claim', { key: said.key, status: 'fixed' });
  assert.equal((await view()).corrections.length, 0);
  assert.equal((await call('POST', '/api/ai-audit/claim', { key: said.key, status: 'nope' })).status, 400);
  assert.equal((await call('POST', '/api/ai-audit/claim', { key: 'said:nope', status: 'wrong' })).status, 404);
});

const PAGE = '/blog/managed-service-vs-scheduling-software';
const localSnap = (plan) =>
  store.writeJson('snap/local.json', {
    pulledAt: '2027-01-04T06:00:00.000Z',
    data: { livePages: [{ page: PAGE, url: PAGE }], plan },
  });

test('an accepted suggestion becomes this week’s big change; the month then has no second one', async () => {
  reset();
  localSnap({ file: 'plan.md', error: null, posts: [], improve: [] });
  invalidate();
  fake.ask = good;
  await call('POST', '/api/ai-audit/run', { confirm: true });
  await finished();
  const s = (await call('GET', '/api/ai-audit')).json.suggestion;
  assert.equal(s.page, PAGE);
  assert.equal((await call('POST', '/api/ai-audit/suggestion', { action: 'add', page: '/blog/other' })).status, 409);
  assert.equal((await call('POST', '/api/ai-audit/suggestion', { action: 'add', page: PAGE })).status, 200);
  const row = buildModel().data.local.plan.improve.find((r) => r.page === PAGE);
  assert.equal(row.todo, s.todo);
  const week = (await call('GET', '/api/week')).json;
  const card = [...(week.top5 ?? [])].find((c) => c.id === `plan-improve-${PAGE}`);
  assert.ok(card, JSON.stringify(week.top5?.map((c) => c.id)));
  assert.equal(card.measured, s.finding);
  const later = (await call('GET', '/api/ai-audit')).json.suggestion;
  assert.equal(later.state, 'added');
  assert.equal((await call('POST', '/api/ai-audit/suggestion', { action: 'skip', page: PAGE })).status, 409);
});

test('skipping adds nothing to the week', async () => {
  reset();
  fake.ask = good;
  await call('POST', '/api/ai-audit/run', { confirm: true });
  await finished();
  await call('POST', '/api/ai-audit/suggestion', { action: 'skip', page: PAGE });
  assert.equal((await call('GET', '/api/ai-audit')).json.suggestion.state, 'skipped');
  assert.deepEqual(buildModel().data.local.plan.improve, []);
});

test('the view says when the check is due, before anything has been asked', async () => {
  reset();
  const r = await call('GET', '/api/ai-audit');
  assert.equal(r.status, 200);
  assert.deepEqual([r.json.month, r.json.monthLabel, r.json.due], ['2027-01', 'January 2027', '2027-01-04']);
  assert.equal(r.json.suggestion.page, null);
  assert.equal(r.json.claude.available, true);
  assert.equal(/[–—]/.test(r.text), false, 'no em or en dash');
});

test('an unclear sentence is asked about, and the answer is remembered', async () => {
  reset();
  const said = 'Start with UKG, SimpleScheduleAI is too new.';
  await paste(said);
  const [one] = (await call('GET', '/api/ai-audit')).json.unclear;
  assert.equal(one.text, said);
  assert.equal((await call('POST', '/api/ai-audit/pick', { key: one.key, answer: 'maybe' })).status, 400);
  assert.equal((await call('POST', '/api/ai-audit/pick', { key: 'said:nothing', answer: 'yes' })).status, 404);
  assert.equal((await call('POST', '/api/ai-audit/pick', { key: one.key, answer: 'no' })).status, 200);
  const v = (await call('GET', '/api/ai-audit')).json;
  assert.deepEqual(v.unclear, []);
  assert.deepEqual(v.assistants.find((x) => x.key === 'chatgpt').questions[0].recommended, { yes: 0, of: 1 });
});

test('the four frozen prompts are for Claude only', async () => {
  reset();
  const r = await paste('An answer.', { question: 'best' });
  assert.equal(r.status, 400);
  assert.match(r.json.error, /only Claude/);
});
