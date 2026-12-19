# SEO Desk Data Tab, Stage 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put every existing measuring page under one Data entry with tabs, and put every paid DataForSEO call behind one money guard with a $10 monthly limit, a spend log and a Spend tab.

**Architecture:** A new server module `seo-desk/lib/spend.mjs` owns the limit, the log and the guard; it reads the account's month spend from DataForSEO's free `/v3/appendix/user_data` through the existing MCP client and falls back to the desk's own log. The two existing paid paths (the Newsroom results-page check and the AI citation job) call the guard before spending and record after. In the browser, a new `static/views/data-tabs.js` defines the Data tabs; `app.js` draws the tab strip above any Data page; existing routes and view modules stay as they are, so every old address keeps working.

**Tech Stack:** Plain Node (ESM `.mjs`), `node --test`, vanilla browser JS views (`render(el, ctx)` contract in `seo-desk/static/README-views.md`), JSON state under the untracked `seo-desk/data/`.

**Spec:** `docs/superpowers/specs/2026-12-19-seo-desk-data-tab-design.md` (stage 1 of 8). OpenSEO reference: `docs/superpowers/specs/2026-12-19-openseo-catalog.md`.

## Global Constraints

- No DataForSEO money spent without a confirmed press: every paid route refuses a body without `{"confirm": true}` (the existing pattern), then runs the guard, then spends.
- Monthly limit default **$10**, counted against the account's whole DataForSEO spend for the calendar month (desk's month = `YYYY-MM` of the desk's today); falls back to the desk's own log when the account total cannot be read, and says so.
- The DataForSEO login never appears in a response, the spend log, a test fixture, a log line or the repo. `.mcp.json` is never read except by `lib/mcp-client.mjs` as today, never printed. The repo is public.
- All page text: plain words, no em or en dashes (U+2013, U+2014), every number says its dates.
- Old addresses `#/performance #/queries #/pages #/audit #/ai #/visitors #/keywords #/competitors` render the same view as today.
- Tests never call the real DataForSEO: inject a fake client. Exception: Task 1 Step 1 makes one free `user_data` call to capture a redacted fixture.
- `npm run -s test:seo-desk` green after every task (1024 tests pass today). Prettier on changed files only before each commit (`npx prettier --write <files>` then `--check`). Commit only the files the task names; never commit `seo-desk/data/` or `docs/seo/data/worked-example-2026-11-23/`.
- Do not touch `src/pages/index.astro`, `src/pages/product.astro`, `src/components/common/StoryVideo.astro` (another session owns them).

## Review Focus

1. DataForSEO's `user_data` is slow, fails, or needs sign-in: the guard must not block the press; it falls back to the desk log and the dialog line says the account total could not be read (Task 1 test `guard falls back to the desk log`).
2. Spend at a month boundary: an entry dated 2026-11-30 must not count toward December (Task 1 test `month spend counts only this month`).
3. Junk limit input ("ten", 0, -5, 5000, 10.555): refused with one plain sentence, limit unchanged (Task 1 test `setLimit refuses junk`).
4. Missing or corrupt `state/spend.json`: limit 10, empty log, no crash (Task 1 test `loadSpend survives a missing or broken file`).
5. The login leaking from the `user_data` reply into stored state or a response (Task 1 test `nothing stored or returned carries the login`; Task 4 test on `GET /api/spend`).

---

### Task 1: The money guard and spend log (`lib/spend.mjs`)

**Files:**
- Create: `seo-desk/lib/spend.mjs`
- Create: `seo-desk/tests/spend.test.mjs`
- Create: `seo-desk/tests/fixtures/dfs-user-data.json` (redacted)

