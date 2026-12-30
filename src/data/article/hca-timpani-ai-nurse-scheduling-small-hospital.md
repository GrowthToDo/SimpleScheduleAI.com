---
draft: false
publishDate: 2026-12-14T00:00:00Z
author: 'Pradeep Pandey'
title: 'HCA Timpani: What the AI Scheduling Dispute Means for a Small Hospital'
excerpt: >
  HCA says its scheduler puts nurses to work on 1 percent of the days they ask to have off. On a
  15-nurse staff, that could still mean about eight times a year a nurse works a day they asked to
  have off.
image: https://images.unsplash.com/photo-1653566031587-74f7d86a2e71?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80
imageCredit: 'Photo on Unsplash'
category: Healthcare Operations
postType: mofu
tags:
  - ai-in-nursing
  - nurse-scheduling
  - nurse-staffing
  - nurse-labor
metadata:
  canonical: 'https://simplescheduleai.com/articles/hca-timpani-ai-nurse-scheduling-small-hospital'
  description: "HCA's Timpani AI scheduler faces complaints from nurses and a closed lawsuit. What HCA and the nurses say, and three questions a small hospital should ask before an AI builds its nurse schedule."
---

## Key Takeaways

- **What Timpani is.** Timpani is the AI scheduling tool HCA Healthcare co-developed with the data company Palantir. HCA says it builds nurse schedules at more than 130 of its hospitals and cuts the time managers spend on them.
- **What nurses say.** Nurses say Timpani puts them on days they asked to have off and sends schedule problems to a central team in Nashville. In a [union survey](https://www.nationalnursesunited.org/press/nurses-report-major-issues-with-palantir-health-care-product), more than two-thirds of 256 nurses said they were more likely to work short-staffed shifts since Timpani arrived.
- **Ask which requests are rules.** A day-off request can be a rule the software never breaks or a preference it can override. Our worked example shows why a small override rate still lands on nurses you know.
- **Ask who can change the schedule, and what gets recorded.** A [lawsuit](https://storage.courtlistener.com/recap/gov.uscourts.tnmd.110375/gov.uscourts.tnmd.110375.1.0.pdf) by HCA's former data science manager alleged the system overwrote its data and could not be audited. The court closed the case without ruling on that claim. Our [post on schedule audit trails](/blog/nurse-schedule-audit-trail) covers what a record should hold.

## Table of Contents

- [What Is HCA's Timpani?](#what-is-hcas-timpani)
- [What Are HCA Nurses Saying About Timpani?](#what-are-hca-nurses-saying-about-timpani)
- [What Did the Lawsuit Against HCA Over Timpani Allege?](#what-did-the-lawsuit-against-hca-over-timpani-allege)
- [Is a Requested Day Off a Rule or a Preference in an AI Scheduler?](#is-a-requested-day-off-a-rule-or-a-preference-in-an-ai-scheduler)
- [Who Can Change a Schedule That an AI Built?](#who-can-change-a-schedule-that-an-ai-built)
- [Can You Check Later Why an AI Scheduler Made a Decision?](#can-you-check-later-why-an-ai-scheduler-made-a-decision)
- [What to Do This Week](#what-to-do-this-week)
- [Frequently Asked Questions](#frequently-asked-questions)

HCA's Timpani is an AI scheduling tool that HCA says builds nurse schedules at more than 130 of its hospitals. HCA says it saves managers time and meets almost all requests for days off. Nurses say it leaves units short. A [December 11, 2026 Nurse.org report](https://nurse.org/news/hca-timpani-ai-nurse-scheduling/) covered both sides. For a 25-bed hospital looking at AI scheduling, the dispute points to three things to settle with any vendor before you sign. Get a list of the requests its software will never override. Make sure your own nurse manager can change a posted schedule. Ask to see the record it keeps of every change.

## What Is HCA's Timpani?

Timpani is HCA Healthcare's own scheduling tool. [Wired reported](https://dnyuz.com/2026/10/02/ai-is-making-a-mess-of-nurses-schedules-they-say-its-a-safety-issue/) that it uses forecasts of patient numbers and staffing needs to build nurse schedules automatically. HCA built it with Palantir, a data software company. A November 2026 report from the [AI Now Institute](https://ainowinstitute.org/publications/ai-comes-for-nursing), a policy research group, says Timpani is "meant to predict staffing needs up to thirty days in advance."

HCA started Timpani at nine sites in 2023, according to [HCA's own magazine](https://magazine.hcahealthcare.com/digital-exclusives/innovative-nurse-scheduling-solutions-transforming-patient-care/). HCA now says it runs at more than 130 of its hospitals.

HCA's case for Timpani is time saved. In a July 2026 article, Michael Schlosser, MD, HCA's chief transformation officer, [wrote](https://hcahealthcaretoday.com/2026/07/21/hca-healthcares-strategic-approach-to-scaling-artificial-intelligence/) that the platform "reduces scheduling time to just 2 to 3 hours per cycle." He did not say how long a cycle is.

HCA's magazine said in April 2025 that "when it came to days requested not-to-work, nurse requests were met 98 percent of the time." The AI Now report said in November 2026 that "there are not yet any outside independent assessments of the technology."

## What Are HCA Nurses Saying About Timpani?

Nurses say Timpani puts them on days they asked to have off. HCA nurses call a requested day off a red day. The accounts come from three places.

1. **Wired, October 2, 2026.** HCA told Wired that Timpani schedules nurses for 1 percent of their requested days off on average. Lee Barker, a nurse at an HCA psychiatric center in Missouri, told Wired that being scheduled on red days was unheard of there before Timpani. Barker said that less than a year after Timpani arrived, nearly every nurse there had been scheduled on a red day. Wired reported that some local managers could edit Timpani's schedules at first. Nurses told Wired that problem shifts now go to a central team at HCA headquarters in Nashville.
2. **The AI Now Institute, November 2026.** The researchers held eight focus groups with a small group of 16 nurses, all union members, between April and June 2026. One nurse told the researchers: "No one in our building, in our facility, has any control over the schedule that posts unless it's within twenty-four hours and they're allowing people to pick up or be canceled." In the same nurse's words, the schedule is "all controlled by a team in Nashville, Tennessee."
3. **National Nurses United, December 2, 2026.** The union [surveyed 256 nurses](https://www.nationalnursesunited.org/press/nurses-report-major-issues-with-palantir-health-care-product) who use Timpani, at union and non-union hospitals. More than two-thirds said they were more likely to work understaffed shifts after Timpani arrived. Sixty percent said the skill mix it produced created unsafe assignments. Skill mix is the blend of experience and training on a shift. The union ran the survey, so it is not a random sample of HCA nurses.

HCA's spokesperson, Harlow Sumerford, told Wired that nursing leaders, not Timpani, make the final scheduling decisions. Palantir's spokesperson would not be named in Wired's story. Wired noted that the company has said its customers are responsible for the data, policies and decisions. After nurses protested at Palantir's Tampa office on December 2, 2026, [WUSF reported](https://wusf.org/health-news-florida/2026-12-03/hca-nurses-protest-at-tampa-tech-firm-claiming-its-staffing-software-leads-to-havoc) that Palantir had earlier called the union's claims baseless.

## What Did the Lawsuit Against HCA Over Timpani Allege?

The lawsuit alleged that nobody could check Timpani's decisions afterward. The person who sued was Angelique Russell, HCA's former Manager of Data Science, not a nurse. She filed [Russell v. HCA Healthcare](https://storage.courtlistener.com/recap/gov.uscourts.tnmd.110375/gov.uscourts.tnmd.110375.1.0.pdf) in federal court in Nashville on July 15, 2026. The suit, brought under Tennessee's Public Protection Act, is about her firing; Nurse.org calls it a whistleblower suit.

Her complaint alleged that the system "overwrote the data used to generate its predictions on a rolling basis." It also alleged that "audit snapshots had been discontinued to save cost" and that the system "could neither be audited nor reproduced" as a result. Wired reported in October that HCA had yet to respond in court. On November 19, 2026, the court closed the case administratively, pending dismissal. Nurse.org reports that it settled and that the court made no findings.

For a small hospital, the claim that Timpani's records could not be audited raises a plain question. If nobody can show how last month's schedule was made, nobody can answer a nurse or a surveyor who asks why.

## Is a Requested Day Off a Rule or a Preference in an AI Scheduler?

A requested day off can be a rule or a preference, and you should know which before you sign. A rule is something the software will never break, such as approved leave. A preference is something the software balances against covering every shift, cost and fairness, and it can be overridden. HCA's own figure shows red days can be overridden. The sources do not say whether any requests are protected as rules.

HCA has given two figures: 98 percent of requests met (2025) and 1 percent overridden (2026). HCA has not explained the gap in the sources we read. The example below uses the 1 percent figure. It is illustrative, not a real hospital or a customer result.

1. A hospital has 15 nurses. A full-time nurse on 12-hour shifts works 3 shifts a week, so 12 shifts in 28 days leaves about 16 days off. The schedule sets most of those days. Say each nurse asks for 4 specific dates off.
2. A year has 13 four-week schedules, so the staff makes 15 × 4 × 13 = 780 requests in a year.
3. If 1 percent of those requests are scheduled anyway, that is 780 × 0.01 = 7.8, about 8 a year.

On a 15-nurse staff, about eight times a year, a nurse you know works a day they asked to have off. If each nurse asks for 8 dates per four-week schedule, that comes to about 16 a year. You want to know in advance which requests the software may override.

## Who Can Change a Schedule That an AI Built?

At a small hospital, the person who changes the schedule should know the nurses and the unit. A 25-bed hospital usually has one nurse manager, and a 5 a.m. sick call cannot wait in a queue.

Ask any vendor who can move a nurse, approve a swap or fill a callout, and whether that person works at your hospital. Our posts on [whether nurses can trust an AI-generated schedule](/blog/can-nurses-trust-ai-generated-schedule) and [whether AI nurse scheduling is safe](/blog/is-ai-nurse-scheduling-safe) cover how a manager checks a draft before it is posted.

## Can You Check Later Why an AI Scheduler Made a Decision?

Yes, you should be able to. A schedule record needs two things: a copy of the draft the software produced, and a log of every change after that, with who made it and when. Without the draft, you cannot tell the software's choices apart from the changes people made later. In a vendor demo, ask to see both for one past schedule.

Texas gives a small hospital its own reason to keep that record. [Texas Health and Safety Code 257.003](https://codes.findlaw.com/tx/health-and-safety-code/health-safety-sect-257-003) requires a hospital's governing body to adopt, implement and enforce a written nurse staffing policy, and that covers licensed general hospitals, including critical access hospitals. When a nurse or your staffing committee asks whether a shift met that policy, the schedule record is how you answer.

<div class="not-prose overflow-x-auto my-8">
  <table class="min-w-full table-fixed break-words align-top text-sm border border-slate-200 dark:border-slate-700">
    <thead class="bg-slate-50 dark:bg-slate-800">
      <tr>
        <th class="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-700">Question to ask a vendor</th>
        <th class="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-700">Why the HCA dispute raises it</th>
        <th class="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-700">A good answer sounds like</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="px-3 py-2 border-b border-slate-100 dark:border-slate-800">Which of our requests can the software never override?</td>
        <td class="px-3 py-2 border-b border-slate-100 dark:border-slate-800">HCA says nurses are scheduled on 1 percent of requested days off</td>
        <td class="px-3 py-2 border-b border-slate-100 dark:border-slate-800">A named list, such as approved leave, with everything else called a preference</td>
      </tr>
      <tr>
        <td class="px-3 py-2 border-b border-slate-100 dark:border-slate-800">Who at our hospital can change a schedule, and how fast?</td>
        <td class="px-3 py-2 border-b border-slate-100 dark:border-slate-800">Nurses describe problem shifts going to a central team in Nashville</td>
        <td class="px-3 py-2 border-b border-slate-100 dark:border-slate-800">Your nurse manager, the same day, with the change recorded</td>
      </tr>
      <tr>
        <td class="px-3 py-2 border-b border-slate-100 dark:border-slate-800">Can you show us later how a schedule was made?</td>
        <td class="px-3 py-2 border-b border-slate-100 dark:border-slate-800">A lawsuit alleged Timpani's decisions "could neither be audited nor reproduced"</td>
        <td class="px-3 py-2 border-b border-slate-100 dark:border-slate-800">Yes: the software's draft, the posted version, and a log of every change in between</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="not-prose my-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 border-l-4 border-amber-500 dark:border-amber-400 px-6 py-5">
  <p class="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-300 mb-2">Our Take</p>
  <p class="text-sm text-slate-800 dark:text-slate-200 leading-relaxed m-0">
    We do not forecast patient numbers today. A 30-day forecast of patient numbers helps most where those numbers swing in patterns a computer can learn from. A 25-bed hospital has fewer patients, so a few admissions change the picture, and the nurse manager often hears about them first. For a hospital that size, the forecast matters less than who can change the schedule when the forecast is wrong.
  </p>
</div>

## What to Do This Week

1. **List your hard rules.** Write down which requests must never be overridden, such as approved leave or a standing childcare day. In a demo, ask the vendor to enter one and show the software keeping it.
2. **Count last year's red days.** From your posted schedules and time-off requests, count how often a nurse worked a day they asked to have off. That count is your baseline for judging any vendor's claim.
3. **Name who can change the schedule.** Decide who may move a nurse after the schedule is posted. Ask each vendor whether that person can do it directly, at night and on weekends.
4. **Ask for a past schedule in two versions.** Ask a vendor to show one past schedule as their software drafted it, next to the version that was posted.

<div class="not-prose my-12 rounded-xl bg-primary/5 border border-primary/20 px-8 py-10 text-center">
  <p class="text-lg font-semibold text-default mb-2">Running a Critical Access Hospital in Texas?</p>
  <p class="text-muted text-sm mb-6">SimpleScheduleAI is an AI-native nurse scheduling service for hospitals your size. AI builds your schedule, our scheduling team checks it, and your nurse manager approves it. Start with a 30-day free pilot, counted from your first schedule.</p>
  <a href="/how-it-works" class="inline-block bg-primary hover:bg-secondary text-white font-semibold px-6 py-3 rounded-lg transition-colors duration-200">See how it works →</a>
  <p class="mt-4 mb-0 text-sm"><a href="https://cal.com/gautham-8bdvdx/30min" class="text-primary underline">Book a call with our team →</a></p>
</div>

## Frequently Asked Questions

**Q: What is HCA Timpani?**

HCA Timpani is the AI scheduling tool HCA Healthcare co-developed with Palantir. It uses forecasts of patient numbers and staffing needs to build nurse schedules.

**Q: Does Timpani schedule nurses on their requested days off?**

Yes, sometimes. HCA told Wired that Timpani schedules nurses for 1 percent of their requested days off on average. A Missouri nurse told Wired that within a year of Timpani arriving, essentially every nurse there had been scheduled on a day they asked to have off.

**Q: Did HCA settle the Timpani lawsuit?**

Nurse.org reports that Russell v. HCA Healthcare settled in November 2026, and the court closed the case administratively on November 19. The lawsuit was brought by HCA's former data science manager over her firing. No court ruled on its claims about Timpani.

## Sources

1. Jana Price, RN, and Jay Wiley, Nurse.org, "Nurses Push Back on HCA's Palantir-Built AI Scheduler as Whistleblower Suit Settles," December 11, 2026. [nurse.org](https://nurse.org/news/hca-timpani-ai-nurse-scheduling/)
2. Wired, "AI is making a mess of nurses' schedules. They say it's a safety issue," October 2, 2026, read as republished by DNYUZ. [dnyuz.com](https://dnyuz.com/2026/10/02/ai-is-making-a-mess-of-nurses-schedules-they-say-its-a-safety-issue/)
3. AI Now Institute, "AI Comes for Nursing," November 16, 2026. [ainowinstitute.org](https://ainowinstitute.org/publications/ai-comes-for-nursing)
4. National Nurses United, "Nurses report major issues with Palantir health care product," December 2, 2026. [nationalnursesunited.org](https://www.nationalnursesunited.org/press/nurses-report-major-issues-with-palantir-health-care-product)
5. Michael Schlosser, MD, "HCA Healthcare's strategic approach to scaling artificial intelligence," HCA Healthcare Today, July 21, 2026, first published in Management in Healthcare, June 2026. [hcahealthcaretoday.com](https://hcahealthcaretoday.com/2026/07/21/hca-healthcares-strategic-approach-to-scaling-artificial-intelligence/)
6. HCA Healthcare magazine, "Innovative nurse scheduling solutions transforming patient care," April 25, 2025. [magazine.hcahealthcare.com](https://magazine.hcahealthcare.com/digital-exclusives/innovative-nurse-scheduling-solutions-transforming-patient-care/)
7. Russell v. HCA Healthcare, Inc., No. 3:26-cv-00983 (M.D. Tenn.), complaint filed July 15, 2026. The docket shows an order administratively closing the case on November 19, 2026. [CourtListener](https://storage.courtlistener.com/recap/gov.uscourts.tnmd.110375/gov.uscourts.tnmd.110375.1.0.pdf)
8. WGCU staff, WUSF, "HCA nurses protest at Tampa tech firm claiming its staffing software leads to havoc," December 3, 2026. [wusf.org](https://wusf.org/health-news-florida/2026-12-03/hca-nurses-protest-at-tampa-tech-firm-claiming-its-staffing-software-leads-to-havoc)
9. Texas Health and Safety Code 257.003, Nurse Staffing Policy and Plan. [FindLaw](https://codes.findlaw.com/tx/health-and-safety-code/health-safety-sect-257-003)

A note on who wrote this. We build [nurse scheduling software](/nurse-scheduling-software) for [critical access hospitals](/critical-access-hospital-scheduling) in Texas, using [AI nurse scheduling](/ai-nurse-scheduling) to build the drafts, so we sell something in the same category as Timpani. Here are our own answers to the three questions. When a nurse asks for a day off, our team enters the request, and your nurse manager, supervisor or charge nurse approves or declines it. Once approved, the request is leave, and the AI never schedules a nurse on a shift that starts on a day of approved leave. A preferred day off, such as a regular day off each week, is a preference the AI can override. Your nurse manager can change a posted schedule directly, or ask our team to make the change. Changes to a schedule are logged with what changed and when, but the log does not record which person made each change. For each schedule, we keep the AI's latest draft next to the posted version, but not older drafts. We plan each shift to the patient-number levels your hospital sets. If you want to know what we actually do, [here is how it works](/how-it-works).

---

_[Pradeep Pandey](/about/pradeep-pandey) is the co-founder of SimpleScheduleAI, an AI-native nurse scheduling service built for Critical Access Hospitals in Texas. He serves as Deputy General Manager of Operations at Apollo Hospitals and holds an MBA from IIM Trichy._
[LinkedIn →](https://www.linkedin.com/in/pradeep-pandeyji/)
