# 30-day free pilot line in existing posts: rollout plan (2026-12-30)

**Status: DONE 2026-12-30 in one pass, all 150 files** (founder: "Do it today"). The batches below
were not used; they stay as the click ranking. The "After batch 3" steps are done too: check-blog
12a1b has no date cutoff and checks the line inside each post's CTA box, matched to its offer; the
template and the facts dossier say the rollout is finished.

Founder 2026-12-30: the 30-day free pilot goes on pages and CTAs now and into every new post
(check-blog 12a1b), and into existing blogs and articles "slowly over the coming days". This plan
covers the existing ones. Nothing here runs without his go on each batch.

## What changes in each post

One sentence, added to the end of the grey description line inside the post's single CTA box
(the `<p class="text-muted ...">` under the bold CTA heading):

> Start with a 30-day free pilot, counted from your first schedule.

Checked 2026-12-30: all 150 live files (124 posts, 26 Newsroom articles) have exactly that CTA box,
and every one is service-led: 121 use the "See how it works" button, 16 "See pricing", and the other 13
link one of those two pages with a different label. None
is software-led, so none needs the software's trial line. Nothing else in the post changes: no
title, no headings, no body text.

## Why in batches, and what it does to measurement

- 82 of the 150 files got the two-offer wording on 2026-12-30 (git diff 9b6fda00..HEAD); the other 68
  were left alone. The SEO desk holds each page for 28 days and cannot read a per-page verdict when a
  second edit overlaps the first, so for the 82 the line is cleanest added the same day. For the 68,
  the date makes no difference to measurement.
- A sentence in the CTA box sits below the article and is unlikely to move rankings
  (a hypothesis; the test is the launch read against `docs/seo/data/two-offer-baseline-2026-12/`).
  Its job is conversion, which we measure by `generate_lead` and `book_call_click` events from blog
  pages, not by clicks.
- Recommended: judge the launch site-wide against the baseline (the plan already said so), and add
  the line in three batches from 2 January. Alternative: wait until the per-page reads on
  27 January 2027 and start then, which keeps those reads clean but leaves most readers without
  the offer for four weeks.

## The batches (ranked by Google clicks in the 90 days to 2026-12-28)

Post clicks in that window: 1,033.

### Batch 1: 2 January, 20 files, 873 clicks (85%)

- `/blog/12-hour-hospital-shifts-scheduling` (325 clicks, 34,357 impressions)
- `/blog/cna-patient-ratio-laws-by-state` (76 clicks, 14,354 impressions)
- `/blog/nurse-to-patient-ratios-by-state` (68 clicks, 6,556 impressions)
- `/blog/free-nurse-scheduling-software` (67 clicks, 4,710 impressions)
- `/blog/fair-holiday-rotation-nurses-cah` (47 clicks, 2,045 impressions)
- `/blog/nurse-staffing-relief-factor` (38 clicks, 2,867 impressions)
- `/blog/best-nurse-scheduling-software-2026` (36 clicks, 4,204 impressions)
- `/blog/nursegrid-alternatives` (28 clicks, 1,120 impressions)
- `/blog/critical-access-hospitals-in-texas` (24 clicks, 1,247 impressions)
- `/blog/what-is-symplr-smart-square` (22 clicks, 4,108 impressions)
- `/blog/what-is-the-nurse-scheduling-problem` (20 clicks, 2,007 impressions)
- `/blog/what-is-nursing-overtime` (17 clicks, 5,105 impressions)
- `/blog/mandatory-nurse-overtime-by-state` (16 clicks, 2,732 impressions)
- `/blog/nurse-scheduling-software-pricing` (15 clicks, 1,565 impressions)
- `/blog/nursing-staff-scheduling-small-hospital` (15 clicks, 796 impressions)
- `/blog/safe-harbor-nursing-texas` (14 clicks, 1,636 impressions)
- `/blog/nurse-staffing-ratios-critical-access-hospital` (13 clicks, 948 impressions)
- `/blog/nurse-schedule-generator` (12 clicks, 509 impressions)
- `/blog/best-nurse-scheduling-app` (10 clicks, 2,770 impressions)
- `/blog/acuity-based-staffing-small-hospital` (10 clicks, 1,690 impressions)

### Batch 2: 6 January, 50 files, 127 clicks (12%)

The next 30 by clicks, plus every remaining buyer-intent post (postType bofu or comparison),
because those readers are closest to choosing.

