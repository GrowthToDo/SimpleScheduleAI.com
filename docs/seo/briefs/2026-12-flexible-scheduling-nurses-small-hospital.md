# Brief: Flexible Scheduling for Nurses: What a Small Hospital Can Offer

- Slug: `flexible-scheduling-nurses-small-hospital` (/blog, postType mofu)
- Plan row: `docs/seo/next-15-blogs-2026-11.md` #9. Primary keyword "flexible scheduling for nurses", 170 US searches a month (figure from the plan).
- Keyword check 2026-12-21: no exact collision. One word-overlap warning with `cyclical-scheduling-vs-self-scheduling-small-hospital` ("self scheduling for nurses"); see the split below.
- Search Console, 2026-09-18 to 2026-12-18, queries containing "flexib": 11 rows, 1 to 5 impressions each. No page of ours shows for the target search.
- Reader: nurse manager, DON or administrator at a 25-bed critical access hospital in Texas.
- Plan caveat, binding: nurses have no logins in the service, so flexibility is what the manager offers. No self-service claims.
- Every quote below was read at its source on 2026-12-21.

## Split from existing posts (decided before writing)

- `cyclical-scheduling-vs-self-scheduling-small-hospital` compares two ways of building the schedule. This post gives self-scheduling one row and a link.
- `self-scheduling-problems-critical-access-hospital` and `self-scheduling-manager-workload-trap` cover how self-scheduling fails. Link only.
- `fair-nurse-schedule-small-hospital` owns the weekend count. This post reuses its example roster and its "one exemption costs about 4 shifts" figure, then adds what it does not have: the second, third and fourth exemption, and the cost of reduced hours.
- `nurse-retention-strategies-rural-hospital` covers retention levers. `what-is-a-baylor-shift` covers weekend crews. `prn-pool-critical-access-hospital` covers PRN. `8-hour-vs-12-hour-nursing-shifts` covers shift length. One line and a link each.
- This post owns: the list of flexible arrangements a manager can offer, and what each one costs the rest of the schedule.

## SERP map ("flexible scheduling for nurses", WebSearch, 2026-12-21; no paid SERP call was made)

- Pages read: Cleveland Clinic Consult QD (2023), Health Canada retention toolkit (2024), the NYU nurse study (CDC Stacks copy) and its press page, Mercy newsroom (2026), AACN on Mercy (2024), ShiftMed (2025, a vendor). Indeed was seen in results. Apploi and Becker's refused the fetch.
- **Table stakes** (3 or more pages): self-scheduling, part-time and per diem, shift swaps, varied shift lengths, a float pool, the retention and work-life case, technology.
- **Gaps:** no page mentions a small or critical access hospital. No page counts what an arrangement costs in shifts or weekends. Fairness to the other nurses, handoffs, overtime and benefits eligibility are barely touched.
- **Length:** the pages read run about 950 to 2,000 words. Mofu range: 1,500 to 2,500.

## Angle

Offer first the options that move shifts without removing any. Put a number on the options that take weekends or hours away before agreeing to one.

Worked numbers, all on the example roster already used in `fair-nurse-schedule-small-hospital` and `nursing-staff-scheduling-small-hospital` (two licensed nurses on every 12-hour shift, 11 nurses at 36 hours a week). Labelled illustrative:

- Weekends: 104 days × 4 nurses = 416 weekend shifts a year. ÷ 11 = about 38 each, ÷ 10 = about 42, ÷ 9 = about 46, ÷ 8 = 52. So three exemptions put the other eight nurses on every other weekend.
- Hours: 2 nurses × 2 shifts × 365 = 1,460 shifts a year. A 36-hour nurse is paid 1,872 hours, takes 225 off (0.9 of the relief-factor guide's 250), works 1,647, which is about 137 shifts. 11 × 137 = 1,507, so 47 spare. A 24-hour nurse is paid 1,248, takes 150 off, works 1,098, which is about 92 shifts, 45 fewer. One reduction leaves 2 spare. A second leaves the roster 43 short, close to one shift a week.

## H2 plan

1. What Is Flexible Scheduling for Nurses?
2. Does Flexible Scheduling Help Hospitals Keep Nurses?
3. Which Flexible Scheduling Options Can a Small Hospital Offer? (decision table)
4. Which Flexible Schedules Leave No Shifts Open?
5. What Does a No-Weekends Schedule Cost the Other Nurses?
6. What Happens When a Full-Time Nurse Drops to Part-Time?
7. Do 4-Hour and 10-Hour Nursing Shifts Work at a Small Hospital?
8. What Should a Flexible Schedule Agreement Say? (sample wording)
9. How Does SimpleScheduleAI Help With Flexible Scheduling?
10. What to Do This Week, FAQ, Sources

## Title options

1. Flexible Scheduling for Nurses: What a Small Hospital Can Offer (used in the draft)
2. Flexible Scheduling for Nurses at a Small Hospital: What Each Option Costs
3. Flexible Nurse Scheduling: Which Options Work at 25 Beds
4. Flexible Schedules for Nurses: What to Offer First, and What to Limit
5. How to Offer Nurses Flexible Schedules Without Leaving Shifts Open

## Product facts (read in cah-scheduler `main`, commit ba07408, 2026-12-20)

- Stored per nurse: FTE, preferred shift, preferred days off, avoid weekends, weekend exempt, most days in a row, most hours a week, PRN dates offered (`parse-excel.ts` import columns).
- Approved leave blocks a shift that starts on a leave day, and a PRN nurse is never started on a date not offered (`eligibility.ts` steps 1 and 2). The check uses the start date only, so a night shift can run into the first morning of leave.
- Coverage comes before a preference: "a preference is never a reason to leave a place empty" (`choice.ts` header).
- A preferred Saturday or Sunday off gives way when honoring it costs another nurse a weekend (`scoring.ts` section 2, founder ruling 2026-12-19).
- A weekend-exempt nurse is used on a weekend only when the other choice is an open shift or overtime, and the placement is flagged (`choice.ts` costTier, `rules/weekend-exempt.ts`). An agency nurse is used first.
- Minimum rest is 10 hours, before and after a shift (`eligibility.ts` 5a, 5b).
- NOT available, never claim: nurse logins in the service, nurse-submitted swaps or requests, self-scheduling, end dates on an arrangement, automatic splitting of a shift into short shifts.

## Founder questions

No customer interview debrief exists in the repo (checked `docs/`, 2026-12-21), so there is no interview question.

**Q1 (product). When a nurse's agreed arrangement, such as "no weekends", cannot be kept because the weekend would be short, what does our team do before the manager sees the draft? Do we call the manager, leave the nurse on and point it out, or leave the shift open?**

- Why it matters: a nurse who was promised no weekends and finds one on the posted schedule stops trusting the promise. The manager will want to know who tells them first.
- If "I don't know": the post says only what the software does. The nurse is placed on a weekend only when the other choice is an open shift or overtime, and the draft marks it. (This is what the draft says now.)

**Q2 (product). Can our team set up a short or shifted shift for a hospital today, such as a 4-hour evening shift or a 9 a.m. to 9 p.m. start? The software stores a start time and length for every shift, but I found no proof we have run one.**

- Why it matters: the post says an added 4-hour shift at a busy time can work, so a reader will ask whether we can schedule it.
- If "I don't know": the post makes no claim about short or shifted shifts in our service. (This is what the draft says now.)

**Q3 (founder view). Of all the options in the table, which one would you offer first at a 25-bed hospital, and why?**

- Why it matters: Our Take is stronger with your own pick.
- If "I don't know": Our Take argues from the example numbers only. (This is what the draft says now.)

**Q4 (founder view). The sample agreement limits how many nurses can be off weekends at one time. In the example, the third exemption puts everyone else on every other weekend. Would you put the limit at two, or leave the number for each hospital to choose?**

- Why it matters: a stated limit is the part a manager is most likely to copy.
- If "I don't know": the sample wording leaves the number blank and tells the manager how to work it out. (This is what the draft says now.)

## Founder answers

Given in chat on 2026-12-21, in the founder's words (dictated):

- **Q1:** "if we can't keep the promise of no weekends, we will directly tell, and this is a soft violation in our product, and we will show that it cannot be kept." Checked on cah-scheduler `main` ba07408: the weekend-exempt rule is soft and reports every weekend shift given to an exempt nurse. In a test run on made-up rosters, 60 of 60 such shifts were flagged.
- **Q2:** "right now we have only 12 hours, but we are considering less than 1 FTEs. Right now, we don't have any specific way to have shifts shorter than 4 hours. Uh, you can mention that." Checked in code: a unit has one day shift and one night shift, so one nurse cannot have a different start or length. Part-time hours below 1.0 FTE are used when the schedule is built.
- **Q3:** Skipped. He asked what the options are, they were explained in chat, and he then said "Once done, take it live without indexnow and GSC" (2026-12-21). Our Take uses the example numbers and his Q4 aim.
- **Q4:** "we ideally would want to keep everyone working on alternate weekends, but if it does not work, we will show the same to the nurse managers and then proceed as they ask." Checked in code: the default limit is 3 weekends per 6 weeks, a soft rule that names each nurse over it.
