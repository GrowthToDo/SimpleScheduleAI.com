# Fact audit of the April 2026 bulk-import posts (2026-12-10)

The 2026-04-01 bulk import (commit e6d79cdd) added 44 posts. 24 are deleted; the 20 still live
were never fully fact-checked: their manifest `factCheck` rows were backfilled ("no-fact-changes")
or covered only changed lines. Found after an outside agent spotted 36 + 6 written as 48 in
`12-hour-hospital-shifts-scheduling` (fixed 5c46dbaa with the 8-and-80 "written agreement" error).

Method: five fact-check agents, four posts each, read-only, primary sources fetched 2026-12-10.
**Agent findings are hypotheses.** Verified by the main session so far (command named):

- 42 CFR 485.635 has no staffing, schedule or audit-trail language (Cornell text, word counts 0);
  the on-duty rule is 485.631(a)(5); staffing sufficiency is 485.631(a)(3).
- Scheduler: certifications "not consulted by any rule"; callout score has no fairness or
  certification term (`escalation.ts` formula); generation deterministic; minimum rest 10 hours
  (product-capability-inventory lines 517, 595, 209, 363, section 4.5).
- Labor Code 62.151 excludes FLSA-covered persons (facts-dossier line 307/367).
- Pricing $1,000 / $1,500 (src/pages/pricing.astro).
- nurse-scheduling-software-vs-excel renders literal `[§485.635](http` and `[FLSA](http` on the
  live page (curl count 1 each).
- Arithmetic items confirmed against post text: templates L27 ($20k-30k at 52 weeks), Excel L167
  (50 weeks), 12-hour L144 (28 nurse-shifts) and L352 (7 PM Friday), small-hospitals L173 (ROI),
  Excel L141 (agency 2-3x), AI post L98 (per cycle).

Every other line below is still an agent finding: re-check each before editing.

Clean: `what-is-nursing-overtime`, `home-health-care-scheduling-vs-hospital`.

## Fix status

- Fixed 2026-12-10 (cc4a72ac): nurse-scheduling-software-vs-excel, nursing-scheduling-software-ai.
- Fixed 2026-12-11: healthcare-staffing-software-small-hospitals, hospital-staffing-software-features-cah,
  medical-scheduling-software-buyer-guide, free-nurse-schedule-templates,
  what-is-a-critical-access-hospital (CFR 485.606/.610/.620, 482.23(b)(1), RHIhub 101% + sequestration).
  nursing-scheduling-software-ai callout timing re-attributed to "our estimate from nurse manager
  interviews" (the time-breakdown post frames the figures as a model). Each passed fact-check and
  proofread agents (four rounds); verdicts in `.publish/`.
- Fixed 2026-12-11 (Batch B): what-is-a-nurse-manager (BLS May 2025, 4-week cycle),
  what-is-clinical-scheduling (1,386 CAHs Oct 2026 via RHIhub, holiday wording, volume claims),
  what-is-per-diem-nursing (ANA per diem vs PRN distinction, no "paid by the day", no 20-30%, NLC).
  Facts dossier updated (BLS May 2025, CAH count, 482.23(b)(1)).
- Fixed 2026-12-11 (Batch D, Excel post done in batch 1): what-is-nurse-rostering (485.631(a)(5)
  for on-duty, Shift Admin removed, volume claims), nurse-rostering-vs-scheduling-software
  (485.608(d) for licensure, hard qualification rules named, 8-10 nurse threshold removed),
  nurse-schedule-generator (40-hour week, competency not certification, registry shortlist wording).
- Fixed 2026-12-11 (Batch A): texas-nursing-overtime-compliance-cah (Labor Code §62.151 / §61.003
  scope, HSC 258 "extra hours or extra days" and the good-faith-effort exception, 485.608(d)
  licensure, 485.631(a)(3), Appendix W wording, 29 CFR 516.5 retention, no CMS schedule-retention
  rule), 12-hour-hospital-shifts-scheduling (coverage and weekend arithmetic, Rogers 2004 + current
  ANA fatigue statement, 36-hour guard consistent, fatigue limits as coded: 10 h rest and 60 h
  fixed, consecutive-day cap per nurse), night-shift-nurse-schedule-coverage (485.631(a)(5) added,
  485.635(d)(1) "provide or assign", CARE "all medical staff", shortlist wording, nights not
  balanced, volume and "more reliable" claims removed).