**Interfaces:**
- Produces (all exported from `lib/spend.mjs`):
  - `SPEND_FILE = 'state/spend.json'`, `DEFAULT_LIMIT = 10`
  - `dollars(n: number) -> string`: `$0.002` below one cent (3 decimals), else 2 decimals (`$0.62`, `$10.00`)
  - `loadSpend() -> { limit: number, log: Entry[] }` where `Entry = { at: string /*ISO*/, what: string, page: string, quoted: number, actual: number|null }`
  - `setLimit(value: unknown) -> { limit: number }`; throws `Error` with `status: 400` and message `The limit is a dollar amount from 1 to 1000, such as 10 or 12.50.`
  - `deskMonthSpend(log: Entry[], month: 'YYYY-MM') -> number` (sums `actual ?? quoted` of entries whose `at` starts with `month`)
  - `accountMonthSpend(client, month) -> Promise<number|null>`: one `client.call('api_request', { method: 'GET', path: '/v3/appendix/user_data' })`; returns the month's total from the reply's daily money statistics, or `null` on any error or unexpected shape. Never returns or stores anything else from the reply.
  - `guard({ quoted: number, client, month: string }) -> Promise<{ monthSoFar: number, limit: number, source: 'account'|'desk', line: string }>`; throws `Error` with `status: 409` when `monthSoFar + quoted > limit`
  - `spendLine({ monthSoFar, limit, source }) -> string`: `This month so far: $0.62 of your $10.00 limit.`; when `source === 'desk'` adds ` DataForSEO's own total could not be read, so this counts only the checks run from the desk.`
  - `record({ what, page, quoted, actual = null, at = new Date().toISOString() }) -> Entry` (appends; keeps the newest 1000 entries)
  - `parseScriptSpend(lines: string[]) -> number|null`: the last match of `/Total spend this run(?: \(dataset \+ probes\))?: \$([0-9]+(?:\.[0-9]+)?)/`

- [ ] **Step 1: Capture the fixture (one free call).** With the desk's own client (`openServer(SERVER_KEYS.dfs)` from `lib/mcp-client.mjs`), call `api_request` GET `/v3/appendix/user_data` once (DataForSEO docs: "Your account will not be charged"). Save only `tasks[0].result[0].money` to `tests/fixtures/dfs-user-data.json`, wrapped as `{"tasks":[{"result":[{"money": ...}]}]}`. Do not save `login`, `rates`, `limits` or `price`. Confirm with `grep -ci login seo-desk/tests/fixtures/dfs-user-data.json` → `0`. Read the fixture to learn where the daily spend sits (the docs name `money.statistics.day` entries with a `yyyy-MM-dd` `value` and a `total`); `accountMonthSpend` reads exactly that shape.

- [ ] **Step 2: Write the failing tests** in `tests/spend.test.mjs`. Point the store at a temp dir the way other desk tests do (read `lib/store.mjs` `dataDir()` and copy the pattern from an existing test that writes state). Tests:

```js
test('dollars shows tenths of a cent under one cent', () => {
  assert.equal(dollars(0.002), '$0.002');
  assert.equal(dollars(0.62), '$0.62');
  assert.equal(dollars(10), '$10.00');
});
test('loadSpend survives a missing or broken file', () => {
  /* no file */ assert.deepEqual(loadSpend(), { limit: 10, log: [] });
  /* write 'not json' to state/spend.json */ assert.deepEqual(loadSpend(), { limit: 10, log: [] });
});
test('setLimit refuses junk', () => {
  for (const v of ['ten', 0, -5, 5000, 10.555, null])
    assert.throws(() => setLimit(v), (e) => e.status === 400 && /1 to 1000/.test(e.message));
  assert.equal(loadSpend().limit, 10);
  assert.deepEqual(setLimit(12.5), { limit: 12.5 });
  assert.deepEqual(setLimit('25'), { limit: 25 });
});
test('month spend counts only this month', () => {
  const log = [
    { at: '2026-11-30T23:00:00Z', quoted: 5, actual: 5 },
    { at: '2026-12-02T10:00:00Z', quoted: 0.62, actual: 0.61 },
    { at: '2026-12-03T10:00:00Z', quoted: 0.002, actual: null },
  ];
  assert.equal(Number(deskMonthSpend(log, '2026-12').toFixed(3)), 0.612);
});
test('guard uses the account total and refuses past the limit', async () => {
  // fake client returns the fixture with this month's days summing to 9.99
  await assert.rejects(guard({ quoted: 0.02, client: fake(9.99), month: '2026-12' }), (e) => e.status === 409 && /\$10\.00 monthly limit/.test(e.message));
  const ok = await guard({ quoted: 0.002, client: fake(1.5), month: '2026-12' });
  assert.equal(ok.source, 'account');
  assert.equal(ok.line, 'This month so far: $1.50 of your $10.00 limit.');
});
test('guard falls back to the desk log', async () => {
  const ok = await guard({ quoted: 0.002, client: { call: async () => { throw new Error('timeout'); } }, month: '2026-12' });
  assert.equal(ok.source, 'desk');
  assert.match(ok.line, /could not be read/);
});
test('record appends and parseScriptSpend reads the script total', () => {
  record({ what: 'AI citation check', page: 'ai', quoted: 0.62, actual: 0.613 });
  assert.equal(loadSpend().log.at(-1).actual, 0.613);
  assert.equal(parseScriptSpend(['x', 'Total spend this run: $0.613']), 0.613);
  assert.equal(parseScriptSpend(['Total spend this run (dataset + probes): $1.080']), 1.08);
  assert.equal(parseScriptSpend(['nothing']), null);
});
test('nothing stored or returned carries the login', async () => {
  const client = { call: async () => ({ tasks: [{ result: [{ login: 'secret@example.com', money: fixtureMoney }] }] }) };
  const r = await guard({ quoted: 0.002, client, month: '2026-12' });
  record({ what: 'x', page: 'newsroom', quoted: 0.002 });
  assert.doesNotMatch(JSON.stringify(r) + fs.readFileSync(spendPath, 'utf8'), /secret@example\.com|login/);
});
```

The 409 message (exact copy): `This would pass your $10.00 monthly limit for DataForSEO: $9.99 spent so far this month, and this costs about $0.02. Raise the limit on Data > Spend to go ahead.`

- [ ] **Step 3: Run** `node --test seo-desk/tests/spend.test.mjs`. Expected: FAIL, `lib/spend.mjs` missing.
- [ ] **Step 4: Implement `lib/spend.mjs`** to the interfaces above, using `readJson`/`writeJson` from `lib/store.mjs`. `guard` gives `accountMonthSpend` 20 seconds (`Promise.race` with a timer) before falling back.
- [ ] **Step 5: Run** the file, then `npm run -s test:seo-desk`. Expected: all pass.
- [ ] **Step 6: Commit** `seo-desk/lib/spend.mjs seo-desk/tests/spend.test.mjs seo-desk/tests/fixtures/dfs-user-data.json` as `feat(seo-desk): money guard and spend log for DataForSEO calls`.

### Task 2: The results-page check goes through the guard

**Files:**
- Modify: `seo-desk/lib/api/newsroom-actions.mjs` (`checkSerp`, around lines 170-255)
- Test: `seo-desk/tests/newsroom-api.test.mjs`

**Interfaces:**
- Consumes: `guard`, `record`, `deskToday`-derived month (`model.today.slice(0, 7)`) from Task 1.
- Produces: `export const SERP_PRICE = 0.002` in `newsroom-actions.mjs`; `checkSerp` reply gains `spend: { line: string }`.

- [ ] **Step 1: Write failing tests** in `newsroom-api.test.mjs`, using the file's existing fake `openClient`, extended so `call('api_request', {path: '/v3/appendix/user_data'})` returns a month total:
  - `the results page check is refused past the monthly limit`: fake total 9.999 → status 409, the fake SERP path is never called, nothing appended to the spend log.
  - `a results page check is written to the spend log`: fake total 1 → succeeds; `loadSpend().log.at(-1)` has `what` = `Results page: "<query>"`, `page` = `newsroom`, `quoted` = 0.002, `actual` = the reply's top-level `cost` when it is a number, else `null`; the reply's `spend.line` starts `This month so far:`.
  - The existing test that a POST without `confirm` is refused still passes and still makes no client call.
