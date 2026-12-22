# Float pool nurse: research brief for existing-page improvement
**22 December 2026 | Week of 21 December | Status: research, pending specific editing plan approval / founder input.** No live content edited or published. Target: `src/data/post/what-is-a-float-pool-nurse.md`. Adjacent article: `src/data/post/float-pool-nursing-small-hospitals.md`.

## Decision to make

Improve the existing TOFU definition article, keeping the existing URL, primary keyword, and initially the title/description stable. Keep the operational MOFU sibling as the place for decisions about float staffing in small hospitals. The important correction is that bed count alone does not preclude float roles; some Critical Access Hospitals use cross-department or shared float resources. Ask founder whether the sibling's absolute claim should receive a separate factual correction (not a second SEO experiment). No merger or redirect on present evidence.

## Current data and method

Desk GET `/api/page?path=<page>`, 22 Dec 2026; finalized Google Web period 22 Nov–19 Dec. Worldwide page totals, not US totals or query-specific rankings:

| Page | Impressions | Clicks | Avg position | Indexed | In-text inbound |
|---|---:|---:|---:|---|---:|
| what-is-a-float-pool-nurse | 650 | 1 | 8.5 | Yes, last crawl 3 Nov | 4 |
| float-pool-nursing-small-hospitals | 22 | 0 reported | 7.5 | Yes, last crawl 19 Oct | 10 |

Definition page grew 64.1% on the Desk, Bing impressions 61. It is not a demonstrated ranking loss. Target-keyword position is unavailable in Desk; aggregate position is not the primary term's rank. Only one named query was returned in latest 28 days (patient access float position definition, 1 impression at 16; not the clinical topic). The 650 impressions cannot be attributed to that query; query rows omit anonymous/other rows. No CTR causality or buyer-intent claim.

