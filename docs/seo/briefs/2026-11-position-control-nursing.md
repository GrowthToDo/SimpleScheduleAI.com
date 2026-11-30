# Research brief: Position Control for Nursing (next-15 #5)

- Working title: Position Control in Nursing: Matching Budgeted FTEs to the Schedule
- Proposed slug: `position-control-nursing`
- Primary keyword: `position control` (480/mo US). Secondaries: `position control nursing`, `position control in healthcare`, `budgeted FTE`, `vacant FTE`.
- Post type: MOFU operational explainer. Reference posts for voice: `low-census-small-hospital`, `nurse-on-call-schedule`. Phase-5 diff set (MOFU): self-scheduling-problems-critical-access-hospital, after-hours-callout-coverage-small-hospitals, night-shift-nurse-schedule-coverage.
- Audience: DON / nurse manager and administrator / CFO at a Critical Access Hospital (25 beds or fewer), Texas first.
- Plan caveat (carry): position control lives on payroll and HR data. SimpleScheduleAI has no payroll or HRIS link, so the post stays on the schedule side.
- Keyword registry: `npm run keyword-check -- "position control"` run 2026-11-30: no collisions. Add the registry entry before the publish gate.
- Brief written 2026-11-30. All sources below read that day unless marked.

---

## 1. SERP map

**Method.** DataForSEO `serp/google/organic/live` (US, en, desktop, depth 10), 2026-11-30, one call per keyword (the live endpoint ignores batched tasks). Supplemented with WebSearch. **Data-quality warning:** every DataForSEO result today came back wrapped in `google.com/goto` URLs with only 7 to 8 organic results and ~97 total results, so domains below come from breadcrumbs. Treat positions as approximate.

### What ranks

