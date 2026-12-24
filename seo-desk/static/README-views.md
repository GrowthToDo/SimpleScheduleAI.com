# SEO Desk page views: the contract

The page shell (`index.html`, `app.css`, `app.js`, `theme.js`, `views/nav.js`, `views/questions.js`)
draws the sidebar, the tab strip above each page, the bar at the top of the content, and routes
`#/<name>` to a view module. Each page is one ES module, loaded by the browser as it is. No build step,
no npm packages, nothing fetched from the network except the desk's own `/api/...`.

### Routes and the sidebar

The sidebar is five questions and Settings. Every page sits under one question (`QUESTIONS` in
`views/questions.js`); the question's pages open as tabs in a strip above the page. `ROUTES` in `app.js`
maps each route to its module in `views/` (without `.js`):

| Route                | Module                                                                                                    | Question and tab                                           |
| -------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `ask`                | `ask` (a question answered by Claude from the desk's data; `q=` only fills the field)                     | Ask a question (no tabs; the ask field sits under it)      |
| `week`               | `week`                                                                                                    | What should I do this week?: This week                     |
| `newsroom`           | `newsroom` (news that fits the Newsroom method; `tab=covered`, `held`, `dropped` or `picked` opens a tab) | What should I do this week?: Newsroom                      |
| `month`              | `month` (one calendar month on one printable page; `m=2026-10` picks the month)                           | What should I do this week?: Monthly report                |
| `performance`        | `overview`                                                                                                | How is the site doing?: Search                             |
| `queries`            | `search` (the Searches list, its filter bar and where searches sit; `tab=targets` opens Target keywords)  | How is the site doing?: Search                             |
| `pages`              | `pages`                                                                                                   | How is the site doing?: Search                             |
| `keywords`           | `keywords`                                                                                                | How is the site doing?: Keywords                           |
| `competitors`        | `competitors`                                                                                             | How is the site doing?: Competitors                        |
| `audit`              | `health`                                                                                                  | How is the site doing?: Site health (count: issues to fix) |
| `ai`                 | `ai`                                                                                                      | How is the site doing?: AI visibility                      |
| `visitors`           | `visitors`                                                                                                | How is the site doing?: Visitors                           |
| `spend`              | `spend` (this month's paid-check spend against the limit, the box to change the limit, the log)           | How is the site doing?: Spend                              |
| `opportunities`      | `opportunities`                                                                                           | What could I improve?: All ideas, ranked                   |
| `decay`              | `decay` (drawn by `insight.js`)                                                                           | What could I improve?: Pages losing views                  |
| `runner-up`          | `runner-up` (drawn by `insight.js`)                                                                       | What could I improve?: Almost on page one                  |
| `cannibalization`    | `cannibalization` (drawn by `insight.js`)                                                                 | What could I improve?: Two pages, one search               |
| `content-gaps`       | `content-gaps` (drawn by `insight.js`)                                                                    | What could I improve?: Searches with no page               |
| `secondary-keywords` | `secondary-keywords` (drawn by `insight.js`)                                                              | What could I improve?: Extra searches a page could win     |
| `links`              | `internal-links` (wraps `links.js`)                                                                       | What could I improve?: Pages that need links               |
| `keyword-map`        | `keyword-map` (one table, counters that filter it)                                                        | What could I improve?: Every search and its page           |
| `results`            | `results`                                                                                                 | Did my changes work?: Verdicts                             |
| `closed`             | `closed` (everything marked Done, Ignored or put away)                                                    | Did my changes work?: Done and put away                    |
| `settings`           | `settings`                                                                                                | Below the divider, under no question                       |
| `print/week`         | `print-week` (the week's plan to print or save as a PDF; This week links to it)                           | not in the sidebar                                         |

Old addresses keep working (`OLD_ROUTES`, `resolveRoute`): `#/health` goes to `#/audit`, `#/data` and
`#/site` to `#/performance`, `#/do` to `#/week`, `#/improve` to `#/opportunities`, `#/changes` to `#/results`, `#/search` to
`#/performance`, a `#/search` link that names one of its lists or filters (`tab`, `q`, `pagefilter`,
`country`, `device`, dates) goes to `#/queries`, and `tab=pages` (on `#/search` or `#/queries`) goes to
`#/pages`, because the Pages list lives only there. Parameters are kept. The address is rewritten in
place, so Back does not bounce. Queries does not repeat Performance's big numbers, chart, countries or
devices. A hash that does not start with `#/` (the skip link's `#view`) is an in-page anchor, not an
address (`isRouteHash`); the skip link moves focus to the page without changing the address.

`views/questions.js` holds the five questions, their tabs and the page items under each tab (the site
question takes its tabs from `views/data-tabs.js`). Each item has a plain `label`, one `explain`
sentence for the hover text, a `help` sentence, and, for the pages that used to have a search word
for a name, `also` ("Decay", "Runner-up keywords"). `questionStrip(h, route, counts)` draws the tab
row above a page, and a row of sub-tabs when a tab holds several pages. The routes and view modules
did not change; only where they sit and what they are called.

Every page opens with one plain line under its heading: `helpLine(h, route)` in `views/questions.js`
draws the item's `help` ("Use this page to ... ", then what to press first) as `<p class="help-line">`,
and, when the item has `also`, a small second line "Also called Decay.". The shell inserts it right
after the first `h1` the view drew (`placeHelp`, called by `render` in `app.js`; an `h1` inside an element marked `data-help-before`, as the monthly report's sheet is, puts it above that element), so a view does not draw it and a view with no
`h1` gets none. The print view has no item and gets no line; the monthly report does not print it.
Write a new page's `help` the same way: start with "Use this page to", name the button as the page
labels it, no dashes, under 220 characters.

The sidebar is built in `views/nav.js` (`NAV`, `buildNav`): one link per question, each to its first
page, with a small grey line icon before its words (`NAV_ICONS`: hand-written 16 by 16 SVG strings drawn
in `currentColor`, `aria-hidden`; parsed with `DOMParser`, never from data) and its count on the right;
the current page is a filled rounded row (`--raised`), with no side bar; the Ask link carries the compact ask field (`askBlock`); a divider; then Settings.
Counts come from `GET /api/nav`. `views/counts.js` is the leaf module that turns a count into what is
shown (`countView(entry, counts)`, `countSlot`, `linkTitle`), so the sidebar and the tab strip share it (an
entry marked `noTick`, the question "How is the site doing?", shows no tick at zero; the Site health tab keeps it):
before the reply the slot is empty; a key the reply does not carry shows `-` and "Not available yet.";
a null count shows `-` and names the source that has not been pulled; the same words are in the link's
name for screen readers (visually hidden), with the visible number hidden from them. The shell recounts
after every successful POST, PUT or DELETE through `ctx.api` and after a refresh finishes, so a view
never has to. Under 900 px (`(max-width: 899px)`, the one query app.js, list-detail.js and the stylesheet share) the sidebar is a modal panel opened by the menu button ("Open the menu" /
"Close the menu") and closed by Esc, a tap outside it, or picking a page; while it is open the page
behind it is inert, and focus returns to the menu button when it closes. The panel carries its own
Close the menu button (`#side-close`), because the menu button sits in the inert area behind it. The
tab strip scrolls sideways when it is wider than the screen. The sticky top bar's height is measured
into `--topline-h`; anything else that sticks should sit at `top: calc(var(--topline-h) + 4px)`.

The top bar holds one sources line (`views/sources-line.js`, `sourcesLine(sources, names, {refreshing})`): a single
sentence about whether the data is fresh, linking to Settings, built from `GET /api/sources`; then the
"Data through" date and Refresh now. While a refresh runs the line says "Updating the data now." (the shell
passes `refreshing`). A stale source is told in hours under a day and in days after that; the AI citation check
(`dfs`) is never a refresh problem, because it runs only when you press Run citation check: it gets a plain
note after the sentence and does not set `problem`. Long lists start short with `showFirst` (`views/show-more.js`),
and a whole section folds behind its title with `fold` (same module); see Shared components below.

The Ask page is the fifth question and has no tab pages: `ASK_ENTRY` in `views/nav.js` is made from its
question, so its words cannot drift from the sidebar, and `buildNav(h, counts, {onAsk})` draws the
compact ask field under its link. The shell's `onAsk` hands the question to the page in memory
(`handOver`) and opens `#/ask`. `views/ask.js` reads `GET /api/ask`
(`available`, `reason`, `suggestions`, `history`), sends `POST /api/ask` `{question}` and `DELETE
/api/ask` (Clear). Asking spends a Claude run, so only the founder's own action in this tab asks: Enter,
the button, a suggestion, or a question handed over by the sidebar field (`takeHandedQuestion`). A
`q=` in the address only fills the field and is then dropped from it (`startAction`), so a link from
another site or an email cannot make the desk ask. The answer is untrusted text: `answerBlocks(text)` reads paragraphs (split on blank
lines), lines starting with "- " or a number and a full stop as list items, and `**bold**`, and
`renderAnswer(h, text)` builds them with text nodes only. Never `innerHTML`, never a link made from
the answer. Both are tested in `tests/ask.test.mjs`. While a question runs the field and the
suggestions are disabled; a failure shows the server's plain sentence with Try again.

`ctx.counts()` gives the last `/api/nav` counts (or null). `views/insight.js`
(`renderInsight(el, ctx, route)`) draws Cannibalization, Runner-up keywords, Secondary keywords,
Content gaps and Decay from `GET /api/insights/<route>`: the term as the title with its plain
sentence, a row of counters whose first number is the sidebar's count, then cards (or the Runner-up
table). The tab strip above is the shell's, not the view's. Its pure helpers (`stripHypothesis`, `dropKindText`, `runnerUpRows`,
`pageTwoCount`) are tested in `tests/views-phase3.test.mjs`. Each item's `priority`, `brief` and (for
Cannibalization) `measured` and `editPages` come from the server, with the hover line in
`priorityNote`; the page never works out a priority, a brief or a rule's number. Secondary keywords
lists the finished ones (`finished`) folded under the cards, each with Reopen.

Every sidebar number is the first number of its page, worked out by the same server function:
Internal links counts the link suggestions still to do (`/api/link-suggestions` `open`), All
opportunities the open ones (new, in progress or came back: `status=open`, the page's default view),
and on that view each type tab with its own insight page shows that page's count in its unit
(`types[].insightCount`, with `countNote` when a gap is several searches). `views/keyword-map.js` is the Keyword map; `views/print-week.js` the plan to
print. `#/opportunities?view=competing` now opens Cannibalization.

A page task replaces its own view module and does not edit `app.js`, `app.css`, `index.html`,
`theme.js`, `views/nav.js`, `views/questions.js`, `views/card.js`, `views/drawer.js`, `views/table.js`
or `chart.js`. If one of those needs a change, say so in the task report.

### Colours and themes

Dark is the default; Light is a switch in the sidebar foot (`theme.js`, kept in `localStorage`). Every
colour is a CSS variable, defined once for dark under `:root` and once for light under
`:root[data-theme='light']` at the top of `app.css`. No view and no rule below those two blocks names
a colour (no hex or `rgb()`); `tests/shell.test.mjs` fails on one. Use the variables: `--bg`,
`--surface` (cards, tables), `--wash` (hover, quiet fills), `--raised`, `--line`, `--line-strong`,
`--ink`, `--muted`, `--faint`, `--accent` (lines, bars, focus), `--accent-text` (text and links in the
accent), `--accent-wash`, `--accent-line`, `--warn`, `--warn-wash`, `--warn-line`, `--bad`,
`--bad-wash`, `--bad-line`, `--series-1`, `--series-2`, `--paper` (white in both themes, for images). Amber (`--warn`) and red (`--bad`) are for
warnings and critical states only. Motion is a 120 ms fade (`--fade`) at most.

## The view module

```js
export async function render(el, ctx) {
  const data = await ctx.api.get('/api/search?range=28');
  ctx.envelope(data); // updates the sources line and "Data through" at the top of the content
  ctx.mount(el, ctx.h('h1', { class: 'page-title' }, 'Search'), maybeNull); // the shell adds the help line after the h1
}
```

- `el` is a detached box. The shell swaps it in when `render` resolves, so a redraw never flashes an
  empty page. Do not measure sizes inside `render`; `lineChart` waits for a width on its own.
- Throwing (or a failed `ctx.api` call) shows a plain error banner with a Try again button.
- Use `ctx.mount(el, ...children)` or `ctx.h(...)` to add children: both skip `null`. The browser's
  own `el.append(null)` prints the word "null".
- Put `data-search` on the page's main search box: pressing `/` anywhere focuses it.

## ctx

| Field                                                                                               | What it does                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `route`                                                                                             | The route name, such as `'search'`.                                                                                                                                         |
| `params`                                                                                            | `URLSearchParams` of the part after `?` in the hash: `#/search?range=90` gives `params.get('range')`.                                                                       |
| `api.get(path)`, `api.post(path, body)`, `api.put`, `api.del(path, body?)`                          | JSON in and out. A string body is sent as `text/plain` (the AI CSV import). Rejects with `Error(message)` using the server's plain `{error}` sentence; `err.status` is set. |
| `toast(message, kind)`                                                                              | `kind`: `'info'` (default), `'success'`, `'error'`. An unhandled rejected promise also becomes an error toast.                                                              |
| `confirmBox({title, body, confirmLabel, cancelLabel, danger})`                                      | Resolves `true` or `false`. `body` keeps line breaks (`\n`).                                                                                                                |
| `promptBox({title, body, label, type, value, placeholder, min, confirmLabel, required, maxLength})` | Asks for one value. `type`: `'text'`, `'textarea'` or `'date'` (`min` is a `YYYY-MM-DD`). Resolves the trimmed text or `null`.                                              |
| `menu(anchor, [{label, onSelect}])`                                                                 | A small menu under a button (arrow keys and Esc work).                                                                                                                      |
| `copyText(text)`                                                                                    | Copies to the clipboard; resolves `true` or `false`.                                                                                                                        |
| `openDrawer(node, {title})`, `closeDrawer()`                                                        | The right side panel. Esc, the close button or a click outside closes it.                                                                                                   |
| `navigate(hash)`                                                                                    | Goes to `'#/opportunities?type=slipping'` (draws that page).                                                                                                                |
| `setParams({key: value})`                                                                           | Changes the hash query without drawing again (keep a search box's text in the address). `null` or `''` removes a key.                                                       |
| `reload()`                                                                                          | Draws the current page again with fresh data and keeps the scroll position. Call it after a POST.                                                                           |
| `envelope(data)`                                                                                    | Hands the API envelope (`sources`, `through`) to the bar at the top of the content.                                                                                         |
| `counts()`                                                                                          | The sidebar counts from the last `GET /api/nav`, or null before they arrive.                                                                                                |
| `h(tag, attrs, ...children)`                                                                        | Builds an element. `class`, `dataset`, `style` (object), `onclick` and other `on*` handlers, `value`, `checked`, `disabled`, `hidden`. Strings become text, never HTML.     |
| `mount(el, ...children)`                                                                            | Appends children, skipping `null`, `undefined` and `false`.                                                                                                                 |
| `fmt`                                                                                               | Formatting, below.                                                                                                                                                          |

`h`, `fmt`, `api` and the rest are also exported from `/app.js` for modules that need them outside
`render`: `import { h, fmt } from '../app.js';`.

### fmt

| Helper                              | Example                                                                                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fmt.num(v, {digits})`              | `12193` gives `12,193`; `null` gives `not enough data yet`                                                                                                          |
| `fmt.change(v, kind)`               | `'percent'`: `12` gives `+12%`, `-3.5` gives `-3.5%`; `'positions'`: `1.2` gives `1.2 places better`; `'count'`: `4` gives `+4`; `null` gives `not enough data yet` |
| `fmt.direction(v, {lowerIsBetter})` | `'up'`, `'down'` or `''`, for the `.tile-change.up` and `.down` colours                                                                                             |
| `fmt.date(iso)`                     | `2026-11-07` gives `7 November` (adds the year when it is not this year)                                                                                            |
| `fmt.dateShort(iso)`                | `7 Nov`                                                                                                                                                             |
| `fmt.range(r)`                      | `{start, end, text}` gives `r.text`, else `11 October to 7 November`                                                                                                |
| `fmt.position(v)`                   | `6.86` gives `6.9`; `null` gives `not enough data yet`                                                                                                              |
| `fmt.share(v, digits)`              | `0.46` gives `46%`, `0.0091` gives `0.9%`                                                                                                                           |
| `fmt.ago(iso)`                      | `just now`, `3 hours ago`, `2 days ago`                                                                                                                             |
| `fmt.plural(n, one, many)`          | `fmt.plural(3, 'page', 'pages')` gives `3 pages`                                                                                                                    |
| `fmt.isoPlus(days)`                 | today plus n days as `YYYY-MM-DD`, on this computer's calendar, like the server                                                                                     |
| `fmt.NOT_ENOUGH`                    | the exact text `not enough data yet`                                                                                                                                |

Every number on screen says the dates it covers (`fmt.range(data.range)`), and below a minimum the
page says `not enough data yet`. No em or en dashes in any text; plain words ("click rate", not
"CTR"). Search phrases from Google are data and are shown exactly as they come.

## Shared components

- `views/card.js` (insight options): `priority` (+ `priorityTitle`, the server's sentence), `chips`,
  `afterTitle`, `facts` (extra `[label, node]` rows), `afterFacts`, `endpoint(id)` (the POST address
  instead of `/api/item/<id>`), `only` (the actions offered), `ignoreAs: 'dismiss'` and `ignoreLabel`
  (a card whose button says Dismiss says Dismiss in its dialog and message too), `noPinNote`,
  `editPages` (the pages a Done edits; the confirm names every one, an empty list says no page edit is
  recorded) and `donePick` (Done first asks which page changed). A card shows its type's plain sentence
  (`explain`) under the badges. `postAction(ctx, path, body)` lives in `views/post-action.js` (no DOM, no
  `app.js`, tested in node) and is re-exported here: a 409 that carries `frozen`, `frozenPages` or
  `secondThisWeek` asks once per reason, then resends with `override: true`; any other refusal (such as
  "finished, press Reopen first") is the server's sentence as a plain message. Every Done on a page edit
  goes through it. The facts read Evidence and Recommendation (with the Hypothesis label).
- `views/card.js`: `renderCard(item, ctx, options)` draws an Opp, a week Card or a worry with at most
  two buttons and a More menu, and the Why this rank drawer. `cardButtonPlan(n, options)` is the one list
  (`{visible, more}`): the buttons that matter in the card's state show, and Start, Snooze (four plain
  entries), Ignore, Reopen, Pin, Add note, Copy brief for Claude, Open the page, Open in Search Console
  and a host page's extra actions sit under More. Done on a page edit asks the size of the change inside
  its confirm. `menu(anchor, items)` takes `{label, onSelect}` or `{label, href}` items;
  `confirmBox({..., select})` draws a pick above its buttons. Options: `variant: 'row'` for a compact line that
  opens into the card, `oppById` (Map) so week cards show their score, `extraActions`,
  `rowActions`, `rowButton` (a row also shows the card's first visible button that is not Done or Ignore, then Details), `selectable`, `onChange`. Item ids go in URLs through `encodeURIComponent`. Done on a
  live page change asks first, because it freezes the page for 28 days.
- `views/moves.js` (Biggest moves; pure, `h` is passed in). `biggestMoves(rows, {max = 5})` takes the `targetsView`
  rows and returns `{up, down, enough, comparable, total}`: a comparable row has a place in both periods, `up` rose
  by a place or more (biggest first), `down` fell by a place or more, `enough` is three or more comparable rows.
  `movesPanel(h, moves, {since, level})` draws "Rose" and "Fell" side by side (stacked under 700 px), one line a
  row; with too few comparable rows it is one muted line. `movesBlock(h, fmt, searchReply, {level})` is what the
  pages call: Performance (its own `/api/search?range=28` fetch, after the numbers) and Did it work? (the
  `/api/search` data it already pulls, after the numbers). No buttons, no links, no new data.
- `views/buyers.js` (Keywords, the By buyer tab, `#/keywords?tab=buyers`): `buyersPanel(data, ctx)` draws
  `GET /api/buyer-questions`, every search grouped by what the person is trying to get done, with its label (looks
  human, likely automated, not enough data), the reasons and two boxes that correct the desk (`POST`, saved in
  `state/buyer-questions.json`). The rules are in `lib/buyer-questions.mjs`; the page never works out a label.
- `views/leads.js` (Visitors, Website leads by source, folded at first): `leadsSection(ctx)` asks `GET /api/leads`
  when it is opened. The desk reads the lead tracker's totals and passes on counts only, never a name or an email;
  a closed tracker is said in words, never shown as zero. `SEO_DESK_LEADS_URL` points it elsewhere.
- `views/panel.js` (the calm-screen habits; pure, `h` is passed in). `panelHead(h, {title, count, actions = [],
updated, level = 'h2'})` draws `div.panel-head`: the title heading (`section-title`, none when there is no
  title), `span.panel-count` (only when `count` is a number), `span.panel-updated` ("Updated 16 Dec, 2:29 pm",
  only when `updated` is a Date or an ISO string; a bare date shows no time), and `div.panel-actions` on the
  right (search, Export, a segmented switch). `filterChips(h, {label, options: [{key, label, count}], current,
onPick})` is the one filter row: `div.chips role=group`, buttons `chip chip-btn` with `aria-pressed`, "Label
  count" (a filter with no count draws none, nothing is invented); pressing moves the pressed state by itself,
  then calls `onPick(key)`. `segmented(h, {...same})` is the same as one joined control (`div.segmented`) for a
  panel that switches between two or three views of the same data (Decay: Pages or Searches, Shown less or
  Shown more). `dataTable` takes `title`: its header line is then "Title count" on the left and the search box
  and Download CSV on the right (without a title the right side only). Converted: the Improve pages
  (Cannibalization, Decay, Runner-up, All ideas, Every search and its page), Newsroom, Keywords, Did it work?
  (verdict, timeline and Done and put away filters, the folds' header line), Site health's Page checks (with
  "Updated" from the latest audit's start) and AI visibility's assistant chips. `fold` keeps "Title (count)" as
  the heading's words, with the count in `span.fold-count` (muted).
- `views/show-more.js`: `showFirst(h, items, {first, step, render, noun, tag, listClass, onShow})` is the one way a
  long list starts short: the first `first` items, then `Show <k> more` and `Show all <N> <noun>`, drawn in
  place with no reload (what is drawn stays); when what is left is no more than `step`, only `Show all` is drawn. `foldCount(first, total)` is the pure part. The cluster conflicts on
  Two pages, one search (row cards, five at first), the Improve lists through `listDetail` (ten at first in each
  group); Pages (Site health), Visitors, Keywords folds and Newsroom use it too. `dataTable` keeps its own `pageSize`.
- `views/list-detail.js`: `listDetail(h, {groups: [{title, items}], rowOf, detailOf, keyOf, selected, label, memoryKey,
first, step, noun, onShow})` draws the Improve lists (All ideas, Pages losing views, Two pages one search, Extra
  searches a page could win, Searches with no page) as `div.list-detail`: a list on the left
  (each group's rows are a `role="listbox"` labelled with the group title, or the page `label`; each row is a
  `role="option"` with `aria-selected`, a roving `tabindex` and an `id`; Show more sits outside the listbox in
  `.ld-more`; a group with a title shows it with its count, one without shows no header; under 900 px the roles
  go and the picked row says `aria-current`; the checkbox of an unpicked row is `tabindex=-1`) and the item
  you picked on the right in `div.ld-detail` (`aria-live="polite"`), drawn by `detailOf` only when it is picked: the
  same full `renderCard` with the same options the page always passed, so every button, choice row, featured extra
  and `BRIEF_HINT` is unchanged. A row (`rowLine(h, {title, note, check})`) is one line: the title, a small muted
  score or count (`scoreNote`) and, on All ideas, the bulk-select box; it carries no buttons. Up and Down move the
  pick, Home and End go to the first and last row on view, Enter or Space on a row moves focus into the detail;
  a click on a row selects it (not a box or link inside it). Each group keeps `showFirst` (10, step 10) inside the
  list column. The pick is kept in a module-level Map under `memoryKey`, the page and the filter it shows (for example
  `opportunities:slipping:open:true`, `secondary-keywords:free`), so another filter never inherits it: after a Done the page
  reloads and, when the item has left the list, the item that took its place is picked (`pickSelection`); with `keepPlace: false`
  (All ideas while a search is typed) the first item is picked instead. Under
  900 px (CSS media query and a `matchMedia` check) the detail is drawn directly under the picked row and the right
  column is not drawn. `rowOf`, `detailOf` and `keyOf` are the page's; the helper never reads an item. The two
  columns are `minmax(260px, 2fr) 3fr`; the list scrolls on its own and the detail is sticky. After a draw the picked row is scrolled into the list's
  own box (`scrollToRow`, never the window), and `render()` in `app.js` puts focus that was inside `.ld-detail` on the
  picked row (`.ld-row[tabindex="0"]`, `preventScroll`). Only a pick the person made is remembered.
  `fold(h, {title, count, open, body, id, remember})` folds a whole section behind its title: a
  `<details class="fold fold-section">` whose summary holds the section's own h2 and reads `Title (count)` (count 0
  shows `(0)`; no count, none shown). `body()` is called once, the first time it opens, so a closed fold costs
  nothing. `remember` is a Map (title to `{open, count}`) a page keeps at module level, so a fold the founder
  opened stays open when a button redraws the page, and one the founder closed opens again by itself when its
  count rises above the count it had when closed. `el.openFold()` opens it and draws the body at once, for a link
  that scrolls inside it (the Worries tile on This week). This week and Did it work? use it: the priorities and
  the tiles stay on show, Worries (when it has items), Verdicts and a ready Due for a verdict open, the rest are
  closed folds. Verdicts and Due for a verdict items draw as one line (`.verdict-row`: the word, the page, the
  change date, views and clicks change) with Details; Worries draw as row cards (`variant: 'row', rowButton`). Which
  rows are open is kept across a redraw.
  On This week a priority already marked done is one line (number, kind, title, Done on, Reopen, Details; `cardKeyButton`
  in card.js draws the Reopen button), and Move up and Move down sit under each priority's More menu.
- `views/drawer.js`: `openDrawer`, `closeDrawer`, and `evidenceView(opp)` (score parts and evidence
  rows).
- `views/table.js`: `dataTable(el, {columns, rows, onRowClick, onKeyNav, rowKey, searchKeys, filters,
csvHref, onCsv, emptyText, pageSize, sort, label})` returns `{update(rows), setFilter(key),
visibleRows(), step(row, delta), markCurrent(row)}`. Click a header to sort (numbers start biggest
  first, empty values always last). Columns: `{key, label, format(value, row), sortable, align:
'right', wrap, title}`. Rows with `onRowClick` are focusable, open with Enter, and Up and Down move
  between them (showing more rows past the last one shown); `onKeyNav(row)` is called after each
  move. `rowKey(row)` finds a row again after `update` (default: the row itself). `visibleRows()` is
  every row after the search, chip and sort (not only those shown). `step(row, delta)` moves to the
  row `delta` places away, focuses and marks it (`aria-current`) and returns it, or null at either
  end. Clicks on links, buttons, inputs, selects and labels inside a row do not open it. `onCsv`
  replaces the `csvHref` link with a "Download CSV" button for lists built in the page. Also
  exported: `toCsv(header, rows)` (CRLF, quotes, a leading `= + - @` kept as text) and
  `downloadCsv(fileName, header, rows)` (saves it from the page, no network).
- `chart.js`: `lineChart(el, {series: [{date, value}], markers: [{date, label}], invert, format,
label, mode, controls, title, rangeText})` returns `{update(options), destroy()}`. Hand-written SVG,
  hover or arrow keys show the date and value, markers are dots on the bottom axis, `invert: true`
  for average place (lower is better), fewer than two points shows `not enough data yet`. `mode`:
  `'area'` (default, a light fill under the line) or `'line'`. `controls: true` adds a Line / Area
  switch (remembered in this browser) and "Download image", which saves the chart as a PNG on white
  in the light theme's colours whatever theme is on (it is meant for documents), with `title` and
  `rangeText` (default: first to last date) drawn above it, named from the title. Search and the search drawer use it.
- `chart.js`: `twoLineChart(el, {series: [{key, label, points: [{date, value}], format}] (two),
markers: [{date, kind: 'edit' | 'google-update', label}], label})`: two lines on two scales (left
  and right), a legend that toggles each line, page edits as dots on the bottom line and Google
  updates as dashed lines. The Performance page uses it.

## Filters, the search drawer and Up and Down (phase 2)

- `views/filters.js`: the filter bar for Search, Pages and Performance (Performance passes
  `filters: false` for the dates alone). `readFilters(ctx.params)` gives the state
  (`range` 7, 14, 28, 90, 480, this-month, last-month, last-quarter or custom with `start`/`end`;
  `q`/`qmode`, `pagefilter`/`pagemode` with contains, exact or excludes; `country`; `device`).
  `filterBar(ctx, {route, state, countries, today})` draws the range buttons (Custom opens two date
  fields), the filter fields (applied on Enter or Apply, never per key) and a removable chip per
  filter and for the dates, with "Clear all"; every change rewrites the address and redraws the page.
  `isExploring(state, storedRanges)` says when the lists must come from `/api/explore`, `apiQuery(state)`
  is its query string, `hashWith(hash, route, state)` and `chipsOf(state)` are the pure parts. The
  page filter is `pagefilter` in the address because `#/pages?page=/x` opens a drawer.
- A view that loads from `/api/explore` keeps the list already on screen, shows "Loading from Search
  Console" while a live pull runs, and on a 502 or 429 shows the server's sentence with Try again.
- `views/search-drawer.js`: `openSearchDrawer(query, ctx, {range, row})` (trend from
  `/api/search-detail`, the pages that rank with shares, Target or Ignore);
  `followRows(table, row, open)` opens `open(row)` in the drawer and lets Up and Down open the
  previous or next row of that table while it is open (Esc still closes, focus goes back to the row);
  `askTarget(ctx, {keywords, page})` is the Target form (page, Priority (optional), Search group
  (optional)); `adoptKeywords`, `ignoreKeywords`, `restoreKeywords` post and toast; `livePages(ctx)`
  lists the live pages for page pickers. `shareList(pages, {extra})` draws pages with the server's
  `share`; `shareText(p)` and `shareWidth(p)` are its pure parts. A null share (too few views to split)
  shows the plain count ("shown 12 times") and no bar. The Keywords Topics tab uses the same list.

## Percentages and shares come from the server

The pages never work out a percentage change or a share themselves: they format the server's
`change`, `impChange` or `share` with `fmt.change` / `fmt.share` (null reads "not enough data yet").
The server sends null under the minimum (a change needs an earlier number of at least 20; a search or
topic needs 30 views before its pages get shares; "pages compete" needs 30 views and 10 on each
page). `tests/minimum-data.test.mjs` fails if a view file contains "(a - b) / b" arithmetic.

## Chart markers

`views/markers.js` holds the label of every marker kind the server sends (`publish`, `edit`, `note`,
`annotation`, `google-update`): `markerText(m)` gives the hover line ("Google update: November
core update"), `markerLabel(kind)` the word alone. Search, Pages and Did it work all use it; a test
checks every kind in `lib/api/work.mjs` has a label.

## Buttons that cost money or write files

Before `POST /api/jobs/:key` (or anything else that spends money or writes a tracked file), show what
will happen with `confirmBox`: the cost and the files from the API (`jobs[].cost`, `jobs[].writes`).
Only then send `{confirm: true}`. A paid button also shows this month's spend: fetch `GET /api/spend`
at the click and put its `line` under the text with `withSpendLine(body, spend)` from `views/spend.js`
(`.catch(() => null)` on the fetch: if it fails the dialog opens with the text unchanged). The AI
visibility citation check and the Newsroom results page check both do. The server still refuses a
check that would pass the limit (409 with a plain sentence, shown in a toast).

## CSS classes (all in app.css)

| Class                                                                                                                                                      | Use                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `.page-head`, `.page-title`, `.page-sub`                                                                                                                   | The top of a page: big title, one or two plain lines under it, buttons on the right |
| `.section`, `.section-head`, `.section-title`, `.section-note`                                                                                             | A block of the page with its heading and a small note                               |
| `.cols`                                                                                                                                                    | Two columns (wide left, narrow right) that stack under 900 px                       |
| `.cols-even`, `.panel`, `.section-first`                                                                                                                   | Two equal columns that stack under 1100 px; a section drawn as a card               |
| `.tiles-four`, `.tiles-one`, `.tiles-note`, `.tile-value.is-warn`, `.is-danger`                                                                            | The number strip: four in a row (two only under 640 px); one; the line under them   |
| `.panel-head`, `.panel-count`, `.panel-updated`, `.panel-actions`, `.segmented`, `.segmented-btn`, `.fold-count`, `.nav-icon`                              | The list header line, its muted count and date, the joined two-view switch, icons   |
| `.table-flush`, `.table-compact`                                                                                                                           | A table inside a panel without a second frame; tighter rows                         |
| `.insight-links`, `.insight-link`, `.nav-count` (`.is-warn`, `.is-danger`)                                                                                 | The insight quick links row and its counts                                          |
| `.legend`, `.legend-item`, `.seg-range`                                                                                                                    | Chart legend toggles; range buttons in a page head (inside `.seg`)                  |
| `.stack`, `.row`                                                                                                                                           | Vertical spacing between children; a wrapping row of small things                   |
| `.tiles`, `.tile` (or `button.tile` with `aria-pressed`), `.tile-label`, `.tile-value` (22px; `.is-text` for words, 15px), `.tile-change` (`.up`, `.down`) | A slim number: small label, the number, and its plain words beside it or under it   |
| `.btn`, `.btn-primary`, `.btn-quiet`, `.btn-danger`, `.btn-small`, `.icon-btn`                                                                             | Buttons. One `.btn-primary` per page, never on a card or a list row                 |
| `.chip`, `.chip-accent`, `.chip-bad`, `.chip-warn`, `.chip-hyp`                                                                                            | Small labels. `.chip-hyp` is the dashed Hypothesis label                            |
| `.chips`, `.chip-btn` with `aria-pressed`, `.count`                                                                                                        | Filter chips                                                                        |
| `.tabs`, `.tab` with `aria-selected`, `.count`                                                                                                             | Tabs with counts                                                                    |
| `.toolbar`, `.grow`, `.input`, `.select`                                                                                                                   | Search box, sort and CSV row                                                        |
| `.banner`, `.banner-warn`, `.banner-bad`, `.banner-accent`                                                                                                 | A message across the page                                                           |
| `.empty`, `.loading`                                                                                                                                       | Empty state (say what to do next) and loading text                                  |
| `.card`, `.card-top`, `.card-title`, `.facts`, `.card-actions`, `.card-links`                                                                              | The card (drawn by card.js)                                                         |
| `.item-row`                                                                                                                                                | The compact row form of a card                                                      |
| `.side-list`, `.side-date`, `.plain-list`                                                                                                                  | Lists with rules between items; a list without rules                                |
| `.share-list`, `.share-head`, `.bar` (`.is-winner`)                                                                                                        | Horizontal share bars                                                               |
| `.table-wrap`, `.table`, `.table-foot`, `.num`, `.cell-wrap`                                                                                               | Tables (drawn by table.js)                                                          |
| `.kv`                                                                                                                                                      | A small two column list of names and values                                         |
| `.muted`, `.small`, `.num`, `.sr-only`                                                                                                                     | Text helpers                                                                        |
| `.fb`, `.fb-chips`, `.chip-x`, `.fb-loading`, `.fb-summary`, `.fb-scope`                                                                                   | The filter bar, its removable chips, the loading and summary lines under it         |
| `.chart-tools`, `.seg`                                                                                                                                     | The chart's Line / Area switch and Download image (drawn by chart.js)               |
| `.dist`, `.dist-row`, `.dist-now`, `.dist-before`                                                                                                          | "Where searches sit": this period's bar with the period before under it             |
| `.bulk-bar`, `.fold-list`, `.fold`, `.fold-sum`, `.fold-meta`, `.fold-body`, `.switch-label`, `.dialog-wide`, `.input-small`, `.select-small`              | Bulk buttons for a selection, folding groups (Topics, Keyword map), small controls  |

Any element with the `hidden` attribute is hidden, whatever its class sets for `display`.

The page must hold at 1280 px and at 390 px wide with no sideways scroll; wide tables scroll inside
`.table-wrap`.

## Shared page helpers (`views/jobs.js`)

For pages that run a confirmed job or show big numbers. Import what you need:
`import { jobBlock, tile, daysText } from './jobs.js';`

- `jobBlock(ctx, jobsData, key, {label, primary, confirm: {title, body, confirmLabel}})` (`body` may be a
  function, async if need be, that builds the text at the click) returns
  `{button, panel, resume}`. `jobsData` is the reply of `GET /api/jobs`, fetched with the page's own
  data. Put `button` in the page head and `panel` under it. Clicking asks with `ctx.confirmBox`
  first, then sends `POST /api/jobs/<key>` with `{confirm: true}`, polls `GET /api/jobs` every
  three seconds, and calls `ctx.reload()` when the job ends. The panel shows one plain line (how it
  went and when), the job's `summary` line, and the raw output folded away under "Details from the
  script". Call `resume()` once after `ctx.mount` so a job that was already running keeps being
  followed. Did it work uses it for Judge now (`judge-preview`, then `judge`), Site health for the
  site check, the keyword check and `index-all`.
- The panel styles (`.jb-panel`, `.jb-summary`, `.jb-details`, `.jb-warn`) are in `app.css`, and so
  are the phase 2 `p2-` classes (the old `phase2.css` is folded in).
- `tile(h, label, value, change, {text, dir, warn})` draws one big number. `text: true` for a word
  value, `dir: 'up' | 'down'` colours the small line, `warn: true` makes it amber.
- `daysText(n)` gives `today`, `1 day ago` or `n days ago`.

## The Newsroom page

`views/newsroom.js` reads `GET /api/newsroom`. From the top: Suggested for this week (`suggested`, at
most five cards, each with its `suggestWhy` as the first line), Update an existing page (`updates`,
folded) and Filtered out (`filtered`, folded, with `filters` and `filterCounts`), Ask Claude for this week's topic
(`topicAsk`: the button sends `POST /api/newsroom/ask-topic` `{}`, waits up to two minutes, and the
answer's topics are drawn with `renderAnswer` from `views/ask.js`, text nodes only, each with its own
Copy brief for Claude), Paste a link, then every story folded under "All stories from the last 14
days" (`allCount`; open when the address names a tab). It also reads `line`, `feeds` (`readAt`, `answered`, `total`, `failed`,
`text`), `tabs` (`key`, `label`, `count`), `cards` (each with its `tab`), `pastedOther` (pasted links that
fit no topic), `picks` (`count`, `max`), `holdDays`, `paidLabel` and `scoreNote`. A card carries `title`,
`outlets` (`name`, `url`, `dateText`), `tierText`, `score` (`relevance`, `rising`, `risingWhy`, `toCheck`, and
from package 8c `freshness`, `freshnessWhy`, `product`, `first`, `hook`, `complete`, `full`, `repeatPenalty`,
`value`), `subject` (`text`), `filter` (`passed`, `reasons`, `update`, `primary`), `repeat` (`text`), `checks`
(`query`, `serp`, `first`, `hook`),
`paid` and `paidText`, `have` (`text`, `words`), `topLine` (why it is not fresh), `state` and `brief`. The
page draws its own cards with the card classes (not `card.js`): Copy brief for Claude is the main button on
a story not acted on; Pick for this week and Unpick send `POST /api/newsroom/pick` and `/unpick`; Hold and
Drop are the item actions `snooze` (a date, 7 days by default) and `ignore` (a reason, required); Published
is `done`; Reopen is `reopen`. A card shows at most two of these buttons (`newsroomButtonPlan`: the main one, then Pick for this week, else the next) and the rest sit under More (`moreButton` from `card.js`); each list starts with ten stories (`CARDS_SHOWN`). Refresh now sends `POST /api/refresh` with `{only: ['news']}` and waits for
`GET /api/refresh`. Paste a link sends `POST /api/newsroom/paste` `{url}`. Outlet links are drawn only when
they are https (`safeHref`), with `target="_blank"` and `rel="noopener noreferrer"`. Your checks: Check the
results page asks first with `ctx.confirmBox` (the search and `serp.cost`) and only then sends `POST
/api/newsroom/check-serp` `{id, query, confirm: true}`; Save my checks sends `POST /api/newsroom/score`
`{id, first, hook}`. On This week a picked
story is a card of slot `newsroom` ("Newsroom piece"); its Remove from this week sends Unpick.

## Card rules worth knowing

- One blue button per page. Buttons on cards and list rows (card.js, Newsroom, link suggestions, Leave it)
  are all the plain style; the main one is still the first, so the order says which to press. A page keeps
  `btn-primary` for its own main action (Lock the plan, Ask, Apply on the filter bar, a page's one job button,
  Save as PDF, Save). A button inside a dialog or drawer may be primary there.
- A week card's `why` (why it is in this week's list) is the first fact, "Why this week". There is no
  card for a used slot (big or small): the week page prints the server's `editStatus` line above the
  priorities. A page change card carries `size` (big or small) and its rank note says "Big page change"
  or "Small page change".
- A card with `leaveIt: {until, untilText}` (a watched worry, or a Decay card of the lost demand kind)
  has Leave it as its main button: it sends `snooze` with that date, records no page edit and freezes
  nothing. Done stays, not as the main button, and its confirm says which of this week's page changes
  it uses. The watched list on This week carries the same Leave it button.
- A page edit card shows a small pick beside Done, "This was a big change" or "This was a small change",
  set to the card's `size`. Done sends the pick as `size`, and the week counts that slot.
- Done on a page that is still frozen: the server answers 409 with `frozen: {page, since, until,
sinceText, untilText}` (and `frozenPages`, every frozen page when one Done edits several, as a split
  search folded into one does); `card.js` then asks a second time, plainly, naming each, and resends with
  `override: true`. `ctx.api` errors carry the whole reply as `err.data` for this.
- Done on a page edit when this week's change of that size is already dated: 409 with `secondThisWeek:
{page, date, dateText, size}`; `card.js` asks "You already made this week's big page change on 9
  November. The rule is one big and one small page change a week. Mark this one done anyway?"
  (`confirmSecondEdit`), then resends with
  `override: true`. "I edited a page" on Did it work does the same for the edit note. Bulk Done on
  Opportunities sends each item without the override and lists the page edits that were held back.
- The technical audit shows the server's `ruleLine`, a "Frozen until 7 December" chip on frozen
  pages and, per issue, whether its fix uses one of the week's page changes (`editsPage`). Link suggestions show
  the same chip and warning when the page the link goes on is frozen (`fromFrozenUntil`).
- Reopen on a finished page change asks first, because the page stops being frozen.
- Charts: `lineChart` breaks the line at missing days only for a daily series (points usually one
  day apart). A sparse series (the AI answers check) is one line with a dot on every point.