- Fixed 2026-12-12 (Batch E; free-nurse-schedule-templates was done in batches 2-3):
  healthcare-workforce-management-cah (485.635(d) provide or assign + PA supervision, 485.618 for
  24-hour emergency, 1,386 CAHs Oct 2026, 8-12 h credited to our interviews, no "real time" or
  credential audit trail, first schedule inside two weeks, EHR FAQ now names MEDITECH and TruBridge
  workforce modules, volume and duration claims removed), free-nurse-scheduling-software (FS#54
  title, Connecteam HIPAA account is a paid add-on).
- Fixed 2026-12-12 (found while fixing): agency-last shortlist claims in what-is-a-float-pool-nurse,
  what-is-nursing-overtime, qgenda-vs-shiftwizard-vs-simplescheduleai, prn-pool-critical-access-hospital
  and what-is-nursegrid-manager (now "agency flagged as a last resort"); §485.635 staffing-record
  claims replaced with Appendix W wording in m7-health-vs-simplescheduleai,
  managed-service-vs-scheduling-software, qgenda-vs-shiftwizard-vs-simplescheduleai and
  nurse-scheduling-no-it-department-rural-hospital; time-breakdown "filtered by certification";
  Fact Sheet #54 titles in the three remaining posts. december-nurse-callout-surge-cah,
  prn-pool L85, how-to-handle-nurse-callouts and mandatory-nurse-overtime-by-state give the reader a
  call order to follow, which is advice, not a product claim; left as is.
- Still open: src/pages/product.astro caption and the live v4e product video narration say "Nurses
  without overtime first, agency last". Founder ruling 2026-12-12: the ranker is wrong, not the
  copy; escalation.ts is being changed to keep agency last (as find-candidates.ts already does). Once
  that ships, the video and caption are true as they stand, and the five posts fixed on 2026-12-12
  ("agency flagged as a last resort") may go back to "agency last" after a code check.

## Batch C (software buyers) — 23 WRONG / 23 UNSUPPORTED
Cross-cutting: (1) "CMS 485.635 requires staffing records/audit trail" FALSE (485.635 has no staffing-record language; on-duty rule = 485.631(a)(5)). (2) SSAI callout shortlist "certification match / fairness history" FALSE (inventory 4.5/4.6). (3) "30-60 min per callout" vs interview canon "45 min at best, 2-3 h when 4-5 called".
- nursing-scheduling-software-ai: table "Manager time per cycle" 8-12h is weekly (L97-101); L52 4-6h is Excel build not software, "20-30 min review" vs 1-2h/wk; ML/"learns" claims L152/L184/L192 (engine deterministic); L78 "calibration 2-4 weeks" vs 3-5 business days + 2 weeks, also L204; callout 4 criteria L64/L196; L146 certifications; L72 underclaims (Level1 needs Level5); L64/L111/L196 30-60 min; L112 15-30 min unsourced; L136 "premium tiers"; L134/137 "CMS audit trail" row; L156 pilot; L200 API Healthcare = symplr.
- medical-scheduling-software-buyer-guide: L46 "CMS staffing ratios" + link; L98-99 CMS audit trail; L198 source label/link; L186 first schedule 3-5 business days (should be inside 2 weeks); L178 SSAI price "closer to self-serve" wrong ($1,000/$1,500); L182 payroll export (no payroll integration; Excel file); L178 $2-15/nurse; L178/L73 enterprise $50k / six figures (dossier bans); L55 Aladtec/SmartLinx fit + 3-6 wk; L124 enterprise <100 beds; L71/L138/L151 4-6 h/wk self-serve; L186 3-6 wk / 5-10 h; L59/L73 API Healthcare; L63 ShiftMed/Clipboard not in dossier; L67 "3 to 5 day setup".
- hospital-staffing-software-features-cah: L58 485.635 staffing records (+source [2] L200); L54/L88 certification+fairness; L56/L125 nights/callout absorption tracked per nurse (not claimable); L24/L42/L129/L151 "CMS audit trail"/survey-ready; L106/L112/L142 enterprise cells contradicted by UKG dossier; L70 "15 to 25 person"; L194 impl fees.
- healthcare-staffing-software-small-hospitals: L83 485.635 records; L39 485.635 continuous coverage -> 485.631(a)(5); L79 FLSA 40h incomplete for hospitals (207(j)); L173 ROI math: $9-15k savings does not exceed SSAI $12-18k/yr; excerpt/KT/L81/L147/L156 certification-matched callout; L126 "CMS Compliance: Yes built-in"; L81 30-60 / 10-15 min; L109-113/L177 Aladtec/SmartLinx 2-4 wk, IT minimal; L85/L39 "CAHs do not have float pools"; L135 4-6 h/wk; L102 API Healthcare.