Direct GSC (property https://simplescheduleai.com/; WEB, final, row_limit=1000, dimensions query,page; filters country equals usa and query contains float). Two 28-day windows 22 Nov–19 Dec and 25 Oct–21 Nov, plus 90 days 21 Sep–19 Dec. Current window query for definition article: 1 impression on patient access query. Previous window: "what is a float pool nurse and how do hospital float pools operate?" definition article 2 impressions at 22. In the 90-day sample, that exact query was shared: definition 2 impressions at 22, operational sibling 3 at 5.7. Operational sibling also got "float pool hospital" (2 impressions at 22) and a rural allied-health hybrid staffing question (1 at 3). No other shared query among returned rows (US, float filter). Worldwide page-filtered query/page pulls for 90 days found the same overlap. Too small to diagnose damaging cannibalization, and not proof of zero hidden overlap. Exact query "float nurse" did not appear in the returned sample. Historical plan's 720 searches/mo and 19 at position 49 are NOT a current verified volume or position. No paid search data was pulled. Desk eligibility both eligible; definition touched 12 Dec (3 lines) and 22 Dec (4 lines). Manifest status from `npm run publish-gate what-is-a-float-pool-nurse -- --status`: existing manifest rows stale following edits; founder questions TODO. Not cleared for publication.

`npm run keyword-check -- "float nurse"`: heavy overlap with existing definition article. `npm run keyword-check -- "float pool nurse"`: exact collision with target; update target, no new article. Registry entries: definition "float pool nurse"; operational "float pool nursing"; registry states they were deliberately split Sept 3, 2026 into definition and operational intent. Keep that architecture; contextual cross-links already exist target -> operational sibling; verify reverse direction and anchors rather than duplicate.

## Search landscape (free public result sample, 22 Dec; not a US geo-controlled ranking or AI Overview/PAA capture)

Discovery query: float nurse / what is a float pool nurse / duties pay PRN. Representative public results, not their claimed Google rank: Medical Solutions, Aspen University, Rasmussen University, Maryland Nurses Association jobs, Nursing Wiki/NurseRecruiter, LOL Nurse, Incredible Health, Nomad Health, employer listings at BJC and Mercy. The separate hospital staffing query surfaces Nursa's facility guide and employer programs. Common sections: role definition; daily duties/where assignments happen; qualifications/orientation; pros/cons; pay/terms/PRN versus travel; practical safety questions. Strong career-intent component. Do not pretend searches for float nurse are purchasing-intent. Public search did not supply a verified live Google PAA or AI Overview panel; no paid DataForSEO request authorized.

| Representative | Clarity | Depth | Utility | Presentation |
|---|---|---|---|---|
| [Medical Solutions](https://www.medicalsolutions.com/blog/clinician/what-is-a-float-nurse-a-guide-to-float-pool-nursing/) | Strong distinctions between float, staff who sometimes float, system float, travel/PRN | Strong on eligibility/orientation | Good for career choice | FAQ; article body fetch returned 403 for word count, search copy accessible |
| [Aspen](https://www.aspen.edu/altitude/float-pool/) | Clear role explainer | Career development and salary, references jobs-site pay | Adequate for job seekers, not a manager's staffing decision | Scannable headings, approx 2,150 words in main/article container |
| [Rasmussen](https://www.rasmussen.edu/degrees/nursing/blog/float-pool-nurse-pros-and-cons/) | Clear roving RN explanation | Pros and cons, qualifications | Useful career comparisons | Scannable sections, approx 1,813 words in main/article container |

Length sanity: two fetched containers ~1,800–2,150 words (may include adjacent content); third 403 not estimated by inventing. Current source wc includes HTML and markdown; not a length target. House clarity first. The existing article already covers duties, comparison, pay, safety, small hospitals, how the product works and FAQ. Avoid padding a career guide with generic sections. Differentiation: named real rural examples, exact employment arrangements, manager-grade responsibility/coverage illustration rather than national pay guesses, and a clean link to the operations sibling. Other resources have generic or larger-hospital examples; no claim that none have rural examples.

## Verified source additions (pending dossier documentation when draft approved)

- [Martin County Hospital District about](https://www.martincountyhospital.org/about/): 18-bed Critical Access Hospital opened 2012. [Official careers](https://www.martincountyhospital.org/careers/) links its Paylocity portal. [Employer job listing, JobID 4487826](https://recruiting.paylocity.com/recruiting/jobs/Details/4487826/Martin-County-Hospital-District/Float-Pool-Registered-Nurse---Full-Time) fetched 200 on Dec 22; recruiting list previously returned Sept 9; job detail-page JobPosting JSON-LD datePosted is Sept 14, 2026. Public copy uses September 2026 to avoid conflating the dates. Float Pool Registered Nurse, full-time, covers open shifts in patient care departments day/night and minimum 36 work hours per week. Job posting demonstrates advertised role, NOT an observed outcome or proof of pool headcount. Not a customer. Do not claim hired or shift coverage guaranteed.
- [WakeMed](https://www.wakemed.org/careers/nursing-careers/float-pool-and-contract-positions), re-read Dec 22: six float options, two separate contract options. Option 1 $47.25 plus shift differentials, minimum availability 32 hours/mo, supplemental; Option 5 full-time med/surg/tele $52/hr plus shift differentials, 72–80 hours/pay period per page. These are employer examples, not national salary, not evidence of float differential. Option 6 field availability blank on Dec22 (do not repeat prior dossier value). Source stipulates experience and orientation. Keep approved wording or paraphrase.
- [Southern Illinois Healthcare float pool FAQs](https://www.sih.net/careers/nursing-careers/system-rn-float-pool/float-pool-faqs): different floating/PRN arrangements, competency sign-off and system staffing assignment examples. Dated references to 2022 requisitions mean do not present as newly verified current hiring terms; use structural example only if needed.
- [Hedrick Medical Center, Saint Luke's](https://www.saintlukeskc.org/locations/hedrick-medical-center): 25-bed CAH with ICU, ED, maternity and surgery; corroborates that 25 beds do not mean one nursing function. Employer search result for ICU float explicitly includes Hedrick, but Workday detail page not text-readable in web tool; public Martin County posting is stronger primary evidence.
- Existing dossier NYSNA/Borgatti sources: no unsourced safety numerical claim; distinguish 2018 NYSNA position from 2004 Joint Commission data; New York association is not a Texas or national legal mandate; mentor/lighter load recommendation applies to unanticipated emergency floating. Do not overstate that all float hires can work any unit. Avoid national pay estimates, and do not make "usual" clinical or prevalence claims without a primary source.

## Proposed on-page checklist and test

1. Definition first: use both float nurse and float pool nurse naturally. Explain temporarily moving a home-unit nurse vs an employee specifically assigned to the float pool, and dedicated pool vs cross-training. No guaranteed schedule/hours assumption. Lead with clear answer when H2 asks question.
2. Fix excerpt, key takeaways, small-hospital section and FAQ: remove "a 25-bed hospital has one floor" and "almost never" unsupported prevalence assertion. Named employer example, clearly bounded illustrative case. Review whole file for repetitions.
3. Comparison table: employment, unit assignment, role and hours are different dimensions; avoid universal contracted-hours/agency-only claim and validate each cell. Preserve the per diem nursing link.
4. Pay section: actual WakeMed postings at different terms, clearly dated, no inferred premium; short direct answer. Explain shift differential vs applicable employment terms.
5. Practical illustrative decision: a qualified float RN scheduled and available, an existing nurse whose move would leave original unit short, and a nurse not cleared for target unit. Show conditional examples and manager approval; no universal safe staffing ratios, no assertion that software assesses competence or automatically contacts the nurse. Product mode vs service mode, current 1.28 code-checked documentation; nurse manager retains communication/final decision.
6. Retain contextual pillar links and existing cross-link; link to the relevant sibling by name. No second page edit unless founder authorizes separately; existing inbound 4 meets minimum. Do not add duplicate links or force links into held pages.
7. Re-read full target, same-type reference posts (charge nurse, nurse manager vs charge nurse, staffing relief factor), founder feedback, mechanical/links gate, judgment/fact and cold read, verify diff and actual body word counts/source links; no publish until founder instructs. Fresh draft review gated; preserve title/URL initially to limit variables.
8. Measure 28 finalized days after actual publication (+ data lag); record the date in Desk only after approved release. Check US exact query/page pairs and page impressions/clicks, Bing, and Google AI surfaces separately. Compare both pages, not CTR alone. Small volumes and anonymized query rows mean no causal verdict without adequate data; no overlapping SEO experiments. No live changes, indexing request, or paid check now.

### Title options (keep existing during content test)

1. Current: What Is a Float Pool Nurse? Role, Pay, and How Floating Works
2. What Is a Float Pool Nurse? Duties, Pay, and Unit Assignments
3. What Does a Float Nurse Do? Duties, Pay, and Eligibility
4. Float Pool Nurse vs PRN Nurse: How Hospital Floating Works
5. Float Pool Nurse: How Hospitals Assign Nurses Across Units

Keep 1: primary keyword and relevant pay/role topics already present. 2 could make duties slightly more explicit later. 3 weaker exact primary phrase; 4 overweights comparison relative to definition; 5 overly staffing-oriented given the definition page intent.

## Founder questions

1. **Founder view:** What misconception about moving nurses between units have you encountered as a hospital operations leader? Why: operational credibility and an authentic hook. If unknown/waived, use the named employer example, not an invented anecdote.
2. **Founder view:** What would you check before allowing a nurse to float between two units? Why: actionable manager example, not a US legal statement. If unknown/waived, use employer's documented orientation/competency conditions and labeled hypothetical.
3. **Founder view:** For small hospitals, would you try a dedicated float role or cross-training existing staff first, and why? Why: clarify when the options fit, without generalizing what all CAHs do. If unknown/waived, use public evidence and conditional decision criteria.

No interview debrief substantiating these specific questions was found in the website docs; no claim about what US interviewees told the founder. Ask permission separately before changing operational sibling. Record founder answers in their words or WAIVED if explicitly skipped.
## Founder answers (22 December 2026, supplied by Pradeep)

1. "I don't know much."
2. "I would say there are two type of float nurses. One are dedicated float pool. So they don't have a home unit and they can be used in any unit where they are required. But then there are few unit-based nurses who are eligible for float, for them to go to other unit, their home unit should not have any requirement of nurse. They should have excess nurse. Then only the float nurse will be released and they can go and work on other units. That's how it works."
3. "Generally float nurses are difficult to have in critical access hospitals or small hospitals because they have very tight budget. So the number of staff they have on roll is as much as required only. They don't keep extra float nurses. So cross training is definitely something that they would prefer. I would assume."

Founder approved a localhost-only draft of this article for review and Claude feedback. Initial scope was this article only; founder later approved correction of the related operational sibling after Claude review. The draft should treat the founder's budget preference as operational judgment, not measured prevalence. No live edit or release approved.

## Editorial review follow-up

Independent cold-read, proofread and primary-source fact-check prompted revisions: clarified home-unit release checks before contacting a replacement, added a verified Northwestern Medicine $5/hour eligible float differential example, qualified the advertised CAH job as recruitment only, shortened the NYSNA safety section, and distinguished paid position hours from incremental headcount. Link checker flagged the verified Paylocity employer link 404 on HEAD, but GET returned 200 with the actual job text and 36-hour detail, independently confirmed twice. Do not mark the network gate green until the HEAD-only false positive is resolved or a valid approved handling is established. Original title and canonical retained; the excerpt was corrected because its old assertion was unsupported. Local preview only.

## Claude feedback and founder approval for local revision (2026-12-22)

Preserve float nurse and float RN synonyms, merge float release rule into dedicated/unit comparison, emphasize tight budgets, include a 12-shift/5-gap/7-other-shift worked example, restore specific code-verified ranking and regular-unit preference, strengthen written eligibility list, remove duplicate FAQs and simplify research language. User approved both local posts and Codex AGENTS reading/removal audit. No Safe Harbor mention outside dedicated article (existing founder ruling). No production deployment or other posts. Check exact US query pairs, page totals and citations after 28 finalized days + lag; use actual deployment date as baseline. Title unchanged for definition; sibling title changes solely to correct false premise, not another SEO experiment.