| Keyword | Top results (position, domain, page) | Intent read |
| --- | --- | --- |
| position control | AI Overview splits two meanings: "managing authorized job slots and labor budgets in HR/finance, or directing a motor/mechanism to a specific physical location in engineering/robotics". Organics: godic.net (Chinese dictionary), Google Play GPS app, help.aerotech.com (motion glossary), researchgate (robot force control), myshyft.com "Strategic Position Control For Human Resources Alignment", ntnu.edu (postural control), builtapp.com "Four Key Benefits of a Position Control System". PAA: "How is position control defined?", plus three motor-control questions. | **Polluted.** Most of the head term is engineering/motion control. The HR/finance meaning is the minority, and nothing healthcare-specific ranks for the bare term. |
| position control nursing | shiftmed.com blog topic pages (#1 "ShiftMed Blog: Nursing Profession", #3, #6), a paywalled Ovid article via an Emory library proxy (#2), YouTube "how to organize your shift" (2016), ZipRecruiter, nursingcongress.com, engage.healthtrustjobs.com. | Thin, vendor-dominated. ShiftMed wins on topical authority with tag pages, not a definitive nursing answer. |
| position control in healthcare | shiftmed.com blog topic pages (#1, #3, #7), an NHS community trust download (#2), utulsa.edu (chain of command), Pinterest (patient positioning), scfnuka.com. | Same: ShiftMed plus off-topic. Patient-positioning pages leak in. |

The ShiftMed article behind those tag pages: "How Position Control Balances Healthcare Staffing Efficiency and Flexibility" (https://www.shiftmed.com/insights/knowledge-center/how-position-control-balances-healthcare-staffing-efficiency-and-flexibility/, published October 29, 2025, read 2026-11-30). Definition line: "Position control is a systematic way to manage every role within a health system, not just the clinicians filling them." About 1,300 words. Headings: what it is; four applications (large multi-hospital systems, academic medical centers, growing systems, high-cost or regulated systems); three strategies (overtime and pay policies, full-time/part-time balance, workforce expectations vs cost); five adoption steps (audit roles and shifts, define a process, integrate systems, monitor, use insights); how ShiftMed supports it. **No worked numbers, no small-hospital angle, never uses the word "vacancy", no agency mention.**

**SERP intent (summary).** The head term is mostly engineering. The healthcare slice is a definitional, HR/finance query answered today by vendor blog pages (ShiftMed, myshyft, Built, Strata) and HR/ERP docs (Oracle, university HR). Realistic healthcare traffic is likely a fraction of the 480/mo (hypothesis; the test is GSC impressions on the live post after 60 days, filtered to queries containing "nurs" or "hospital").

### (a) Table stakes (in 3+ healthcare/HR results; from the ShiftMed full read plus snippets of myshyft, Built, Oracle, MU Health Care, Strata, URMC St. James)

1. A definition: positions are tracked separately from the people in them.
2. The budget link: approved/budgeted FTEs, preventing overhiring, keeping labor inside budget.
3. FTE as the unit of measure.
4. An approval step for new or replacement positions (committee or requisition review).
5. Overtime and full-time/part-time mix as levers.
6. Integration with HR, payroll or finance systems. (We cover this honestly as the limit: we have none.)

### (b) Gaps we can own honestly

- **The small-hospital angle.** ShiftMed's four "applications" are all large systems. Nobody writes for a unit with 10 to 15 nurse positions where one vacancy is 10%+ of the line.
- **Worked FTE math for a 25-bed med-surg unit**: budgeted vs filled vs vacant vs what the schedule actually used in one pay period. No ranking page shows numbers.
- **How the schedule drifts from position control**: vacancies eat the relief cushion first; the gap then lands on part-timers picking up extra (straight time under 40), full-timers into overtime (over 40), PRN, then agency. Nobody separates "extra hours" from "overtime".
- **The counter-intuitive finding of the worked example**: a unit can be *under* its FTE budget on paid FTEs and still run overtime and agency, because vacant positions show up as savings in FTE reports and as premium hours on the schedule.
- **What the cost report actually asks a CAH** (S-3 Part I FTEs), sourced to the CMS manual.

### (c) Length band

ShiftMed article ~1,300 words. The other healthcare results could not be measured (myshyft 403, Built 404, Ovid paywalled). Sanity range for our draft: 1,800 to 2,500 words of body text, in line with the MOFU reference posts. Do not pad toward a target.

---

## 2. Facts (verbatim, sourced)

Status key: **DOSSIER** = already in `docs/seo/facts-dossier.md` (use dossier wording); **NEW** = verified today, must be added to the dossier during drafting; **NOT OPENED** = do not use until the fact-check agent opens the source.

### F1. Position control, nursing definition (NEW)
- Verbatim: "Position Control: Translates budgeted FTEs into number of positions required by job category and shift to meet the patient care requirements of the department during the hours of operation"
- Source: *Budgeting and Staffing Terminology*, Barbara Hyland-Hill, Ruckelshaus Nurse Staffing Steering Committee, July 2010, hosted by the Washington State Nurses Association. https://cdn.wsna.org/assets/entry-assets/2770/Budgeting-and-Staffing-Terminology.doc (read 2026-11-30; text confirmed by `strings` on the downloaded .doc, not only the fetch summary).
- Same document, verbatim: FTE "Equivalent of one full-time employee working for one year. This is generally calculated as one employee working 8 hours a day, 5 days a week, 52 weeks a year or a total of 2, 080 paid hours." Productive Time: "Straight time and overtime worked. Actual time on duty." Non-Productive time: "Paid non-worked time, i.e., vacation, holiday, sick, education, FMLA, leave of absence, etc"
- Guardrails: the document is 2010 and Washington-origin; label it as a nurse-staffing committee glossary, not a national standard. Its next line, "80 hrs/wk (8 hrs X 10 days)", is a typo for a two-week period: never quote it. The heading is misspelt "Non-Productive Tine" in the source; quote the definition, not the heading.

### F2. Position control, general/ERP definition (NEW, optional)
- Verbatim: "Position control refers to the creation, maintenance, and monitoring of positions and their budgets."
- Source: Oracle documentation, "Overview to Position Control", https://docs.oracle.com/cd/E59116_01/doc.94/e58778/ch_over_position_cntrl.htm (read 2026-11-30). Vendor documentation; use only as the generic finance definition next to F1.

### F3. Position control in a health system (NEW)
- MU Health Care HR "Position Control Guide": "position numbers, job codes, and FTEs (Full-Time Equivalents) are used to define roles and manage staffing levels." Its Position Control Committee "reviews and approves requests for new positions, replacements, reclassifications, and contingent staffing." https://tdx.umsystem.edu/TDClient/50/MUHCHR/KB/PrintArticle?ID=1421 (read 2026-11-30; page modified 7/14/26). Quotes come from the fetch summary; the fact-check agent should re-read the page for exact wording.

### F4. A small hospital's position control process (NEW)
- St. James Hospital (URMC affiliate), "Position Control Strategic Hiring Request Process", dated 01/2019: "A comprehensive strategic hiring process was developed to deliver strategic alignment with the hospital/department budgets. ALL vacancies will be reviewed by the Position Control Committee." The request form also asks: "What are the short-term and long-term consequences if this position is not filled?" https://www.urmc.rochester.edu/MediaLibraries/URMCMedia/st-james/documents/Position-Control-Strategic-Hiring-Request-Process-V2_1.pdf (read 2026-11-30 by text extraction of the PDF).
- Guardrails: dated 2019. Do not state its bed count (not verified). Describe it as "one small New York hospital's published process" only after the fact-check agent confirms its size; otherwise "one hospital's published process".

### F5. A critical access hospital ties budgeted positions to the schedule (NEW)
- North Valley Hospital (Tonasket, WA), Nurse Staffing Plan, PolicyStat ID 10118014, approved/last revised 07/2021: "North valley Hospital (NVH) is committed to filling budgeted nursing and support staff positions in a timely manner." Also: "Working days are distributed among personnel according to the position and shift they were hired for, with time off scheduled in advance." And: "Departments are staffed with full-time, part-time, and per diem staff." On cover for time-off requests: "This coverage must not allow other staff members to accrue overtime." https://doh.wa.gov/sites/default/files/legacy/Documents/2300/HospPolicies//NorthValleyNS.pdf (read 2026-11-30 by PDF text extraction; source lowercase "valley" is in the original).
- CAH status: search snippets say CAH since November 2002 (WA DOH CAH list); the list PDF now redirects and was **NOT OPENED**. Until verified, write "a small Washington hospital". The 2021 policy's expiration line reads 07/2022: present it as a 2021 example, not current policy.

### F6. CMS cost report Worksheet S-3 Part I: FTEs (DOSSIER + NEW detail)
- DOSSIER (use its wording): Part I "collects statistical data regarding beds, days, FTEs, and discharges"; "The average number of FTE employees for the period may be determined either on a quarterly or semiannual basis." Approved framing: the cost report asks for FTE counts and paid hours, not shift-by-shift staffing or ratios.
- NEW, verbatim, same source (PRM 15-2 ch. 40, §4005.1, Rev. 18, 12-22, https://www.cms.gov/files/document/r18p240ipdf.pdf, re-read 2026-11-30 by PDF text extraction): "When quarterly data are used, add the total number of hours worked by all employees on the first week of the first payroll period at the beginning of each quarter, and divide the sum by 160 (4 times 40). When semiannual data are used, add the total number of paid hours on the first week of the first payroll period of the first and seventh months of the period. Divide this sum by 80 (2 times 40)." Plain reading: a cost-report FTE is a 40-hour week, sampled, not a full-year count.
- NEW, applicability (§4005.2): "Complete Worksheet S-3, Parts II, III, and IV, for IPPS hospitals (see §1886(d)), any hospital with an IPPS subprovider, or any hospital that would be subject to the IPPS if not granted a waiver." Part I has CAH-specific instructions (e.g., "CAHs accumulate the aggregate number of hours all CAH patients spend in each category"), so a CAH does report FTEs in Part I. Whether a CAH files the Part II paid-hours wage data turns on CAHs not being IPPS hospitals: **derived, needs a primary cite** (42 CFR 413.70 cost-based payment) before the post states it. Safe wording without that cite: "Worksheet S-3 Part I asks for your average FTEs."
- NEW, Part II paid-hours definition (useful for productive vs paid): "Paid hours include regular hours (including paid lunch hours), overtime hours, paid holiday, vacation and sick leave hours, paid time-off hours, and hours associated with severance pay." And: "Overtime hours are calculated as one hour when an employee is paid time and a half." Use only if the post explains paid vs worked hours; tie to Part II, not to CAHs.
- **Dossier follow-up:** the dossier's S-3 entry says Part II collects paid hours without the IPPS applicability line. Add it, so no post implies a CAH must file wage-index paid hours.

### F7. FTE = 2,080 hours; 3x12 nurse = 0.9 FTE; nonproductive hours (DOSSIER)
- Hunt 2018 (*Nursing Management* 49(5)): "80 hours per 14-day pay period or for a total of 2,080 hours per year"; "12 hours per day × 6 days per pay period = 72 hours per pay period/80 hours = 0.9 FTE". Hunt & Hartman 2018 (49(6)): nonproductive hours definition. Use dossier wording.
- Could not re-open today: Ovid now returns HTTP 402 for both articles and the LWW PDF. The dossier entry stands (verified 2026-09-26). The relief-factor post already explains these; **link to it, do not re-derive.**
- Snippet seen but NOT OPENED: the same Hunt staffing-plan article reportedly says "Reconcile your position control when you review and revise your staffing plan." Do not use unless the fact-check agent can open the article.

### F8. RN vacancy rate, national (DOSSIER; re-verified at source today)
- NSI 2026 report, verbatim (PDF text extraction, 2026-11-30): "Nationally, the RN vacancy rate stands at 8.6% with a third (33.1%) of the hospitals reporting a vacancy rate of ten percent or higher." Matches the dossier. Also in the dossier: 78 days to fill an RN vacancy. Label: "2026 NSI National Health Care Retention & RN Staffing Report"; do not mix with 2025-edition figures.

### F9. Texas CAH RN vacancy (NOT OPENED; not in dossier)
- Live post `nurse-staffing-texas-2026` cites the Texas DSHS 2024 HNSS Rural/CAH report: CAHs had "the lowest RN vacancy (11.6%)". dshs.texas.gov failed DNS from this machine on 2026-11-30, so it was not re-read. Search snippets say HNSS measures vacancy as vacant FTE positions over occupied plus vacant FTE positions, which is the position-control view. If the draft uses the Texas number, the fact-check agent opens https://www.dshs.texas.gov/sites/default/files/chs/cnws/HNSS/2024/2024_HNSS_RuralCAH_accessible.pdf and the 2024 Vacancy & Turnover report for the formula, then adds a dossier entry.

### F10. Overtime threshold (DOSSIER)
- Say "the 40-hour weekly FLSA overtime threshold". Texas adds no state overtime layer. Never 8-and-80 (scheduler does not compute it).

Sources tried and not usable: Ovid/LWW Nursing Management articles (402), Premier/Phase 2 staffing-budget white paper on anl.gov (403), HealthLeaders node/63875 (403), myshyft (403), Built (404), LA County DHS budgeted-vs-filled report (empty fetch), upstate.edu staff detail PDF (no definitions extractable), AONL workforce white paper (no relevant text extracted). No HFMA or AONL definition of position control was found.

---

## 3. Proposed outline

Intro (3 to 4 sentences, no H2): the budget says 12 RN FTEs; the schedule says who is on tonight. Position control is the list between them. This post shows one pay period where they disagree, in hours. Link the relief-factor post for how the 12 got set.

## Key Takeaways (5 bullets, each answers a heading)
- Definition (F1), budgeted vs filled vs vacant.
- The schedule only sees filled positions; vacancies show up as open shifts.
- Worked-example headline: 1.5 vacant FTEs on a 12-FTE unit; the unit looked under budget on paid FTEs and still used 16 overtime hours and 12 agency hours in one pay period (illustrative).
- Cost report S-3 Part I asks for average FTEs (F6).
- What to do: reconcile position control against the schedule every pay period, in hours.

## H2s (standalone questions)
1. **What Is Position Control in Nursing?** F1 definition; F2 one line; F3 (positions have numbers, job codes and FTEs, and a committee approves replacements). Position vs person.
2. **How Is Position Control Different From a Nurse Schedule?** Position control = approved lines by job category and shift; schedule = named nurses on dates. The schedule only sees filled positions. F5 North Valley line on "position and shift they were hired for".
3. **What Is the Difference Between Budgeted, Filled and Vacant FTEs?** Definitions with a one-line formula; vacancy rate = vacant FTEs ÷ budgeted FTEs. F8 national 8.6% (optional F9 Texas CAH figure once verified). One sentence plus a link for 0.9 FTE and relief (do NOT repeat the relief-factor math).
4. **How Does a Nurse Schedule Drift Away From Position Control?** The five leaks: vacancy, paid time off, part-timers picking up above their FTE (straight time while under 40), full-timers past 40 (overtime), PRN and agency hours. Productive vs nonproductive (F1). Agency and PRN hours fill the schedule but sit on no position.
5. **What Does Position Control Look Like for a 25-Bed Hospital Med-Surg Unit?** The worked example below, labelled illustrative.
6. **Why Can a Nursing Unit Be Under Its FTE Budget and Still Pay Overtime?** The finding from the example: paid FTEs 11.25 vs budget 12.0, yet 16 overtime and 12 agency hours. Vacancies look like savings in an FTE report and come back as premium hours on the schedule. Hours only, never dollars.
7. **Does a Critical Access Hospital Report Nursing FTEs to CMS?** F6: S-3 Part I average FTEs, sampled 40-hour weeks; no shift staffing or ratios (dossier framing).
8. **What Should a Pay-Period Position Control Check Cover?** Practical review: budgeted vs filled by shift, vacancies open and days open, hours used by type (straight, extra, overtime, PRN, agency) against each vacancy, requisitions. F4 St. James committee and its "consequences if this position is not filled" question as one published example.
9. **How Does SimpleScheduleAI Fit With Position Control?** Product truth (section 4) and the honest "not right for" line. Standard service sentence (AI builds, our team checks, the nurse manager approves).

Our Take (immediately before What to Do; founder view per Q4).

## What to Do This Week (5 numbered steps)
1. Pull position control for one unit: budgeted FTEs by shift and job category.
2. Mark every vacant line and the date it opened.
3. From the last pay period's schedule, total hours by type: contracted, extra (part-timers above their FTE, under 40), overtime, PRN, agency.
4. Set the premium hours against the vacant FTEs: how many of those hours would a filled position have worked?
5. Bring both numbers, FTEs and hours, to the next budget or position-control meeting.

CTA block (canonical: one button plus a Book-a-call text link).

## FAQ (grouped, 4 to 6)
- The basics: Is position control the same as a staffing plan? Is a PRN nurse a position? Does a 0.9 FTE nurse fill a 1.0 FTE position? (short answer plus a link)
- Budget and reporting: What vacancy rate is normal for RNs? (F8) Does the cost report use budgeted or actual FTEs? (actual average, F6) Who should own position control at a small hospital? (Answer only from F3/F4 examples or the founder's view; never "US hospitals usually...")

## Sources (numbered, not bulleted)

### Worked example (illustrative, not a hospital or customer result; label it so in the post)

**The unit.** Med-surg at a 25-bed hospital. Staffing grid: 3 RNs on days and 2 RNs on nights, 12-hour shifts, every day. Pay period: 14 days (80 hours = 1.0 FTE).

**Position control.** Budget: 12.0 RN FTEs (set with a relief factor; link the relief-factor post, do not redo it). Positions: 10 full-time lines at 0.9 FTE (three 12s a week, 36 h) = 9.0 FTE; 5 part-time lines at 0.6 FTE (two 12s a week, 24 h) = 3.0 FTE. 15 positions.

**Filled vs vacant.** One 0.9 line and one 0.6 line are vacant. Filled: 9 × 0.9 + 4 × 0.6 = 8.1 + 2.4 = **10.5 FTEs (13 nurses)**. Vacant: **1.5 FTEs**. Vacancy rate 1.5 ÷ 12.0 = **12.5%**.

**What the schedule needs in the pay period.** 5 RNs × 12 h × 14 days = **840 hours**.

**What the filled positions supply.** 10.5 FTEs × 80 = 840 contracted hours. Two nurses take a week of vacation (3 shifts each) = 72 hours of paid time off. Available: 840 − 72 = **768 hours**. Gap: **72 hours = 6 twelve-hour shifts.** (Teaching point: the vacancies used up exactly the relief cushion, 12.0 − 10.5 = 1.5 FTEs, so every hour of time off became an open shift.)

**How the 6 shifts were covered.**

| Cover | Shifts | Hours | Type |
| --- | --- | --- | --- |
| 2 part-timers each pick up one 12 (24 h → 36 h that week) | 2 | 24 | Extra hours, straight time (above FTE, under 40) |
| 2 full-timers each pick up one 12 (36 h → 48 h that week) | 2 | 24 | 16 overtime hours (8 each over 40) |
| PRN nurse | 1 | 12 | Per diem, on no position |
| Agency nurse | 1 | 12 | Agency, on no position and not on payroll |
| **Total** | **6** | **72** | |

**What each report shows.**
- Payroll (employees): 840 contracted (incl. 72 PTO) + 24 + 24 + 12 PRN = **900 paid hours = 11.25 FTEs**, against a 12.0 budget. Reads as **0.75 FTE under budget**.
- Agency: 12 hours = 0.15 FTE-equivalent, outside payroll.
- Schedule: **16 overtime hours, 24 extra hours, 12 PRN hours and 12 agency hours** to cover one pay period.
- Check: worked hours = 768 + 24 + 24 + 12 + 12 = 840. ✓

Arithmetic verified by hand in this brief; the writer must re-run it after any change. No dollars anywhere (product truth); the post may say overtime is paid at time and a half under the FLSA, nothing priced.

---

## 4. Product truth (carry exactly; claim nothing more)

Sources: `docs/seo/product-capability-inventory-2026-08.md` (MODE APPLICABILITY §1b read first; §5.1 overtime; §6 gaps), facts-dossier Product truths, positioning registry.

**Claimable**
- The roster records each staff member's employment type and FTE. Service phrasing: "employment type is part of the roster we configure at onboarding" (dossier claimable line). Employment types in code: full time, part time, per diem, float, agency (no travel type).
- The scheduler separates two kinds of hours: a staff member scheduled above their FTE hours (FTE × 40 a week) but at or under 40 is flagged as **extra hours**; over 40 in the week is **overtime** (inventory §5.1 rule header: "Hours > (FTE * 40) but <= 40 = LOW penalty (extra hours but not OT)"). The week is Monday to Sunday; say "the 40-hour weekly FLSA overtime threshold".
- When filling shifts, any nurse who can cover without crossing 40 hours is used before nurses who would go into overtime (inventory, "Non-OT first", BOTH modes as engine behaviour). Staff options come ahead of per diem and agency (dossier claimable line).
- Shifts the roster cannot cover come back marked as understaffed with the reason (engine output, BOTH). This is where a vacancy shows up on our side.
- The manager dashboard counts total FTE per unit. **Product mode only as a "you can see" feature.** In service copy, say only what our team can report (see Q1); never "from the dashboard", "logs in", "approves in the app".

**Not claimable (state plainly in the SSAI section)**
- No position control, no budgeted-FTE tracking, no vacancy tracking.
- No payroll or HRIS link (inventory §6 item 2: no ADP, Paycom, Kronos/UKG, Workday or payroll export).
- No labor cost in dollars: cost claims stay in HOURS.
- No 8-and-80. No travel-nurse management.
- Suggested honest line, in the on-call post's shape: "SimpleScheduleAI is not right for a hospital that wants its scheduling system to hold position control or the FTE budget. That stays with finance and HR." Add a "why we left it out" sentence only if the founder answers Q5.

Positioning: service-mode self-label "AI-native nurse scheduling service"; never "managed service" as a self-label. Pricing not needed in this post.

---

## Internal links and overlap

- **Must link, must not repeat:** `/blog/nurse-staffing-relief-factor` (2,080, 0.9 FTE, relief math, nonproductive definition). This post states the 12.0 budget as given and links there for how it is set.
- Natural outbound links: `/blog/how-to-reduce-nurse-overtime`, `/blog/what-is-nursing-overtime`, `/blog/what-is-per-diem-nursing`, `/blog/cost-of-losing-a-nurse-rural-hospital` (78-day time to fill, vacancy cover), `/blog/nurse-staffing-texas-2026` (Texas CAH vacancy), `/blog/nurse-staffing-ratios-critical-access-hospital` (staffing grid and plan), `/blog/12-hour-hospital-shifts-scheduling`, `/blog/float-pool-nursing-small-hospitals`, `/critical-access-hospital-scheduling`, `/nurse-scheduling-software`, `/how-it-works`.
- Inbound candidates (phase 4): nurse-staffing-relief-factor (closing paragraph on budgeting FTEs), cost-of-losing-a-nurse-rural-hospital (vacancy coverage), healthcare-workforce-management-cah.
- Overlap map: `position control` appears in 0 posts; `HPPD` in 0; `budget` in 40 and `FTE` in 117 posts, mostly in passing. `vacan*` appears in 11 posts; the substantive ones are cost-of-losing-a-nurse (vacancy cover cost) and nurse-staffing-texas-2026 (vacancy rates). Neither treats budgeted vs filled positions.

---

## Founder questions

No interview debriefs exist (confirmed the week of 2026-11-23), so no interview-tagged questions.

1. **[product] In service mode, can our team send the DON, each schedule cycle, every nurse's scheduled hours against their FTE, with extra hours and overtime hours shown separately? Is that a runbook step today, or would it be new manual work?**
   - Why it matters: this is the one schedule-side number a DON could carry into a position-control review, and it is the honest bridge between our product and this topic.
   - On "I don't know" or "not today": the post claims only that the schedule is built to use non-overtime cover first and that the scheduler tells extra hours apart from overtime. No reporting claim.

2. **[product] When a unit has a vacant position, what does the DON see from us: open shifts marked understaffed with the reason, or anything that names the vacancy? Did we decide on purpose not to track vacancies?**
   - Why it matters: the drift section says vacancies show up on the schedule as open shifts. We need to say exactly how they show up in what we send.
   - On "I don't know": the post says only that shifts the roster cannot cover come back marked, with the reason (engine output, both modes).

3. **[founder view] In your own operations work at Apollo Hospitals, how have you seen position control run day to day: who owned it, how often was the schedule checked against it, and where did the two drift apart most often?** Framed in the post as his experience, not as how US hospitals work.
   - Why it matters: first-hand operating experience is the one thing the vendor pages ranking today do not have. It is also the strongest E-E-A-T signal available for this post.
   - On "I don't know" or a skip: cut. The post relies on the published examples (North Valley, St. James, MU Health Care).

4. **[founder view] Do you agree with this Our Take: "A unit that is under its FTE budget and still paying overtime has a vacancy problem, not a savings. Count overtime, PRN and agency hours against each vacant position every pay period."**
   - Why it matters: Our Take must be his view, and this one makes the post's central argument.
   - On "I don't know": use his edit or drop the Our Take box. Never publish an Our Take he has not agreed.

5. **[product] Why did we build no payroll or HRIS link and no budget tracking? Was it a deliberate scope choice, or not built yet? Is it on any roadmap you would want named?**
   - Why it matters: the on-call post's "we left it out on purpose" line made the limitation read as a choice. The same honesty fits here.
   - On "I don't know": state the limitation with no reason and name no roadmap.

### Founder answers

_(to be filled in his words after review; set `founder-questions=ANSWERED` or `=WAIVED` once the draft file exists)_

### Founder answers (2026-11-30)

- Q1 (per-nurse hours vs FTE report in service mode): "Yes, we can send it." Our team can send the DON, with each schedule, every nurse's scheduled hours against their FTE, with extra hours and overtime hours shown separately.
- Q2 (vacancies): not asked separately; code shows understaffed shifts come back with reasons and no vacancy tracking exists. Post claims only the shipped understaffed-with-reasons behaviour.
- Q3 (Apollo experience): skipped by the founder. No first-hand view in the post.
- Q4 (Our Take): "Agree." Use it, reworded to avoid an "X, not Y" contrast.
- Q5 (no payroll/HRIS/budget): "Deliberate scope." Budgets and positions belong to finance and HR systems; we work on the schedule side.
