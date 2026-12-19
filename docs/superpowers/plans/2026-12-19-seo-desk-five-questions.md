# SEO Desk Five Questions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The desk's sidebar becomes five plain questions with tabs, every page opens with a "what to do here" line, cards show at most three buttons, long lists start short, and the top bar says in words whether the data is fresh.

**Architecture:** Layout and wording only, all in `seo-desk/static/`. One new module, `views/questions.js`, generalises the stage 1 Data tab strip to all five questions; the shell (`app.js`) draws the strip and the help line above every view without changing view modules, except where a view hard-codes a title, a cap or a button row. Card buttons are planned by one pure function so every state is testable without a DOM.

**Tech Stack:** Vanilla browser ES modules, Node 22 `node --test`, no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-19-seo-desk-five-questions-design.md` (approved by Pradeep 19 December 2026).

## Global Constraints

- No number, list, chart or action is removed; everything that exists stays reachable, at most one click deeper.
- No change to how anything is computed, ranked or judged. No server change except where a task names one.
- Every route name in `app.js` `ROUTES` stays; every address in `OLD_ROUTES` keeps working; `#/data` keeps landing on Performance.
- Plain words. No em or en dashes in any text (labels, explains, help lines, toasts, comments shown to the founder).
- No colour literal in any view or new module (tests/shell.test.mjs 'no colour literal' must stay green); reuse `app.css` variables.
- The main-button rule (`briefIsMain`, `BRIEF_HINT`; tests logic-p6.test.mjs:500 and newsroom.test.mjs:596) does not change.
- Tests that pin the old sidebar are rewritten to the new design, never deleted without a replacement.
- Full suite stays green: `npm run -s test:seo-desk` (1091 pass at the start).
- Prettier write then check on changed files only. Commit only the files the task names. Never push.

## Review Focus

1. Counts not loaded yet, or `/api/nav` failing: question links, tab strips and the top bar draw with no number and no error. (Task 1 and Task 2 tests pass `counts = null`.)
2. A card in each state (new, came-back, in-progress, done, ignored, snoozed, held, leave-it, competitor, limited by `only`) keeps every action it has today, split between visible and More. (Task 3 invariant test.)
3. The narrow screen (under 900 px), where the sidebar is a panel: five question links fit, the current one is lit, and the strip scrolls sideways. (Controller browser check after Task 1.)
4. Keyboard use of More: Enter opens it, arrow or Tab reaches every item, Esc closes it and focus returns to the More button. (Task 3 uses the existing `menu()`, which already does this; the controller checks it.)
5. Old addresses with parameters (`#/search?tab=pages`, `#/health`, `#/data`) land on the same page as before. (Task 1 keeps the existing old-address tests green and adds the three new short addresses.)

---

### Task 1: Five questions in the sidebar, a tab strip for each, and plain names

**Files:**
- Create: `seo-desk/static/views/questions.js`
- Modify: `seo-desk/static/views/nav.js` (NAV, `entryFor`, `insightLinks` and `INSIGHT_LINKS` removed, `updateCounts`)
- Modify: `seo-desk/static/app.js` (`OLD_ROUTES`, `markCurrent`, `render`, `loadCounts`)
- Modify: `seo-desk/static/views/insight.js` (h1 uses the entry label; drop the quick-links row), `views/keyword-map.js`, `views/internal-links.js`, `views/opportunities.js` (h1 from `entryFor`; drop the quick-links row where drawn)
- Modify: `seo-desk/static/app.css` (rename `.data-strip` rules to a shared `.q-strip`, keep sideways scroll)
- Test: `seo-desk/tests/shell.test.mjs`

**Interfaces:**
- Consumes: `DATA_TABS` from `views/data-tabs.js` (unchanged), `countSlot`, `countView` from `views/nav.js`.
- Produces, in `views/questions.js`:
  - `QUESTIONS: Array<{ key: 'do'|'site'|'improve'|'changes'|'ask', label: string, explain: string, count?: string, tone?: string, unit?: [string,string], tabs: Array<{ tab: string, label: string, items: Array<{route, label, explain, also?, count?, tone?, unit?}> }> }>`
  - `QUESTION_ENTRIES` (every item, flat), `questionFor(route) -> question | undefined`, `tabFor(route) -> tab | undefined`
  - `questionStrip(h, route, counts) -> Element` (class `q-strip`; same markup rules as stage 1 `dataStrip`: tab row, plus a sub-row when the tab has several items)
  - `entryFor(route)` in nav.js returns the item with its new `label` and `also` (the old SEO word) for every route.

