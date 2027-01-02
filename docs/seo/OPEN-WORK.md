# Open work

Single list of everything outstanding, so nothing survives only in a chat
session. Created 2026-08-21 after a scheduled Bing recheck turned out to have
no artifact and its finding was unrecoverable.

**Keep this current.** When an item closes, delete the row rather than marking
it done, so the file stays a live list. Anything with a date gets the date.

---

## 1. Blocked on the founder

| Item                                                | Why it matters                                                                                                                                                                                                                                     |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Run the interview chain before NAINA CNO intros** | Highest leverage item on this list. It blocks three separate findings across `VOTERS.md`, `NEEDS-STACK.md` and `POSITIONING.md`, all of which currently rest on assumptions about what CAH administrators say rather than on anything one told us. |

## 2. Positioning

The five structural findings that blocked all positioning-derived shipping are
closed (`733bbdb5`, 2026-08-21): P4 quotes the registry row exactly, the
registry amendment table exists with every product-mode twin authored, every
statement carries a mode label, P12 covers N8, and P11 is held with P11a
separated. The approved copy shipped to the service and product pages on
2026-08-21 (`5799bb14`), with the eight registry rows it depends on.

The Excel counter-statement that was missing now exists as the third column in
`SoftwareVsService.astro` plus the `excel-counter` registry row.

Still open:

1. **P11 stays held** until the CNO interviews settle N9. Only its
   weekend/holiday mechanism (P11a, which sits at N3) is shippable today.
2. **P6's provenance is graded OBSERVED where the dossier requires REPORTED.**
   Low severity, no live copy depends on it.
3. The three copy calls from the pre-ship review are settled (founder,
   2026-08-21): the coverage promise stays, the 4-column `lg` breakpoint stays,
   and the per-hospital rename is finished (`4fe64b89`).

## 3. Strategy files with known gaps

- **`VOTERS.md`** — the rarity claim is unsupported until five non-software
  managed-scheduling providers are profiled. Extremity grades should not be
  trusted until `asb-who-me` runs.
- **`NEEDS-STACK.md`** — the administrator and CEO ladder was never walked.
  That is the second head of the sale. Numbering continues from N10.
- **Competitor dossier** — OnShift has no dedicated section, only maintenance-log
  entries. Founder decision 2026-08-20: leave for now. Blocks LTC-direction
  content if that is ever wanted.

## 4. Content pipeline

**Next-15 progress:** #1-#4 published. #5 Clairvia scrapped. #6, #7, #8
published. **#9 Joint Commission Nurse Staffing Standards is next** (320/mo,
KD 1). Its plan row is marked FACT-CAREFUL: every standard needs a primary
source, Joint Commission material is paywalled in places, and it needs the same
premise check #8 got, since accreditation standards may say nothing a 25-bed CAH
can act on. #10 through #15 follow.

**Blocked drafts, all failing `check-blog`** (`best-scheduling-software-er-nurses` deleted 2026-11-09 with 22 other retired drafts, founder-approved):

| Draft                                   | Problem                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `best-scheduling-software-icu-nurses`   | 22 of the same. Easier fix: `icu-competency` IS a shipped hard rule. Recorded in `blocked-drafts.md`.                                                                                                                                                                                                                                                                                                                                                                                                 |
| `best-charge-nurse-scheduling-software` | Deliberately NOT in `blocked-drafts.md` (checked 2026-08-24): that file is for defects gates cannot catch, and this draft's 15 failures are ordinary gate failures ("utilized", three inline `<svg>` blocks, all three hub links missing, "CAH" in a heading, six broken TOC anchors). The normal pipeline fixes it; ~1 hour, unscheduled. Stale manifest note: its Aug-10 recorded rows (incl. founderApproval) were set by a bulk sweep against a different content hash and are not a green light. |

Also parked and failing: `nurse-manager-guide-work-scheduling`. (`nursing-software-critical-access-hospitals` and
`cah-nurse-manager-scheduling-hours` were deleted 2026-11-09.)
Six dead AONL URLs sit across these drafts, all 404, all needing real sources or
removal before any of them publish.

## 4b. Open after the 2026-09-01 session

**Blocked on the founder:**

| Item                                                                               | Why it matters                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **GA4 internal-traffic filter is still not working**                               | Highest priority of these. Every AI-referral number is untrustworthy until it is fixed. Hyderabad is still the largest city in the property (43 sessions in August, and the user count held at 8 across June, July and August, so the session drop was less activity rather than a filter). Ruled out Testing mode: `testDataFilterName` returns `(not set)` for all 332 August sessions. So it is either never activated (GA4 creates data filters INACTIVE by default) or active with a non-matching IP, most often an IPv4/IPv6 mismatch. Gautham was never added, and 8 users in Hyderabad is more than one person. |
| ~~**Manual Request Indexing** for `/blog/managed-service-vs-scheduling-software`~~ | **DONE**: the page is indexed (URL Inspection "URL is on Google", founder screenshot 2026-11-16; the SEO Desk index check agrees, last crawl 2026-10-29). Nothing left to request.                                                                                                                                                                                                                                                                                                                                                                                                                                      |

