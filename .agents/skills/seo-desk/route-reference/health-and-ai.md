# SEO Desk health-and-ai reference

## Health and AI

`/api/audit`: `health {pagesAudited, pagesKnown, openIssues, toFix, bySeverity, score,
lastAuditText, nextAuditText}` (`toFix` is the open critical and high issues, the ones to do first), `audit {score, counts, issues[], stoppedEarly, groups[{group, label, score, note}], clicksRange, clicksNote}`, `comparison` (null on a first run;
`added[]`, `fixed[]`, `byNewCheck[]`, `byNewCheckText`), `weeklyAudit`. Issue: `{id, name, severity (critical|high|medium|low),
effort (quick win|moderate|larger job), impact, what, why, fix, steps[], pages[{page, clicks,
frozenUntilText, isNew, newCheck}], editsPage, siteWide, clicks}`. `editsPage` false means it is a change to
the site's setup, not to a page, so it does not use the week's page changes. New and fixed compare only
checks that ran in both audits; `byNewCheck` lists pages found by a check the earlier audit did not
have: never call those new problems (their pages have `newCheck` true, `isNew` false). Page clicks
are Search Console's days, quote `clicksNote`. A score of 100 means nothing is open; a group's `note`
says what its score covers. Two site setup findings: `title-template-long` (titles long only because
of the shared ending) and `inline-css-heavy`; page weight (`page-code-large`) leaves out inline
styles and scripts, and every size is before compression. `audit.olderRules` counts the checks whose
rule changed after the run was made, and `audit.olderRulesNote` says once "This run used older rules
for N checks. Run the audit again."; those issues have `olderRule` true and `editsPage` false, and their
last step says to run the audit again before acting on them. Never say such a finding uses one of the
week's page changes.

`/api/ai-visibility`: `byKind[]` (brand, alternatives, category, other) and `byAssistant[]`
(ChatGPT, Google AI answers). Counts: `listed`, `listedLinked`, `keywordChecked`,
`keywordCited`, `keywordEnough`, plus ready-made `listedText` and `keywordText`. `lastCheck {date,
dateText, daysAgo}` and `note`. `listed` is a count of answers that named us, never a share: do not
divide it by anything. `keywordCited` is null under 3 keyword checks ("not enough data yet"). A
keyword check says only whether our site is among the top sources the answers cite; it never tests
whether they name us. Counts are for the newest saved check only and are a floor.
`/api/ai`: `trend[]` (listed answers that name us only), `platforms[]` (every assistant a check
asked), `moneyKeywords[] {keyword, cited, platforms[]}`, `keywordCheck {date, dateText, fromLatest,
note}`, `moneyCitations {checked, cited, enough, text}`, `latestCheck {date, dateText, daysAgo,
engines, answersFrom, answersTo, answersText}`, `visitsFromAi {range, prevRange, total, prevTotal,
...}`, `imports`, `check {job, cost, writes}`. The check reads a stored set of AI answers: quote
`answersText` for their own dates. When `keywordCheck.fromLatest` is false the newest check's
keyword part returned nothing and the rows are from `keywordCheck.date`. Use `moneyCitations` for
"how many money keywords cite us": its `cited` is null until `enough` (3 or more checked), and `text`
is the sentence. Never count `moneyKeywords[].cited` yourself, which skips that gate.

`/api/visitors`: `channels {range, total, rows[], series[]}`, `landing[]`, `interestSignals[]`,
`clarity`, `standingLine`, `shareMinVisits`. Every `share` and `engagementRate` is null under 30
visits: say "not enough data yet". `clarity.scroll[] {page, depth, days}` is an average of daily
figures over `days` days. `/api/health`: `indexSummary {indexed, notIndexed, unknown, checked,
live, notChecked, oldestCheckedOn, answersText, lastRun, text}`, `index[] {page, verdict, reason,
lastCrawl, checkedOn, clicks, changedSinceLast}`, `newSinceLast[]`, `fixedSinceLast[]`,
`comparedPages`, `comparedText`, `bingCrawlIssues[]`, `issues[]`, `aiCrawlers`. `checked` is the
live pages that have an answer, not pages asked today: quote `answersText`, which gives the oldest
answer's date. An empty `newSinceLast` covers only the `comparedPages` asked again since the
previous refresh. Not-on-Google issues: `not-indexed` (few links), `not-indexed-linked` (3 or more
links: request indexing), `not-indexed-excluded` (the page itself keeps it out; links do not help). The
link counts are links in other pages' text; menu and footer links are not counted, so a footer page
can read 0. Each Not indexed card gives the same advice Site health gives its page.