The questions, in order (labels verbatim):

| key | label | count on the sidebar link | tabs (label: routes) |
| --- | --- | --- | --- |
| do | What should I do this week? | `worries`, tone danger, unit ['worry','worries'] | This week: week. Newsroom: newsroom (count `newsroom`). Monthly report: month |
| site | How is the site doing? | `auditToFix` as stage 1 | the seven `DATA_TABS`, unchanged |
| improve | What could I improve? | `opportunities`, unit ['idea','ideas'] | one tab per item: All ideas, ranked (opportunities); Pages losing views (decay, also 'Decay'); Almost on page one (runner-up, also 'Runner-up keywords'); Two pages, one search (cannibalization, also 'Cannibalization'); Searches with no page (content-gaps, also 'Content gaps'); Extra searches a page could win (secondary-keywords, also 'Secondary keywords'); Pages that need links (links, also 'Internal links'); Every search and its page (keyword-map, also 'Keyword map'). Each keeps its existing count key, tone and unit from today's NAV. |
| changes | Did my changes work? | none | Verdicts: results. Done and put away: closed |
| ask | Ask a question | none | none (the sidebar keeps the ask field under it, as `askBlock` does today) |

The sidebar: the five question links in that order, a divider, then Settings (route settings, label 'Settings', explain unchanged). No group labels. Each question link's `href` is its first tab's first route and its `dataset.route` is the question `key`. Explains for the question links (verbatim): do 'The few things worth doing this week, the news worth writing about, and the monthly report.'; site 'Every number the desk measures: search, keywords, competitors, site health, AI, visitors and spend.'; improve 'Every idea the desk found for making a page do better, ranked.'; changes 'Whether each page change helped, judged 28 days on, and everything you have finished.'; ask "Ask a question about your search data. Claude is given the desk's numbers and changes nothing."

`OLD_ROUTES` gains `do: 'week'`, `improve: 'opportunities'`, `site: 'performance'`; `data: 'performance'` stays.

- [ ] **Step 1: Rewrite the sidebar tests in `tests/shell.test.mjs`.** Replace 'the sidebar has four groups and one Data entry', 'the sidebar lists every entry once, in the order of the design', 'Newsroom sits in the Plan group' and 'the insight quick links row lists the six insights' with:
  - `the sidebar is five questions and Settings`: `NAV` question keys equal `['do','site','improve','changes','ask']` and the last sidebar entry is settings.
  - `every route is under exactly one question, or is Settings or a print view`: every key of `ROUTES` except `settings` and `print/week` has `questionFor(route)`; no route is in two questions.
  - `plain names replace the SEO words`: `entryFor('cannibalization').label === 'Two pages, one search'` and `.also === 'Cannibalization'`; the same for decay, runner-up, secondary-keywords, content-gaps, links, keyword-map with the table's values.
  - `question text has no dashes`: no U+2013 or U+2014 in any label, explain or also.
  - `the strip marks the current question's tab and has a sub-row only for a tab with several pages`: `questionStrip(fakeH, 'queries', null)` marks Search and Queries; `questionStrip(fakeH, 'decay', null)` has 8 tab links and no sub-row; `questionStrip(fakeH, 'week', null)` has 3 tab links.
  - `the strip draws with counts not loaded`: `questionStrip(fakeH, 'decay', null)` renders and its count slots are empty.
  - `short addresses land on the first tab`: `resolveRoute('do')`, `'improve'`, `'site'` give week, opportunities, performance.
  Keep every existing old-address test as is. Keep the stage 1 Data tests, pointing them at `QUESTIONS` where they imported `DATA_TABS` for the sidebar.
