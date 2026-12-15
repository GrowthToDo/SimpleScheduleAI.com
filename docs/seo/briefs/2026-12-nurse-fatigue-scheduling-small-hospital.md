# Brief: Nurse Fatigue and the Schedule: What a Small Hospital Can Control

- Slug: `nurse-fatigue-scheduling-small-hospital` (/blog, postType mofu)
- Plan row: `docs/seo/next-15-blogs-2026-11.md` #8. Primary keyword "nurse fatigue", about 260 US searches a month.
- Keyword check 2026-12-15: no collision.
- Reader: nurse manager, DON or administrator at a 25-bed critical access hospital in Texas.
- Research notes, every quote read live on 2026-12-15: session scratchpad `fatigue-research.md`. New facts go into the facts dossier with the draft.

## Split from existing posts (decided before writing)

- `nurse-burnout-scheduling-cah` covers burnout, which is chronic: workload concentration and four scheduling controls in one section. This post covers fatigue, which is acute and cumulative sleep loss, and how to audit one posted schedule for the patterns that cause it. Burnout gets one sentence and a link.
- `12-hour-hospital-shifts-scheduling` lists fatigue risk patterns inside a shift-pattern post. This post owns the numbers behind each check, the evidence for it, and a worked audit. Link to it for the pattern choice.
- `island-shifts-night-nurses-cah` covers island shifts. Link to it; do not repeat it.
- `8-hour-vs-12-hour-nursing-shifts` covers the shift-length choice. Link to it.

## SERP map ("nurse fatigue", DataForSEO live SERP, 2026-12-15)

- Top 10:
  1. ANA position statement
  2. Steven 2024 (PMC)
  3. NSO
  4. Wolters Kluwer
  5. Weinstein 2026 (ScienceDirect, not read: 403)
  6. University of Iowa IPRC
  7. Stevenson University
  8. ECRI
  9. WSNA
  10. Pi 2025 meta-analysis (PMC)
- **Table stakes**, appearing on 3 or more pages:
  - causes in one line (long hours, nights, workload, staffing);
  - errors and patient safety;
  - the link to burnout and turnover;
  - personal countermeasures (naps, caffeine, sleep);
  - "a system problem, not a personal failing";
  - Joint Commission or ANA as the authority.
- **Gaps:**
  - No page gives a rest-between-shifts figure: "11 hours" appears 0 times.
  - "Consecutive" and "overtime" appear 0 to 2 times a page, and "callout" 0 times. No page treats the schedule as the lever.
  - No worked schedule math and no audit of one posted schedule.
  - Small, rural and critical access hospitals are never mentioned.
  - No page covers the thin-roster callout problem, or pairs Texas HSC Chapter 258 with fatigue.
- **Length:** the top 3 run 600 to 2,350 words, and the content pages cluster at 800 to 2,000. Mofu range: 1,500 to 2,500.

## Angle and structure (draft plan)

Answer first: a small hospital cannot control how busy a night gets. It can control five things in the schedule that drive fatigue:

1. hours in a row;
2. rest between shifts;
3. shifts in a row;
4. nights and turns;
5. who absorbs the callouts.

Then show how to check a posted schedule for each, with one illustrative worked audit.

H2 plan:

