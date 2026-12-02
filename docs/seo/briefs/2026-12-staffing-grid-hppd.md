# Research brief: Staffing Grids and Nursing Hours per Patient Day at a Small Hospital

- Plan item: #6 in `docs/seo/next-15-blogs-2026-11.md`
- Post type: MOFU operational explainer (proofread against self-scheduling-problems-critical-access-hospital, after-hours-callout-coverage-small-hospitals, night-shift-nurse-schedule-coverage)
- Primary keyword: "staffing grid". Secondary: "nursing hours per patient day", "hppd nursing", "how to calculate hppd", "hours per patient day", "staffing matrix"
- Proposed slug: `staffing-grid-hppd-small-hospital`
- Audience: DON, nurse manager, administrator at a Critical Access Hospital (25 beds or fewer), Texas first
- Researched and read at source: 2026-12-01 (research agent, read-only)
- `npm run keyword-check -- "staffing grid"` and `-- "nursing hours per patient day"`: both "no collisions" (run 2026-12-01). Add the registry entry before the gate runs.

---

## 0. Demand check (corrects the plan's numbers)

DataForSEO Labs keyword_overview, US, run 2026-12-01:

| Keyword | Volume/mo | Note |
| --- | --- | --- |
| staffing grid | 140 | KD 2. **Identical 12-month series to "staff grid"** (170, 140, 140 ... 90, 140), so Google groups them. Treat as **140 total, not 140 + 140** as the plan has it |
| staff grid | (same 140) | SERP is NOT nursing: web-design staff grids, a school timekeeper ("Staff grid login" in related searches) |
| staffing matrix | 210 | KD 3. Synonym worth a mention in the H1 area or the definition H2 |
| hours per patient day | 70 | |
| hppd nursing | 40 | |
| nursing hours per patient day | 40 | |
| how to calculate hppd | 40 | |
| hppd | 22,200 | **Exclude.** Detected language Portuguese; not this topic |
| staffing grid template | 20 | GSC: 24 impressions at 5.0 (2026-08-01 to 11-28), landing on `/resources/nurse-schedule-template`. Leave template intent to that page and link to it |
| nursegrid / nurse grid | 5,400 | One brand cluster, separate from "staffing grid" |

