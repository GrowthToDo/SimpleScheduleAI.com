# SEO Desk: one Data tab, and paid DataForSEO screens behind an approval button

Date: 2026-12-19. Status: draft for Pradeep's approval.

## Why

Pradeep looked at OpenSEO (github.com/every-app/open-seo, an open source Semrush/Ahrefs alternative) and found it much easier to understand than our desk, because it is organised around a few plain data screens. Our desk spreads its measuring pages over three menu groups (Search, Health and AI, parts of Workspace), so finding a number means knowing which group it lives in.

He wants two things:

1. **One Data tab.** All the measuring pages in one place, broken down into sections, so the desk is easier to find your way around.
2. **Everything OpenSEO shows, inside our desk.** He does not want to lose any data OpenSEO shows, because all of it may matter later when deciding which direction to take. Data that costs money comes from DataForSEO, and each paid call runs only when he presses a button that shows the price and he says yes. "Automatic" means the screens work from the desk with no terminal or Claude session in between, not that money is spent on a schedule.

## Goals

- One **Data** entry in the sidebar that holds every measuring page, with tabs inside it.
- Every data screen OpenSEO offers has a home in the Data tab (see the coverage table), built in stages, most useful first.
- Every paid call: shows its price before running, waits for Pradeep's yes, counts against a monthly limit he sets, and is written to a spend log he can read.
- Paid results are kept, with the date they were fetched, so a number is never bought twice by accident and old results stay readable.

## Non-goals

- Installing or running OpenSEO itself. We borrow its list of screens and its ideas, not its code.
- Changing the decision pages: This week, Monthly report, Newsroom, the Insights cards, Did it work?, Closed. They keep working as they do. Insights stays its own group, because its pages are recommendations, not raw data.
- Accounts, logins, billing, teams, public share links, SEO Wrapped emails, and the hosted-service extras OpenSEO has.

## Anti-goals (would make this a failure even if it works)

- Any DataForSEO money spent without Pradeep pressing a button that showed the price. No schedules, no background refresh of paid data, no retries that spend again.
- A paid number shown without its date, or a cached number passed off as fresh.
- An old desk address (`#/performance`, `#/queries`, `#/pages`, `#/audit`, `#/ai`, `#/visitors`, `#/competitors`, `#/keywords`) that stops working.
- Losing a number the desk shows today in the move.
- The DataForSEO login appearing anywhere on screen, in a log, in the spend log, or in the repo. The repo is public.

## Constraints

