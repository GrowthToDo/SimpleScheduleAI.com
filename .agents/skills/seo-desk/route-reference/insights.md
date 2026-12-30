# SEO Desk insights reference

## Insights

Every insight route returns `term`, `explain`, `count` and `items[]`. Only open items are listed.
One owner per search: a search sits in one list only (a real split first, then the wrong page
ranking, then a runner-up when it is that page's own target or else a secondary keyword, then a
content gap, then a weak question, then a cluster conflict), so the lists never double count and the
sidebar counts follow them. Every per-search "times shown" and minimum is the real count from the
query-only pull. When a snapshot lacks that pull, or it came back empty beside the page rows, every
affected reply (these insight pages, the keyword map, `/api/targets`, `/api/opportunities`,
`/api/week`, `/api/search` for 28 days or less) carries the one warning "Per-search counts are
missing, so these lists cannot be worked out. Refresh Search Console." Quote it; never read a 0 there
as no searches.

`/api/insights/cannibalization`: `items[] {id, query, impressions, shouldWin, pages[{page, share,
impressions, position, frozenUntil, frozenUntilText}], note, measured, choice, recommendation,
test, editPages[], eligibility, atRisk {page, impressions, clicks}, likelyFalseAlarm,
falseAlarmReason, priority, brief}`. `choice` is consolidate, differentiate, leave-alone or null.
`impressions` is the real number of times the search showed the site; `pages` are only the pages
with 10 or more views for it, and `share` is each page's part of our pages' views. A search is a
split only when its real searches are 30 or more, a page with 10 or more views for it is better than position 20 and our pages'
views are under 1.3 times the searches. `atRisk` is the weaker page of the split. `editPages` are the pages the current choice would
edit (a leave-alone choice edits none), and `eligibility` covers those pages only. `likelyFalseAlarm`
is true when one page is the pillar page and the other is one of its own posts, both with 10 or more
views, and the keyword file does not give this search to either (the reason is in
`falseAlarmReason`). `priority` is high, medium or low by how often the search is shown against the
others in the list (`priorityNote` says so). `brief` is a ready-to-paste task for Claude whose
recommendation line reads "Recommendation (a hypothesis)". Also `leftAlone[]` (splits he marked leave alone,
same shape, not counted in `count`), `together[]` (`{id, query, impressions, pageViews, ratio,
pages[{page, impressions, position}], note}`: searches where our pages' views are 1.3 times the
searches or more, so the pages are shown together in the same results; not cannibalization, no
action, not counted; `togetherNote` says so) and `clusterConflicts[]` (`{keyword, page, targetKeyword,
impressions, position, recommendation, test}`: a Search Console search no page targets that holds
every word of a live page's target keyword, so that page may already cover it).

`/api/insights/runner-up`: `items[]` are opportunity cards: `id, page, query, title, measured,
action, test, eligibility, held, heldKind, evidence[], score, status, brief`. Their `priority` is null
(they rank by `score`). The ones whose page can be edited now come first.

Held items, on every list (All opportunities, the week's next ten, Runner-up, Secondary keywords,
Cannibalization, Decay): `held` is true when the item edits a page that may not be edited now, and
`heldKind` says why: page (the freeze or an edit found in git: a page to leave alone) or week (this
week's page change of the item's size, big or small, is used). A held item is never pushed: no priority (`priority` null), no Swap in,
no "Mark as started", and it comes after the items that can be worked on now. Never recommend one for this week.

`/api/insights/secondary-keywords`: `items[] {id, page, query, impressions, position,
targetKeyword, evidence, recommendation, test, eligibility, held, heldKind, frozenUntilText, adopted,
state, priority, brief}`. `finished[]` (same shape, up to 50, newest first) holds the ones marked done or
dismissed. A mistaken Done froze the page and used one of the week's page changes, so Reopen on a finished one is
a write: only when he asks, in his own words. A
search a page already shows for (30 or more views in 28 days) that no page targets in any spelling
(nor with the same meaningful words joined or ordered differently),
sharing two or more meaningful words with that page's target. One search goes to one page only, the
best placed. At most three per page. A Done runner-up for the same page and search closes it too. Adopting one only records it; it never becomes a target. Marking one done
counts as one of the week's page changes (big unless the founder picks small at Done).

`/api/insights/content-gaps`: `items[] {id, title, topic, searches[{query, impressions, position}],
impressions, why, recommendation, test, linkFrom[{page, frozenUntil, frozenUntilText, reason,
reasonText}], priority (high|medium|low), brief, state}`. `linkFrom` is always a list (possibly
empty). `reason` is mentions (the page already says these words), shown (Google already shows the
page for these searches) or topic (same topic); `reasonText` says it in a sentence.
Searches that an existing page may already cover are left out (they are secondary keywords or
sections, not new pages). A search is a gap only when no live page has 10 views for it, no unwritten
plan post covers it (same words in any spelling, or two shared meaningful words) and no live page
targets it: a page with 10 views, or a page that targets it, makes it a `strengthen-page` opportunity
for that page (a page edit, on All opportunities: "Google already shows /page for this search" or
"does not rank yet for it"). `covered` counts the searches a planned post already covers and
`coveredNote` says it ("2 searches are already covered by planned posts."; null for none). A gap's
recommendation is "Consider adding a post on this to the plan".

`/api/insights/decay`: `items[]` (the slipping page cards: `page, measured, action, test,
eligibility, evidence {prev, cur, ...}, priority, brief, leaveIt, watch`), `count` (every card: the
sidebar's number), `lookCount` (the cards that need a look: the "Pages to look at" tile), `watchCount`,
`busyWeek[]`, `busyWeekNote`, `pages {decaying[], growing[]}`, `queries {decaying[], growing[]}`, `note`.
`watch` is the plain reason a card is only watched (lost demand, its own edit holds it, or the plan
already lists its change; the same function as the week's `watching[]`), else null: a watched card has
no priority, no eligibility chip (`eligibility` null), offers Leave it and comes after the others.
"Decaying" means a card on this list only. The `pages` and `queries` tables are any fall or rise in
views ("Shown less than before" and "Shown more", every page Google showed), not the Decay list. Each of the four lists stops at `shownMax` (50) rows.
The true sizes are in `totals {pages {growing, decaying}, queries {growing, decaying}}` and
`shownText` says "Showing the first 50 of N" when one was cut. Quote `totals`, not the length of
a list. Each page row: `{page, impressions, prevImpressions, position, change,
movement}`; decaying page rows and every item also carry `dropKind` (lost-rankings, lost-demand,
lost-clicks or unclear), `dropKindLabel`, `dropKindWhy` (one sentence with that page's own
numbers), `recommendation` and `recentDrop` (the last 14 days are 30 percent or more under the 14
before). An item's `action` and `test` are the kind-of-drop recommendation and its test, the same
words All opportunities, the brief and the week's worry give (one source, `lib/decay.mjs`). The
window is fixed: the last 28 days against the 28 before, two periods of equal length from the daily
page rows. Brand searches are left out of `queries`. `queriesNote` is set (and the searches lists are
empty) when the stored search totals for the latest period are a day short of the period before;
the comparison of searches then waits for the next Search Console refresh. Say so; do not compare.
The decay cards pass a spike check: each period is split into four 7-day weeks, and a page is decaying
only when its drop passes the threshold on the plain totals and again with the earlier period's
busiest week counted as the middle of its other three. An item's `measured` adds the week-by-week
views of both periods; its percentage stays the plain one. `busyWeek[] {page, prev, adjusted, cur,
week {start, end, views, text}, prevWeeks, curWeeks, text, caution}` lists the pages that passed only
on the plain totals ("one busy week, not a real drop"): never decaying, never a worry or a card.
Quote `text`; `caution` (or null) names a Google ranking update inside that week, never as the cause.
The Growing list and the `pages.decaying` table are not spike-checked. A lost demand item carries
`leaveIt {until, untilText}` (28 days on): Leave it records no page edit.

`/api/keyword-map/table`: `counters {all, live, ranks, pending, mapped, unmapped, opportunities,
runnerUp, cannibalized, clusterConflicts}` (`runnerUp` is the Runner-up list's number: a target row
spelled another way than the runner-up search is flagged too), `rows[] {keyword, kind (targeted|discovered), status
(live|ranks|pending), mappedTo, origin, source, volume, position, impressions, rankingPage, flags,
clusterConflict}`. `status` is live when the keyword is mapped to a live page; ranks when no page
targets it but a live page already shows at position 10 or better; otherwise pending. `clusterConflict` (`{page, keyword, recommendation, test}`) says an existing page may
already cover a pending keyword, so add a section there instead of a new page.

`/api/link-suggestions?page=/blog/x`: `total`, `open` and `pages[] {page, title, linkedFrom,
linkedFromText, keyword, keywordSource, reasons, suggestions[{to, toTitle, from, fromTitle, anchor,
context, status, fromFrozenUntil, fromFrozenUntilText}], dismissed}`. `pages` are the pages that
would gain from more links; `linkedFrom` is how many other pages link to each now in their page text
(menu and footer links are not counted; null when never
counted, which is not zero) and `linkedFromText` says it in a sentence. The number of links still to add is `open`;
`total` also counts ones already done. The titles are the pages' own titles (null when unknown).
Without `page` it lists every page with a needs-links or runner-up opportunity. A suggestion on a
frozen `from` page would edit that page, so check `fromFrozenUntilText`.

`/api/opportunities?type=&status=open&page=`: `counts {byType, byStatus}`, `items[]` as the
cards above (the ones whose page can be edited now first; each carries `upside`), `clickRates`
(the site's own pooled click rates the estimates rest on: `text`, `window` (90-day or 28-day),
`range`, `cardRange`, `minImpressions`, `minClicks`, `searches`, `bands[{from, to, label, clicks,
impressions, searches, rate}]`, `top5`, `site`, `pages {clicks, impressions, pages, rate}`; a null
`rate` means under 20 clicks), `held {page, week, text}`: how many of these
items are on pages to leave alone (the page's "Free to edit" filter, on by default, hides those) and
how many only wait for next week's page changes (those stay in the list), with the line the page shows. `status=open` means new, in progress or came back: it is what the Open view and the
sidebar count use, and `counts.byStatus.open` is its size. `status=attention` is new only. Other
values are one status each (done, ignored, snoozed) or `all`. Types: near-page-one, low-click-rate, competing-pages, slipping, wrong-page,
unserved, question, needs-links, ai-gap, not-indexed. The Google and Bing cards (engine-gap) are
retired: neither Bing report can show that a page or search is missing from Bing, so the desk raises
none. Never suggest checking a page in Bing because a Bing report lacks it. Bing's own figures stay
on Performance and in the Bing columns of the Queries list.