1. What Is Nurse Fatigue, and Why Does the Schedule Matter? (ANA "not a personal failing"; NIOSH "nonstandard schedules"; Joint Commission SEA 48 "Assess your organization for fatigue-related risks", which names off-shift hours and consecutive shift work)
2. How Much Rest Should a Nurse Get Between Shifts? (11-hour quick-return line, from Vedaa 2016 and Flo 2014; NIOSH "at least 11 hours"; NIOSH quick-change example)
3. How Many 12-Hour Shifts in a Row Is Too Many? (Geiger-Brown 2012 sleep debt, with the reaction-time caveat; NIOSH "two rest days after three consecutive 12-hour shifts")
4. How Many Hours a Week Should a Nurse Work? (Rogers 2004; ANA 40 a week; IOM 12 in 24 and 60 in 7, via NIOSH)
5. Why Do Callouts Cause the Worst Fatigue at a Small Hospital? (NIOSH "Adequate arrangements are in place to cover absentees" and "Overtime will not be added"; Texas Chapter 258 in dossier wording; drowsy driving, Scott 2007)
6. How Do You Audit Your Schedule for Fatigue? (five checks, a worked example on an illustrative 4-week schedule, a table)
7. What Does SimpleScheduleAI Do About Fatigue, and What Does It Not Do? Product truths, code-verified 2026-12-15:
   - The generator enforces at least 10 hours of rest before and after every shift, at most 5 working days in a row (lower if a nurse's preference says so), and at most 60 hours in any rolling 7 days. These are checked across the schedule boundary.
   - The callout shortlist marks a nurse ineligible when covering would leave under 10 hours of rest, shows rest before the shift for each eligible nurse, and flags 4 or more days in a row.
   - Does NOT: balance nights; enforce 12 hours in 24 hours; use an 11-hour rest floor; cap a week at 40 hours.
8. Our Take, What to Do This Week, FAQ, Sources.

## Product facts (code-verified 2026-12-15, cah-scheduler local clone)

- `eligibility.ts`:
  - 5a/5b: 10 hours of rest before and after the shift, hardcoded.
  - Step 6: `maxConsec = Math.min(pref ?? 5, 5)`.
  - Step 7: 60 hours in any rolling 7-day window.
- `callout/escalation.ts:308-340`: a hardcoded 10-hour rest check before and after the shift; rest hours are shown.
- Inventory §4.5: consecutive days are displayed at 4 or more.
- Inventory: night fairness is NOT IMPLEMENTED (`scoring.ts` contains "night" zero times).

## Founder questions

**Q1 (product). Our scheduler never leaves less than 10 hours between a nurse's shifts. That 10 hours is fixed in the code. The studies on "quick returns" use 11 hours as the line, and NIOSH cites "at least 11 hours between two work shifts". Do we keep 10, raise it to 11, or let each hospital choose?**

- Why it matters: a nurse manager reading a fatigue post will compare our floor with the 11-hour figure in the same post. Stating our number and the gap plainly is what makes the post credible.
- If "I don't know": the post says our floor is 10 hours, that it is below the 11-hour line the studies use, and that a hospital wanting 11 should set it as policy and check it by hand.

**Q2 (product). Today the consecutive-day cap is 5, or lower for a nurse whose preference says so. If a hospital asks for a tighter rule for everyone, such as no more than 3 twelve-hour shifts in a row (the NIOSH suggestion), does our team do that today, for example by setting each nurse's preference? Or is it not offered?**

- Why it matters: "how many 12s in a row" is the most practical fatigue question. Readers will want to know whether we can hold their rule.
- If "I don't know": the post states only the code fact (5, or lower per nurse) and makes no claim about a hospital-wide setting.

**Q3 (product). We do not balance night shifts across nurses today, though every shift is marked day or night, so we can send a per-nurse night count on request. Is night balancing planned? Or should the post say only "we don't do it today", as we did with forecasting?**

- Why it matters: nights are a fatigue driver, and the post will say what we do not do.
- If "I don't know": the post says we do not balance nights today and can send a per-nurse night count on request.

## Founder answers (2026-12-15, verbatim)

1. "While we use 10, we can change it to 11 any time based on hospital. We can write that we can fix the resting hours based on hospital's need"
2. "Shifts in a row- We can do that, if required"
3. "We try to meet the preference, and then only assign rest night shifts to nurses"

How each is applied, checked against the code:

- Q1: The rest-hours rule takes a `minRestHours` parameter (`rules/rest-hours.ts:17`, editable in rule settings). The generator's own eligibility check is fixed at 10 hours. So: "Our default is 10 hours. If your hospital's policy is 11 hours or more, we set your rest rule to that, and every draft is checked against it before you see it." Never write that the AI builds to 11 on its own.
- Q2: The per-nurse `maxConsecutiveDays` preference lowers the cap (`eligibility.ts` step 6). So: "If your hospital wants no more than three 12-hour shifts in a row, we can set that limit for your nurses."
- Q3: The preferred shift type is a soft preference (`scoring.ts`, preference mismatch penalty). Nights left over are assigned with no per-nurse night count. So: "The AI first tries to give night shifts to nurses who prefer nights. It does not keep a running count of nights per nurse, so it does not balance the remaining nights evenly. We can send a per-nurse night count on request."
