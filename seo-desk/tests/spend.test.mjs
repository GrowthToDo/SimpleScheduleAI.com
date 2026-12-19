import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The money guard and spend log. Synthetic: a temp data folder, and a fake DataForSEO client that
// answers in the shape of the real (redacted) user_data reply kept in fixtures/.

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-spend-'));
process.env.SEO_DESK_DATA = root;
process.env.SEO_DESK_TODAY = '2026-12-19';
const spendPath = path.join(root, 'state/spend.json');

const {
  dollars,
  logVersion,
  loadSpend,
  setLimit,
  deskMonthSpend,
  accountMonthSpend,
  guard,
  spendLine,
  record,
  parseScriptSpend,
} = await import('../lib/spend.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(fs.readFileSync(path.join(here, 'fixtures/dfs-user-data.json'), 'utf8'));
const fixtureMoney = fixture.tasks[0].result[0].money;

const reset = () => fs.rmSync(path.join(root, 'state'), { recursive: true, force: true });
beforeEach(reset);
after(() => fs.rmSync(root, { recursive: true, force: true }));

// A fake client. The reply is the real fixture with the figures set: lifetime spend =
// total - balance, today's spend in statistics.day.
function reply({ lifetime = 20, day = 0, dayValue = '2026-12-01', deposited = 100 } = {}) {
  const money = structuredClone(fixtureMoney);
  money.total = deposited;
  money.balance = deposited - lifetime;
  money.statistics.day.total = day;
  money.statistics.day.value = dayValue;
  return { tasks: [{ result: [{ login: 'secret@example.com', money }] }] };
}
const fake = (r) => ({ call: async () => (typeof r === 'function' ? r() : r) });

test('the fixture has the shape the guard reads', () => {
  assert.equal(typeof fixtureMoney.total, 'number');
  assert.equal(typeof fixtureMoney.balance, 'number');
  assert.equal(typeof fixtureMoney.statistics.day.total, 'number');
  assert.match(fixtureMoney.statistics.day.value, /^\d{4}-\d{2}-\d{2}$/);
});

test('dollars shows tenths of a cent under one cent', () => {
  assert.equal(dollars(0.002), '$0.002');
  assert.equal(dollars(0.62), '$0.62');
  assert.equal(dollars(10), '$10.00');
});

test('loadSpend survives a missing or broken file', () => {
  assert.deepEqual(loadSpend(), { limit: 10, log: [], account: null });
  fs.mkdirSync(path.dirname(spendPath), { recursive: true });
  fs.writeFileSync(spendPath, 'not json');
  assert.deepEqual(loadSpend(), { limit: 10, log: [], account: null });
});

test('setLimit refuses junk', () => {
  for (const v of ['ten', 0, -5, 5000, 10.555, null])
    assert.throws(
      () => setLimit(v),
      (e) => e.status === 400 && /1 to 1000/.test(e.message)
    );
  assert.equal(loadSpend().limit, 10);
  assert.deepEqual(setLimit(12.5), { limit: 12.5 });
  assert.deepEqual(setLimit('25'), { limit: 25 });
  assert.equal(loadSpend().limit, 25);
});

test('setLimit keeps the log and the account baseline', async () => {
  record({ what: 'x', page: 'ai', quoted: 0.1 });
  await accountMonthSpend(fake(reply()), '2026-12');
  setLimit(30);
  const s = loadSpend();
  assert.equal(s.log.length, 1);
  assert.equal(s.account.month, '2026-12');
});

test('month spend counts only this month', () => {
  const log = [
    { at: '2026-11-30T12:00:00Z', quoted: 5, actual: 5 },
    { at: '2026-12-02T10:00:00Z', quoted: 0.62, actual: 0.61 },
    { at: '2026-12-03T10:00:00Z', quoted: 0.002, actual: null },
  ];
  assert.equal(Number(deskMonthSpend(log, '2026-12').toFixed(3)), 0.612);
});

test('baseline is taken on the first read of a month and kept after', async () => {
  const first = await accountMonthSpend(fake(reply({ lifetime: 20, day: 0.25, dayValue: '2026-12-19' })), '2026-12');
  assert.deepEqual(first, { amount: 0.25, since: '2026-12-19' });
  assert.equal(loadSpend().account.baseline, 19.75);
  const second = await accountMonthSpend(fake(reply({ lifetime: 20.5, day: 0.75, dayValue: '2026-12-19' })), '2026-12');
  assert.deepEqual(second, { amount: 0.75, since: '2026-12-19' });
  assert.equal(loadSpend().account.baseline, 19.75);
});

test('a deposit does not change the month spend', async () => {
  await accountMonthSpend(fake(reply({ lifetime: 20, day: 0.5, deposited: 100 })), '2026-12');
  const before = await accountMonthSpend(fake(reply({ lifetime: 21, day: 1.5, deposited: 100 })), '2026-12');
  const after = await accountMonthSpend(fake(reply({ lifetime: 21, day: 1.5, deposited: 150 })), '2026-12');
  assert.equal(before.amount, 1.5);
  assert.equal(after.amount, before.amount);
});

test('a new month takes a new baseline', async () => {
  await accountMonthSpend(fake(reply({ lifetime: 20, day: 0, dayValue: '2026-11-28' })), '2026-11');
  const dec = await accountMonthSpend(fake(reply({ lifetime: 23, day: 0.1, dayValue: '2026-12-01' })), '2026-12');
  assert.deepEqual(dec, { amount: 0.1, since: '2026-12-01' });
  assert.equal(loadSpend().account.month, '2026-12');
});

test('accountMonthSpend is null on an error or an unexpected shape', async () => {
  const boom = {
    call: async () => {
      throw new Error('timeout');
    },
  };
  assert.equal(await accountMonthSpend(boom, '2026-12'), null);
  assert.equal(await accountMonthSpend(fake({ id: 'x', items: [] }), '2026-12'), null);
  assert.equal(await accountMonthSpend(fake({ tasks: [{ result: [{ money: { total: 'a' } }] }] }), '2026-12'), null);
  assert.equal(loadSpend().account, null);
});

test('a missing day date falls back to the desk date for since', async () => {
  const noDate = () => {
    const r = reply({ lifetime: 20, day: 0.25 });
    delete r.tasks[0].result[0].money.statistics.day.value;
    return r;
  };
  const r = await accountMonthSpend(fake(noDate), '2026-12', { today: '2026-12-19' });
  assert.deepEqual(r, { amount: 0.25, since: '2026-12-19' });
  reset();
  const g = await guard({ quoted: 0.002, client: fake(noDate), month: '2026-12', today: '2026-12-19' });
  assert.equal(g.since, '2026-12-19');
  assert.equal(g.line, 'This month so far, counted from 19 December: $0.25 of your $10.00 limit.');
});

test('guard fails closed on a bad price', async () => {
  for (const quoted of [NaN, undefined, '0.01', -1, Infinity, null])
    await assert.rejects(
      guard({ quoted, client: fake(reply()), month: '2026-12' }),
      (e) => e.status === 400 && e.message === 'The price of this check is missing, so it was not run.'
    );
  await assert.doesNotReject(guard({ quoted: 0, client: fake(reply()), month: '2026-12' }));
});

test('accountMonthSpend asks for the full reply, once', async () => {
  const calls = [];
  const client = { call: async (tool, args) => (calls.push([tool, args]), reply()) };
  await accountMonthSpend(client, '2026-12');
  assert.deepEqual(calls, [['api_request', { method: 'GET', path: '/v3/appendix/user_data', noAiMode: true }]]);
});

test('guard uses the account total and refuses past the limit', async () => {
  await assert.rejects(
    guard({ quoted: 0.02, client: fake(reply({ day: 9.99 })), month: '2026-12' }),
    (e) =>
      e.status === 409 &&
      e.message ===
        'This would pass your $10.00 monthly limit for DataForSEO: $9.99 spent so far this month, and this costs about $0.02. Raise the limit on Data > Spend to go ahead.'
  );
  reset(); // the refused call stored its own baseline; start the month fresh
  const ok = await guard({ quoted: 0.002, client: fake(reply({ day: 1.5 })), month: '2026-12' });
  assert.equal(ok.source, 'account');
  assert.equal(ok.since, '2026-12-01');
  assert.equal(ok.line, 'This month so far: $1.50 of your $10.00 limit.');
});

test('guard takes the larger of the account and the desk log', async () => {
  record({ what: 'x', page: 'ai', quoted: 3, actual: 3, at: '2026-12-05T10:00:00Z' });
  const r = await guard({ quoted: 0.002, client: fake(reply({ day: 1 })), month: '2026-12' });
  assert.equal(r.monthSoFar, 3);
  assert.equal(r.source, 'account');
});

test('guard falls back to the desk log', async () => {
  record({ what: 'x', page: 'ai', quoted: 0.5, actual: 0.5, at: '2026-12-05T10:00:00Z' });
  const ok = await guard({
    quoted: 0.002,
    client: {
      call: async () => {
        throw new Error('timeout');
      },
    },
    month: '2026-12',
  });
  assert.equal(ok.source, 'desk');
  assert.equal(ok.since, null);
  assert.equal(ok.monthSoFar, 0.5);
  assert.match(ok.line, /could not be read/);
});

test('spendLine says where the count starts when it is not the first of the month', () => {
  assert.equal(
    spendLine({ monthSoFar: 1.5, limit: 10, source: 'account', since: '2026-12-19' }),
    'This month so far, counted from 19 December: $1.50 of your $10.00 limit.'
  );
  assert.equal(
    spendLine({ monthSoFar: 1.5, limit: 10, source: 'account', since: '2026-12-01' }),
    'This month so far: $1.50 of your $10.00 limit.'
  );
  assert.equal(
    spendLine({ monthSoFar: 0.62, limit: 10, source: 'desk', since: null }),
    "This month so far: $0.62 of your $10.00 limit. DataForSEO's own total could not be read, so this counts only the checks run from the desk."
  );
});

test('record appends and parseScriptSpend reads the script total', () => {
  record({ what: 'AI citation check', page: 'ai', quoted: 0.62, actual: 0.613 });
  assert.equal(loadSpend().log.at(-1).actual, 0.613);
  assert.equal(parseScriptSpend(['x', 'Total spend this run: $0.613']), 0.613);
  assert.equal(parseScriptSpend(['Total spend this run (dataset + probes): $1.080']), 1.08);
  assert.equal(parseScriptSpend(['Total spend this run: $1.000', 'Total spend this run: $2.500']), 2.5);
  assert.equal(parseScriptSpend(['nothing']), null);
});

test('record keeps the newest 1000 entries', () => {
  for (let i = 0; i < 1003; i++) record({ what: `n${i}`, page: 'p', quoted: 0 });
  const log = loadSpend().log;
  assert.equal(log.length, 1000);
  assert.equal(log[0].what, 'n3');
});

test('nothing stored or returned carries the login', async () => {
  const r = await guard({ quoted: 0.002, client: fake(reply()), month: '2026-12' });
  record({ what: 'x', page: 'newsroom', quoted: 0.002 });
  assert.doesNotMatch(JSON.stringify(r) + fs.readFileSync(spendPath, 'utf8'), /secret@example\.com|login/);
});

// ---- The Spend API (lib/api/ext/spend.mjs) ----

const { makeSpendRoutes, routes: spendRoutes } = await import('../lib/api/ext/spend.mjs');
const handlerOf = (rs, method, p) => rs.find((r) => r.method === method && r.path === p).handler;
const openWith =
  (r, calls = { n: 0, closed: 0 }) =>
  async () => ({
    call: async () => {
      calls.n += 1;
      return typeof r === 'function' ? r() : r;
    },
    close: () => {
      calls.closed += 1;
    },
  });

test('the spend routes are exported for the desk to load', () => {
  assert.ok(Array.isArray(spendRoutes));
  assert.ok(handlerOf(spendRoutes, 'GET', '/api/spend'));
  assert.ok(handlerOf(spendRoutes, 'POST', '/api/spend/limit'));
});

test('GET /api/spend gives the account total, the desk total, the line and the log newest first', async () => {
  record({ what: 'first', page: '/a', quoted: 0.1, actual: 0.1, at: '2026-12-02T10:00:00.000Z' });
  record({ what: 'second', page: '/b', quoted: 0.25, actual: null, at: '2026-12-03T10:00:00.000Z' });
  record({ what: 'old', page: '/c', quoted: 5, actual: 5, at: '2026-11-03T10:00:00.000Z' });
  const rs = makeSpendRoutes({ open: openWith(reply({ lifetime: 20, day: 0, dayValue: '2026-12-01' })) });
  const first = await handlerOf(rs, 'GET', '/api/spend')({});
  assert.equal(first.month, '2026-12');
  assert.equal(first.monthName, 'December 2026');
  assert.equal(first.limit, 10);
  assert.equal(first.account, 0);
  assert.ok(Math.abs(first.desk - 0.35) < 1e-9);
  assert.match(first.line, /This month so far: \$0\.35 of your \$10\.00 limit\./);
  assert.deepEqual(
    first.log.map((e) => e.what),
    ['old', 'second', 'first']
  );
  assert.deepEqual(Object.keys(first.log[0]).sort(), ['actual', 'at', 'page', 'quoted', 'what']);
  assert.ok(first.sources && 'through' in first, 'carries the envelope');
  assert.doesNotMatch(JSON.stringify(first), /login|secret@example\.com/);
});

test('GET /api/spend uses the larger of the account and the desk log, and counts from the first read', async () => {
  const rs = makeSpendRoutes({ open: openWith(reply({ lifetime: 20, day: 0, dayValue: '2026-12-01' })) });
  await handlerOf(rs, 'GET', '/api/spend')({});
  const later = makeSpendRoutes({ open: openWith(reply({ lifetime: 23.5, day: 3.5, dayValue: '2026-12-19' })) });
  const r = await handlerOf(later, 'GET', '/api/spend')({});
  assert.equal(r.account, 3.5);
  assert.match(r.line, /\$3\.50 of your \$10\.00 limit/);
});

test('GET /api/spend with a failing open falls back to the desk log', async () => {
  record({ what: 'x', page: '/a', quoted: 0.4, actual: 0.4, at: '2026-12-02T10:00:00.000Z' });
  const rs = makeSpendRoutes({
    open: async () => {
      throw new Error('no dfs');
    },
  });
  const r = await handlerOf(rs, 'GET', '/api/spend')({});
  assert.equal(r.account, null);
  assert.equal(r.desk, 0.4);
  assert.match(r.line, /\$0\.40 of your \$10\.00 limit\./);
  assert.match(r.line, /could not be read, so this counts only the checks run from the desk/);
});

test('GET /api/spend with an unreadable reply also falls back, and closes the client', async () => {
  const calls = { n: 0, closed: 0 };
  const rs = makeSpendRoutes({ open: openWith({ tasks: [] }, calls) });
  const r = await handlerOf(rs, 'GET', '/api/spend')({});
  assert.equal(r.account, null);
  assert.equal(calls.closed, 1);
});

test('the account total is cached for 5 minutes, per month', async () => {
  const calls = { n: 0, closed: 0 };
  let t = 1_000_000;
  const rs = makeSpendRoutes({ open: openWith(reply({ lifetime: 20, day: 0 }), calls), now: () => t });
  const get = handlerOf(rs, 'GET', '/api/spend');
  await get({});
  await get({});
  assert.equal(calls.n, 1);
  t += 4 * 60 * 1000;
  await get({});
  assert.equal(calls.n, 1);
  t += 2 * 60 * 1000;
  await get({});
  assert.equal(calls.n, 2);
});

test('a failed read is not kept as a result: the next try after the wait reads again', async () => {
  let fail = true;
  let t = 9_000_000;
  const rs = makeSpendRoutes({
    open: async () => {
      if (fail) throw new Error('down');
      return { call: async () => reply({ lifetime: 20 }), close() {} };
    },
    now: () => t,
  });
  const get = handlerOf(rs, 'GET', '/api/spend');
  assert.equal((await get({})).account, null);
  fail = false;
  t += 61 * 1000;
  assert.equal((await get({})).account, 0);
});

test('POST /api/spend/limit saves the limit and says so', async () => {
  const rs = makeSpendRoutes({ open: openWith(reply()) });
  const out = await handlerOf(rs, 'POST', '/api/spend/limit')({ body: async () => ({ limit: '12.50' }) });
  assert.deepEqual(out, { limit: 12.5, message: 'Saved. The limit is now $12.50 a month.' });
  assert.equal(loadSpend().limit, 12.5);
  const page = await handlerOf(rs, 'GET', '/api/spend')({});
  assert.equal(page.limit, 12.5);
});

test('POST /api/spend/limit refuses junk with the plain 400 sentence', async () => {
  const rs = makeSpendRoutes({ open: openWith(reply()) });
  const post = handlerOf(rs, 'POST', '/api/spend/limit');
  await assert.rejects(
    () => post({ body: async () => ({ limit: 'ten' }) }),
    (e) => e.status === 400 && /from 1 to 1000/.test(e.message)
  );
  await assert.rejects(
    () => post({ body: async () => [] }),
    (e) => e.status === 400
  );
  assert.equal(loadSpend().limit, 10);
});

test('the log is capped at the newest 200 entries', async () => {
  for (let i = 0; i < 230; i++) record({ what: `n${i}`, page: 'p', quoted: 0, at: '2026-12-01T00:00:00.000Z' });
  const rs = makeSpendRoutes({ open: openWith(reply()) });
  const r = await handlerOf(rs, 'GET', '/api/spend')({});
  assert.equal(r.log.length, 200);
  assert.equal(r.log[0].what, 'n229');
});

test('GET /api/spend returns since when counting began mid-month, else null', async () => {
  const mid = makeSpendRoutes({ open: openWith(reply({ lifetime: 20, day: 0, dayValue: '2026-12-19' })) });
  assert.equal((await handlerOf(mid, 'GET', '/api/spend')({})).since, '2026-12-19');
  reset();
  const first = makeSpendRoutes({ open: openWith(reply({ lifetime: 20, day: 0, dayValue: '2026-12-01' })) });
  assert.equal((await handlerOf(first, 'GET', '/api/spend')({})).since, null);
  const down = makeSpendRoutes({
    open: async () => {
      throw new Error('down');
    },
  });
  assert.equal((await handlerOf(down, 'GET', '/api/spend')({})).since, null);
});

test('a failed account read is remembered for 60 seconds', async () => {
  let opens = 0;
  let t = 5_000_000;
  const rs = makeSpendRoutes({
    open: async () => {
      opens += 1;
      throw new Error('down');
    },
    now: () => t,
  });
  const get = handlerOf(rs, 'GET', '/api/spend');
  await get({});
  assert.equal(opens, 1);
  t += 30 * 1000;
  const again = await get({});
  assert.equal(opens, 1);
  assert.equal(again.account, null);
  t += 31 * 1000;
  await get({});
  assert.equal(opens, 2);
});

test('a paid check written to the log makes the cached account figure stale', async () => {
  const calls = { n: 0, closed: 0 };
  const t = 1_000_000;
  const rs = makeSpendRoutes({ open: openWith(reply({ lifetime: 20, day: 0 }), calls), now: () => t });
  const get = handlerOf(rs, 'GET', '/api/spend');
  await get({});
  await get({});
  assert.equal(calls.n, 1, 'the second read came from the cache');
  const before = logVersion();
  record({ what: 'paid', page: '/a', quoted: 0.62, actual: 0.62 });
  assert.equal(logVersion(), before + 1);
  await get({});
  assert.equal(calls.n, 2, 'a log write means the account is read again');
  await get({});
  assert.equal(calls.n, 2, 'and the new read is cached again');
});

test('a log write also drops a remembered failure', async () => {
  let opens = 0;
  const t = 7_000_000;
  const rs = makeSpendRoutes({
    open: async () => {
      opens += 1;
      throw new Error('down');
    },
    now: () => t,
  });
  const get = handlerOf(rs, 'GET', '/api/spend');
  await get({});
  await get({});
  assert.equal(opens, 1);
  record({ what: 'paid', page: '/a', quoted: 0.62, actual: 0.62 });
  await get({});
  assert.equal(opens, 2);
});
