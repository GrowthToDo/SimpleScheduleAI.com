# /articles Trendjacking Plan — DR via First-and-Authoritative

_Status: approved 2026-07-01. Owner: Pradeep. Build is separate from the /blog pipeline._

## Objective

Raise Domain Rating by earning **topically-relevant** referring domains: be the first site to thoroughly answer a rising, ICP-adjacent, thin-competition question, hosted in a sectioned `/articles` area. When others research that question, we are the clearest first source, so they cite/link us.

## Locked decisions (and why)

- **Mechanism: rank-and-wait, no outreach.** On a young / low-DR domain we cannot rank-and-wait onto a breaking-viral SERP (owned by major news + Google Top Stories; we are not in Google News). Rank-and-wait works only when we are first to thoroughly answer a **rising, not-yet-saturated** question where SERP competition is thin. That is the same sweet spot the "reach" goal points to.
- **Host: `/articles` subfolder** — same domain so link equity flows to the root; sectioned so it does not blur the `/blog` nurse-scheduling topical cluster. NOT a subdomain (that would forfeit the equity that makes DR grow).
- **Scope: relevance gradient, Tier 1-2 only.** Off-topic viral (Tier 3) earns irrelevant links, junk traffic, and E-E-A-T dilution on a health-adjacent domain. A separate folder reduces cluster-blur but does NOT firewall the root domain, so scope discipline is the real protection.

## Topic scope (the relevance gradient)

- **Tier 1 (always write):** nurse staffing, rural hospital, CMS / Conditions of Participation, Texas health policy, nurse labor, shortage / turnover data drops (NSI, BLS, HRSA).
- **Tier 2 (write only if a real Critical Access Hospital / scheduling angle + a citable hook exist):** healthcare / labor-adjacent viral — nurse strikes, a viral nurse story, an AI-in-healthcare moment, a hospital-closure story.
- **Tier 3 (skip):** generic viral with a forced nurse hook.

## Weekly loop

