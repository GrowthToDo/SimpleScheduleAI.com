# 30-day sprint: /nurse-scheduling-software (proposal, 2026-11-17)

Status: WEEK 1 DONE 2026-11-17 (target list below); weeks 2 to 4 not started. Founder go needed for each step that sends something or edits the live page.
Idea source: Ilias Ism's "blitz-seo" skill (one money page, one money keyword, 30 days of concentrated work),
adapted to this site's rules (one live-page edit a week, 28 days before a page is judged, no paid links).

## Where the page stands (measured)

- Search Console, 18 October to 14 November 2026: the page was shown 515 times and got 0 clicks
  (627 times, 0 clicks, in the 28 days before).
- Its own head term, "nurse scheduling software": 97 times shown, average position 23.8, 0 clicks.
  The rest of its 54 searches sit between position 13 and 64: "best nurse scheduling software" 18.5,
  "nurse scheduling system" 13.3, "scheduling software for nurses" 27.8.
- Internal links are not the gap: 140 files in `src/` already link to it.
- The keyword is easy on paper (memory: KD 1) and the page was already optimized in July, so the
  standing finding is that it needs authority, not a rewrite.

## The hypothesis

Third-party "best nurse scheduling software" roundups are what Google's AI summaries and the top results cite
(Ilias Ism's 98-result pull for a different keyword, 16 November 2026: 6 of 12 AI Overview citations were roundups).
Getting this page named in two or three of them, plus one proof upgrade on the page, may move the head term from
page 3 toward page 1. The test is below; nothing here claims it will work.

## The 30 days

| Week | What | Who | Uses the week's page edit? |
| --- | --- | --- | --- |
| 1 | List the roundups that rank or are cited for "best nurse scheduling software" and "nurse scheduling software" and name competitors but not us (the July plan's T1.3 targets: Connecteam, Shiftboard, SnapSchedule, HealthStream, Zoho, plus any new ones). One DataForSEO results pull, about $0.01, asked first. | Claude | No |
| 1 to 2 | Draft one short, honest pitch per roundup editor (the missing category: scheduling run for you, for hospitals of 25 beds or fewer), with an edit-ready blurb. Free placements only; decline paid ones. Follows the cold email checklist (UTM per site, reply opt-out line, no attachment, no tracking pixel). | Claude drafts, founder sends | No |
| 2 | One proof upgrade on the page: a worked example from the real scheduler on a made-up 25-bed roster, labelled illustrative, using the new founder-questions step. | Founder answers, Claude drafts, normal pipeline | Yes, one edit |
| 3 to 4 | Follow up once on unanswered pitches. No further page edits (the 28-day window). | Founder | No |

## The test

On 2026-12-30 (28 days after the week 2 edit, which went live 2026-11-30, plus 2 days of data lag), compare with the baseline above:
the head term's position, the page's impressions and clicks, and which roundups now name us. The SEO Desk's
"Did it work?" page judges the edit against a typical page. A roundup link that lands after the edit muddies the
reading, so the result will be stated as "the page and its links together", not as the edit alone.

## Week 1 result (2026-11-17): the "roundups" are mostly directories

Pulled the top 20 Google results for "best nurse scheduling software" and "nurse scheduling software"
(DataForSEO, US, 2026-11-17), plus the AI Overview sources for the second term. A research agent then
read each list page (real browser where curl was blocked). No list names SimpleScheduleAI except GetApp.

What changed the plan: the results are almost all software DIRECTORIES that vendors join through a form,
not editors' roundups. The two AI Overview sources that looked like roundups (VarsHealth, Apiko) are a
competitor's blog and a dev shop's blog. So weeks 1 to 2 become directory submissions (founder fills the
forms; product-mode copy per the directory rule in memory) plus at most one editor email (Gitnux).

| Priority | Site | Ranks for | Type | Names us? | How to get added | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GetApp (Gartner; shares the vendor account with Capterra and Software Advice) | both terms, positions 9 to 18 | Directory | Yes, page 3 of the Nurse Scheduling category | Already listed: getapp.com/all-software/a/simplescheduleai/. Check the listing's website link points to /nurse-scheduling-software; reviews move the rank | Free |
| 2 | SoftwareSuggest | "best ..." position 15, "nurse ..." 20 | Directory | No | softwaresuggest.com/vendors ("List Your Product For Free") | Free listing; pay per lead later, optional |
| 3 | Exafol | "best ..." position 10 | Directory | No | exafol.com/add-your-product | Free |
| 4 | SourceForge + Slashdot (one vendor database) | "best ..." 16 and 19 | Directory | No | sourceforge.net/software/vendors/new | Free listing; sponsored slots sold separately, decline |
| 5 | Gitnux | "nurse ..." position 8 | Editorial, "co-funded by several of the vendors" | No | info@gitnux.org ("Apply for a Listing") | Not stated; ask before agreeing, decline if paid |
| 6 | ebool | "best ..." 5, "nurse ..." 9 | Directory | No | ebool.com/submit | Free tier: about 6-month queue, nofollow. Paid $47 buys a top-5 slot (decline) |

Skipped, with reasons: SoftwareWorld (a new listing costs $99), VarsHealth (competitor's own blog),
Apiko and Cal.com (vendor blogs), techyeyes and the DevOpsSchool/DevOpsFreelancer/MyHospitalNow copies
(thin copied listicles), RevenueBase (a contact-data page, not a software list), F6S (mostly shift
marketplaces; listing kit exists from July if wanted).

Not checked yet: whether each directory link is dofollow (measure after listing, as done for SaaSHub in
August), and the GetApp listing's outbound link target.

## Week 1 status (2026-11-17, end of day)

Done by the founder: GetApp listing checked (all OK), SoftwareSuggest, Exafol, SourceForge/Slashdot
and ebool (free tier) submitted. Held: the Gitnux email (founder: not ready to pitch an editor with
no proof, only the concept). Next: week 2, the one proof upgrade on the page (a worked example on a
made-up 25-bed roster, labelled illustrative), which is also what an editor pitch would need later.

## Week 2 status (2026-11-30)

Shipped on the founder's yes 2026-11-30: the H2 "What Does a Month of AI-Built Nurse Schedules Look Like?" on
/nurse-scheduling-software. It shows the demo hospital's 23 November run (Med-Surg, 31 staff, 4 weeks): 252 of 252
slots, 0 compliance breaks, 0 overtime, weekend spread 2 to 5 vs 2 to 4, flags 28 vs 37, and the Cost draft matching
Balanced. Raw output: `docs/seo/data/worked-example-2026-11-23/` (kept locally, not committed). Two judgment reviews:
the first was NOT-READY because the preference flags were mislabelled; after the fixes the second review's two blockers
were fixed too. The hold below runs to 2026-12-30.

## Hold overlap (2026-12-22, founder-asked fact fixes)

The app changed on 2026-12-20 (1.28.0: two options, 23 rules) and the founder asked for every page and post to
match it. That touched all four held pages inside the window:

- /nurse-scheduling-software: sentence fixes in commit b0151d0e, then the worked example re-run on 1.28.0 and
  rewritten (same H2, same hospital and dates, one-column table: 252 of 252, 0 safety breaks, 0 overtime, 15 flags,
  Cost option not offered). Raw output is in the side-session notes folder `worked-example-1.28/`, not committed.
- The three held blog posts: sentence-level fact fixes only (commits 74c69bd2 and 465f2007), titles, headings and
  links unchanged.

When reading the 2026-12-30 result: the tested section existed for the whole window and kept its shape, so a move
still says something about the section. The last 8 days carry the new numbers, so treat a small move as noise.

## Hold list (2026-11-23, founder-approved)

To keep the week 2 test readable, no other edits and no site-wide sweeps touch these pages until 30 days after
the week 2 edit lands. The week 2 edit itself (the worked example on /nurse-scheduling-software) is the planned
exception: it is the change being tested, and the hold starts when it goes live (28-day window plus 2 days of data lag). The test date moves with that edit; it
is 2026-12-30, since the edit went live on 2026-11-30.

| Page | Why it is held |
| --- | --- |
| /nurse-scheduling-software | The sprint page |
| /blog/best-nurse-scheduling-software-critical-access-hospitals | 110 impressions on "nurse scheduling software" searches, position 37.8 |
| /blog/best-nurse-scheduling-software-2026 | 104 impressions, position 20.9 |
| /blog/free-nurse-scheduling-software | 77 impressions, position 11.8 |

Source: Search Console, queries containing "nurse scheduling software", 2026-10-24 to 2026-11-20, by page.
Named queries only, since Google hides some. Every other page shows 13 impressions or fewer and is not
held. The rest of the site follows the normal pacing rule.

Queued for after the hold: refresh `/blog/best-nurse-scheduling-software-critical-access-hospitals`.
It scored "worse" in all 3 October verdict windows (position 31.4 to 35.9 on the same searches, about
500 impressions a month, 0 to 1 clicks).
