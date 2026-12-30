# SEO Desk plan reference

## Plan

`/api/week`: `weekOf`, `weekLabel`, `planSize` (3 or 5), `top5Source` (proposed, chosen or locked),
`standingLine`, `editStatus`, `statusLines[]`, `top5[]`, `leaveAlone[]`, `leaveAloneSummary`, `worries[]`, `watching[]`, `waiting[]`, `nextVerdict`, `opportunities[]`
(the next ten, the ones whose page can be edited now first; each carries `held`), `counts {openOpportunities, worries {total, needLook, waiting}, watching}`, `blockedOnYou[]`,
`locked`, `pastWeeks[]`. `top5[]` is the week's priorities, most important first, and holds at most
`planSize` cards: a ceiling, never padded, so fewer is normal. Order: broken things (a dropped page, a
failed source other than the news feeds, a keyword file problem, a Bing crawl problem, a competitor change, or one card for the
technical audit's critical and high findings), two at most; the plan's next post; the Newsroom
pieces he picked on the Newsroom page (two at most; `slot` newsroom, `typeLabel` "Newsroom piece",
`source` news, `isPageEdit` false and `eligibility` null, so they never use the week's page changes; `why` is
"You picked it for this week's Newsroom piece."; Done means the piece is published); the week's big
page change and its small page change, each while its slot is unused (a pinned one of that size, else
the plan's first open improve row of that size, BIG or SMALL by its tag, else the best eligible page
edit of that size: a low click rate card is small, every other kind big; a slipping page only when it
is a worry; never the same page twice, never two pages that compete for one search (a split or a
cluster conflict), never a page edited within 28 days; `size` says which, and `why` starts "It is this
week's big page change:" or "It is this week's small page change:"); a verdict card only when a due change can be
read now; then tasks that are not page edits (one card asking Google to index pages that already
have 3 or more links, the best page that needs links, open work rows that are real tasks this week,
technical audit setup findings at medium or more). A content gap, question or AI card is never in it:
the plan file decides which posts are written. `statusLines` are plain sentences for things already handled or with nothing to learn (changes due
for a verdict that all overlap another edit: "12 due changes overlap other edits and cannot be read, so
there is nothing to learn from them. To clear them, open Did it work, press Judge now, then Save these
verdicts."; pages Google was already asked to index in the last 28 days): say them, never turn them
into tasks. `editStatus` is null while both page change slots are unused; once one is used it says
which ("This week's big change is used (/page, 23 November); the small one is still open.", or with
both used "... are both used. The next ones can go in from 30 November."), and a used slot has no card.
A git edit of 15 or more lines this week that no Done, plan row or note recorded uses the big slot
("found in git"). A top-five card: `id`, `title`, `typeLabel`, `term`,
`explain`, `why` (one plain sentence on why it is in this week's list; quote it), `measured`,
`action`, `test`, `eligibility`, `page`, `isPageEdit`, `size` (big or small, on a page change only), `slot` (broken, new-post, newsroom, page-edit,
verdict, other), `source`, `oppId`, `state`, `upside`. A verdict card reports, so it has `eligibility: null` and
`hypothesis: false`.
`upside` (on every card, opportunity, worry and insight item) is the extra Google clicks a month the
change could bring, from the site's own click rates (`lib/upside.mjs`): `{state, clicks, text, how,
short}`. `state` is estimate (then `clicks` is whole clicks a month), zero (the estimate is zero or
below), not-enough (the card's own numbers under 20 times shown, or "Not enough clicks yet to
estimate" when the rate it needs rests on fewer than 20 clicks) or none (no estimate for this kind: cannibalization,
internal links, not indexed, wrong page, content gaps, strengthen a page, AI, secondary keywords,
Newsroom, verdicts, lost demand and the other decay kinds). Quote `text` ("About 14 extra clicks a
month if this works (an estimate from your own 90-day page click rate, 0.78%, 17 August to 14
November)."): it is a hypothesis, never a promise, and `how` is its arithmetic. The card's own views
and clicks are the latest 28 days; the rate is POOLED (total clicks over total views) over the 90-day
query-only rows, else the 28-day ones. Runner-ups read the rate at positions 3 to 5, low click rate
pages their band's rate (top 5) or the page rate, unanswered questions the rate across all searches,
lost-rankings decay the clicks lost. Bands are 1 to 3, 4 to 5, 6 to 10 and 11 to 20 (average place
rounded); brand searches and searches under 20 views are left out; a pool under 20 clicks has no rate.
`clickRates` on `/api/opportunities` and `/api/settings` holds them, with `text` saying what each
rests on. A low click rate card is a page at position 10 or better, shown 200 times or more in the
latest 28 days, whose click rate is under half the site's own pooled page rate (no rate, no cards).
Its `measured` gives the page's numbers and that rate with its days; it never quotes an industry figure. A card on a chosen or locked week can also carry
`weekEditDone {page, date, dateText, size}` (or null) when this week's page change of the card's size is already dated on another page.
`eligibility` (the same on every list: this week's priorities, the cards beside it, opportunities, insight cards,
Cannibalization, Secondary keywords, the page drawer, worries; one function) is `{eligible, from, text}` plus one of: nothing (free:
"Can be edited now", or frozen: "Leave it until 7 December"), `recentEdit {page, date, lines, until}` (git shows a commit of
15 or more changed lines in the last 28 days that no card, plan row or edit note recorded, not
counting edits within 2 days after the page was published: "Edited 9 November
(found in git, 299 lines). Leave it until 7 December unless that edit was minor"), or `weekEdit {page,
date, size}` (this week's change of the item's size is already made: "Next big page change from 16
November", or small). A free page
with smaller git edits adds `touched[]` and `touchedText` ("Also touched on 9 November (3 lines)").
List rows that name a page (Cannibalization pages, Secondary keywords, content gap link pages, the
Pages list, audit pages, and `fromHoldText` on link suggestions) carry `frozenUntil`,
`frozenUntilText` and `holdText`: the same function's date and words for the freeze or a git edit
(a routine link does not use the week's page changes). Quote `holdText`.
`leaveAlone[]` (the pages to leave alone, one list: the Pages tile and filter and Did it work read the
same): `{page, reason, until, kind, foundInGit?}`; `kind` is logged (a Done, a plan row or an "Edit:"
note), git (15 or more changed lines found in git) or split (a split he marked leave alone on the
Cannibalization page; `until` is null, no end date). A page is listed once. `leaveAloneSummary`
`{name: "Pages to leave alone", count, logged, git, split, text}`: `text` says what makes up the count
("2 with a logged edit, 33 found in git"); quote the count under that name.
`worries[]`: `{id, kind, page, title, measured, fix, test, isPageEdit, eligibility, editWhen, held,
waitUntil?, waitUntilText?}`. A worry is something that needs a look this week (`total` and `needLook` are the same number).
`editWhen` is when the page may be edited, the same line its page detail shows: "Can be edited now",
"Next big page change from 16 November" (this week's big change is used) or "Leave it until 7 December" (its own
edit holds it). `held` is true when the page may not be edited now (no "Add to this week"). A worry's
`measured` says "last edited" only of a deliberate edit; a smaller git change reads "a small change on
3 November (1 line)".
`watching[]` has the same fields plus `watch` (the reason in plain words) and `leaveIt {until,
untilText}`, and no eligibility chip (`eligibility` is null; `editWhen` only when its own edit holds
it): a page that slipped or reads worse but is best left alone for now, because it was edited
lately (`waitUntil`), because the plan already lists its change, or because fewer people may be
searching for it. A watched page is never counted or proposed as
a worry. Leave it (its main button) snoozes it until `leaveIt.until` and records no page edit and no
freeze. A slipping page counts only when its drop survives the spike check (see Decay). A worse verdict worry comes only
from a change that reads worse the way Did it work reads it (`changeVerdict`); a verdict that another
change overlaps, or a change that reads mixed, is never a worry. `waiting[]`: `{title, date, dateText, kind: verdict|frozen}`; a
verdict row with `count` above 1 folds that day's page changes (`pages[]`). `nextVerdict`: `{ready,
date, dateText, note}`, the next date a verdict can actually be read (one function with Did it work):
`ready` is true only when a due change can be read now (the data covers its 28 days after and no other
edit overlaps it): "Ready now", note "2 page changes from 2 commits can be read". Else the day the data
covers a due change no other edit overlaps ("Waiting for data through <date>"), else the earliest
waiting change no other edit overlaps so far ("18 November", note "4 page changes can be read then"),
else "None in sight" (`date` null). When due changes overlap other edits the note ends "12 due changes
overlap other edits and cannot be read". Ignore `sinceLastVisit`; it depends on a write.

`/api/month?m=2026-10` (the Monthly report; no `m` gives the last complete month): `month`, `label`
("October 2026", or "November 2026 so far"), `soFar`, `months[] {month, label, soFar}` (every complete
month the daily rows hold, newest first), `cur` and `prev` `{start, end, days, text}`, `comparable`,
`compareText`, `standingLine`, `tiles[]` (clicks, impressions, clickRate, targetPosition; each `value`,
`change`, `changeKind`, `against`, `note`; counts also `perDay`, `prevValue`, `prevPerDay`), `series[]`,
`markers[]`, `summary[]` (three to five sentences built from the numbers; quote them, never add a
cause), `topPages[]` and `topSearches[]` (top ten: `clicks, impressions, position, prevImpressions,
change`), `targets {available, improved, held, slipped, noData, total, rows[], note}`, `done {posts[],
edits[], verdicts[], verdictsUnreadable, audit, auditText, postsNote, editsNote}`, `other {bing, ga4,
ai[], bingText, ga4Text, aiText}`, `upside {title, sectionNote, items[{title, term, page, query,
clicks, text}], count, without, basis, range, rateRange, note, empty}` (the open opportunities with the most
extra clicks a month: `range` is the cards' own latest 28 days, `rateRange` the days the click rates
cover, never the month; the Ask digest carries the same
list as "Most extra clicks"), `footer[]`, `searchError`, `pulls`. Every month-on-month `change`
is on per-day averages (months differ in length) and null under 20 in the earlier month's total; the
month so far is compared with the same days at the start of the month before. A month counts only
once Search Console has data for its last day. A target improved or slipped when it moved one place or
more. A source with no numbers for the whole month is null with a plain line (`bingText`, `ga4Text`),
never zero. The month's searches come from a query-only Search Console pull, cached for good once the
month is finished (opening a month the first time can take a few seconds; 502 or 429 leaves
`searchError` and the stored numbers). `/api/month.csv?m=` is the full lists in one file, each row
with the month and its dates.

`/api/newsroom` (the Newsroom page: news from the last 14 days that fits the trendjacking method,
read each morning from 14 Google News searches and four trade press feeds; source `news` in
`sources`): `line`, `weekOf`, `feeds {readAt, status, answered, total, failed[] {name, error}, items,
window {start, end, text}, text}`, `tabs[] {key, label, count}` (fresh, covered = "Already covered or
decided", held, dropped, picked), `suggested[]` (at most five cards, never padded, best first: fresh
Tier 1 and 2 cards that pass all five hard filters, not held, dropped, a paid placement only or given a
hook of 0, scored Relevance x Freshness (x Can we be first x Hook once he set both) less the
repetition penalty, with Texas or critical access adding one to relevance; each card carries
`suggested`, `suggestRank`, `suggestScore` and `suggestWhy`, "Tier 1, Texas, 4 reports in 5 days,
nothing on our site yet"; the sidebar's `newsroom` count in `/api/nav` is this list's length),
`updates[]` (fresh cards a live page of ours already covers: an edit to that page), `filtered[]` (fresh
cards a hard filter stopped), `filters[] {filter: a|b|c|d, name, what}`, `filterCounts[] {filter, name,
count}` (a card can fail more than one), `serp {cost, what}` (Check the results page), `suggestNote`,
`allCount`, `topicAsk {available, reason, latest, note, what}` (`latest` is today's answer to "Ask
Claude for this week's topic": `{date, at, tookMs, text, topics[] {n, title, text, cardId, brief}}`,
a hypothesis until the live checks are done), `cards[]`, `pastedOther[]` (pasted links that fit no topic), `picks {count, max: 2}`, `holdDays`,
`toCheck[]`, `paidLabel`, `scoreNote`. A card: `id` (news:...), `title`, `outlets[] {name, url, date,
dateText, title, google}` (one per publisher; Google News links are redirect addresses), `firstDate`,
`latestDate`, `tier` (1 or 2), `tierWords[]`, `tierText` ("Tier 1: nurse staffing, rural hospital"),
`score {relevance, rising, freshness, freshnessWhy, product, relevanceWhy, risingWhy, draft: true,
toCheck[] {name, how}, first, hook, complete, full, repeatPenalty, value}` (Relevance 1 to 5 from the
tier and how many tier words; Rising 1 to 5 from how many distinct reports ran it, reprints not
counted, less one when the latest is 3 to 6 days old and two at a week or more; Freshness 1 to 5: a new
main fact (a number or rule section) in the last 7 days is 3, 4 or 5 by one, two or three reports, an
older one 2, a dated change still ahead keeps it at 4 or 5, a story with no fact fades to 1 after two
days; `product` is Relevance x Freshness, the draft; `first` (1 to 5) and `hook` (0 or 1) are the
founder's checks, null until set, and `full` is all four once both are set; `value` is the score less
`repeatPenalty`), `subject {place, entity, topic, key, text, query}` (stories with one `key` within 14
days are one card), `reports {reports, reprints, source, text}` ("3 reports, 4 reprints, most of
Plains Desk": copies that name their original, carry the same headline or the same first sentence
collapse into it), `factDate` (the first appearance of its main fact), `upcoming`, `filter {passed,
group: pass|update|filtered, reasons[] {filter, name, text, covered}, update {page, eligibleFrom, text}
, primary}` (a: applies to a Critical Access Hospital; b: not already covered by a live page's number,
rule section, or program and measure in one paragraph, or the facts dossier; c: a Texas angle exists;
d: a quotable primary source can exist; `update.text` gives the page's edit date from the one
eligibility function; `primary` is "Primary source: to check" on a passing card), `repeat {count,
penalty, text, pieces[]}` (our pieces on the same place and entity in the last 45 days), `checks
{query, serp {query, checkedAt, date, items[] {rank, title, domain, url}, cost}, first, hook, setAt}`,
`paid` and `paidText` (a press release or paid placement: not citable as a
peg; when only some outlets are one, those outlets carry `paid`), `have[] {kind: article|post|log|plan,
text, words[], strength, covered, decided, exact, topic, publishDate}` (at most four; words are folded,
so expand and expansion meet; a topic phrase from our titles, addresses or topic log, or an alias such
as "rural health awards" for the Rural Health Transformation Program, makes a page "Close to", and the
phrase with a second distinctive word, or three shared words, makes a piece from the last 60 days
"Cover" it; a blog post is only ever "Close to"; a topic log entry is matched by the phrase and a
second word, three words, or exactly by an outlet link; numbers never count; stories sharing a topic
phrase from one of our articles within 10 days are one card),
`tab`, `topLine` (why it is not fresh), `state`, `picked`, `pasted`, `aged` (no longer in
the feeds, kept because he acted on it), `brief`. Hold and Drop are the item actions `snooze` and
`ignore`; Pick is `POST /api/newsroom/pick` (also the card's Pin), refused at a third pick a week;
`POST /api/newsroom/paste {url}` reads one public https page; `POST /api/newsroom/ask-topic {}` asks
Claude once (the founder's press only; 429 while a Claude run is going, from here or the Ask box; the
prompt carries the passing cards, each filtered card with its reasons, and the five filters).
`POST /api/newsroom/check-serp {id, query, confirm: true}` asks DataForSEO for one live Google results
page (it costs money: without `confirm` it is refused with the cost; only the founder's press, never
Claude) and keeps the top ten with the card; `POST /api/newsroom/score {id, first, hook}` saves his two
checks (null clears one). These write only the desk's state (`state/news-checks.json`), never a
tracked file.

