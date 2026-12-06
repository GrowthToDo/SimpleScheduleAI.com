# SEO research day, December 2026

Run on 5 December 2026 in Claude Code, from the desk prompt (`docs/seo/research-day.md`). Last complete month: November 2026 (1 to 30 November) against October (1 to 31 October). Search Console data runs to 2 December. No page was edited, nothing was published, and no paid call was made.

## Summary

1. Google showed us much more in November but clicks rose less: 54,048 times shown (1,802 a day, +59% a day on October) and 412 clicks (13.7 a day, +23%), so the click rate fell from 1.0% to 0.8% (desk Monthly report, Search Console, 1 to 30 Nov vs 1 to 31 Oct). Most of the growth is nurse-facing posts: the 12-hour shifts post alone was shown 16,138 times.
2. Our target keywords slipped, like for like: across the 24 target keywords with data in both months the mean place went from 13.6 to 17.0 (worse). 8 improved, 13 slipped. The money page's own search, "nurse scheduling software", went from 28.9 to 39.3 and "qgenda alternatives" from 9.1 to 29.1 (`npm run target-positions`, Search Console 1 to 30 Nov vs 1 to 29 Oct).
3. The visits closest to a sale come from our emails, not search: US email visits engaged 51% of the time (27 of 53) against 17% for search (78 of 461); the email landing pages were /roi (28 visits), /simulator (12) and the schedule template (8) (Google Analytics, US only, 1 to 30 Nov).
4. AI assistants sent 0 US visits in November (3 in October). The last citation check (1 November, now 34 days old) found us named in 19 listed answers but among the cited sources in 0 of 4 keyword checks (Google Analytics US with partial match; desk AI visibility page).
5. The red lights on the desk were the Mac going to sleep mid-pull, not broken services: both failures fell within seconds of the Mac waking (index check failed 10:40:45 IST, Mac woke 10:40:41; Clarity failed 13:52:58 IST, Mac woke 13:52:47; `pmset -g log`). Both refreshed fine on a retry today. Byline on /nurse-scheduling-software: present and linked to the author page, but it still says "Updated August 9, 2026" although the page gained a new section on 30 November, and its structured data carries no dates.

## Three decisions for Pradeep

1. **Fix the desk so a pull cut short by the Mac sleeping is retried, not shown as failed.** Recommend yes. The evidence above shows both red lights were sleep, not Google or Clarity. The other choice is keeping the Mac awake and plugged in each morning, which depends on you remembering. A desk fix works either way.
2. **Correct the byline date on /nurse-scheduling-software in the week of 28 December, as that week's small change.** Recommend waiting: the page was edited on 30 November and is being measured until 28 December, and changing it now would blur that reading. The fix is two lines: "Updated November 30, 2026" in the byline and the same date in the page's structured data.
3. **Run the AI citation check now, cost about $0.30 to $0.60 (skip the $1.08 perception check).** Recommend yes. The last run is 34 days old and AI visits fell to 0, so we do not know whether assistants still name us. If you say no, next month uses the 1 November run again.

## The next 4 weeks

Weekly targets (Pradeep, 2026-12-04): 2 blogs, 1 trendjacking piece, one big and one small live-page change a week on different pages. Every page change below respects the 28-day rule, checked against `npm run change-log -- list` and the desk's leave-alone list on 5 December.

### Blog topics (8, two a week)

Taken from the open rows of `docs/seo/next-15-blogs-2026-11.md`. "Who wins today" is the November plan's search note; it was not re-checked today, so treat it as a starting point and check the results page before writing.