- [ ] **Step 2: Run** `node --test seo-desk/tests/shell.test.mjs`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `views/questions.js`, then nav.js (NAV built from QUESTIONS plus Settings; `buildGroups` draws the five links, a divider, Settings; `updateCounts` looks entries up in `QUESTION_ENTRIES` and the question links), then app.js: `markCurrent` lights the link whose `dataset.route` is `questionFor(name)?.key` (or `name` for settings); `render` draws `questionStrip` for any route with `questionFor(name)` except routes of the `ask` question; `loadCounts` refreshes `#view .q-strip`. Remove `insightLinks`/`INSIGHT_LINKS` and their calls. Each Improve page's h1 shows `entryFor(route).label` (insight.js stops preferring `data.term` for the h1).
- [ ] **Step 4: Run** the shell tests, then the full suite. Expected: PASS, 0 fail.
- [ ] **Step 5: Commit** `feat(seo-desk): the sidebar is five plain questions, each with its own tabs`.

### Task 2: The top bar says it in words, and no bare dash

**Files:**
- Create: `seo-desk/static/views/sources-line.js`
- Modify: `seo-desk/static/index.html:51-57` (the dots span becomes a link), `seo-desk/static/app.js` (`showSources`), `seo-desk/static/views/nav.js` (`countView`, the link title), `seo-desk/static/views/questions.js` (`questionStrip` link title), `seo-desk/static/views/settings.js` (an `id="data-sources"` on its sources section and scrolling to it when `params.show === 'sources'`), `seo-desk/static/app.css`
- Test: `seo-desk/tests/shell.test.mjs`

**Interfaces:**
- Produces: `sourcesLine(sources: Array<{source, status, error?, ageHours?}>, names: Record<string,string>) -> { text: string, problem: boolean }` in `views/sources-line.js` (pure). `SOURCE_NAMES` moves from app.js into this module and is exported.
- Produces: `linkTitle(entry, counts) -> string` in nav.js: the entry's explain, then, when `countView` has no number but has a reason, a space and the reason.

Rules for `sourcesLine` (strings verbatim):
- Counted sources: every status except `never`, `needs-sign-in` and paused (`paused: true`). Up to date: `status === 'fresh'` and no `error`. Problems, in source order: `stale` gives `<Name> has not refreshed for <N> <day|days>` with N = `Math.max(1, Math.round(ageHours / 24))`; `failed` gives `<Name> failed on its last pull`; fresh with an error gives `<Name> was pulled with a problem`.
- No problems: `All <C> data sources are up to date.` (C counted). One or more: `<U> of <C> data sources are up to date. ` followed by the problems joined with `; ` and a final `.`. No counted source: `No data has been pulled yet.` with `problem: true`.
- The line is an `<a href="#/settings?show=sources">` with class `sources-line`, tone `is-bad` when `problem`; "Data through ..." and Refresh now stay.

`countView` keeps its rules, except that the dash cases return `text: ''` (no badge) and keep `title` and `label`; the link that holds the slot (sidebar link or strip tab) carries `linkTitle(entry, counts)` as its title.

