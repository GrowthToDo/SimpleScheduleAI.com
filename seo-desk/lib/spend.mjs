// The money guard for every paid DataForSEO button, and the desk's spend log.
//
// Everything lives in state/spend.json under the data directory (never committed):
//   limit    the monthly dollar limit (default $10)
//   log      what the desk spent, newest 1000 entries
//   account  { month, baseline, since }: where DataForSEO's own lifetime spend stood when the
//            desk first looked this month. The free /v3/appendix/user_data reply holds no
//            month total, only lifetime figures and today's spend, so the month total is
//            lifetime spend now minus that baseline.
//
// Only numbers and dates from the DataForSEO reply are ever kept. The reply also carries the
// account login; it is never stored, returned or logged.

import { readJson, writeJson } from './store.mjs';

export const SPEND_FILE = 'state/spend.json';
export const DEFAULT_LIMIT = 10;
const MAX_LOG = 1000;
const ACCOUNT_TIMEOUT_MS = 20000;
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const fail = (status, message) => Object.assign(new Error(message), { status });
const round6 = (n) => Math.round(n * 1e6) / 1e6;
const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

// $0.002 below one cent, else two decimals: $0.62, $10.00.
export function dollars(n) {
  const v = Number(n) || 0;
  return `$${v > 0 && v < 0.01 ? v.toFixed(3) : v.toFixed(2)}`;
}

function cleanAccount(a) {
  if (!a || typeof a !== 'object') return null;
  if (typeof a.month !== 'string' || !/^\d{4}-\d{2}$/.test(a.month)) return null;
  if (!isNum(a.baseline) || !isDate(a.since)) return null;
  return { month: a.month, baseline: a.baseline, since: a.since };
}

export function loadSpend() {
  const raw = readJson(SPEND_FILE, null);
  const limit = isNum(raw?.limit) && raw.limit >= 1 && raw.limit <= 1000 ? raw.limit : DEFAULT_LIMIT;
  const log = Array.isArray(raw?.log) ? raw.log : [];
  return { limit, log, account: cleanAccount(raw?.account) };
}

const save = (state) => writeJson(SPEND_FILE, { limit: state.limit, log: state.log, account: state.account });

export function setLimit(value) {
  const bad = () => fail(400, 'The limit is a dollar amount from 1 to 1000, such as 10 or 12.50.');
  if (value === null || value === undefined || typeof value === 'boolean') throw bad();
  const text = typeof value === 'string' ? value.trim() : value;
  if (text === '') throw bad();
  const n = Number(text);
  if (!Number.isFinite(n) || n < 1 || n > 1000 || Math.round(n * 100) / 100 !== n) throw bad();
  const state = loadSpend();
  state.limit = n;
  save(state);
  return { limit: n };
}

// The calendar date (YYYY-MM-DD) of a stored ISO time in this machine's own time zone, or '' when it
// is not a time. Log entries store UTC, but the desk's month and the Spend page follow the local day.
export function localDay(iso) {
  if (typeof iso !== 'string' || iso === '') return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

// Counts every write to the log (this process only), so a reader that keeps the DataForSEO account
// figure in memory can tell the figure is older than the last paid check.
let logWrites = 0;
export const logVersion = () => logWrites;

// Sum of actual (else quoted) for entries made in the month (YYYY-MM), by local calendar day.
export function deskMonthSpend(log, month) {
  let sum = 0;
  for (const e of Array.isArray(log) ? log : []) {
    if (!localDay(e?.at).startsWith(month)) continue;
    const n = e.actual ?? e.quoted;
    if (isNum(n)) sum += n;
  }
  return sum;
}

// DataForSEO's own spend this month, from the free user_data call. Returns
// { amount, since } or null on any error or unexpected shape. The first good read of a month
// stores the baseline (lifetime spend minus today's spend); later reads that month keep it.
export async function accountMonthSpend(
  client,
  month,
  { today: deskToday = new Date().toISOString().slice(0, 10) } = {}
) {
  try {
    const reply = await client.call('api_request', {
      method: 'GET',
      path: '/v3/appendix/user_data',
      noAiMode: true,
    });
    const money = reply?.tasks?.[0]?.result?.[0]?.money;
    const total = money?.total;
    const balance = money?.balance;
    const today = money?.statistics?.day?.total;
    if (!isNum(total) || !isNum(balance) || !isNum(today)) return null;
    const lifetime = total - balance;
    const dayValue = money.statistics.day.value;
    const state = loadSpend();
    let account = state.account;
    if (!account || account.month !== month) {
      const since = isDate(dayValue) ? dayValue : deskToday;
      account = { month, baseline: round6(lifetime - today), since };
      state.account = account;
      save(state);
    }
    return { amount: Math.max(0, round6(lifetime - account.baseline)), since: account.since };
  } catch {
    return null;
  }
}

const longDate = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;

export function spendLine({ monthSoFar, limit, source, since }) {
  const counted =
    source === 'account' && isDate(since) && since.slice(8, 10) !== '01' ? `, counted from ${longDate(since)}` : '';
  let line = `This month so far${counted}: ${dollars(monthSoFar)} of your ${dollars(limit)} limit.`;
  if (source === 'desk')
    line += " DataForSEO's own total could not be read, so this counts only the checks run from the desk.";
  return line;
}

// Reads the month's spend (account first, desk log as the fallback) and refuses with a 409 when
// this call would pass the limit.
export async function guard({ quoted, client, month, today }) {
  if (typeof quoted !== 'number' || !Number.isFinite(quoted) || quoted < 0)
    throw fail(400, 'The price of this check is missing, so it was not run.');
  const { limit, log } = loadSpend();
  let timer;
  let account = null;
  try {
    account = await Promise.race([
      accountMonthSpend(client, month, today ? { today } : undefined),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(null), ACCOUNT_TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
  const desk = deskMonthSpend(log, month);
  const source = account ? 'account' : 'desk';
  const monthSoFar = account ? Math.max(account.amount, desk) : desk;
  const since = account ? account.since : null;
  if (monthSoFar + quoted > limit + 1e-9)
    throw fail(
      409,
      `This would pass your ${dollars(limit)} monthly limit for DataForSEO: ${dollars(monthSoFar)} spent so far this month, and this costs about ${dollars(quoted)}. Raise the limit on Data > Spend to go ahead.`
    );
  return { monthSoFar, limit, source, since, line: spendLine({ monthSoFar, limit, source, since }) };
}

export function record({ what, page, quoted, actual = null, at = new Date().toISOString() }) {
  const entry = { at, what, page, quoted, actual };
  const state = loadSpend();
  state.log = [...state.log, entry].slice(-MAX_LOG);
  save(state);
  logWrites += 1;
  return entry;
}

const SCRIPT_TOTAL = /Total spend this run(?: \(dataset \+ probes\))?: \$([0-9]+(?:\.[0-9]+)?)/;

// The last "Total spend this run" figure a script printed, or null.
export function parseScriptSpend(lines) {
  let found = null;
  for (const line of Array.isArray(lines) ? lines : []) {
    const m = SCRIPT_TOTAL.exec(String(line));
    if (m) found = Number(m[1]);
  }
  return found;
}