**Decisions waiting on the founder:**

1. **Standardise the other 45 posts to KT-first?** 52 live posts open on `## Key Takeaways`, 45 open on prose. check-blog now WARNs on the prose shape and the rule applies to new work only (founder, 2026-09-01). Promoting it to `fail()` is a one-line change if the corpus is ever standardised.
2. **The 41 drafts.** Three are named in `next-15-topics-2026-08.md` as better than writing fresh: `scheduling-software-vendor-acquisition-support`, `self-scheduling-manager-workload-trap`, `what-is-nursing-overtime`.
3. **ShiftWizard consolidation, deferred to end of September (founder, 2026-09-05).** `shiftwizard-vs-managed-service` wins every ShiftWizard query organically (positions 4 to 8, zero clicks) while `shiftwizard-alternatives` still takes a minority share of the same three AI-shaped queries; the 2026-08-02 de-cannibalization did not take. The 2026-09-05 AI Overview check found those overviews are built from Capterra, G2, Software Advice and KLAS, and the winning page carried no attributed reviewer quotes. Evidence is being added to the winning page now (separate item); the retitle-or-merge decision waits for the end-September GSC read. See `llm-citation-log.md` 2026-09-05.
4. **The nurse-rostering pair, leave it and re-read at end of September (founder, 2026-09-05).** `nurse-rostering-vs-scheduling-software` (comparison, 284 impressions, 0 clicks, head query "nurse rostering software" 118 impressions at 11.4) and `what-is-nurse-rostering` (glossary, 58 impressions, 0 clicks) overlap on four queries: healthcare rostering 21/9, nurse rostering 22/16, nurse scheduling 35/4, roster scheduling software nurse 12/1, the comparison post ahead on all four. Head queries are distinct and the pages cross-link, so this is a soft split. Options if still at zero clicks in October, in order: tighten the comparison post opening to defer the definition to the glossary; merge the glossary in and 301. No page touched.

**Unblocked, not yet done:**

- ~~**Google Alerts** on the eight competitor names plus the three event queries.~~ **DONE** (founder confirmed 2026-11-16: set up during the Windows sessions; no repo record of the alert list).
- ~~**Software directory submissions.**~~ **DONE** (founder confirmed 2026-11-16). Batch 1 ran July to August 2026 and batch 2 on 2026-11-06 (`5a974224`); every row and its status is in `backlink-ledger.md`, and `outreach/directory-batch-2-2026-11.md` lists the five batch-2 directories not done.

## 4c. Getting named by AI assistants (added 2026-12-24)

Why this section exists: assistants already use our explainer posts, but do not name us when someone
asks which software or service to buy. For those questions they mostly build the answer from review
sites and "best of" pages, where we are missing, have no reviews, or are described wrongly. Access is
not the problem (checked 2026-12-24: seven AI and search crawler names all get the full page, and
Google has 161 of our 164 sitemap pages). Evidence: `citation-shape-autopsy-2026-08.md`,
`llm-citation-log.md`.

**Blocked on the founder:**

| Item                                                                                | Why it matters                                                                                                                                                                                                                                          |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Correct the Capterra, GetApp and Software Advice listing (one vendor login)**     | GetApp shows two prices at once, and both Capterra and GetApp promise 24/7 live support we do not give. Text to paste and the exact errors: `outreach/sprint-directory-kit-2026-11.md`, sections 1 and 5.                                               |
| **Correct the SaaSHub listing**                                                     | It says three drafts, credential matching and a free trial, none of which is true. Text: same file, sections 1 and 5. Check G2 at the same time. AlternativeTo and SourceForge list us as a service and stay as they are for now (founder, 2026-12-24). |
| **Win the first hospital with a free 2 month pilot, then ask for an honest review** | The listings read on 2026-12-24 show 0 reviews, and the pages assistants quote for buyers lean on reviews. Never tie the free pilot to leaving a review, and never ask for a positive one. Founder decision on the pilot: 2026-12-24.                   |

## 5. Scheduled, do not run early

