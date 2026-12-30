---
draft: false
publishDate: 2026-05-28T00:00:00Z
updateDate: 2026-12-11T00:00:00Z
author: 'Pradeep Pandey'
title: '12-Hour Nurse Schedule Examples: 3x12, 2-2-3, 4-on-4-off'
excerpt: >
  Three 12-hour shifts a week is a full-time nurse schedule. The pattern you pick
  decides who works weekends and whose week quietly runs to 60 hours. Here are the
  common patterns with the hours worked out for each.
image: https://images.unsplash.com/photo-1495364141860-b0d03eccd065?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80
category: Healthcare Operations
postType: mofu
tags:
  - hospital-shifts
  - 12-hour-shifts
  - nurse-scheduling
metadata:
  canonical: 'https://simplescheduleai.com/blog/12-hour-hospital-shifts-scheduling'
---

## Key Takeaways

- 12-hour shifts reduce handoffs, but they amplify the consequences of each coverage gap: one missed shift is half a day of nursing.
- Weekend coverage is the primary fairness challenge: map weekend assignments first, before building the weekday schedule. Some hospitals buy their way out of it with a [weekend-only Baylor shift](/blog/what-is-a-baylor-shift), which carries its own overtime and coverage costs.
- In 12-hour models, watch for callout-driven shift stacking, where nurses informally work 4 or more consecutive shifts. That pattern is a burnout risk.
- Fatigue guards (max 3 consecutive shifts, min 36-hour night-to-day recovery) should be hard constraints in the scheduling process, not guidelines.
- The 8-and-80 [FLSA](https://www.dol.gov/agencies/whd/fact-sheets/54-healthcare-overtime) alternative raises overtime exposure in 12-hour shift settings, because overtime is owed on hours past eight in a day whether or not 80 hours are worked in the period.

## Table of Contents

- [Why do critical access hospitals use 12-hour nursing shifts?](#why-do-critical-access-hospitals-use-12-hour-nursing-shifts)
- [How do nurse shifts work in a hospital?](#how-do-nurse-shifts-work-in-a-hospital)
- [What are the common 12-hour nurse shift patterns?](#what-are-the-common-12-hour-nurse-shift-patterns)
- [What does a typical 12-hour nurse schedule look like?](#what-does-a-typical-12-hour-nurse-schedule-look-like)
- [How many 12-hour shifts can a nurse work in a row?](#how-many-12-hour-shifts-can-a-nurse-work-in-a-row)
- [What scheduling challenges are unique to 12-hour shift hospitals?](#what-scheduling-challenges-are-unique-to-12-hour-shift-hospitals)
- [What are the fatigue and burnout risks of 12-hour rotating shifts?](#what-are-the-fatigue-and-burnout-risks-of-12-hour-rotating-shifts)
- [How do you build a fair 12-hour shift schedule for a 25-bed Critical Access Hospital?](#how-do-you-build-a-fair-12-hour-shift-schedule-for-a-25-bed-critical-access-hospital)
- [How is SimpleScheduleAI's 12-hour scheduling different?](#how-is-simplescheduleais-12-hour-scheduling-different)
- [What to Do This Week](#what-to-do-this-week)
- [Frequently Asked Questions](#frequently-asked-questions)

## Why do critical access hospitals use 12-hour nursing shifts?

Critical access hospitals use 12-hour nursing shifts primarily because the model
reduces handoff frequency, gives nurses longer consecutive days off, and simplifies
coverage math for a small team. Three 12-hour shifts per week equals full-time at
36 hours, a standard CAH full-time nursing classification.

With 8-hour shifts, a 24-hour day requires three shift changes and three handoffs.
With 12-hour shifts, there are only two handoffs: a day/night transition and a
night/day transition. Fewer handoffs mean fewer opportunities for communication errors
during patient status transfers, a meaningful patient safety advantage at a facility
where nursing staff may work across multiple units.

For nurses, 12-hour shifts mean 4 consecutive days off after 3 days of work, a
schedule pattern some nurses actively seek out. At a time when CAHs are competing
with larger regional hospitals and travel nursing agencies for staff, offering 12-hour
shifts is a retention feature, not just an operational choice. The right
[nurse scheduling software for critical access hospitals](/nurse-scheduling-software)
should make the 12-hour model easy to run, not add overhead to it.

From a [critical access hospital scheduling](/critical-access-hospital-scheduling)
perspective, the 12-hour model also simplifies the coverage matrix. Rather than
managing three shifts across a 15-nurse team, you're managing two. That reduces
the number of scheduling permutations, but it amplifies the consequences of each
individual scheduling decision. In a 12-hour model, one coverage gap costs you a
full half of a day's nursing for an entire unit.

## How do nurse shifts work in a hospital?

A hospital needs nurses on the unit around the clock, so the day is split into shifts.
The common split is two 12-hour shifts (day and night) or three 8-hour shifts (day, evening and night). Some units also use 10-hour or 4-hour shifts. Three 12-hour shifts make a 36-hour week. Five 8-hour shifts
make a 40-hour week.

At each shift change, the nurse going off gives report to the nurse coming on. Report
covers each patient's condition, what is due next, and anything to watch. So every day shift and every night shift needs its own nurses on the schedule, including weekends.

Each hospital sets its own start times. As an example, here are the default times in
our [free Excel nurse schedule template](/resources/nurse-schedule-template):

| Shift          | Length   | Default times in our template |
| -------------- | -------- | ----------------------------- |
| Day 12-hour    | 12 hours | 7 AM to 7 PM                  |
| Night 12-hour  | 12 hours | 7 PM to 7 AM                  |
| Day 8-hour     | 8 hours  | 7 AM to 3 PM                  |
| Evening 8-hour | 8 hours  | 3 PM to 11 PM                 |
| Night 8-hour   | 8 hours  | 11 PM to 7 AM                 |

If your day shift starts at 6 AM or 6:30 AM, the template has two spare rows where you
add your own shift times. Shifts you add there count toward each nurse's hours and
overtime. The rest of this guide covers the 12-hour model. Our comparison of [8-hour vs
12-hour nursing shifts](/blog/8-hour-vs-12-hour-nursing-shifts) covers when each one fits.

## What are the common 12-hour nurse shift patterns?

A 12-hour nurse schedule is usually built on one of a few repeating patterns. The pattern sets how
weekends fall, how much rest sits between shifts, and how fair the rotation feels. These are the ones
small hospitals tend to use:

| Pattern            | How it runs                                                            | Weekend effect                    | Best for                                         |
| ------------------ | ---------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------ |
| Fixed 3 × 12       | The same three 12-hour days every week (say Mon, Tue, Wed)             | Weekends need a separate rotation | Predictability and simple planning               |
| 2-2-3 (Pitman)     | 2 on, 2 off, 3 on, then 2 off, 2 on, 3 off, on a repeating 14-day loop | Every other weekend off, built in | Fairness without hand-tracking weekends          |
| 4 on, 4 off        | Four 12-hour shifts in a row, then four days off                       | Weekends rotate through the cycle | Long blocks of time off (watch fatigue by day 4) |
| Day/night rotation | Alternating day and night 12s across the cycle                         | Varies by cycle                   | Covering both when the night pool is small       |

A fixed 3 × 12 is the simplest place to start. Some units then add a 2-2-3 or a separate weekend
rotation on top to keep weekends fair. Whatever the shape, the fatigue guards below matter more than the
pattern: cap consecutive shifts and protect the night-to-day recovery gap.

## What does a typical 12-hour nurse schedule look like?

A typical full-time 12-hour nurse schedule is three shifts a week, 36 hours. The pattern decides which days those shifts fall on, how many weekends the nurse works, and whether any week tips into overtime. The same nurse can work 36 hours every week on one pattern and 60 hours in a single week on another.

Here is one nurse's two weeks on each pattern, with a 7-day workweek starting Monday. "On" is a 12-hour shift.

| Pattern                    | Week 1                     | Week 2           | Hours (week 1 + week 2) | Overtime under the 40-hour workweek |
| -------------------------- | -------------------------- | ---------------- | ----------------------- | ----------------------------------- |
| Fixed 3 × 12               | On Mon, Tue, Wed           | On Mon, Tue, Wed | 36 + 36                 | None                                |
| 2-2-3 (Pitman)             | On Mon, Tue, Fri, Sat, Sun | On Wed, Thu      | 60 + 24                 | 20 hours, all in week 1             |
| 4 on, 4 off (starting Mon) | On Mon to Thu              | On Tue to Fri    | 48 + 48                 | 16 hours, 8 in each week            |

The table shows the trade in plain numbers. Fixed 3 × 12 never triggers overtime, but it puts nobody on weekends, so weekends need a separate rotation. The 2-2-3 builds in every other weekend off, but the working week runs 60 hours, which is 20 hours of overtime under the [federal 40-hour workweek](https://www.dol.gov/agencies/whd/overtime). Switching to the 8-and-80 method covered below does not remove it. That method owes overtime on every hour past 8 in a day, which comes to 28 hours across these same seven shifts. The 4 on, 4 off pattern moves through the week, so some weeks carry four shifts and 48 hours.

If you want a blank grid to try these patterns on your own roster, the free template from the shift-times table above adds up each nurse's weekly hours and flags overtime. The [free nurse schedule templates](/blog/free-nurse-schedule-templates) guide covers 8, 10 and 12-hour layouts.

## How many 12-hour shifts can a nurse work in a row?

Federal law sets no limit on how many 12-hour shifts a nurse works in a row. The Department of Labor says: "There is no limit in the Act on the number of hours employees aged 16 and older may work in any workweek." The limits that exist come from state law and from your own scheduling policy.

In Texas, [Health and Safety Code Chapter 258](https://law.justia.com/codes/texas/health-and-safety-code/title-4/subtitle-b/chapter-258/) bars a hospital from requiring a nurse to work hours or days beyond the schedule, and a nurse may refuse. So a Texas nurse can volunteer for a fourth or fifth shift in a row, but you cannot order it outside the chapter's narrow exceptions. Some states go further: Oregon and California cap required work at 12 hours in 24, with limited exceptions. Our [state guide to mandatory nurse overtime](/blog/mandatory-nurse-overtime-by-state) covers each one.

With no legal number to lean on, the cap is yours to set. This guide recommends no more than 3 consecutive 12-hour shifts before a day off, and treats a fourth shift in a row as a fatigue warning sign. The 4 on, 4 off pattern breaks that cap by design, which is why the pattern table flags fatigue by day 4. One callout is enough to push a nurse to four, so the cap has to hold when you are covering a gap, not only when you build the schedule.

## What scheduling challenges are unique to 12-hour shift hospitals?

The scheduling challenges specific to 12-hour shift hospitals fall into three
categories: coverage math, rotation design, and FLSA overtime management.

**Coverage math for 12-hour shifts.** To cover one 25-bed unit around the clock for
14 days (a typical scheduling period), you need 14 day shifts and 14 night shifts
covered. At 2 nurses per shift that is 56 nurse-shifts, and at 3 it is 84. A full-time
nurse on three 12-hour shifts a week works 6 shifts in 14 days, so 56 nurse-shifts
takes about 10 full-time nurses and 84 takes 14. Those counts come before vacation,
sick time and training, and weekends need the same coverage as weekdays.

The weekend problem is where small-team 12-hour scheduling breaks down. A 14-day
period contains two weekends, or 4 weekend days, and each one still needs both a day
and a night shift covered. At 2-3 nurses per shift, that is roughly 16-24 weekend
nurse-shifts to fill every period. On a 15-nurse team where everyone is targeted at
roughly equal weekend burden, each nurse works about 1 to 2 weekend shifts per 14-day
period. If five of the 15 consistently avoid weekends, the other ten each carry about
1.6 to 2.4 weekend shifts, and the load climbs with every nurse who opts out. The uneven load becomes a fairness
and burnout issue quickly.

**Rotation design for 12-hour shifts.** Three 12-hour schedule patterns come up at
small hospitals: the 3-on/4-off/4-on/3-off rotating pattern, the straight
day/night rotation (nurses permanently on days or nights), and the rotating day/night
pattern where nurses alternate between day and night blocks. Each has tradeoffs.

Permanent day/night assignments (some nurses always on days, some always on nights)
are simplest to schedule and give nurses a predictable routine. The problem: night shift
positions are harder to fill, and if your permanent night nurses leave, you face an
acute coverage crisis with no internal rotation pool to draw from.

**FLSA management for 12-hour shifts.** Under standard FLSA rules, a nurse working
three 12-hour shifts (36 hours) in a 7-day workweek has no overtime. But if a nurse
picks up an extra shift to cover a callout, they're at 48 hours and overtime applies.
Even half a shift takes them to 42. The 8-and-80 FLSA alternative is often suggested for this
problem, but it usually costs more on 12-hour rosters. Overtime under that
method is owed for hours over eight in a day as well as hours over 80 in the 14-day
period, and [29 CFR 778.601(d)](https://www.ecfr.gov/current/title-29/subtitle-B/chapter-V/subchapter-B/part-778/subpart-G/section-778.601)
applies the daily trigger "whether or not more than 80 hours are worked in the
period." So a 12-hour shift that falls within one workday carries four hours of daily overtime by itself. The
14-day period helps hospitals running 8-hour shifts, but it usually makes 12-hour shifts more
expensive.

## What are the fatigue and burnout risks of 12-hour rotating shifts?

The fatigue and burnout risks associated with 12-hour rotating shifts are well
documented, but CAHs manage them unevenly. One risk to watch is
consecutive shift stacking: nurses working 3 consecutive 12-hour shifts, then
immediately picking up a callout shift on day 4, effectively working 48 hours in
4 days.

A study of hospital staff nurses found that the risk of error rose significantly when
shifts ran longer than twelve hours, when nurses worked overtime, or when they worked
more than 40 hours a week ([Rogers et al., Health Affairs, 2004](https://pubmed.ncbi.nlm.nih.gov/15318582/)).
The [American Nurses Association's position on nurse fatigue](https://www.nursingworld.org/practice-policy/nursing-excellence/official-position-statements/id/addressing-nurse-fatigue-to-promote-safety-and-health/) calls for
expected work hours of no more than 40 a week. At a CAH with limited staffing, that
limit is easy to break informally: a nurse agrees to cover one more shift "just this
once," and it happens more than once. The downstream
cost of that pattern is real money and lost staff: premium overtime pay on the books,
and a higher risk that a burned-out nurse leaves, which at a CAH can cost tens of
thousands of dollars to replace. That hidden burden is the same one we break down in
[the healthcare scheduling crisis](/blog/healthcare-scheduling-crisis).

The night shift amplification effect is specific to rotating schedules. Nurses who
rotate between day and night shifts experience circadian disruption that permanent
night staff do not. A nurse coming off a block of three night shifts and rotating to
days experiences the equivalent of crossing several time zones. If your rotation cycle
requires back-to-back day/night transitions without adequate recovery time, you're
accumulating fatigue that doesn't show up in hours-worked data but shows up in
nursing errors and eventual turnover. A single shift with days off on both sides is called an
island shift, and our guide to [island shifts](/blog/island-shifts-night-nurses-cah)
explains how to keep a rotation free of them.

**Specific fatigue risk patterns to monitor at a 25-bed CAH:**

- Nurses working 4 or more consecutive 12-hour shifts (callout coverage driving this)
- Night-to-day rotation with fewer than 36 hours between final night shift and first
  day shift
- Nurses consistently working extra shifts to cover vacancies rather than per diem
  or agency coverage
- Charge nurses carrying clinical shift load while also managing unit admin, effectively
  working a cognitively extended shift

The published limit behind each of these patterns, and a worked check of one nurse's week, are in our
post on [nurse fatigue and the schedule](/blog/nurse-fatigue-scheduling-small-hospital).

## How do you build a fair 12-hour shift schedule for a 25-bed Critical Access Hospital?

Building a fair 12-hour shift schedule for a 25-bed CAH requires addressing coverage
adequacy, weekend/night distribution, and fatigue guards simultaneously, in that order.
Doing this by hand in a spreadsheet is where a small hospital loses the time, a
tradeoff we cover in [nurse scheduling software vs. Excel](/blog/nurse-scheduling-software-vs-excel).

**Step 1: Establish your minimum coverage baseline.** For a 25-bed CAH, the minimum
coverage requirement per shift depends on your census patterns. The federal floor is
a licensed nurse on duty whenever there is an inpatient; your own floor will usually be
higher. Document this minimum as a scheduling policy: no schedule is approved that posts
fewer than X nurses for any shift.
[CMS §485.631(a)(3)](https://www.ecfr.gov/current/title-42/chapter-IV/subchapter-G/part-485/subpart-F/section-485.631) requires staff sufficient to provide the CAH's essential
services, and a written floor is how you show the schedule met that standard.

**Step 2: Assign permanent night and day positions where possible.** If you have nurses
who prefer permanent nights, place them there. Permanent positions are easier to
schedule, produce less circadian disruption, and reduce the scheduling complexity for
the remaining rotating staff. Aim to fill 50-60% of your night shifts with permanent
night staff, leaving 40-50% covered by rotation.

**Step 3: Build the weekend distribution matrix.** Before assigning any weekday shifts,
map out who works which weekends across the full 14-day period. Each full-time nurse
should work 1 to 2 weekend shifts per period (days or nights), depending on team size. Set this in the schedule
before filling weekdays, don't treat weekends as the residual category.

**Step 4: Apply fatigue guards as hard limits.** Set a rule: no nurse works more than
3 consecutive 12-hour shifts without at least one day off. Enter this as a constraint
before [building the schedule](/blog/nursing-staff-scheduling-small-hospital), not as a post-hoc review. For rotating nurses, require
a minimum of 36 hours between a final night shift and a first day shift to allow
adequate circadian recovery.

**Step 5: Check fairness before posting.** Before posting the 14-day schedule, review:
does any full-time nurse have more than 2× the weekend shifts of the least-loaded
full-time nurse? Does any nurse have more than 2 consecutive night blocks in the same
period? If yes, revise before posting.

<div class="not-prose my-10">
  <h3 class="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">Two FLSA Overtime Threshold Options for 12-Hour Shift Schedules</h3>
  <div class="space-y-6">
    <div>
      <div class="flex flex-wrap justify-between gap-x-3 mb-2 text-sm">
        <span class="font-medium text-slate-900 dark:text-slate-100">Option A: Standard FLSA (40 hr/week)</span>
        <span class="text-slate-600 dark:text-slate-400">Default rule for most workplaces</span>
      </div>
      <div class="flex gap-0.5 mb-2" role="img" aria-label="14-day timeline split into two 7-day weeks at standard FLSA 40 hour threshold">
        <div class="bg-blue-100 dark:bg-blue-900/40 text-xs text-center py-2 text-slate-700 dark:text-slate-300 flex-1 border-r-4 border-red-500 dark:border-red-400 font-medium">Week 1: 40 hr cap (OT after)</div>
        <div class="bg-blue-100 dark:bg-blue-900/40 text-xs text-center py-2 text-slate-700 dark:text-slate-300 flex-1 font-medium">Week 2: 40 hr cap (OT after)</div>
      </div>
      <p class="text-xs text-slate-600 dark:text-slate-400 m-0">Three 12-hour shifts in week one = 36 hr (under cap). Four 12-hour shifts = 48 hr (8 hr OT). Cap resets at the end of each workweek.</p>
    </div>
    <div>
      <div class="flex flex-wrap justify-between gap-x-3 mb-2 text-sm">
        <span class="font-medium text-slate-900 dark:text-slate-100">Option B: 8-and-80 Healthcare Alternative</span>
        <span class="text-slate-600 dark:text-slate-400">Hospital opt-in</span>
      </div>
      <div class="flex mb-2" role="img" aria-label="14-day timeline showing 8-and-80 FLSA alternative: 8 hours per day OR 80 hours per 14-day period">
        <div class="bg-emerald-100 dark:bg-emerald-900/40 text-xs text-center py-2 text-slate-700 dark:text-slate-300 w-full font-medium">14-day period: 80 hr cap (and 8 hr/day cap before OT)</div>
      </div>
      <p class="text-xs text-slate-600 dark:text-slate-400 m-0">Three 12-hour shifts/week = 72 hr/14 days (under cap). Each shift over 8 hr/day = OT for that day. Requires an <a href="https://www.law.cornell.edu/cfr/text/29/778.601" rel="noopener" target="_blank">agreement with each nurse</a> made before the work. It need not be written, but an unwritten one needs a dated record of its terms.</p>
    </div>
  </div>
  <p class="text-sm text-slate-600 dark:text-slate-400 italic mt-5">Standard FLSA 40-hour-per-week threshold vs the FLSA 8-and-80 healthcare alternative. A hospital can use both methods for different nurses, but never both for the same nurse.</p>
</div>

## How is SimpleScheduleAI's 12-hour scheduling different?

SimpleScheduleAI is an AI-native nurse scheduling service. Our AI builds your 12-hour
schedules, applying coverage minimums, weekend rules, fatigue constraints and FLSA
overtime logic at once. The AI produces a Fairness Optimized schedule and, when it saves money
without losing coverage, a Cost Optimized one, and our scheduling team checks them before they reach you. The
[AI nurse scheduling](/ai-nurse-scheduling) engine handles the constraint math;
the nurse manager keeps the judgment calls.

The fatigue rules are hard rules in the scheduling logic. By default no draft gives a
nurse more than 5 consecutive days, less than 10 hours of rest between shifts, or more
than 60 hours in any 7 days. The 60-hour limit is fixed. The 10-hour rest default can be
raised for a hospital whose policy is longer, and our team checks each draft against it. The
consecutive-day cap is set at onboarding, so a stricter policy, such as 3
consecutive 12-hour shifts, can be applied before you ever see a draft. The manager keeps final say on every draft, which is the
distinction that decides whether nurses trust the output, covered in
[can nurses trust an AI-generated schedule](/blog/can-nurses-trust-ai-generated-schedule).
Watch the AI apply these fatigue and coverage constraints to a live 12-hour roster in the [interactive simulator](/simulator).

One honest limitation: our system works best with a stable roster. If your team
composition changes frequently, high turnover, frequent new hires mid-cycle, the
initial setup and calibration requires more time. We surface this in onboarding.

[See how the scheduling process works →](/how-it-works)

<div class="not-prose my-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 border-l-4 border-amber-500 dark:border-amber-400 px-6 py-5">
  <p class="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-300 mb-2">Our Take</p>
  <p class="text-sm text-slate-800 dark:text-slate-200 leading-relaxed m-0">
    Treat the 12-hour shift model as an operational constraint to design around. Coverage math, fatigue guards, and weekend fairness interact in ways spreadsheets cannot enforce consistently. A 12-hour rotation runs cleanly when the constraints are written down as hard rules and applied before the schedule is posted.
  </p>
</div>

One honest limitation: SimpleScheduleAI is not the right fit for hospitals running 8-hour shift rotations, multi-unit complex scheduling across nursing and physician staff, or facilities with stable rosters under 10 nurses where Excel is operationally sufficient.

## What to Do This Week

1. **Audit your current 12-hour shift rotation pattern.** Identify whether your unit runs straight day/night assignments, 3-on/4-off rotating, or rotating day/night blocks. Each pattern has a different fatigue and fairness profile; you cannot fix problems you have not named.
2. **Pull your last 14-day schedule and check weekend distribution.** Count how many weekend shifts each full-time nurse worked. If the spread is wider than 2 to 1 (most-loaded vs least-loaded nurse), weekend fairness needs a hard rule in the next cycle.
3. **Document your current FLSA model in writing.** Decide which method applies to each nurse: the standard 40-hour workweek or the 8-and-80 healthcare alternative. For any nurse on 8-and-80, confirm with your CFO and HR that the agreement is on file, either in writing or as a dated record of its terms.
4. **Set a consecutive-shift cap as a hard rule.** No nurse works more than 3 consecutive 12-hour shifts without a day off. Add this to your scheduling policy and apply it before posting, not after.
5. **See how SimpleScheduleAI works if you are a Texas Critical Access Hospital.** The service delivers a 12-hour shift schedule each cycle with the fairness, fatigue, and overtime guards already applied. Start at [how it works](/how-it-works).

<div class="not-prose my-10 rounded-xl bg-primary/5 border border-primary/20 px-8 py-7 flex flex-col gap-4">
  <div>
    <p class="text-lg font-bold text-default dark:text-slate-100">Tired of rebuilding the 12-hour rotation every cycle?</p>
    <p class="text-muted dark:text-slate-300 mt-1">SimpleScheduleAI applies coverage minimums, weekend distribution rules, fatigue constraints, and FLSA overtime logic before the schedule lands in your inbox. You review and approve. Start with a 30-day free pilot, counted from your first schedule.</p>
  </div>
  <a href="/how-it-works" class="inline-block self-start rounded-lg bg-primary hover:bg-secondary dark:bg-primary/50 dark:hover:bg-primary px-6 py-3 text-white font-semibold transition-colors">See how it works</a>
  <p class="mt-4 mb-0 text-sm"><a href="https://cal.com/gautham-8bdvdx/30min" class="text-primary underline">Book a call with our team →</a></p>
</div>

## Frequently Asked Questions

**Q: How many nurses does a 25-bed CAH need on a 12-hour shift rotation?**

Two nurses on every shift, around the clock, is 2 × 24 × 365 = 17,520 hours a year. At 2,080 paid hours per full-time equivalent (FTE), that is 8.42 FTEs before anyone takes any time off. Vacation, holidays and sick time push it higher: with an illustrative 250 hours of time off per FTE, it is 17,520 ÷ 1,830, or about 9.6 FTEs. A nurse on three 12-hour shifts is 0.9 FTE, so count people separately from FTEs, and use your own payroll's time off rather than this example. Our guide to the [nurse staffing relief factor](/blog/nurse-staffing-relief-factor) walks through the calculation.

**Q: Is the 8-and-80 FLSA rule better for 12-hour shift hospitals?**

Usually not. The 8-and-80 method evaluates overtime over a 14-day period rather than
7 days, which helps hospitals running 8-hour shifts. But it also owes overtime on
hours past eight in a single day, whether or not 80 hours are worked in the period,
so each 12-hour shift that falls within one workday generates four hours of daily overtime on its own. It needs an agreement with each nurse, made before the work is done. The agreement need not be written, but an unwritten one needs a dated record of its terms. The method also needs careful tracking. Consult
legal counsel before switching from a 7-day workweek calculation.

**Q: How do you prevent consecutive night-to-day rotation fatigue?**

Require a minimum of 36 hours between a nurse's final night shift and their first
day shift when rotating. For a nurse finishing a night shift at 7 AM on Thursday,
the 36 hours run to 7 PM Friday, so the earliest day shift that respects them starts
at 7 AM Saturday. Enforce this as a
scheduling constraint, not a suggestion, violations compound over time.

---

_Related: [free nurse schedule templates](/blog/free-nurse-schedule-templates) and the 8, 10, and 12-hour patterns behind them._

_[Pradeep Pandey](/about/pradeep-pandey) is the co-founder of SimpleScheduleAI, an AI-native nurse scheduling service built for Critical Access Hospitals in Texas. He serves as Deputy General Manager of Operations at Apollo Hospitals and holds an MBA from IIM Trichy._
[LinkedIn →](https://www.linkedin.com/in/pradeep-pandeyji/)