- [ ] **Step 1: Write failing tests**: `sourcesLine` with all fresh (8) gives `All 8 data sources are up to date.`; with one stale at ageHours 50 named Index checks gives `7 of 8 data sources are up to date. Index checks has not refreshed for 2 days.` and `problem: true`; with one `never` and seven fresh gives `All 7 data sources are up to date.`; with fresh plus error gives `was pulled with a problem`; with `[]` gives `No data has been pulled yet.`. `countView` for a missing key gives `text: ''` and `title: 'Not available yet.'`; for `auditToFix` 0 with `auditOld: true` gives `text: ''` and the old-audit title; `linkTitle` joins explain and reason. Update the existing K6 top bar test and any test that expected `DASH` from `countView`.
- [ ] **Step 2: Run** `node --test seo-desk/tests/shell.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement** as above. Settings scrolls its sources section into view when opened with `?show=sources`.
- [ ] **Step 4: Run** shell tests and the full suite. Expected: PASS.
- [ ] **Step 5: Commit** `feat(seo-desk): the top bar says in words whether the data is fresh`.

### Task 3: Cards show three buttons, the rest under More

**Files:**
- Modify: `seo-desk/static/views/card.js` (`actionButtons`, `linkButtons`, `fullCard`, `rowCard`, `doDone`; `sizePick` leaves the card)
- Modify: `seo-desk/static/app.js` (`menu()` items may be links; `confirmBox` takes an optional select)
- Test: `seo-desk/tests/logic-p6.test.mjs` (or a new `seo-desk/tests/card-buttons.test.mjs`)

**Interfaces:**
- Produces: `cardButtonPlan(n, options) -> { visible: string[], more: string[] }` in card.js (pure, exported). Keys: `seen, leave, brief, start, done, snooze, ignore, reopen, pin, unpin, note, brief-link, open-their, open-page, open-sc` and `extra:<label>` for each `options.extraActions` item. `visible` has at most 2 keys; `more` holds every other key the card offers today, in today's order (actionButtons order, then linkButtons order). `snooze` in More expands to four plain items: 'Snooze 1 week', 'Snooze 2 weeks', 'Snooze 4 weeks', 'Snooze until a date...' (same dates and prompt as `snoozeMenu`).
- Produces: `menu(anchor, items)` accepts `{ label, href }` items, drawn as `<a role="menuitem" target="_blank" rel="noopener noreferrer">`, alongside `{ label, onSelect }`.
- Produces: `confirmBox({ ..., select })` where `select = { label, options: [[value, text], ...], value }`; it draws a `<select>` above the buttons and, on confirm, sets `select.value` to the chosen value before resolving `true`.

Visible rules (from the spec, settled call 3):
- competitor: `['seen']` while not done or ignored, else `['reopen']`.
- leave-it (as `actionButtons` computes `leave`): `['leave']`.
- done or ignored: `['reopen']`.
- `briefIsMain`: `['brief', 'done']` (done only if offered).
- otherwise when Done is the main button: `['done', 'brief-link']` when the card has a brief, else `['done']` plus the first offered of `start`, `snooze`, `ignore`.
- limited by `options.only`: the first two of the allowed keys in today's order.
- held: the first two offered of `done`, `snooze`, `ignore`.
The third control is always a button 'More' (`aria-haspopup="menu"`) when `more` is not empty. Choice rows passed in `options.afterTitle` / `afterFacts` are untouched. The brief hint under a card stays where `briefIsMain` is true. Done on a page edit opens its confirm box with `select: { label: 'Size of this change', options: [['big','This was a big change'],['small','This was a small change']], value: sizePicked(n) }` and records the chosen size.

- [ ] **Step 1: Write failing tests**: for each of these fixtures, `cardButtonPlan` gives the visible list stated above and `visible ∪ more` equals the full list today's `actionButtons` + `linkButtons` produce for it (write the expected full list by hand per fixture): new card with brief and page link and Search Console link; in-progress card with brief; done card; ignored card; snoozed card; held card; leave-it card; competitor card with one page; cannibalization card with `only: ['done','snooze','ignore','reopen']` and `ignoreLabel: 'Dismiss'`; This week card with `extraActions: [{label:'Remove from this week'}]`. Also: no fixture has more than 2 visible keys; `confirmBox` select test through a fake modal if the existing tests have one, else assert `doDone` passes the select spec (read how logic-p6 tests drive card actions).
- [ ] **Step 2: Run.** Expected: FAIL (`cardButtonPlan` not exported).
- [ ] **Step 3: Implement** `cardButtonPlan`, then draw from it in `fullCard` and `rowCard` (row cards keep their `rowActions` and Details, and gain More only for what they hid before), extend `menu()` and `confirmBox`.
- [ ] **Step 4: Run** the card tests, `logic-p6.test.mjs`, then the full suite. Expected: PASS.
- [ ] **Step 5: Commit** `feat(seo-desk): cards show their main buttons and keep the rest under More`.

### Task 4: Newsroom cards get three buttons and the list starts at 10

**Files:**
- Modify: `seo-desk/static/views/newsroom.js` (its own `card()`; `CARDS_SHOWN`)
- Test: `seo-desk/tests/newsroom.test.mjs`

**Interfaces:**
- Consumes: `menu(anchor, items)` with link items from Task 3.
- Produces: `newsroomButtonPlan(story, state) -> { visible: string[], more: string[] }` exported from newsroom.js, same contract as `cardButtonPlan`: at most 2 visible (today's primary button first, then 'Pick for this week' when offered, else the next button in today's order), everything else under More, nothing lost.

- [ ] **Step 1: Write failing tests**: `newsroomButtonPlan` for a story not acted on (visible: Copy brief for Claude, Pick for this week), a picked story, a held story, a dropped story; each keeps every action today's card shows. `CARDS_SHOWN === 10`. The existing test 'Copy brief for Claude is the main button on a story not yet acted on' stays green.
- [ ] **Step 2: Run** `node --test seo-desk/tests/newsroom.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement.** The results page check button and its confirm (with the month line from stage 1) keep working from inside More or the "Your checks" fold, wherever it sits today.
- [ ] **Step 4: Run** newsroom tests and the full suite. Expected: PASS.
- [ ] **Step 5: Commit** `feat(seo-desk): Newsroom cards show two buttons and More, ten stories at first`.

