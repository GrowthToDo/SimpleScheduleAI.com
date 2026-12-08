# Research brief: Clinical Ladder Levels and How They Shape a Small Hospital's Schedule

- Plan item: #7 in `docs/seo/next-15-blogs-2026-11.md`
- Proposed slug: `clinical-ladder-nursing`
- Primary keyword: "clinical ladder nursing" (260/mo); secondary "clinical ladder program" (170/mo), "nursing clinical ladder levels"
- Post type: MOFU explainer. Phase 5 reference posts: self-scheduling-problems-critical-access-hospital, after-hours-callout-coverage-small-hospitals, night-shift-nurse-schedule-coverage. Voice models (founder-approved): staffing-grid-nursing, nurse-on-call-schedule.
- Reader: DON or nurse manager at a Critical Access Hospital (25 beds or fewer), Texas first.
- Keyword check: `npm run keyword-check -- "clinical ladder nursing"` run 2026-12-07: "no collisions, clear to brief". Add the registry entry before the gate runs.
- GSC context (from the plan): 129 impressions at position 34.8 across 16 queries, all landing on `/blog/best-nurse-scheduling-software-critical-access-hospitals`. That page is on a sprint hold until about 2026-12-30. **Do not edit it, and do not add a link from it to this post until the hold ends.**
- Plan caveat, binding: no ladder management and no credential tracking. Only the preceptor and supervision-level rules are real.
- Researched 2026-12-07. All quotes below were re-read at source on that date unless marked otherwise.

---

## 1. SERP map

DataForSEO `serp/google/organic/live/advanced`, US, English, depth 10, pulled 2026-12-07 for all three queries.

### Intent

The three SERPs are nearly the same set of URLs. **The intent is "what is a clinical ladder and what are its levels", answered mostly by hospital program pages.** Every SERP opens with an AI Overview and an image pack of hospital ladder graphics.