- [ ] **Step 2: Run** `node --test seo-desk/tests/newsroom-api.test.mjs`. Expected: the two new tests FAIL.
- [ ] **Step 3: Implement.** In `checkSerp`, after the confirm and busy checks and after `openClient()`, call `guard({ quoted: SERP_PRICE, client, month })` on the same client, then the SERP call, then `record(...)`. A failed SERP call records nothing. Map a 409 from the guard straight through (it carries `status`).
- [ ] **Step 4: Run** the file and the whole suite. Expected: all pass.
- [ ] **Step 5: Commit** `seo-desk/lib/api/newsroom-actions.mjs seo-desk/tests/newsroom-api.test.mjs` as `feat(seo-desk): results page check counts against the DataForSEO limit`.

### Task 3: The AI citation job goes through the guard

**Files:**
- Modify: `seo-desk/lib/jobs.mjs` (the `citations` entry in `JOBS`, `createJobs` options, `finish`)
- Modify: `seo-desk/lib/api.mjs` (`post('/api/jobs/:key')`, `makeRoutes` options)
- Test: `seo-desk/tests/api.test.mjs`

**Interfaces:**
- Consumes: `guard`, `record`, `parseScriptSpend` (Task 1).
- Produces: a job definition may carry `spend: { what: string, page: string, quoted: number }`; the `citations` job gets `spend: { what: 'AI citation check', page: 'ai', quoted: 0.62 }`. `createJobs({ recordSpend = record })` and `makeRoutes({ jobs, spendGuard })` where `spendGuard(def) -> Promise<{ line }>` defaults to opening `openServer(SERVER_KEYS.dfs)`, running `guard`, closing the client.

- [ ] **Step 1: Write failing tests** in `api.test.mjs` (the file already builds routes with an injected `jobs`; add an injected `spendGuard`):
  - `the citation job is refused past the monthly limit`: `spendGuard` throws a 409 → the route answers 409 and `jobs.start` is never called.
  - `a finished citation job writes what it spent`: with the fake spawner the file already uses, have the script print `Total spend this run: $0.613` and exit 0 → `loadSpend().log.at(-1)` equals `{ what: 'AI citation check', page: 'ai', quoted: 0.62, actual: 0.613, at: <any> }`.
  - `a citation job that prints no total records the quoted price`: no total line, exit 0 → entry with `actual: null`.
  - `a job without a spend field never asks the guard`: start `competitors` → `spendGuard` not called.
- [ ] **Step 2: Run** `node --test seo-desk/tests/api.test.mjs`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.** Route: after the confirm check, `if (def.spend) await spendGuard(def)`, then `jobs.start`. Jobs: in `finish`, when `def.spend` and the job ran a script, call `recordSpend({ ...def.spend, actual: parseScriptSpend(job.lines) })`, success or failure alike (a failed run may still have spent). The citations job keeps its terminal behaviour and its `writes` to `docs/seo/aeo-trend.jsonl`; no reuse window.
- [ ] **Step 4: Run** the file and the whole suite. Expected: all pass.
- [ ] **Step 5: Commit** `seo-desk/lib/jobs.mjs seo-desk/lib/api.mjs seo-desk/tests/api.test.mjs` as `feat(seo-desk): AI citation check counts against the DataForSEO limit`.

### Task 4: Spend API and the Spend page

**Files:**
- Create: `seo-desk/lib/api/ext/spend.mjs`
- Create: `seo-desk/static/views/spend.js`
- Test: `seo-desk/tests/spend.test.mjs` (API part)

**Interfaces:**
- Consumes: Task 1 exports.
- Produces: `GET /api/spend` → `{ ...envelope(model), month: 'YYYY-MM', monthName: 'December 2026', limit, account: number|null, desk: number, line: string, log: Entry[] /* newest first, at most 200 */ }`; `POST /api/spend/limit` with `{ limit }` → `{ limit, message: 'Saved. The limit is now $12.50 a month.' }`. `makeSpendRoutes({ open = () => openServer(SERVER_KEYS.dfs) })`, `export const routes = makeSpendRoutes()`. The account total is cached in memory for 5 minutes.
- View route name `spend`, module `views/spend.js`, `PRINT_TITLE` not needed.