### Task 5: Long lists start short, with one shared helper

**Files:**
- Create: `seo-desk/static/views/show-more.js`
- Modify: `seo-desk/static/views/insight.js` (`cardList`), `views/opportunities.js` (`PAGE_SIZE`), `views/keywords.js` (`foldList`), `views/audit.js` (`PAGES_SHOWN`), `views/visitors.js` (`BREAKDOWN_SHOWN`), `views/newsroom.js` (the story list cap from Task 4)
- Test: `seo-desk/tests/show-more.test.mjs`

**Interfaces:**
- Produces: `showFirst(h, items, { first = 10, step = 10, render, noun = ['item', 'items'] }) -> Element` in `views/show-more.js`: draws `render(item)` for the first `first` items, then a button `Show <k> more` (k = min(step, left)) and a button `Show all <N> <noun>` while items are left; pressing either draws more in place without a reload. `foldCount(first, total) -> { shown, left }` is the pure part, exported.
- `dataTable` in table.js keeps its own `pageSize` (tables are out of scope).

- [ ] **Step 1: Write failing tests** for `foldCount`: (10, 39) gives shown 10, left 29; (10, 7) gives shown 7, left 0; (10, 0) gives shown 0, left 0. And with a fake `h`, `showFirst` over 25 items renders 10 items, a 'Show 10 more' button and a 'Show all 25 items' button; over 7 items, no buttons.
- [ ] **Step 2: Run** `node --test seo-desk/tests/show-more.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement** `show-more.js`, then replace each listed cap with `showFirst`. Where a page has many full cards (insight pages, opportunities), use the row card variant (`renderCard` with `variant: 'row'`) for the list and `first: 5`, keeping Details to open the full card.
- [ ] **Step 4: Run** the new tests, the tests of each touched view, and the full suite. Expected: PASS.
- [ ] **Step 5: Commit** `feat(seo-desk): long lists start short, with one Show more`.

### Task 6: This week and Did it work? fold their sections

**Files:**
- Modify: `seo-desk/static/views/show-more.js` (add `fold`), `seo-desk/static/views/week.js`, `seo-desk/static/views/results.js`
- Test: `seo-desk/tests/show-more.test.mjs`, plus the existing week and results tests

**Interfaces:**
- Produces: `fold(h, { title, count, open = false, body }) -> Element`: a `<details class="fold">` whose `<summary>` reads `<title> (<count>)`; `body` is a function called once on first open, so closed folds cost nothing.
- Consumes: `showFirst` from Task 5.

On This week: the five priorities stay open. Worries is a fold, open when it has items, showing the first 3 with `showFirst(..., { first: 3 })`. Biggest opportunities, Leave alone, Waiting on you and Past weeks are closed folds with counts.
On Did it work?: the head and the five tiles stay. Verdicts is an open fold showing the newest 10. Due for a verdict is a fold, open when anything can be judged now. Still waiting, Leave alone, Notes, What we have learned and Timeline are closed folds with counts.

- [ ] **Step 1: Write failing tests**: `fold` with `open: false` renders a closed details with summary 'Verdicts (39)' and does not call `body`; with `open: true` calls it once. Read how the existing week and results tests build their pages; add one test each asserting the folds' titles, counts and open state for a fixture with worries and with nothing due.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the touched tests and the full suite. Expected: PASS.
- [ ] **Step 5: Commit** `feat(seo-desk): This week and Did it work? open on what matters, the rest folded`.

### Task 7: Every page opens with a "what to do here" line

**Files:**
- Modify: `seo-desk/static/views/questions.js` (a `help` sentence and an `also` word per item), `seo-desk/static/app.js` (`render`)
- Test: `seo-desk/tests/shell.test.mjs`

**Interfaces:**
- Produces: `helpLine(h, route) -> Element | null` in questions.js: a `<p class="help-line">` with the item's `help` sentence, then, when the item has `also`, a second small line `Also called <also>.`. `render` in app.js inserts it right after the view's first `h1` (`box.querySelector('h1')?.after(...)`); a view with no h1 gets nothing. Settings gets its own help sentence through an entry in questions.js for it.

Each `help` starts with "Use this page to" and is one sentence, then at most one short sentence on what to press. Two examples (verbatim): decay 'Use this page to find pages that are being shown less than before. Start with the top one: press Copy brief for Claude and paste it into Claude Code.'; spend 'Use this page to see what the paid checks cost this month. Change the limit here if you need more room.' Write the rest in the same voice, for every route in `QUESTION_ENTRIES` and settings.

- [ ] **Step 1: Write failing tests**: every route in `QUESTION_ENTRIES` and settings has a `help` that starts with 'Use this page to', is under 220 characters, and has no dashes; `helpLine(fakeH, 'decay')` has the help and 'Also called Decay.'; `helpLine(fakeH, 'week')` has no also line.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the shell tests and the full suite. Expected: PASS.
- [ ] **Step 5: Commit** `feat(seo-desk): every page opens with what to do on it`.

### After Task 7: acceptance measurement (controller)

Restart the desk (`launchctl kickstart -k gui/$(id -u)/com.pandeyg.os.seo-desk`), open it in the browser pane at 800 by 600, and run the measurement over every route: words, visible `<button>` elements inside `main` not inside a closed `details` or an open menu, and `scrollHeight / innerHeight`. Pass when: This week at most 5 screens and 25 buttons; Did it work? at most 6 screens; every Improve tab at most 6 screens; Newsroom at most 60 buttons; no card shows more than 3 buttons outside More; every route in `ROUTES` and `OLD_ROUTES` opens a page with no error. A page over target goes back to its task's implementer with the measured numbers.

### Task 8: The OpenSEO habits (spec addendum)

**Files:**
- Modify: `seo-desk/static/app.css`, `seo-desk/static/views/nav.js` (icons), `seo-desk/static/views/show-more.js` or a new `seo-desk/static/views/panel.js` (`panelHead`), `seo-desk/static/views/card.js` (no primary on card buttons), the list views that draw their own list header
- Test: `seo-desk/tests/shell.test.mjs`, `seo-desk/tests/card-buttons.test.mjs`, a new `seo-desk/tests/panel.test.mjs`

**Interfaces:**
- Produces: `NAV_ICONS` (key -> inline SVG markup string, `currentColor`, 16 by 16, `aria-hidden="true"`) for do, site, improve, changes, ask, settings; `panelHead(h, { title, count, actions = [] }) -> Element`: `<div class="panel-head">` holding an `h2.section-title` with the title, a `span.panel-count` with the count when it is a number, and a `div.panel-actions` with the actions.
- Consumes: `cardButtonPlan`, `moreButton` (Task 3/4), `fold` (Task 6).

- [ ] **Step 1: Write failing tests**: every NAV entry and Settings renders an `svg[aria-hidden="true"]`; `panelHead(fakeH, {title:'Keyword ideas', count:104, actions:[x]})` gives the title, '104' in `.panel-count`, and x inside `.panel-actions`; `count: undefined` draws no count; no card button carries `btn-primary` (card-buttons fixtures).
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** CSS: `.nav-link[aria-current='page']` is a filled rounded row (no inset bar); `.tiles` becomes a slim strip (tile padding about 10px 16px, `.tile-value` about 22px). Use `panelHead` on lists that today draw a title plus count plus buttons (grep `section-head`). Remove `btn-primary` from card buttons; keep it on at most one page-level action per page.
- [ ] **Step 4: Run** the touched tests and the full suite. Expected: PASS.
- [ ] **Step 5: Commit** `feat(seo-desk): calmer screens, after OpenSEO's look`.