## Batch B (definitions) — 8 WRONG / 12 UNSUPPORTED
- what-is-a-critical-access-hospital: L40 necessary provider as current requirement (closed pre-2006; state CAH designation + Flex state); L94/L115 nurse-on-duty "specific to CAHs" (482.23(b)(1) stricter for standard hospitals); L21/L26/L76/L112 "15 miles by secondary road in mountainous terrain" + "at least 35" (two separate cases; "more than"); L42 101% link to CMS page doesn't say it -> RHIhub (+2% sequestration); L21/25/71/112 25 beds incl swing beds, "96 hours or less"; L94 cost-based margin logic; L98 "10 to 20 nurses"; L100 "CMS staffing rules" product overclaim.
- what-is-a-nurse-manager: BLS May 2024 -> May 2025 ($123,860; RN $97,550) L79/L95/L97; L44 "4-6 week cycle" -> 4-week.
- what-is-clinical-scheduling: L128 holidays per-nurse running count (only weekends carry over); L114/L45 volume; L130 "most manager hours"; L110/L174 1,388 July -> 1,386 Oct 2026.
- what-is-per-diem-nursing: per diem = PRN (ANA distinguishes) L21/L27/L46-48; "paid by the day" L27/L48/L105; "20-30%" premium unsourced L26/54/111/137/163; L54 ANA paraphrase; L166 license per state (NLC); L21/L81/L169 volume/outcome.
- Dossier stale: BLS wages, CAH count 1,388; add 482.23(b)(1).
Source extracts: scratchpad/fcB/