- [ ] **Step 1: Write failing tests:** `GET /api/spend` with a fake `open` returns `account` from the fake and `desk` from the log; with a failing `open` returns `account: null` and the fallback line; the JSON never contains `login`. `POST /api/spend/limit` with `'ten'` → 400 with the Task 1 message.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** the routes, then `views/spend.js` following `README-views.md`: title "Spend", the plain sentence `What the desk's paid checks have cost this month, against the limit you set. Every paid button asks you first.`; a This month block (DataForSEO account total for `monthName`, the desk's own checks, the limit, the line); a Limit block (number input, Save button, toast with the reply's `message`); a Log table (When, What, Page, Price quoted, Charged; "not reported" when `actual` is null; dates in the desk's long date format).
- [ ] **Step 4: Run** the suite. Expected: all pass.
- [ ] **Step 5: Commit** the three files as `feat(seo-desk): Spend page with the monthly limit and the log`.

### Task 5: One Data entry with tabs

**Files:**
- Create: `seo-desk/static/views/data-tabs.js`
- Modify: `seo-desk/static/views/nav.js` (NAV groups, `entryFor`)
- Modify: `seo-desk/static/app.js` (`ROUTES` gains `spend: 'spend'`; `OLD_ROUTES` gains `data: 'performance'`; `markCurrent`; `render` draws the strip)
- Modify: `seo-desk/static/app.css` (strip styles)
- Test: `seo-desk/tests/shell.test.mjs`

**Interfaces:**
- Consumes: `countView(entry, counts)` from `nav.js`; route `spend` from Task 4.
- Produces (from `data-tabs.js`):
  - `DATA_TABS`: `[{ tab, label, items: [{ route, label, explain, count?, tone?, unit? }] }]`, in this order and with these routes: `search` "Search" [performance, queries, pages]; `keywords` "Keywords" [keywords]; `competitors` "Competitors" [competitors]; `health` "Site health" [audit, carrying today's `auditToFix` count, tone `danger`, unit `['issue to fix','issues to fix']`]; `ai` "AI visibility" [ai]; `visitors` "Visitors" [visitors]; `spend` "Spend" [spend, explain `What the paid checks cost this month, against your limit.`]. Each moved item keeps today's `label` and `explain` from `nav.js` word for word.
  - `DATA_ENTRIES` (flat items), `dataTabFor(route) -> tab|undefined`, `dataStrip(h, route, counts) -> Element` (tab row; a second row of sub-tabs only when the tab has more than one item; the current ones carry `aria-current="page"`; each tab links to its first item).
- `nav.js`: groups become `Plan`, `Data`, `Insights`, `Workspace`. `Data` has one entry `{ route: 'data', label: 'Data', explain: 'Every number the desk measures in one place: search, keywords, competitors, site health, AI, visitors and spend.' }`. Workspace keeps Did it work?, Closed, Settings. `entryFor` also finds `DATA_ENTRIES`, so page titles stay right.

- [ ] **Step 1: Write failing tests** in `shell.test.mjs` (update the existing sidebar tests to the new order rather than deleting them):
  - `the sidebar has four groups and one Data entry`: groups `['Plan','Data','Insights','Workspace']`; Data items `['data']`.
  - `every old data page is a Data tab item and keeps its view`: for each of `performance queries pages keywords competitors audit ai visitors spend`, `dataTabFor(r)` is defined and `app.ROUTES[r]` is a module on disk; `performance → 'overview'`, `audit → 'health'` unchanged.
  - `#/data lands on Performance`: `resolveRoute('data')` → `{ name: 'performance', moved: true }`.
  - `entryFor keeps labels for Data pages`: `entryFor('audit').label === 'Technical audit'`.
  - `Data tab text has no dashes`: no U+2013/U+2014 in any `DATA_TABS` label or explain.
  - The existing "every route has a view module" and "the route table holds every page" tests updated to include `spend`.
- [ ] **Step 2: Run** `node --test seo-desk/tests/shell.test.mjs`. Expected: new tests FAIL.
- [ ] **Step 3: Implement.** `render` in `app.js`: when `dataTabFor(name)`, put `dataStrip(h, name, <current counts>)` before the view's nodes in `view.replaceChildren`. `markCurrent`: the sidebar Data link is current for any Data route. Strip CSS: one row of links styled like the desk's existing tab rows (reuse their classes if `app.css` has them; read it first), horizontal scroll on narrow screens.
- [ ] **Step 4: Run** the suite. Expected: all pass.
- [ ] **Step 5: Check in the browser.** Restart the desk (`launchctl kickstart -k gui/$(id -u)/com.pandeyg.os.seo-desk`), open http://127.0.0.1:8766 with the preview tool, and confirm: the sidebar shows Data; `#/data` opens Performance with the strip; every tab opens; Site health shows its count; `#/audit`, `#/ai`, `#/keywords`, `#/competitors` still open with the strip; a phone width (375) scrolls the strip; no console errors. Screenshot for the hand-over.
- [ ] **Step 6: Commit** the five files as `feat(seo-desk): one Data entry with tabs for every measuring page`.

### Task 6: Paid buttons show the month line, and the README says how money works

**Files:**
- Modify: `seo-desk/static/views/ai.js` (citation check confirm body, around line 43)
- Modify: `seo-desk/static/views/newsroom.js` (results page check confirm)
- Modify: `seo-desk/README.md` (sections "The layout", "What costs money", "Where the data lives")
- Test: `seo-desk/tests/views-phase3.test.mjs` or the file that already covers `ai.js` text (find it with `grep -l "Run it (" seo-desk/tests`)

**Interfaces:**
- Consumes: `GET /api/spend` (`line`, `limit`) from Task 4; 409 replies from Tasks 2 and 3.
- Produces: `export function withSpendLine(body: string, spend: { line?: string } | null) -> string` in `static/views/spend.js`: `body` plus a blank line plus `spend.line`; `body` unchanged when `spend` or `spend.line` is missing (the dialog still opens if `/api/spend` fails).

- [ ] **Step 1: Write failing tests** for `withSpendLine` (adds the line; unchanged on `null` and on `{}`), and check by reading both views that a 409 reply's message is what the toast shows (the existing error path shows `e.message`; confirm it, change only if it does not).
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** Before opening the confirm box, each view fetches `/api/spend` and appends `line` to the body; the run button keeps the price on it (`Run it (about $0.62)`). README: "What costs money" names the two paid buttons, the $10 default limit, the Spend tab, and that the limit counts all DataForSEO spending on the account; "The layout" describes Data and its tabs; "Where the data lives" adds `data/state/spend.json`.
- [ ] **Step 4: Run** the suite; repeat the browser check for both dialogs (cancel each, so nothing is spent).
- [ ] **Step 5: Commit** the changed files as `feat(seo-desk): paid buttons show this month's spend against the limit`.

---

## Stages 2 to 8 (outline only; each gets its own plan when it starts)

- **2. Keyword research and saved keywords**, plus the Bing sub-tab under Search (moved out of this stage to keep it to existing pages). Confirm endpoints and prices against DataForSEO docs; every call through `guard` with a 24-hour reuse window.
- **3. Competitor domain overview** (12-hour reuse).
- **4. Backlinks** (6-hour reuse). First, one call to confirm the account has Backlinks access with no recurring charge; stop and ask Pradeep if not.
- **5. Rank tracking** with "Check places now", live endpoint, history from presses only.
- **6. Page speed (Lighthouse).**
- **7. AI prompt research and tracking, and a Data landing summary.** Confirm LLM Mentions access first.
- **8. Local grid as a table, and a December recap view.**
