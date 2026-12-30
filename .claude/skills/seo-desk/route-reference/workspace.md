# SEO Desk workspace reference

## Workspace

`/api/results`: `due[]` rows carry `dataReady`, `dataThrough` and `waitingText` ("Waiting for data
through 11 November" when the Search Console data does not cover the 28 days after yet), and
`dueReady {ready, readable, unreadable, waiting, waitThrough, waitingText, unreadableText, judgeText}`
counts them with the same reading as the week's `nextVerdict` and status line: `readable` can be read
now ("Can be read"), `unreadable` is due but another edit overlaps it ("Due but cannot be read"),
`ready` is the two together, and `judgeText` is what pressing Judge now does today ("It will mark those
12 as cannot be read and clear them from this list. Nothing is saved until you press Save these
verdicts."). Quote `judgeText`. `verdicts[] {id, page, batch, pages, changeDate, judgedOn, verdict, verdictText,
summary, before, after, control {impPct}, impChange, relImpPct, overlapping, readable, readNote,
changeId, changeVerdict, changeVerdictText, changeNote, clicksTooSmall, nearUpdates, nearUpdatesNote}`,
`verdictCounts {changes, pageResults,
byWord, text}`, `due[]`, `pending[]`, `frozen[]` (the logged edits only), `leaveAlone[]` and
`leaveAloneSummary` (the same pages to leave alone, and count, as the week), `moneyPageVerdicts[]` (with `nearUpdates` too),
`googleUpdatesNote`. `verdictCounts` counts by distinct change: rows that share a commit (a batch and
its pages) share a `changeId` and are one change; "too early" is not a verdict and is left out;
each change is read once: its batch verdict when no other change overlaps the batch, else its page
rows no other change overlaps (one word when they agree, mixed when they do not); `byWord.unreadable`
counts changes with no row that can be read. Every row carries that reading as `changeVerdict`
(`changeVerdictText`), and a row of a change with more than one row has `changeNote`, one sentence on
how the whole change reads. Quote its `text`. `verdict` is better, worse, mixed, flat, insufficient-data (shown as "Too small
to tell"); a page not judged yet is pending or "Too early". The page's tabs are page results
("Page results: All 6, Better 2, ..."), adding up to `pageResults`; a change too early to judge is not
one of them and has its own Waiting count. `summary` is a ready-made sentence with
both date ranges; quote it rather than rebuilding the ranges. `control.impPct` is how the median
page moved over the same days (a fraction). `nearUpdates` (`[{label, date}]`) means a Google
ranking update fell inside the judged window: mention it as a caution, never as the cause.
`overlapping` means other edits landed in the same window, so the verdict cannot be read (`readNote`
says so, and `summary` starts with it).

`/api/lessons`: `counts {trial, proven, dropped, all}`, `items[] {id, text, status, manual,
statusNote, provenDirection, verdicts[{id, known, page, changeDate, verdict, verdictText,
overlapping}]}`. `proven` means three or more distinct linked changes agree and are all better or
all worse (pages changed in one commit are one change, and an overlapped verdict does not count);
`provenDirection` is then `helps` or `hurts`. `dropped` means the linked verdicts disagree. Three
"no real change" or three "mixed" stay a trial. `statusNote` is one plain sentence on why.

`/api/competitors`: `lastRunText`, `daysSinceCheck`, `stale`, `sitemap[]`, `watch[]` (one row per
changed page, in plain words), `linksPulse`, `totals {events, pages, material}` (a repeated list on
several pages is one event; pricing sentinels are never counted), `worries` (competitors with an
unseen change worth reading) and `hosts[]`, one per watched competitor: `events[] {kind, plain,
line, pages, pageNames, onText, material}`, `sentinels[] {url, state, plain}`, `counts`,
`summary`, `worry`, `seen`, `materialNoted`, `loggedInDossier`, `dossierNotedOn`, `dossierText`.
A change the dossier already notes for that competitor is shown but is not a worry. A competitor
worry on `/api/week` has no test, no hypothesis flag and no Search Console link; its card id carries
the events it covers, so Seen holds until a new event appears.
`/api/settings`: weights (eight signals; Upside is the extra clicks estimate on a log scale, 1,000 a
month at the top, and every preset gives it 0.21, taken evenly from the other seven), `clickRates`, money pages, brand words, `strategicKeywords`, switches (`paused`,
`weeklyAudit`, `showGoogleUpdates`), `schedule`, `planSize` (3 or 5), `editRule` (the weekly page
change rule in one sentence: one big and one small change a week, on different pages, 28 days per
page; fixed, not a setting). `/api/targets`: target
keywords and their positions, from the query-only pull only. A keyword the page rows hold but that
pull does not has `impressions` and `position` null and `noTotalNote` (never page rows added up), and
`warnings` counts them; 0 means Google did not show the search at all. `/api/nav`: `counts {keywordMap, cannibalization, runnerUp,
secondaryKeywords, contentGaps, decay, internalLinks (open link suggestions), opportunities (open),
worries, auditToFix, auditOpen, auditScore}`. Each equals the first number on its page. A null
count means the source was never pulled (or no audit has run), not zero; `cannibalization` and
`contentGaps` are also null when the per-search counts are missing. `/api/jobs`: `jobs[] {key, label, writes, cost, running, last}`. `last.problems` true means the
site check or keyword check finished and found problems (not that it failed).
