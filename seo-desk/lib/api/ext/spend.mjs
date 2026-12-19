// The Spend page: what the desk's paid DataForSEO checks have cost this month against the limit the
// founder set, and the log of every paid check.
//
//   GET  /api/spend         month, limit, the account total (null when unreadable) and `since` (the
//                           date counting began, null when unreadable or when it is the 1st), the
//                           desk's own total, the plain line, the log newest first (at most 200)
//   POST /api/spend/limit   {limit}: saves the monthly limit
//
// The account total comes from the free DataForSEO user_data call and is kept in memory for five
// minutes (per month). A failed read is remembered for 60 seconds, so reloads do not each wait for it. Both are dropped as soon as a paid check is written to the log, so the page never shows a figure older than the guard's. The limit is local, so saving it leaves the cache alone.
// When DataForSEO cannot be opened the page still reads the desk's own log, like the money guard does.

import { buildModel, envelope } from '../model.mjs';
import { monthName } from '../../month.mjs';
import {
  loadSpend,
  logVersion,
  setLimit,
  deskMonthSpend,
  accountMonthSpend,
  spendLine,
  dollars,
} from '../../spend.mjs';
import { get, post, bodyOf } from '../kit.mjs';

export const CACHE_MS = 5 * 60 * 1000;
export const FAIL_MS = 60 * 1000;
export const LOG_LIMIT = 200;

// The same opener the money guard uses (20 second timeout). api.mjs loads this file, so it is loaded
// on first use instead of at the top, which would be a circular import.
const openDefault = async () => (await import('../../api.mjs')).openSpendClientDefault();

export function makeSpendRoutes({ open = openDefault, now = () => Date.now() } = {}) {
  let cached = null; // { month, at, version, value: { amount, since } }
  let failed = null; // { month, at, version }

  async function account(month, today) {
    // A paid check written to the log since the read means the account figure is older than it.
    const version = logVersion();
    if (cached && cached.month === month && cached.version === version && now() - cached.at < CACHE_MS)
      return cached.value;
    if (failed && failed.month === month && failed.version === version && now() - failed.at < FAIL_MS) return null;
    let client = null;
    let value = null;
    try {
      client = await open();
      value = await accountMonthSpend(client, month, { today });
    } catch {
      value = null;
    } finally {
      try {
        client?.close?.();
      } catch {
        // closing is best effort
      }
    }
    if (value) {
      cached = { month, at: now(), version, value };
      failed = null;
    } else failed = { month, at: now(), version };
    return value;
  }

  return [
    get('/api/spend', async () => {
      const model = buildModel();
      const { today } = model;
      const month = today.slice(0, 7);
      const { limit, log } = loadSpend();
      const acct = await account(month, today);
      const desk = deskMonthSpend(log, month);
      const monthSoFar = acct ? Math.max(acct.amount, desk) : desk;
      const line = spendLine({
        monthSoFar,
        limit,
        source: acct ? 'account' : 'desk',
        since: acct ? acct.since : null,
      });
      return {
        ...envelope(model),
        month,
        monthName: monthName(month),
        limit,
        account: acct ? acct.amount : null,
        since: acct && acct.since && acct.since.slice(8, 10) !== '01' ? acct.since : null,
        desk,
        line,
        log: [...log].reverse().slice(0, LOG_LIMIT),
      };
    }),
    post('/api/spend/limit', async (ctx) => {
      const { limit } = setLimit((await bodyOf(ctx)).limit);
      return { limit, message: `Saved. The limit is now ${dollars(limit)} a month.` };
    }),
  ];
}

export const routes = makeSpendRoutes();