1. **Detect (~30 min):** rising items from the last 7 days. Sources: Google Trends (DataForSEO trends), Google News / WebSearch on seeds (`nurse staffing`, `nurse shortage`, `CMS rule`, `rural hospital closure`, `nurse strike`, `Texas nursing`), r/nursing hot, trade press (Becker's, Fierce Healthcare, HealthLeaders).
2. **Score (pick 1, max 2 per week):** Relevance (1-5) x Rising (1-5) x Can-we-be-first-and-authoritative (1-5) x Citable-hook-exists (0/1). Require hook = 1 and relevance >= 3. Log what was dropped and why.
3. **Write fast (same or next day):** tight, original-angle piece with ONE citable hook (an original stat, a worked calc, a sharp framing, or a fast expert take with a quotable line), Pradeep byline, every claim sourced. Run `check-blog` + `check-links` (adapted for `/articles`).
4. **Publish:** `/articles/<slug>`, NewsArticle schema, internally linked from 2-3 related evergreen `/blog` posts; IndexNow (Bing) and GSC only on the founder's separate go-ahead (founder 2026-12-30). Target: rising topic to published within 24-48h.
5. **Measure (monthly):** referring-domain growth via the backlinks MCP (`backlinks_summary`, `referring_domains`), plus GSC / Bing impressions and positions for the `/articles` section. Kill topics that never earn links; repeat the shapes that do.

## Guardrails

- **Accuracy is non-negotiable (YMYL).** No fabricated stats (existing hard rule). Every claim sourced and every source URL resolves.
- **One citable original hook per piece.** Reactive summaries do not get cited; an original data point, calculation, or framing does.
- **E-E-A-T:** Pradeep byline + NewsArticle schema (datePublished, author, publisher).

## Build tasks (do once, before the first article)

1. Scaffold the `/articles` route in Astro (a content collection or `pages/articles/[...slug]` mirroring the blog renderer) plus a section index at `/articles`.
2. NewsArticle schema component (instead of BlogPosting) + a section breadcrumb.
3. Teach `check-blog` / `check-links` to accept `/articles` (or a lighter gate variant for speed).
4. Add `/articles` to the sitemap and a subtle "Newsroom" / "Analysis" nav link.
5. Save the detection query set (the seeds + sources above) as a repeatable weekly checklist.

## First run

Pick one Tier-1 rising question this week, write and publish it to `/articles`, and measure referring domains at 30 days. Iterate from there.

## Topic queue (held, with reasons)

The skill requires logging what was considered and not written, and why. Held topics
carry their peg and their unverified claims so a later session does not re-research
from scratch or publish an unchecked hook.

### HELD - Palo Verde Hospital (Blythe, CA) accreditation, a peg for a CAH survey-readiness piece

- **Held on:** 2026-09-18, founder. **Reconsider:** week of 2026-09-21, if no stronger
  Tier 1 item appears in that week's detection pass.
- **Peg:** Palo Verde Hospital, a bankrupt Critical Access Hospital under Riverside
  County management, received three-year national accreditation as a critical access
  hospital from DNV Healthcare USA. Announced September 2026.
  Source: https://heysocal.com/2026/09/14/hospital-in-blythe-under-county-management-receives-national-certification/
- **Score:** Relevance 4 x Rising 2 x Can-we-be-first 5 x Hook 1 = 40. The news itself
  barely rises (hyperlocal SoCal outlet, negligible search volume) and the hospital is
  in California, not Texas. It qualifies as a peg, not as a story: the durable question
  underneath it is what a CAH has to prove on staffing and scheduling to pass an
  accreditation survey, which no low-DR competitor owns.
- **Candidate hook, UNVERIFIED - verify before writing:** a search snippet indicates
  DNV's NIAHO Revision 25-1 requires a facility to produce the survey team's requested
  documents within three hours of arrival, with nonconformance if it cannot. If true,
  the hook is "can you produce twelve months of nurse schedules, on-call rosters and
  coverage records in three hours?" **The test that settles it:** read the primary DNV
  source directly, not a summary - https://www.dnv.us/publications/niaho-requirements-revision-25-1-updated/
  (secondary: https://www.hfmmagazine.com/dnv-changes-its-accreditation-process).
  If the three-hour rule is not in the primary source, the piece needs a different hook
  or gets dropped.
- **Accuracy notes for whoever writes it:** the hospital is California, so do not frame
  it as a Texas story. Do not imply the accreditation was won because of scheduling
  practice - nothing in the source says that. Bed count not confirmed in the source;
  verify before stating it.

- **VERIFICATION RESULT, 2026-09-21: the candidate hook FAILED. Do not write it as held.**
  The three-hour rule is real and verbatim in DNV's own words, but it is in the NIAHO
  *Accreditation Process* manual, not the *Accreditation Requirements* standard, and it
  traces to Revision 18 (eff. 8/7/2016, p.6) and Revision 17 (eff. 2015-04-23, pp.4 and 8):
  "no later than 3 hours after the request is made."
  Rev 18 PDF: https://nhiso.com/wp-content/uploads/2018/11/NIAHO-Accreditation-Process-Rev18-872016-1.pdf
  **Revision 25-1 was NOT read** (dnv.us landing page is a lead-capture form; it states only
  that Rev 25-1 supersedes prior revisions effective 2025-09-08, and carries no document-timing
  language). So never attribute the rule to Revision 25-1.
  **The hook itself is unsupported:** nurse schedules are NOT on DNV's day-one Survey Document
  Request List. That list names the org chart, the nursing services org chart, the nursing
  service plan of administrative authority, the leadership roster, the restraint log, and
  "Surgery/procedure schedule" (the only schedule on it). Staffing schedules and nurse rosters
  are not enumerated day-one items. Request list:
  https://s3.amazonaws.com/cms.ipressroom.com/107/files/20167/DNV_GL_Healthcare-Survey_Document_Request_List.pdf
  That same list also says documents are wanted "usually by mid-morning on day one," so DNV's
  two primaries state the deadline differently. The "nonconformance" consequence appears only
  in HFM Magazine (2024-12-15), not in the Rev 17 or Rev 18 primary text.
- **Score revised down, 2026-09-21: Relevance 4 -> 2.** Our own live post
  `src/data/post/joint-commission-nurse-staffing-standards.md` (line 71) records that only about
  30 percent of Critical Access Hospitals hold accreditation at all, and that the accredited
  minority "skewed toward larger, system-affiliated facilities." DNV is one of four CMS-approved
  accreditors splitting that third, so the addressable audience is a minority of a minority and
  skews away from the ICP. Revised score 2 x 2 x 5 x 1 = 20. The thin SERP reflects a thin
  audience, not an opening.

### Detection pass 2026-10-07 (founder-supplied links, triaged by two agents)

### HELD - Northern Maine Medical Center ED nurse resignations (founder: "save for next week")

- **Held on:** 2026-10-07, founder. **Reconsider:** week of 2026-10-12 (after the JAMA
  piece). Score 36: Relevance 4 (Tier 1, nurse labor at a 25-bed CAH) x Rising 3 x
  First 3 x Hook 1. Not a Texas story; say so plainly, the lesson travels.
- **Sources to cite (only these):** Bangor Daily News, Kathleen Phalen Tomaselli,
  2026-10-01 and 2026-10-02; The Maine Monitor, John Forbes, 2026-10-01 (direct fetch
  failed with a header error; a Yahoo syndicated copy was read). Never cite
  news.ssbcrack.com (2026-10-06): an unsourced rewrite site with a "News Desk" byline.
- **What the triage read (2026-10-07, agent-read, UNVERIFIED until the writer re-reads
  the originals and quotes them):** NMMC, Fort Kent, Maine, described by BDN as a
  25-bed Critical Access Hospital. ED sees about 7,000 visits a year. In June the ED had
  13 RNs (10 full-time, 3 per-diem); 5 full-time and 1 per-diem have since left or
  given notice. No ED diversion or closure reported. Three contract nurses brought in.
  Night registration clerk position cut 2026-09-06. A plan to go from two overnight
  RNs to one was withdrawn. The nurses' letter cites pressure to work a day/night
  rotation, "changes to scheduling practices", short staffing, and travelers paid
  $50 to $90/hr plus housing. Hospital says the departures were for other
  opportunities. NMMC lost $3.6M in FY2025 (Maine Monitor). Confirm CAH status
  independently (Flex Monitoring CAH list) and the bed count.
- **Candidate hook:** the coverage arithmetic of a 24/7 ED staffed with two RNs per
  shift (shifts per week x 2 RNs, against 10 full-time RNs at their contracted hours),
  and what losing 5 of them does to the remaining nurses' nights; labelled
  illustrative, built only from the published headcounts. Second strand: a mandatory
  day/night rotation is a schedule policy a hospital controls; what the evidence says
  about rotating shifts (find a primary study before claiming any health or retention
  effect).
- **Guardrails:** labor dispute, so stay neutral and carry the hospital's own
  explanation in its words. Overlaps `nurse-shortage-or-retention-crisis-rural-hospitals`
  (it already has a "cost of one resignation" calc), so lead with rotation policy and
  night coverage, not resignation cost. Light overlap with `july-2026-nurse-strikes-staffing`.
  No force-fit product section. Re-check the story the day it is written (more
  resignations, diversion, or a hospital statement may have followed).

Kept (see recommendation in session): **UPDATE** `texas-medicaid-freeze-critical-access-hospitals`
with the CMS 9/16/2026 CHIRP approval record (score 60; primary docs on
pfd.hhs.texas.gov CHIRP page); **WRITE** JAMA Netw Open 2026-09-28, Poisler & Gujral,
"Rural Hospital Closures and Mortality From Time-Sensitive Conditions in Texas" (48;
PUBLISHED 2026-10-07 as `/articles/rural-hospital-closures-mortality-texas-jama`; brief at `docs/seo/briefs/2026-10-jama-texas-rural-closures-mortality.md`,
facts read from the full text via Europe PMC PMC13621260. Corrections to the triage:
the 6.85 is a broader-definition sensitivity estimate incl. injuries, not significant;
the 79 excluded counties were dropped for CDC suppression of counts under 10, not
chosen as "most rural" (they skew smaller and more rural); license CC-BY-NC-ND, so
quote briefly and link figures, never reproduce them); **HOLD** Northern Maine
Medical Center (Fort Kent, 25-bed CAH) ED nurse resignations over day/night rotation
(36; cite Bangor Daily News Oct 1-2 and The Maine Monitor Oct 1 only, never
news.ssbcrack.com, an unsourced rewrite site; carry the hospital's explanation;
overlaps nurse-shortage-or-retention-crisis on resignation cost, so lead with rotation
policy and night coverage).

Dropped, with reasons:

- **Modoc Medical Center (Alturas, CA, 12-bed CAH) data breach** (HIPAA Journal 2026-09-28):
  score 0. Breach was Jan 2026 data theft with no reported scheduling or clinical
  outage, so a 485.625 downtime angle would overclaim; overlaps
  `where-does-your-nurse-schedule-live`; SERP is legal-intent.
- **Exceptional Community Hospital, Rapid City**: score 0. A for-profit urban
  micro-hospital, not a CAH.
- **$51M rural Texas chronic-disease awards** (KSST 2026-09-29; CMS release 2026-09-28):
  score 0. No districts named, so no checkable CAH hook; the $281M award is already
  covered in `rural-health-transformation-deadline-nurse-salaries`.
- **"How 1 critical access hospital is facing 2027 cuts"** (Becker's 2026-10-01): score 0
  as a peg. Arbuckle Memorial (Sulphur, OK) CFO Q&A; the cuts are never named. The
  Texas 2027 angle lives in the CHIRP freeze and 2028 phase-down instead.
- **Texas hospital names CNO** (Becker's 2026-09-18): score 0. Medical City North Hills
  (HCA, DFW metro), not a CAH, no news value.
- Also noted: 24/7 Wall St (via Yahoo, 2026-10-05) wrongly says the September freeze was
  the first CMS stop "since 2014"; THA documents a Sept 2021 to Mar 2022 hold. Do not
  cite it.

### Detection pass 2026-10-24 (founder-supplied links)

- **WRITING - CMS: $8M to 28 rural Texas providers** (CMS release 2026-10-22). Score 60:
  Relevance 5 x Rising 3 x First 4 x Hook 1. Founder go 2026-10-24. Angle: a sourced
  running total of Rural Texas Strong awards against Texas's $281.3M first-year RHTP
  award, with the Oct 30 obligation deadline. No product section.
- **VTDigger "Budget cuts are hurting patients"** (2026-10-21): score 0. A Vermont
  letter to the editor; no hospital, no figures, no nurses; Vermont-only regulator.
- **Brattleboro Memorial $4M donation** (Magic 96.7, 2026-10-19): score 0. Not a CAH
  (only exploring the status). Side finding: the hospital "backed away from a plan to
  close its birthing center", which corrects Source 4 of
  `critical-access-conversion-nurse-staffing`.

### PARKED - Rural nurse housing ("Before a Rural Hospital Can Hire a Nurse, It Has to House One")

- **Parked on:** 2026-10-24, founder. Score 27: Relevance 3 x Rising 3 x First 3 x Hook 1.
- **The peg is not citable.** The Business Insider page (2026-10-22) is a paid BOXABL stock
  promotion on GlobeNewswire ("This is a paid advertisement"). Use only its primary sources.
- **Facts it repeats, each needing its primary source:** IHS vacancy rate over 30%; IHS
  $15.3M for eight staff-quarters projects (August 2026); HRSA 5,480 rural primary care
  shortage areas (62.06% of all); NRHA 2025 brief: 20% of rural workers name housing as a
  retention barrier.
- **Who covers it:** Becker's "Health systems alter approaches to workforce housing" (cites
  Hammond-Henry, an Illinois CAH) and the Navajo Times (Tuba City's 48 units).
- **Possible angle:** an evergreen piece on housing as a rural nurse retention tool, with
  the RHTP "lodging" incentive rule (facts dossier) as the Texas link. Overlaps
  `rural-health-transformation-deadline-nurse-salaries`; find a Texas CAH example first.

### Detection pass 2026-10-29 (founder-supplied links + the parked housing topic)

- **WRITING (founder go 2026-10-29) - `/articles/grow-your-own-nurses-texas-rural-grants`.** The
  research corrected three triage assumptions: HRSA 24% and 11% are the 2028 and 2038 intervals
  of one Dec 2025 edition; Panhandle consortium hospitals pay instructors and "Students pay
  tuition"; the Texas RFA allows scholarships for recent high school graduates only (5-year
  agreement), while CMS's federal example (LPN tuition) is broader. The "66 CAHs hold a
  workforce row" count was already in the Oct 24 article, so the hook became the RFA reading
  plus the $221,995 first-period share and an illustrative Cisco College tuition calculation.
- **Original triage - Daily Yonder "Looking Local Could Be a Solution to Rural Nursing Shortage"**
  (Liz Carey, 2026-10-26; CC BY-ND 4.0, so quote briefly). Grow-your-own pipelines (A.O.
  Fox Hospital NY; Kaweah Health CA with WGU). No Texas, no CAH, no scheduling in it.
  Score 32: Relevance 4 x Rising 2 x First 4 x Hook 1, with the hook built by us: a sourced
  table of the Texas money a small hospital can put toward a local nurse pipeline (RHTP
  Initiative 4 $99M workforce share: scholarships for local students, relocation and
  signing bonuses; RHTP lodging incentives; TDA Rural Nursing Recruitment & Retention
  Program $15,000 stipends for 36 months in a rural county of 68,000 or less; Texas
  examples: Panhandle Rural Nursing Education Consortium, Guadalupe Regional + TLU).
  Folds in the parked housing topic without its uncitable peg. **Verify before writing:**
  whether an RNRR round is open in 2026 (the documents found are the 2024 RFGA); Daily
  Yonder's HRSA "24% nonmetro RN shortage" vs the facts dossier's Dec 2025 HRSA projection
  (11% nonmetro vs 2% metro); which edition each is. SERP for "grow your own nurses Texas"
  not yet checked. No product section; footer note only.
- **Corpus Christi group health insurance** (financialcontent/marketersmedia, 2026-10-27):
  score 0. A PressCable press release promoting Insurance4Dallas; no hospital named, no
  figures, no sources; the page's own disclaimer: "We make no guarantees regarding its
  accuracy or completeness."
- **Rep. Gluesenkamp Perez visits Willapa Harbor Hospital** (house.gov, 2026-10-26): score 0.
  A Washington CAH; the story is imaging equipment and $1M in project funding. No nurses,
  no staffing, no Texas; a member's press release, not news.

### Detection pass 2026-11-06 (founder-supplied link)

- **DROPPED - HealthTech Magazine "rural healthcare organizations can excel at security
  recruitment"** (Calvin Hennick, CDW's HealthTech, November 2026). Score 0: Relevance 2 x
  Rising 1 x First 2 x Hook 0. The piece is about hiring and keeping cybersecurity and IT
  staff at rural hospitals (Community Hospital, McCook NE; Lakewood Health System, Staples
  MN, a CAH; OCHIN; HSCC "On the Edge" May 2025; Proofpoint $3.9M average cost of the
  worst attack, October 2025). It never mentions nurses, nurse staffing or Texas; its only
  "scheduling" is IT staff hybrid schedules. A nurse-scheduling angle would be the Tier 3
  forced hook the gradient rules out, and the one link to us (where schedule data lives)
  is already covered by `where-does-your-nurse-schedule-live`. It is also vendor-publisher
  content (CDW), not a rising question. Quick general searches the same day for November
  2026 nurse staffing, CAH/CMS and Texas staffing news found no dated November peg; a full
  detection pass is the next step.

### Detection pass 2026-11-16 (SEO Desk Newsroom, five suggestions)

- **WRITING - Texas Medicaid backlog meets a shorter retroactive window on January 1, 2027**
  (picked 2026-11-16 for publication 2026-11-17). Score 64: Relevance 4 x Rising 4 x First
  4 x Hook 1. Peg: 11 Texas House Democrats' November 10 release on the Medicaid
  application backlog (1,671 pending at the start of 2026 to 237,505 by early September,
  as reported by Becker's Payer; HHSC on-time processing 65% in July per the same
  coverage), plus P.L. 119-21 section 71112, which cuts retroactive Medicaid coverage to
  two months for non-expansion enrollees from January 1, 2027 (Texas today: three months,
  Texas Works Handbook A-830/A-831 and 1 TAC 366.325). Hook: for a small hospital the two
  together decide how much of an uninsured patient's stay can still be billed to Medicaid,
  so the month the application goes in matters more after January 1. SERP for "texas
  medicaid retroactive coverage 2027" (DataForSEO 2026-11-16): one consumer explainer
  (MediPrimer), the TAC rule, insurer pages; nothing written from the hospital side.
  Verify at source before drafting: section 71112 text, Texas handbook pages, the 237,505
  figure (lawmakers' release, not HHSC), HHSC's current backlog data. No product section:
  footer note only (nothing we sell touches Medicaid eligibility).
- **DROPPED - Rural health awards: $70 per resident in Texas, $6,390 in Rhode Island**
  (Becker's, 2026-11-13; 87 outlets). Covered: `rural-hospital-losses-nurse-staffing-cost`
  already carries the per-rural-resident figure (KFF's January analysis put it at $66),
  and `rural-health-transformation-deadline-nurse-salaries` carries the missed second-year
  deadline (edited 2026-11-09, frozen to about 2026-12-09). A new piece would compete with
  our own pages. Revisit when CMS announces second-year awards.
- **DROPPED - Brigham and Women's nurses' tentative deal averts strike** (30 outlets).
  Boston labor news; the deal's terms are not public, so there is no citable staffing
  hook, and big publishers own the head query.
- **DROPPED - CMS final CY 2027 Physician Fee Schedule and OPPS rules.** Critical Access
  Hospitals are exempt from OPPS; trade groups (AHA, Fierce, HFMA) own the coverage. No
  hook for our reader.
- **DROPPED - New data shows 44 Oklahoma rural hospitals face closure** (KFOR, Oklahoma
  Voice). Covered: our July article "Texas Has the Most At-Risk Rural Hospitals in the
  Country" already gives the Texas count (Chartis, 50).
- **DROPPED - Operating margins shrink at rural hospitals while bad debt grows** (2 outlets).
  Not rising, and the Texas finance angle is covered by `rural-hospital-losses-nurse-staffing-cost`.

### DROPPED - "Physician Scheduling Software Market" (openPR / Worldwide Market Reports)

- **Dropped on:** 2026-09-18. **Reason:** citable-hook score 0, an automatic fail.
  Syndicated market-research lead-gen with no actual market size or CAGR in the body,
  so there is nothing to cite that would not violate the no-fabricated-stats rule.
  Also physician scheduling, not nurse scheduling.
- **Salvage value (not an article):** it names ten vendors - QGenda, AMiON, Lightning
  Bolt, ShiftWizard, TigerConnect, symplr, Smart Square, Omnigo, Hospital IQ, Kronos
  Workforce Central. Worth diffing that list against `competitor-dossier.md` for gaps.

### Detection pass 2026-11-25 (SEO Desk Newsroom, five fresh suggestions plus four updates)

- **PUBLISHED 2026-11-25 - Labor Department proposes ending Schedule A for nurses**
  (`/articles/dol-schedule-a-foreign-nurses-green-card`). Peg: DOL/ETA proposed rule, 91 FR
  73916, November 17, 2026, docket ETA-2026-0133, comments to January 19, 2027. Relevance 4
  (nurse supply, Texas data) x Rising 4 x First 4 (the SERP is law firms, recruiters and
  social posts; big publishers own only the news head) x Hook 1. Hook: the priority date is
  set when DOL accepts the PERM application (8 CFR 204.5(d)), so while EB-3 waits exceed the
  review, the start date moves back by about the recruitment period (4 to 5 months), not the
  14 to 17 months of added paperwork. The article labels this as our reading, with the
  conditions stated. Founder: "Plan, don't panic", data only, footer note only.
- **DROPPED - CMS reassigns the Gastric Alimetry test (OPPS).** Critical Access Hospitals are
  exempt from OPPS. No nurse-staffing angle.
- **DROPPED - CMS extends Medicare enrollment moratoria on home health and hospice.** No
  nurse-scheduling angle for a 25-bed hospital.
- **DROPPED - Medicare Shared Savings Program saved $2.5B.** ACO economics, with no staffing
  angle.
- **DROPPED - National Rural Health Day, "largest rural health investment".** A press
  release on funding already covered by our Rural Texas Strong pieces; no new number.
- **Updates, not new pieces:** four items (Medicaid work requirements twice, the Medicare
  enrollment powers rule, a radiology group's rural expansion) map to
  `/articles/texas-medicaid-expansion-earliest-date`. No edit was made this week.

### Detection pass 2026-12-02 (SEO Desk Newsroom, two candidates scored plus three suggestions)

- **PICKED - CMS CRUSH proposed rule (CMS-6098-P), the 30-day enrollment clock.** Score 36:
  Relevance 3 x Rising 3 x First 4 x Hook 1. Peg: released 2026-11-16, published 91 FR 74680
  on 2026-11-19, comments close 2027-01-19 (FR API; AHA says Jan 18, so use the FR date), docket
  CMS-2026-0826. The rule never names Critical Access Hospitals (zero hits in the 545-page text)
  but reaches them through 42 CFR 424.516, which covers every provider type. Hook: proposed
  424.516(d) puts all enrollment changes on a 30-day clock. Ownership, authorized/delegated
  official, adverse-action and practice-location changes are already 30 days, so the changes
  that move are the "new managing employee", bank, billing agency, DBA and correspondence
  address (CMS's own examples). CMS estimates no added paperwork and certified no significant
  impact on small rural hospitals. Do not claim a DON is a managing employee: neither the 855A
  nor PIM ch. 10 says so. SERP for "crush rule cms critical access hospital" (DataForSEO
  2026-12-02) has no hospital-side analysis. Brief:
  `docs/seo/briefs/2026-12-crush-rule-enrollment-30-days.md`. No product section; footer note only. **Published 2026-12-02** as `/articles/crush-rule-medicare-enrollment-30-days` on the founder's go (proofread READY and fact-check PASS after two fix rounds; founder kept it to one topic, no sepsis FAQ).
- **DROPPED - HHS OIG: hospitals likely leaning on Medicare's broad sepsis definition, $2.2 billion**
  (OEI-02-24-00230, dated November 2026; Fierce Healthcare about 2026-12-01). Score 0:
  Relevance 2 x Rising 3 x First 4 x Hook 0. The report excludes Critical Access Hospitals by
  design: "We excluded claims from hospitals that were not paid under the Inpatient Prospective
  Payment System (IPPS), such as long-term care hospitals, critical access hospitals, and
  hospitals in Maryland" (methodology, read in the PDF 2026-12-02). Its fix is an IPPS MS-DRG
  payment change, and CAH inpatient care is paid at "101 percent of the reasonable costs"
  (42 CFR 413.70(a)(1)). The only other door, SEP-1, is voluntary for CAHs ("From CMS's
  perspective, reporting measures from any of these programs is voluntary for CAHs", multistate
  Flex CAH quality reporting guide FY25). "It does not apply to you" is the report's own
  sentence, not an original hook, and the story has no staffing angle. The SERP for "oig sepsis
  report critical access hospitals" is empty of relevant results, which reflects no demand, not
  an opening. Possible one-line FAQ in the CRUSH piece (founder question 5).
- **DROPPED - three other desk suggestions.** Texas Children's nurse gets a 2027 Camry (WOAI,
  2026-12-01): a Tier 2 feel-good story with no number or rule to build on. AHA asks CMS and IRS
  to delay ACA subsidy rules: an ask, not a new rule, with a weak CAH angle. White House
  "President Trump Is Delivering for Rural America" (2026-11-19): a press release with no new
  figure, and our Rural Health Transformation coverage already exists in
  `rural-health-transformation-deadline-nurse-salaries` and
  `texas-rural-health-transformation-signed-contracts`.

### Detection pass 2026-12-09 (SEO Desk Newsroom, five suggestions plus the filtered list)

- **PICKED - Paid clinical hours for Texas nursing students** (`/articles/paid-clinical-hours-texas-nursing-students`,
  draft). Peg: Aspen Institute year-1 post on Streamlining Success in Nursing Programs in Texas,
  2026-12-07 (read in the browser pane; 403 to scripts). The desk filtered it under (e), one
  outlet. Score 32: Relevance 4 x Rising 2 x First 4 x Hook 1. Primary source: Texas Board of
  Nursing 3.7.4 Education Guideline, "Practice/Education Partnership Internships", revised
  2023-07-05 (bon.texas.gov did not resolve on 2026-12-09; read via the Internet Archive capture
  of 2025-05-30), plus 22 TAC 215.10 and 214.10 (LII). SERP for "texas board of nursing paid
  clinical hours students" (DataForSEO 2026-12-09): Board PDFs, Aspen, a vendor page, Facebook,
  Texas Standard 2025; no hospital-side analysis. Hook: the preceptor shifts paid students add
  (no more than two students per preceptor): four students on two 12-hour shifts a week need a
  preceptor on 16 to 32 shifts in four weeks. Self-check caught that a vocational program's
  preceptor may be any licensed nurse (214.10(i)(6)), an RN program's must be an RN. Brief:
  `docs/seo/briefs/2026-12-paid-clinical-hours-texas-nursing-students.md`. No product section;
  footer note only.
- **DROPPED - Texas maternity hospitals and the perinatal bereavement device** (Everly's Law,
  HB 37; CBS, TPR and others, 2026-12-03 to 12-07). The Texas Hospital Association reads the law
  as not requiring any hospital to buy a device; it has no staffing or scheduling angle.
- **DROPPED - Centene and Tenet network split at 66 hospitals.** Large-system contract dispute;
  no Critical Access Hospital angle.
- **DROPPED - Former Texas dental operator pays $3.9 million over Medicaid kickbacks.** Fraud
  settlement; no hospital or staffing angle.
- **UPDATE, not new - HHSC $37.5 million rural health care grants.** Another weekly batch of
  Rural Texas Strong awards, a program four of our articles already cover; first ran
  2026-11-27.
- **DROPPED - Medicare open enrollment for Texas seniors.** A consumer story with no new rule.
- **Checked from the filtered list and dropped:** the Rural Community Hospital Demonstration
  extension passed the House about 2026-12-08 (Juneau Independent; Golden and Flood releases);
  the reports come from Maine, Alaska, Nebraska and Iowa, and none we saw names a Texas hospital. Not researched
  further (whether any Texas hospital takes part, and whether the program excludes Critical
  Access Hospitals, are unchecked). Sherman Medical Center (Sherman, Texas) bankruptcy, WFAA
  2026-12-07: one report; its size and status were not checked.

### Detection pass 2026-12-23

- **APPROVED FOR RELEASE — Rural Obstetrics Readiness Act and nurse training** (4 × 4 × 4 × 1 = 64).
  The House passed S. 380 on Dec 14. Check presidential action again before release.
  Compare an agreed day off with relief during a shift. Texas A&M trains teams together.
  [Brief, sources and other candidates](briefs/2026-12-rural-obstetrics-readiness-act-nurse-training.md).
- **HOLD for early January 2027 — No tax on overtime for hospital nurses** (provisional 48).
  Check which premium qualifies under the weekly and 8-and-80 systems. Recheck the
  [IRS W-2 instructions](https://www.irs.gov/instructions/iw2w3), deadlines, primary sources
  and search results before choosing the story. No draft yet.

### Detection pass 2026-12-30

- **PUBLISHED (founder approved, 30 Dec, a7325c9a)** — No Tax on Overtime for Hospital Nurses (5 × 3 × 4 × 1 = 60, editorial, no search volume measured). First mandatory 2026 W-2 code TT reporting; due Feb 1, 2027. Same six 12-hour shifts split 3+3 or 4+2 means $0 vs $160 qualifying premium at $40 regular rate. [Brief](briefs/2026-12-no-tax-on-overtime-hospital-nurses.md).
- Dropped repeated rural health grants, old Sherman hospital closure, general Medicaid changes: no stronger new CAH scheduling hook. No paid SERP. Live article and both inbound links verified 30 Dec. Founder live review and image approval pending; do not submit for indexing until approved.