Also in this task (spec items 8 and 9): numbers carry their context words, panel headers show "Updated <date, time>" where the data has a source date, list filters become chips with counts (`filterChips(h, {options:[{key,label,count}], current, onPick}) -> Element`, current chip `aria-pressed="true"`), and a two-view switch inside a panel header uses a segmented control. Tests: `filterChips` renders each label with its count and marks the current one; a panel header with `updated` shows "Updated " plus the date.

The controller then checks the addendum's acceptance in light and dark, with screenshots.

### Task 9: List beside its detail on the Improve pages (spec item 6)

**Files:**
- Create: `seo-desk/static/views/list-detail.js`
- Modify: `seo-desk/static/views/insight.js`, `seo-desk/static/views/opportunities.js`, `seo-desk/static/views/card.js` (render a full card into a given box), `seo-desk/static/app.css`
- Test: new `seo-desk/tests/list-detail.test.mjs`

**Interfaces:**
- Produces: `listDetail(h, { groups: [{ title, items }], rowOf(item) -> Element, detailOf(item) -> Element, keyOf(item), selected }) -> Element`: a two-column `div.list-detail` with a `role="listbox"` list (each row `role="option"`, `aria-selected`) and a detail box (`aria-live="polite"`). The first item is selected when `selected` is unset. Arrow up and down move the selection. Under 900 pixels wide (CSS), the detail box renders under the selected row.
- Consumes: `cardButtonPlan`, `renderCard` (full variant into the detail box), `showFirst` (the list keeps first 5, step 10, per group), `panelHead`, `filterChips` (Task 8).

