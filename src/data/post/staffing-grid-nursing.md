---
draft: false
publishDate: 2026-12-02T00:00:00Z
author: 'Pradeep Pandey'
title: 'Staffing Grid in Nursing: How a Small Hospital Builds One and Works Out HPPD'
excerpt: >
  On a day with three patients, a 25-bed hospital's nursing hours per patient day can run more than
  twice what they do with twelve. The staffing grid explains why, and why that number is expected.
image: https://images.unsplash.com/photo-1584982751601-97dcc096659c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80
imageCredit: 'Photo on Unsplash'
category: Healthcare Operations
postType: mofu
tags:
  - nurse-staffing
  - nurse-scheduling
  - critical-access-hospitals
  - healthcare-operations
metadata:
  canonical: 'https://simplescheduleai.com/blog/staffing-grid-nursing'
  description: 'How a 25-bed hospital builds a nursing staffing grid by census, with RN, LVN and CNA counts for day and night, and how to work out nursing hours per patient day from it.'
---

## Key Takeaways

- **A staffing grid is a table of how many RNs, LVNs and aides each shift needs at each patient count.** [Washington's state staffing-plan form](https://www.doh.wa.gov/sites/default/files/hospital-policies/MulticareGoodSamaritanNS.pdf) calls the same table a staffing matrix.
- **Texas asks for minimum staffing levels by unit and shift.** The [Texas hospital licensing rule](https://www.law.cornell.edu/regulations/texas/26-Tex-Admin-Code-SS-505-41) wants them based partly on the number of patients, and recalculated at least annually. A grid by census is one way to write them down.
- **Nursing hours per patient day (HPPD) divides a day's nursing hours by the patients counted at midnight.** Write down whether your hospital counts hours worked or hours paid, and keep it the same each month.
- **The bottom row of a small hospital's grid starts from a legal floor.** Texas requires an RN on duty in each building with patients present. The hospital's own plan adds the rest of the row. The fixed bottom row makes HPPD high on quiet days, and a high number on those days is expected.
- **We found no published HPPD target for a Critical Access Hospital.** Compare your unit with its own past months instead of a large hospital's number.

## Table of Contents

- [What Is a Staffing Grid in Nursing?](#what-is-a-staffing-grid-in-nursing)
- [What Goes in a Staffing Grid at a 25-Bed Hospital?](#what-goes-in-a-staffing-grid-at-a-25-bed-hospital)
- [Does Texas Require a Staffing Grid?](#does-texas-require-a-staffing-grid)
- [What Does a Staffing Grid Look Like for a 25-Bed Hospital's Inpatient Unit?](#what-does-a-staffing-grid-look-like-for-a-25-bed-hospitals-inpatient-unit)
- [What Is Nursing Hours per Patient Day (HPPD)?](#what-is-nursing-hours-per-patient-day-hppd)
- [How Do You Calculate Nursing Hours per Patient Day?](#how-do-you-calculate-nursing-hours-per-patient-day)
- [Do Worked Hours or Paid Hours Go Into HPPD?](#do-worked-hours-or-paid-hours-go-into-hppd)
- [Why Is HPPD So High at a Small Hospital on a Low-Census Day?](#why-is-hppd-so-high-at-a-small-hospital-on-a-low-census-day)
- [Where Do Swing-Bed Patients Fit in the Staffing Grid?](#where-do-swing-bed-patients-fit-in-the-staffing-grid)
- [Is There a Standard HPPD for a Critical Access Hospital?](#is-there-a-standard-hppd-for-a-critical-access-hospital)
- [How Does SimpleScheduleAI Use a Staffing Grid?](#how-does-simplescheduleai-use-a-staffing-grid)
- [What to Do This Week](#what-to-do-this-week)
- [Frequently Asked Questions](#frequently-asked-questions)

A staffing grid answers the charge nurse's first question of every shift: with this many patients, how many nurses do we need? This guide shows how a 25-bed hospital builds one, with an illustrative grid for an inpatient unit. It then shows how to work out nursing hours per patient day (HPPD) from the grid, and why a small hospital's HPPD swings so much from day to day.

## What Is a Staffing Grid in Nursing?

A staffing grid is a table that says how many RNs, LVNs and aides each shift needs at each patient count. Each row is a census band, meaning a range of patient counts such as 5 to 8 patients. Each column is a shift and a role.

Washington State requires hospitals to file their staffing plans on a uniform form, and its patient-volume template is built the same way. It has columns for "Census", "Shift Type", "Shift Length in Hours" and the minimum number of RNs, LPNs and CNAs. Its minimums cover RNs, LPNs, CNAs and UAPs, meaning unlicensed assistive personnel such as aides. The form defines each minimum as "based on the average needs of the unit such as patient acuity, staff skill level, and patient care activities."

A grid is one part of the staffing plan. The plan also covers how the hospital adjusts staffing, who reviews it and how often. Our guide to [nurse staffing ratios at a critical access hospital](/blog/nurse-staffing-ratios-critical-access-hospital) covers the plan itself.

## What Goes in a Staffing Grid at a 25-Bed Hospital?

A small hospital's grid usually needs six things:

1. **Census bands.** Ranges of patient counts, from the fewest patients the unit takes to its full bed count.
2. **Day and night columns.** A night shift can run with fewer staff than a day shift at the same census.
3. **RN, LVN and CNA counts in each cell.** In Texas a licensed practical nurse is called a licensed vocational nurse (LVN).
4. **Charge nurse coverage.** At a small hospital the [charge nurse](/blog/what-is-a-charge-nurse) may be one of the RNs on the grid who also takes patients. If so, say so on the grid.
5. **A floor row.** The fewest staff the unit can ever run with while patients are present, set by law and by your own plan.
6. **Who else counts.** If the emergency department nurse is the building's only RN on some nights, the grid should say so, so everyone knows which RN is on duty for the building that night.

One Washington critical access hospital shows the shape. A [snapshot hosted by Washington's Department of Health](https://doh.wa.gov/sites/default/files/2026-03/609-NonDOH-FerryCountyMemorialHospitalSnapshot.pdf) describes Ferry County Memorial Hospital as a 25-bed critical access hospital.

The hospital's [2022 nurse staffing matrix](https://doh.wa.gov/sites/default/files/legacy/Documents/2300/HospPolicies/FerryCountyNS.pdf) says: "RN, LPN and/or NAC coverage will be based on minimum staffing requirements/current census." NAC is the matrix's abbreviation for a nursing assistant-certified, Washington's title for a CNA. For acute care, the matrix sets "1 Registered Nurse or LPN for one to six patients depending on their acuity."

The matrix is one hospital's 2022 policy under Washington rules, shown here only for its shape.

A grid is a census tool. When the patients are sicker than the count suggests, a hospital can move the shift up a band. Our guide to [acuity-based staffing at a small hospital](/blog/acuity-based-staffing-small-hospital) covers that adjustment.

## Does Texas Require a Staffing Grid?

Texas does not require a document called a staffing grid, but it does require the numbers a grid holds. Under the [Texas hospital licensing rule, 26 TAC 505.41 (Texas Administrative Code)](https://www.law.cornell.edu/regulations/texas/26-Tex-Admin-Code-SS-505-41), every hospital must have a written nurse staffing plan. The plan must "set minimum staffing levels for patient care units," based in part on the "number of patients for whom care is being provided." The rule adds two more requirements:

- The levels must be "recalculated at least annually, or as necessary."
- The plan must include "a method for adjusting the staffing plan shift to shift for each patient care unit."

In our reading, a grid by census band is one way to meet both parts. The rule itself never uses the words "grid" or "census".

Two floors sit under every Texas grid. The federal floor, [42 CFR 485.631(a)(5)](https://www.ecfr.gov/current/title-42/chapter-IV/subchapter-G/part-485/subpart-F/section-485.631) in the Code of Federal Regulations, requires a registered nurse, clinical nurse specialist or licensed practical nurse on duty whenever a Critical Access Hospital has inpatients. The Texas floor is stricter, and for a hospital with one building it means an RN on duty whenever patients are present. The Texas rule reads: "An RN shall be on duty in each building of a licensed hospital that contains at least one nursing unit where patients are present."

## What Does a Staffing Grid Look Like for a 25-Bed Hospital's Inpatient Unit?

Here is an illustrative grid. It is a made-up unit to show the shape, not a real hospital or a customer result. The grid starts from these values:

- One medical-surgical and swing-bed unit at a 25-bed hospital, with up to 20 patients. Acute and swing-bed patients use the same beds.
- Two 12-hour shifts a day, day and night.
- Patients are counted once a day, at midnight.
- The charge nurse is one of the RNs on each shift and also takes patients.

<div class="not-prose overflow-x-auto my-8">
  <table class="w-full text-sm border-collapse table-fixed break-words align-top">
    <thead>
      <tr class="bg-slate-100">
        <th class="text-left p-3 border border-slate-200">Band</th>
        <th class="text-left p-3 border border-slate-200">Patients at midnight</th>
        <th class="text-left p-3 border border-slate-200">Day shift: RN / LVN / CNA</th>
        <th class="text-left p-3 border border-slate-200">Night shift: RN / LVN / CNA</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="p-3 border border-slate-200">A (floor)</td>
        <td class="p-3 border border-slate-200">1 to 4</td>
        <td class="p-3 border border-slate-200">1 / 1 / 1</td>
        <td class="p-3 border border-slate-200">1 / 0 / 1</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200">B</td>
        <td class="p-3 border border-slate-200">5 to 8</td>
        <td class="p-3 border border-slate-200">2 / 1 / 1</td>
        <td class="p-3 border border-slate-200">1 / 1 / 1</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200">C</td>
        <td class="p-3 border border-slate-200">9 to 12</td>
        <td class="p-3 border border-slate-200">2 / 1 / 2</td>
        <td class="p-3 border border-slate-200">2 / 1 / 1</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200">D</td>
        <td class="p-3 border border-slate-200">13 to 16</td>
        <td class="p-3 border border-slate-200">3 / 1 / 2</td>
        <td class="p-3 border border-slate-200">2 / 1 / 2</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200">E</td>
        <td class="p-3 border border-slate-200">17 to 20</td>
        <td class="p-3 border border-slate-200">3 / 2 / 2</td>
        <td class="p-3 border border-slate-200">3 / 1 / 2</td>
      </tr>
    </tbody>
  </table>
</div>

This grid is for a medical-surgical and swing-bed unit, and it does not fit an intensive care unit (ICU). An ICU needs its own grid, built around its own patients and its own staffing rules.

Band A keeps an RN on every shift because of the Texas rule above; the federal rule alone would accept an LVN. The LVN and CNA in band A come from the hospital's own plan. Above band A, each band adds staff as the patient count grows, and the night column runs a little leaner than the day column.

## What Is Nursing Hours per Patient Day (HPPD)?

Nursing hours per patient day is the nursing hours in a day divided by the patients on the unit that day. A patient day is one patient in one bed for a day, usually counted at midnight. HPPD turns a grid into one number you can compare from month to month.

The CDC's [nurse staffing hours protocol](https://www.cdc.gov/nhsn/psc/nshi/Nurse-Staffing-Indicator-Protocol508c.pdf) gives one detailed definition. It counts "registered nurse (RN), licensed vocational/practical nurse (LVN/LPN), and unlicensed assistive personnel (UAP)," including agency staff. It counts patients once a day, "typically conducted at midnight." The protocol covers critical care units only, and reporting is optional, so a small hospital can borrow its definition without any reporting duty.

A staffing grid and HPPD are two views of the same table. Washington's state form shows this: next to each census row, it works out the hours per patient that the row's staff add up to.

## How Do You Calculate Nursing Hours per Patient Day?

Add up the nursing hours for the day, then divide by the number of patients. Here it is with the hours the illustrative grid plans at 12 patients, which is band C:

1. Band C puts 5 staff on the day shift: 2 RNs + 1 LVN + 2 CNAs = 5.
2. Each works 12 hours, so the day shift is 5 × 12 = 60 hours.
3. Band C puts 4 staff on the night shift: 2 RNs + 1 LVN + 1 CNA = 4.
4. The night shift is 4 × 12 = 48 hours.
5. The day's nursing hours are 60 + 48 = 108 hours.
6. The midnight count is 12 patients, which is 12 patient days.
7. HPPD is 108 ÷ 12 = 9.0 hours per patient day.

You can work out the same number for one role, such as RNs:

8. RN hours are 2 RNs × 12 on days plus 2 RNs × 12 on nights, which is 24 + 24 = 48 hours.
9. RN HPPD is 48 ÷ 12 = 4.0.

## Do Worked Hours or Paid Hours Go Into HPPD?

It depends on the definition your hospital uses, because there is no single standard. An [American Nurse Journal article](https://www.myamericannurse.com/hours-per-patient-day-understanding-key-measure-productivity/) on HPPD, citing a 2012 analysis by Habasevich, puts it this way: "there is no single standard to calculate HPPD."

The CDC protocol counts hours actually worked, "including overtime." It leaves out vacation, sick and leave time, orientation and education, and time not worked because of low census. A nurse-staffing committee glossary hosted by the [Washington State Nurses Association](https://cdn.wsna.org/assets/entry-assets/2770/Budgeting-and-Staffing-Terminology.doc) allows either "Total paid hours or Productive Hours," meaning hours worked.

Pick one, write it down with your HPPD figures, and keep it the same month to month. Paid and worked hours can differ on the same day. Here is the 12-patient day from above when one night CNA calls out sick, is paid sick time, and nobody replaces them. That CNA's 12 hours are paid but not worked:

<div class="not-prose overflow-x-auto my-8">
  <table class="w-full text-sm border-collapse table-fixed break-words align-top">
    <thead>
      <tr class="bg-slate-100">
        <th class="text-left p-3 border border-slate-200">Hours</th>
        <th class="text-left p-3 border border-slate-200">Paid hours (including the CNA's sick time)</th>
        <th class="text-left p-3 border border-slate-200">Worked hours</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="p-3 border border-slate-200">Day shift</td>
        <td class="p-3 border border-slate-200">60</td>
        <td class="p-3 border border-slate-200">60</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200">Night shift</td>
        <td class="p-3 border border-slate-200">48</td>
        <td class="p-3 border border-slate-200">48 − 12 (the absent CNA's shift) = 36</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200">Total for the day</td>
        <td class="p-3 border border-slate-200">60 + 48 = 108</td>
        <td class="p-3 border border-slate-200">60 + 36 = 96</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200">HPPD at 12 patients</td>
        <td class="p-3 border border-slate-200">108 ÷ 12 = 9.0</td>
        <td class="p-3 border border-slate-200">96 ÷ 12 = 8.0</td>
      </tr>
    </tbody>
  </table>
</div>

If your hospital tracks HPPD against the budget, our guide to [position control in nursing](/blog/position-control-nursing) covers how budgeted positions and the schedule drift apart.

## Why Is HPPD So High at a Small Hospital on a Low-Census Day?

HPPD is high on a quiet day because the bottom band does not shrink with the census. The law keeps an RN on duty with even one patient, and the hospital's plan adds the rest of band A. So a few patients share a fixed number of nurse hours. Here is the same grid at three patient counts, using whole days:

<div class="not-prose overflow-x-auto my-8">
  <table class="w-full text-sm border-collapse table-fixed break-words align-top">
    <thead>
      <tr class="bg-slate-100">
        <th class="text-left p-3 border border-slate-200">Step</th>
        <th class="text-left p-3 border border-slate-200">3 patients (band A)</th>
        <th class="text-left p-3 border border-slate-200">9 patients (band C)</th>
        <th class="text-left p-3 border border-slate-200">12 patients (band C)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="p-3 border border-slate-200">Day shift hours</td>
        <td class="p-3 border border-slate-200">3 staff (1 RN + 1 LVN + 1 CNA) × 12 = 36</td>
        <td class="p-3 border border-slate-200">5 staff × 12 = 60</td>
        <td class="p-3 border border-slate-200">5 staff × 12 = 60</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200">Night shift hours</td>
        <td class="p-3 border border-slate-200">2 staff (1 RN + 0 LVN + 1 CNA) × 12 = 24</td>
        <td class="p-3 border border-slate-200">4 staff × 12 = 48</td>
        <td class="p-3 border border-slate-200">4 staff × 12 = 48</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200">Total hours</td>
        <td class="p-3 border border-slate-200">36 + 24 = 60</td>
        <td class="p-3 border border-slate-200">60 + 48 = 108</td>
        <td class="p-3 border border-slate-200">60 + 48 = 108</td>
      </tr>
      <tr>
        <td class="p-3 border border-slate-200">HPPD</td>
        <td class="p-3 border border-slate-200">60 ÷ 3 = 20.0</td>
        <td class="p-3 border border-slate-200">108 ÷ 9 = 12.0</td>
        <td class="p-3 border border-slate-200">108 ÷ 12 = 9.0</td>
      </tr>
    </tbody>
  </table>
</div>

At 3 patients, HPPD is 20.0, more than twice the 9.0 at 12 patients. Within band C, the same 108 hours give 12.0 at 9 patients and 9.0 at 12. So a high HPPD on a quiet day can simply reflect the bottom band's fixed staffing. Our guide to [low census at a small hospital](/blog/low-census-small-hospital) covers who goes home when census drops below what the shift was staffed for.

## Where Do Swing-Bed Patients Fit in the Staffing Grid?

Swing-bed patients belong in the same grid as acute patients when they use the same beds and the same nurses. At a Critical Access Hospital, swing beds come out of the same 25-bed limit, so the midnight count should include them. Our guide to [what a swing bed is](/blog/what-is-a-swing-bed) covers the program.

Keep two nursing-home terms apart. Nursing homes measure staffing in hours per resident day (HPRD), and they report staffing through the federal Payroll-Based Journal (PBJ). A Critical Access Hospital's swing beds are exempt from PBJ. Our guide to [PBJ reporting](/blog/cms-pbj-reporting-scheduling-software) covers who owes it.

Some grids give longer-stay patients their own row. If your long-stay swing-bed patients need less nursing care than your acute patients, a separate row lets the grid show that. Ferry County's matrix staffs "Long-Term Swing Bed" at "1 - Registered Nurse or LPN for one to sixteen residents."

## Is There a Standard HPPD for a Critical Access Hospital?

No, we found no published HPPD target for a Critical Access Hospital. A 25-bed hospital's HPPD can be driven by its bottom-band staffing on quiet days, so a large hospital's number is a poor fit.

In our research before building SimpleScheduleAI, the Critical Access Hospitals we looked at did not use HPPD actively. Those hospitals planned staffing by census bands instead. Texas names "nursing care hours per patient day" only as one example of an outcome a staffing plan's review may use, next to vacancy, turnover and overtime rates.

If your hospital does track HPPD, compare each month with the same month last year and with your own grid. A rise with no change in census means more nursing hours went into the same patients, for example extra staff called in.

## How Does SimpleScheduleAI Use a Staffing Grid?

SimpleScheduleAI is an AI-native nurse scheduling service for Texas Critical Access Hospitals. The AI builds the schedule, our scheduling team checks it, and the nurse manager approves it. Your staffing grid is what the schedule is built from.

At onboarding, our team sets up your grid with you as census bands for each unit. Each band maps a range of patient counts to the RNs, LVNs, CNAs and charge nurses a shift needs, with separate numbers for nights where your grid has them. We set the bands to cover your unit's full census range, so every patient count the unit can hold has a band. When you tell us a shift's census has changed, its requirement moves to the matching band, and a higher acuity level can add staff on top.

SimpleScheduleAI does not calculate HPPD today. If your hospital needs HPPD, tell us and we can set it up during onboarding.

SimpleScheduleAI is [nurse scheduling software](/nurse-scheduling-software) delivered as a service, using [AI nurse scheduling](/ai-nurse-scheduling) to build the drafts. Our page on [critical access hospital scheduling](/critical-access-hospital-scheduling) explains how the service fits a small hospital, and [how it works](/how-it-works) walks through a scheduling cycle.

<div class="not-prose my-10 rounded-xl bg-amber-50 border-l-4 border-amber-500 px-6 py-5">
  <p class="text-xs font-semibold uppercase tracking-widest text-amber-700 mb-2">Our Take</p>
  <p class="text-sm text-slate-800 leading-relaxed m-0">
    Our view is to build the grid from the floor up. Start the bottom band with what the law requires, an RN on duty in each building with patients, then add staff band by band as the census grows. Review the whole grid at least once a year, as Texas requires for staffing levels, and whenever the unit's patients change.
  </p>
</div>

## What to Do This Week

1. **Pull last month's midnight census.** For each day, note the patient count, and find the lowest and highest counts.
2. **Write your grid as a table.** One row per census band, day and night columns, RN, LVN and CNA counts in each cell. Start the bottom row with the floor Texas requires.
3. **Check the grid against your written staffing plan.** If the plan has no numbers per shift, bring the grid to your nurse staffing committee. [Texas Health and Safety Code 257.004](https://codes.findlaw.com/tx/health-and-safety-code/health-safety-sect-257-004/) requires one, with at least 60 percent direct-care registered nurses.
4. **Pick one HPPD definition.** Write down worked or paid hours, which roles count, and the midnight count, and keep that note with your HPPD figures.
5. **Work out HPPD for one busy day and one quiet day.** Use the grid, then compare with the hours actually worked those days.

<div class="not-prose my-12 rounded-xl bg-primary/5 border border-primary/20 px-8 py-10 text-center">
  <p class="text-lg font-semibold text-default mb-2">Get a schedule built from your own staffing grid.</p>
  <p class="text-muted text-sm mb-6">SimpleScheduleAI sets up your census bands at onboarding and builds each schedule to those requirements. Start with a 30-day free pilot, counted from your first schedule.</p>
  <a href="/how-it-works" class="inline-block bg-primary hover:bg-secondary text-white font-semibold px-6 py-3 rounded-lg transition-colors duration-200">See how it works →</a>
  <p class="mt-4 mb-0 text-sm"><a href="https://cal.com/gautham-8bdvdx/30min" class="text-primary underline">Book a call with our team →</a></p>
</div>

## Frequently Asked Questions

### The basics

**Q: Is a staffing grid the same as a staffing plan?**

A staffing grid is one part of a staffing plan. The grid holds the staff counts by census and shift; the plan also covers how staffing is adjusted, who reviews it and how often.

**Q: Is a staffing grid the same as a nurse-to-patient ratio?**

A staffing grid and a ratio are related but different. A ratio caps the patients per nurse; a grid lists the full staff for each census band, including LVNs and aides, so it can hold a ratio inside it.

### Calculating HPPD

**Q: How do you calculate nursing hours per patient day?**

Add up the nursing hours for the day and divide by the patients counted at midnight. With 108 nursing hours and 12 patients, HPPD is 108 ÷ 12 = 9.0.

**Q: What is the difference between HPPD and HPRD?**

HPPD is hours per patient day, a hospital measure. HPRD is hours per resident day, the measure used for nursing homes.

### Texas rules

**Q: Does Texas require HPPD reporting?**

We found no Texas rule requiring HPPD reporting. The Texas licensing rule names nursing care hours per patient day only as one example of an outcome a staffing plan's review may use.

**Q: How often must a Texas hospital update its staffing levels?**

The Texas licensing rule says minimum staffing levels must be recalculated at least annually, or as necessary.

## Sources

1. [26 TAC 505.41, Nursing services](https://www.law.cornell.edu/regulations/texas/26-Tex-Admin-Code-SS-505-41), Texas hospital licensing rules, via Cornell LII.
2. [42 CFR 485.631, Condition of participation: Staffing and staff responsibilities](https://www.ecfr.gov/current/title-42/chapter-IV/subchapter-G/part-485/subpart-F/section-485.631), via eCFR.
3. MultiCare Good Samaritan Hospital staffing plan on Washington's uniform form (DOH 346-154), effective January 1, 2026. [Washington State Department of Health](https://www.doh.wa.gov/sites/default/files/hospital-policies/MulticareGoodSamaritanNS.pdf).
4. Ferry County Memorial Hospital, Nurse Staffing Matrix, policy 14.1.013, revised February 10, 2022. [Washington State Department of Health](https://doh.wa.gov/sites/default/files/legacy/Documents/2300/HospPolicies/FerryCountyNS.pdf).
5. CDC National Healthcare Safety Network, Nurse Staffing Hours Indicator protocol, August 2023. [cdc.gov](https://www.cdc.gov/nhsn/psc/nshi/Nurse-Staffing-Indicator-Protocol508c.pdf).
6. Fike GC, Smith-Stoner M, "Hours per patient day: Understanding this key measure of productivity," American Nurse Journal, April 2016. [myamericannurse.com](https://www.myamericannurse.com/hours-per-patient-day-understanding-key-measure-productivity/).
7. Texas Health and Safety Code 257.004, Nurse Staffing Committee. [FindLaw](https://codes.findlaw.com/tx/health-and-safety-code/health-safety-sect-257-004/).
8. Barbara Hyland-Hill, Ruckelshaus Nurse Staffing Steering Committee, "Budgeting and Staffing Terminology," July 2010. [Washington State Nurses Association](https://cdn.wsna.org/assets/entry-assets/2770/Budgeting-and-Staffing-Terminology.doc).

---

_[Pradeep Pandey](/about/pradeep-pandey) is the co-founder of SimpleScheduleAI, an AI-native nurse scheduling service built for Critical Access Hospitals in Texas. He serves as Deputy General Manager of Operations at Apollo Hospitals and holds an MBA from IIM Trichy._
[LinkedIn →](https://www.linkedin.com/in/pradeep-pandeyji/)