| Result type | Examples (rank on "clinical ladder nursing") |
| --- | --- |
| Hospital program pages and PDFs (the majority) | Kaiser Permanente NorCal career ladder (#1), NYC Health + Hospitals (#2), Memorial Healthcare System FL (#3), Central Washington Hospital packet PDF on WSNA (#7), Intermed guide PDF (#8), SSM Health (#9), Penn State Health (#10) |
| Vendor or education blogs | Relias "How to create a clinical ladder" (#4, Apr 2024); StaffGarden, Kahuna, Credenza on the other two queries |
| Professional or research pages | JASE (echocardiography) 2020 article (#5), ANPD 2025 career-ladder opinion piece (#6), PubMed Leamon 2023 (#10 on "program") |

People Also Ask is weak and off-topic ("How long do RN clinicals take?", "What are the 5 C's of nursing?"). Only "What is a career ladder in nursing?" is relevant. Magnet does not appear in any title or snippet on page one; it shows up only inside program pages (one hospital aligned its levels to the Magnet model).

### Table stakes (in 3+ of the top 10)

1. A one-paragraph definition: a structured path that lets bedside nurses advance, and be recognized, without leaving direct patient care.
2. The levels, usually 3 to 5, often named on a novice-to-expert line (Penn State Nurse Clinician I to IV; WSNA packet snippet "Level 1 – Clinical Novice ... Level 4 – Clinical Leader"; NYC "three progressive tiers"; Credenza "5 Levels").
3. Eligibility and advancement criteria: years of experience, FTE, BSN for upper levels, certification, a portfolio or points.
4. Benefits: professional development, engagement, retention.
5. Some mention of reward: bonus, pay or "compensation", nearly always without amounts.

### Gaps we can own honestly

None of the top 10 connects ladder levels to the schedule. That is the whole angle.

1. **How ladder levels turn into scheduling rules on every shift:** a preceptor for each new graduate, a charge-capable nurse on each shift, no orientee alone. No result says how a DON makes the schedule respect these.
2. **How many senior nurses a small roster needs** to put one on every shift, and what one orientee adds (worked example, section 3). Nobody does the arithmetic.
3. **Ladder time off the unit.** A ladder's projects, committees and education days are hours off the schedule. Slagle et al. 2023 (a review of 30 studies and 20 programs) found the nurse's time to complete the application was "rarely referenced". At a small hospital those hours come out of the same 5 or 6 senior nurses who cover charge. Monmouth's focus groups (below) said nurses "had no time to complete the paperwork".
4. **Small-hospital reality.** Every program page on page one is from a large system (Kaiser, NYC H+H, SSM, Penn State). A WebSearch on 2026-12-07 for "critical access hospital nursing clinical ladder program levels" found no CAH-specific program. Say only that we found none, not that none exist.
5. **Texas.** No result covers Texas rules. Texas hospital licensing requires orientation, documented competency and assignments that match it, and says nothing about ladders or preceptors (section 2).
6. **Magnet, precisely.** The question "does Magnet require a clinical ladder" is not answered on page one. We can answer what we checked and what we could not.

### Length band of the top 3

The top 3 on "clinical ladder nursing" are short hospital program pages: about 70 to 110 words of main text each (trafilatura extract, 2026-12-07: Kaiser 80, NYC H+H 72, Memorial 104). The longest how-to result is Relias at about 1,235 words; Penn State's levels page is about 730. The band is a sanity range only. Our MOFU siblings run 3,800 to 4,200 words; the worked example and Texas section justify length, but nothing else should pad it (T23).

---

## 2. Facts

Status: **DOSSIER** = already in `docs/seo/facts-dossier.md`, use its wording. **NEW** = verified today, must be added to the dossier in the drafting session.

### 2a. What a clinical ladder is

| # | Fact, verbatim | Source | Status |
| --- | --- | --- | --- |
| F1 | "Clinical ladder programs (CLPs) are often utilized by healthcare organizations to monitor and incentivize staff nurse development." Also: "Few studies exist related to this topic." | Moore A, Meucci J, McGrath J. Attributes of a Successful Clinical Ladder Program for Nurses: An Integrative Review. Worldviews Evid Based Nurs. 2019. PMID 31149778, DOI 10.1111/wvn.12371. Abstract read via Europe PMC REST API 2026-12-07 (PubMed itself returned a cookie wall) | NEW |
| F2 | "Clinical ladder or professional advancement programs were developed to recognize and promote: professional development, quality patient care, job satisfaction, nurse retention. These programs reward (frequently with financial incentives) outstanding nursing practice at the bedside and within organizations." (the four goals are a bulleted list on the page) | Reich W, Hilliard D, Gartland M. "Revising a clinical ladder program to increase nurse participation." American Nurse Journal, May 5, 2020. https://www.myamericannurse.com/revising-a-clinical-ladder-program-to-increase-nurse-participation/ (raw HTML grep 2026-12-07) | NEW |
| F3 | "Clinical ladder programs (CLPs) have been part of the nursing profession for nearly 4 decades. However, the structure and implementation of CLPs vary widely throughout healthcare systems." Commonalities found included "the lack of consistency in the number of clinical levels across the CLPs". "The administrative burden of the programs and the time required by the nurse to complete the CLP application were rarely referenced." Scope: 30 studies plus 20 programs from the US, Lebanon and Ghana. | Slagle A, Wakim N, Gray SE. A global examination of clinical ladder programs. Worldviews Evid Based Nurs. 2023. PMID 36604948, DOI 10.1111/wvn.12622 (Europe PMC, 2026-12-07) | NEW |

Use F2 for the plain definition (it names what the reader cares about), F3 for "there is no standard number of levels" and for the time-off-the-unit gap.

### 2b. Benner's stages

| # | Fact | Source | Status |
| --- | --- | --- | --- |
| F4 | Benner "proposed five possible expertise levels: novice, advanced beginner, competent, proficient, and expert." Cite McHugh and Lake 2010 for the names; Benner 1982, Am J Nurs 82(3):402-407, for the original. | Dossier, "Benner, From Novice to Expert" | DOSSIER |
| F5 | Approved product wording: "The levels use the names of Patricia Benner's novice-to-expert stages." Wrong: claiming the levels ARE Benner's stages or were validated against her framework. | Dossier, same entry | DOSSIER |

### 2c. Published hospital ladders (examples, never norms)

Write these as "one hospital's ladder", never as "ladders usually".

| # | Fact, verbatim | Source | Status |
| --- | --- | --- | --- |
| F6 | Penn State Health, Hershey Medical Center: "The Professional Clinical Ladder program strives to acknowledge qualities of excellence in clinical practice." Four levels, Nurse Clinician I to IV (II "Sound practitioner", III "Proficient practitioner", IV "Expert practitioner"). "All RNs enter the system as Level I. With successful completion of probation and orientation they proceed to Level II." "The Nurse Clinician II is fully competent." Eligibility to move up: "Work at an FTE of .5 or greater", "Have successfully passed probation and completed orientation", "Have a minimum of two years nursing experience", "Have a degree of BSN or higher for Level IV". **No pay figure on the page.** The page does not name Benner. | https://www.pennstatehealth.org/locations/milton-s-hershey-medical-center/health-care-professionals/nursing/professional-0 (raw HTML grep 2026-12-07) | NEW |
| F7 | ChristianaCare (news post, January 30, 2012): "Level I is a six-month first step on the ladder for all newly hired RNs with less than six months experience." Level III/Proficient RNs must have "at least five years of professional nursing experience, with two of those years in the current clinical specialty", a BSN or enrollment, and certification. Levels III and IV "offer greater opportunity for recognition and compensation". No amounts. **Dated 2012: present it as a dated example or skip it.** | https://news.christianacare.org/2012/01/new-nursing-clinical-ladder-tiers-recognize-reward-excellence/ (raw HTML grep 2026-12-07) | NEW |
| F8 | SSM Health: "The SSM Health Clinical Ladder Program is an optional 12-month growth and development opportunity". Eligible clinicians "can receive an achievement bonus and professional development reimbursement". Eligibility includes "minimum 0.5 FTE" and at least one year employed; PRN positions are excluded. No bonus amount. | https://jobs.ssmhealth.com/us/en/clinical-ladder (raw HTML grep 2026-12-07) | NEW |
| F9 | Monmouth Medical Center, a New Jersey community hospital (bed count not stated): after the 2016 relaunch "About 10% of eligible nurses applied", and "2 years later, less than 2% of the nursing staff remained in the program." Non-participants "felt they had no time to complete the paperwork"; "many felt the financial incentive wasn't enough to make the program worth it." The revised points table lists "Preceptor of new team member 1-2" and "Charge nurse 1-2" as point-earning items. The revision was aligned with the Magnet model "as we work toward" Magnet recognition. Note: the 2018 "911%" increase has no stated denominator; do not use it. | Reich, Hilliard, Gartland 2020, URL as F2 (raw HTML grep 2026-12-07) | NEW |
| F10 | NYC Health + Hospitals: the program "differentiates levels of nursing expertise and contributions in three progressive tiers". No tier names, criteria or pay on the page. | https://www.nychealthandhospitals.org/nursing/professional-practice/clinical-ladder-program/ (WebFetch 2026-12-07; snippet text also in the SERP) | NEW, optional |

**Pay, stated honestly:** none of the five programs we read publishes a dollar amount per level. One pays an "achievement bonus" (SSM), one promises "greater opportunity for ... compensation" (ChristianaCare 2012), one reports nurses found the incentive too small (Monmouth). The post can say "the programs we read describe a bonus or higher pay but publish no amounts". Never invent a typical differential.

### 2d. Magnet

| # | Fact | Source | Status |
| --- | --- | --- | --- |
| F11 | ANCC's published Magnet eligibility requirements (CNO master's degree, nurse manager and nurse leader nursing degrees, one CNO, confidential concern reporting, nurse-sensitive quality data benchmarked to a national database, legal compliance, and others) **do not include a clinical ladder**; the words "ladder", "career ladder", "clinical ladder" and "clinical advancement" do not appear on the page. Intro sentence, verbatim: "Eligibility requirements exist for applicant organizations and also for applicants applying as a system." | https://www.nursingworld.org/organizational-programs/magnet/eligibility-requirements (WebFetch 2026-12-07) | NEW |
| F12 | The full Magnet Sources of Evidence sit in the paid 2023 Magnet Application Manual, **which we could not read.** Text extraction from two public ANCC crosswalk PDFs found no "ladder" string, but extraction was partial, so this is not proof. | ANCC crosswalk PDFs, 2026-12-07 | NOT CHECKABLE |
| F13 | One hospital used its ladder as Magnet evidence: "The program provided evidence for the institution's Magnet designation (2004) and again for its bid for redesignation in 2008." (a 257-bed facility) | Pierson MA, Liggett C, Moore KS. Twenty years of experience with a clinical ladder. J Contin Educ Nurs. 2010. PMID 20102141, DOI 10.3928/00220124-20091222-06 (Europe PMC, 2026-12-07) | NEW |

**Approved framing:** "ANCC's published Magnet eligibility requirements do not list a clinical ladder. Some Magnet hospitals use their ladder as evidence in the application." **Never** write "Magnet requires a clinical ladder" or "Magnet does not require a clinical ladder" as a flat statement; the full manual was not checked.

### 2e. Retention evidence (scope stated every time)

| # | Fact, verbatim | Scope | Status |
| --- | --- | --- | --- |
| F14 | Moore 2019: "Twenty-nine studies were identified for inclusion. Most were program evaluation." "While further research of a higher caliber is needed..." Retention appears as one of four themes, not as a measured effect. | Integrative review, PubMed and CINAHL | NEW |
| F15 | Leamon M et al. A Roadmap to a Comprehensive Evaluation of a Clinical Ladder Program. J Nurs Adm. 2023. PMID 36693000, DOI 10.1097/nna.0000000000001250: "These findings suggest favorable outcomes in commitment to stay and professional development." | One hospital's program evaluation; "commitment to stay" is a stated intention, not measured turnover | NEW |
| F16 | Slagle 2023: CLPs "are a valuable factor in nurse retention", but "globally replicating and measuring their impact is difficult due to lack of standardization." | Review; the retention line is the authors' framing in the background | NEW |

**Plain-language conclusion the post can make:** the published evidence on ladders and retention is mostly single-hospital program evaluations; the reviews call for stronger research. Do not quote the 2026 Fritz et al. "$10 million in avoidable turnover" claim (PMID 41875266): it is one system's self-reported figure from an abstract with no method, and fails T2 for this reader anyway. For the cost of one lost nurse, link the existing `/blog/cost-of-losing-a-nurse-rural-hospital` instead of restating a figure (T10).

### 2f. Texas and federal rules

| # | Fact, verbatim | Source | Status |
| --- | --- | --- | --- |
| F17 | The Texas hospital staffing plan must "include policies and procedures that require: (-a-) orientation of nurses and other personnel who provide nursing care to all patient care units to which they are assigned on either a temporary or permanent basis; (-b-) that the orientation of nurses and other personnel and the competency to perform nursing services is documented in accordance with hospital policy; (-c-) that nursing assignments be congruent with documented competency". Citation: 26 TAC 505.41(o)(2)(G)(ii)(VIII). **The words "preceptor" and "ladder" do not appear anywhere in 505.41** (full-text search of the Cornell LII page, 2026-12-07). | https://www.law.cornell.edu/regulations/texas/26-Tex-Admin-Code-SS-505-41 | NEW (the (G) staffing-plan parent is DOSSIER) |
| F18 | Full RN assignment sentence, quote complete: "The RN shall supervise and evaluate the nursing care for each patient and assign the nursing care to other nursing personnel in accordance with the patient's needs and the specialized qualifications and competence of the nursing staff available." 26 TAC 505.41(o)(2)(D). Note the dossier rule: the supervise-and-assign duty is federal (485.635(d)); never call it a Texas addition. | Dossier | DOSSIER |
| F19 | Texas BON standard for every nurse: "Accept only those nursing assignments that take into consideration client safety and that are commensurate with the nurse's educational preparation, experience, knowledge, and physical and emotional ability". 22 TAC 217.11(1)(T). No "preceptor" or "ladder" in 217.11. | https://www.law.cornell.edu/regulations/texas/22-Tex-Admin-Code-SS-217-11 (2026-12-07) | NEW |
| F20 | Texas BON preceptor language exists only for **nursing students in education programs**: "Clinical preceptors may be used to enhance clinical learning experiences after a student has received clinical and didactic instruction in all basic areas of nursing." 22 TAC 215.10(h). It does not govern a hospital's newly hired graduate. | https://www.law.cornell.edu/regulations/texas/22-Tex-Admin-Code-SS-215-10 (2026-12-07) | NEW |
| F21 | AACN 2024 staffing standard (unnumbered on the public page): "Staffing plans and patient assignments support the unique needs of nurses who are new to the unit." Also: "Clinical leaders such as charge nurses, educators and nurse managers are not included in patient assignments, except in rare crisis situations." Adult critical care only; say "one of AACN's 2024 standards". | Dossier, AACN 2024 entry | DOSSIER |
| F22 | Charge is "an assignment, not a separate license or title" (RegisteredNursing.org), and practice varies (rotating vs permanent; quote the dossier's verbatim pair). American Nurse Journal: "Many organizations lack role-specific competency-based orientation, leaving nurses to learn on the job." | Dossier, charge-nurse entries | DOSSIER |

**Texas answer in one sentence (for the H2):** Texas does not require a clinical ladder or name a preceptor for newly hired nurses; its hospital licensing rule requires that nurses be oriented to each unit they work, that orientation and competency be documented, and that assignments match documented competency. Pair with "confirm with your compliance lead" as the dossier does for 505.41.

### 2g. Could not open or verify

- Central Washington Hospital ladder packet PDF on cdn.wsna.org (SERP #7): downloaded, but no PDF text tool on this Mac (no pdftotext, pypdf or poppler). The SERP snippet shows "Level 1 – Clinical Novice • Level 2 – Clinical Colleague • Level 3 – Clinical Mentor • Level 4 – Clinical Leader"; **not verified at source, do not quote.**
- 2023 Magnet Application Manual (paid). See F12.
- PubMed pages (cookie wall); abstracts were read through Europe PMC instead.
- Drenkard K, Swartwout E. Effectiveness of a clinical ladder program. J Nurs Adm 2005 (Scholar cites 127): abstract not retrieved.
- Kaiser NorCal career ladder page: about 80 words of content, no levels or criteria worth citing.
- Intermed 2025/2026 guide PDF: not opened (a clinic group, not a hospital; low value).

---

## 3. Worked example (T30: numbered steps, every starting value stated)

Label in the post: "A made-up unit to show the math, not a real hospital or a customer result."

**Starting values (state all of these before step 1):**

- A 25-bed hospital's medical-surgical unit runs two 12-hour shifts a day, day and night, seven days a week.
- The schedule covers four weeks, which is 28 days.
- A full-time nurse works three 12-hour shifts a week, which is 36 hours (same figure as `12-hour-hospital-shifts-scheduling` and `nurse-on-call-schedule`; T10).
- The hospital's policy: one senior nurse on every shift. "Senior" here means a nurse at the top two levels of the hospital's ladder who can take charge.
- The roster has 6 full-time senior nurses: 2 at the top level who precept new graduates, and 4 more who can take charge.

**Part A: a senior nurse on every shift**

1. Shifts to cover: 28 days × 2 shifts a day = 56 shifts.
2. One senior nurse on each shift means 56 senior-nurse shifts.
3. One full-time senior nurse works 3 shifts a week × 4 weeks = 12 shifts.
4. 56 ÷ 12 = 4.67, so the unit needs at least 5 full-time senior nurses, and only if nobody takes time off. Five nurses work 5 × 12 = 60 shifts: 4 more than the 56 needed.
5. One of the five takes a week of vacation: 60 − 3 = 57 shifts, 1 spare. A second vacation week in the same four weeks: 57 − 3 = 54, so 56 − 54 = 2 shifts with no senior nurse.
6. With all 6 senior nurses: 6 × 12 = 72 shifts, 72 − 56 = 16 spare. Two vacation weeks (6 shifts) still leave 10 spare.

**Part B: one new graduate on orientation**

7. The new graduate works a full-time pattern: 12 shifts in the four weeks. On each of those shifts a top-level preceptor must also be working.
8. The 2 top-level nurses work 2 × 12 = 24 shifts between them, so 12 orientation shifts can fit inside their 24. Every one of the new graduate's shifts has to be one of those 24.
9. If the hospital's policy says the preceptor cannot also be that shift's charge nurse, each of the 12 orientation shifts needs two senior nurses instead of one: 56 + 12 = 68 senior-nurse shifts.
10. The 6 senior nurses work 72 shifts: 72 − 68 = 4 spare. One vacation week (3 shifts) leaves 1 spare. With only 5 senior nurses (60 shifts), the unit is 68 − 60 = 8 senior-nurse shifts short.

**Part C (optional, the ladder's own time): a paid project day off the unit**

11. Suppose the ladder gives each senior nurse one paid 12-hour project day off the unit every four weeks: 6 × 1 = 6 shifts.
12. Without the orientee: 72 − 6 = 66 shifts against 56 needed, 10 spare.
13. With the orientee and separate charge and preceptor: 66 shifts against 68 needed, 2 shifts short.

**Arithmetic re-checked 2026-12-07:** 28×2=56; 3×4=12; 56÷12=4.67; 5×12=60, 60−56=4; 60−3=57, 57−56=1; 57−3=54, 56−54=2; 6×12=72, 72−56=16, 16−6=10; 2×12=24; 56+12=68; 72−68=4, 4−3=1; 68−60=8; 72−6=66, 66−56=10, 68−66=2. All correct.

**Notes for the writer:**

- Put the steps in a table with a "how it is worked out" column (T4 table rule), or as the numbered list above. Never as a paragraph.
- Step 9's "charge cannot also precept" is a **hospital policy choice, not a product rule and not a law.** Offer it as a choice ("If your policy says..."), per T4's "offer the choices" rule.
- The takeaway in plain words: on a unit this size, the difference between "enough senior nurses" and "short" is one or two people, and a single orientee or a ladder's project days can tip it.

---

## 4. Proposed outline

**Title:** Clinical Ladder Levels and How They Shape a Small Hospital's Schedule

**Excerpt idea (no brand, T6):** A clinical ladder sorts nurses into levels for pay and recognition. On a small unit, those same levels decide who can precept, who can take charge, and how many senior nurses you need to cover every shift.

**Key Takeaways (answer the title only, T1):**

- A clinical ladder is a hospital's own path for bedside nurses to move up levels, with recognition and often a bonus or higher pay, without leaving patient care (F2). Programs differ in how many levels they have (F3).
- There is no standard number of levels (F3). The published ladders we read at source use three or four (NYC H+H three; Penn State, ChristianaCare and Monmouth four), and one (ChristianaCare 2012) labels its levels with Benner's stage names without naming Benner (F4, F6, F7, F10). Do not write "many ladders follow Benner": not verified.
- Ladder levels shape the schedule through three needs on every shift: a preceptor for each new nurse on orientation, a nurse who can take charge, and no new nurse working without support.
- On a made-up 25-bed medical-surgical unit, covering 56 shifts in four weeks with a senior nurse on each takes at least 5 full-time senior nurses, and one new graduate on orientation can raise the need to 6.
- Texas does not require a clinical ladder; its hospital rule requires orientation to each unit, documented competency, and assignments that match it (F17).

**H2s (each a standalone query, no "it", nothing after the "?"):**

1. What Is a Clinical Ladder in Nursing? (F1, F2, F3)
2. What Are the Levels of a Nursing Clinical Ladder? (F4, F6, F7, F10; Benner names; "there is no standard number of levels")
3. How Does a Nurse Move Up a Clinical Ladder? (F6 eligibility, F9 points table with precepting and charge as items, portfolio/interview)
4. Do Nurses Get Paid More for Moving Up a Clinical Ladder? (F7, F8, F9; no amounts published; T27 whole-sentence answer)
5. Does Magnet Recognition Require a Clinical Ladder? (F11, F12, F13; approved framing only)
6. Does a Clinical Ladder Help Hospitals Keep Nurses? (F14, F15, F16; scope in plain words; link cost-of-losing-a-nurse)
7. Does Texas Require a Clinical Ladder or a Preceptor for New Nurses? (F17, F19, F20; F18 for the RN assignment duty)
8. How Do Clinical Ladder Levels Affect a Small Hospital's Nurse Schedule? (preceptor, charge, no orientee alone, ICU/ER; ladder time off the unit; F9 "no time", F3 "rarely referenced"; link what-is-a-charge-nurse)
9. How Many Senior Nurses Does a Small Unit Need to Cover Every Shift? (worked example Part A)
10. How Does a New Graduate on Orientation Change the Nurse Schedule? (Part B, optional Part C)
11. How Does SimpleScheduleAI Use Nurse Competency Levels? (product section, section 5 below; T26 and T24 checks)

Then: Our Take box (immediately before What to Do This Week, per CTA standard), **What to Do This Week**, grouped FAQ, Sources.

**Our Take (founder view, draft angle):** keep the ladder and the schedule separate on paper. The ladder decides pay and recognition; the schedule needs only two facts per nurse: who can precept and who can take charge. Write those two lists down and review them when someone moves up the ladder.

**What to Do This Week (draft):**

1. List every nurse on the unit who can precept and every nurse who can take charge. Use your ladder level, your competency checklist, or both.
2. Count the shifts in your next schedule and divide by the shifts one full-time senior nurse works, as in the worked example. Compare the answer with your list.
3. Mark the shifts each orientee works and confirm a preceptor is on every one of them.
4. Put ladder project days, education days and committee time on the schedule as time off the unit, before you fill shifts.
5. Check that your staffing plan's orientation and competency policy matches 26 TAC 505.41 (orientation to each unit, documented competency, assignments that match it), and confirm with your compliance lead.

**FAQ, grouped:**

- *The basics:* What is the difference between a clinical ladder and a career ladder? (Kaiser and ANPD use "career ladder"; say the terms are used for the same kind of program, citing the program pages, or skip if unsourced) / How many levels does a nursing clinical ladder have? / Is a clinical ladder required for every nurse? (SSM "optional"; Penn State "must" criteria to move up only)
- *Pay and Magnet:* Do clinical ladder levels come with a raise? / Does a hospital need a clinical ladder for Magnet?
- *Scheduling:* Can the charge nurse also precept a new graduate on the same shift? (policy choice; AACN line on clinical leaders not taking assignments applies to adult critical care) / How many preceptors does a small unit need for one new graduate?
- *Texas:* Does Texas require a preceptor for new graduate nurses? (No Texas hospital or BON rule we read names one; preceptor rule covers students, F20)

**Internal links (live, checked 2026-12-07):** what-is-a-charge-nurse, nurse-manager-vs-charge-nurse, best-scheduling-software-icu-nurses (competency rules, keep wording consistent), cost-of-losing-a-nurse-rural-hospital, nurse-retention-strategies-rural-hospital, staffing-grid-nursing (505.41 staffing plan), safe-harbor-nursing-texas, fair-nurse-schedule-small-hospital, 12-hour-hospital-shifts-scheduling, how-to-handle-nurse-callouts, nurse-staffing-models. Hubs: /nurse-scheduling-software, /ai-nurse-scheduling, /critical-access-hospital-scheduling.

**Overlap map (link, do not repeat):**

- `what-is-a-charge-nurse` owns the charge role and charge coverage on callouts (31 mentions). Link from H2 8; do not re-explain charge duties.
- `nurse-manager-vs-charge-nurse` owns charge vs manager authority.
- `best-scheduling-software-icu-nurses` already states the competency rules in product voice (lines 209-218); match its wording so the corpus says one thing (T10). Its "a Level 1 nurse on any unit always works beside a Level 5 preceptor" agrees with the product truth below.
- No live post uses "ladder" in the clinical sense (one hit, `how-to-reduce-nurse-overtime`, is an "escalation ladder"). No live post covers orientation scheduling or preceptors beyond the ICU post. The angle is open.
- Do not touch or link from `best-nurse-scheduling-software-critical-access-hospitals` (sprint hold to about 2026-12-30).

---

## 5. Product truth (carry exactly, claim nothing more)

Verified by the main session in the cah-scheduler code 2026-12-07; cross-checked against `docs/seo/product-capability-inventory-2026-08.md` §4.2 (3, 3b to 3e) and the charge line under it. Mode: scheduling engine and callout ranking are BOTH modes; service copy claims the output ("the schedule you approve already..."), never buttons.

**What is real:**

- Each nurse has a competency level from 1 to 5, set with the hospital at onboarding. The levels use the names of Patricia Benner's novice-to-expert stages (dossier wording): 1 Novice/Orientee, 2 Advanced Beginner, 3 Competent, 4 Proficient, 5 Expert.
- A Level 1 nurse must have a Level 5 preceptor on the same shift. The minimum preceptor level is a rule parameter; the default is 5.
- A nurse below Level 2 is not placed on ICU or ER shifts.
- A Level 2 nurse on an ICU or ER shift needs a Level 4 or 5 supervisor on the same shift.
- Every ICU or ER shift gets a Level 4 or 5 nurse. If none is available, the draft says so instead of filling the shift without one (inventory 3d).
- A charge slot goes only to a nurse listed as charge-qualified and at Level 4 or above.
- The callout shortlist shows each candidate's level against the nurse who called out, and ranks by it, but excludes nobody for competency and does not check whether the shift keeps a Level 4 or 5 nurse after the callout (inventory 3e). Claim visibility, never a filter.

**What is NOT real (say so where it matters, T20 and T24):**

- These levels are a competency scale for scheduling, not a clinical ladder program.
- No ladder management: no promotion tracking, no portfolios, no points, no application workflow.
- No pay differentials by level.
- No certification tracking. `certifications` is a bare list that no rule reads.
- The preceptor rule checks that a Level 5 nurse is on the same shift. It does not pair an orientee with one named preceptor across shifts (inventory 3b wording: "a Level 5 preceptor already on the same shift"). See founder question 2.
- No product rule stops the same nurse from being the charge nurse and the preceptor on one shift. Step 9's separation is a hospital policy the post offers as a choice; do not imply the scheduler enforces it.

**Vocabulary (positioning registry, `shortlist-reasons`):** skill match, unit competency, charge-qualified, role. Never "credential match", "credential filtering", "credential tracking" in our voice. Do not write "ladder level" for our levels; write "competency level".

**T24 risk:** any reader checklist that asks "does your scheduler track ladder levels or certifications" is a test we fail. Answer it about ourselves in the product section if it appears.

---

## Founder questions

No interview debriefs exist for this topic, so no interview questions are asked.

**1. (founder view) How should the post describe the relation between a hospital's clinical ladder levels and the scheduler's competency levels?** For example: "Your ladder level is not our level. At onboarding we set each nurse's scheduling level with you, from 1 to 5." Or do you want the post to suggest mapping ladder levels to scheduling levels one to one?

- Why it matters: the reader has a ladder already (or thinks of nurses in ladder terms). If the post blurs the two, a DON will expect the scheduler to manage the ladder, which it does not. If it separates them clearly, the product section is honest and still useful.
- If "I don't know": the post says the scheduler uses its own competency level from 1 to 5, set with the hospital at onboarding, and that it is not a clinical ladder and does not track ladder levels, promotion or pay. No mapping is suggested.

**2. (product) The preceptor rule checks that any Level 5 nurse is on the same shift as a Level 1 nurse. Was it a deliberate choice not to pair a new graduate with one named preceptor across the orientation?**

- Why it matters: many orientation plans pair a new graduate with one preceptor for consistency. A reader will assume "preceptor rule" means that pairing unless the post says otherwise (T24, T26).
- If "I don't know": the post states the rule exactly ("a Level 5 nurse works the same shift") and tells the reader to keep the named-preceptor pairing on their own orientation plan. No reason is given for the design.

**3. (product) Can the same nurse be both the charge nurse and the preceptor on one shift in the scheduler, and can a hospital set a rule that keeps those two jobs on different nurses?**

- Why it matters: the worked example's step 9 turns on this policy. If the scheduler cannot keep them apart, the post must not imply it does.
- If "I don't know": the post presents the separation only as the hospital's policy choice and says the manager checks it on the draft. The product section does not mention it.

**4. (founder view) Why is the default minimum preceptor level 5 rather than 4?** Some published ladders treat precepting as a Level 4 activity (Monmouth lists "Preceptor of new team member" as a Level 4 point item).

- Why it matters: at a small hospital with two Level 5 nurses, a Level 5-only rule ties every orientation shift to those two people (worked example step 8). A reader will want to know whether that is a safety stance and whether it can change.
- If "I don't know": the post says the default is Level 5 and that the level is a rule parameter set with the hospital at onboarding. No reason is given.

**5. (product) When a hospital gives nurses paid ladder project days or education days off the unit, how does the service handle those days today?** For example, recorded as approved leave so no shift is placed on them.

- Why it matters: worked example Part C shows those days can make a small unit short. The reader will ask whether the schedule accounts for them.
- If "I don't know": the post tells the reader to put those days on the schedule as time off before shifts are filled, and makes no claim about how the service records them.

### Founder answers

_(Write his answers here in his words. "I don't know" is valid. Then record `npm run publish-gate clinical-ladder-nursing -- --set founder-questions=ANSWERED --by founder` once the draft file exists.)_

### Founder answers (2026-12-07/08)

- Q1 ladder vs competency levels: founder asked what a ladder level is; after the difference was explained (ladder = career step with education, years, certifications, projects, often pay; our level = what a nurse can safely do on a shift; they can differ), he chose "Start from ladder". Approved line: "If you have a clinical ladder, our team starts from each nurse's ladder level at onboarding, then sets their scheduling level with you, based on what they can safely do on a shift." Founder product thought (not a post claim): "we will have to meet them where they are ... make something which is either the same thing or something similar."
- Q2 named preceptor: founder asked whether new grads really get one specific preceptor. Evidence shown: Akron Children's policy (preceptee scheduled on the primary preceptor's days/shifts); NCSBN/JONA transition study (about half of new grads had one primary preceptor; shift matching listed among stronger preceptor support). He chose "Say it plainly": "The schedule puts a Level 5 nurse on every shift a new nurse works. It does not yet keep a new nurse on one named preceptor's shifts, so check that pairing when you review the draft." (Product gap noted for the scheduler.)
- Q3 charge and preceptor on one nurse: answered from code (cah-scheduler, 2026-12-08): a Level 5 charge nurse can count as the shift's preceptor; no rule keeps the two jobs on different nurses.
- Q4 why Level 5: "Only experts precept." A new nurse learns beside the most experienced nurse; the minimum is a rule parameter each hospital can change at onboarding.
- Q5 ladder or education days off the unit: "Entered as leave." Our team enters them as approved time off, so the schedule does not place that nurse that day.
