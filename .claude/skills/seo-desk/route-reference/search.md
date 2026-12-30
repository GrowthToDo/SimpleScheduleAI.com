# SEO Desk search reference

## Search

`/api/overview?range=7|14|28|90|480|this-month|last-month|last-quarter|custom` (custom with `start` and
`end`): `tiles[]` in the order clicks, impressions, clickRate,
targetPosition; each has `key, label, value, change, changeKind, note, enoughData, range`. Quote
the tile's own `range`. This month and last month are compared with the month before, last quarter
with the quarter before: on per-day averages when the lengths differ, and then the tile's `against`
says so ("per day, against September's 30 days") and `compareText` names both periods.
`targetPosition` always covers its own stored 28 days; its `rangeLine` says so on any other dates. `clickRate` also has `valueText` ("3.1%") and is null under 500
impressions. `targetPosition` is the like-for-like mean for the keywords we target; `detail` says
how many. `topQueries[]` (`query, clicks, impressions, position, brand`) use `queriesRange` and
`queriesNote` (7 and 480 read the 28 or 90 day list; it also says so when an older snapshot
has no query-only 90-day pull and the 90-day counts are added up across pages, which counts a
search once per page it showed). `topPages[]` (`page, clicks, impressions,
position, clickRate`) use `pagesRange`, which can be shorter than `range` when the desk holds
less page history. `short` is true, and `coverageNote` says so, when the desk holds less daily
history than the range asks for (then the big numbers make no comparison with an earlier period). `countries[]`, `devices[]` are the latest
stored 28 days whatever range you ask for (`breakdownNote` names those dates). `series[]` is clicks and impressions by day.

`/api/search?range=…&metric=…`: the older Performance data. Use it for `likeForLike {mean,
prevMean, n, targetsTotal, enough, range, prevRange}`, `targets[]` (keyword, page, position,
change, alignment: right page, wrong page, too few views or no data yet, the Keywords page's own
reading of each keyword-file target, so "right page" is the same set on both pages) and `brandSplit` (null when the per-search counts are missing).
`/api/targets/range?range=…` is the same target list for any date-bar choice (the chosen dates against
the dates before, from query-only pulls, cached): `rows[]` with `move` (improved, held or slipped by one
place or more), `likeForLike`, `moves {improved, held, slipped, noData}`, `range`, `prevRange`; its rows
carry no `alignment` (that is worked out for the stored 28 days only). When the stored search totals for the latest 28 days are a day
short of the 28 before, `notes[]` says the comparison of searches waits for the next refresh, and the
searches list and tile carry no change.

`/api/explore?dim=query|page&range=…`: `rows[] {key, clicks, impressions, position, ctr (pages
only, gated), prev, change, movement, brand}`, `totals`, `siteTotals`, `comparable`, `truncated`,
`source` (stored, live or cache), `fetchedOn`, `notes[]`, `chips[]`. `totals.impressions` for pages
adds up each page (page impressions: a search that showed two pages counts twice); `siteTotals
{impressions, clicks}` is the site's own total for the same dates, given for pages with no filter
and null otherwise. `movement` is growing, slipping, new, gone, steady or null; null means no
earlier period, nothing in either period, or too few views to judge (new and gone need 20 views in
the period that has them, a change needs 20 in the earlier one). Stored with no filter for searches
at 28 and 90 days (90 only once the snapshot holds the query-only 90-day pull) and pages at 7, 14,
28 and 90. Live ranges end on `through`, the same day as the stored lists. Everything else is a
live Search Console pull (two calls, cached 12 hours; 429 when busy, 502 when it fails). Same for
`/api/distribution` (stored for 28 and 90) and `/api/search-detail?query=` (always live; its
`totals {impressions, clicks, position}` are the search's own, from its pull by date). Stay on
stored ranges unless he asks for a filtered view.

`/api/pages`: `items[] {page, kind, keyword, position, impressions, clicks, ctr, change,
movement, queryCount, inbound, lastEdit, frozenUntil, leaveAlone, leaveAloneReason, index
(indexed|not-indexed|unknown)}` (`inbound` counts links in other pages' text; menu and footer links are
not counted, so say so); `range` is the 28 days the numbers cover. `movement` growing reads "Shown
more" and slipping "Shown less" (any rise or fall); only a page on the Decay list is "decaying".
`lastEdit` is the newest deliberate edit (logged, or 15 or more changed lines found in git).
`leaveAlone {name, count, text, notListed[]}` is the same count as This week's `leaveAloneSummary`;
`notListed` names pages to leave alone that are not live pages in the list.
`/api/page?path=/blog/x` (path must start with a slash; 404 for an unknown page): the same row plus
`queries[]` (each `impressions` is the times THIS page was shown for that search, not the times the
search was made; a search that showed two pages counts on both), `opportunities[]`, `verdicts[]`, `inboundFrom[]`, `frozen {since, until, untilText,
why}`, `smallChange` ("a small change on 3 November (1 line)", newer than the last deliberate edit, or
null) and `editWhen` (the same line its worry carries).