| When                      | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **~2026-09-16**           | GSC crawl-path read. Four LinkedIn posts scheduled Aug 21 to Aug 26; check whether the four never-fetched target pages got fetched. Before-state recorded in `linkedin/posts-crawl-path-set.md`: all four "Discovered - currently not indexed", `last_crawled: null`. If unchanged, mark the hypothesis dead.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **2026-10-01**            | Monthly SEO audit. Founder triggers. Runbook: `monthly-seo-audit.md`. The 2026-09 run is at `monthly-audits/2026-09.md` and its carry-forward block lists 13 items, four of them decisions due next run: the 301 on `free-nurse-schedule-templates` (with its decision test written down), what to do with the two stranded `managed service` posts, the N1/N2 measurement (the test is clicks appearing at all, not position), and the first Common Crawl re-check.                                                                                                                                                                                                                                                           |
| **not before 2026-09-01** | Chief Healthcare Executive follow-up. One attempt maximum.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **2027-01-04**            | Run the monthly AI search check, as part of the January research day. It is in the SEO Desk: AI visibility, then Monthly AI search check. Press Ask Claude (about 25 minutes, no extra bill). Then press Ask ChatGPT and Gemini on the same panel: it puts the six buyer questions to both through DataForSEO (24 answers, a few minutes, about 10 cents). The first full check ran on 2026-12-28. Claude also gets the four frozen prompts in `citation-shape-autopsy-2026-08.md`. The six are about someone else building the roster, a PRN pool, moving off Excel, a 5 a.m. callout, what a small hospital should pay, and Texas staffing law. A wrong claim about us becomes a correction. At most one page change comes out of it, and none is a valid result. |
| **2027-01-04** | Find out why `/blog/best-nurse-scheduling-software-2026` is slipping in Google. Do not rewrite it first. Compared 2026-10-30 to 11-26 with 11-27 to 12-24: shown in Google's AI answers 117 times, then 0. On the 38 US searches it appeared for in both periods, average position went from about 30 to 43. The page is still indexed. The weekly average started falling around 16 November, before the page edits of 10 and 22 December. Check which searches fell, which pages now rank above it, and whether another page of ours took its place. Check Bing at the same time (added 2026-12-28). Bing and Copilot answers quoted our pages 1,276 times from 5 October to 1 November, 279 from 2 to 29 November and 271 from 30 November to 27 December (Microsoft Clarity). This article went 354, 8, 0. The fall came on 3 November across several pages, and quotes for software comparison searches stopped. The article was not edited near that date, robots.txt allows all crawlers, and ordinary Bing search views kept rising, so a change on the Bing side is the first hypothesis, not a finding. To test it: see whether the comparison searches come back in Clarity, and ask Copilot the same questions by hand to see whom it quotes now. |
| **2027-01-04** | Find out why `/blog/nursegrid-alternatives` is slipping in Google, together with the page above. Do not rewrite it first. Compared 2026-11-06 to 12-03 with 2026-12-04 to 12-31: clicks 8 to 0, times shown 454 to 150, average place 6.8 to 21.6. The place fell around 5 December, before the page edits of 22 and 30 December. Google names the search for only 92 of those 604 times shown (61, then 31), so the searches that fell are mostly hidden: check by hand which pages now rank for "nursegrid alternatives" and whether `/blog/what-is-nursegrid-manager` took its place. Diagnosis only: the page's edit hold ends on 2027-01-27. Two other buyer pages looked worse and are not: on the same searches, software pricing held (29.7 to 28.6) and free nurse scheduling software moved little (12.2 to 13.5) while being shown far more. |
| **2027-01-25**            | Build the 5 a.m. callout comparison on the per diem software page: one made-up hospital, one PRN callout, every option on the page. Columns: who does the work, what happens when the nurse is ineligible or near overtime, what staff still do, first-year cost. Label each cell tested, vendor documented or unknown. Check first that the page is not being measured.                                                                                                                                                                                                                                                                                                                                                       |
| **2027-01-27** | Replace the source links that no longer open, once the edit hold ends. A dead link is a factual fix, so it can go sooner if Pradeep says yes. Not found, checked by us on 2027-01-02: the Medicaid.gov page on electronic visit verification, three times in `/blog/home-health-care-scheduling-vs-hospital`. Not found when Ahrefs looked on 2026-12-11, and the site does not open from this Mac: the October 23 and October 8 Texas award lists, in `/articles/texas-rural-health-transformation-signed-contracts` and `/articles/grow-your-own-nurses-texas-rural-grants`. Check before changing: the Nevada NRS 449 link in `/blog/nurse-to-patient-ratios-by-state` (Ahrefs got not found, the Wayback Machine had a good copy from 2026-12-21). |
| **2027-01-27** | Check the "updated" date on the 32 live posts that had 10 or more lines changed after 2026-12-11 and kept their old date. Move the date only where a reader would call it a real update. Posts that only gained a link keep their date. Ahrefs marks these pages down in its AI score (100 to 96 on 2026-12-11), which is not a reason on its own to change a date. To list them again, compare each post with the last commit before 2026-12-11 12:30 India time. |
| **2027-03-24**            | Decide whether AI search is worth more work, 90 days after lead sources started being recorded. Count hospital enquiries that name an assistant or arrive from one. Two or more with a meeting: expand. None: keep only the monthly questions.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **after CHE resolves**    | NRHA Rural Horizons query, held deliberately. Draft ready at `outreach/nrha-rural-horizons-query.md`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

## 6. Housekeeping

- Stray zero-byte file named `93` in the repo root, an old shell redirect
  artifact. Untracked. Left alone rather than deleted unasked.
- `.claude-scan-low-census.md` sits untracked in the repo root.
- Local dev server runs on port 4331.