- The desk is plain Node on this Mac (http://127.0.0.1:8766, launchd), views in `seo-desk/static/views/*.js`, routes in `static/app.js` `ROUTES`, sidebar in `static/views/nav.js`, server code in `seo-desk/lib`. Build on that; no new framework, no database server.
- DataForSEO is reached the way the desk already does it: through `lib/mcp-client.mjs` (server key `dfs`, credentials read from the untracked `.mcp.json`, never printed). The existing confirm-then-run pattern (`lib/api/newsroom-actions.mjs`, "Check the results page", `{"confirm": true}`; the AI visibility "Run citation check" dialog) is the model for every paid button.
- Pradeep is non-technical and reads every page: plain words, every number says its dates, no em or en dashes in page text.
- Desk tests (`npm run -s test:seo-desk`) stay green; every new paid path is tested with a fake DataForSEO, never the real one.

## The Data tab

The sidebar keeps Ask, Plan, Insights and Workspace. The Search group and the Health and AI group go away; one **Data** entry takes their place, between Plan and Insights. Opening it shows a row of tabs across the top. Each tab may have its own sub-tabs.

| Data tab | Sub-tabs | Comes from today | New in this work |
|---|---|---|---|
| Search | Performance, Queries, Pages, Bing | Search group (Bing figures now on Performance) | Bing gets its own sub-tab |
| Keywords | Our keywords, Keyword research, Saved keywords, Rank tracking | Workspace > Keywords | Research, saved list, paid rank checks |
| Competitors | Page watch, Domain overview | Workspace > Competitors | Domain overview (their keywords and top pages) |
| Backlinks | Links to us, Referring domains, Top linked pages, Competitor backlinks | nothing in the desk (docs/seo/backlink-ledger.md is by hand) | all of it |
| Site health | Technical audit, Page speed (Lighthouse) | Health and AI > Technical audit | Lighthouse scores |
| AI visibility | Answers that name us, Prompt research, Tracked prompts, Citations by source | Health and AI > AI visibility | Prompt research and tracking |
| Visitors | Traffic sources, Landing pages, Behaviour (Clarity) | Health and AI > Visitors | none |
| Spend | This month, Log, Limit | nothing | all of it |

Old addresses redirect to the matching tab (the desk already does this for older routes in `OLD_ROUTES`).

## Coverage against OpenSEO

Every OpenSEO data screen and where it lands. "Later" still means it is built; the order is by usefulness to a site that sells to 25-bed hospitals.

| OpenSEO screen | Data tab home | Stage |
|---|---|---|
| GSC insights (performance, what moved, opportunities) | Search, plus the existing Insights group | exists |
| Analytics cards (GA4 and others) | Visitors | exists |
| Site audit (issues, pages) | Site health > Technical audit | exists |
| AI visibility, part (who names us) | AI visibility > Answers that name us | exists |
| Reports | Plan > Monthly report | exists |
| Keyword research (volume, difficulty, cost per click, intent, trend, results-page features) | Keywords > Keyword research | 2 |
| Saved keywords | Keywords > Saved keywords | 2 |
| Domain overview (a site's ranked keywords and top pages) | Competitors > Domain overview | 3 |
| Backlinks (links, referring domains, top pages, anchor text, follow or nofollow, new and lost) | Backlinks | 4 |
| Rank tracking (exact place, who is above, history) | Keywords > Rank tracking | 5 |
| Site audit performance and Lighthouse issues | Site health > Page speed | 6 |
| AI visibility: Prompt research, Prompt explorer, Prompt tracking, competitors and citations per prompt | AI visibility | 7 |
| Dashboard overview (one summary of the above) | Data tab landing view | 7 |
| Local SEO (map grid rankings) | Keywords > Local, kept on the list | last |
| SEO Wrapped (a yearly recap) | Monthly report, a December view | last |

Not carried over, because they are about running a hosted product, not about data: sign in, teams, billing and invoices, public share links and embeds, IndexNow settings (the site already does IndexNow by script), the onboarding agent.

## Stages

Each stage is usable on its own and is approved and shipped before the next starts.

1. **Data tab and the money guard (free).** Move the existing pages under Data with tabs; old addresses redirect. Build the shared guard every paid button will use: price shown, yes required, monthly limit check, spend log, cached result with its date. Convert the two existing paid buttons (citation check, results page check) to the guard so all spend is in one log. Add the Spend tab. No new paid screen yet.
2. **Keyword research and saved keywords.** Type a seed, see the DataForSEO keyword list with the columns OpenSEO shows; save keywords to a list; send a saved keyword to Our keywords as a target.
3. **Competitor domain overview.** For a competitor in our list, the keywords it ranks for and its top pages, with filters.
4. **Backlinks.** For our site and for a competitor.
5. **Rank tracking.** For the keywords Pradeep picks, a "Check places now" button; each check is kept, so history builds from his presses. No schedule.
6. **Page speed (Lighthouse).**
7. **AI prompt research and tracking, and the Data landing summary.**
8. **Local SEO and the yearly recap.**

## The money guard (decided)

- Every paid button shows: what it will fetch, the price, and "This month so far: $X of your $Y limit". Two buttons: the run button with the price on it, and Cancel. This matches the citation check dialog Pradeep already uses.
- A press that would go past the monthly limit is refused with a plain sentence; Pradeep can raise the limit in the Spend tab.
- The spend log keeps, for each call: date and time, what was fetched, the price quoted, the price DataForSEO reported back, and which page asked. It never holds the login.
- Each paid result is stored with its date. Pressing again within the reuse window shows the stored result and says when it was fetched, with a separate button to fetch fresh (which asks again). Reuse windows follow OpenSEO's: keywords 24 hours, results pages and domain data 12 hours, backlinks 6 hours.
- Prices shown are estimates from DataForSEO's published per-call prices; the log records the actual cost DataForSEO returns, and the Spend tab totals the actual.

## Calls made after the builder check (Claude's calls, for Pradeep to check)

1. **The limit counts all DataForSEO spend, not only desk buttons.** The same login is used by terminal scripts and Claude sessions. DataForSEO's `/v3/appendix/user_data` is free (docs checked 2026-12-19) and returns the account's spending by day and its balance. The guard checks the month's account-wide spend from it before every paid call, and the Spend tab shows both the account total and the desk's own log. If that endpoint cannot be reached, the guard falls back to the desk's own log and says so on the dialog.
2. **The citation check stays a script job.** Stage 1 wraps it: the guard asks first, the job runs as today (terminal use and `docs/seo/aeo-trend.jsonl` unchanged), and the actual spend the script prints is read into the spend log. No reuse window for it, since each run exists to add a new dated line. Reuse windows apply to the new screens only.
3. **Backlinks and AI mentions are pay per use.** DataForSEO's docs (2026-12-19) say the old Backlinks and LLM Mentions subscription formats were removed, so stages 4 and 7 can sit behind the same per-press guard. The builder confirms access on the account with one call before each of those stages, and stops to ask if a stage would need any recurring charge.
4. **Rank tracking uses the live results endpoint.** Slightly dearer per keyword than the queued one, but the answer comes back while Pradeep waits and nothing has to run in the background. At our volume the difference is cents.
5. **The plan covers stage 1 in full and outlines stages 2 to 8.** Each later stage gets its own short plan when it starts, so what we learn in one stage shapes the next.
6. **Local SEO without a Google Maps key.** The grid is shown as a table of places by point, so no second paid service is needed. If a map is wanted later, that is a new decision.

## Decided by Pradeep

- **Monthly limit: $10** (2026-12-19), counted against the account's whole DataForSEO spend for the calendar month. He can change it on the Spend tab.

## Left to the builder

- Exact DataForSEO endpoints per screen (`docs/superpowers/specs/2026-12-19-openseo-catalog.md` lists the ones OpenSEO uses, with its prices; the builder confirms each against DataForSEO's docs before building).
- Where cached results and the spend log live under `seo-desk/data/` (must be untracked like the rest of `data/`).
- Table layouts, sorting and filters on each new screen, following the desk's existing table and CSV conventions.
- The exact wording on each page, within the plain-words rule.