- [ ] **Step 1: Write failing tests**: with two groups, rows show group titles with counts; the first item is selected and its detail drawn; selecting another row redraws the detail only; ArrowDown moves the selection; the selected key survives a redraw (module-level memory per page, like the open-fold memory in Task 6).
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** and switch the five Improve list pages to it, passing the same card options as today so the detail is today's full card.
- [ ] **Step 4: Run** the touched tests and the full suite. Expected: PASS.
- [ ] **Step 5: Commit** `feat(seo-desk): Improve pages show the list beside the item you picked`.

### Task 10: Biggest moves, up and down (spec item 7)

**Files:**
- Create: `seo-desk/static/views/moves.js`
- Modify: the views behind How is the site doing? (performance/search) and Did my changes work? (`results.js`), reading the targets data the desk already serves (find the route that returns `targetsView`)
- Test: new `seo-desk/tests/moves.test.mjs`

**Interfaces:**
- Produces: `biggestMoves(rows, { max = 5 }) -> { up: Row[], down: Row[], enough: boolean }` (pure; rows with `change` not null; up sorted by change descending, down by change ascending; `enough` when at least 3 rows are comparable) and `movesPanel(h, moves, { since }) -> Element`.
- Consumes: `targetsView` rows (`keyword`, `position`, `prevPosition`, `change`).

- [ ] **Step 1: Write failing tests**: `biggestMoves` on a fixture with 4 risers and 2 fallers returns them in order, capped at `max`; rows with `change: null` are ignored; fewer than 3 comparable rows gives `enough: false`; `movesPanel` shows "^ 3", the keyword and "8 -> 5" style old to new (written with words or arrows the desk already uses, no dashes), and with `enough: false` one plain line.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** and place the panel on both pages.
- [ ] **Step 4: Run** the touched tests and the full suite. Expected: PASS.
- [ ] **Step 5: Commit** `feat(seo-desk): biggest moves up and down, on the site and results pages`.