- `/blog/joint-commission-nurse-staffing-standards` (9 clicks, 856 impressions)
- `/blog/8-hour-vs-12-hour-nursing-shifts` (7 clicks, 3,218 impressions)
- `/blog/m7-health-vs-simplescheduleai` (7 clicks, 1,364 impressions)
- `/articles/texas-medicaid-retroactive-coverage-2027` (7 clicks, 709 impressions)
- `/blog/free-nurse-schedule-templates` (7 clicks, 353 impressions)
- `/blog/texas-nursing-overtime-compliance-cah` (6 clicks, 1,138 impressions)
- `/blog/low-census-small-hospital` (5 clicks, 5,329 impressions)
- `/articles/hca-timpani-ai-nurse-scheduling-small-hospital` (5 clicks, 344 impressions)
- `/articles/rural-hospital-closures-mortality-texas-jama` (5 clicks, 342 impressions)
- `/blog/nurse-staffing-models` (5 clicks, 199 impressions)
- `/blog/what-is-a-nurse-manager` (4 clicks, 2,899 impressions)
- `/blog/shiftwizard-vs-managed-service` (4 clicks, 2,009 impressions)
- `/blog/qgenda-alternatives` (4 clicks, 1,294 impressions)
- `/blog/best-per-diem-nurse-scheduling-software` (4 clicks, 989 impressions)
- `/blog/island-shifts-night-nurses-cah` (4 clicks, 509 impressions)
- `/blog/what-is-nurse-rostering` (4 clicks, 274 impressions)
- `/blog/m7-health-alternatives` (3 clicks, 986 impressions)
- `/blog/cyclical-scheduling-vs-self-scheduling-small-hospital` (3 clicks, 595 impressions)
- `/blog/onshift-alternatives` (3 clicks, 324 impressions)
- `/articles/cms-care-rule-cah-emergency-training` (3 clicks, 145 impressions)
- `/blog/best-nurse-scheduling-software-critical-access-hospitals` (2 clicks, 1,889 impressions)
- `/blog/what-is-a-float-pool-nurse` (2 clicks, 1,517 impressions)
- `/blog/what-is-nursegrid-manager` (2 clicks, 1,337 impressions)
- `/blog/ukg-migration-small-hospital` (2 clicks, 1,228 impressions)
- `/blog/nurse-manager-vs-charge-nurse` (2 clicks, 1,128 impressions)
- `/blog/kronos-nurse-scheduling-problems-small-hospitals` (2 clicks, 562 impressions)
- `/blog/fair-nurse-schedule-small-hospital` (2 clicks, 543 impressions)
- `/blog/smartlinx-alternatives` (2 clicks, 390 impressions)
- `/articles/texas-medicaid-expansion-earliest-date` (2 clicks, 167 impressions)
- `/blog/staffing-grid-nursing` (2 clicks, 166 impressions)
- `/blog/qgenda-vs-shiftwizard-vs-simplescheduleai` (1 clicks, 647 impressions)
- `/blog/best-charge-nurse-scheduling-software` (1 clicks, 620 impressions)
- `/blog/best-scheduling-software-25-bed-hospital` (1 clicks, 487 impressions)
- `/blog/smart-square-alternatives-small-rural-hospitals` (1 clicks, 458 impressions)
- `/blog/best-scheduling-software-icu-nurses` (1 clicks, 227 impressions)
- `/blog/ukg-alternatives-small-hospitals` (1 clicks, 214 impressions)
- `/blog/nurse-scheduling-software-vs-excel` (1 clicks, 120 impressions)
- `/blog/inhouse-health-vs-simplescheduleai` (1 clicks, 50 impressions)
- `/blog/nurse-rostering-vs-scheduling-software` (0 clicks, 1,535 impressions)
- `/blog/schedule360-alternatives` (0 clicks, 469 impressions)
- `/blog/tcp-scheduling-software-vs-managed-service` (0 clicks, 324 impressions)
- `/blog/best-tcp-alternative-for-cah` (0 clicks, 319 impressions)
- `/blog/aladtec-alternatives` (0 clicks, 311 impressions)
- `/blog/shiftwizard-alternatives` (0 clicks, 220 impressions)
- `/blog/deputy-alternatives-healthcare` (0 clicks, 130 impressions)
- `/blog/best-nurse-scheduling-software-texas` (0 clicks, 75 impressions)
- `/blog/what-is-clinical-scheduling` (0 clicks, 71 impressions)
- `/blog/ai-nurse-scheduling-vs-traditional` (0 clicks, 33 impressions)
- `/blog/managed-service-vs-scheduling-software` (0 clicks, 32 impressions)
- `/blog/aladtec-vs-managed-service` (0 clicks, 0 impressions)

