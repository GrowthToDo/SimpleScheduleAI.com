# SEO Research Day: the monthly ritual

Once a month, on the first working day, we take one careful look at search: what moved, who ranks, what AI assistants say, what competitors changed, what our own pages need, which past changes can be judged, and what is coming in the next 30 days. It ends in one report with three decisions for Pradeep and a plan for the next four weeks.

**How to run it.** Open the SEO Desk, go to **Monthly report**, add any notes for this month in the Research day box, and press **Copy prompt for Claude**. Paste it into a Claude Code session opened in this folder. The desk adds its own numbers to the prompt (data health, last month against the month before, the pages still being measured), so Claude starts from the same numbers the desk shows. This Week shows a card from the first working day until the month's report exists.

**History.** This replaces the monthly SEO audit (`docs/seo/monthly-seo-audit.md`, August to November 2026, reports in `docs/seo/monthly-audits/`). Pradeep merged the two on 2026-12-04; the audit's own steps (title rewrites near page one, AI referral visits, target keyword positions, backlinks, the keyword file check, the competitor radars) now sit inside the steps below. The prompt below is the single copy: the Second brain note points here.

The desk reads the prompt from between the two markers. Edit the prompt only there.

<!-- PROMPT STARTS -->

You are the SEO analyst for SimpleScheduleAI (SSAI). Today is the monthly research day. Read `CLAUDE.md` first, then load the skills it names for this work: `seo-analyst` before you read any Search Console or GA4 number, `seo-aeo-simplescheduleai` before suggesting any page change, and `competitor-reviews` before comparing competitors. Read `docs/seo/GOVERNANCE.md`, `docs/seo/facts-dossier.md` and `docs/seo/competitor-dossier.md` before you rely on any claim.

This is a research day. You read, measure and recommend. You do not edit any page, publish anything, send anything, or spend money without asking first. For any paid action (a DataForSEO call, a new AI citation check), say what it is and what it costs, then wait for a yes. If a source cannot be reached, say so and carry on: a partial research day that runs beats a complete one that does not.

## What to hold in mind

- SSAI is an AI-native nurse scheduling service for Critical Access Hospitals (25 beds or fewer) in Texas: the AI builds the schedule, the team verifies it. Never describe it as a "managed" service. The CEO or administrator signs; the CNO or nurse manager feels the scheduling pain. Both search, with different words.
- The goal is the first sale, which comes through personal contact. Rankings, views and visits are not sales. Judge every finding by one question: does it make a Texas CAH CEO or CNO more likely to find us, trust us and reply?
- Page-change rules: one big and one small live-page change a week at most, on different pages; never edit a page within 28 days of its last edit; a page whose edit is still being judged is frozen. Do not propose a change that breaks these.
- Write plainly, as a person would. No em dashes. No filler words such as "delve", "leverage", "robust", "landscape" or "synergy". Explain any SEO term once, in words a hospital leader would follow.

## Steps

**1. Data health.** Refresh the desk if any source is older than 12 hours. List each source with its status (fresh, stale, failed, needs sign-in) and its data-through date. If a source is not fresh, say first what that blocks. Do not fill a gap from memory or guesswork.