| Week | Topic | Target search | Who wins today | Why a CAH leader cares |
|---|---|---|---|---|
| 7 Dec | PRN nurse: what it means and how PRN staff fit a small hospital schedule | prn nurse (3,600/mo) | not recorded, unverified | PRN staff are how a 25-bed hospital covers call-outs without agency. Plan note: first decide between this and retitling `what-is-per-diem-nursing`, so the two do not compete |
| 7 Dec | 12-hour rotating shift patterns for nurses | 12 hour rotating shift schedule (590/mo) | not recorded, unverified | The rotation is the schedule a DON defends to staff every month. Retarget the set-aside draft, per the plan |
| 14 Dec | Nurse fatigue and the schedule: what a small hospital can control | nurse fatigue (260/mo) | vendor glossary (symplr ranks 12 to 27) | Fatigue is the safety cost of a thin roster. Split clearly from the 12-hour post's fatigue sections first |
| 14 Dec | Flexible scheduling for nurses at a small hospital | flexible scheduling for nurses (170/mo) | vendor blog (ShiftMed #1) | Flexibility is a retention tool a CNO can offer without new hires |
| 21 Dec | Clinical ladder levels and how they shape the schedule | clinical ladder nursing (260/mo) | not recorded, unverified; our 129 views land on the wrong page | Ladder levels decide who can be charge or precept on a shift. Write only about the preceptor and supervision rules we really check |
| 21 Dec | Block scheduling in nursing | block scheduling nursing (110/mo) | mixed nursing and operating-room pages | A simple alternative to self-scheduling for a small team |
| 28 Dec | What is an open shift, and how does a small hospital fill one? | open shift meaning (110/mo) | vendor blog (ShiftMed 4 to 5) | The daily problem behind every call-out |
| 28 Dec | The staffing coordinator at a critical access hospital | nurse staffing coordinator (70/mo) | job-seeker pages, unverified | Many CAHs have no coordinator: the DON does the job, which is our case |

### Trendjacking watch topics (4)

From `rd-next30` research on 5 December; dates checked against the Federal Register where marked.

| Trigger date | Topic | What to do |
|---|---|---|
| 1 Jan 2027 (publish 28 Dec to 2 Jan) | What changes on 1 January 2027 for a 25-bed Texas hospital | One dated table, each line with its primary source: Medicaid retroactive coverage 3 to 2 months (our article), CMS OB training and quality items (our CARE article), Medicare enrollment fee $750 to $776 (Federal Register 2026-24000), Part A deductible $1,776 (Federal Register 2026-23603). Whether the enrollment fee applies to CAHs is unverified: confirm before writing |
| 12 Jan 2027 | 90th Texas Legislature convenes (bill filing to 12 Mar) | List filed bills on nurse staffing, workplace violence, rural hospital Medicaid rates. Check capitol.texas.gov bill text first; drop if nothing relevant is filed. Dates from two news sources, not the Legislature's own site |
| 11 and 19 Jan 2027 | Comment deadlines: CARE rule 11 Jan, CRUSH 19 Jan (both Federal Register), DOL Schedule A 19 Jan (our article) | Updates to the three live articles, not new pieces: a "comments close in N days" line and links between them. Each update freezes that page for 28 days |
| After 15 Dec (next tally unverified) | Texas Rural Health Transformation money, year 2: how much reached small hospitals | Hold until HHSC publishes a new tally; update the signed-contracts article only if the number moves |

Not recommended this month: the 11 December federal funding deadline (no staffing link, extenders unverified), OPPS and physician fee rules (CAHs are paid on cost), Medicare telehealth (runs to 31 December 2027), the desk's top Newsroom card on the maternity device law (its news cluster looks mixed up).

### Live-page changes (one big and one small a week, different pages)

Small changes are titles and descriptions, drafted for Pradeep's review that week, never shipped from here.

| Week | Size | Page | What to change | Evidence (Search Console, 5 Nov to 2 Dec unless stated) | Earliest date |
|---|---|---|---|---|---|
| 7 Dec | Big | /blog/12-hour-hospital-shifts-scheduling | Add short direct answers for "nurse schedules", "nurse shifts", "hospital shift change times" and the "how many hours do nurses work" cluster | Four runner-up searches at places 8.8 to 15.4; the plan's backlog item (about 1,790 searches a month); last edit 1 Nov, judged flat. Medium risk: this page carries much of the site's growth | 7 Dec |
| 7 Dec | Small | /blog/what-is-nursing-overtime | New title and description | Place 7.7, shown 2,217 times, 8 clicks (0.4%) | 7 Dec (last edit 26 Oct) |
| 14 Dec | Big | /blog/nurse-staffing-ratios-critical-access-hospital | Decay fix already approved (founder go 2026-11-17): keep the CAH-specific rules, point state-law readers to /blog/nurse-to-patient-ratios-by-state | Shown about 600 then 280 times a month in the plan's figures; judged worse on 5 Dec (vsSite -87% and -69%, overlapping) | 14 Dec (touched 16 Nov) |
| 14 Dec | Small | /blog/low-census-small-hospital | New title and description that answer "low census meaning" | Page shown 2,219 times at 9.2 with 2 clicks; "low census meaning" 319 times at 10.3 | 16 Dec (published 18 Nov) |
| 21 Dec | Big | /blog/what-is-symplr-smart-square | Add an Avantas history section from the dossier | "best alternative to avantas" 50 at 3.2 (plan, 28 days to 14 Nov); judged lost-click-same-place on 5 Dec | 21 Dec (last edit 3 Nov) |
| 21 Dec | Small | /blog/what-is-nursegrid-manager | New title and description | "nursegrid manager" shown 219 times at 9.9, 0 clicks; NurseGrid retitled its own homepage this month | 21 Dec (last edit 8 Sep) |
| 28 Dec | Big | /blog/what-is-a-nurse-manager | Plain definition at the top and one section for the broad "nurse manager" search | "nurse manager" shown 544 times at 46.4 (desk content-gap view) | 28 Dec (last edit 20 Oct) |
| 28 Dec | Small | /nurse-scheduling-software | Byline date to "Updated November 30, 2026" plus the date in structured data (decision 2) | Checked live 5 Dec: byline reads "Updated August 9, 2026"; no datePublished or dateModified in the page data | 28 Dec (edited 30 Nov) |

## What to stop or leave alone

- The 18 pages on the desk's leave-alone list until their dates (7 Dec to 30 Dec), and the two "nurse rostering" pages you marked leave alone.
- Ten more pages inside their own 28-day windows although the desk does not list them: best-per-diem, rural-hospital-closures-mortality-texas-jama, low-census (to 16 Dec), acuity-based-staffing, cms-pbj, cna-patient-ratio-laws, what-is-a-swing-bed, mandatory-nurse-overtime-by-state, nurse-staffing-relief-factor, free-nurse-scheduling-software (`npm run change-log -- list`). Hypothesis: the desk counts only some commits as page edits; worth a look on the desk side.
- Do not chase "nurse scheduling software" with new body text on the money page. It sits at 39.3; place 11 to 40 needs links and trust, not wording.
- Stop using the free web-search tool as a ranking source. In 18 searches it returned our site for none, while Search Console shows us at places 2 to 10 for several of the same searches. It is fine for "what kind of page wins", not for "where are we".
- Do not batch-shorten the 48 titles that run long only because of the site name ending. One template change would touch 48 pages at once and freeze them all; a shorter title raising clicks is a hypothesis.
- Do not report site-wide average place; use the target-keyword figure above.

## Evidence tables

### Data health (desk, 5 December)

| Source | Status | Data through | Note |
|---|---|---|---|
| Repo files | fresh | 5 Dec | |
| Search Console | fresh | 2 Dec | |
| Bing Webmaster Tools | fresh | 2 Dec | |
| Google Analytics | fresh | 2 Dec | |
| Clarity | fresh after a retry today | 4 Dec | Failed this morning (timed out after 10 minutes); the direct check returned 36 visits on 4 Dec |
| "Is each page on Google?" check | fresh after a retry today | 29 Nov (oldest answer; it re-asks 40 pages a run) | Failed this morning; a direct Search Console check of /nurse-scheduling-software also answered at once: indexed, last crawled 30 Nov |
| News feeds | fresh | 5 Dec | |
| DataForSEO | stored data from 1 Nov | 1 Nov | Its connection also failed in this session; no paid calls made |

What the failures blocked: nothing in the end, since both retries worked before this report was written.

### Last month against the month before (desk Monthly report, Search Console, 1 to 30 Nov vs 1 to 31 Oct)

| Measure | November | October | Change | Larger than noise? |
|---|---|---|---|---|
| Google clicks | 412 (13.7 a day) | 346 (11.2 a day) | +23% a day | Yes: every November week sat above October's daily average (daily series on the desk) |
| Times shown | 54,048 (1,802 a day) | 35,099 (1,132 a day) | +59% a day | Yes, steady climb through the month, 1,351 on 1 Nov to 2,735 on 30 Nov |
| Click rate | 0.8% | 1.0% | -0.2 points | Hypothesis: growth is in nurse-facing searches that click less; not tested |
| Target keyword place (like for like) | 17.0 | 13.6 | worse | 13 of 24 slipped; see table below |
| Pages on Google | 157 of 158 checked (desk index check, 5 Dec) | | | Only /blog/aladtec-vs-managed-service not indexed |
| Bing clicks | 61 (shown 4,091) | | +44.5% a day | Small numbers |

How "noise" was judged: by looking at whether the change held across every week of the month (daily series), not one spike. Clicks under 10 a page are not judged.

Top 10 pages by clicks (November): 12-hour shifts post 107 clicks (shown 16,138, place 6.7); CNA ratio laws 29 (6,787); free nurse scheduling software 27 (1,990); fair holiday rotation 25 (1,013); nurse-to-patient ratios by state 18 (1,882); 8 best nurse scheduling software 18 (1,735, place 14.5); staffing relief factor 18 (1,043); schedule template 17 (1,304); the nurse scheduling problem 14 (1,243); mandatory overtime by state 10 (1,295).

Top 10 searches by times shown (November; clicks per search are hidden by Google and read as a floor): nurse manager 498 (place 46.5); allnurses.com alternatives 430 (8.6); low census meaning 298 (10.4); nurse scheduling software 242 (39.3); nursegrid manager 220 (9.9); nurse rostering software 188 (21.5); cna patient ratio laws by state 167 (16.7); low census 165 (11.0); nurse scheduling problem 155 (9.8); nurse scheduling template 155 (2.2).

Visitors, US only (Google Analytics, 1 to 30 Nov vs October): search 461 visits (369), direct 209 (70), email 53 (3), AI assistants 0 (4), referral 1 (0). Top landing pages: 12-hour shifts post 128 from search; home page 71 direct; CNA ratio laws 33; free software 29; fair holiday rotation 28; /roi 28 from email; 8 best software 25. Key events recorded: 0 (unverified whether key events are set up for the contact form).

### Target keywords (`npm run target-positions`, recorded as snapshot 2026-12-01 from Search Console 1 to 30 Nov)

29 of 149 targets have data (120 return none). Like for like, 24 keywords: 13.6 to 17.0. Improved most: nurse schedule example 13.3 to 2.7; 12 hour nurse schedule 17.9 to 8.2; nursing overtime 18 to 9.6; nurse schedule template 10.6 to 4.6; ai nurse scheduling 10.6 to 6.7. Slipped most: qgenda alternatives 9.1 to 29.1; per diem staffing software 12.2 to 27.5; nursing staff scheduling 15.2 to 29.4; hospital staff scheduling software 21.9 to 34; nurse scheduling software 28.9 to 39.3. Newly ranking: nursegrid alternatives 1, onshift alternatives 2, nurse manager vs charge nurse 7, deputy alternatives 10, low census 11. The desk tile reads 17.1 on 28 keywords because it compares full October with November; same direction.

### Near page one (`npm run gsc-diagnose -- --pull`, 5 Nov to 2 Dec, brand and M7 login searches stripped)

Pages at places 4 to 10.9 with 50 or more views (small-change candidates): the strongest by views with few clicks are /blog/low-census-small-hospital (9.2, 2,219, 2 clicks), /blog/what-is-nursing-overtime (7.7, 2,217, 8), /blog/what-is-symplr-smart-square (5.5, 1,557, 9), /blog/mandatory-nurse-overtime-by-state (9.2, 1,166, 8), /blog/8-hour-vs-12-hour-nursing-shifts (9.4, 899, 1; already changed 26 Nov). Searches at 11 to 20 (need links, not wording): low census 11.0, nurse rostering software 11.3, cna patient ratio laws by state 11.1, free nurse scheduling software 14.4, nursing schedule app 18.6. Full report: `docs/seo/diagnostics/2026-12-05.md`.

### Search results check (free web-search tool, 18 searches, 5 Dec)

Method limit: the tool is not a Google page, shows no AI Overview or People Also Ask, and does not fix the location to Texas. There is no SERP section in the November report, so there is no like-for-like comparison. What it does show, by page type:

- Directory and review sites (Capterra, GetApp, G2, SourceForge) fill "qgenda alternatives", "nursegrid alternatives" and "free nurse scheduling software". Our Capterra and GetApp listings appear for "nurse scheduling service pricing" and "critical access hospital scheduling software".
- m7health.com holds the top slot for both CAH scheduling searches.
- Research and health-system news (PubMed Central, Becker's, ANA) win "ai nurse scheduling".
- Named-hospital case studies (a ScheduleAnywhere CAH PDF) win the CAH searches. We have none and must not fake one.
- Government pages (Texas DSHS, CMS, ruralhealthinfo.org) appear in the CAH searches.

Page types we lack: directory category pages with reviews, first-party research, a named customer case study, a government-grade data page, an app-store listing. Full table: kept in the session scratchpad, not committed.

### AI answers (desk AI visibility page; last check 1 November)

Named in 19 listed answers (ChatGPT 10, Google AI answers 9): category questions 7, alternatives 4, other 8, brand 0. Among cited sources in 0 of 4 keyword checks (ChatGPT). No Texas-specific split exists in the stored set. The September check found AI Overviews citing review sites (Capterra, G2, KLAS) for competitor questions (`docs/seo/llm-citation-log.md`): reviewer evidence is what gets cited.

### Competitors (`npm run sitemap-diff`, `npm run competitor-watch`, 5 Dec; logged in the dossier)

No watched page changed a price or a call to action. NurseGrid retitled its homepage to "Nursegrid: #1 Nurse App for Scheduling & Shift Management", dropped its meta description and the "117,000+ App Store Reviews" heading, and restructured its site (+17 and -77 pages). NurseGrid Manager pricing unchanged at "$5 per month, per staff member." (fetched 5 Dec). M7 added six pages, including its Ascend Learning acquisition and Workday partnership news and a call-out article. Aladtec's homepage grew by 199 words (content not read). QGenda's new pages are all credentialing and radiology. Stale dossier verifications (over 60 days) that matter: Homebase, M7 Capterra, OnShift, SmartLinx, TCP TimeClock+, CronShift, YouShift, ShiftWizard G2.

### Our own pages (desk, 5 Nov to 2 Dec)

| Item | Evidence | Action | Effort | Risk |
|---|---|---|---|---|
| /blog/best-per-diem-nurse-scheduling-software views down | 422 to 227 (-46%) while the median page rose 26% | Read its searches in Search Console after 18 Dec; no edit. Cause unknown (hypothesis: early weeks inflated) | small | low |
| /blog/physician-medical-staff-scheduling-small-hospital down | 164 to 75 (-54%), judged lost demand | Read its searches; no edit | small | low |
| /ai-nurse-scheduling and /critical-access-hospital-scheduling lost places | 9.6 to 12.2 and 9.3 to 17.5 after the 9 Nov edits | Judge from 9 Dec; hypothesis only that the edit caused it | none yet | medium (money pages) |
| /blog/aladtec-vs-managed-service not indexed | "Discovered, currently not indexed" (desk index check, 5 Dec), 8 inbound links, second time | Request indexing in Search Console (an action, not an edit) | small | low |
| "nurse schedule maker" split | Two posts at 12.9 and 23.1 | One link from the generator post to the free software post, after 7 Dec | small | low |
| Technical audit | 0 critical, 0 high, 11 low (audit of 14 Nov) | Re-run the audit before January | small | low |
| Keyword file | 149 entries, 0 fails, 4 overlap warnings | none | none | none |
| Bing links | `get_link_counts`: 0 listed (same as every pull since July) | none; the endpoint cannot list links | none | none |
| AI crawlers | robots.txt allows GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended; a GPTBot fetch of the home page returns 200 | none | none | none |

### Past changes (`npm run change-log -- due`, then `judge --pull`, 5 Dec)

71 page changes from 26 Oct to 3 Nov finished their 30 days and are now judged, in 7 batches. Read the batches, because 50 of the 71 overlap another edit:

| Change | Pages | Verdict | Against the median page |
|---|---|---|---|
| 26 Oct, FLSA overtime wording (1b16ad30) | 44 | flat | +11% |
| 29 Oct, grow-your-own nurses article (95a10fad) | 3 | better | +277% (clicks too small) |
| 2 Nov, generic apps described from their docs (fa1b3802) | 5 | better | +32% |
| 2 Nov, metrics guide (fdef5340) | 3 | worse, lost the click at the same place | -11% |
| 3 Nov, ICU guide (096936b5) | 3 | flat | +7% |
| 3 Nov, overclaims corrected (90e4d01b) | 5 | flat | +19% |
| 3 Nov, orphan sources dropped (911f15eb) | 3 | better | +29% |

Page rows: better 13, worse 16, mixed 7, flat 2, too little data 33. Live check: all 71 pages return 200 and the change is on the live page for 69 (two were reworded by later commits with the same meaning).

Still inside their window, with the earliest judging date: 6 Nov changes (4) from 6 Dec; 9 Nov (19) from 9 Dec; 11 Nov (1) from 11 Dec; 16 Nov (13) from 16 Dec; 17 Nov (4) from 17 Dec; 18 Nov (6) from 18 Dec; 23 Nov (5) from 23 Dec; 25 Nov (5) from 25 Dec; 26 Nov (4, including the 8 vs 12-hour title) from 26 Dec; 30 Nov (4, including /nurse-scheduling-software) from 30 Dec; 1 Dec (1) from 31 Dec; 2 Dec (7) from 1 Jan.

## Gaps and unverified

- **Search results check:** done with a free web-search tool, not a live Google page; no AI Overview or People Also Ask data. A real check needs DataForSEO (its connection failed today) or you searching logged out in Chrome.
- **AI answers:** last check 1 November; no new check without your yes (decision 3).
- **Search Console "Generative AI" impressions for the last 28 days:** not available through the API. Can you read it in Search Console (Performance, Generative AI) and send the total?
- **GoodFirms listing:** a search snippet for "Simple Schedule" on goodfirms.co still mentions a pilot for three Texas CAHs. The page refused our request (403), so it is unverified whether this is our listing. If it is, the retired pilot offer needs correcting there. Can you open it?
- **Not checked:** competitor review counts on Capterra and G2; what changed in Aladtec's +199 words and M7's six new pages; Bing's current inbound-link figure (the tool returned only July data); per-page Google index status beyond one page; whether key events in Google Analytics are set up.
- **Assumed:** November's target-keyword snapshot uses the full month (1 to 30 Nov) where October's used 1 to 29 Oct; the like-for-like set controls for the keyword mix, not for the extra day.