### Batch 3: 9 January, 80 files, 33 clicks (3%)

Everything else, including the remaining Newsroom articles.

- `/articles/northern-maine-medical-center-er-nurse-schedule` (2 clicks, 155 impressions)
- `/blog/nurse-staffing-texas-2026` (2 clicks, 97 impressions)
- `/blog/nurse-manager-scheduling-time-breakdown` (2 clicks, 90 impressions)
- `/blog/self-scheduling-manager-workload-trap` (2 clicks, 75 impressions)
- `/articles/critical-access-conversion-nurse-staffing` (2 clicks, 34 impressions)
- `/articles/rural-health-transformation-deadline-nurse-salaries` (2 clicks, 21 impressions)
- `/blog/clinical-ladder-nursing` (1 clicks, 643 impressions)
- `/blog/physician-medical-staff-scheduling-small-hospital` (1 clicks, 510 impressions)
- `/blog/nurse-scheduling-software-reliability-crashes` (1 clicks, 472 impressions)
- `/blog/what-is-a-swing-bed` (1 clicks, 433 impressions)
- `/blog/nurse-scheduling-app-login-problems` (1 clicks, 305 impressions)
- `/blog/what-is-a-baylor-shift` (1 clicks, 257 impressions)
- `/blog/after-hours-callout-coverage-small-hospitals` (1 clicks, 197 impressions)
- `/blog/how-ai-builds-a-nurse-schedule` (1 clicks, 188 impressions)
- `/blog/nurse-scheduling-software-implementation-time` (1 clicks, 183 impressions)
- `/articles/july-2026-nurse-strikes-staffing` (1 clicks, 151 impressions)
- `/blog/how-to-handle-nurse-callouts` (1 clicks, 144 impressions)
- `/blog/scheduling-software-vendor-acquisition-support` (1 clicks, 142 impressions)
- `/articles/cms-c-0896-emergency-protocols-critical-access-hospitals` (1 clicks, 92 impressions)
- `/blog/nurse-scheduling-metrics-small-hospital` (1 clicks, 79 impressions)
- `/articles/texas-medicaid-freeze-critical-access-hospitals` (1 clicks, 66 impressions)
- `/blog/is-ai-nurse-scheduling-safe` (1 clicks, 51 impressions)
- `/blog/self-scheduling-problems-critical-access-hospital` (1 clicks, 39 impressions)
- `/blog/nurse-retention-strategies-rural-hospital` (1 clicks, 38 impressions)
- `/blog/healthcare-scheduling-crisis` (1 clicks, 28 impressions)
- `/blog/can-nurses-trust-ai-generated-schedule` (1 clicks, 13 impressions)
- `/blog/can-microsoft-copilot-generate-nurse-schedule` (1 clicks, 12 impressions)
- `/blog/prn-pool-critical-access-hospital` (0 clicks, 526 impressions)
- `/blog/critical-access-hospital-requirements` (0 clicks, 496 impressions)
- `/blog/what-is-a-charge-nurse` (0 clicks, 457 impressions)
- `/blog/cms-pbj-reporting-scheduling-software` (0 clicks, 245 impressions)
- `/blog/hospital-staff-scheduling-software-critical-access` (0 clicks, 217 impressions)
- `/blog/nurse-on-call-schedule` (0 clicks, 155 impressions)
- `/blog/home-health-care-scheduling-vs-hospital` (0 clicks, 117 impressions)
- `/blog/december-nurse-callout-surge-cah` (0 clicks, 115 impressions)
- `/blog/switching-from-excel-to-nurse-scheduling-software` (0 clicks, 102 impressions)
- `/blog/how-to-choose-nurse-scheduling-software` (0 clicks, 97 impressions)
- `/blog/flexible-scheduling-nurses-small-hospital` (0 clicks, 91 impressions)
- `/articles/cms-cah-location-eligibility-review-2026` (0 clicks, 83 impressions)
- `/articles/dol-schedule-a-foreign-nurses-green-card` (0 clicks, 77 impressions)
- `/blog/float-pool-nursing-small-hospitals` (0 clicks, 72 impressions)
- `/blog/nurse-fatigue-scheduling-small-hospital` (0 clicks, 72 impressions)
- `/articles/grow-your-own-nurses-texas-rural-grants` (0 clicks, 71 impressions)
- `/blog/vendor-support-decline-nurse-scheduling-software` (0 clicks, 69 impressions)
- `/blog/what-automated-nurse-scheduling-actually-means` (0 clicks, 66 impressions)
- `/articles/texas-rural-health-transformation-signed-contracts` (0 clicks, 66 impressions)
- `/blog/night-shift-nurse-schedule-coverage` (0 clicks, 63 impressions)
- `/blog/how-to-reduce-nurse-overtime` (0 clicks, 62 impressions)
- `/articles/where-does-your-nurse-schedule-live` (0 clicks, 59 impressions)
- `/blog/position-control-nursing` (0 clicks, 56 impressions)
- `/articles/will-ai-replace-nurses-montefiore-layoffs` (0 clicks, 48 impressions)
- `/blog/hospital-staffing-software-features-cah` (0 clicks, 43 impressions)
- `/articles/nurse-shortage-or-retention-crisis-rural-hospitals` (0 clicks, 38 impressions)
- `/blog/hipaa-compliant-nurse-scheduling-software` (0 clicks, 35 impressions)
- `/blog/nurse-scheduling-no-it-department-rural-hospital` (0 clicks, 33 impressions)
- `/blog/what-is-a-critical-access-hospital` (0 clicks, 33 impressions)
- `/blog/what-is-per-diem-nursing` (0 clicks, 32 impressions)
- `/blog/medical-scheduling-software-buyer-guide` (0 clicks, 29 impressions)
- `/articles/crush-rule-medicare-enrollment-30-days` (0 clicks, 27 impressions)
- `/blog/cost-of-losing-a-nurse-rural-hospital` (0 clicks, 26 impressions)
- `/blog/healthcare-staffing-software-small-hospitals` (0 clicks, 23 impressions)
- `/blog/build-vs-buy-hospital-scheduling-software` (0 clicks, 21 impressions)
- `/blog/nurse-scheduling-software-minimum-employees` (0 clicks, 21 impressions)
- `/blog/nurse-burnout-scheduling-cah` (0 clicks, 20 impressions)
- `/blog/nursing-scheduling-software-ai` (0 clicks, 17 impressions)
- `/articles/paid-clinical-hours-texas-nursing-students` (0 clicks, 17 impressions)
- `/blog/nurse-schedule-audit-trail` (0 clicks, 15 impressions)
- `/blog/ukg-too-complex-small-hospital` (0 clicks, 14 impressions)
- `/blog/healthcare-workforce-management-cah` (0 clicks, 13 impressions)
- `/articles/rural-hospital-losses-nurse-staffing-cost` (0 clicks, 10 impressions)
- `/blog/nurse-staffing-coordinator` (0 clicks, 9 impressions)
- `/blog/why-nurse-managers-stop-using-scheduling-automation` (0 clicks, 9 impressions)
- `/articles/rural-emergency-hospital-bill-nurse-staffing` (0 clicks, 8 impressions)
- `/blog/how-to-stay-cms-compliant-nurse-scheduling` (0 clicks, 5 impressions)
- `/blog/nurse-scheduling-software-small-hospital` (0 clicks, 5 impressions)
- `/blog/rural-texas-hospital-nurse-scheduling-2026` (0 clicks, 5 impressions)
- `/articles/st-charles-staffing-violations-detection-gap` (0 clicks, 5 impressions)
- `/articles/rural-hospital-networks-nurse-staffing` (0 clicks, 4 impressions)
- `/articles/rural-obstetrics-readiness-act-nurse-training` (0 clicks, 3 impressions)
- `/articles/no-tax-on-overtime-hospital-nurses` (0 clicks, 0 impressions)

## Steps for each batch

1. Script (dry run first): append the sentence to the CTA description line in the batch's files
   only; refuse any file where the line is not found exactly once; print the diff.
2. Ground-truth: `git diff --stat` shows one line changed per file and nothing else.
3. `npm run check-blog` on the batch (0 failures), `npm run build`, `npm run smoke`.
4. Founder looks at two or three of the batch on localhost.
5. Commit, push (deploys), check three live pages with `?cb=`.
6. Change log: one note per URL, size small, text "CTA-only: 30-day free pilot line added", plus
   one batch file in `docs/seo/change-log/`.
7. IndexNow and GSC only on the founder's separate go (a CTA-only change does not need them).

## After batch 3

- Drop the date cutoff in check-blog 12a1b, so every live post must carry the line and it can
  never fall out in a later edit.
- Update `docs/seo/blog-post-template.mdx` note and the facts dossier `free-start` line to say the
  rollout is finished.