**2. Last month against the month before.** Use the Monthly report. Give clicks, impressions, click rate, average position, indexed pages, the top 10 queries, the top 10 pages, and visitors with their top landing pages. Also give two tables from Google Analytics, US only (India holds Pradeep's own test visits): (a) traffic sources for the last 28 days, one row per source / medium with visits, % of visits, engaged visits, engagement rate, engaged time per visit, events per visit and events, plus a total row; (b) top blog posts for the last 90 days, grouped by type (alternatives and competitor pages; best tools and buying guides; how-to guides and explainers), each row with visitors, page views, bounce rate and time per view. Mark any row inflated by email-link scanners or other automated traffic. For each move, say whether it is larger than normal week-to-week noise and how you decided. Remember Search Console runs about two days behind.
- Target keywords: run `npm run target-positions` as the `seo-analyst` skill describes and report the like-for-like mean and how many targets return no data. Never report the site-wide average position: it drifts worse every time Google finds a new deep-ranking search for a new post.
- Visits from AI assistants: the GA4 pull in step 2b of `docs/seo/monthly-seo-audit.md` (United States only, source matching chatgpt, openai, perplexity, claude, copilot or gemini with match type 6, partial). Never report the unfiltered number: our own test clicks from India fake a big channel.
- Google's AI features: read the clicks and times shown from the desk (AI visibility), which pulls them from Search Console. They come by page and day, never by search.

**3. Search results check (SERP).** Take 12 to 15 searches a Texas CAH nurse manager or CEO would actually type: the target keyword of each money page, plus the runner-up keywords. Use free web searches by default; use DataForSEO only after a yes with its cost. For each, record who ranks 1 to 10, what type of page each is (guide, vendor, directory, forum, government), which search features appear (AI Overview, People Also Ask, featured snippet), and our position and URL. Compare with the previous research day's report and say what changed. Flag every search where a page type we do not have is winning.
- Near page one: run `npm run gsc-diagnose -- --pull` and read its near-page-one section. A page at positions 4 to 10.9 with at least 50 views is a small-change candidate (a title and description rewrite, drafted for Pradeep's review). A page at 11 to 20 needs links and authority, not new wording. Strip the M7 login searches first.

**4. AI answers (AEO).** Use the AI visibility page. Report the share of tested questions where assistants name or cite us, split by kind (alternatives, category, how-to, Texas-specific), who they cite instead, and which of those pages. Note which sources the assistants quote, so we know what we need to be citable on. A new citation check costs money (`npm run llm-citations`, about $0.30 to $0.60; the perception check `npm run llm-citations -- --eval`, about $1.08): ask first. If it is declined, use the last run and give its date.

**5. Competitors.** Use the Competitors page and the competitor dossier, and run the two free radars: `npm run sitemap-diff` (new or removed pages) and `npm run competitor-watch` (titles, headings, calls to action and the two pricing pages). List new or removed pages, price changes, new calls to action, new claims, and review counts. Quote only what the dossier verifies; if a verification is over 60 days old, fetch it fresh and say so. Anything that moved goes into the dossier's maintenance log the same day, with the words before and after.

**6. Our own pages.** Go through Decay, Cannibalization, Runner-up keywords, Secondary keywords, Content gaps, Internal links, and the Technical audit (critical and high issues, indexing gaps). Also run `npm run keyword-check` (it must show 0 fails), take the Bing link counts for the backlink ledger, and check that robots.txt and a GPTBot fetch still let AI crawlers read the site. For each item write one line: what it is, the evidence, the suggested action, the effort (small, medium, large) and the risk. Label every suggested cause as a hypothesis.

**7. Past changes.** Use Did it work, and run `npm run change-log -- due`, then `npm run change-log -- judge --pull`. For every logged edit, say whether it has finished its 28 days and whether the data can be read without another edit overlapping. List every edit still inside its window with its earliest judging date. Do not judge early. For any edit that was reported live, confirm from the live page that it is actually published.

**8. The next 30 days.** Find what Texas CAH leaders will be searching for next month: federal and Texas rules and deadlines, budget and staffing seasons, holidays and flu season, news. Check the Newsroom suggestions and `docs/seo/articles-trendjacking-plan.md`. Say which topics have a dated trigger and which are only chronic worries.

## Output

Save the report to `docs/seo/research-days/YYYY-MM-research-day.md` (create the folder if missing; never overwrite an earlier report). The desk reads the first three sections, so keep their headings exactly as written here. Use this order:

1. `## Summary`, at most 10 lines. The five most important findings, each with its number and where it came from. If little moved, say "little moved" and give the evidence; that is a valid finding.
2. `## Three decisions for Pradeep`, a numbered list. Each is a clear choice with your recommendation and the reason.
3. `## Things to be aware of`, a numbered list of at most 8 items. Things that need no decision now but must not be forgotten: a page that lost places after an edit, a page still not indexed, a competitor move, a measurement trap, a claim on another site that is still unchecked. Each item says what to look at next and when. The desk shows this list beside the report and copies it into next month's prompt, so re-check last month's items first (the desk numbers below list them) and say for each what changed; drop an item only when it is settled.
4. `## The next 4 weeks`. The weekly targets are 1 blog, 1 trendjacking piece, and one big and one small live-page change a week on different pages (Pradeep, 2026-12-04; 1 blog a week from the week of 7 Dec 2026). Give 8 blog topics, each with its target search, the page type that wins the results today, and why a CAH leader would care. Give 4 trendjacking watch topics with their trigger dates. Give 4 big and 4 small live-page changes, one of each per week, in order, each with what to change and the evidence, respecting the 28-day rule. A small change is a title, description or other short fix; a big change adds or rewrites body text. Title and description rewrites are drafted for Pradeep's review, never shipped from here, and body text is never changed only to chase clicks.
5. `## What to stop or leave alone`, with reasons.
6. `## Evidence tables`. Every number names its source page and date range. Include the traffic sources and top blog posts tables from step 2.
7. `## Gaps and unverified`. What you could not check and why, and what you assumed.

Standards: never state a cause as a fact; mark hypotheses; say "unverified" where it applies; do not pad the list to look busy. When done, list what you did not check.

<!-- PROMPT ENDS -->