**The NurseGrid caveat, measured:** NurseGrid brand demand sits in "nursegrid"/"nurse grid" (5,400), not in "staffing grid". In the live SERPs, NurseGrid holds 0 of the "staffing grid" top 10, 1 of 8 organic results for "nursing staffing grid" (HealthStream's "Nursegrid for Surgical Practices" page at #8), and 0 for "staff grid". Our own GSC "grid" queries (2026-08-01 to 11-28) are almost all NurseGrid brand ("nursegrid manager" 408 impressions on `what-is-nursegrid-manager`); only "staffing grid template" (24) and "nursing grid" (6, on `nursegrid-alternatives`) are non-brand. So the brand overlap is small for the target term; the bigger leak is "staff grid", which is a different intent.

HPPD English variants combined: 70 + 40 + 40 + 40 = **190/mo** (plan said about 200; consistent).

---

## 1. SERP map

Method: DataForSEO `serp/google/organic/live/advanced`, US, English, depth 10, one call per keyword (2026-12-01), plus WebSearch for the result pages behind Google redirect links. Many DataForSEO organic URLs came back as `google.com/goto` redirects, so domains are read from breadcrumbs.

### "staffing grid"
Image pack (C2 Healthcare grid, HCA staffing matrix page, Cara Cook Consulting, Mass Nurses "Enforceable St. Luke's RN Staffing Grids", a SlideBazaar matrix template), AI Overview, then: nursing-jobs forum (2025), YouTube lecture "Chapter 17 Staffing Needs and Scheduling Policies" (2023), Intelligent Living general article (2024), an old WordPress "Staffing Plan Template - 12 hours" (2008), henrykotula.com (LTC ratios, 2024), HealthLinx opinion (2024), PAA ("What does staffing matrix mean?"), allnurses (2017), kpsgill.com policy essay (2026). **Templates: 1 organic + 2 image tiles. NurseGrid: 0.** Very weak SERP: no authoritative explainer ranks.

### "nursing staffing grid"
AI Overview; WordPress staffing plan template (#1 and #5, same 2008 file); NNU ratio videos (2019, two); staffdna ratio-law page; myshyft; henrykotula; HealthStream "Nursegrid for Surgical Practices" (#8); scholarly box (Riley 2021 "MATRIX staffing grid"). **Templates 2 of 8, NurseGrid 1 of 8.**

### "staff grid"
Images (When I Work positions grid, C2 Healthcare, WordPress staff-grid plugins), then a school video, Microsoft marketplace staff directory, Lehigh style guide "People Grid", Resgrid, school district, Canadian wage grid. **Not a nursing SERP. Do not target "staff grid" in the title or H1.**

### "nursing hours per patient day"
AI Overview; NurseBuff ratio post (2017); PAA "How do you calculate nursing hours per patient day?"; calnurses video (2013); HealthDay overtime news (2025); allnurses (2006, with sitelinks to HPPD threads); SmartLinx "Nurse to Resident Ratio Guide" (2022, nursing homes); HRH Global; ResearchGate; Reddit (2014); Free Dictionary.

### "hppd nursing"
AI Overview (cites CDC NHSN protocol, PMC "Hospital Nurse Staffing: Choice of Measure Matters", American Nurse Journal, Ovid "Manage productivity with HPPD", Wiley JONM review, vendor pages); HMP Metrics (twice); unrelated "HPD Collaborative"; a 2009 LTC blog; Quizlet; PubMed Eastaugh 2002; Expertsmind homework; VFNHP union NICU sheet "RN/LPN HPPD Goal: 13.50"; Scribd NHpPD guide.

**Intent:** "staffing grid" is informational/how-to for nurse leaders, with a template sub-intent; "staff grid" is unrelated; HPPD is pure definition-plus-formula. Both SERPs are thin: forums, videos, 2006 to 2017 pages, nursing-home pages. The strongest page behind them (via WebSearch) is vendor content from Nursa (a PRN marketplace).

### (a) Table stakes (appear in 3+ of the useful results, AI Overviews included)
1. Plain definition of a staffing grid (also called staffing matrix / staffing plan): rows by census, columns by shift and role.
2. Census bands and how many of each role per band and shift.
3. HPPD definition: nursing hours in 24 hours divided by patient days (midnight census).
4. Which staff count (RN, LPN/LVN, aides; charge nurse; agency) and that productive (worked) hours are the usual numerator.
5. HPPD's limit: it misses admissions, discharges and acuity within the day.
6. Reviewing and updating the grid (annually or as needed), and planning for callouts and spikes.
7. HPPD vs nurse-to-patient ratio, and HPRD as the nursing-home term.

Nursa's matrix post (about 2,800 words) adds "round up or down" and "when to update". Nursa's HPPD post has "Average HPPD by type of facility or unit"; **we will not match that with numbers** (see section 2, no benchmark).

### (b) Gaps we can own honestly
- **A 25-bed hospital's grid with RN, LVN and CNA per 12-hour day and night shift, by census band.** No ranking page shows a small-hospital grid with LVNs.
- **HPPD worked out from that grid in numbered steps**, and the same band at two census levels side by side (the "why HPPD jumps" lesson).
- **The low-census end of the grid**: a floor row set by 485.631(a)(5) and 26 TAC 505.41(o)(2)(D), and why HPPD on a three-patient night looks huge and is not waste.
- **The swing-bed end**: swing-bed patients sit in the same beds and the same census; HPRD and PBJ belong to nursing homes and distinct-part SNF units, not to the hospital's grid.
- **Texas staffing plan link**: 505.41(o)(2)(G) asks for minimum staffing levels by unit and shift, a shift-to-shift adjustment method, and annual recalculation, and lists "nursing care hours per patient day" as an example outcome measure. Nobody in the SERP ties a grid to the Texas rule.
- **A real Critical Access Hospital's published matrix** (Ferry County Memorial Hospital, WA) as evidence that small hospitals write these, with a floor row and a long-term swing-bed row.
- **Planned HPPD vs worked HPPD side by side** (grid vs payroll), which links naturally to position control without repeating it.

### (c) Length band of the top results
Measured by curl word count of the article body (2026-12-01): Nursa matrix ~2,800 (includes FAQ), Nursa HPPD ~3,300, Intelligent Living ~1,700, NurseBuff ~900, Cara Cook ~600, C2 Healthcare ~200 (image page). The true top 3 for "staffing grid" are a forum, a video and Intelligent Living, so the band is **roughly 900 to 2,800 words**. A MOFU explainer at our usual depth (2,200 to 2,800) fits; do not pad.

---

## 2. Facts (read at source 2026-12-01 unless marked DOSSIER)

### Staffing grid: definition and real examples

**F1. Washington State's uniform staffing-plan form calls it a matrix and defines "minimum". NEW.**
- Form: Washington DOH 346-154, "Patient Volume-based Staffing Matrix Formula Template". Verbatim: "Minimum means the minimum number of RNs, LPNs, CNAs, and UAPs per shift based on the average needs of the unit such as patient acuity, staff skill level, and patient care activities." Column headers verbatim: "Census", "Shift Type", "Shift Length in Hours", "Min # of RN's", "Min # of LPN's", "Min # of CNA's", "Min # of UAP's", then "Min # of RN HPUS" (and LPN, CNA, UAP), and "Total Minimum Direct Pt. Care HPUS (hours per unit of service)".
- What the form computes (read from the filled form): for each census row it divides the role's shift hours by the census. Example row, a critical care unit: census 1, Day, 12 hours, 2 RNs, 1 CNA gives "24.00" RN HPUS and "12.00" CNA HPUS; at census 4 the same staff gives "6.00" and "3.00". So the state form turns a grid into hours per patient, row by row. Use this as evidence that grid and HPPD are two views of one table. **Do not quote these figures as a benchmark** (a large hospital's ICU minimums).
- Source document: MultiCare Good Samaritan Hospital (Puyallup, WA) staffing plan on the DOH site, "Effective as of: 1/1/2026". https://www.doh.wa.gov/sites/default/files/hospital-policies/MulticareGoodSamaritanNS.pdf (pypdf text extraction, first 40 of 211 pages). Not a CAH; present only as the state form.
- Statute behind the form, RCW 70.41.420(4)(a) verbatim: "The hospital staffing committee shall use a uniform format or form, created by the department ... for complying with the requirement to submit the annual staffing plan." Factors include "(i) Census, including total numbers of patients on the unit on each shift and activity such as patient discharges, admissions, and transfers". https://app.leg.wa.gov/RCW/default.aspx?cite=70.41.420 (curl, 200). Note: subsection (7)(b) exempts "Hospitals certified as critical access hospitals" from the compliance-report piece only; do not generalise.

**F2. A real CAH's nurse staffing matrix (Ferry County Memorial Hospital, Republic, WA). NEW (the dossier holds only its low-census lines).**
- CAH status, verbatim, WA DOH hospital snapshot (2026-03): "In 2003, Ferry became a Critical Access Hospital after meeting the federal and state designation requirements"; "Ferry is a 25 bed, full-service facility". https://doh.wa.gov/sites/default/files/2026-03/609-NonDOH-FerryCountyMemorialHospitalSnapshot.pdf
- Policy: "Nurse Staffing Matrix", reference 14.1.013, effective 02/2012, revised 02/10/2022, approved by "CNO, CEO, Staffing Committee". https://doh.wa.gov/sites/default/files/legacy/Documents/2300/HospPolicies/FerryCountyNS.pdf (pypdf, 3 pages). Verbatim lines usable:
  - "RN, LPN and/or NAC coverage will be based on minimum staffing requirements/current census."
  - Acute Care (Observation, Inpatient, Swing Bed): "1 Registered Nurse or LPN for one to six patients depending on their acuity."
  - Long-Term Swing Bed: "1 - Registered Nurse or LPN for one to sixteen residents (0800-2030 typical shift)."
  - Minimal staffing "during times of low patient census or limited staff availability", 0600-1830: "2 - Registered Nurses (RN) or 1- Registered Nurse (RN) and 1 LPN" plus "1 - Nurse Assistant Certified (NAC)".
- Framing: one Washington CAH's 2022 policy, covering ED and acute together; an example of the shape, never a norm. Washington staffing rules are not Texas rules.

**F3. Washington small-hospital plan, North Valley Hospital (Tonasket). DOSSIER (entry "Position control", CAH status not verified there).** New verbatim lines, read 2026-12-01: "Minimum licensed staffing consists of a Charge Nurse, 1 RN with ED skill, and 1 licensed staff (RN and/or LPN)." "Support staff day shift (0700 - 1930) consists of 2 NAC's/HUS's. Support staff night (1900 - 0730) shift consists of 1 NAC/HUS." Keep "a small Washington hospital", 2021 revision.

**F4. Definition wording.** No textbook or association definition of "staffing grid" was found that could be opened (one WebSearch pass; Pressbooks and NCBI returned nothing usable). The closest credible text is F1 (state form) and F2 (a CAH's own matrix). Berxi (insurer blog) and Nursa (vendor) define it in passing; do not cite them. **Recommended approach:** define it in our own words ("a table that says how many RNs, LVNs and aides each shift needs at each patient count") and support it with F1 and F2.

### HPPD: definition, formula, productive vs paid

**F5. CDC NHSN Nurse Staffing Hours Indicator protocol, August 2023. NEW.** https://www.cdc.gov/nhsn/psc/nshi/Nurse-Staffing-Indicator-Protocol508c.pdf (curl 403; read via WebFetch download + pypdf, 9 pages).
- Scope, verbatim: facilities eligible include "general hospitals, critical access hospitals"; "Nurse staffing hours can only be reported for critical care units/locations."; "Reporting these data is optional." **So this is a definition source, not a CAH reporting duty, and it does not cover med-surg reporting.** Say so in one line.
- Basis, verbatim: "The NHSN NHPPD is based on two National Quality Forum (NQF) measures: #0204 - Skill mix ... #0205 - Nursing Hours per Patient Day." stewarded by the American Nurses Association and collected in NDNQI.
- Staff counted, verbatim: "Nursing Staff - Includes registered nurse (RN), licensed vocational/practical nurse (LVN/LPN), and unlicensed assistive personnel (UAP) employed by the facility and temporary staff who are not employed by the facility (contracted/agency staff)."
- Patient days, verbatim: "Total Patient Days - The total number of patients in the unit per day during the calendar month." and "This count is typically conducted at midnight." and "At the end of the month, sum the daily counts."
- Hours, verbatim: "Direct Patient Care Hours - The number of hours worked by nursing staff assigned to the critical care unit/location who have direct patient care responsibilities for greater than 50% of their assigned shift. These hours are sometimes referred to as Productive Hours." and "reflect time actually worked, including overtime."
- Excluded, verbatim list: "Budgeted/scheduled hours not worked"; "Vacation, sick, and leave time"; "Orientation, education, and committee time"; "Time where no direct patient care is provided due to on-call status or due to call-offs related to unit closing /low census/no patients".
- Charge nurse, verbatim: "Charge nurses are included in the direct patient care hours total when they are part of the unit's staffing plan ... AND they provide direct patient care responsibilities for greater than 50% of their shift." (ellipsis covers the replaced-if-sick and cost-centre conditions).
- Four numerators (all staff, RN, LPN/LVN, UAP) over "Total number of patient days". The formula lines are set in math glyphs that extracted as garbage, so **paraphrase the formula, do not quote it**: total direct-care hours worked by the group, divided by total patient days.

**F6. Paid or productive hours: definitions differ. NEW.**
- WSNA / Ruckelshaus Nurse Staffing Steering Committee, "Budgeting and Staffing Terminology", July 2010 (same document as the dossier's position-control entry; these terms are new): "Nursing Hours Per Patient Day (NHPPD) Potential amount of nursing care hours per patient day in a 24-hour period (Total paid hours or Productive Hours)"; "Productive Time Straight time and overtime worked. Actual time on duty."; "Non-Productive Tine [sic] Paid non-worked time, i.e., vacation, holiday, sick, education, FMLA, leave of absence, etc"; "Patient Census Actual number of patients occupying a bed at a specific time of day (usually midnight)"; "Patient Day One patient occupying one bed for a given 24-hour period." Also "Fixed: Hours required to support the provision of care that do not change with census or volume changes. (e.g., Nurse Manager, Health Unit Coordinators ...)". https://cdn.wsna.org/assets/entry-assets/2770/Budgeting-and-Staffing-Terminology.doc (curl, textutil). Glossary, not a standard.
- Fike GC, Smith-Stoner M. "Hours per patient day: Understanding this key measure of productivity", American Nurse Journal, published 2016-04-07: "According to Habasevich (2012) there is no single standard to calculate HPPD."; "Although only clinical staff should be included in the HPPD calculation, some agencies include all clinical staff."; "The unit HPPD is considered a budget-based staffing model that provides a snapshot of the overall day and shift, without concern for changes in patient census within a shift." https://www.myamericannurse.com/hours-per-patient-day-understanding-key-measure-productivity/ (curl, 200)
- **Approved framing:** CDC's indicator counts worked (productive) direct-care hours; some hospitals budget on paid hours; there is no single standard, so the post tells the reader to write down which one their hospital uses and keep it the same month to month.

**F7. HPRD is the nursing-home measure. DOSSIER** ("CNA and aide staffing ratios" entry): the repealed federal LTC rule's "hours-per-resident-day figures: 0.55 RN, 2.45 nurse aide, 3.48 total", interim final rule 2025-12-03, effective 2026-02-02. Use only to say HPRD is a nursing-home term and those numbers were for nursing homes and are repealed; never place them near a hospital grid as a target. PBJ split and wording rule: DOSSIER ("PBJ and swing beds"): "swing beds are exempt **from PBJ**", never bare "exempt"; never "swing-bed-only hospital".

**F8. Benchmarks: none used.** No primary source states an HPPD benchmark for a CAH or a small med-surg unit. Seen and rejected: Nursa's "average HPPD by unit" table (vendor, unsourced for our purpose), VFNHP union NICU "RN/LPN HPPD Goal: 13.50" (one union contract sheet, NICU), Western Australia NHpPD categories (non-US), the WA form figures in F1 (one large hospital's ICU). The post says: published HPPD targets come from large hospitals and benchmarking databases, and a 25-bed hospital's HPPD is driven by its floor staffing at low census, so compare your unit with itself month to month.

### Texas and federal rules

**F9. 26 TAC 505.41(o)(2)(G), Texas hospital licensing, staffing plan contents. NEW (dossier has (o)(2)(D) and (G)(ii)(IV) only).** Cornell LII, "Effective 1/31/2025", curl 200. https://www.law.cornell.edu/regulations/texas/26-Tex-Admin-Code-SS-505-41 Verbatim:
- (G): "The hospital shall adopt, implement, and enforce a written official nurse services staffing plan."
- (G)(i)(II): "be based on the needs of each patient care unit and shift and on evidence relating to patient care needs"
- (G)(i)(III): "require use of the official nurse services staffing plan as a component in setting the nurse staffing budget"
- (G)(ii)(I): "set minimum staffing levels for patient care units that are: (-a-) based on multiple nurse and patient considerations including: (-1-) patient characteristics and number of patients for whom care is being provided, including number of admissions, discharges and transfers on a unit" ... "(-c-) recalculated at least annually, or as necessary"
- (G)(ii)(II): "include a method for adjusting the staffing plan shift to shift for each patient care unit based on factors, such as, the intensity of patient care to provide staffing flexibility to meet patient needs"
- (G)(ii)(VI)(-b-): operational outcomes "such as, work-related injury or illness, vacancy and turnover rates, nursing care hours per patient day, on-call use, or overtime rates"
- Grep of the full 505.41 text: "census" 0 hits, "grid" 0 hits.
- **Approved framing:** Texas does not require a document called a staffing grid and never uses the word census. It requires minimum staffing levels for each unit, based in part on the number of patients, set by shift, recalculated at least annually, with a shift-to-shift adjustment method. A census-band grid is one common way to write that down (our reading). Nursing care hours per patient day is one example of an operational outcome the plan's evaluation may use; it is an example ("such as"), not a requirement.
- Guardrail: (G)(ii)(VII)(-g-) mentions safe harbor peer review. Do NOT quote or mention it (Safe Harbor ban outside the one post).

**F10. Rules already in the dossier (use dossier wording). DOSSIER.**
- 42 CFR 485.631(a)(5): "a registered nurse, clinical nurse specialist, or licensed practical nurse is on duty whenever the CAH has one or more inpatients".
- 26 TAC 505.41(o)(2)(D): "An RN shall be on duty in each building of a licensed hospital that contains at least one nursing unit where patients are present." Plus the plain reading: one building means one RN on duty whenever patients are present (dossier, "not a quote").
- 26 TAC 505.41(o)(2)(B): "adequate numbers of RNs, licensed vocational nurses (LVNs), and other personnel" (no numeric ratio, no aide ratio).
- LPN = LVN in Texas (22 TAC 217.1, dossier "Low census").
- HSC 257.003(a) purpose line, (b)(2) "multiple nurse and patient considerations", 257.003 never says acuity, census or intensity of care (dossier guardrail); 257.001 no CAH carve-out; 257.004 committee at least 60 percent direct-care RNs.
- 42 CFR 485.620(a): swing beds draw from the same 25-bed pool. 485.645(d): 483.35 not on the carry-over list ("the standard is not on that list", never "swing beds are exempt").
- 26 TAC 554.2326(f) Texas Medicaid swing-bed caveat (founder-approved scope wording).
- Hunt 2018 FTE convention and 0.9 FTE for a 3x12 nurse; relief factor entry.

### Could not open / not verified
- AdventHealth master nurse staffing plans (403). Hunt 2018 LWW PDF (403; dossier wording stands). Vanderbilt WFM "Recommended Staffing" (served HTML, not the PDF). Samaritan North Lincoln (OR) staffing plan (404). NQF #0205 measure spec (not opened). The blank DOH 346-154 form itself (read only as filled in by MultiCare).
- NurseGrid dossier lines were verified 2026-08-25 and 2026-09-08 (over 60 days). The post should not name NurseGrid; if a draft does, re-fetch first per the competitor-data rule.

---

## 3. Proposed outline

**Title:** Staffing Grids and Nursing Hours per Patient Day at a Small Hospital
**Meta description (draft):** How a 25-bed hospital builds a staffing grid by census, with RN, LVN and CNA counts for day and night, and works out nursing hours per patient day from it.

**Key Takeaways (draft)**
- A staffing grid is a table of how many RNs, LVNs and aides each shift needs at each patient count. Washington's state form calls it a staffing matrix.
- Texas does not require a document called a grid, but 26 TAC 505.41 asks for minimum staffing levels by unit and shift, based partly on the number of patients, recalculated at least annually.
- Nursing hours per patient day (HPPD) is nursing hours worked in a day divided by the patients counted at midnight. Write down whether your hospital counts worked hours or paid hours, and keep it the same.
- At a small hospital the bottom row of the grid is set by law: an RN on duty in each Texas building with patients present. That floor makes HPPD look high on quiet nights, and that is expected.
- There is no published HPPD target for a Critical Access Hospital. Compare your unit with its own past months, not with a large hospital's number.

**H2s (standalone queries)**
1. What Is a Staffing Grid in Nursing? (definition in our words; grid vs staffing plan vs matrix; F1 form, F2 Ferry County matrix as a real CAH example)
2. What Goes in a Staffing Grid at a 25-Bed Hospital? (census bands, RN/LVN/CNA, day and night, charge coverage, the floor row, an over-capacity row; link `/blog/what-is-a-charge-nurse`, `/blog/cna-patient-ratio-laws-by-state`)
3. Does Texas Require a Staffing Grid? (F9 + F10; plan vs grid; link `/blog/nurse-staffing-ratios-critical-access-hospital`)
4. What Does a Staffing Grid Look Like for a 25-Bed Hospital's Med-Surg Unit? (the grid table, section below)
5. What Is Nursing Hours per Patient Day (HPPD)? (F5, F6; HPPD vs ratio in two lines)
6. How Do You Calculate Nursing Hours per Patient Day? (the numbered steps below)
7. Do Worked Hours or Paid Hours Go Into HPPD? (F5 vs F6; planned vs worked side by side; link `/blog/position-control-nursing` for the budget side, do not repeat its example)
8. Why Is HPPD So High at a Small Hospital on a Low-Census Night? (floor row; link `/blog/low-census-small-hospital`)
9. Where Do Swing-Bed Patients Fit in the Staffing Grid? (same beds, same census; HPPD vs HPRD; PBJ split with dossier wording; link `/blog/what-is-a-swing-bed`, `/blog/cms-pbj-reporting-scheduling-software`)
10. Is There a Standard HPPD for a Critical Access Hospital? (F8: no; why comparisons mislead)
11. How Does SimpleScheduleAI Use a Staffing Grid? (section 4 wording only)
12. What to Do This Week
13. Frequently Asked Questions, grouped: "The basics" / "Calculating HPPD" / "Texas rules"

Acuity belongs to `/blog/acuity-based-staffing-small-hospital`: one sentence and a link where the grid moves up a band for heavier patients. Do not rebuild its four-band table (1-6, 7-12, 13-18, 19-25, RN+LVN only). Relief factor: one sentence and a link where the grid's hours turn into FTEs.

### Worked example (T30: numbered steps, every starting value stated, one number per step, side-by-side views). Label: "An illustrative unit, not a real hospital or a customer result."

**Starting values (state all of them before the steps):**
- One inpatient unit at a 25-bed hospital, up to 20 patients, acute and swing-bed patients in the same beds.
- Two 12-hour shifts a day: day and night.
- Patients are counted once a day at midnight.
- Staff counted: RNs, LVNs and CNAs on the unit. The charge nurse is one of the RNs and takes patients.

**The grid (illustrative)**

| Band | Patients at midnight | Day: RN / LVN / CNA | Night: RN / LVN / CNA |
| --- | --- | --- | --- |
| A (floor) | 1 to 4 | 1 / 1 / 1 | 1 / 0 / 1 |
| B | 5 to 8 | 2 / 1 / 1 | 1 / 1 / 1 |
| C | 9 to 12 | 2 / 1 / 2 | 2 / 1 / 1 |
| D | 13 to 16 | 3 / 1 / 2 | 2 / 1 / 2 |
| E | 17 to 20 | 3 / 2 / 2 | 3 / 1 / 2 |

Note under the table: band A keeps an RN on every shift because Texas requires an RN on duty in each building with patients present (505.41(o)(2)(D)); the federal rule alone would accept an LPN (485.631(a)(5)). If the ED nurse is the building's RN, the grid should say so.

**HPPD at 12 patients (band C), numbered steps:**
1. Band C puts 5 staff on days: 2 RNs + 1 LVN + 2 CNAs = 5.
2. Each works 12 hours, so the day shift is 5 x 12 = 60 hours.
3. Band C puts 4 staff on nights: 2 RNs + 1 LVN + 1 CNA = 4.
4. The night shift is 4 x 12 = 48 hours.
5. The day's nursing hours are 60 + 48 = 108 hours.
6. The midnight count is 12 patients, which is 12 patient days.
7. HPPD = 108 / 12 = 9.0 hours per patient day.
8. RN hours alone: 2 x 12 on days + 2 x 12 on nights = 24 + 24 = 48 hours.
9. RN HPPD = 48 / 12 = 4.0.

**Side by side, same staff, three census levels** (shows that HPPD moves with census inside a band, and jumps at the floor):

| | 3 patients (band A) | 9 patients (band C) | 12 patients (band C) |
| --- | --- | --- | --- |
| Day hours | 3 staff x 12 = 36 | 5 x 12 = 60 | 5 x 12 = 60 |
| Night hours | 2 staff x 12 = 24 | 4 x 12 = 48 | 4 x 12 = 48 |
| Total hours | 36 + 24 = 60 | 60 + 48 = 108 | 108 |
| HPPD | 60 / 3 = 20.0 | 108 / 9 = 12.0 | 108 / 12 = 9.0 |

**"What the grid planned" next to "What payroll shows worked" (12 patients, one night CNA calls out and is not replaced):**

| | What the grid planned | What was worked |
| --- | --- | --- |
| Day hours | 60 | 60 |
| Night hours | 48 | 48 - 12 = 36 |
| Total | 108 | 96 |
| HPPD | 108 / 12 = 9.0 | 96 / 12 = 8.0 |

Arithmetic verified by hand 2026-12-01: 2+1+2=5; 5x12=60; 2+1+1=4; 4x12=48; 60+48=108; 108/12=9.0; 2x12+2x12=48; 48/12=4.0; band A 1+1+1=3, 3x12=36, 1+0+1=2, 2x12=24, 36+24=60, 60/3=20.0; 108/9=12.0; 48-12=36; 60+36=96; 96/12=8.0. The drafter must re-run these after any edit to the grid.

Do not reuse position-control's 3-RN-day / 2-RN-night shape or its 12-FTE / 840-hour numbers; this example is in hours per day, not pay-period FTEs.

### What to Do This Week (draft)
1. Pull last month's midnight census for each inpatient day and note the lowest and highest counts.
2. Write your grid as a table: one row per census band, day and night columns, RN / LVN / CNA in each cell. Start the bottom row with the floor Texas requires.
3. Check the grid against your written staffing plan; if the plan has no numbers per shift, bring the grid to the staffing committee.
4. Pick one definition for HPPD (worked hours or paid hours, which roles, midnight count) and write it at the top of the sheet.
5. Work out HPPD for one normal day and one quiet night from the grid, then compare with what payroll shows was worked.

### FAQ candidates
- The basics: Is a staffing grid the same as a staffing plan? Is a staffing grid the same as a nurse-to-patient ratio? Who writes the grid at a small hospital?
- Calculating HPPD: Does the charge nurse count in HPPD? Do agency nurses count? Do patients admitted and discharged the same day count? What is the difference between HPPD and HPRD?
- Texas rules: Does Texas require HPPD reporting? (no requirement found; HPPD appears in 505.41 only as an example outcome) How often must a Texas hospital update its staffing plan? (at least annually, or as necessary)

---

## 4. Product truth (carry exactly; claim nothing more)

Sources: `docs/seo/product-capability-inventory-2026-08.md` section 1b (mode table: "Census and acuity tiers driving required staff | BOTH | Engine behaviour, claimable either way"; "Rules configuration ... Service: configured with you at onboarding") and section 3.6; facts dossier Product truths (low-census routine R2); positioning registry (`faq-unit-rules`, `guided-setup` service column).

Claimable (service-mode wording):
- Our census bands map a patient-count range to the required RNs, LVNs (the app says LPNs), CNAs and charge nurses, plus a patient-to-licensed-staff ratio, for each unit. RNs and LVNs count as licensed staff; CNAs do not.
- Each shift can carry a census tier (Blue, Green, Yellow or Red) for its date, and the staffing requirements for that shift update from it.
- An acuity tier adds extra required staff to a shift, and the schedule honours the higher number.
- The bands come in through the Excel onboarding template, which has a Census Bands sheet.
- Service mode: **our team sets the grid up with you at onboarding, and the schedule follows it.** Registry line available: "We configure them before your first cycle." When census changes, the claimable routine is: "you tell us the census changed; we send revised schedule options back for your approval the same business day" (runbook R2 form only).

Never write:
- That the product calculates HPPD or reports hours per patient day (no HPPD code: grep of the scheduler source for "hppd" / "hours per patient" returned nothing, 2026-12-01, `SSAI NY instance` repo; the brief from the caller reports the same for the canonical repo).
- "You set it in the app", "you update the census tier", or any login/dashboard action for a service customer.
- That the software tracks low census, flags overstaffed shifts or suggests who goes home (dossier: never).
- Any labor-cost dollar figure (hours only).
- That the grid makes the hospital compliant with 505.41.

Two code observations (NOT claims; they feed founder questions 1 and 2): in the `SSAI NY instance` repo (commit f826636, 2026-09-21), the `census_band` table has no shift field, so one band row holds one set of numbers for every shift; and `getStaffingForCensus` in `src/lib/engine/census-calculator.ts` returns required RNs, CNAs, charge nurses and the ratio but not the LPN count, and falls back to the highest band when census exceeds every band. The canonical cah-scheduler repo was not checked.

---

## Founder questions

No interview debriefs exist for this topic, so there are no interview questions.

**Q1 (product).** Can one census band hold different numbers for day and night (for example 2 RNs on days and 1 on nights at the same census), or does a band set one staffing level for every shift?
- Why it matters: almost every small-hospital grid, including the Ferry County matrix, staffs nights lighter than days. If our bands cannot, a DON reading the product section will assume they can.
- On "I don't know": the product section says only that a band sets required staff for a census range per unit, and makes no day/night claim. The worked example still shows day and night, as the reader's own grid.

**Q2 (product).** When a band requires an LVN, does the schedule actually guarantee an LVN on that shift, or does it count the LVN only inside the licensed-staff ratio?
- Why it matters: Texas units lean on LVNs. Saying "the schedule follows your RN, LVN and CNA counts" must be true for each role.
- On "I don't know": write "required RNs, CNAs and charge nurses, and a patient-to-licensed-staff ratio that counts RNs and LVNs", and drop any claim that LVN headcount is enforced on its own.

**Q3 (product).** When a hospital's census goes above its top band, what happens: does our team flag it to the manager, or does the schedule quietly use the top band?
- Why it matters: the post tells readers to write an over-capacity row. The product section should say honestly what we do when the grid runs out.
- On "I don't know": the post keeps the advice to the reader and says nothing about how we handle census above the top band.

**Q4 (founder view).** Do you want the post to say plainly that SimpleScheduleAI does not calculate HPPD, and that HPPD stays the hospital's own finance or nursing report?
- Why it matters: a reader who searched "how to calculate HPPD" will look for it in our product section. Saying what we do not do builds trust (T26), but it is your call how to frame it.
- On "I don't know": the product section describes only the grid and the schedule, and the HPPD sections stay purely educational with no product mention.

**Q5 (product, optional).** Would you run the illustrative band C grid (12 patients: 2 RN / 1 LVN / 2 CNA days, 2 RN / 1 LVN / 1 CNA nights) on the synthetic Critical Access Hospital roster and send the week it produces?
- Why it matters: a schedule built from the same grid the post explains would be first-party evidence no competitor page has. It would be labelled "illustrative, not a customer result".
- On "I don't know" or no time: the post keeps the hand-worked example only and makes no claim about a generated schedule.

### Founder answers (2026-12-01/02)

- Q1-Q3 answered from cah-scheduler code (main repo, `src/lib/staffing/need.ts`, `places.ts`), 2026-12-02: a band can set separate night counts (`requiredRNsNight` etc., falling back to the day numbers); the band's RN, LPN (LVN) and CNA counts become typed places on each shift, and "A lower license never fills a higher place". A shift whose census matches no band falls back to the shift's default headcount and the unit floor.
- Above the top band (founder): "Bands cover full range." At onboarding our team sets bands to cover the unit's full census range, so census never falls outside the grid.
- HPPD (founder, verbatim): "During our research, we found that HPPD is not a metric being used actively by critical access hospitals. They rather focus on census bands. If HPPD is something that is required, we can work on it because earlier versions of our product had that. Can we write something on these lines: if HPPD is required, we can work around it." Post: attribute the finding to our research (founder view), never as a national fact; say the product does not calculate HPPD today and our team can work it in if a hospital needs it. Do not mention earlier versions.
- Our Take (founder): "Floors first, then census." Start every band from the legal floor, add staff by census, review the grid each year.
- Q5 (scheduler run): not asked; no run in the post.