## Batch E (free/misc) — 8 WRONG / 17 UNSUPPORTED
- free-nurse-schedule-templates: L27 $20k-30k math (52 wk = $20,800-$31,200); L45 ACLS/PALS "compliance problem" (no CoP); L104 + KT L23 surveyor expects alternatives/approval trail (no rule; own post L138 says none); L124 our template "pre-filled for 25-bed, weekend rotation tracking" WRONG vs resource page; L146 "rotation and certification fields" WRONG; L116/KT L25 WhenToWork/Deputy templates -> When I Work + Smartsheet; L118 TORCH templates unfound; L114 AACN/AONL templates unfound; L102 30-60 min; L134 agency 2-3x; L138 "should take two" + uncredited 8-12h; L92 12-hour most common (soften or Stimpfel 2012 cite); L144 "significant improvement in schedule quality" (no customers).
- healthcare-workforce-management-cah: L50 485.635 "24-hour emergency" (that's 485.618(a)) + PA allowance; L220 "real time" overtime tracking (scheduled hours only); L210/L141/L153 "staffing and credential audit trail" built-in (no credential tracking); L180 "Days to two weeks" (canon); L258 EHR modules not for scheduling (MEDITECH/TruBridge do have) ; L29/L155 "most CAH WFM initiatives stall"; L147 "most unplanned overtime"; L76/L87/L178 3-6 months; L87/L161 60-80 staff; L99 2-4 nurses/shift; L52 1,350 -> 1,386 Oct 2026; L20 uncredited hours.
- free-nurse-scheduling-software: L212 FS#54 title ("Calculating Overtime Pay"); L64 Connecteam HIPAA account.
- home-health-care-scheduling-vs-hospital: clean.

## Batch D (rostering) — 13 WRONG / 15 UNSUPPORTED
- nurse-scheduling-software-vs-excel (worst): L94 485.635 staffing minimums (-> 485.631(a)(5)); L69/L44 "CMS 485.635 audit trail" (row label renders literal markdown live!); L141 agency 2-3x + 10 shifts $8-12k (NSI 2026: $91.23 vs $59.46 -> ~$381/12h shift, ~$3,800/10); L167 50 weeks -> 52; L102 "conservative, doesn't include callouts" contradicts canon (callouts 4-6 of 8-12h); excerpt L8 "often exceeds $26,000"; KT L26/L29 unlabelled $; L106 "consistently larger"; L60 30-45 min phone tree; L131 two-week handoff; L188 setup 1-2 weeks; L182 "most CAHs do / parallel 2-4 wk"; L185 payroll export; credential expiry implied L44/46/74-76/94 (add disclaimer after L149); L149 "real time"; L147 "managed scheduling service" self-label; L123 FLSA link renders as literal markdown inside <a>.
- what-is-nurse-rostering: KT L27 485.635(d) "RN coverage" overstates; L86 Shift Admin = provider scheduling; L70/L89 volume; L42 10-20 nursing staff.
- nurse-rostering-vs-scheduling-software: L53 485.631 "staff qualified" (-> 485.608(d)); L173 "rules that block = charge + ICU" (13 hard rules; say "qualification rules", ICU/ER); L209 8-10 nurses threshold.
- nurse-schedule-generator: L95-98 "Matches credentials: Yes" -> unit competency + charge yes, cert expiry no; L166 shortlist "rotation fairness" -> registry wording; L92 40-hour weekly; L138/L49 volume.

## Batch A (overtime) — 7 WRONG / 17 UNSUPPORTED
- texas-nursing-overtime-compliance-cah: Labor Code Ch. 62 framed as a framework governing nurse pay (L23/L29/L84-92/table L123-125/Source 3) — 62.151 excludes FLSA-covered; wage payment is Ch. 61 Payday Law (private hospitals only, 61.003); L34/L313-315 "CMS best practice" 5-year retention (none); L243-245 agency assurance "not sufficient for CMS"; L191-194 + KT L32 "must confirm credential currency"; L277/L306-308 "common survey finding"; L250 "managed service" self-label; L253 "TWC audit".
- what-is-nursing-overtime: clean.
- 12-hour-hospital-shifts-scheduling (outside the fixed FLSA passages): L350-352 36-hour gap lands 7 PM Friday (a night start) -> 7 AM Saturday; L152-155 weekend 3-4 each math; L142-147 28 / 42 nurse-shifts math; L230 485.635 staffing adequacy -> 485.631(a)(3); L294-296 product "3 consecutive / night-to-day window" flags (actual: 5 days, 10 h rest, 60 h/7 days); L187-189 medication-error claim uncited (Rogers 2004: >12.5 h); L189-191 ANA fatigue link wrong page; L227-228 "most 25-bed 2-3 RNs" floor; L24 "improve schedule satisfaction" vs Stimpfel 2012; L26/L163 volume; L289/L323 draft names + "managed service"; L212 24 h vs 36 h guard; L242 "2 weekend shifts" -> 1 to 2; L83-92 template defaults UNVERIFIED.
- night-shift-nurse-schedule-coverage: L25/L174 "provide or supervise" under 485.635(d)(1) (supervise is (d)(2), PA allowed); add 485.631(a)(5); L133 shortlist "night-eligible" (no such attribute); L121 per-nurse night tracking next to SSAI section; L56 NIOSH paraphrase; L74/L98/L182 permanent nights "more reliable"; volume "most CAHs" L26/28/54/62/103/113/178/182; L46 CARE "every staff member" -> all medical staff.

## Found while fixing (2026-12-10), outside the April set

- Six more live posts rendered a markdown link as raw text inside an HTML block (aladtec-vs-managed-service, best-nurse-scheduling-software-2026, m7-health-vs-simplescheduleai, managed-service-vs-scheduling-software, onshift-alternatives, shiftwizard-vs-managed-service). Fixed to `<a>` tags; check-blog now fails this (rule 1b).
- m7-health-vs-simplescheduleai and managed-service-vs-scheduling-software carry the same "CMS §485.635 documentation" misattribution (485.635 has no staffing-record language). Not yet fixed.
- "Agency always last" on the callout shortlist is not what the callout ranker does (`src/lib/callout/escalation.ts` sorts eligible/ineligible, then straight-time before overtime, then score; agency gets the lowest source bonus and a "last resort" caution but a straight-time agency nurse can outrank an overtime staff nurse). Only the coverage-request ranker (`find-candidates.ts`) keeps agency last. Found 2026-12-11 by grep "agency always last|agency last|agency comes last|agency at the bottom" in: december-nurse-callout-surge-cah, qgenda-vs-shiftwizard-vs-simplescheduleai, prn-pool-critical-access-hospital, what-is-a-float-pool-nurse, what-is-nursing-overtime, what-is-nursegrid-manager, src/pages/product.astro. Each hit still needs reading in context. Not yet fixed.
- nurse-manager-scheduling-time-breakdown L113: "filtered by overtime status, certification, and availability" — certifications are not consulted by any rule (inventory §6.5). Not yet fixed.
- Fact Sheet #54 cited as "The Health Care Industry and Hours Worked" (the real title is "The Health Care Industry and Calculating Overtime Pay") in can-microsoft-copilot-generate-nurse-schedule, nurse-scheduling-metrics-small-hospital and nurse-scheduling-no-it-department-rural-hospital. Fixed in free-nurse-scheduling-software (Batch E); the other three not yet fixed.
