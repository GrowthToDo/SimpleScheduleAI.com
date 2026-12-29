# SimpleScheduleAI — Competitor Review Dossier

Verified quotes, ratings, and product notes for competitors covered across all blog posts.
Use this file before fetching any live review data — only go online if a competitor is missing
from this dossier or the verification date is older than 60 days.

**Dossier last updated:** 2026-08-14
**Maintained by:** Pradeep Pandey / Claude (update each time new quotes are verified live)

---

## How to Use This File

1. Check the competitor section below before any web search for reviews.
2. If the quote you need exists here and the verification date is <60 days old, use it directly.
3. If a competitor is missing, or you need more quotes, fetch live data from Capterra/G2, verify
   verbatim, and add the new quotes here with today's date before publishing.
4. Never paraphrase quotes from this file — use verbatim text only.

### Read the WHOLE vendor section before adding to it (added 2026-08-14)

A propagation audit on 2026-08-14 tested the theory that verifications get
written into the maintenance log but never reach the vendor sections. **The
theory was wrong.** Every log entry checked had in fact landed in its section.

What the audit found instead was a duplicate that I had created the day before:
the ShiftWizard G2 figures were already recorded in that section from
2026-08-09, sitting further down between two reviewer quotes, and I added a
second copy near the ratings because I read only the top of the section before
editing. Both copies were accurate, which is exactly what makes this kind of
duplicate dangerous: nothing contradicts, so nothing flags, and the two entries
drift apart on the next update.

Two rules follow:

1. **Read the entire vendor section before adding anything to it.** These
   sections are long and facts are not always where you would file them. A
   figure can sit below the quotes rather than beside the ratings.
2. **Put verified figures with the ratings block**, not in the quote list, so
   the next person finds them where they expect to. The ShiftWizard section is
   now the model: one consolidated G2 block directly under the ratings.

Related trap: the topic docs (`next-15-topics-2026-08.md` and the like) carry
their own founder to-do lists, and those go stale. On 2026-08-14 that list still
showed five quote verifications as outstanding when the maintenance log recorded
all five as complete on 2026-08-09, which caused a full re-verification pass
that was not needed. **The maintenance log is the authority on what has been
verified. A to-do list in a topic doc is not.**

### Refreshing a stale row: use Playwright, not WebFetch (settled 2026-08-13)

Capterra returns 403 to WebFetch and to curl. That block is why five quote
verifications had been parked as manual founder to-dos, and why three vendor
sections (TCP 2026-05-12, symplr 2026-05-17, SmartLinx 2026-04-30) drifted past
the 60-day window without anyone re-checking them.

The Playwright MCP browser loads Capterra review pages normally, with no
challenge page, and `browser_find` reads review body text directly. The method
for any stale row:

1. `browser_navigate` to `https://www.capterra.com/p/<ID>/<Name>/reviews/`
2. `browser_find` the quote text
3. Confirm it verbatim against the row, then stamp today's date on that row

Two findings from the first run of this method, both worth knowing:

- **A product ID in this file was wrong.** The Aladtec row's URL pointed at
  `p/210972`, which resolves to DelyvaX, an unrelated delivery-management
  product. The page-verified ID (248403) was already sitting two lines above it
  in the ratings line. Verify that a review page's title actually names the
  competitor before trusting anything you read on it.
- **Our quotes are sometimes excerpts of longer sentences.** That is fine, and
  the row should say so, because the next person to re-verify will otherwise
  read the mismatch as a misquote.

Do not re-park Capterra work as a manual founder task.

### Capterra display change: anonymized names, publish dates (observed 2026-11-03)

Read live via Playwright on 2026-11-03 across NurseGrid, ShiftWizard, QGenda, Smart Square,
symplr Workforce, UKG Pro and UKG Ready. Three changes matter for attribution:

1. **Most review cards now show the reviewer as "Reviewer"**, not a name or initial. A few still
   show a name (e.g. "Jacob G.", "Wilmer R.", "Patricia K.", "Amy J."). Quote the name only if the
   card shows it today; otherwise attribute as "a [role] reviewer on Capterra".
2. **The main review list no longer displays industry.** Industry ("Hospital & Health Care") now
   appears only in the "Pros and Cons in Reviews" highlight block at the top of page 1, which shows
   eight excerpts with name, role, industry and company size.
3. **The list shows a publish date that differs from the original review date**, usually by days,
   sometimes weeks (ShiftWizard reviews from July 2024 nearly all display "July 31, 2024"). The
   highlight block shows the original dates, which match the dates already in this dossier. The
   same review can therefore carry two dates on one page. Cite the date shown on the card you quote.

Method that worked: the reviews page embeds every review on that page as JSON in its scripts
(objects starting `"value":{"id":"...`, with `publishedAt`, `reviewer.fullName`,
`reviewer.jobTitle`, `overallRating`, `title`, `pros`, `cons`). Read them with `browser_evaluate`,
page through `?page=N` (25 per page; page past the end returns 404), then confirm any quote you
use against `document.body.innerText`. On NurseGrid the first hit on `/reviews/` returned a
Cloudflare 403; loading the product URL first and then `/reviews/` worked. No CAPTCHA was met.

Capterra header ratings moved down 0.1 to 0.2 on most listings checked the same day, several with
the review count unchanged. Hypothesis, not tested: a site-wide recalculation. Re-read the header
before citing any rating.

---

## Aladtec (TCP Scheduling)

**Recheck 2026-12-29 (per-diem comparison, supersedes conflicting older guidance):** Capterra [product 248403](https://www.capterra.com/p/248403/Aladtec/reviews/) 4.6/19 (listing updated Nov 30); G2 [Aladtec by TCP](https://www.g2.com/products/aladtec-by-tcp/reviews) 4.5/119. Supersede earlier counts. [Rotational scheduling](https://tcpsoftware.com/products/aladtec/rotational-scheduling/) re-read: can use hours worked, last overtime and seniority to fill shifts; qualified and available staff can be notified together or in rounds. Public-safety focus confirmed, no healthcare-specific 8-and-80 demonstration. No vendor price found. Amanda F. review now displays Oct 20, 2020 (older Oct 13 observation differs); use October 2020, Nurse Manager, gift-card disclosure. Do not infer current nursing fit from older reviews.

**Product:** Self-serve scheduling platform. Parent company: TCP Software (acquired Aladtec **October 21, 2021** — verified 2026-09-15 against TCP's own press release, businesswire.com/news/home/20211021005270/en/TCP-Software-Acquires-Aladtec, and matching trade coverage in Firehouse/JEMS/Fire Apparatus Magazine). **A prior blog draft asserted "acquired in 2019" with a supporting Capterra blockquote ("Customer support quality declined after the TCP acquisition") attributed to "multiple reviewers" — neither the date nor the quote could be verified. Capterra sentiment is actually positive on support (4.6/5, most recent verified quote from Aug 2025 praises the support team). Do not use a support-decline narrative for Aladtec without a real, dated, verifiable quote. The verified, checkable post-acquisition change is positioning, not support: see below.**

**DOMAIN MOVED, verified 2026-08-25.** `aladtec.com` now 308-redirects to
`tcpsoftware.com/products/aladtec/`, and `blog.aladtec.com` is retired (301s to the same product
page). **The old Aladtec blog posts that still surface in search snippets cannot be retrieved and
must not be quoted** (e.g. "Announcing Minimum Staffing Requirements", "Daily Staffing
Requirements now an option in Aladtec"). Cite `tcpsoftware.com/products/aladtec/*` only.

**Pricing (checked 2026-10-19).** TCP Software does not publish an Aladtec price.
`tcpsoftware.com/products/aladtec/` shows none, `/products/aladtec/pricing/` returns 404, and
`aladtec.com/pricing` returns 403. Review directories blocked the check. Aggregator estimates
(SelectHub, itqlick, pricingnow) cite no source and must not be used. The only real record is one
2019 city payment, which is not a price and must not be presented as one. **Never state a price or
a range for Aladtec, and never rank it cheaper or dearer than another vendor on price.** Approved
wording: "Aladtec's price is not published; TCP quotes on request." Table cells: "Quote only (not
published)". The old "$200-450 per month" figure was unsourced and was removed from 12 live posts
on 2026-10-20.

### Charge-scheduling capability, from Aladtec's own pages (verified 2026-08-25)

Original product-page research pass. **The headline finding upgrades the reviewer-skew caveat
below:** the live Aladtec pages carry **no healthcare positioning at all**.

- **Positioning — public safety only.** Verbatim: "Public safety scheduling software built for
  24/7 agencies"; "Aladtec scheduling software helps fire, EMS, law enforcement, and corrections
  agencies ensure shift coverage, comply with union and labor rules, and retain employees."
  Page title: "24/7 Public Safety Employee Scheduling Software | Aladtec"
  (tcpsoftware.com/products/aladtec/). TCP's parent-level "Who we help" nav does list Healthcare,
  but that is TCP Software platform-wide, **not an Aladtec claim**. So the honest statement is no
  longer only "reviewers skew public safety" — the vendor's own current Aladtec positioning
  contains no healthcare claim.
- **Role/qualification designation — DOCUMENTED, in public-safety framing.** Verbatim: "Build
  schedules based on qualifications and availability"; "Aladtec makes it easy to build complaint
  [sic], flexible schedules with the right mix of qualified staff and resources to meet the demands
  of every shift" (rotational-scheduling page). Skills and certifications with expiration and
  renewal dates are on the compliance page. No charge-nurse concept anywhere.
- **Coverage-gap alerting — DOCUMENTED for minimum staffing; timing vs publish NOT stated.**
  Verbatim: "Aladtec monitors minimum staffing levels and flags violations, so every shift has the
  right number of qualified staff" (tcpsoftware.com/products/aladtec/compliance/, verified twice).
  Do not upgrade this into a pre-publish gate.
- **Equity over time — DOCUMENTED on hours/overtime/seniority, NOT on shift type.** This is the
  strongest distribution-over-time evidence of any vendor researched. Verbatim: "Fill shifts based
  on seniority, hours worked, last overtime shift, and more"; section heading "Fill open shifts
  fast and fairly" (rotational-scheduling page). It does NOT document tracking how often someone
  works charge, weekends, nights or holidays.
- **Callout replacement — DOCUMENTED, closest to ranked-and-qualified of the seven vendors.** Same
  "seniority, hours worked, last overtime shift" ordering, plus "See who's available and qualified
  to respond to emergencies". Caveat: the framing is emergency recall and overtime bidding for
  public safety, not a nurse sick-call workflow.

### Healthcare positioning timeline (verified 2026-10-19, live curl + Wayback Machine raw captures)

**Read this before any "Aladtec left healthcare" claim.** The marketing shift is real and dated, but it is old (2022), it is a MARKETING change, and nothing public says hospital customers were dropped.

- **2021-10-21, TCP's own acquisition release** (tcpsoftware.com/blog/tcp-acquires-aladtec/, live today). Verbatim: Aladtec is "an online employee scheduling and workforce management system specifically developed for Public Safety departments including EMS, Fire, Law Enforcement, Healthcare, and Dispatch." CEO Eric Thurston, same release: "We've seen how powerful that combination can be with our acquisition of Humanity for the healthcare and retail industries, and we're excited to extend that combination to the public safety industry with the addition of Aladtec." So TCP slotted Aladtec as its public-safety product from day one, and Humanity as its healthcare product.
- **2022-01-27, last captured healthcare page** (Wayback, `aladtec.com/healthcarescheduling.php`). Title "Healthcare Employee Scheduling with Aladtec saves time and money"; H1 "Aladtec for Healthcare"; verbatim: "Aladtec provides hospitals, clinics, group homes, and long-term care facilities with flexible staffing tools." and "Allow nurses, CNAs, and dietary staff the ability to initiate trades, swaps, request PTO and receive shift-reminders". No later 200 capture of that URL; next capture 2025-09-19 is a 301. Live today: 403 (bot block), so its current target is unknown.
- **Homepage nav dropped "Healthcare" between 2022-02-02 and 2022-04-08** (Wayback, www.aladtec.com). 2022-02-02 Industries nav: "EMS, Fire / Rescue, Law Enforcement, Comm Center/Dispatch, Healthcare". 2022-04-08: Healthcare absent, H1 "Scheduling Software for Hometown Heroes". 2023-01-17 (aladtec.tcpsoftware.com): H1 "Employee scheduling solutions for Public Safety agencies", zero healthcare mentions.
- **Residual tagline removed between 2026-03-07 and 2026-04-10.** TCP's product-chooser script on the Aladtec page carried, verbatim, "Aladtec ... Meet unique needs to public safety, corrections, and healthcare" in every capture checked from 2025-04-03 through 2026-03-07; absent from 2026-04-10 on and absent live today. It sat in a JavaScript menu box, not page body copy, so treat it as minor.
- **Live today, tcpsoftware.com/products/aladtec/**: title "24/7 Public Safety Employee Scheduling Software | Aladtec"; H1 "Public safety scheduling software built for 24/7 agencies"; body names "fire, EMS, law enforcement, and corrections agencies". Zero visible healthcare/hospital/nurse words outside TCP's site-wide nav (also zero on the rotational-scheduling, compliance, labor-cost and employee-experience subpages). Testimonials: Gloucester County EMS, Manassas Park Fire and Rescue; featured story: Minnesota Department of Corrections.
- **Where TCP routes healthcare today (live, 2026-10-19).** tcpsoftware.com/solutions/healthcare/ (title "Staff Scheduling and Time Tracking Software for Healthcare | TCP Software") links to Humanity and TimeClock Plus, not Aladtec; its care settings are "Healthcare offices, Labs & diagnostics, Veterinary practices, Healthcare clinics, Long-term care facilities, EMS agencies". The word "hospital" does not appear. Its customer story is "Atrium Health Carolinas Simulation Center ... with Humanity Schedule". The ONLY healthcare-tree page that names Aladtec is /solutions/healthcare/ems/: "Why EMS agencies choose Aladtec by TCP". Long-term care page links Humanity + TimeClock Plus. Customer-story boilerplate, verbatim: "Plus, with Aladtec, we offer 24/7 public safety scheduling solutions for your hometown heroes."
- **Texas note:** TCP release 2024-03-12 (live): Humanity Schedule and Aladtec "have successfully achieved Texas Risk and Authorization Management Program (TX-RAMP) Level 2 certification", "certified until March 2027". TX-RAMP applies to state agencies, not private hospitals; use only if relevant.
- **Customer login portals still name healthcare (SERP-indicated only).** DataForSEO Google SERP 2026-10-19 for "aladtec healthcare" and "aladtec hospital": positions 1-10 are mostly `secureN.aladtec.com` customer login pages whose snippet reads "Aladtec, online employee scheduling for EMS, Fire, Police, Dispatch and Healthcare", several titled with health-system names. Direct fetch was Cloudflare-blocked (403), so this is NOT page-verified. Do not name any organization from these portal titles in content: a login page does not prove what that organization uses it for, or that it is current.
- **NOT FOUND anywhere:** any TCP/Aladtec announcement of exiting healthcare, ending hospital support, or migrating healthcare customers to Humanity. Never write "dropped hospital customers" or "stopped supporting healthcare".
- **Directories blocked 2026-10-19** (403 on curl and WebFetch): Capterra, G2, GetApp, TrustRadius, Software Advice. TrustRadius comparison pages (search-indicated) still describe Aladtec as "targeted at businesses in the public safety sector, including EMS, Fire & Rescue, Law Enforcement, Communication Centers/Dispatch, Security and Health Care".

**Ratings (verified 2026-07-15):**

- G2: 4.5/5 (94 reviews) — search-indicated (G2 blocks automated fetch)
- Capterra: 4.6/5 (17 reviews; small sample) — page-verified, Product ID 248403 (re-verified live via Playwright 2026-09-25: header "4.6 (17)", unchanged)

**Capterra URL (verified 2026-08-13):** https://www.capterra.com/p/248403/Aladtec/reviews/ — WRONG ID CORRECTED. The old URL in this row used p/210972, which resolves to an unrelated product (DelyvaX, a delivery-management tool). Product ID 248403 is the page-verified Aladtec listing and its reviews path loads. Never cite p/210972.

**Important caveat:** Capterra reviewers skew heavily toward fire, EMS, and law enforcement.
The most recent hospital-nursing context reviews are several years old (most recent: Oct 2020).
Always note this when citing for hospital audiences.

### Verified Reviewer Quotes

**Positive:**

> "Their customer support team is better than any other support team I have ever had to deal with."
>
> Jody S., Security Management, August 14, 2025, Capterra

**Negative — Click-Heavy Workflow:**

> "When editing the schedule there are a lot of clicks involved."
>
> Amanda F., Nurse Manager, Hospital & Health Care, October 13, 2020, Capterra

**Negative — Setup Complexity:**

> "It was a bit complicated to figure out from the administrator side."
>
> Jeanne C., Administrative Coordinator, May 7, 2019, Capterra

---

## AMiON (Amion)

**Product:** Physician/clinician on-call and daily-work scheduling platform (stylized "Amion"; legacy name "OnCall"). Enterprise / health-system oriented. Not a nurse-scheduling product and not positioned for small or rural facilities.

**Ownership:** Historically developed by Spiral Software (founder Stuart Karon). Acquired by Doximity, Inc. (announced Feb 8, 2022; ~$53.5M cash plus up to $24M earnout). Now marketed under Doximity Hospital Solutions.

**Ratings (verified 2026-06-06):**

- G2: No dedicated Amion product listing found (2026-06-06)
- Capterra: 5.0/5 (1 review) — Product ID 9064 (URL slug is legacy "OnCall")
- Apple App Store: 4.4/5 (~5.6K ratings), app id481079171

**Capterra URL (verified 2026-06-06):** https://www.capterra.com/p/9064/OnCall/
**App Store URL:** https://apps.apple.com/us/app/amion-clinician-scheduling/id481079171

**Important caveat:** Quote inventory is very thin (1 Capterra review). Amion is enterprise physician on-call scheduling, a different category from AI nurse scheduling for CAHs. No CAH/rural/≤25-bed reference customers documented; named references are large systems (MedStar, NYU Langone, Northwell, Northwestern Medicine, UC Health). No CMS §485.635 audit trail, FLSA tracking, or credential enforcement documented on the product page (frame as "not documented on product page", never "lacks"). KLAS tracks Amion but scores are gated/proprietary, not quotable. No volume language permitted given the tiny verified sample.

### Verified Reviewer Quotes

**Capterra (only review on record; both lines are from the same single reviewer):**

> "I liked how easy it was navigate to facility schedule and sort dayshift and nightshift."
>
> Christopher G., ER Tech, Hospital & Health Care, November 14, 2024, Capterra

> "Generally it was a great app that was easy to use. Just needs to be more friendly on cell phone."
>
> Christopher G., ER Tech, Hospital & Health Care, November 14, 2024, Capterra

**Apple App Store (review TITLES below are confirmed verbatim; review BODIES came back truncated and MUST be re-verified before any body text is quoted):**

> "Convience without bells and whistles"
>
> Dr. Bubbala, App Store reviewer, June 28, 2020, Apple App Store

Other App Store review titles safe to quote with attribution (bodies NOT yet verified, do not quote body text without re-fetching): "Horrible for large multi-assigned groups" (Eddie3486t1, Nov 3 2020); "Terrible design." (Ldm234, Jan 7 2025); "Horrible Update" (mlhartzell, Apr 21 2021).

**Vendor positioning (verbatim, Doximity Hospital Solutions page, verified 2026-06-06):**

- "Powerful, Simple Enterprise Scheduling"
- "the trusted source of truth for physician on-call scheduling across entire health systems"
- "An oncall and daily work physician scheduling software"
- "the very first digital on-call scheduling platform"
- Vendor scale claim (not a review): "used by over 350 health systems, 11,000 departments, and 200,000 providers and counting"

**Pricing:** Not published; "Contact vendor" with a free trial available (Capterra). Quote-based enterprise model.

---

## Connecteam

**Product:** General employee scheduling and operations app (Connecteam, connecteam.com) with a
healthcare page. Not a healthcare-specific scheduler.

No Capterra product ID recorded; ratings not yet verified.

**Documented capabilities (vendor pages, read 2026-11-02):** Source brief:
`docs/seo/briefs/2026-11-healthcare-vs-generic-scheduling-software.md` section 5. Docs, not a
hands-on test; "not documented" never means "cannot".

- **Overtime warning while scheduling: DOCUMENTED.** "Get alerted before you schedule overtime"
  and "Set overtime and other schedule limits before publishing"
  (connecteam.com/employee-scheduling-app/). Rules include custom pay-period, weekly, holiday and
  consecutive-day overtime (connecteam.com/employee-time-clock-app/overtime).
- **Qualification gating: DOCUMENTED.** "qualify employees for shifts independently of job
  qualifications" (help.connecteam.com/en/articles/8693629-job-schedule-qualifying-users-to-shifts);
  "open shifts for qualified employees to claim" (connecteam.com/employee-scheduling-app/), with
  approval.
- **Change history: DOCUMENTED.** Scheduler activity lists shifts created, edited and deleted;
  viewing from the Operations Basic plan, export from the Expert plan
  (help.connecteam.com/en/articles/9337115-how-to-view-the-job-scheduler-s-activity).
- **Coverage / minimum staffing: NOT DOCUMENTED** in the pages read.
- **Healthcare page: YES** (connecteam.com/industries/healthcare-app/); lists "Fill call-outs
  fast". A HIPAA-registered account is a paid option listed with "additional fees" on the pricing
  page (connecteam.com/pricing/).
- **Pricing (list, read 2026-11-02, connecteam.com/pricing/):** free for up to 10 users;
  Operations hub Basic $29 or $35/mo for the first 30 users, Advanced $49 or $59, Expert $99 or
  $119. Basic adds $0.80 per extra user, Expert $4.20 per extra user per the page. The two price
  sets appear to be yearly vs monthly billing (toggle reads "Yearly save 18% Monthly"); the
  pairing was not verified by toggling.
- **NOT DOCUMENTED in sources read:** 8-and-80 hour counting, credential expiry dates, rest or
  consecutive-day scheduling rules (not checked).

---

## CronShift

**Product:** Healthcare-focused workforce management and scheduling platform. Self-described (cronshift.com, verified 2026-06-12): "The first all-in-one workforce management platform transforming how healthcare teams work," focused on "solving the staffing crisis, optimizing labor costs, and simplifying operations." Positioning tagline in Google SERP: "the only platform purpose-built for healthcare facilities to manage complex staff rosters, emergency shift fulfillment, and compliance."

**Ratings (verified 2026-06-12):**

- G2: No listing found
- Capterra: No listing found
- No third-party reviews found on any aggregator via Google SERP pass

**No verified reviewer quotes in dossier.** Zero independent reviews exist as of 2026-06-12. Per pre-publish checklist, all blog content must use neutral product-page framing only, no quote substitution, no volume language. Site metrics ("10+ Happy users," "100+ Healthcare Providers," "4+ Partner Facilities") are vendor claims; attribute as vendor claims if cited. Note the internal tension in the vendor's own numbers (10+ users vs 100+ providers) — do not repeat without the "vendor claim" frame.

**Key features (from cronshift.com, verified 2026-06-12):** Executive dashboard with real-time staffing/attendance insight, PPD/PRD-based forecasting, mobile app for shift requests/swaps/time-off, CMS compliance reporting (Daily Nurse Staffing Sheets, PBJ reports), cross-facility staff pooling, partner agency integration, open shift parameter rules, multi-facility management, HR/payroll integrations. "Built by nurses, for nurses."

**Pricing:** Not published.

**CAH/rural fit:** No documented focus on Critical Access Hospitals, small hospitals, or rural facilities anywhere on the site. Feature set (PBJ reports, cross-facility pooling, agency integration) points to long-term care and multi-facility operators more than ≤25-bed CAHs. No founding info, no named customers, no attributed testimonials published.

**AI-visibility note (2026-06-12):** ChatGPT web-search answers for "best nurse scheduling software for critical access hospitals" recommend CronShift (alongside M7 Health, QGenda, symplr Smart Square) as "best emerging healthcare-focused scheduling platform," citing cronshift.com directly. AI visibility outruns its review footprint; treat as an active AEO competitor despite zero reviews.

---

## Deputy

**Recheck 2026-12-29 (per-diem comparison, supersedes conflicting older guidance):** Capterra [product 167811](https://www.capterra.com/p/167811/Deputy/reviews/) 4.6/839 (listing updated Dec 18); G2 [Deputy](https://www.g2.com/products/deputy/reviews) 4.5/985. Supersede older counts. [Training requirements](https://help.deputy.com/hc/en-au/articles/4657753960463-Managing-training-requirements) documents expiry dates on training records, required area modules, recommendations, manager override with schedule warning. Do not conflate this with the paid HR add-on or imply a hard credential block. [Recommended staff](https://help.deputy.com/hc/en-au/articles/4688700112015-How-do-I-ensure-that-a-team-member-is-recommended-for-a-shift) covers training, availability and stress-profile limits; no documented projected overtime ranking in these pages. [Overtime warnings (beta)](https://help.deputy.com/hc/en-au/articles/15192896170895-How-do-I-turn-on-and-understand-overtime-warnings-on-the-schedule-BETA) re-read: supported library pay rates, optional location warnings, period overtime and manager override; verify plan and 8-and-80. [US pricing](https://www.deputy.com/pricing?country_code=US) Lite $5, Core $6.50, Pro $9 per billed user per month excluding tax; $30 minimum on monthly plans. [Portia A.](https://www.capterra.com/p/167811/Deputy/reviews/?page=3) nurse review shows Apr 10 versus Apr 8 in earlier observation, gift card; use April 2026.

**Product:** General workforce scheduling platform. Retail, hospitality, food service, healthcare
segment. Healthcare page: deputy.com/industry/healthcare.

**Ratings (verified 2026-07-15):**

- G2: 4.6/5 (666 reviews) — search-indicated (G2 blocks automated fetch)
- Capterra: 4.6/5 (773 reviews) — page-verified, Product ID 167811 (re-verified live via Playwright 2026-09-25: header "4.6 (773)", unchanged)

**Capterra URL (verified 2026-05-15):** https://www.capterra.com/p/167811/Deputy/reviews/

**Important caveat:** HIPAA/BAA and FLSA 8-and-80 tracking are not documented in the sources
read (2026-11-02). CORRECTED 2026-11-02: an earlier version of this line said the healthcare page
does not document credential constraints. Deputy's help center DOES document Training Tags
(block below), and expiry tracking exists in a paid HR add-on. No federal CAH rule requires a
schedule-change audit trail (brief section 6). Verify current tier capabilities with vendor
before citing compliance capabilities.

**Documented capabilities (vendor pages, read 2026-11-02):** Source brief:
`docs/seo/briefs/2026-11-healthcare-vs-generic-scheduling-software.md` section 5. Docs, not a
hands-on test.

- **Overtime tags and warnings: DOCUMENTED, BETA.** "An overtime tag will appear on any shift"
  that triggers overtime. Needs library pay rates: "Legacy pay rate configurations do not support
  these warnings". It warns; "Schedule anyway" is offered
  (help.deputy.com/hc/en-au/articles/15192896170895-How-do-I-enable-and-understand-overtime-tags-and-warnings-on-the-schedule-BETA).
- **Training Tags: DOCUMENTED.** Tags "identify team members who are qualified, trained, or
  approved to work" (help.deputy.com/hc/en-au/articles/4621991456527-Setting-up-Deputy-for-a-healthcare-business).
- **Credential expiry tracking: paid HR add-on** (same healthcare setup guide). Deputy's blog
  claims expiry warnings at scheduling; that is a vendor blog, not a help-center article, so do
  not cite it as documented behavior.
- **Change history: DOCUMENTED, paid tier.** Shift audit report, Analytics+ only: "history of
  changes made to a shift including, when, what and by whom"
  (help.deputy.com/hc/en-au/articles/12016108679823-Shift-audit-report-Analytics-only).
- **Staff coverage planner: DOCUMENTED.** Staff Coverage model lets managers "set the amount of
  staff required" per area
  (help.deputy.com/hc/en-au/articles/4688843118223-Using-a-simple-staff-coverage-planner-when-scheduling).
- **Healthcare page: YES.** deputy.com/industry/healthcare plus the healthcare setup guide above.
- **NOT DOCUMENTED in sources read:** HIPAA/BAA, 8-and-80 hour counting.

**Training requirements (help center, read in a real browser 2026-12-22; curl and WebFetch get 403).**
URL: https://help.deputy.com/hc/en-au/articles/4657753960463-Managing-training-requirements

- A manager can attach a training module to an area. Verbatim: "the team member won't be recommended
  to work there" when the training record is missing or expired.
- It warns, it does not block: managers "can still override the training warning", and the shift
  "will be flagged on the schedule". An optional setting stops employees starting unscheduled shifts
  in an area they lack the training for.
- Training records carry expiry dates; an extension notifies 7 to 90 days ahead.
- NOT described on the page: charge nurse, a required role per shift, a coverage check per shift, or
  whether auto-scheduling respects the requirement.
- **Never write** "no credential verification", "does not market healthcare features" or "no public
  documentation" about Deputy. Corrected in six live posts 2026-12-22.
- **Pricing re-read 2026-12-22 (US page):** Lite $5, Core $6.50, Pro $9 per user per month, USD $30
  minimum monthly spend. The old $4.50 figure was removed from five live posts the same day.

### Charge-scheduling capability, from Deputy's own pages (verified 2026-08-25)

Original product-page research pass; vendor-owned domains only. Answers are DOCUMENTED (verbatim
evidence) or NOT DOCUMENTED (searched, nothing found). Never convert NOT DOCUMENTED into "does
not have" in prose; the approved wording is "not documented on product pages as of 2026-08-25".

- **Role/charge designation — PARTIAL.** Qualifications are a schedulable constraint, but no
  charge-nurse designation and no "this shift requires role X" requirement is documented.
  Verbatim: "Simplify break compliance, qualifications, fatigue limits, and even pay rules, so
  managers can move faster with more confidence" (deputy.com/features/scheduling-software);
  "Bring together staff preferences, certifications, time off, and patient coverage requirements
  to optimize your operations" (deputy.com/industry/healthcare).
- **Pre-publish coverage-gap alert — NOT DOCUMENTED.** Two near-misses that must NOT be cited as
  coverage alerting: "Know the cost before you publish" is about LABOR COST, not coverage; "Spot
  potential issues early and take action before they impact your shift, from coverage gaps to
  schedule planning" says before-impact, not before-publish, and names no required role. Both
  deputy.com/features/scheduling-software.
- **Equity over time — PARTIAL, hours only.** Verbatim: "Set priorities like lowest cost, equal
  spread of hours, or matching your past preferences" (scheduling-software and auto-scheduling
  pages, identical sentence). Shift-TYPE equity across periods is not documented.
- **Callout replacement — DOCUMENTED as filtered, NOT as ranked.** Verbatim: "the Deputy app will
  serve up suitable employees who are available, qualified, and cost-efficient"
  (deputy.com/features/shift-swapping). Keep the filtered/ranked distinction.
- **ATTRIBUTION TRAP:** the line "With Deputy, I can filter my staff by their training and
  certifications and quickly move them around into areas needed" on deputy.com/industry/healthcare
  is a CUSTOMER TESTIMONIAL (Catarina Buffalino, Director of Ultrasound Department,
  Zwanger-Pesiri Radiology), not Deputy feature copy. Never cite it as a documented capability.

**PRICING IS PUBLISHED (verified 2026-08-25, deputy.com/pricing).** Verbatim plan rates: Lite
"$5 per user per month", Core "$6.50 per user per month", Pro "$9 per user per month", all "(USD
excl. all applicable taxes)". Add-ons priced separately (Payroll $8, HR $2, Messaging+ $1.95,
Analytics+ $1.50 per user per month). Minimum monthly spend USD $30 per invoice on monthly plans,
effective September 1, 2025. **Never write that Deputy does not publish pricing** — a draft claimed
"Not published on the pages we checked", which is refutable in one click. Note also that an older
draft's unsourced "from ~$5/user/mo" happened to land near the Lite tier; it was still an invented
figure at the time and the correct fix was sourcing it, not keeping it.

**Re-verified 2026-11-03 (direct curl, deputy.com/pricing and /features/shift-swapping).** Plan
rates unchanged, verbatim: Lite "$5 per user per month", Core "$6.50 per user per month", Pro "$9
per user per month", each "(USD excl. all applicable taxes)". **NEW:** Payroll add-on now reads
"$8 USD (excl. all applicable taxes) per user per month billed monthly + $49 monthly base fee" (the
2026-08-25 line above omits the $49 base fee). Shift-swapping page, verbatim: "Feel confident that
every shift swap complies with training requirements or maximum permitted hours." This is a
documented TRAINING check on swaps; it is not a charge or ratio check.

**URL moved 2026-11-03:** the overtime-warnings help article now lives at https://help.deputy.com/hc/en-au/articles/15192896170895-How-do-I-turn-on-and-understand-overtime-warnings-on-the-schedule-BETA (the old "...enable-and-understand-overtime-tags-and-warnings..." slug 301-redirects to it and fails check-links). Swapped in deputy-alternatives-healthcare and best-scheduling-software-25-bed-hospital.

### Verified Reviewer Quotes

**Positive (hospital nurse):**

> "Deputy makes scheduling very easy and organised. It's simple to use, and I like how I can see my shifts clearly and get updates quickly."
>
> Portia A., Nurse, Hospital & Health Care, April 8, 2026, Capterra _(verified 2026-05-15)_

**Negative — App Performance (same reviewer as above):**

> "Sometimes the app can be a bit slow or glitchy, especially when trying to load shifts. Also, some features are not very clear at first."
>
> Portia A., Nurse, Hospital & Health Care, April 8, 2026, Capterra _(verified 2026-05-15)_

**Negative — Billing / 12-Month Lock-In (Trustpilot):**

> "You are charged around $57 in a way that presents exactly like a normal monthly subscription. There is no clear or prominent point where it is made obvious that you are entering a fixed 12 month commitment with a large cancellation liability. Only when you cancel do you find out you are expected to pay $572 for the remaining term for services that will not be used."
>
> "Paul", reviewer from Australia, 1-star review titled "Avoid Deputy !!!!", dated April 8, 2026, Trustpilot (uk.trustpilot.com/review/deputy.com; PAGE-VERIFIED via Playwright 2026-08-09). Dollar figures are the reviewer's (AUD context likely); quote them only inside this attributed quote, never as our own claim.

- Context stat (verified same day): Deputy's Trustpilot aggregate = 2.8/5 across 124 reviews, with 24% 1-star. Counts drift; re-verify if older than 60 days at use.

**Negative — Feature Consultation (CEO/DON):**

> "...the time clock system is an important part of any rostering system - and they have just issued a new feature where staff can clock in and out from home, without any consultation or ability to turn off this feature. While this may suit some businesses it does not suit mine and I am sure I am not alone."
>
> Julie B., CEO/DON, Hospital & Health Care, January 18, 2022, Capterra _(verified 2026-05-15)_

**Negative — Customer Support (same CEO/DON reviewer as above):**

> "The customer support is atrocious."
>
> Julie B., CEO/DON, Hospital & Health Care, January 18, 2022, Capterra (3.0-star review titled "Worst customer support ever", review page 3; Cons field; PAGE-VERIFIED via Playwright 2026-09-25. The same pass confirmed the clock-in-from-home excerpt above is still posted verbatim. Reviewer's wording, "rostering" and "overseas call centre", may indicate a non-US facility (unverified); do not present her as a US hospital voice.)

**Negative — PTO Requests:**

> "Setting up PTO and other time off requests is clunky and not easy to intuitively review."
>
> Jackie D., Practice Manager, Medical Practice, March 24, 2025, Capterra _(verified 2026-05-15)_

---

## EasyShifts

**Product:** Healthcare staff shift-scheduling software, RN-founded (2008), EasyShifts LLC, Appleton WI. SOC 2 Type II (via Thoropass). Domain: easyshifts.com (NOT easyshifts.io). Serves hospitals, nursing homes, assisted living, memory care, CCRCs.

**Ratings (verified 2026-06-06):**

- Capterra: 4.6/5 (60 reviews) — Product ID 228499 (canonical; an older ID 241775 also appears in search — do not cite without re-verifying)
- GetApp: 4.6/5 (60) — same Gartner review pool as Capterra; do not sum the counts
- G2: rating unconfirmed (page returned 403); seller page references ~30 reviews — do not cite a G2 rating until verified by direct load

**Capterra URL (verified 2026-06-06):** https://www.capterra.com/p/228499/EasyShifts/reviews/

**Important caveat:** Healthcare-built but documented focus is general hospital + senior living, NOT CAH-specific. Product pages do NOT document CMS §485.635, FLSA/8-and-80, or nurse credential/license tracking (frame as "not documented on product page"). No named CAH/rural reference customers. Reviewer quote dates verified against Capterra (ID 228499) on 2026-06-06 — quotes are publish-ready.

### Verified Reviewer Quotes (verbatim, Capterra ID 228499, dates verified 2026-06-06)

> "Staff can pick up and trade shifts without having to contact scheduler every time."
>
> Jenafer J., Office Schedule Coordinator, Hospital & Health Care, January 16, 2024, Capterra

> "It is frustrating not to be able to adjust shift times from the app"
>
> Johanna Y., Facility Manager, Hospital & Health Care, September 4, 2025, Capterra

> "The one area that could be looked at improving would be the mobile usability for updating/changing shift times or adding a new open shift."
>
> Cindee A., Executive Director, Hospital & Health Care, October 8, 2025, Capterra

_(Documented limitation theme: two reviewers independently flagged inability to edit shift times from the mobile app.)_

**Vendor positioning (verbatim, easyshifts.com, verified 2026-06-06):**

- "EasyShifts was originally started by an RN who was juggling schedules at three different hospitals in Wisconsin."
- "Designed For Nursing" / "created by an RN specifically for nurse scheduling"

**Pricing:** Official plans page lists "Contact us for Pricing"; third-party listings show ~$2.99–$3.99 per user/month (GetApp 2026-06-06); 90-day free trial, no credit card required. Cite pricing only with the conflict noted.

---

## Home health vendors (WellSky, Homecare Homebase, AlayaCare)

Not competitors: these sell home health and home care software, which SimpleScheduleAI does not do. Recorded so the home health post (home-health-care-scheduling-vs-hospital) quotes them from a dated source. Neutral framing only, and no absence claims: a page being silent on a feature is not proof the product lacks it.

- **WellSky**, https://wellsky.com/home-health-software/ ("Home Health Care Software | WellSky"). Verbatim: "WellSky Home Health optimizes intake, eligibility, and scheduling"; "schedule entire episodes of care in seconds"; "simplified schedules, real-time EVV, and offline access". The page does not mention routing, travel or territory (do not say WellSky lacks them).
- **Homecare Homebase (HCHB)**, https://hchb.com/hchb-smart-scheduling-automation/ ("Smart Scheduling Automation for Efficient Workflow"). Verbatim: "automates visit planning within configurable agency guardrails such as licensure, productivity standards, territory and mileage limits, patient preferences, and continuity priorities". The page does not mention EVV.
- **AlayaCare**, https://www.alayacare.com/home-care-software/scheduling ("Home Care Scheduling Software | AlayaCare"). Verbatim: "AlayaCare's AI-powered scheduling engine matches caregivers to patients based on acuity, geography, and compliance requirements in real time"; "supports a connected workflow from scheduling to electronic visit verification, claims management, and automated billing". The page does not mention episodes of care.
- Not usable 2026-11-09: AxisCare (403), Axxess (404).
- Verified: 2026-11-09 (research brief agent + fact-check agent, curl and grep of each live page)

## Homebase

**Product:** General workforce scheduling platform. Retail, restaurant, service industry focus.
Free tier available for one location.

**Ratings (verified 2026-07-15):**

- G2: 4.6/5 (539 reviews) — _search-indicated: G2 403s automated page fetch; review count from G2's own listing title, rating from G2 search summary. Up from 4.4/5 (271) at the 2026-04-30 page check._
- Capterra: 4.6/5 (1,151 reviews) — _page-verified 2026-07-15 (was 1,147 on 2026-05-15; rating unchanged)._

**Capterra URL (verified 2026-07-15):** https://www.capterra.com/p/153076/Homebase/reviews/

**Important caveat:** HIPAA/BAA, FLSA 8-and-80 tracking, and credential EXPIRY dates are not
documented in the sources read (2026-11-02). The Homebase help center (support.joinhomebase.com)
returned a login wall on 2026-11-02, so no help-center article could be read; everything below is
from public marketing pages and the vendor's own blog. Silence there is missing documentation,
never proof of a missing feature. No federal CAH rule requires a schedule-change audit trail
(brief section 6). CAHs should verify compliance capabilities directly with vendor.

**Documented capabilities (vendor pages, read 2026-11-02):** Source brief:
`docs/seo/briefs/2026-11-healthcare-vs-generic-scheduling-software.md` section 5.

- **Overtime warning while scheduling: DOCUMENTED (marketing page).** Alerts "alert you when an
  employee is about to hit overtime" while scheduling (joinhomebase.com/labor-law-compliance).
  Threshold basis not stated on the page.
- **Qualification limits: NOT DOCUMENTED publicly** (help center is login-gated). Healthcare page
  says it will "prevent staff members from clocking into shifts they're not qualified for", and
  open shifts are handled by "requiring manager approval" (joinhomebase.com/healthcare; page
  title still reads "in 2024").
- **Change history: DOCUMENTED (marketing page only).** "Managers can view a history of all shift
  changes" (joinhomebase.com/employee-scheduling/shift-swapping).
- **Minimum staffing: NOT DOCUMENTED.** The only source is a Capterra reviewer, not Homebase
  (Angela P. quote below: "not able to limit number of people on a shift").
- **Healthcare page: YES, with a vendor-drawn limit.** The page says Homebase "wasn't designed for
  hospitals or medical staff specifically" (joinhomebase.com/healthcare). The June 23, 2026 guide
  says "nurse rotation management, or academic medical centers" are not the right fit
  (joinhomebase.com/blog/healthcare-staff-scheduling-software). Quote it; it is the vendor
  drawing the line.
- **Pricing (list):** $0 Basic (1 location, up to 10 employees); Essentials $30, Plus $70,
  All-in-One $120, per LOCATION per month, unlimited employees (joinhomebase.com/pricing/).
- **NOT DOCUMENTED in sources read:** HIPAA/BAA, 8-and-80 hour counting, credential expiry dates.

### Verified Reviewer Quotes

**Negative — Mobile Scheduling (hospital user):**

> "I did not like that I could not do scheduling on the app"
>
> Amber B., Executive Director, Hospital & Health Care, March 26, 2025, Capterra _(verified 2026-05-15)_

**Negative — Multi-Location Tracking:**

> "Homebase did not allow us to track hours across multiple locations unless we paid extra for it. It was not able to limit number of people on a shift, to our knowledge."
>
> Angela P., Director, Mental Health Care, September 10, 2025, Capterra _(verified 2026-05-15)_

---

## In-House Health

**Product:** AI-driven nurse scheduling and workforce management platform. Predictive analytics, acuity-adjusted workload forecasting, and preference tracking. Can run as an automation layer on top of an existing scheduling system or as an end-to-end scheduling solution. Denver-based VC-funded startup (seed stage).

**Ratings (verified 2026-05-16):**

- G2: No G2 listing found (verified 2026-05-16)
- Capterra: No Capterra listing found (verified 2026-05-16)

**Capterra URL:** None. No Capterra product listing exists as of 2026-05-16.

**Review status re-checked 2026-11-03 (verified live via Playwright):**

- **Capterra: still no listing.** Capterra search for "In-House Health", "InHouse Health" and "In-House" returned 20 products each, none of them In-House Health.
- **G2: a listing now exists, with 0 reviews.** https://www.g2.com/products/in-house-health/reviews, "By In-House Health", header "0/5 (0)", "Unclaimed Profile", page text "In-House Health hasn't been reviewed yet". G2 files it under Patient Engagement Software. Its description matches the company: "In-House Health offers an AI-driven scheduling and management platform designed to optimize nursing team operations." The "No G2 listing found" line above is now out of date; correct form: "listed on G2 with no reviews (checked November 2026)". Still no verified reviewer quotes.

**No verified reviewer quotes in dossier.** No G2, Capterra, or TrustRadius reviews exist for In-House Health as of 2026-05-16. The company has iOS and Android apps but no usable written third-party reviews surfaced. Per pre-publish checklist L66, all blog content must use neutral product-page framing only, no quote substitution, no volume language.

**Product positioning (from inhouse.health, verified 2026-05-16):**

- "purpose-built for nursing teams, integrating predictive analytics, workload adjustments and preference tracking to go beyond standard 'staffing grids' that do not vary"
- AI copilot "balances shifts weeks in advance, automatically adjusting for patient acuity, union rules and regulatory requirements"
- Published stat claims (exact phrasing): "reduces scheduling hours by over 50%" and "labor costs by 10%"; AI model helped nursing leaders "perfectly staff 87% of shifts while reducing the total number of shifts needed by up to 10%"
- AI algorithm "trained on millions of patient records"
- Delivers "scheduling and clinical insights to the management of more than 800 nurses"
- Funding: $4M seed led by NEA and TMV (May 2024); about $5.4M total raised to date

**CAH/rural fit:** No documented focus on Critical Access Hospitals or small/rural facilities. Positioning emphasizes "modern nursing teams," nurse managers "with growing spans and larger teams," union rules, and acuity-driven inpatient units, language oriented to larger acute-care environments, not ≤25-bed CAHs. No published CAH or rural reference customers. Verify any small-hospital fit directly with vendor.

**August 2026 update (page-verified 2026-08-10 via `npm run competitor-watch`):**

- Homepage positioning rewritten. Verbatim: H1 "Restore Sustainability to Nursing"; subhead "AI-driven Scheduling and Management Platform for Modern Nursing Teams."; self-label "AI-driven Nurse Scheduling Platform"; CTA "Schedule a Demo".
- Homepage now leads with four vendor metrics (vendor claims, NOT independent data, attribute as such if ever cited): "$270K Cost savings per unit, per year", "5.5H Weekly time savings per user", "31% Improvement in shifts at budget", "4 Weeks to implement".
- Segment expansion: a dedicated `/skilled-nursing` page now sits alongside `/product`. Skilled nursing facilities are named as a customer type on the homepage.
- **Content operation is the largest of the modern cohort**: ~35 posts under `/blog-post/`, plus `/case-studies/the-center-at-lowry`. Topics that collide directly with ours: `great-clinical-scheduling-system` and `the-black-hole-of-clinical-scheduling` (vs our `what-is-clinical-scheduling`), `the-future-of-ai-agents-in-nurse-scheduling` and `ai-driven-predictive-nurse-scheduling` (vs our pillar), `combating-shortage-and-burnout-with-new-float-pool-models` (vs our float-pool post).
- **Most-cited modern rival in LLM answers**: cited by Perplexity on two of the four money prompts in the 2026-08-09 citation-shape autopsy.
- 92 referring domains (DataForSEO, 2026-08-10), 24% nofollow.
- No pricing published; `inhouse.health/pricing` 404s. Funding: still $4M seed led by NEA and TMV as the primary-sourced figure; a secondary aggregator (StartupHub) reports "$15M raised" — UNVERIFIED, do not cite. Founders: Sergey Vasilenko (former critical care nurse), Ari Brenner (ex-Stellar Health COO), Shachar Har Zvi (ex-Google).
- Ratings unchanged in kind: still no G2 or Capterra listing surfaced. Re-verify before any rating claim.
- **SEO footprint (DataForSEO, 2026-08-10): 42 ranked keywords, and the content library earns almost none of it.** Their top organic page is `/baa` — a Business Associate Agreement legal page — at position 6 for `baa definition` (260/mo) plus `baa abbreviation` / `what does baa stand for` / `baa law`. Best blog result across ~35 posts: `/blog-post/the-shift-dilemma` at position 29 for `how long are nursing shifts`. Homepage sits at position 50 for `healthcare staff scheduling software` (1,000/mo), 23 for `scheduling software for nurses`, 41 for `hospital staffing software`.
- **Content shape is weaker than ours, and they are cited anyway.** Two posts structure-verified 2026-08-10: 450-1,200 words, vague non-question H2s ("The Challenge", "The Vision", "Embracing the Future"), rhetorical-question openings rather than answer-first, no tables, no FAQ blocks, one sourced statistic between them, named authors (Ari Brenner; "Dr. Beth Meyers"). Their LLM citations therefore trace to entity attestation — Fierce Healthcare and Businesswire coverage, an HLTH panel, three podcast appearances (Nurse Converse, Nurse Rosa's Insights, The Beat), a named case study, a former-critical-care-nurse founder — not to page structure. Do not treat their content as a shape model.
- **They run their own interview series with external nurse leaders** ("Insightful Talks with…", "Tech Talks with…"), which is where their firsthand voice comes from.
- **Founder priority 2026-08-10: this is the competitor to track, ahead of M7**, because they are the most active.

**November 2026 update (verified 2026-11-03, direct curl of inhouse.health pages):**

- **The only vendor with ICU product copy.** /product, under Who We Serve > Inpatient Acute, verbatim: "...but In-House can give recommendations even for high acuity units like ICUs". **Unit trap:** the "rounding, 1:1 care, and caregiver-specific ratios" line sits under Inpatient Behavioral, and HPPD lines under Skilled Nursing; never attach either to ICU.
- Census and acuity, verbatim (/product): "Predictive scheduling uses AI to forecast patient census, acuity levels and staffing needs in advance"; "factoring in patient acuity, volume of admits/discharges".
- Skill mix, verbatim: "predicts patient workload and balances the skill mix of your available staff". Described as balanced, not as a hard per-shift rule.
- Open shifts go to "those likeliest to pick them up" (verbatim). Qualification filtering not documented. "Charge", "competency", "rural", "small" and "critical access" appear zero times on /product (raw-text count).
- **CHANGED vs the 2026-08-10 block:** homepage tile now reads "2 Weeks to implement with immediate budget impact" (was "4 Weeks to implement"). Vendor claim.
- **CHANGED: /about no longer lists Sergey Vasilenko.** Leadership Team now reads Ari Brenner "Founder & CEO", Shachar Har Zvi "Founder & Head of Engineering", Yuval Jacoby "Head of Product". The "former critical care nurse founder" line above is therefore no longer supported by a current In-House page; do not cite it without a current primary source.
- Pricing: still none published (`/pricing` 404 per the 2026-11-01 watch run).

**Secondary source pass (verified 2026-05-16):** App Store listing "In House Health" (iOS, id6748960919) and Google Play (inhouse.health) exist; the app is end-user nurse-facing (view and pick up shifts, set availability). App-store star rating and review count were not retrievable this pass and must be re-checked before any rating is cited; if cited it is end-user app feedback, not an enterprise product review. No independent third-party reviews on Software Advice, GetApp, Gartner Peer Insights, Reddit, or Product Hunt. One named customer quote exists only in vendor funding PR: James Kerridge, Associate Chief Nurse, Chicago VA Medical Center, in Fierce Healthcare's coverage of the $4M seed (May 2024). Usable ONLY with explicit "stated in Fierce Healthcare's coverage of In-House's funding announcement" framing, never as an independent review. Neutral product-page framing still required for all evaluative claims.

---

## M7 Health

**Product:** AI-driven nurse scheduling and labor-optimization platform for health systems. Automated shift assignment, staffing forecasting, skill-coverage optimization built on individual nurse preferences. Founded 2022 (Ilana Borkenstein, Eric Gruskin); name from the "M7" bone-marrow-transplant unit at Memorial Sloan Kettering.

**Ratings (re-verified 2026-08-19):**

- G2: No accessible G2 listing found (verified 2026-05-16; no G2 profile surfaced)
- Capterra: 0.0/5 (0 reviews); listing exists but unrated. **Re-verified live 2026-08-19 via Playwright**, product page renders "Overall rating / Based on 0 user reviews" with a "Write a review" prompt. Note: the `/reviews/` path 403s on first hit but redirects and loads on the product URL; the "Based on 311 Nurse Scheduling reviews" string on the same page is Capterra's category-wide AI summary, NOT M7's review count. Do not misread it.

**Capterra URL (verified 2026-05-16):** https://www.capterra.com/p/10037829/M7-Health/ _(Product ID 10037829 confirmed live; page explicitly states "Based on 0 user reviews", 0.0 across Ease of Use, Value for Money, and Customer Service.)_

**Review status re-checked 2026-11-03 (verified live via Playwright). G2 HAS CHANGED.**

- **Capterra: still 0 reviews.** Product page "M7 Health Software Review 2026", "Last updated on October 15, 2026", comparison block shows "M7 Health 0.0" and "0.0 (0)" for each sub-rating; `/reviews/` redirects to the product page; Capterra search card reads "Overall Rating: No Reviews / Be the first to review!".
- **G2: a listing now exists with 2 reviews.** https://www.g2.com/products/m7/reviews, product name "M7", "By M7 Health", category Medical Staff Scheduling, profile "Claimed", header "5/5 (2)". G2 states: "There are not enough reviews of M7 for G2 to provide buying insight." **Both reviews are labelled "Source: Seller invite"**, so M7 invited both reviewers. **The standing line "no G2 listing found" and any "no third-party reviews anywhere" claim are now FALSE.** Correct form: "M7 has no Capterra reviews and two seller-invited reviews on G2 (checked November 2026)." The first G2 search attempt returned 403; the second loaded.
- The two G2 reviews, verbatim:

> "They have great communication. Anytime I call needing help or education, they’re responsive and easy to work with."
>
> Thomas L., Sergeant, Mid-Market (51-1000 emp.), 7/23/2026, G2 (5/5, titled "Great Communication and Responsive Support"; "What do you like best"; Dislike field: "The open shifts aren’t always accurate when I make changes."; Validated Reviewer, Source: Seller invite; industry not displayed) _(verified live 2026-11-03 via Playwright)_

> "Not able to modify once early lock in schedule then later upload"
>
> Verified User in Hospital & Health Care, Small-Business (50 or fewer emp.), 7/6/2026, G2 (5/5, titled "Flexible M7 schedule preferences"; "What do you dislike" field, complete; Like field: "Own preferences of schedule and swapping"; Current User, Validated Reviewer, Source: Seller invite) _(verified live 2026-11-03 via Playwright)_

  If either is quoted, say it was seller-invited. Neither mentions ICU, charge or competency.
- G2's M7 description, verbatim (vendor-written, "Claimed" profile): "live in health systems nationwide, from the country's largest academic medical centers to rural community hospitals."

**No verified reviewer quotes in dossier.** Capterra listing has 0 reviews; no G2 or TrustRadius reviews exist for M7 Health as of 2026-05-16. Per pre-publish checklist L66, all blog content must use neutral product-page framing only, no quote substitution, no volume language. Vendor-published metrics (NPS, percentage reductions) are M7 marketing claims, not independent reviews; attribute as vendor claims if cited.

**Product positioning (from m7health.com and public press, verified 2026-05-16):**

- "Nurse Scheduling and Labor Optimization for Health Systems"; "purpose-built nurse scheduling software for enterprise nursing & healthcare operations"
- "M7 helps health systems reduce premium labor costs, lower administrative burden, and stabilize nurse retention"
- "From local community hospitals to top-tier academic medical centers"
- Vendor stat claims (exact phrasing): "reduced administrative time spent on scheduling by more than 60%", "lowered premium labor spend by up to 40%", "average staff fairness scores above 94%"; "NPS score of 69, the highest in healthcare"; platform "used by 13,000 healthcare professionals across more than 60 hospitals"
- Enterprise deployments: Ochsner Health (system-wide across all 47 hospitals by end of 2025); ScionHealth (enterprise of Community and Specialty Hospitals)
- Funding: $10M Series A led by Threshold Ventures; about $17M total ($1.75M pre-seed led by 25m Health, $4M seed led by First Round)
- **M7 IS NOT Y COMBINATOR BACKED (guardrail added 2026-09-22, founder-flagged).** Its investors are Threshold Ventures (Series A lead), First Round Capital (seed lead), 25m Health / 25madison, Lakehouse Ventures, January Ventures. Re-verified live 2026-09-22. The YC-backed vendor in this dossier is **YouShift (YC W25)**, a physician-group scheduler, which is a separate company; do not transfer YC status from one to the other. No live page on our site has ever carried a YC claim about M7 (grep-verified 2026-09-22); keep it that way.

**CAH/rural fit — SUPERSEDED 2026-08-19. The old reading below is STALE. Do not reuse it.**

~~Explicitly an enterprise and health-system product. Positioning, press, and reference customers (Ochsner 47-hospital system, ScionHealth multi-hospital enterprise) all point to large multi-facility systems and academic medical centers, not ≤25-bed Critical Access Hospitals. No documented CAH or standalone-rural reference customers.~~

**M7 HAS MOVED INTO THE CAH LANE.** Page-verified in a real browser 2026-08-19 at `m7health.com/blogs/critical-access-hospital-scheduling-software`, authored by co-founder Ilana Borkenstein: "Why Critical Access Hospitals Deserve Better Scheduling Software (And Finally Have It)". Verbatim from that page:

- **Positioning:** "M7 is the nurse-built scheduling platform that fits how small rural hospitals actually work — simple to adopt, low-lift to implement, and backed by hands-on support from day one."
- **Delivery:** "Our team handles the setup, trains staff directly, and stays close until scheduling feels effortless. Most critical access hospitals are live within a few weeks, with no IT burden."
- **Support model:** "Every nurse manager at every M7 facility has a dedicated account manager — a real person with a phone number and an email address."
- **Pricing FAQ:** "Is M7 affordable for small critical access hospitals? Yes. M7 is priced to be accessible for smaller facilities and is specifically designed not to require the IT investment or implementation overhead of enterprise scheduling systems."
- **Deployment evidence:** a named M7 employee (Marc Mansolillo, RN, customer activation) "has personally onboarded critical access hospitals across Utah, Mississippi, and Alabama". **No individually named CAH customer appears on the page** — the claim is by state, not by hospital.
- They cite the same "over 1,380 critical access hospitals" figure we use.

**Why this outranks a dossier line.** Their CAH page now claims the operational wedge we have treated as ours: hands-on setup, no IT burden, a named human per account, and pricing pitched as accessible to small facilities. **Any content asserting that M7 is enterprise-only, that M7 ignores CAHs, or that "you operate it" while "we operate it for you" is now FALSE and must not ship.** A draft of `m7-health-alternatives` built on exactly that premise was written 2026-08-19 and stopped by this check before review.

**Their content direction matters too.** Their 2026-07-28 post is "Your Hospital Bought Scheduling Software. Why Are Managers Still in Spreadsheets?", substantively the same argument as our Chief Healthcare Executive Viewpoint submission sent 2026-08-18.

**What remains honestly differentiating, and must still be verified per claim:** no independent third-party reviews (Capterra listing with 0 reviews; no G2 listing found), no published price, and a CAH deployment claim made by state rather than by named hospital.

**Secondary source pass (verified 2026-05-16):** No consumer app exists (enterprise web platform; customer subdomains e.g. ochsner.m7health.com, scion.m7health.com). No independent reviews on Software Advice, GetApp, Gartner Peer Insights, Reddit, Product Hunt, or LinkedIn. Two fully attributed named-customer statements exist on customer-owned newsrooms, usable ONLY as partnership-announcement PR with explicit framing, NEVER as product reviews:

> "Ochsner Health chose the M7 health workforce management platform because it seamlessly integrates with our existing systems while addressing one of the most critical challenges in healthcare, staffing and scheduling. M7's innovative approach, combining data-driven insights with a focus on human experience, made it the right choice for our organization."
>
> Amy Trainor, System Vice President and Chief Information Officer, Ochsner Health, Ochsner Health news release, approximately February 2026

> "We are proud to team up with M7 Health and begin implementing their platform across our enterprise of Community and Specialty Hospitals to deliver transparency and fairness in nurse scheduling."
>
> Rob Jay, CEO, ScionHealth, ScionHealth news release

These confirm M7's enterprise/multi-hospital deployment footprint (a factual CAH-differentiation point) but are partnership PR, not reviews. Neutral product-page framing still required for all evaluative claims.

**AI-visibility note (2026-06-12):** ChatGPT web-search answers for "best nurse scheduling software for critical access hospitals" now rank M7 Health FIRST ("best overall for most Critical Access Hospitals"), citing m7health.com and crediting M7 with "recently published guidance specifically addressing the needs of Critical Access Hospitals." M7 is actively claiming the CAH lane in AI answers despite its enterprise reference base (Ochsner 47 hospitals, ScionHealth). The CAH/rural-fit paragraph above remains accurate on documented customers; the marketing claim and the AI answer have moved ahead of the reference evidence. Most direct AEO competitor as of June 2026.

**August 2026 update (page-verified 2026-08-10 via `npm run competitor-watch`; SEO data via DataForSEO same day):**

- **Category label changed.** Homepage H1 is now, verbatim: "The AI-powered workforce operations platform for healthcare", subhead "Built for the realities of clinical staffing and scheduling". This replaces the May positioning ("Nurse Scheduling and Labor Optimization for Health Systems"). They have moved off nurse-specific language onto the same "workforce management" ground QGenda and symplr hold.
- **Two new objection-handling assets in the nav.** `/roi-calculator` ("Impact Calculator") sizes by bed count — its first question is verbatim "How many beds do you have?" — and surfaces $25,000 / $12,000 / $20,000 figures. `/implementation` ("A Hands-On Rollout That Actually Works") states "Most hospitals are fully live in a few weeks", a four-week week-by-week plan, "Your IT team's role is minimal—mostly coordination and sign-off", and "Pre-built integrations with most major systems" (still no named integration vendor).
- **Customer wall expanded down-market.** Named logos now include Palestine Regional, Ennis Regional, Cornerstone Round Rock, Georgetown, Carolina Pines, Logan Regional, Sage West, Vaughan, Andalusia, Bolivar Medical Center, Livingston, Bourbon Community, Clark Regional, Hillsboro, Beaver Valley, Milford Memorial, Parkview Regional, alongside Ochsner, Kindred, ScionHealth, Lifepoint, MVHS, St. Francis-Emory. **These arrive through Lifepoint/ScionHealth parent systems, not as independent hospitals, and their bed counts are UNVERIFIED — most are near-certainly above the 25-bed CAH ceiling. The standing line still holds: no named standalone CAH customer or case study exists.** What changed is that the rural-community-hospital claim now has a logo wall behind it where in May it had only copy.
- **SEO position is navigational, not editorial.** 79 ranked keywords / ~944 est. monthly organic visits, but 24 of their top 25 traffic keywords are branded and most carry a customer's name (`m7 health login`, `m7 ochsner`, `m7 ochsner login`, `ochweb`, `st francis m7 health`). This is Ochsner nurses finding the login page, not demand capture. Do not treat their traffic number as a content benchmark.
- **Backlink profile is a hiring-and-fundraising artifact.** 101 referring domains (90 main), of which 47 point at the bare homepage; sources are their ATS (breezy.hr), job boards, VC firms and data aggregators. Their best content page has ONE backlink. Two notable exceptions: ionl.org (Illinois Organization of Nurse Leaders) and scionhealth.com (customer newsroom).
- Content library is 13 blog posts + 7 resources, including `/blogs/healthcare-staff-scheduling-software` (the head term we retired) and case studies on ScionHealth Denver and ScionHealth community hospitals. Their CAH piece `/blogs/critical-access-hospital-scheduling-software` carries **no question H2s at all** — a structural AEO weakness on the exact page ChatGPT was citing in June.
- Still no published pricing; `m7health.com/pricing` 404s.

**November 2026 update (verified 2026-11-03; direct curl of m7health.com, GlobeNewswire in Playwright):**

- **ACQUIRED BY ASCEND LEARNING, announced September 21, 2026.** Release URL: https://www.globenewswire.com/news-release/2026/09/21/3365483/0/en/ascend-learning-acquires-m7-health-connecting-the-full-healthcare-career-to-scheduling.html. Verbatim headline: "Ascend Learning Acquires M7 Health, Connecting the Full Healthcare Career to Scheduling". Verbatim subhead: "M7 Health joins Ascend brands StaffGarden and Laudio to create a connected workforce solution spanning professional development, intelligent scheduling and staff deployment, engagement and retention for the healthcare workforce". Dateline "BOSTON, Sept. 21, 2026 (GLOBE NEWSWIRE)". Release positioning, verbatim: "M7 is used by health systems nationwide, from the country's largest academic medical centers to community and rural hospitals." Release stats (vendor claims, and they DIFFER from the site's): "reduced administrative burden by over 60%, lowered premium labor spend by 35%, and reduced nurse turnover by 30%". Terms not disclosed. GlobeNewswire 403s WebFetch and curl; read in Playwright.
- **Ascend owns ATI, but the M7 release does not say so.** Source: GlobeNewswire Sept 22, 2026 ATI/Elsevier injunction release, verbatim "Lissy Hu, chief executive officer of Ascend Learning, LLC, parent company of ATI". Approved wording: "Ascend Learning, the owner of ATI". Ascend is owned by Blackstone and CPP Investments (trade-press coverage; not re-checked against a primary source). Never write that ATI or Blackstone acquired M7.
- **What the acquisition changes for us:** M7 now sits beside StaffGarden (RN competencies) and Laudio (frontline-leader tooling) under one owner. Fair buyer advice: ask how the new ownership changes the roadmap and the contract. Do not speculate about product changes.
- **/platform lines re-confirmed verbatim:** "M7's AI forecasts patient census and staffing demand based on historical patterns"; "routes open shifts only to eligible staff before a gap becomes a crisis"; FAQ "Does M7 Health work for smaller community hospitals? Yes. M7 is designed to serve the full range of health systems, including smaller community and rural hospitals"; "clinical requirements" (undefined). ICU, intensive care, critical care, competency and charge appear ZERO times on /platform (raw-text count 2026-11-03). "Eligible" is undefined on the page.
- **CAH page still live** (`/blogs/critical-access-hospital-scheduling-software`), and the 2026-08-19 lines re-confirmed verbatim: "nurse-built scheduling platform that fits how small rural hospitals actually work", "dedicated account manager", "M7 is priced to be accessible for smaller facilities", onboarded critical access hospitals "across Utah, Mississippi, and Alabama". Still no individually named CAH customer on the page.

---

### Deep tech/GTM profile (verified 2026-07-06)

- **Scheduling mechanism: publicly undisclosed.** No solver/algorithm named anywhere (no OR-Tools/CP-SAT/MILP, no engineering blog, no patents, no GitHub). Platform copy: "auto-balance that builds a first-pass nurse schedule in seconds" (m7health.com/platform). Open SWE req asks candidates to "Apply AI/ML techniques to enhance scheduling intelligence" — forward-looking, not shipped. Turnover-risk feature self-describes as baseline-deviation signals (callout frequency vs own history, preference-submission stops, float/OT drift) — rule-based anomaly detection in AI language (blog 2026-06-11). Founders: RN+HBS (Borkenstein), BCG+HBS (Gruskin); founding engineer generalist full-stack — no OR/optimization pedigree found anywhere on team.
- **AI language is outcome-framed, never mechanism-framed:** "AI forecasts patient census and staffing demand based on historical patterns"; "AI automatically balances schedules around staff preferences and clinical requirements"; automated open-shift routing (m7health.com/platform, verified quotes). No "agentic/LLM/ML" terms in customer-facing copy. "Staffing Agent" name seen only in a LinkedIn paraphrase — UNCONFIRMED, do not cite.
- **Model:** manager-generated first pass + nurse preference/swap/pickup via phone. NO native app-store app found (iOS/Google Play searched — absent) → mobile web/PWA; no app-store rating signal exists.
- **Funding/scale:** $4M seed (First Round, 2024-09); $10M Series A (Threshold lead, 2025-07-15); "$17M total" secondary-source only. "15,000+ professionals across 60+ hospitals" (Series A PR) → "tens of thousands of daily users across 29 states," "100+ net new hospitals" (LinkedIn, undated). Team est. 30-60 (sources conflict). Hiring: AE, Implementation Eng, PM Integrations, SWE, CS — sales/CS scale-up.
- **Named customers are ALL multi-hospital systems** (Ochsner system-wide launch across 47 hospitals announced 2026-02-23; ScionHealth, Lifepoint, Cornerstone, MVHS, St. Francis-Emory). **No named standalone CAH customer or case study exists anywhere** — the CAH claim is content-led, not proof-led.
- **GTM:** no published pricing (all funnels → demo); "typical four-week process" onboarding; "most critical access hospitals are live within a few weeks," "no IT burden" (CAH blog); integrations described only generically ("payroll, timekeeping, ERP and EMR," "pre-built integrations with most major systems") — no vendor names confirmed (no UKG/Kronos/Epic named).
- **The ChatGPT-cited CAH piece:** "Why Critical Access Hospitals Deserve Better Scheduling Software (And Finally Have It)" — published 2026-04-01, author Borkenstein; positioning/authority piece with zero named CAH customers or case studies. Monthly blog cadence with a retention/turnover narrative arc Mar-Jun 2026.

### Growth teardown facts (verified 2026-11-17)

Source: `docs/seo/teardowns/m7health/playbook.md` (DataForSEO Labs, Wayback, M7's Ashby job board and site, all fetched 2026-11-17; method and every link there). Vendor claims are labelled as such.

- **Search traffic is logins, not content.** About 1,802 estimated US organic visits a month (DataForSEO Labs estimate, pulled 2026-11-17), 99.5% from brand or login searches and 41% from searches naming Ochsner; all content pages together about 4 visits.
- **Positioning timing.** The H1 "The AI-powered workforce operations platform for healthcare" was already live on 2026-03-14 (Wayback), not new in August 2026. /roi-calculator and /implementation were live by the same date.
- **Integrations are now named.** Workday partnership announced 2026-08-25 ("certified integration"). The Integrations job post (2026-08-31) names UKG, Symplr, Workday and ADP. This supersedes "no vendor names confirmed" in the deep profile above.
- **Human review layer.** An "M7 Nurse Ambassador" contract role (Wayback capture 2025-09-28): remote part-time nurses who "review and approve nurse schedules" for hospital partners.
- **Sales capacity.** "As our first Account Executive" (live Ashby job post, re-checked 2026-11-17); an Account Executive role was first seen on their Breezy board 2025-10-11. Breezy was replaced by Ashby by 2026-07-21.
- **Scale claims (vendor):** "live in over 50 hospitals" (Sep 2025 post); "activated over 100 net new hospitals across 29 states, last year alone" (every current job post, verbatim, re-checked 2026-11-17); "hundreds of hospitals" (news page after the acquisition).
- **Content:** two gated white papers on original data (a survey of 258 nurses; an analysis of about 1.9 million nursing shifts) and a gated Ochsner case study. No blog post since 2026-09-09. Publish dates of the papers: not found.

## Microsoft 365 Copilot and Teams Shifts

Added 2026-08-12 for the `can-microsoft-copilot-generate-nurse-schedule` post. Microsoft is not a nurse-scheduling competitor in the usual sense; it is the incumbent software a CAH already pays for, which makes "can we just use what we have?" a live buying question. Claims about it get held to a higher bar than usual: it is the most recognisable brand we write about, and a false capability-absence claim is both unfair and instantly checkable.

**Microsoft 365 Copilot — page-verified 2026-08-12** (https://www.microsoft.com/en-us/microsoft-365/copilot):

- Headline, verbatim: **"AI built for work"**
- Description, verbatim: **"Turn data into insights in the apps you already know with Microsoft 365 Copilot."**
- **"Powered by Work IQ across your Microsoft apps."** Work IQ, verbatim: "a workplace intelligence layer that helps Copilot and agents know you, your job and your company, connecting data, context and tools to deliver intelligence built just for you and the flow of your work."
- **"productivity companion" and the word "companion" DO NOT APPEAR on this page.** A pre-publish review caught our draft attributing "productivity companion" to it as a quasi-quote. Never use that phrasing.
- **CRITICAL FRAMING RULE.** Because Copilot grounds on tenant data via Work IQ, "Copilot has no access to your roster / no data on your nurses" is FALSE as a blanket claim: if the roster sits in a SharePoint workbook, Copilot can read it. The defensible claim is about **enforcement, not access** — Copilot has no rule engine that blocks an assignment, no maintained running total tied to an FLSA threshold, and no obligation to refuse a non-compliant grid. Frame every limitation that way.

**Microsoft Teams Shifts — verified 2026-08-12** (microsoft.com/microsoft-teams/staff-scheduling-shift-management, support.microsoft.com Shifts articles):

- Shifts is the schedule-management app **included with Teams** ("If you have Teams, you have Shifts"), built mobile-first for frontline workforces.
- Verified capabilities: clock in and out, request time off, swap or offer a shift to a teammate, request to work an open shift, open-shift publishing by managers, location detection and digital tracking sheets on the time clock.
- **No healthcare-specific compliance, overtime-threshold, staffing-floor, or credential/licence checking claimed anywhere.** It is a horizontal frontline scheduling and time-tracking app.
- **Why this matters for us:** Shifts is the honest answer to "can we use what we already pay for?" and any post about Copilot that ignores Shifts looks like it dodged the real question. Treat Shifts as a genuine option for shift logistics, and locate the gap where it actually is: it does not enforce CAH staffing rules, does not track running hours against FLSA thresholds for a compliance purpose, and does not produce a survey-ready staffing record.

No third-party review quotes collected; not applicable in the usual sense (Microsoft has no nurse-scheduling product listing on Capterra/G2 to review). Neutral product-page framing, verbatim quotes only.

---

## MYDUTY (personal nurse calendar app)

**Product:** Personal shift-calendar app for nurses (not a hospital scheduling system). Developer: 4wheels. App Store listing "MYDUTY - Nurse Calendar", https://apps.apple.com/us/app/myduty-nurse-calendar/id990247742 (also on Google Play).
- Price, verbatim from the App Store listing: "Free with in-app purchases".
- Description, verbatim: "Say hello to MYDUTY, your new best friend for managing your nursing schedule!"
- Group feature, verbatim: "Create groups and invite your team - see everyone's schedule at once in 'Member Duty'".
- Guardrail: it shows shifts the nurse enters; it does not build a hospital's schedule. Do not quote its star rating (drifts); if ever needed, re-read the listing the same day.
- Verified: 2026-09-26 (App Store listing fetched directly)

## NurseGrid

**Recheck 2026-12-29 (per-diem comparison, supersedes conflicting older guidance):** G2 [NurseGrid Manager](https://www.g2.com/products/nursegrid-manager/reviews) current December listing 4.9/6 (small sample), superseding historical July 4.6/5. Capterra 4.2/13 and official price $5/staff/month, 30-day trial retained. No new primary product capability asserted from G2 promotional description.

**Product:** Nurse-facing scheduling app with manager tier. Mobile schedule viewing, availability,
shift trades. Manager tier extends to unit-level oversight. Owned by HealthStream.

### Charge-scheduling capability, from NurseGrid's own docs (verified 2026-08-25)

Original product-page research pass. **NurseGrid is the only one of the seven vendors with a
PUBLIC product help center** (`healthstreamhelp.mcoutput.com/nursegridmanager/`, last updated
2025-09-09), so it is documented at a mechanical level the others are not. When comparing, say so:
silence elsewhere is missing documentation, not a proven missing feature.

- **PUBLISHED PRICING, and it corrects a standing gap.** Verbatim: "$5 per month, per staff member.
  Got 25 staff? That's $125/month. Easy math." and "For teams of 2 to 250"
  (nursegrid.com/for-organizations/nursegrid-manager/). **Never write "Contact for pricing" for
  NurseGrid Manager again** — a draft did, and it is wrong. (The older GTM note below, "no
  published pricing, all funnels to demo", described the enterprise funnel and is superseded for
  the Manager tier.)
- **Nurse app is FREE, vendor-stated (verified 2026-09-08).** Verbatim: "Yep, 100% free for nurses and
  healthcare workers!" (nursegrid.com/for-nurses/nursegrid-app/). Same page lists what the nurse app does:
  "Manage your work calendar. Coordinate schedules with coworkers. Track credentials and get reminders for
  expiration dates. Earn CE credits." Credential reminders are a NURSE-side app feature, not a Manager-tier
  scheduling rule.
- **Manager-to-app workflow, vendor-stated (verified 2026-09-08).** Verbatim: "Managers schedule, staff gets
  notified in the mobile app. Staff can self-schedule, pick shifts, and stay updated through their Nursegrid
  app." and, on open shifts: "Visible gaps in the schedule let your team pick them up faster and easier than
  ever" (nursegrid.com/for-organizations/nursegrid-manager/). Pricing line and the 250-staff / critical
  access hospitals positioning re-confirmed verbatim on the same date. Help center landing
  (healthstreamhelp.mcoutput.com/nursegridmanager/Content/NG_Manager/ManagerLandingPage.htm) re-confirmed
  "Last updated: 9/9/2025"; the individual topic pages render only a login shell to automated fetchers, so
  cite the landing URL and name the topic.
- **Positioning NAMES critical access hospitals**, the only vendor of the seven that does.
  Verbatim: "Usually teams with 250 staff or fewer. Think critical access hospitals, hospital
  departments, surgery centers, clinics, and more." (same URL)
- **Role designation — DOCUMENTED per POSITION; charge is a counted row, not a settable
  requirement.** Verbatim: "You can set coverage requirements per position and day of week for all
  of your shift types"; "if you set only an RN coverage requirement for Day shifts, no LPNs or CNAs
  would be able to sign up for that Day shift in self-scheduling"
  (help center, Schedule_Requirements). On charge specifically the docs describe only counting:
  "for charge shifts, staff will be counted once in their position row and once in their Charge
  row" (Balancing_and_Publishing_a_Draft_Schedule).
- **Pre-publish coverage-gap alert — DOCUMENTED, and explicitly pre-publish. THIS CORRECTS A DRAFT
  CLAIM THAT SAID THE OPPOSITE.** Verbatim: "If there is a coverage requirement for a position, the
  system will display a fraction, which indicates the number of staff assigned versus the number
  needed"; "If your coverage requirement is not met, the cell will be red with a dog-ear appearing
  in the lower right corner." The topic is titled "Balancing and Publishing a Draft Schedule" and
  publishing is the later step. A draft asserted "No pre-publish coverage alerts for missing charge
  nurses" — false as to coverage alerting generally; the true and narrower point is that the
  requirement is per POSITION, not per charge qualification.
- **Documented limitation, in the vendor's own words:** "Coverage requirements currently do not
  appear elsewhere in the app and do not automatically create or approve open shift requests."
  (Schedule_Requirements)
- **Equity over time — NOT DOCUMENTED.** The running count is within one scheduling period, per
  position, per day. The only reporting topic in the whole Manager help TOC is "Exporting
  Schedules".
- **Callout replacement — DOCUMENTED as eligible staff listed on two tabs, NOT documented as overtime- or qualification-ranked.** Verbatim:
  "Eligible employees are listed on the Not Working and Available to Work tabs"
  (Filling_Open_Shifts). Call-off handling is manual: "If a staff member calls in sick, you can
  record their call-off."

**Help-center re-read, ALL 30 topics (verified 2026-11-03, Playwright, in-page fetch):**

- **CORRECTS the 2026-09-08 note that topic pages are login-gated.** They render a login shell to
  plain automated fetchers, but load fully when fetched from inside a browser page on the help
  host. Method: open the landing URL in Playwright, read the TOC from `Data/Tocs/NG_Manager_Chunk0.js`
  (30 topic paths), then fetch each path in-page. All 30 returned full text.
- **"skill", "competenc", "certification", "census" and "acuity" appear in NONE of the 30 topics**
  (whole-word-stem count, 2026-11-03). Approved: "The words skill, competency and certification
  appear in none of its 30 help topics, checked November 2026."
- **Charge is a shift toggle and a staff attribute, not a requirement.** Verbatim: "Use the Charge
  Shift, Preceptor Shift, and Overtime Shift toggles as needed." (Content/NG_Manager/Adding_Events.htm);
  "You can quickly add team members by position, FTE status, or charge trained status."
  (Messaging/Messaging.htm). Nothing in the 30 topics restricts a charge shift to charge-trained
  staff; state it as "not documented", never "allows untrained staff".
- Re-confirmed verbatim: "If your coverage requirement is not met, the cell will be red with a
  dog-ear appearing in the lower right corner." (Schedule_Mgmt/Balancing_and_Publishing_a_Draft_Schedule.htm);
  "Coverage requirements currently do not appear elsewhere in the app and do not automatically
  create or approve open shift requests." and "no LPNs or CNAs would be able to sign up"
  (Schedule_Mgmt/Schedule_Requirements.htm); "Eligible employees are listed on the Not Working and
  Available to Work tabs" (Schedule_Mgmt/Filling_Open_Shifts.htm).
- **Topic renamed:** the page at `Filling_Open_Shifts.htm` is now titled "Creating Open Shifts".
  The call-off sentence above was NOT found in the 30 topics on 2026-11-03; re-locate before citing.
- Marketing page (nursegrid.com/for-organizations/nursegrid-manager/) re-confirmed by direct curl
  the same day: pricing line and the 250-staff / critical access hospitals line, both verbatim.

**Ratings (verified 2026-07-15):**

- G2: 4.6/5 (5 reviews; small sample) — historical search-indicated; superseded 2026-12-29 by current 4.9/6 Manager listing.
- Capterra: 4.2/5 (13 reviews; small sample), Product ID 254829 — page-verified (re-verified live via Playwright 2026-09-25: header "NurseGrid Manager 4.2 (13)", unchanged)
- **CHANGED 2026-11-03 (verified live via Playwright):** header now reads "NurseGrid Manager 3.9 (13)"; Ease of use 4.0, Customer Service 4.2; "Last updated October 19th, 2026"; "Showing 1-13 of 13 available reviews". Historical instruction “Use 3.9, not 4.2” superseded on 2026-12-29 by the dated recheck below.

**Recheck 2026-12-29:** The public [Capterra review listing](https://www.capterra.com/p/254829/NurseGrid/reviews/) returned 4.2 (13), last updated December 11, 2026, after the November 3 observation of 3.9 (13). Cite the dated 4.2 observation, not an undated change in quality. Nika S., Inpatient Director, reviewed June 2024; the public listing displays June 18 rather than the earlier June 17, and discloses a gift card. The official Manager product page confirms schedule creation, mobile shift pickup, approval of swaps, and $5 per staff member per month. No evidence of first-response automatic assignment, high adoption by per diem nurses, or overtime-ranked candidate selection.

**Capterra URL (verified 2026-08-14):** https://www.capterra.com/p/254829/NurseGrid/reviews/ — product ID 254829 CONFIRMED, listing name is "NurseGrid Manager". Live rating 4.2/5 across 13 reviews.

**Important caveat:** Manager-facing mobile app removed per multiple reviewers (June 2024).
Desktop login required for schedule edits. CORRECTED 2026-11-03: the earlier line here ("Not a
primary scheduling system for CAHs with active CMS obligations — missing FLSA tracking, CMS audit
trail, credential enforcement") rested on a false premise (no CoP requires a scheduling audit
trail; brief 2026-11-healthcare-vs-generic section 6) and fed an unsourced line into
onshift-alternatives. Use the documented boundary instead: coverage requirements by POSITION
(RN/LPN/CNA), no charge or competency requirement documented, no census, and "Coverage
requirements ... do not automatically create or approve open shift requests."

### Verified Reviewer Quotes

**Positive:**

> "Ease of loading schedules and posting open shifts."
>
> Inpatient Director, Hospital & Health Care, June 17, 2024, Capterra

**Negative — Manager App Removed:**

> "It no longer has the manager app so I have to login to desktop to make changes."
>
> shannon K., Chief Nursing Officer, Hospital & Health Care, June 13, 2024, Capterra _(re-verified live 2026-10-19 (Capterra, 3.0 stars. Note: the HealthStream reply of June 24, 2024 is posted under reviewer Renee M.'s review (opens "Hi Renee"), NOT under this one; it says a mobile browser view has the same functionality: "there is a mobile browser view that has the same functionality as the mobile app"). Reviewer name lowercase "shannon" as posted. Earlier: re-verified live 2026-08-14. CORRECTED: our version ended at "desktop", cutting the sentence mid-clause without an ellipsis. The full sentence is restored above.)_

> "they took away the Manager App for your phone."
>
> Staffing Coordinator, Medical Practice, June 11, 2024, Capterra _(re-verified live 2026-08-14. Excerpt from a longer Cons field beginning "My only 2 cons are the BIGGEST they took away the Manager App for your phone so instead of the ease of changing the schedule being right there in the app at your fingertips after hours, you now have to use your browser to log in". Lowercase "they" is correct because the excerpt starts mid-sentence.)_

> "I really like it. It is easy to use. Please Bring back the mobile app" _(re-verified live 2026-08-14, still posted and verbatim, including the mid-sentence capital in "Bring")_
>
> Nika S., Inpatient Director, Hospital & Health Care, June 17, 2024, Capterra (5.0-star review titled "HRRMC- Inpatient"; same reviewer as the Android quote below, name PAGE-VERIFIED via Playwright 2026-08-09; capitalization "Bring" is the original)

**Negative — Android Compatibility:**

> "Does not work well with androids. The texting function doesn't work."
>
> Inpatient Director, Hospital & Health Care, June 17, 2024, Capterra

**Negative — Cost for Small Facilities:**

> "cost is too expensive for small centers. We are not renewing ours."
>
> Administrator, Hospital & Health Care, June 17, 2024, Capterra _(re-verified live 2026-08-14. EXTENDED: the second sentence was missing from our version and is the stronger half, since it reports an actual churn decision rather than a price opinion.)_

**Re-verification 2026-11-03 (verified live 2026-11-03 via Playwright; all 13 reviews read).** Every
card above except Erica E. and Tonya D. now displays the reviewer as "Reviewer" and shows no
industry, so names and "Hospital & Health Care" in the attributions above are no longer displayed.

| Quote (opening words) | Status | As displayed today |
| --- | --- | --- |
| "Ease of loading schedules..." | STILL POSTED, verbatim | Reviewer, Inpatient Director, June 18, 2024, 5.0, "HRRMC- Inpatient" |
| "It no longer has the manager app..." | STILL POSTED, verbatim | Reviewer, Chief Nursing Officer, June 18, 2024, 3.0 (was "shannon K.", June 13) |
| "they took away the Manager App..." | STILL POSTED, verbatim | Reviewer, Staffing Coordinator, June 12, 2024, 5.0 |
| "I really like it... Bring back the mobile app" | STILL POSTED, verbatim (line breaks in original) | Reviewer, Inpatient Director, June 18, 2024, 5.0 |
| "Does not work well with androids..." | STILL POSTED; live uses a curly apostrophe in "doesn’t" | same review as above |
| "cost is too expensive for small centers..." | STILL POSTED, verbatim | Reviewer, Administrator, June 18, 2024, 5.0. **Review title is "Too expensive for ASC's"**: this is an ambulatory surgery center, not a hospital. Never present it as a hospital voice. |

**New quotes (verified live 2026-11-03 via Playwright):**

> "unable to adjust schedule unless you are the manager of the schedule. this is not helpful when other employees have to take call and manage the schedule."
>
> Reviewer, ADON, June 12, 2024, Capterra (1.0-star review titled "not impressed"; Cons field; excerpt, the field continues "unable to do anything if looking at the schedule on the app...you have to be logged into the site"; lowercase is the original; industry not displayed) _(verified live 2026-11-03 via Playwright)_

> "I wish there was a function other than sick or delete to remove someone from the schedule."
>
> Erica E., Director of Cardiopulmonary, June 12, 2024, Capterra (5.0-star review titled "Nursegrid is easy to use"; Cons field, complete; industry not displayed) _(verified live 2026-11-03 via Playwright)_

> "Not sure other than not all departments in the hospital used it and the House Supervisor did not want to use it"
>
> Reviewer, Manager, June 18, 2024, Capterra (5.0-star review titled "Hospital Scheduling"; Cons field, complete, no closing period; industry not displayed) _(verified live 2026-11-03 via Playwright)_

Keyword sweep of all 13 reviews: ICU, intensive care, critical care, CCU, step-down, charge nurse,
competency, skill, acuity, ratio, callout, call-off and sick call return nothing beyond the "sick"
line above. One CNA Cons line mentions census: "I do not like that the staff are unable to see who
signed up voluntary low census" (Reviewer, CNA, June 26, 2024, 4.0).

---

## OnShift (a ShiftKey brand)

**Recheck 2026-12-29 (per-diem comparison, supersedes conflicting older guidance):** Capterra [product 122212](https://www.capterra.com/p/122212/OnShift/reviews/) 3.9/14 (updated Dec 8); G2 [OnShift](https://www.g2.com/products/onshift/reviews) 4.5/40. [Scheduling page](https://www.onshift.com/products/workforce-management-software/workforce-scheduling) documents replacement recommendations by availability, cost and work history plus automated approvals for staff not in overtime. This supersedes any earlier blanket claim of broadcast-only or first-in acceptance regardless of hours. Senior-care focus explicit; demonstrate projected overtime and hospital qualifications rather than asserting nursing-specific behavior. No vendor price on reviewed page.

Full section added 2026-08-25 from an original product-page research pass; before that it was a
ratings stub in the not-yet-in-dossier list. Vendor-owned domains only (onshift.com, shiftkey.com).

**NAMING, and this has now been wrong twice in drafts.** The vendor's own words are "OnShift, a
ShiftKey brand" (onshift.com/company/about-us, verified 2026-08-25). ShiftKey announced complete
integration on July 12, 2023 (shiftkey.com/resources/news/shiftkey-fully-integrates-onshift).
onshift.com is live and independently branded; the product still ships as **OnShift** (flagship
**OnShift Schedule X**, mobile **OnShift X app**), and the joint ShiftKey/OnShift offering is
**SAMI**. Site footer today: "© 2026 by OnShift, Inc. All rights reserved."
**NEVER "now part of Workday".** That claim is wrong, was removed from a `best-nurse-scheduling-app`
draft, and recurred in the `best-charge-nurse-scheduling-software` draft in three places.

**Ratings:** Capterra ID 122212, 3.9/5 (14 reviews; small sample) (re-verified live via Playwright 2026-09-25: header "OnShift 3.9 (14)", "Showing 1-14 of 14 Reviews"; rating unchanged from the 2026-06-15 reading, which had recorded no review count).

**Positioning — explicitly NOT acute care, and this is the most useful fact in the section:**

- "the only workforce management software made exclusively for long-term, post-acute and senior care" (onshift.com/company/newsroom/onshift-releases-the-onshift-x-app, July 23, 2025)
- "Foster a culture where people want to work with our innovative software purpose-built for post-acute care & senior living." (onshift.com homepage)
- "OnShift is 100% dedicated to the long-term post-acute care and senior living industry." (onshift.com/company/about-us)

**Pricing — NOT DOCUMENTED.** onshift.com/pricing returns HTTP 404 (checked 2026-08-25). No rate,
per-bed or per-user figure on any product page; all funnels route to "Request a Demo". The one
cost statement found is about the ShiftKey integration only, not the product: "The integration
comes at no additional cost for facilities using the ShiftKey and/or OnShift platforms."

### Charge-scheduling capability, from OnShift's own pages (verified 2026-08-25)

- **Role/charge designation — NOT DOCUMENTED.** No page documents marking a nurse charge-qualified
  or requiring a role on a shift. The adjacent documented capability is credential EXPIRY:
  "Employee CPR and First Aid credential integration to avoid scheduling employees with expired
  credentials (and associated fines)" (OnShift X app release). Role appears only as an outbound
  routing rule in SAMI (how far in advance, by role, open shifts are sent to ShiftKey).
- **Pre-publish coverage-gap alert — PARTIAL.** Detection is documented, timing is not:
  "Proactively identify understaffing and overstaffing, and get recommended employee replacements
  based on work history, availability, and cost"
  (onshift.com/products/workforce-management-software/workforce-scheduling). Neither this nor
  "before they become problems" states a pre-publish gate or a missing REQUIRED ROLE.
- **Equity over time — NOT DOCUMENTED.** Nothing about tracking how often a nurse works a shift
  type across periods. Closest copy is employee-side work-life-balance language, which is not
  distribution tracking.
- **Callout replacement — DOCUMENTED, and the ranking basis is the citable contrast.** OnShift's
  own copy names cost, availability and work history, NOT qualification: "Fill call-offs and open
  shifts in minutes with technology that recommends employees based on cost and availability" and
  "recommended employee replacements based on work history, availability, and cost" (same URL).

### Verified Reviewer Quotes

**Positive — Staff Notification (hospital staffing coordinator):**

> "I used to just print out the schedule and leave it out side my office."
>
> David S., Staff Coordinator, Hospital & Health Care, March 20, 2019, Capterra (5.0-star review titled "A great scheduling tool "; Pros field; "out side" is the original spelling, keep as written; PAGE-VERIFIED via Playwright 2026-09-25). Review is from 2019 and the reviewer used the product less than 6 months; note the age when citing.

## QGenda

**Recheck 2026-12-29 (per-diem comparison, supersedes conflicting older guidance):** Capterra [product 90628](https://www.capterra.com/p/90628/QGenda/reviews/) 4.2/68 (updated Nov 9). G2's [seller listing](https://www.g2.com/sellers/qgenda) identifies Advanced Scheduling for Providers 4.5/164; older G2 product page 4.6/164 is stale and provider-focused, not a nurse-scheduling rating. Do not use it as such. [Nurse scheduling page](https://www.qgenda.com/for-nurses/) re-read: visibility into availability, skills, hours and work targets; identify qualified staff and send mobile notifications; configurable overtime/pay rules. Specific projected overtime ordering not documented; pricing by quote, no supported $500 figure. Brandi D. [Capterra review](https://www.capterra.com/p/90628/QGenda/reviews/?page=3) displays Dec 14, 2023, rather than Dec 13; use December 2023, gift card, provider setup context.

**Product:** Provider scheduling platform. Physician scheduling, on-call management,
credentialing, time tracking, analytics. Customer base skews toward physician group practices
and larger health systems.

### Public-schedule exposure reported by the Philadelphia Inquirer (2026-08-31)

News event, not a product-capability finding. Recorded here because any future QGenda content will
meet it, and because getting the framing wrong is a legal and reputational risk for us.

- **What was reported.** The Inquirer found roughly 50 health systems whose QGenda-hosted pages showed
  clinician daily work schedules, and in some cases cell phone numbers, reachable with no login.
  Named: Penn Medicine, Children's Hospital of Philadelphia, ChristianaCare, Johns Hopkins Medicine,
  UCSF, Cedars-Sinai. At least ten, including Johns Hopkins and UCSF, removed the link or added a
  password after being contacted. QGenda did not respond to requests for comment.
  URL: inquirer.com/health/qgenda-schedule-privacy-links-cell-numbers-20260831.html
- **NO patient data was involved**, and QGenda's platform does not hold any. Never imply otherwise;
  a reader's default assumption will be HIPAA and that assumption is wrong here.
- **It was a configuration problem, not an intrusion.** The pages came from a feature that lets "any
  staff member without a QGenda account" reach a schedule. The controls existed; the health systems
  had not enabled them. Never write that QGenda leaked data or was breached.
- **Approved framing, and the reason for it.** Write about where a hospital's schedule lives and who
  can see it, vendor-neutral, citing the Inquirer. Do NOT write a piece positioning SimpleScheduleAI
  as the safer choice: the founder ruled 2026-08-10 that login security is a PRODUCT-mode concern and
  never a service selling point, and our own AUTH_ENABLED question is open. Attack framing here would
  be both off-strategy and unsafe.
- Becker's Hospital Review carried secondary coverage; its page bot-blocks automated retrieval, so it
  is citable as corroboration but must not be quoted from a search snippet.
- First use: `/articles/where-does-your-nurse-schedule-live` (2026-09-12).

### Corporate-site scale and positioning (verified 2026-09-09)

- Homepage headline "Optimize Your Care Team", subhead "Healthcare Workforce Management Redefined".
  Scale claims, verbatim: "4,500+ customers", "850,000+ physicians, nurses, and staff",
  "100+ healthcare enterprise sites with end-to-end presence" (qgenda.com).
- Nurse and staff page sells "inpatient and ambulatory settings"
  (qgenda.com/nurse-and-staff-scheduling-software/).
- **Use the FULL six-segment list when arguing that QGenda does not target small or rural hospitals.**
  The "Who We Serve" menu names: Academic Medical Centers, Federal, Hospitals & Health Systems,
  International, National Practice Groups, Private Practices. Quoting only three of the six and then
  saying rural "appears nowhere in that list" is an argument by omission; a review caught exactly
  that in a draft on 2026-09-09. The full list makes the point better anyway.
- **DO NOT USE without verifying:** a "more than 1,200 customers in over 30 medical specialties
  across 5,000 hospitals" claim circulates via G2 and AVIA snippets. It was NOT found on qgenda.com,
  and /provider-scheduling-software/ and /provider-scheduling/ both 404 as of 2026-09-09.
- Environment note: qgenda.com 403s some automated fetchers (Cloudflare). The 2026-08-25 and
  2026-09-09 readings came through when the fetch succeeded; a 403 is not a contradiction.

### Small-community positioning, EHR census feed, ratio reporting (verified 2026-11-03)

Direct curl with a browser user-agent succeeded on all three pages 2026-11-03.

- **CHANGED, segment.** Hospitals & Health Systems page (qgenda.com/hospital-health-systems/),
  verbatim: "from large enterprises to small community facilities" (full line: "Learn why hospitals
  and health systems – from large enterprises to small community facilities – trust QGenda...").
  **This makes the "NO CAH, rural, or small-hospital segment anywhere" line in the 2026-08-25 block
  below WRONG as to "small".** Rural and critical access are still named on none of the three pages
  (raw-text count). Never write "QGenda ignores small hospitals".
- **NEW, census/acuity from the EHR.** Nurse and staff page (qgenda.com/nurse-and-staff-scheduling-software/),
  verbatim: "Integration with the EHR automatically sends patient census and acuity data to QGenda
  to inform staffing and deployment decisions."
- **Ratios are REPORTING, not enforcement.** For-nurses page (qgenda.com/for-nurses/) analytics,
  verbatim: "...better understand premium labor spend, float patterns, nurse-to-patient ratios, and
  discrepancies between scheduled vs. actual time worked". The phrase does NOT appear on the nurse and
  staff page; cite /for-nurses/.
- Re-confirmed verbatim on /for-nurses/: "skills, preferences, hours worked, and work target status";
  "qualified to work and send mobile notifications to fill open shifts before turning to premium
  labor options". The page does not say "agency"; do not gloss premium labor as agency in a quote.
- ICU, critical care, competency and charge: zero occurrences on all three pages.

### Charge-scheduling capability, from QGenda's own pages (verified 2026-08-25)

Original product-page research pass. `support.qgenda.com` is login-gated, so marketing pages are
the only available evidence; absence of documentation is not evidence of absence of capability.
Canonical: `/solutions/nurse-and-staff-scheduling/` 301s to `/nurse-and-staff-scheduling-software/`.

- **Positioning — enterprise acute; NO CAH, rural, or small-hospital segment anywhere.** Their "Who
  We Serve" nav: Academic Medical Centers, Federal, Hospitals & Health Systems, International,
  National Practice Groups, Private Practices. Repeated framing: "across the enterprise",
  "system-wide", "a single instance of QGenda".
- **Role/charge designation — NOT DOCUMENTED as a requirement; skills VISIBILITY only.** Verbatim:
  "system-wide visibility into available staff, along with skills, preferences, hours worked, and
  work target status" (/for-nurses/); "Visibility into the entire nurse workforce makes it easy to
  move qualified resources where they're needed most." **Do NOT convert** the generic "rules-driven"
  or "the right providers, with the right skills, are in the right place at the right time" into a
  documented charge-qualification capability.
- **Coverage-gap alerting — DOCUMENTED as INTRADAY, not pre-publish.** Verbatim: "Instantly
  determine over/understaffed units and manage intraday adjustments with ease." (/for-nurses/).
  The only "staffing gaps" language on the nurse page sits inside a CUSTOMER QUOTE (Becky Mitchell,
  CNIO, WVU Medicine), so it is not usable as vendor documentation.
- **Equity over time — PARTIAL, and the split matters.** The nurse page claims the outcome without a
  mechanism: "Create flexible, equitable schedules that support work-life balance". The mechanism
  is stated only on the PROVIDER page: "Intelligent automation and predictive technology creates
  fair, cost-effective schedules ... taking into account balanced distribution, clinical/service
  targets, and provider preferences" (/physician-scheduling-software/). Tracked inputs named on the
  nurse side are "hours worked, and work target status" — hours-based targets, not shift-type
  frequency.
- **Callout replacement — DOCUMENTED as qualification-filtered, not ranked, not callout-specific.**
  Verbatim: "QGenda makes it simple to identify floaters and other internal resources who are
  qualified to work and send mobile notifications to fill open shifts before turning to premium
  labor options."

**Ratings (verified 2026-07-15):**

- G2: 4.6/5 (164 reviews) — search-indicated
- Capterra: 4.2/5 (68 reviews) — page-verified, Product ID 90628 (re-verified live via Playwright 2026-09-25: header "4.2 (68)", unchanged)
- **CHANGED 2026-11-03 (verified live via Playwright):** reviews-page header now reads "QGenda 4 (68)"; Ease of use 4.1, Customer Service 4.2; "Last updated November 1st, 2026". The Capterra search-results card the same day showed "4.24 (68)". The two displays disagreed at that time. **Superseded 2026-12-29:** current reviews page shows 4.2 (68); use the dated current reading.

**Capterra URL (verified 2026-08-13):** https://www.capterra.com/p/90628/QGenda/reviews/ — the reviews path resolves; the host 403s automated checkers, so `check-links` reports it as "check" rather than broken. URL shape confirmed via search-result exact match, and the 4.2/68 rating plus the automation-hiccups theme were corroborated in the same pass.

### Verified Reviewer Quotes

**Positive:**

> "Qgenda is easy to use and does a great job at automating."
>
> Ari W., Administrator, Hospital & Health Care, May 7, 2024, Capterra

**Negative — Initial Setup:**

> "Doing the initial set up of new providers is a little complicated."
>
> Brandi D., Scheduling Coordinator, Hospital & Health Care, December 13, 2023, Capterra

> "The initial setup was time-consuming...collating...digitize documents."
>
> Roger S., Practice Administrator, May 3, 2024, Capterra

**Negative — Automation Configuration:**

> "automated scheduling and rules set up seem to have hiccups...I just stopped using the automation."
>
> Courtney D., Manager of Employee and Physician Relations, May 10, 2024, Capterra

**Negative — Customer Support:**

> "They outsourced customer service...you have generic people who respond."
>
> David S., President, Hospital & Health Care, May 7, 2024, Capterra

> "Too complex to manage without Customer support"
>
> Bryan S., Scheduler, Hospital & Health Care, May 7, 2024, Capterra (3.0-star review titled "EMI review"; Cons field, complete as written, no closing period, capital "C" is the original; PAGE-VERIFIED via Playwright 2026-09-25)

> "Also do not like how hard it is to find someone that can step in and help troubleshoot issues. I feel like I talk to 3 people before I get an actual answer"
>
> Wilmer R., Practice Administrator, Medical Practice, March 19, 2026, Capterra (3.0-star review titled "Year 3 with Qgenda"; PAGE-VERIFIED via Playwright 2026-08-09; re-verified live 2026-10-20 (Playwright))

**Negative — Pricing / Hidden Costs:**

> "Its a good software but the price does not match all that is should and could do. There are other softwares that do the same for less."
>
> Wilmer R., Practice Administrator, Medical Practice, March 19, 2026, Capterra ("Its" and "all that is should" are the original phrasing, keep as written)

> "Cost. Seems there are hidden costs behind every door now."
>
> Wilmer R., Practice Administrator, Medical Practice, March 19, 2026, Capterra (Cons field of the same review)

**Re-verification 2026-11-03 (verified live 2026-11-03 via Playwright; all 68 reviews read, pages 1-3).**

| Quote (opening words) | Status | As displayed today |
| --- | --- | --- |
| "Qgenda is easy to use and does a great job at automating." | STILL POSTED; **excerpt**, live sentence continues "...automating what would otherwise be a daunting task." End with an ellipsis or quote it whole | "Ari  W." (double space as displayed), Administrator, May 9, 2024, 5.0 |
| "Doing the initial set up of new providers is a little complicated." | STILL POSTED, verbatim | Reviewer, Scheduling Coordinator, December 14, 2023, 4.0 (was "Brandi D.") |
| "The initial setup was time-consuming...collating...digitize documents." | STILL POSTED, but **our text is a compressed splice**. Full sentence: "The initial setup was time-consuming as is to be expected when you are collating and having to digitize documents which have often been just in paper format." Review is titled "QGenda Credentialing Simplified": it is about the credentialing module, not scheduling | Reviewer, Practice Administrator, May 6, 2024, 5.0 (was "Roger S.") |
| "automated scheduling and rules set up seem to have hiccups...I just stopped using the automation." | STILL POSTED (splice of one long sentence) | List: Courtney D., May 13, 2024, 4.0. Highlight block: "Courtney D, Manager of Employee and Physician Relations, Medical Practice, 11 - 50 employees", May 10, 2024 |
| "They outsourced customer service...you have generic people who respond." | STILL POSTED (splice) | Reviewer, President, May 9, 2024, 4.0 (was "David S.") |
| "Too complex to manage without Customer support" | STILL POSTED, verbatim | Reviewer, Scheduler, May 9, 2024, 3.0 (was "Bryan S.") |
| Wilmer R., all three quotes | STILL POSTED, verbatim | Wilmer R., Practice Administrator, March 23, 2026, 3.0 |

Keyword sweep of all 68 reviews: no review mentions ICU, intensive care, critical care, CCU,
step-down, charge nurse, competency, skill, acuity, ratio, callout, call-off or sick call. No
reviewer role is a nurse manager or DON. The listing is dominated by physician-practice schedulers
and credentialing staff.

**New quotes (verified live 2026-11-03 via Playwright):**

> "If you didn't work on the software 8 hours a day you would never know how to use it. It was a disaster with our staff member who was more versed on it took a vacation. nobody could replace her"
>
> Verified Reviewer, CEO, June 30, 2023, Capterra (1.0-star review titled "Clunky and difficult to use, but not useful for large organizations"; Cons field, excerpt, the field opens "The software is difficult to implement because it's not user friendly."; lowercase "nobody" and no closing period are the original; industry not displayed) _(verified live 2026-11-03 via Playwright)_

> "It is easy to use and see what coverage is missing and who is available to fill missing tasks."
>
> Reviewer, Administrative Assistant III, June 11, 2018, Capterra (5.0-star review titled "I find QGenda easy to use, easy to read and support is fantastic."; Pros field, first sentence; a 2018 review, show the year) _(verified live 2026-11-03 via Playwright)_

> "We have a large practice that requires a complex schedule and Qgenda has made it easier."
>
> Reviewer, Program Manager, June 17, 2026, Capterra (5.0-star review titled "Even Better with Time"; general comments, second sentence; most recent review on the listing) _(verified live 2026-11-03 via Playwright)_

---

## Schedule360

**Re-verified 2026-12-08. Read this first:**

- **Ownership (confirmed).** QGenda acquired Schedule360 on 2021-11-16 (HIT Consultant, https://hitconsultant.net/2021/11/16/qgenda-acquires-schedule360/ ; BusinessWire release of the same date). KLAS has listed the product as "QGenda Nurse & Staff Scheduling (formerly Schedule360)" (2022) and "QGenda Nurse & Staff Scheduling" (2023 on). Founder 2026-12-08: say QGenda renamed it, and keep it separate from QGenda's physician scheduling. This replaces the 2026-06-03 "write it standalone" direction.
- **Vendor site lapsed.** schedule360.us registry expiry 2026-12-02 (whois, autoRenewPeriod); the site serves a Namecheap domain-parking page since then. Do NOT cite schedule360.us for anything. Founder 2026-12-08: re-source, do not mention the lapse in posts (the domain could still be renewed). Re-check before any future Schedule360 edit.
- **Claims that only the old site supported are retired:** the "Configured For Specialty Clinics" tagline, the customer logos (University of Michigan, Cleveland Clinic, Kaiser, Target), urgent care / call centers / government agencies as markets, "free setup, free 24/7 support, free training", broadcast SMS/email/pager callouts.

**What it is (HIT Consultant, 2021-11-16):** "cloud-based software to automate nurse and staff scheduling". The platform "serves hospitals, health systems, and academic medical centers, as well as large national pharmacy chains." Features named: automated, rules-based nurse and staff scheduling, self-scheduling, shift swaps, employee preference and request management, real-time productivity and labor-cost tools, tracking of continuing education and credentialing.

**Best in KLAS, Scheduling: Nurse & Staff (klasresearch.com/best-in-klas-ranking/scheduling-nurse-and-staff/<year>/29), checked 2026-12-08:**

- 2021: winner, "Schedule360 Employee Scheduling and Labor Management", 91.2, n=20
- 2022: winner, "QGenda Nurse & Staff Scheduling (formerly Schedule360)", 90.4, n=21
- 2023: winner, "QGenda Nurse & Staff Scheduling", 89.8, n=23
- 2024: winner, "QGenda Nurse & Staff Scheduling", 92.3
- 2025: NOT the winner. symplr AMN Healthcare Smart Square won at 89.0; QGenda Nurse & Staff Scheduling 79.5
- 2026: symplr won (88.7); full table login-gated, QGenda score not visible

**Ratings (checked 2026-12-08):**

- Capterra: 5.0/5 (1 review). https://www.capterra.com/p/129471/Staffing-Angel-RN/ (page "Last updated on October 14, 2026"; script fetches get 403, read it in a browser)
- SelectHub: "User Satisfaction Rating of 100% based on 2 user reviews from 2 recognized software review sites." https://www.selecthub.com/employee-scheduling-software/schedule360/ (old /p/ URL redirects here)
- G2: listing page returned 403 to every fetch on 2026-12-08; not verified. Do not cite.

**Important caveat:** Independent review density is very low. The single Capterra review is in Portuguese from a user on a free trial and is NOT representative of hospital-nursing experience. The KLAS awards are the strongest independent signal. Do NOT invent or paraphrase hospital reviewer quotes.

### Verified Reviewer Quotes

**Only Capterra review on record (checked 2026-12-08; do NOT present as a healthcare user):**

> "O Schedule360 tem me auxiliado bastante no controle dos funcionários, muito prático e fácil de usar"
>
> Kamilla S., Atendente, "I used a free trial", June 16, 2023, Capterra (translation: "Schedule360 has helped me a lot in managing staff, very practical and easy to use"). The old entry's date (May 22, 2023) and industry (Restaurants) are not shown on the live page.

### SelectHub Analyst-Curated Pros and Cons (NOT individual reviewer quotes)

Page wording: "the following pros & cons have been curated by a SelectHub Market Analyst". Attribute as "SelectHub Market Analyst", never to a named person: the "Riddhiman Roy" byline used in June is not on the page. Verbatim, checked 2026-12-08:

**Pros:** "Easy to Use: Users consistently praise Schedule360 for its intuitive interface"; "Time-Saving Features: Schedule360's automated features, like shift scheduling and time-off requests, streamline the process"; "Improved Communication: The platform's communication tools, such as notifications and messaging"; "Mobile Accessibility: Schedule360's mobile app allows employees to view and manage their schedules on the go".

**Cons:**

- "Limited Customization: Some users find the scheduling options to be inflexible, making it difficult to accommodate unique employee needs or business requirements."
- "Steep Learning Curve: The interface can be complex and overwhelming for new users, requiring significant time and effort to master the system."
- "Mobile App Issues: The mobile app has been reported to have performance issues, such as slow loading times or crashes, which can disrupt scheduling and communication."
- "Lack of Integration: Schedule360 may not integrate seamlessly with other business systems, such as payroll or time tracking software."
- Support is no longer a listed con; the Researcher's Summary says: "A common thread in negative reviews is the lack of responsive customer support".

**Who it suits (SelectHub Researcher's Summary):** "Schedule360 might be a good fit for larger organizations with dedicated administrative staff who can invest time in learning the system and training employees."

### Public Capability Coverage (checked 2026-12-08)

Capterra listing shows: 24/7 phone support (live rep), chat, training in person / live online / webinars / documentation / videos, and a feature list that includes "Overtime Calculation", "Float Pool Management", "Multi-Location", "Automated Scheduling".

No public source found covers: CMS §485.635 audit trail as a default; overtime checked against the 40-hour FLSA workweek before publish; CAH reference customers.

**Pricing:** No vendor-published price found. Capterra: "Starting price $5 Flat Rate, Per Month" (Basic $5.00). SelectHub: "pricing starts at $5 (Monthly)", attributed to "our most recent analysis". Neither labels it vendor-supplied. Founder 2026-12-08: posts may mention the $5 listing, labelled as Capterra's and SelectHub's figure. (The June entry's "$5/user/month" was wrong: Capterra says flat rate per month.)

---

## ScheduleAnywhere

**Product:** Online employee/shift scheduling software with a dedicated nurse/healthcare sub-page. Historically by Atlas Business Solutions (ABS, Fargo ND, since 1991); now acquired by and branded under TCP Software ("ScheduleAnywhere by TCP"). **As of 2026-06-06, scheduleanywhere.com redirects to TCP Humanity Schedule** (founder-confirmed), indicating the standalone ScheduleAnywhere brand is being folded into TCP's Humanity product line. Confirm which product is actually being sold before citing ScheduleAnywhere as a distinct option; when used in a post, note the redirect so readers are not evaluating a brand that is being merged away.

**Ratings (verified 2026-06-06):**

- Capterra: 4.6/5 (61 reviews) — Product ID 134921
- GetApp: 4.6/5 (61) — same Gartner pool as Capterra
- G2 ("ScheduleAnywhere by TCP"): 4.3/5 (13) — from search snippet only; live G2 page 403-blocked. Verify before citing a G2 figure.

**Capterra URL (verified 2026-06-06):** https://www.capterra.com/p/134921/ScheduleAnywhere/

**Important caveat:** Documents a healthcare focus and a vendor claim of skills/certification/credential tracking with expiration alerts (not independently verified as a hard scheduling-enforcement gate). NOT documented on the product/healthcare page: CMS, Conditions of Participation, §485.635, audit trail, FLSA, Critical Access Hospital, 25-bed, rural (frame as "not documented on product page"). No CAH reference customers; named references are large (Atrium Health Carolinas Simulation Center, a VA system).

**CAH REFERENCE CUSTOMER (added 2026-09-22, founder-flagged; corrects a prior "no CAH references" claim):** ScheduleAnywhere HAS one documented Critical Access Hospital reference. Source: "How Two Healthcare Facilities Improved Efficiency by Updating Their Scheduling Methods," a **vendor-written case study published by AONL in April 2019** (https://www.aonl.org/system/files/media/file/2019/04/schedule-anywhere-casestudy.pdf, verified 2026-09-22 by direct PDF read).

- Verbatim: "Sarah D. Culbertson Memorial Hospital is a 22-bed Critical Access Hospital that employs more than 200 staff members who provide around-the-clock care and support services for patients."
- Verbatim: "...registered nurse Rhonda Briney and her team were experiencing at Sarah D. Culbertson Memorial Hospital, a critical access facility in Rushville, Illinois."
- Briney is "a medical/surgical supervisor and patient care coordinator for acute and swing bed services" who "oversees scheduling for over 50 nurses."
- Second facility in the same PDF is Firelands Regional Medical Center (424 beds, Sandusky OH), NOT a CAH.
- **Caveats that must travel with this fact:** it is vendor-authored marketing content, not independent AONL research (the PDF closes with a ScheduleAnywhere CTA and an "About Atlas Business Solutions" block); it is seven years old; it PREDATES TCP's acquisition; and it makes NO CMS §485.635, audit-trail, or FLSA claim, so our compliance-gap framing is unaffected.
- TCP's own customer-story page (tcpsoftware.com/customer-story/sarah-d-culbertson-memorial-hospital/) now redirects to the generic resource library (checked 2026-09-22), so AONL is the durable citation.
- **Useful to us:** Briney's described pre-software state was self-scheduling across two paper documents plus an Excel spreadsheet, which is our own thesis in a CAH nurse's words inside a competitor's case study.

### Verified Reviewer Quotes (Capterra, ID 134921; verbatim, with reviewer field labels)

> "How easy it was to view and edit shifts!" [Pros]
>
> Alyssa M., RN, Hospital & Health Care, November 26, 2024, Capterra

> "recently our facility blocked staff from viewing future information on the schedule...this has been a huge dissatifyer for staff because they can't view future trades, holiday/weekend assignments, details on who they can trade with or not." [Cons]
>
> Lisa T., RN, Hospital & Health Care, May 19, 2021, Capterra

> "I wish that staff could see explanations beyond the self scheduling dates." [Cons]
>
> Laurie V., RN, Hospital & Health Care, July 22, 2021, Capterra

**Pricing:** Basic plan from $25 per user/month (Capterra); free trial available.

---

## ScheduleForward

**Product:** AI-powered healthcare staff scheduling software, originated in / marketed primarily to emergency departments (physicians + nurses). Real, distinct product at scheduleforward.com. (Founder names are NOT confirmable — a prior pass guessed "Tom Smallwood / Scott Lowry" but re-verification 2026-06-06 found no source tying those names to ScheduleForward; do NOT cite them.)

**Important caveat (data limitation, re-checked 2026-06-06):** Vendor site still returns HTTP 502 on every direct fetch; all vendor wording is search-snippet only, NOT verbatim from a live page. The "$9/user/month" ED pricing is snippet-indicated only. The "1,000+ healthcare teams" claim is NOT confirmable. Confirm exact wording on a live page before quoting anything.

**Ratings (verified 2026-06-06):**

- NO listing on any third-party review platform. Capterra returns 404 (no product ID); no G2, Software Advice, GetApp, or TrustRadius listing.

**No verified reviewer quotes exist.** No independent third-party reviews on any platform. Vendor-site testimonials are not third-party reviews and lacked full attribution — unusable. Per checklist L66, neutral product-page framing only; no quote substitution, no volume language.

**CAH/rural fit:** No documented CAH or rural-hospital focus; positioning is emergency-department / general healthcare. No CMS §485.635, FLSA, or credential-tracking feature documented. No named reference customers (only an unverified "1,000+ healthcare teams" vendor claim).

**Pricing:** ED scheduling "starts at $9/user/month" (vendor claim, snippet-sourced; confirm on live page).

---

## Shiftable

**Product:** Generic AI shift-scheduling web app (shiftable.app, by "Plain Potato"). Markets to healthcare as one vertical among retail/food/hospitality — NOT a purpose-built nurse/CAH product.

**Important caveat (data limitation, re-checked 2026-06-06):** The site is LIVE again at www.shiftable.app/en (the earlier Vercel DEPLOYMENT_NOT_FOUND has cleared), and now positions explicitly as "AI Nurse Scheduling for Healthcare Facilities" per search snippets. Direct fetches still 404 to tooling (client-side render / bot-block), so positioning is snippet-sourced and pricing is UNCONFIRMABLE — do NOT carry the 2025-08-20 Wayback pricing ($29/mo) forward as current. Name-collision warning: distinct from Shiftboard, ShiftApp, ShiftMed, Shiftbase — the relevant one is specifically shiftable.app by Plain Potato (operator low-confidence).

**Ratings (verified 2026-06-06):**

- No third-party review-platform listing on Capterra, G2, GetApp, Software Advice, or TrustRadius. No ratings exist.

**No verified reviewer quotes exist.** Only vendor-published testimonials with placeholder employers ("Nurse Manager at Healthcare Facility") — fail attribution, unusable. Neutral product-page framing only.

**CAH/rural fit:** No mention of Critical Access Hospitals, ≤25-bed, rural, or Texas. No CMS §485.635, no FLSA/8-and-80, no credential/license tracking, no HIPAA claims. Generic rule-based rostering only; example workplaces "hospital, hotel."

**Pricing (2025-08-20 archive; re-verify):** $29/month or $290/year (the FAQ inconsistently says $250/year — flag both). No free version.

---

## ShiftWizard

**Product:** Hospital nurse scheduling platform. Designed specifically for hospital nursing.
Owned by HealthStream (acquired).

**CAUTION on "500+ hospital facilities":** that figure has lived in this section with NO source URL
and NO verification date, unlike every other number here. It was NOT relocatable on HealthStream's
live page on 2026-09-09. Do not cite it until someone verifies it. Use the named customers below
instead, which are on the vendor's own page.

### Positioning, from HealthStream's own page (verified 2026-09-09)

**shiftwizard.com now 301-redirects to HealthStream**, confirmed by direct request 2026-09-09:
`https://www.shiftwizard.com` and the bare host both return `301 Moved Permanently` to
`https://www.healthstream.com/solution/scheduling/nurse-and-staff-scheduling/shiftwizard`. The
product no longer has a site of its own. (Note for tooling: the HealthStream host 403s some
automated fetchers, so a blocked fetch is not evidence against the redirect; curl with a browser
user-agent reproduces it.)

- **Segment — health systems with scale, not single small hospitals.** Verbatim: "multiple locations
  or departments". Buyer roles named on the page: "CNOs & Nursing Leaders", "CIOs & IT Leaders",
  "Operations & Workforce Teams", "Department Managers".
- **Headline / subhead.** Verbatim: "Simply smarter workforce scheduling"; "ShiftWizard™ by
  HealthStream® helps healthcare organizations reduce labor costs, align schedules with patient
  demand, and engage staff with tools that are intuitive, mobile, and fully integrated."
- **Differentiator claim, vendor's own words.** Verbatim: "ShiftWizard is the only healthcare
  scheduling solution with certified Workday integration." Cite as a HealthStream claim, not as a
  verified fact about the market.
- **Named customers on that page:** WakeMed, UF Health, Deaconess Cancer Services, Sandoval Regional
  Medical Center. All are health systems or larger facilities; no critical access hospital is named.
- **ATTRIBUTION TRAP: "designed by nurses" is NOT on HealthStream's live page.** It appears in our
  dossier only inside Jennifer C.'s Capterra review, and in third-party pages. Attribute it to the
  reviewer, never to the vendor.

### Acuity and Assignment Manager, segment FAQ, Workday wording (verified 2026-11-03)

Direct curl with a browser user-agent, both HealthStream pages, 2026-11-03.

- **Ratio and workload language lives in a SEPARATE product.** Acuity and Assignment Manager
  (https://www.healthstream.com/solution/scheduling/nurse-and-staff-scheduling/acuity-assignment-manager),
  verbatim: "The system continuously updates staffing assignments to align with mandated staffing
  ratios, nursing hours per patient day, and workload matrices." and "Yes, Acuity and Assignment
  Manager is sold with our workforce scheduling solution ShiftWizard." Name both products whenever
  the ratio point is made.
- **Segment, NEW, verbatim (ShiftWizard FAQ):** "Yes. ShiftWizard was designed for health systems,
  with tools to manage complexity across locations."
- Census, verbatim: "Schedule the right staff every time with Predictive Census".
- **Workday claim is INCONSISTENT on the same page.** Tile: "ShiftWizard is the first healthcare
  scheduling solution with Workday-certified integration." FAQ: "ShiftWizard is the only healthcare
  scheduling solution with certified Workday integration." The 2026-09-09 line above records only the
  "only" form. If cited at all, quote one form and attribute it to HealthStream.
- Implementation, vendor claim, verbatim: "up and running in 60–90 days with our guided implementation".
- ICU, critical care and charge: zero occurrences on either page. "Competency" appears only in
  site-nav links to other HealthStream products (Competency Development), not as a scheduling rule.

**Ratings (Capterra line re-verified live 2026-09-05; G2 line founder-verified 2026-08-14):**

- G2: 4.3/5 across 405 reviews — founder page-verified 2026-08-14 (previously recorded without a review count). Listed as "ShiftWizard by HealthStream". G2 blocks automated fetch, so this line is human-verified, not tool-verified.
- Capterra: 4.4/5 (723 reviews; 88%+ rated 4 stars or higher) _(header re-read via Playwright 2026-09-05: still "4.4 (723)", page stamped "Last updated August 20th, 2026"; Ease of use 4.3, Customer Service 4.4)_ (re-verified live via Playwright 2026-09-25: header still "4.4 (723)", "Last updated August 20th, 2026", unchanged)
- **CHANGED 2026-11-03 (verified live via Playwright):** header now reads "ShiftWizard 4.3 (723)"; Ease of use 4.3, Customer Service 4.4; "Last updated October 19th, 2026"; 29 pages, "Showing 701-723 of 723 available reviews" on page 29. Use 4.3, not 4.4. (Incidental, same day: G2's M7 page lists ShiftWizard as an alternative at "4.3 (405)", consistent with the founder-verified G2 line above.)

**G2 Pricing Insights (founder screenshot, PAGE-VERIFIED 2026-08-09, re-confirmed
2026-08-14):** Time to Implement = 3 months; Return on Investment = 3 months;
Average Discount = 8%. G2 labels these "Averages based on real user reviews."
Same page shows G2 rating 4.3/5 across 405 reviews (counts drift; re-verify
past 60 days).

**How to cite it, exactly.** These are G2's AVERAGES across its own reviewer
base. They are therefore:

- NOT a vendor claim, and must never be attributed to ShiftWizard or
  HealthStream as something they state.
- NOT a single reviewer's experience, so they must not be quoted as one.
- Correct form: "G2 lists ShiftWizard's average time to implement as 3 months,
  averaged from its own reviewers."

**Comparison guardrail.** Do not set 3 months against our "onboarding takes 3
to 5 business days" number. Those measure different things: G2 is timing a
hospital buying software, setting it up, and then running it itself, while our
figure times a service being configured for a hospital that runs nothing
afterwards. The honest contrast is against our OTHER canonical number, "first
schedule inside two weeks", and it should name the delivery model as the reason
for the gap rather than implying the same job is done fifteen times faster.
That exact overclaim was caught in review on 2026-08-14 before publish.

**Capterra URL (re-verified live 2026-09-05):** https://www.capterra.com/p/178376/ShiftWizard/reviews/ — ID 178376 and the 4.4/5 across 723 reviews both confirmed on the live page header. Pagination is `?page=N` (29 pages, default "most helpful" order); a `?rating=` query param is ignored, so star filtering is not URL-addressable.
_(Note: product ID 210972 seen in some older URLs is incorrect — live listing is 178376. 210972 in fact resolves to DelyvaX, an unrelated delivery-management product, so it is wrong rather than merely stale.)_
_(The Erika A. and Jacob G. app-performance quotes were NOT re-located on page 1 of 723 reviews in the 2026-08-14 pass. 2026-09-05 update: Erika A. WAS relocated on page 3 (see her note below). Jacob G. was NOT relocated on pages 1 to 8 of the default order in the 2026-09-05 pass, and the `?rating=1` filter attempt was ignored by the site; his 2026-08-09 Playwright page-verification stands and is still inside the 60-day window, so the quote remains usable until 2026-10-08. Page deeper or use the on-page star filter before citing it after that.)_

### Verified Reviewer Quotes

**Positive:**

> "ShiftWizard was designed by nurses which is why it is fantastic to use."
>
> Jennifer C., Director of Emergency Services, July 15, 2024, Capterra _(re-verified on Capterra 2026-09-05, page 2, 5.0-star review titled "ShiftWizard review". The live sentence does not end at "use": the full Pros line reads "ShiftWizard was designed by nurses which is why it is fantastic to use for Hospital/clinic use! The mobile app is fantastic, contacting employees with open shifts etc and communication is on point!" Our quote is a truncation; when citing, either quote the full sentence or end it with an ellipsis rather than a period.)_

**Negative — App Performance:**

> "Can be slow and glitchy, making inputting schedule difficult and stressful."
>
> Erika A., Registered Nurse, July 9, 2024, Capterra _(re-verified verbatim on Capterra 2026-09-05, page 3, 4.0-star review titled "The best scheduling system I’ve used"; the live Cons field has no trailing period. Her Pros field: "Mobile app, ability to see other coworkers schedules and request time off/swaps in app")_

> "Everything is slow and difficult to use. The app does not work well. The website is slow and takes forever to click on any options. Everything about it is a negative experience."
>
> Jacob G., Registered Nurse, Hospital & Health Care, July 18, 2024, Capterra (1.0-star review titled "Terrible system"; PAGE-VERIFIED via Playwright 2026-08-09. Same review's Pros field, usable as a sarcasm quote: "Does the job in the most bare minimum way. If you're looking to manage time with as little convenience as possible. This is for you")

**Negative — Mobile Login / Messaging:**

> "I wish the messaging was better, and that I have to input my info every time I log in."
>
> Melissa R., LVN, Hospital & Health Care, July 26, 2024, Capterra _(verified verbatim 2026-05-15; re-verified verbatim on Capterra 2026-09-05, page 4, 4.0-star review titled "Does the job". Pros field: "I like how I know my schedule at a glance, it is clear and direct.")_

**Negative — Shift Type Configuration:**

> "We do not like when we have to put in a new shift type that it comes across as a code."
>
> Amanda M., QA Process Improvement Manager, July 15, 2024, Capterra _(re-verified on Capterra 2026-09-05, page 1, 3.0-star review titled "ShiftWizard- The employee Friendly Tool"; role shown live as "Quality Assurance Process improvement Manager". The live sentence continues past "code": full Cons opening is "We do not like when we have to put in a new shift type that it comes across as a code VS the shift type." Our quote is a truncation; end it with an ellipsis, not a period, or quote the full sentence.)_

**Negative — Shift Increment Limits:**

> "Not being able to sign up for 4 hour increment shifts."
>
> Michalina W., RN, August 13, 2024, Capterra _(re-verified verbatim on Capterra 2026-09-05, page 6, 5.0-star review titled "ShiftWizard review"; Cons field matches exactly. Pros field: "Seeing other people’s schedules & being able to see who you’re working with that day. Easy to use.")_

**Re-verification 2026-11-03 (verified live 2026-11-03 via Playwright; all 723 reviews read, pages 1-29).**
Names are now hidden on every card above except Jacob G., and the list shows publish dates, nearly
all "July 31, 2024". Original dates survive only in the highlight block.

| Quote (opening words) | Status | As displayed today |
| --- | --- | --- |
| "ShiftWizard was designed by nurses which is why it is fantastic to use." | STILL POSTED (truncation already flagged) | Page 2: Reviewer, Director of Emergency Services, July 31, 2024, 5.0 |
| "Can be slow and glitchy..." | STILL POSTED, verbatim | Page 1: Reviewer, Registered Nurse, July 31, 2024, 4.0. Highlight block shows "Erika A, Registered Nurse, Hospital & Health Care, 1,001 - 5,000 employees", July 9, 2024, with her general-comments line |
| "Everything is slow and difficult to use..." | STILL POSTED, verbatim. **Relocated** (missed in the 2026-09-05 pass) | Page 14: Jacob G., Registered Nurse, July 31, 2024, 1.0, "Terrible system" |
| "I wish the messaging was better..." | STILL POSTED, verbatim | Page 4: Reviewer, LVN, July 31, 2024, 4.0 |
| "We do not like when we have to put in a new shift type..." | STILL POSTED (truncation already flagged) | Page 1: Reviewer, Quality Assurance Process improvement Manager, July 31, 2024, 3.0 |
| "Not being able to sign up for 4 hour increment shifts." | STILL POSTED, verbatim | Page 6: Reviewer, RN, August 21, 2024, 5.0 |

**New quotes, ICU / critical care / charge (verified live 2026-11-03 via Playwright):**

> "They shut off our Shiftwizard and we did not have access to our schedule and your customer service gave us a hard time with the contract and while the contract was going back in fourth to your company and ours; your company shut us down with no warning. It was unsafe for the patients and the staff."
>
> Regina M., MSU-ICU Administrative Assistant, Hospital & Health Care (51 - 200 employees), July 10, 2024, Capterra (name, industry and July 10 date as shown in the page-1 "Pros and Cons in Reviews" highlight block, which quotes the first sentence; the full Cons field is on page 8, where the card shows "Reviewer", July 31, 2024, 4.0 stars, title "anonymous ", and continues "Plus when they turned our ShiftWizard back on they took all our icons."; "back in fourth" is the original). An administrative assistant, not a nurse; describe her as an ICU unit administrative assistant. The incident is a contract dispute, so present it as her account, not as a product defect. _(verified live 2026-11-03 via Playwright)_

> "I cannot see what unit I am scheduled for in one view. I have to toggle between 2 screens to view my scheduled days."
>
> Reviewer, Critical Care RN, August 12, 2024, Capterra (5.0-star review titled "Schedule at your fingertips"; Cons field, first two sentences; page 14; industry not displayed) _(verified live 2026-11-03 via Playwright)_

> "if i am in charge, i am unable to put an icon if someone leaves early or calls out sick"
>
> Reviewer, RN, August 7, 2024, Capterra (3.0-star review titled "Shift Wizard"; Cons field, second sentence, complete; the field opens "all users are unable to add shift icons."; lowercase and no closing period are the original; page 5; industry not displayed) _(verified live 2026-11-03 via Playwright)_

Other on-topic cards found in the sweep, not yet promoted: "I don’t like that I can’t see if I am
charge for my shift." (Reviewer, RN, July 31, 2024, 4.0, page 8); "And as charge nurse I can see my
staff, add then, take them off etc!!" (Reviewer, RN, July 31, 2024, 5.0, page 10); "The updates
have made the system almost unusable." (Reviewer, Assistant Nurse Manager, July 31, 2024, 3.0,
page 13); highlight block, "Making shift swaps is harder as it comparing schedules with people who
are in the same job code (only shows everyone) and when looking for coverage it takes longer to
navigate." (Megan L, Nurse, Hospital & Health Care, July 12, 2024). Re-read before citing.

---

## ShiftWorx (shiftworx.io)

**CRITICAL disambiguation — two unrelated products share this name; never conflate them:**

1. **ShiftWorx (healthcare)** — shiftworx.io. Healthcare workforce-management/scheduling. This is the competitor. **No third-party review listing exists.**
2. **ShiftWorx (manufacturing)** — by FreePoint Technologies. A production-floor/MES analytics product. **ALL** Capterra/G2/GetApp/SoftwareAdvice/SourceForge listings under "ShiftWorx" belong to THIS product (Capterra p/188388, 4.4/5, 22 reviews). **Never borrow its rating or quotes for the healthcare product.**

**Product (healthcare):** Workforce-management/scheduling platform for post-acute and long-term care. Documented care settings: Skilled Nursing; Assisted Living & Memory Care; Behavioral Health & Detox; Outpatient & Rehabilitation. Ownership/founder not disclosed on the site.

**Ratings (verified 2026-06-06):**

- Healthcare ShiftWorx (shiftworx.io): No Capterra, G2, GetApp, SoftwareAdvice, TrustRadius, or app-store listing found. **No third-party reviews exist.**

**No verified reviewer quotes in dossier.** Per checklist L66, all blog content must use neutral product-page framing only: no quote substitution, no volume language. Do NOT use the FreePoint manufacturing rating/quotes.

**CAH/rural fit (vendor site, verified 2026-06-06):** The words "nurse," "hospital," and "critical access" do not appear on the homepage. Documented focus is post-acute/long-term care (SNF, assisted living, behavioral health, outpatient/rehab), not acute-care hospitals. No CMS §485.635, FLSA, or specific credentialing-standard framework cited; credentialing described generically. No reference customers named. Factual differentiation point: ShiftWorx does not document hospital or CAH focus.

**Pricing:** Not published; demo-request model ("Request a Demo").

**Vendor positioning (verbatim, shiftworx.io, verified 2026-06-06):**

- "Audit-proof. Budget-proof."
- "The all-in-one workforce management platform that helps healthcare facilities reduce labor spend, automate credentialing compliance, and integrate with existing systems."
- "Cut Labor Spend by 20%" and "100% credential compliance" (vendor claims, not verified outcomes)

_(Note: some vendor copy contains em-dashes; reproduce only inside quoted vendor claims, never in our own blog prose.)_

---

## Sling

**Product:** General employee scheduling app (Sling, getsling.com) with a healthcare page. Not a
healthcare-specific scheduler.

No Capterra product ID recorded; ratings not yet verified.

**Documented capabilities (vendor pages, read 2026-11-02):** Source brief:
`docs/seo/briefs/2026-11-healthcare-vs-generic-scheduling-software.md` section 5. Docs, not a
hands-on test; "not documented" never means "cannot".

- **Overtime warning while scheduling: DOCUMENTED.** Sling "alerts you whenever you schedule
  employees into weekly overtime" (support.getsling.com/en/articles/4683228-set-overtime). Basis
  described as "over 40 hours in a workweek"; daily and California double-time rules also
  described. Premium plan lists "Overtime tracking" (getsling.com/pricing/).
- **Qualification gating: DOCUMENTED, position-based.** Positions "separate your employees'
  skills, responsibilities, and more"
  (support.getsling.com/en/articles/3678084-3-adding-positions). An employee sees a shift only
  with the same location and position on their profile
  (support.getsling.com/en/articles/6408495-available-shift-visibility). Healthcare page: "set
  eligibility requirements for each shift" (getsling.com/healthcare/).
- **Change history: DOCUMENTED.** Activity log "up to 60 days in the past", admins and managers;
  per-shift history, web only (support.getsling.com/en/articles/6442847-activity-log and
  support.getsling.com/en/articles/1176782-viewing-shift-history).
- **Coverage requirement: DOCUMENTED, paid plans only.** "slots" for required employees per job
  (support.getsling.com/en/articles/3104957-getting-your-coverage-right).
- **Healthcare page: YES.** "From regional hospitals to neighborhood dentists"
  (getsling.com/healthcare/). Business plan lists "Sick call-outs" tracking
  (getsling.com/pricing/).
- **Pricing (list, read 2026-11-02, getsling.com/pricing/):** free for up to 30 users per the
  pricing page (the healthcare page says 50); Premium $2.00 monthly or $1.70 annual per user;
  Business $4.00 monthly or $3.40 annual per user.
- **NOT DOCUMENTED in sources read:** 8-and-80 hour counting, credential expiry dates,
  HIPAA/BAA, census or ratio-based requirements.

---

## SmartLinx

**Recheck 2026-12-29 (per-diem comparison, supersedes conflicting older guidance):** Capterra reviews URL failed, but [product 154002](https://www.capterra.com/p/154002/SmartLinx/) displays actual aggregate 4.5/6 and full reviews, updated Nov 25; use product URL. Daniel C., CFO review shows Mar 17, 2021 rather than Mar 16, gift card. Use March 2021. G2 [SmartLinx](https://www.g2.com/products/smartlinx/reviews) 3.8/11 verified on current December listing. [Scheduler page](https://www.smartlinx.com/why-smartlinx/scheduler/) documents staff suggestions by availability, credentials, compliance and cost, overtime alerts and mobile shift requests. **Superseded later 2026-12-29:** SmartLinx's [labor-cost blog](https://www.smartlinx.com/resources/blog/the-hidden-drain-uncovering-and-plugging-the-leaks-in-your-long-term-care-labor-costs) describes a pre-sorted list using availability, projected hours, overtime status and pay rate. Exact order and hospital-specific workflow require demo. No hospital bed-count threshold established. Vendor scheduling page has no price; Capterra and G2 Basic list $3 with scope/period unconfirmed.

**Product:** Workforce management platform for mid-size healthcare. Documented focus: long-term
care, post-acute care, senior care, behavioral health. **Superseded 2026-12-29:** earlier 50-200 bed range and dedicated administrator/IT requirements were not supported by the current vendor pages; verify implementation needs in a demo.

### Charge-scheduling capability, from SmartLinx's own pages (verified 2026-08-25)

Original product-page research pass. Canonical URL note: `/products/scheduling/` 301s to
`/solutions/scheduling/`; cite the `/solutions/` form. No public help center exists, so absence of
documentation is not evidence of absence of capability.

- **Positioning — senior care, and their own navigation has NO hospital category.** Verbatim: H1
  "Smarter Employee Scheduling Software for Senior Care Teams"; "We know scheduling in assisted
  living and skilled nursing isn't easy."; "Our platform is purpose-built for the senior care
  ecosystem." (this last line is on the smartlinx.com HOMEPAGE, https://www.smartlinx.com/, not
  /solutions/scheduling/; attribution corrected 2026-10-06). Their "Built for Your Operation" nav lists exactly: Skilled Nursing, Assisted Living,
  Senior Living, Continuing Care, Healthcare Staffing, Managed Service Providers. This corroborates
  the existing "ask for hospital-acute reference customers" caveat with vendor-own evidence.
- **Role designation — DOCUMENTED at license level (CNA/LPN/RN); charge NOT documented.** Verbatim:
  "built-in license and qualification checks helps you make sure you keep your shifts covered by
  qualified CNAs, LPNs and RNs"; FAQ: "Built-in license and qualification checks confirm that any
  CNA, LPN, or RN assigned to a shift holds a current, valid credential for that role."
- **Coverage-gap alerting — DOCUMENTED as predictive; "before publish" NOT stated.** Verbatim:
  "Predictive scheduling with alerts helps you spot potential coverage gaps before they happen".
  Their FAQ line about flagging "as schedules are built and adjusted" is scoped to **overtime and
  conflicts**, not missing roles. Do not upgrade "before they happen" into "before publish".
- **Equity over time — NOT DOCUMENTED.** The analytics page enumerates what is tracked and shift-type
  equity is not in it: "scheduled versus worked hours, overtime trends, staffing levels, labor
  costs, and shift coverage" (/solutions/workforce-analytics/). The only "fairly" on the scheduling
  page is about pay rates, not shift distribution.
- **Callout replacement — historical 2026-08-25 description, superseded 2026-12-29:** qualification-filtered and broadcast-to-claim documented here; the vendor labor-cost blog above now establishes pre-sorting. Do not claim NOT ranked.
  Verbatim: "When a call-out happens, the system identifies qualified, available staff with the
  ability to send a notification directly to their phone, so they can claim the open shift".

**Ratings (re-verified live 2026-08-14):**

- Capterra: 4.5/5 (6 reviews; very small sample — treat as directional only). Unchanged since 2026-04-30. (re-verified live via Playwright 2026-09-25: the /reviews/ path redirects to the product page, which reads "Smartlinx 4.5 (6)" and "Based on 6 user reviews", unchanged)

**Capterra URL (verified 2026-05-15):** https://www.capterra.com/p/154002/SmartLinx/reviews/
_(Note: product ID 88988 seen in older references returns 404 — live listing is 154002)_

**Important caveat:** Primary compliance coverage targets SNF/LTC regulatory requirements,
not CAH-specific CMS §485.635. Ask for hospital-acute reference customers specifically.

### Verified Reviewer Quotes

**Positive — Implementation Support:**

> "Implementation was a breeze with resources helping and project management and user training are all included. Customer Support is very responsive and always delivers resolution quickly."
>
> Carol G., Director of IT Services, Hospital & Health Care, March 22, 2021, Capterra (review titled "Simple and reliable T&A for Nursing Homes"; re-verified live 2026-08-14, still posted and verbatim; re-verified live 2026-10-20 (Playwright))

**Negative — Implementation Complexity:**

> "Implementation was much more complex that expected and end result still was full of errors on first payroll. Some changes can only be made on the back end."
>
> Daniel C., CFO, Hospital & Health Care, March 16, 2021, Capterra _(re-verified live 2026-08-14, still posted and verbatim)_
>
> _Note: "that expected" is a typo in the original review (should be "than"). Use as written — do not silently correct without [sic]._

**Negative — CMS/PBJ Reporting:**

> "Not the best at calculating PBJ for CMS - had some issues that cost money and star ratings."
>
> Rebecca K., HR, Hospital & Health Care, September 27, 2019, Capterra _(re-verified live 2026-08-14, still posted and verbatim)_

---

## symplr Smart Square

**Product:** AI-driven nurse and staff scheduling platform for health systems. Predictive analytics, real-time staffing adjustments, patented open-shift management, nurse competency integration, and time/attendance via the companion symplr Workforce product. Formerly Avantas Smart Square. **Still a live, separately named product as of 2026-10-06** (not yet folded into symplr Workforce, though symplr announced on February 23, 2026 that it "is integrating symplr Workforce and symplr Smart Square into a single workforce management platform"; see Product mechanics below): symplr.com sells it as "Smart Square® Scheduling and Staff Planning" at https://www.symplr.com/products/smart-square, and the symplr Workforce page FAQ answers "Is there a standalone scheduling solution available?" with "Yes. Smart Square can integrate with leading third-party timekeeping systems, allowing healthcare organizations to modernize scheduling workflows without replacing their existing timekeeping investments." Staff mobile app: **Smart Square Go** (App Store, developer "symplr software LLC", iPhone only, 3.0 from 610 ratings, page-verified 2026-10-06; "requires an active Smart Square account"). Sold by AMN Healthcare to symplr: **announced July 2, 2025; closed July 1, 2025**; $75M ($65M at close plus a $10M note due end of 2026). Two-time Best in KLAS for Scheduling: Nurse and Staff (2025 and 2026).

**RENAMED: now "symplr Scheduling (formerly Smart Square®)" (verified 2026-11-03, direct curl).** The line above that symplr.com sells it as "Smart Square® Scheduling and Staff Planning" is OUT OF DATE. The page at https://www.symplr.com/products/smart-square now reads, verbatim, "symplr Scheduling (formerly Smart Square®) is recognized as Best in KLAS for nurse and staff" and "See what our customers are saying about symplr Scheduling (formerly Smart Square®)". Use "symplr Scheduling (formerly Smart Square)" in new copy; the live post `what-is-symplr-smart-square` predates the rename and should be checked. Same day, verbatim: "AI evaluates historical data, patient volume, and skill mix to recommend optimal staffing levels."; "the predictions pass through the staffing matrices for each unit/service area" (both Smart Square page); "posted to qualified staff automatically, up to 30 days in advance" (symplr Workforce page only, not the Smart Square page); "Nurse & Staff Scheduling Best in KLAS awards in 2025 and 2026" (symplr Workforce page). ICU, critical care, competency and charge appear zero times on either page; skill mix is a forecasting input, not a per-shift rule. `symplr.com/products/shiftselect` returns 404 (2026-11-03); do not list ShiftSelect as a product.

**Acquisition, primary sources (verified 2026-10-06):**

- AMN press release, July 2, 2025 (https://ir.amnhealthcare.com/2025-07-02-AMN-Healthcare-Sells-Smart-Square-Scheduling-Technology-to-symplr,-Creates-Commercial-Partnership-to-Deliver-Comprehensive-Healthcare-Workforce-Solutions): "The total purchase price was $75 million, with $65 million paid at closing and a $10 million note due at the end of 2026."
- AMN Q2 2025 earnings release, SEC Form 8-K Exhibit 99.1 (https://www.sec.gov/Archives/edgar/data/1142750/000114275025000051/amn-ex991x20250630xearning.htm): "For the sale, AMN received $65 million cash and a $10 million note due in 18 months." and "The transaction closed on July 1, and the sale will reduce our Technology and Workforce Solutions and consolidated revenue and adjusted EBITDA on an annualized basis by approximately $17 million and $6 million, respectively."
- symplr press release, July 2, 2025 (https://www.symplr.com/press-releases/symplr-acquires-amn-healthcare-smart-square-scheduling-solution), headline "symplr Acquires AMN Healthcare's Smart Square Scheduling Solution, Enhancing AI-Driven Workforce Optimization for Health Systems".
- Correction 2026-10-06: this section previously said "acquired ... on July 2, 2025". July 2 is the announcement date; the SEC filing gives the close as July 1.

**Ratings (re-verified 2026-10-06 via Playwright; previous pass 2026-05-17):**

- G2: **Blocked 2026-10-06** (403 on both g2.com/products/symplr-smart-square/reviews and g2.com/sellers/symplr). The 2026-05-17 figure, symplr brand aggregate 4.3/5 (356 reviews) across all symplr products, is **UNVERIFIED since 2026-05-17**; do not cite it. No standalone Smart Square G2 rating has ever been retrieved.
- Capterra (Smart Square): 4.6/5 (19 reviews), unchanged. Sub-scores: Ease of use 4.4, Customer Service 4.9 (18 ratings, verified 2026-10-06), Value for Money 4.6 (9). Listing "Last updated September 30th, 2026"; starting price "Contact vendor for pricing"; "Free trial not available" _(verified 2026-10-06)_
- **CHANGED 2026-11-03 (verified live via Playwright):** Capterra Smart Square header now reads "Smart Square 4.5 (19)" (was 4.6); Ease of use 4.4, Customer Service 4.9; still "Last updated September 30th, 2026"; "Showing 1-19 of 19 available reviews". Capterra still lists it as "Smart Square", not "symplr Scheduling". symplr Workforce header now "symplr Workforce 3.9 (13)" (was 4.1); Ease of use 4.2; "Last updated November 1st, 2026".
- Capterra (symplr Workforce, separate listing): 4.1/5 (13 reviews), unchanged. Ease of use 4.2, Customer Service 4.0 _(verified 2026-10-06)_. Note: this listing also holds legacy GE-era reviews (one titled "Centricity Review", one praising "GE's Customer Service"), so pre-2020 reviews here describe the predecessor product.
- TrustRadius: No standalone listing surfaced (verified 2026-05-17; not re-checked 2026-10-06)
- Gartner Peer Insights: symplr Workforce listing exists; no usable verbatim quotes retrieved (2026-05-17; not re-checked 2026-10-06)
- KLAS Research: Profile exists; KLAS comments are subscriber-gated and not citable verbatim

**Capterra URL, Smart Square (verified 2026-10-06):** https://www.capterra.com/p/275941/Smart-Square/reviews/

**Capterra URL, symplr Workforce (verified 2026-10-06):** https://www.capterra.com/p/241148/symplr-Workforce/reviews/

**Important caveat:** Smart Square Capterra reviews skew heavily to large health-system roles (System Administrator, Labor Management Analyst, Director of Labor Management, COO). Of the 19 reviews, 18 are dated November 2022 and one (Hanna N., RN) July 15, 2024; no newer review as of 2026-10-06. Nursing-side reviewers are few: one RN, one Director of Nursing, one Clinical Float Pool Manager. No CAH, rural, or 25-bed-or-fewer reference reviews exist. Product page does not document CMS §485.635 CAH audit-trail or single-CAH deployment fit. Verify any small or rural capability directly with vendor.

### Verified Reviewer Quotes

**Positive, Empowers Staff (hospital RN):**

> "SmartSquare stands out as an exceptional tool that empowers employees."
>
> Hanna N., RN, Hospital & Health Care, July 15, 2024, Capterra _(re-verified 2026-10-06, still posted. Our quote is an excerpt: the full sentence reads "SmartSquare stands out as an exceptional tool that empowers employees with its user-friendly interface and innovative features." Quote the full sentence or mark the cut with an ellipsis.)_

**Positive, Cross-Unit Visibility (hospital director):**

> "You can see staff on all units in real time so you are able to balance resources."
>
> Wanda C., Director, Hospital & Health Care, November 10, 2022, Capterra _(re-verified 2026-10-06, verbatim; Capterra displays the name as "wanda C.")_

**Positive, Seeing Gaps Ahead (hospital Director of Nursing):**

> "The software allows you too proactively know where you have staffing/scheduling gaps."
>
> Betsy W., Director of Nursing, Hospital & Health Care, November 17, 2022, Capterra _(verified 2026-10-06; "too" is the reviewer's spelling, keep it or use [sic])_

**Negative, Setup Effort (hospital COO):**

> "It is very important to spend time on the front end in the installation process to make sure that the users understand fully the design decisions and their impact."
>
> Ginger H., COO, Hospital & Health Care, November 16, 2022, Capterra _(verified 2026-10-06; posted in the Cons field of a 5-star review)_

**Negative, Integration Gaps (hospital RN):**

> "Limited Integration with Other Tools: While SmartSquare offers a range of scheduling and timeoff management features, it lacks integration with other essential tools that employees may use, such as payroll systems, HR platforms, and communication apps."
>
> Hanna N., RN, Hospital & Health Care, July 15, 2024, Capterra _(verified 2026-10-06; Cons field)_

**Negative, Usability for Leaders (hospital system admin):**

> "SS can do all necessary functions and then some as a whole, and great for the end user, but I must say is not intuitive for the leaders managing it. Simplicity has been lost in the development of the new UI in my opinion."
>
> Stephanie T., System Administrator, Hospital & Health Care, November 23, 2022, Capterra _(verified 2026-10-06; Cons field of the same review as the learning-curve quote below)_

**Negative, Learning Curve (hospital system admin):**

> "Learning SS was a challenge being as though it is a robust software."
>
> Stephanie T., System Administrator, Hospital & Health Care, November 23, 2022, Capterra _(re-verified live 2026-08-13 via Playwright; the review is still posted and the full sentence reads "As an SAA, learning SS was a challenge being as though it is a robust software capable of almost anything." Our quote is an excerpt of it, capitalised at the excerpt boundary. Re-verified again 2026-10-06, unchanged.)_

**Negative, symplr Workforce Reliability (hospital RN):**

> "Doesn't work when needed. Most of the nurses at the hospital put their schedule in at 7 am on a certain Monday. We aren't even a large hospital and more often than not, the scheduler doesn't work."
>
> Elisabeth C., RN, Medical Practice, May 7, 2018, Capterra _(re-verified 2026-10-06; symplr Workforce listing, p/241148. **Corrected 2026-10-06:** the earlier dossier text cut the second sentence off mid-sentence at "put their schedule in." with a full stop, which misquoted it; now the full verbatim sentences. A 2018 review on a listing that also carries GE-era reviews; always show its date in any use.)_

**Negative, symplr Workforce Complexity (HR, recent):**

> "This system is very complex for new users, especially when navigating the different modules. Some features are not as intuitive as they could be, which means there can be a learning curve when getting started."
>
> Jordan E., HR, Human Resources, March 5, 2026, Capterra _(verified 2026-10-06; symplr Workforce listing, p/241148; Cons field of a 4-star review. Industry is Human Resources, not hospital; reviewer's Pros say they used it "in a healthcare environment".)_

**Re-verification 2026-11-03 (verified live 2026-11-03 via Playwright; all 19 Smart Square and all 13 symplr Workforce reviews read).** Every quote above is STILL POSTED with the quoted text unchanged. No card on either listing now shows a reviewer name, no card shows industry, and no highlight block appears on either listing, so names and "Hospital & Health Care" above are no longer displayed. Displayed dates and stars today:

| Reviewer (dossier name) | As displayed today |
| --- | --- |
| Hanna N. (both quotes) | Reviewer, RN, August 1, 2024, 5.0, "Effortless Schedule Management" |
| Wanda C. | Reviewer, Director, November 11, 2022, 5.0, "SmartSquare-a way to simplify Scheduling and Staffing" |
| Betsy W. | Reviewer, Director of Nursing, November 18, 2022, 5.0 |
| Ginger H. | Reviewer, COO, November 17, 2022, 5.0 |
| Stephanie T. (both quotes) | Reviewer, System Administrator, November 24, 2022, 3.0, "Smart Square Pros and Cons" |
| Elisabeth C. (Workforce) | Reviewer, RN, May 10, 2018, 1.0, "Total Junk" |
| Jordan E. (Workforce) | Reviewer, HR, March 9, 2026, 4.0, "Powerful Scheduling system " |

**New quotes, Smart Square (verified live 2026-11-03 via Playwright):**

> "The tool provides ability to have a predictive model for nursing unit census, a staffing plan built within the system to vary staff appropriately to the volume"
>
> Reviewer, Director, Labor Management, November 17, 2022, Capterra (5.0-star review titled "Smart Square = Success in Labor Management"; Pros field, excerpt of a longer sentence that continues "and a interface capability to load daily actual worked hours..."; mark the cut with an ellipsis; reviewer describes "a multifacility healthcare system") _(verified live 2026-11-03 via Playwright)_

> "Color coding makes identification of skills easy."
>
> Reviewer, Director, November 11, 2022, Capterra (5.0-star review titled "SmartSquare-a way to simplify Scheduling and Staffing"; Pros field, last sentence; same review as the "see staff on all units" quote above) _(verified live 2026-11-03 via Playwright)_

> "The biggest opportunity we face with this software is the difficulty of integration between Smart Square and our HRIS software."
>
> Reviewer, Systems Administrator, November 22, 2022, Capterra (4.0-star review titled "Healthcare Scheduling"; Cons field, complete) _(verified live 2026-11-03 via Playwright)_

Keyword sweep: no Smart Square or symplr Workforce review mentions ICU, intensive care, critical
care, CCU, step-down, charge nurse, competency, acuity, ratio, callout, call-off or sick call. The
only "skill" hit is the color-coding line above. Also on-topic, not promoted: "We are also able to
make staffing decisions quickly with tools such as cancellation list when we need to downsize."
(Reviewer, Director, November 16, 2022, 5.0, "Smart Square Staffing System").

**Product positioning (symplr.com re-verified 2026-10-06 via Playwright; previous pass 2026-05-17):**

- **Smart Square page** (https://www.symplr.com/products/smart-square), title "Smart Square® Healthcare Scheduling Software for Better Staff Management | symplr". Hero, verbatim: "Struggling with nurse turnover and rising labor costs?" then "Stay ahead of staffing needs, reduce premium labor, and keep your workforce steady when it matters most with symplr Smart Square®." Social proof line: "Trusted by health systems nationwide". Nav tagline: "Forecast demand. Schedule smarter. Automate staffing."
- **120-day claim, still present, exact wording 2026-10-06:** Smart Square page: "Accurately forecast patient volume up to 120 days in advance to build proactive, data-driven schedules." and "Forecast staffing needs up to 120 days in advance with 96 percent accuracy." symplr Workforce page (https://www.symplr.com/products/symplr-workforce): "Forecast up to 120 days out with 96% accuracy." and FAQ "Organizations can forecast staffing requirements up to 120 days in advance with up to 96% accuracy". **The "96% accuracy" figure is now page-verified on symplr.com** (it was third-party-only on 2026-05-17); it is still a vendor claim, attribute it as such.
- **"9 of 10" claim, wording changed:** symplr.com homepage FAQ now reads "Trusted by 9 out of 10 U.S. hospitals and 400+ U.S. health plans" (verified 2026-10-06). The older phrasing "Trusted in 9 of 10 U.S. hospitals and 400+ U.S. health plans" survives in the "About symplr" boilerplate of the July 2, 2025 AMN press release. Site-wide banner: "See how 9/10 hospitals and health systems use symplr's award-winning solutions". This is a symplr company-wide claim, not a Smart Square install count.
- "AI-Driven Workforce Optimization for Health Systems" is the July 2, 2025 symplr press-release headline (verified 2026-10-06); it does not appear on the current Smart Square, symplr Workforce, workforce-management, or home pages.
- "cloud-based SaaS workforce management solution with AI-driven scheduling capabilities such as predictive analytics, real-time staffing adjustments, open-shift management and nurse competency integration" (symplr acquisition press release, exact phrasing, re-verified 2026-10-06)
- **New since 2026-05-17 (symplr Workforce page, verified 2026-10-06):** "AI-enhanced schedule balancing analyzes demand, staffing needs, business rules, fairness, and employee scheduling patterns to provide optimized, explainable recommendations managers can quickly review and approve." Open shifts: "The only solution with an automated variable incentive model. Fills 75% of open shift hours two weeks in advance." Stat tiles, each sourced on the page to "symplr customer interviews": "75% of open-shift hours filled at least two weeks in advance", "50% reduction in nurse managers' scheduling time", "65% reduction in last-minute work requests". Smart Square page stat tiles: "$31 million in nursing labor savings across a multi-hospital system", "$10 million in labor management savings in a single year", "30% saved in scheduling costs through Smart Square®".
- **Moved off the product pages, still in a press release (2026-10-06):** the 2026-05-17 phrasings are absent from both current product pages but appear verbatim in the February 4, 2026 symplr Best in KLAS press release (https://www.symplr.com/press-releases/symplr-smart-square-earns-2026-best-in-klas-nurse-and-staff-scheduling): "Together, these capabilities can reduce time spent on staffing and timecard-related tasks by about 50% and free up as much as 75% of payroll team capacity, enabling organizations to focus on higher-value work." "Together" means Smart Square plus symplr's time and attendance product, so do not attribute these to Smart Square alone. Cite the press release and its date, not the product page.
- Two-time Best in KLAS: symplr Workforce page, verbatim 2026-10-06: "including Nurse & Staff Scheduling Best in KLAS awards in 2025 and 2026." (The Feb 4, 2026 announcement date was not re-checked this pass.)
- Pricing: not publicly published (verified 2026-10-06). Both symplr product pages offer only "Request a demo"; Capterra lists "Contact vendor for pricing".

**CAH/rural fit:** Explicitly enterprise and health-system oriented. Positioning ("Enterprise-wide workforce deployment," "Trusted by health systems nationwide," "Real results from health systems like yours"), named customers on the Smart Square page (Hackensack Meridian Health, Penn State Health, a "multi-hospital system"), reviewer roles (Labor Management Analysts, System Administrators, Director of Labor Management, COO), and the symplr Operations Platform context all point to large multi-facility systems, not standalone 25-bed-or-fewer Critical Access Hospitals. No documented CAH or 25-bed-or-fewer reference customers for Smart Square. **Nearest small/rural reference found 2026-10-06 (symplr Workforce, NOT Smart Square):** case study "Henry Community Health's Path to Smarter Scheduling" (https://www.symplr.com/case-studies/henry-community-health-path-to-smarter-scheduling, dated July 28, 2025): profile lists "LOCATION: Eastern Indiana", "FACILITIES: 13 ambulatory multi-specialty offices, 3 rural health clinics, 2 employee health clinics", "EMPLOYEES: 984", and states "Implementation was completed in just 14 weeks." The profile gives no bed count or CAH status; do not call it a CAH reference without checking. High brand search volume (~74k/mo) reflects enterprise market penetration, not small-rural suitability. Per checklist L66, evaluative claims about CAH fit must use neutral product-page framing; do not assert CAH unsuitability without a verbatim source, frame factually as enterprise/health-system positioned with no documented CAH references.

### Product mechanics and context (verified 2026-10-06)

All items read live via Playwright on 2026-10-06. Status key: VERIFIED (verbatim on the cited page) / NOT DOCUMENTED (pages searched listed, nothing found) / BLOCKED. Every number below is a vendor claim; attribute it to symplr or AMN.

1. **Avantas origin, AMN acquisition: VERIFIED.** AMN press release, December 22, 2014 (https://www.prnewswire.com/news-releases/amn-healthcare-acquires-avantas-300013370.html): "AMN Healthcare Services, Inc. (NYSE: AHS), the nation's leader and innovator in healthcare workforce solutions and staffing services, today announced the acquisition of Avantas, a leading provider of clinical labor management services, including workforce consulting, data analytics, predictive modeling and SaaS-based scheduling technology." Also: "Avantas is based in Omaha, Nebraska and will retain its brand, location and leadership." / "The purchase price includes an initial payment of $16.5 million, with an earn-out potential of up to $8.5 million based on future operating performance." / "Avantas was acquired from Catholic Health Initiatives/Alegent Creighton Health." / KLAS identified Avantas as "the most promising human capital niche/focused vendor for staff scheduling" based on its Smart Square® technology.
2. **Post-sale partnership and platform: VERIFIED.** AMN, July 2, 2025 (IR URL in the acquisition block above): "In addition to the acquisition, symplr and AMN have entered into a commercial partnership that ensures customers get the best of both worlds: symplr's excellence in operational technology and AMN's leadership in healthcare workforce solutions." symplr CEO in the same release: "Bringing Smart Square's AI-driven scheduling engine into the symplr Operations Platform helps us stay ahead of the emerging and dynamic needs of the healthcare workforce." symplr ViVE release, February 23, 2026 (https://www.symplr.com/press-releases/symplr-unveils-new-ai-powered-innovations-at-vive-2026): "Following its 2025 acquisition of Smart Square, symplr is integrating symplr Workforce and symplr Smart Square into a single workforce management platform, combining two Best in KLAS–recognized solutions for nurse and staff scheduling and timekeeping." The same release refers to "the 2025 launch of the symplr Operations Platform".
3. **Smart Square Go: VERIFIED.** App Store (https://apps.apple.com/us/app/smart-square-go/id6466659922): 3.0, 610 ratings, Free, "Only for iPhone", developer symplr software LLC. Google Play, US store (https://play.google.com/store/apps/details?id=com.amn.smartsquare&hl=en_US&gl=US): 2.7 stars, 150 reviews, 10K+ downloads, developer Symplr Software LLC, "Updated on Sep 18, 2026"; the package name `com.amn.smartsquare` is a holdover from AMN. Both listings, verbatim: "Please note that Smart Square Go requires an active Smart Square account for access to its powerful features." Staff features, verbatim: "Shift Flexibility: As a clinician, pick up available shifts that fit your schedule. If your organization offers incentives, discover the most desirable incentivized shifts with ease." / "Sync with Your Calendar: Sync your work schedule directly to your personal calendar for hassle-free organization." / "Real-Time Requests: Submit time-off requests, trade shifts, and request to work in real-time, all within the app." / "Secure Authentication: Enjoy peace of mind with secure authentication supporting Single Sign-On (SSO) and Active Directory." / "Notification Hub: Stay informed with a centralized notification hub for all your scheduling announcements." **Manager features in the app: NOT DOCUMENTED** (both store listings describe it only as "the essential extension of Smart Square for seamless clinician schedule management").
4. **Per-hospital login URL, and why: NOT DOCUMENTED** (searched the symplr Smart Square and symplr Workforce pages, both app listings, and a web search). Observed only: customer logins sit on per-organization subdomains, e.g. `uspi.smart-square.com` loads a page titled "Smart Square - Login" carrying that organization's own login-domain and helpdesk instructions. No symplr source explains it, so do not state a reason. Sites such as `smartsquarehmh.*` and `smartsquarepiedmont.com` are unofficial third-party "login guide" sites; never cite them.
5. **Self-scheduling: VERIFIED as marketing copy; windows, rules and approvals NOT DOCUMENTED.** Smart Square page (https://www.symplr.com/products/smart-square): "Flexible, transparent self-scheduling gives staff more control and confidence in their work-life balance." Feature tab "Self-Scheduling and Cyclic Scheduling": "Give staff flexibility and fairness while maintaining coverage requirements. Support both union and non-union scheduling environments." FAQ: "Self-scheduling gives clinicians more flexibility and control over their shifts, increasing satisfaction and reducing turnover." The symplr Workforce page (combined scheduling and timekeeping copy) adds: "Self-scheduling with guardrails gives staff real choice without creating coverage gaps" and "Approve timecards, swaps, and schedule requests from any device". No self-scheduling window length or approval workflow is published.
6. **Open shifts, variable incentives, "patented": VERIFIED claim; patent number NOT DOCUMENTED.** Smart Square page: "Patented open shift management" / "Uses an automated variable incentive model to help organizations fill shifts faster while staying aligned with budget goals." Feature tab: "Automate shift communication and bidding to fill up to 75 percent of open hours early." symplr Workforce page: "The only solution with an automated variable incentive model." Feb 4, 2026 KLAS release: "patented open shift management". No patent number on any page searched.
7. **Vendor stat claims on symplr pages: VERIFIED as listed; "400+ models" and "up to 80%" NOT DOCUMENTED** (searched the Smart Square page, symplr Workforce page, homepage, Feb 4 2026 KLAS release, and a web search). The only "400+" is the company-wide "400+ U.S. health plans"; the nearest 80% is Bellin's "80% of shifts filled early" below. Smart Square page: "$31 million in nursing labor savings across a multi-hospital system", "$10 million in labor management savings in a single year", "30% saved in scheduling costs through Smart Square®", "Fill up to 75% of open hours early", "Integrates with 30+ HR, payroll, and EMR systems", "Forecast staffing needs up to 120 days in advance with 96% accuracy." Hackensack Meridian case study, Sept 2025 (https://www.symplr.com/case-studies/revolutionizing-workforce-management-with-smart-square-at-hackensack-meridian-health): "6.5% reduction in FTE leakage", "$616K saved annually". Bellin Health case study, Sept 2025 (https://www.symplr.com/case-studies/bellin-healths-journey): "$1M+ in cost savings", "80% of shifts filled early", "65% filled 2+ weeks ahead", "7% of hours optimized"; detail: "65% of open shifts were filled 14+ days in advance, and an additional 15% were filled 7+ days prior to the shift start, resulting in 80% of staffing gaps being addressed well ahead of time". The symplr Workforce page stat tiles are recorded in the positioning block above.
8. **Price and who pays: NOT DOCUMENTED beyond the following.** No price, license model, or implementation fee is published on the Smart Square or symplr Workforce page (CTA is only "Request a demo"). Capterra: "Contact vendor for pricing", "Free trial not available", "Free version not included". The staff app is "Free" on the App Store and installs free on Google Play, but "requires an active Smart Square account". That the employer holds the license is an inference from that line; no source states it.
9. **Product scope, each in symplr's words: VERIFIED.** Smart Square page: "Smart Square® combines predictive analytics, automation, and flexible scheduling tools to help healthcare organizations improve coverage, efficiency, and staff satisfaction." symplr Workforce, as described in the Smart Square page's Related products block: "Improve healthcare productivity with symplr Workforce. Integrated timekeeping, scheduling, AI, and analytics for efficient workforce management." symplr Workforce page title: "Time and Attendance Staffing and Scheduling"; hero: "Disconnected scheduling and timekeeping systems cost more than you think — in overtime, payroll errors, and last-minute staffing chaos. One connected system changes that." Site nav labels: "symplr Workforce Time and Attendance Staffing and Scheduling" and "Smart Square® Scheduling and Staff Planning".
10. **SmartLinx (from this dossier, not re-verified: 42 days old, inside the 60-day window):** positioned for senior care, not hospitals. H1 "Smarter Employee Scheduling Software for Senior Care Teams", and their nav has no hospital category (product pages verified 2026-08-25; Capterra 4.5 (6) verified 2026-09-25).
11. **Customer types and physicians: senior living NOT DOCUMENTED; physician scheduling NOT DOCUMENTED for Smart Square.** The Smart Square page addresses "healthcare organizations", "health systems" and "hospitals"; it has no senior-living, post-acute or long-term-care mention. Physician scheduling is a separate product, verbatim from the same page: "symplr Physician Scheduling streamlines administrative scheduling tasks and provides real-time data to physicians, practices, and health systems." Smart Square's own on-call tab: "Manage pre-scheduled on-call needs and send rapid notifications for last-minute openings." It does not say for which roles. On Capterra, one Smart Square reviewer works in Mental Health Care and one in an outpatient surgery center ("Not designed for an ASC operation").
12. **Integrations: VERIFIED as categories only.** Smart Square "Integrated Technology" tab: "Connect to HR, payroll, timekeeping, and EMR systems for a single source of truth." Badge: "Integrates with 30+ HR, payroll, and EMR systems". symplr Workforce FAQ: "Yes. Smart Square can integrate with leading third-party timekeeping systems, allowing healthcare organizations to modernize scheduling workflows without replacing their existing timekeeping investments." No named EHR, HRIS or payroll vendors are listed on the pages searched.
13. **Smart Square implementation timeline: NOT DOCUMENTED** (searched the Smart Square page, Hackensack Meridian and Bellin case studies). Hackensack says only "The transition was strategic and phased, initially adopted by five hospitals and later expanded during the COVID-19 pandemic". The "14 weeks" figure (Henry Community Health) is for symplr Workforce, not Smart Square.
14. **Best in KLAS 2025 and 2026: VERIFIED.** 2025: AMN press release, February 5, 2025 (https://ir.amnhealthcare.com/2025-02-05-AMN-Healthcares-Smart-Square-R-Recognized-as-2025-Highest-Ranked-Workforce-Solution-in-Latest-KLAS-Report): "AMN Healthcare, the leader and innovator in total talent solutions for healthcare organizations, has been recognized with the 2025 Best in KLAS Scheduling: Nurse & Staff award for its industry leading nursing staff management technology, Smart Square®." 2026: symplr press release, February 4, 2026 (https://www.symplr.com/press-releases/symplr-smart-square-earns-2026-best-in-klas-nurse-and-staff-scheduling): "symplr®, a leading provider of enterprise healthcare operations software, today announced that symplr Smart Square has been recognized as Best in KLAS in the Scheduling: Nurse & Staff category for the second consecutive year by KLAS Research." A KLAS-hosted public page was not checked; both sources are vendor releases.

---

## TCP TimeClock+

**Product:** Time and attendance platform with scheduling features built in. Separate from
TCP Aladtec (same parent company, TCP Software, but distinct products). Has staff-facing
mobile app for clock-in/out and schedule viewing.

**Ratings (re-verified live 2026-08-14):**

- Capterra: 4.4/5 (271 reviews). Unchanged since 2026-05-12; the live page header reads "4.4 (271)" and the review list reads "Showing 1-25 of 271 Reviews".

**Capterra URL (verified 2026-08-14):** https://www.capterra.com/p/21548/TimeClock-Plus/reviews/ — product ID 21548 CONFIRMED. This row previously carried a `[verify-ID]` placeholder, so the URL was unusable. Note a live trap: a web search returned "226 reviews" for this product on the same day the page itself showed 271. Search snippets are not page verification.

**Important caveat:** Scheduling is secondary to time and attendance. Some hospital users
describe the scheduling features as basic. Do not conflate with TCP Aladtec (separate product).

### Verified Reviewer Quotes

**Negative — Scheduling Depth:**

> "The scheduling aspect leaves a bit to be desired."
>
> Karen L., Payroll, Hospital & Health Care, June 2025, Capterra _(NOT RE-LOCATED on refresh 2026-08-14: absent from pages 1 and 2 of the default "most helpful" sort across 271 reviews. The quote is not disproven, only unconfirmed. Re-locate it before citing, or use the Donna L. quote below, which is page-verified and makes the same point more strongly.)_

**Negative — Configuration Complexity:**

> "Because TCP is highly customizable, configuring features may be complicated and/or confusing."
>
> Donna L., April 2026, Capterra _(re-verified live 2026-08-14, still posted and verbatim)_
>
> _Excerpt note: the full Cons field continues "Many of the TCP features interact with each other, so knowing what changes need to be made or how those changes may affect associated features may be confusing to new administrators." Our quote is the opening sentence, which is fair, but the continuation is stronger evidence for the configuration-burden theme if a post needs it._

---

## UKG (formerly Kronos)

**Recheck 2026-12-29 (per-diem comparison, supersedes conflicting older guidance):** Capterra [UKG Pro product 480](https://www.capterra.com/p/480/UKG-Pro/) 4.3/791, and latest reviews page also 4.3/791 (Dec 14 listing). Prior stale cached 790 observation superseded; supersede Nov 3 4.1/739 observation without erasing it. G2 [UKG Pro](https://www.g2.com/products/ukg-pro/reviews) 4.3/2323. These assess whole suite, not nursing module. [Hospitals page](https://www.ukg.com/industry-solutions/healthcare/hospitals-and-health-systems) and [Clinical Scheduling Extensions](https://www.ukg.com/products/ukg-clinical-scheduling-extensions) re-read: Advanced Scheduler and clinical add-on, skills and licensure, availability and rule checking. [Self-scheduling help](https://communityfiles.ukg.com/support/KOL/OnlineHelp-WorkforceDimensions/en-us/Content/Employee/RequestSelfSchedulingMySchedule.htm) documents job and configured rules, hours limits. Qualification-aware, projected overtime ordering not established. No sourced $500-1200+ or deployment duration; quote and scope modules. Swaminathan review excerpt not freshly retrieved as quoted; retain historical evidence only.

**Product:** Enterprise workforce management suite. Scheduling, time and attendance, HR, payroll,
analytics. Built for large facilities with dedicated IT departments and HRIS staff. Capterra
positions UKG Pro as "the Workforce Operating Platform," built primarily for enterprises.

**CUSTOMER-COUNT FIGURE, corrected 2026-08-25.** The page now reads: "We've partnered with more
than 3,500 hospitals and 10,000 post acute care facilities"
(ukg.com/industry-solutions/healthcare, browser-verified 2026-08-25; the site 403s WebFetch, use
Playwright per the refresh rule above). The older recording, "more than 3,500 healthcare
organizations in the US" (2026-07-01), is superseded: the current copy says HOSPITALS, adds a
separate post-acute count, and carries no "in the US" qualifier. **Never render this as a
per-system headcount** — a draft once turned it into "3,000-employee health systems", which
confuses organizations served with employees per organization.

### Charge-scheduling capability, from UKG's own pages (verified 2026-08-25)

Original product-page research pass; vendor-owned domains only (ukg.com, library.ukg.com).

- **Role/charge designation — DOCUMENTED.** Verbatim: "Assigning and tracking skills and
  certifications in the Scheduling solution allows managers to ensure that the right employee for
  a job or shift is in place when and where they are needed" (library.ukg.com, UKG Dimensions
  Advanced Scheduling, Employee Skills and Certifications); "Automatically enforce nurse-patient
  ratios, licensure requirements, and labor laws to stay audit-ready"
  (ukg.com/products/ukg-clinical-scheduling-extensions). The term "charge nurse" appears on none
  of the pages read.
- **Coverage-gap visibility — DOCUMENTED, by job.** Verbatim: "A red downward-pointing arrow in
  the cell indicates Undercoverage" (library.ukg.com, Staffing Dashboard Details View). Framed as
  real-time and pre-violation rather than an explicit pre-publish gate; cite the
  undercoverage-by-job version, which is solid.
- **Equity over time — DOCUMENTED for PHYSICIANS only (EZCall).** Verbatim: "UKG EZCall for
  Physicians is a leading automated scheduling solution that creates flexible, fair, and equitable
  physician work schedules" (ukg.com/products/ukg-ezcall). **DO NOT CITE** the EZCall FAQ lines
  ("ensure equal distribution of both high-demand and less desirable shifts", "Track how often
  each physician is scheduled…", "Data & reporting tools to monitor… scheduling equity") — they
  sit inside generic best-practice FAQ answers ("Here are five key strategies you should follow"),
  not inside UKG's description of its own product. Also note "Equitable patient assignments" on
  the Clinical Scheduling Extensions page is about PATIENT assignments, not shift rotation.
- **Callout replacement — DOCUMENTED as qualification-aware, NOT as ranked.** Verbatim: "Managers
  use the Call List to fill open shifts… This saves managers time when identifying employees who
  are qualified to fill an open shift" (library.ukg.com, Access Skills and Certifications Details).
- **Stacking requirement, useful for the which-product-are-you-buying angle:** "When combined with
  UKG Advanced Scheduler, UKG Clinical Scheduling Extensions streamline shift-based staffing" —
  the acuity capability is an add-on to an add-on.
- **Named healthcare references on UKG's own pages, all large systems:** Billings Clinic, Bon
  Secours Mercy Health, Geisinger Health System, Community Health System ("11,000 employees"),
  Community Healthcare System. On-vendor-page support for the "built for large facilities" framing
  without needing a third-party source.

**Re-check 2026-11-03 (direct curl with a browser user-agent succeeded on ukg.com this time):**

- **library.ukg.com is now LOGIN-GATED.** The root redirects to `library.ukg.com/login?returnURL=%2f`
  ("Library Login ... Choose Your Role"). The three help-doc quotes in the block above (skills and
  certifications, Undercoverage arrow, Call List) could NOT be re-located and must not be cited
  until someone with access re-reads them.
- Re-confirmed verbatim on the Clinical Scheduling Extensions page: "Automatically enforce
  nurse-patient ratios, licensure requirements, and labor laws"; "employee skills, licensure,
  experience, and preferences"; "Proactively predict patient volume with census, acuity, and churn
  data"; "When combined with UKG Advanced Scheduler".
- Hospitals and health systems page (ukg.com/industry-solutions/healthcare/hospitals-and-health-systems),
  verbatim: "provides intelligence, rule checking, shift cover functionality". **"Charge" DOES appear
  once on that page**, in "charge nurses and leaders can make adjustments in the moment" (describes
  users, not a scheduling requirement). So the "charge nurse appears on none of the pages read" line
  above no longer holds for this page; write "charge appears only as a user, not as a requirement".
- The "more than 3,500 hospitals and 10,000 post acute care facilities" line is on
  ukg.com/industry-solutions/healthcare, NOT on the hospitals-and-health-systems page (raw-text check).
  Cite the healthcare page for it.
- ICU, intensive care and critical care: zero occurrences on the CSE, HHS and healthcare pages.

**Ratings (verified 2026-07-01):**

- Capterra (UKG Pro): 4.3/5 (731 reviews) — Product ID 480 (re-verified live via Playwright 2026-09-25: header "UKG Pro 4.3 (731)"; supersedes 726 reviews recorded 2026-07-01, rating unchanged)
- Capterra (UKG Ready): 4.2/5 (1,143 reviews) — Product ID 198579
- **CHANGED 2026-11-03 (verified live via Playwright):** UKG Pro header now reads "UKG Pro 4.1 (739)" (was 4.3 (731)), "Last updated October 19th, 2026", 30 pages, all 739 read. UKG Ready header now "UKG Ready 4.1 (1159)" (was 4.2 (1,143)), 47 pages, all read.
- Capterra (Kronos Workforce Central): Product ID 212370 seen in SERP; reviews URL 404'd, rating not captured
- G2 (Kronos Workforce Central): 3.9/5 (733 reviews) — snippet only, page 403-blocked, verify before citing

**Capterra URL (verified 2026-07-01):** https://www.capterra.com/p/480/UKG-Pro/reviews/

**Important caveat:** Reviewers on the major platforms are predominantly HR, payroll, and
operations roles on the HCM/WFM suite, NOT self-identified frontline nurses. No independent
Critical Access Hospital / rural / ≤25-bed reviews of UKG were found on Capterra, G2, or nursing
community forums (allnurses/Reddit r/nursing) as of 2026-07-01. The nurse-community phrase
"Kronos is garbage" has NO attributable r/nursing source (an exact-phrase search surfaced only a
Glassdoor employee review, a Quora question, and a synth forum) — do NOT present it as sourced
nurse sentiment. Frame small-hospital fit as "verify with vendor"; no volume language.

**Product lifecycle fact (verified 2026-07-01):** Legacy Kronos Workforce Central is retiring.
On-premise Workforce Central end of life = March 31, 2027; Kronos Private Cloud hosting reached
end of life Dec 31, 2025; announced Oct 2022. Sources: Healthcare IT Leaders
(healthcareitleaders.com/blog/ukg-workforce-central-wfc-end-of-life/), RSM US. Supports a
"legacy/end-of-life, confirm which UKG product you are buying" framing.

**UKG's own end-of-life notice (read in a real browser 2026-12-22; curl and WebFetch get 403).**
URL: https://email.www.ukg.com/CC-202505-5013-LJ-EP-Global-WFC-On-Premise-EOL-Reminder-4-versions-en
This is now the primary source for the date. It supersedes "no reachable UKG page states them" below.

- Verbatim: on-premise Workforce Central "will reach end of life on March 31, 2027". Service Release
  8.1.23 is required for security support until then.
- Limited support after that date needs a signed contract extension AND an upgrade to the latest
  release (8.1.24, available on request from December 6, 2026). Phone support for the core product is
  unchanged. Excluded: "maintenance, updates, upgrades, enhancements, security services". UKG "may"
  fix a critical vulnerability but is not required to.
- Core modules covered: Employee, Manager, Timekeeper, Scheduler, Quick Time Stamp Offline,
  Attendance, Leave, Absence Manager, Accruals, Activities, Integration Manager, Attestation Toolkit.
  UKG recommends discontinuing Workforce Mobile and Enterprise Archive.
- The notice states NO price and NO length for the extension. Do not state either.

**Workforce Central migration and data facts (verified 2026-11-09, for ukg-migration-small-hospital).**
- EOL dates, partner sources (no reachable UKG page states them; UKG's EOL webinar page returned "not authorized"): Healthcare IT Leaders, Oct 20, 2022, https://healthcareitleaders.com/blog/ukg-workforce-central-wfc-end-of-life, verbatim "WFC customers on the Kronos Private Cloud (KPC) will have support until December 31, 2025" and "WFC customers that host on-premises will have support through March 31, 2027". RSM US, Mar 20, 2024, https://www.rsmus.com/insights/technology/ukg/ukg-workforce-central-support-is-ending-do-you-have-a-plan: on-premises "end of engineering - Dec. 31, 2025", "end of life - March 31, 2027", and "UKG Pro Workforce Management provides a migration path from the legacy solution." Do not quote HITL's announcement sentence verbatim (fetch tool altered the company name); paraphrase it.
- What does not migrate, partner source: Healthcare IT Leaders, Jul 27, 2023, https://www.healthcareitleaders.com/blog/ukg-dimensions-migration-what-customers-should-know/, verbatim "Data, such as timecard and schedule history does not migrate from WFC to UKG Dimensions. So, you will have to archive your existing WFC database for historical reporting." No source lists which staff records or accruals convert: never claim a data-object list.
- HRchitect, https://hrchitect.com/migrating-to-ukg-pro-wfm/ (Jul 24, 2024, updated Jul 1, 2026), verbatim "This review will ensure that old and non-active configurations are not brought over during the migration to UKG Pro WFM." This is a review step in a lift-and-shift approach, NOT a statement about which data converts.
- UKG primary, https://www.ukg.com/ukg-workforce-central-historical-data-options (Playwright; curl/WebFetch 403): historical data usable post termination "provided that you request a copy of your data from UKG within 30 days of termination"; options include the database on your own network (Microsoft SQL Server) or an archive service (Prime Care Technologies primeARCHIVE). Third option, verbatim (fact-check agent, Playwright, 2026-11-09): "If you are a current Workforce Central (SaaS or privately hosted) customer, for additional fees, you may sign a separate UKG license agreement for limited use of Workforce Central". Post wording: "a paid limited license from UKG".
- UKG primary, https://www.ukg.com/support-policies-and-services (Playwright): notice of end of engineering for WFC versions "typically eighteen months or more prior to the end of engineering date"; "UKG may discontinue support for the Software upon 30 days written notice" is UKG ending support, NOT a customer termination notice period.
- Unverified, do not state: "30-90 day termination notice" as typical, auto-renewal as typical, "exports truncate certifications / omit per-diem staff", "proprietary export format", "5-10 hours of cleaning".

### Verified Reviewer Quotes (verbatim, Capterra UKG Pro p/480, verified 2026-07-01)

_All four reviewers are administrative power users on UKG's own suite (HR / payroll / ops roles),
NOT nurses. Use them for the "even admin power-users report complexity" angle, never as nurse voices._

**Reporting / Complexity:**

> "The reporting could be more user friendly. There are many standard reports available for your use, however trying to build a custom report on your own is very complicated if not impossible."
>
> Felicia W., Payroll Consultant, Automotive, April 8, 2026, Capterra

> "Some areas of the platform can be complex for new users, and certain reports or customizations may require additional training or administrative expertise. System updates occasionally introduce workflow changes that require adjustment."
>
> Swaminathan S., HR Assistant, Hospitality, June 18, 2026, Capterra

**Usability / Support:**

> "The software was difficult to use and not user friendly. Users couldn't locate benefit enrollment and had issues adjusting tax setup and other info."
>
> Patricia K., Senior HR Generalist, Plastics, April 2, 2026, Capterra

**Mobile:**

> "The mobile app needs to be updated to include more features, for example, document acknowledgment. There are many end users who primarily use their mobile phones and will not use a computer; it is critical for the mobile app to provide all of the same options as the online version."
>
> Jessica J., Senior Director, People and Culture, Staffing and Recruiting, April 21, 2026, Capterra

_(UKG Ready hospital-industry reviewers who commented were mild and do not support a complexity
critique; one Hospital & Health Care reviewer, Mayted B., Mar 27 2026, noted "always having system
issues as in minor bugs here and there" — verbatim, typos preserved — usable only as a minor
"occasional bugs" note, not a complexity claim.)_

**Re-verification 2026-11-03 (verified live 2026-11-03 via Playwright; UKG Pro all 739 reviews, UKG Ready all 1,159).**

| Quote (opening words) | Status | As displayed today |
| --- | --- | --- |
| "The reporting could be more user friendly..." | STILL POSTED, verbatim | Page 1: Reviewer, "Payroll Consult" (truncated as displayed), April 13, 2026, 4.0 (was "Felicia W.", April 8) |
| "Some areas of the platform can be complex for new users..." | STILL POSTED, verbatim | Page 3: Reviewer, HR Assistant, June 19, 2026, 5.0. Highlight block shows "Swaminathan S, HR Assistant, Hospitality", June 18, 2026, with a different excerpt (his Pros line) |
| "The software was difficult to use and not user friendly..." | STILL POSTED, verbatim | Page 1: Patricia K., Senior HR Generalist, April 6, 2026, 2.0 |
| "The mobile app needs to be updated to include more features..." | STILL POSTED, verbatim (excerpt; the field continues "Having to direct hundreds of employees to the web browsers...") | Page 1: Reviewer, Senior Director, People and Culture, April 22, 2026, 4.0 (was "Jessica J.") |
| UKG Ready, "always having system issues as in minor bugs here and there" | STILL POSTED; live text has a curly apostrophe in "they’re" and "lease" is the original | Page 3: Reviewer, "Medical billing and collection", March 30, 2026, 5.0 (was "Mayted B., Hospital & Health Care", Mar 27). Industry no longer displayed |

**New quotes, UKG Pro listing p/480 (verified live 2026-11-03 via Playwright).** Note: this
listing now carries 2021 reviews that name UKG Dimensions and Kronos, so the listing mixes
products; name the product the reviewer names.

> "the shift swap is not working. That it could not be department customized."
>
> Amy J., RN Director ICU/ER/RT Services, June 7, 2021, Capterra (5.0-star review titled "New implentation"; Cons field, complete; page 28; industry not displayed; general comments: "Kronos lead for our planning on implementation was not as helpful as we anticipated.") _(verified live 2026-11-03 via Playwright)_

> "Customer support was closed on weekends so managing a 24 hour a day hospital made it hard to get support when needed at certain times."
>
> Reviewer, Manager, November 17, 2020, Capterra (4.0-star review titled "Ultipro for Business"; Cons field, complete; page 20; an UltiPro-era review, show the year) _(verified live 2026-11-03 via Playwright)_

> "It is very complicated even for a millennial and tech savvy like me."
>
> Crishna G., Nurse, December 21, 2022, Capterra (1.0-star review titled "Save yourself and DO NOT use this app!"; Cons field, first sentence; page 20; industry not displayed) _(verified live 2026-11-03 via Playwright)_

Keyword sweep, UKG Pro: one ICU reviewer (Amy J. above), no review mentions critical care, CCU,
step-down, charge nurse, acuity, callout or call-off. One "ratio" hit is a CIO describing
"staff:clients" ratios at non-hospital sites (June 7, 2021, "UKG Dimensions for the win!"); do not
use it as a nurse-patient ratio quote. UKG Ready: no ICU, critical care or charge-nurse hits; nearest
nurse-manager line is "It is not user friendly. Staff schedules don't show up. It was hard to enter
agency staff." (Reviewer, RN, December 19, 2018, 3.0, page 42), not promoted.

**Unverified (snippet-only, do NOT quote as exact):** allnurses thread "Electronic scheduling -
Need some advice (Kronos/Cerner)" (403-blocked, real nurse thread but wording unconfirmed);
G2 UKG snippets on "steeper learning curve"; TrustRadius "Kronos Workforce Ready - Arguably the
Worst Application You Could Choose" (403-blocked). A human must open these pages manually to
promote any quote to verified.

---

## When I Work

**Product:** Scheduling app for retail, hospitality, small business. Mobile shift pickup,
swap requests, availability. Transparent per-user pricing with free tier.

**Capterra product ID: 121248.** URL:
`https://www.capterra.com/p/121248/When-I-Work/reviews/`. Recorded 2026-08-31 after the
ID was found to be missing from this section, which cost a re-verification pass.

**Ratings (re-verified 2026-08-31, live via Playwright):**

- Capterra: 4.5/5 (1,300 reviews). Ease of use 4.5, Customer Service 4.4.
  Capterra's own page states "Last updated August 26th, 2026".
- Prior reading (2026-04-30): 4.5/5 (1,289 reviews). Rating flat, review count +11.

**Important caveat:** HIPAA/BAA, FLSA 8-and-80 tracking, and credential EXPIRY dates are not
documented in the sources read (2026-11-02). Qualification gating (positions and tags) and a
shift change history ARE documented in the help center (block below), so never write that the
product has no credential constraints or no audit capability. No federal CAH rule requires a
schedule-change audit trail (brief section 6), so a missing "CMS §485.635 audit trail" is not a
gap. Verify with vendor for hospital use cases.

**Documented capabilities (vendor pages, read 2026-11-02):** Source brief:
`docs/seo/briefs/2026-11-healthcare-vs-generic-scheduling-software.md` section 5. Docs, not a
hands-on test; "not documented" never means "cannot".

- **Overtime warning while scheduling: DOCUMENTED.** Shows overtime impact: "displays the
  overtime impact when scheduling" (help.wheniwork.com/articles/overtime-visibility/). Alerts use
  "the configured overtime thresholds" (help.wheniwork.com/articles/setting-overtime-alerts-computer/).
  Docs example uses a 40-hour weekly threshold; daily and double overtime also supported. The
  max-hours setting is warn, not block: "Users can still be scheduled past their configured max
  hours" (help.wheniwork.com/articles/max-hours-enforcement-reference/). The same page says
  max-hours enforcement hides OpenShifts from users who would exceed, and does not count overtime.
- **Qualification / position / tag limits: DOCUMENTED.** Positions plus tags: "Tags provide an
  additional eligibility requirement" layered on positions; tag examples include "Certifications".
  OpenShift pickup is limited to shifts "they are qualified to work"
  (help.wheniwork.com/articles/when-to-use-positions-and-tags/). No expiry dates documented.
- **Change history: DOCUMENTED.** "Shift history is available for shifts from the last 60 days";
  fields include who updated the shift (help.wheniwork.com/articles/shift-history-report-details/
  and help.wheniwork.com/articles/shift-history-computer/).
- **Minimum staffing: NOT DOCUMENTED** as a per-shift headcount that blocks publishing. Pro plan
  lists "Custom Unit Forecasting" and "Scheduling rules" (minimum rest between shifts, 1 to 12
  hours same day, 1 to 18 hours different days)
  (help.wheniwork.com/articles/scheduling-settings/ and wheniwork.com/pricing).
- **Healthcare page: YES.** "Medical & Healthcare Staff Scheduling Software"; says it "acts as
  scheduling software for hospitals" (wheniwork.com/industries/healthcare).
- **Pricing (list, per user per month):** Essentials $2.50, Pro $5, Premium $8
  (wheniwork.com/pricing).
- **NOT DOCUMENTED in sources read:** HIPAA/BAA, 8-and-80 hour counting, credential expiry dates.

### Verified Reviewer Quotes

**Negative — Audit Capability (re-verified verbatim on the live page 2026-08-31):**

> "No Auditing capability to see if unauthorized changes were made, and does not work for complex workflows."
>
> Jonathan R, IT Admin, Hospital & Health Care, 51-200 employees, used the software for
> 6-12 months. February 25, 2026, Capterra.

Two corrections from the re-verification: the page renders the name as "Jonathan R" with
no period after the initial, and it carries firmographics this entry had omitted
(51-200 employees, 6-12 months' use). The employee band matters for our purposes: this is
a hospital reviewer at roughly our ICP's scale, not an enterprise one, which is what makes
the quote usable in critical access content.

**Negative — Time-Off Visibility:**

> "I don't like that when providers have time off requests, they cannot view shifts."
>
> Mallory S., Clinical Operations Manager, Hospital & Health Care, February 12, 2026, Capterra

---

## Competitors Not Yet in Dossier

The following appear in posts but have no verified quotes collected yet. Go online for these:

- **OnShift** — now has a full section below (added 2026-08-25). Reviewer quotes still not collected; ratings stub: Capterra ID 122212, 3.9/5 (verified 2026-06-15).
- **Shiftboard** — Capterra product "ScheduleFlex" ID 81956, 4.4/5 (verified 2026-06-15). Markets to organizations of 25 to 100,000 employees. FABRICATED quote, do not cite: "Minimum 100 employees to be viable." The 100-employee figure traces only to a Connecteam author's account of a sales call (connecteam.com/reviews/shiftboard), not a documented policy or a customer review.
- **TCP Scheduling** (enterprise tier, separate from Aladtec and TimeClock+)
- **QGenda** — Capterra ID 90628, 4.2/5 (verified 2026-06-15). Positioning: large physician/provider groups. FABRICATED quote, do not cite: "Not designed for smaller practices" (third-party blog paraphrase only, not a real review).

_(ScheduleAnywhere, ScheduleForward, Shiftable, and EasyShifts were added as full sections on 2026-06-06.)_

---

## YouShift

**Product:** AI shift scheduling for physician/clinician groups (you-shift.com; YC W25, founded ~2024, Harvard-founder team, Spanish origin — "guardias médicas" on-call scheduling). Self-described (YC company page, verified 2026-07-06): "an intelligent scheduling engine that handles complex rules, compliance, and real-world operational constraints at scale"; job-posting copy: "leverages cutting-edge optimization algorithms and agentic AI to create shift schedules that respect both hospital needs and staff preferences" and "admins configure their group's rules once (coverage requirements, fairness constraints, physician contracts, time-off policies) and our engine generates optimized schedules in minutes." Buyers named: "CMOs, COOs, VPs of Workforce." Web + iOS (App Store id6754463641, tagline "Shift. Swap. Done.") + Android (com.youshift.app).

**Ratings (verified 2026-07-06):**

- G2: No listing found
- Capterra: No listing found
- Trustpilot / Product Hunt: No listing found
- App Store: "This app's overall rating was recently reset" — no visible rating

**No verified reviewer quotes in dossier.** Zero independent third-party reviews exist as of 2026-07-06. Neutral product-page framing only per checklist; no quote substitution.

**Scheduling mechanism:** Publicly undisclosed. No named solver (no OR-Tools/CP-SAT/LP anywhere in public materials), no engineering blog, no GitHub org, no founder papers. Marketing terms only: "optimization algorithms" + "agentic AI." Fairness: a staff "points system" for weighting preferences is consistently described across sources but was NOT verbatim-confirmed on you-shift.com (JS-rendered SPA, unfetchable) — treat as directional, not quotable. Staff can reportedly block dates without supervisor approval (El Español, 2024-11).

**Traction (their own figures):** "More than 1000 doctors across Europe and the US" (YC page); CSM job posting cites "10 client groups" (physician count in that posting reported inconsistently across research passes — 200+ vs 2,000+; unresolved, do not cite a number). ~$500K seed (Tracxn; Bain Capital Ventures involvement UNVERIFIED). Team ~10. No named hospital customers anywhere.

**Pricing:** Not published. Third-party "$49/mo" figure (shyft.ai) carries its own inaccuracy disclaimer — do not cite.

**CAH/rural/nurse fit:** None documented. Physician/resident groups are the demonstrated lane; no nurse-unit, CAH, or rural language found. Sales-led onboarding (CSM role, 60-day internal playbook), self-serve signup page exists but flow unverified.

**Playwright-rendered site pass (verified 2026-07-12; the SPA finally read):**

- Positioning now: "The Operating System for Healthcare Workforce" (homepage H1). Verbatim capability card: "AI Scheduling Agents: AI agents that configure rules, collect clinician availability, and generate schedules for you." FAQ verbatim: agents are "currently in early access and will be rolling out broadly in upcoming releases" — the agentic layer is being BUILT now, not mature.
- Engine FAQ verbatim: "Our optimization engine ingests your full set of operational rules, clinician preferences, productivity targets, and cost constraints — then generates compliant, balanced schedules in minutes." Still no solver named.
- Pricing FAQ verbatim: "Pricing is based on organizational size, number of clinicians, and deployment scope. We partner with enterprise clients..." — confirmed NOT published; the third-party "$49/mo" remains do-not-cite.
- Scale FAQ verbatim: serves "organizations managing hundreds to thousands of clinicians across multiple facilities" — explicitly enterprise; not the CAH lane.
- MANAGED-SERVICE CONVERGENCE: differentiator #3 verbatim: "A True Operational Partner... if needed, our team manages your scheduling end-to-end, removing the administrative burden from your organization." They now offer a service mode alongside software.
- Clinician app: preferences, time-off, swaps, "clock in and out, track hours and compensation" — time tracking shipped.
- The "points system" appears NOWHERE on the current rendered site — treat it as legacy (2024 Spanish press) unless re-confirmed; do not cite as current mechanism.
- Implementation FAQ: "Most teams are fully onboarded within weeks. Our implementation team handles rule configuration, data migration, and initial schedule generation."

**Caution:** youshift.vercel.app is a FAN-MADE clone ("YouShift Reimagined" by an independent developer) — never cite anything from it, including its testimonials.

---

## Maintenance Log

| Date       | Action                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-29 | Follow-up comparison: SmartLinx vendor blog confirms pre-sorted list, replacing not-ranked guidance; Deputy optional beta overtime warnings verified; current UKG/Capterra 791 and SmartLinx G2 3.8/11 confirmed. Older QGenda and NurseGrid rating instructions superseded explicitly. | Codex |
| 2026-12-29 | Per-diem Part B: refreshed all seven vendors from primary product/help pages and review listings; corrected Aladtec rules/public-safety framing, Deputy training expiry and override, OnShift recommendations/auto-approval, QGenda/UKG qualification-aware coverage and quote-only prices, SmartLinx senior-care capabilities. Updated Capterra/G2 counts with source distinctions; recorded historical review date discrepancies, no current G2 nurse-specific QGenda rating. | Codex |
| 2026-12-29 | NurseGrid Manager: Capterra 4.2/13 (listing updated December 11); November 3 instruction superseded, prior reading retained. Official product page re-read: free 30-day trial, $5/staff/month, manager-built schedules, mobile open shifts, manager approval of trades. November help-topic records distinguish Not Working and Available to Work; assigned-versus-needed counts come from the software. No overtime or unit-specific ranking documented. Other vendor refresh was deferred at this stage; approved and completed later 2026-12-29, see Part B row. | Codex |
| 2026-12-22 | Deputy training requirements and US pricing read; UKG on-premise end-of-life notice read (limited extension terms); NurseGrid Manager $5 per staff member per month re-confirmed on its Manager page; QGenda nurse page re-read, no charge or required-role language, block unchanged. Live posts corrected: Deputy capability claims, stale $4.50 Deputy price, stale $150-300 NurseGrid estimate. | Claude |
| 2026-12-08 | **Schedule360 re-verified for the alternatives-page trial.** QGenda acquired Schedule360 2021-11-16 (HIT Consultant); KLAS lists it as QGenda Nurse & Staff Scheduling since 2022 (Best in KLAS 2021-2024, symplr Smart Square 2025). schedule360.us lapsed 2026-12-02 (whois; Namecheap parking page): every claim sourced only to it is retired. Capterra (5.0, 1 review, $5/mo flat) and SelectHub (100%, 2 reviews, $5/mo, analyst-curated pros/cons) re-read verbatim; the June 'Riddhiman Roy' attribution and paraphrased con 'quotes' corrected. G2 403, unverified. Founder decisions: name the QGenda rename, re-source without mentioning the lapse, mention the $5 listing as third-party. | Claude |
| 2026-12-05 | Monthly `competitor-watch` + `sitemap-diff` run (December research day). 16 of 21 watched pages moved; no watched page changed a price or a CTA, and `m7health.com/pricing` and `inhouse.health/pricing` still 404. **NurseGrid homepage retitled and stripped of its meta description.** Title before: `Modern Tools for Nurses & Care Teams \| Nursegrid`; after: `Nursegrid: #1 Nurse App for Scheduling & Shift Management`. Meta description before: `Nursegrid is the #1 nurse scheduling app built by nurses, for nurses. Manage shifts, swap schedules, and grow your career with ease.`; after: none. H2s removed: `By nurses, for nurses`, `117,000+ App Store Reviews`, `#NurseLife Supported`, `Make it yours`, `Log in to:`; added: `Log in with:`, `Tools to keep everything moving forward`, `You’re there for others—we’re here for you`, `Get it all on the grid`. The sitemap moved with it: +17 / -77 URLs since 2026-11-01, new top-level sections `/for-organizations` (Manager, Talent, Promote) and `/for-nurses` (calendar, colleagues, jobs, app, learn, portfolio) plus `/plannery`. NurseGrid Manager page (https://nursegrid.com/for-organizations/nursegrid-manager, fetched 2026-12-05) re-confirmed: "$5 per month, per staff member.", "For teams of 2 to 250.", "Think critical access hospitals, hospital departments, surgery centers, clinics, and more.", CTA "Start a free trial"; pricing unchanged since 2026-09-08. **M7 Health sitemap +6 / -2:** new `/news/ascend-learning-acquires-m7-health` (headline "Ascend Learning Acquires M7 Health", September 21, 2026, "powering hundreds of hospitals and supporting tens of thousands of clinicians every day"; matches the 2026-11-03 entry, no leadership or brand change stated on the page), `/news/announcing-our-partnership-with-workday`, and four content pages (`/blogs/the-people-behind-the-product`, `/blogs/three-ways-to-send-fewer-shifts-to-an-agency`, `/resources/how-m7-became-ochsners-is-project-of-the-year-and-why-theyve-expanded`, `/resources/when-and-why-do-nurses-really-call-in`); six M7 pages (home, platform, implementation, who-we-help, roi-calculator, the CAH scheduling-software post) each grew +8 words, cause not identified. **In-House Health:** home re-read 2026-12-05, headline, "Schedule a Demo" CTA and the four tiles (incl. "2 Weeks to implement with immediate budget impact") unchanged from 2026-11-03; body hash moved on six pages, `/skilled-nursing` +59 words (1461 -> 1520). **Aladtec (TCP) home +199 words** (964 -> 1163), content not itemised (snapshot stores a hash only); `aladtec.com` sitemap still 403 to automated requests. **QGenda sitemap +6 / -1**, all credentialing, medical-staff-services, radiology and ambulatory webinars/datasheet, none nurse-scheduling or CAH. **ShiftWizard/HealthStream home -14 words, YouShift home body hash changed** (words unchanged), OnShift sitemap -1, SmartLinx and QGenda homepages unchanged. Source: `docs/seo/sitemap-snapshots/DIFFLOG.md`, `docs/seo/competitor-snapshots/WATCHLOG.md`, WebFetch of the three pages above. | Claude |
| 2026-11-17 | M7 Health: added **Growth teardown facts** (login-driven search traffic, H1 timing 2026-03-14, Workday partnership 2026-08-25 and the integrations named in a job post, Nurse Ambassador review role 2025-09-28, first Account Executive still open, scale claims verbatim). Source: `teardowns/m7health/` (DataForSEO $0.24, Wayback, Ashby board), two job-board quotes re-checked live by the controller. | Claude |
| 2026-11-09 | UKG section: added **Workforce Central migration and data facts** (HITL EOL + migration quotes, RSM dates, HRchitect review step, UKG historical-data 30-day rule, UKG support-policy 18-month notice) and an unverified-claims list, for the ukg-migration-small-hospital rewrite. | Claude |
| 2026-11-09 | Added **Home health vendors** section (WellSky, Homecare Homebase, AlayaCare; verbatim scheduling/EVV lines from live pages) for home-health-care-scheduling-vs-hospital. Not competitors; neutral framing, no absence claims. AxisCare 403, Axxess 404. | Claude |
| 2026-11-03 | **Reviewer-quote refresh for the ICU post (best-scheduling-software-icu-nurses), Playwright.** Every review read on NurseGrid (13), ShiftWizard (723, 29 pages), QGenda (68), Smart Square (19), symplr Workforce (13), UKG Pro (739) and UKG Ready (1,159), plus keyword sweeps (ICU, critical care, charge, competency, skill, acuity, ratio, callout, sick). No vendor blocked (NurseGrid's first `/reviews/` hit was a Cloudflare 403; product URL first then worked). **All 35 existing quotes on these listings STILL POSTED (NurseGrid 6, ShiftWizard 6, QGenda 9, Smart Square/Workforce 9, UKG 5); none GONE.** CHANGED attribution: Capterra now shows most reviewers as "Reviewer", drops industry from the list, and shows publish dates that differ from original dates (new subsection under the Playwright note). Wording flags: QGenda Ari W. is an excerpt; QGenda Roger S. is a compressed splice from a credentialing review; NurseGrid "cost is too expensive" is an ASC administrator. **Ratings CHANGED:** NurseGrid 4.2 to 3.9 (13); ShiftWizard 4.4 to 4.3 (723); QGenda 4.2 to "4" (68); Smart Square 4.6 to 4.5 (19); symplr Workforce 4.1 to 3.9 (13); UKG Pro 4.3 (731) to 4.1 (739); UKG Ready 4.2 (1,143) to 4.1 (1,159). **New quotes:** 3 ShiftWizard (MSU-ICU administrative assistant, Critical Care RN, charge RN on call-outs), 1 ICU-director UKG quote plus 2 more, 3 NurseGrid, 3 QGenda, 3 Smart Square. **M7:** Capterra still 0 reviews, but **G2 now lists M7 with 2 seller-invited reviews (5/5)**; "no G2 listing" is false. **In-House:** Capterra still no listing; G2 listing exists, unclaimed, 0 reviews. | Claude |
| 2026-11-03 | ICU-post fact-check gate (best-scheduling-software-icu-nurses; brief 2026-11-icu-nurse-scheduling-software.md section 6). Raw-text verification by direct curl (browser UA) of 15 vendor pages, plus Playwright for GlobeNewswire and the NurseGrid help center. **M7:** acquired by Ascend Learning, announced Sept 21, 2026 (GlobeNewswire release URL recorded); "owner of ATI" sourced to the Sept 22 ATI release, not the M7 one; /platform and CAH-page lines re-confirmed. **symplr:** product renamed "symplr Scheduling (formerly Smart Square®)", staffing-matrices and qualified-staff lines, ShiftSelect 404. **QGenda:** "from large enterprises to small community facilities" (corrects the 2026-08-25 "no small-hospital segment" line), EHR census/acuity feed, ratio reporting on /for-nurses/. **UKG:** library.ukg.com login-gated (three help-doc quotes not re-locatable); "charge" appears once on the HHS page as users; 3,500-hospitals line is on /industry-solutions/healthcare. **ShiftWizard:** Acuity and Assignment Manager carries the ratio/HPPD language and "is sold with" ShiftWizard; "designed for health systems" FAQ; first-vs-only Workday inconsistency. **NurseGrid:** all 30 help topics read in-page (corrects "login-gated"), zero skill/competency/certification/census/acuity; Charge/Preceptor toggles; "charge trained status"; topic renamed "Creating Open Shifts". **In-House:** ICU line (Inpatient Acute), "2 Weeks to implement" tile, /about no longer lists Vasilenko. **Deputy:** pricing re-verified, Payroll $49 base fee, training-requirements swap line. NOT done this pass: OnShift and SmartLinx section-6 items (not re-checked). | Claude |
| 2026-11-02 | Added documented-capability blocks for When I Work, Homebase, Deputy (help centers read 2026-11-02; Homebase help center login-gated, so marketing pages and blog only); new Connecteam and Sling sections. Corrected stale "does not document credential constraints" lines. Source: brief 2026-11-healthcare-vs-generic-scheduling-software.md | Claude |
| 2026-11-01 | Monthly `competitor-watch` + `sitemap-diff` run (November audit). 9 of 17 watched pages moved; no M7, YouShift or QGenda page changed, and no watched page changed title, meta description, CTA or price. **SmartLinx homepage H1 dropped its customer count.** Before: `Join 5,000+ Senior Care Leaders Optimizing Their Workforce with Smartlinx`; after: `Join Thousands of Senior Care Leaders Optimizing Their Workforce with Smartlinx`. Title, description and H2 set unchanged. **In-House Health published a "Part 3" blog post.** On home, product, skilled-nursing and about, the H2 list under `PR & Blog` (a latest-posts list) gained `Part 3: The ground changes underneath` and lost `The Future of AI Agents in Nurse Scheduling`; it follows `Part 2: A house of cards`. PR-blog page H2s added: `Part 3: The ground changes underneath`, `Great Clinical Scheduling is More than CRUD`, `The Future of AI Agents in Nurse Scheduling`, `Insightful talks with Joseph De Veyra`; removed: `The Never-Ending Puzzle - Building Nurse Schedule`, `Insightfull talks with Joseph De Veyra` (typo fix of the added one), `Recent trends in nurse staffing ratios`, `Nursing care impact on patient outcomes`. Post content not fetched. Body-text churn only: NurseGrid (-1 word), ShiftWizard (-36), Aladtec home (-55, compared against the 2026-09-01 snapshot). Pricing sentinels `m7health.com/pricing` and `inhouse.health/pricing` still 404. Sitemaps: QGenda +6/-4 (new: `webinar/how-ssm-health-reimagined-workforce-management-for-nurses`, `webinar/how-ssm-health-is-connecting-scheduling-and-staffing-to-strengthen-its-workforce`, `blog/the-ultimate-guide-to-ambulatory-capacity-management`, `video/the-capacity-you-already-have-podcast`, `credentialing-ama-vericre`, `anesthesiology-2026-giveaway`; removed: `acep-2026`, `beckers-hit-giveaway-26`, `mgma-2026-giveaway`, `mgma-annual-conference-2026`), OnShift +3/-1 (two Applause Awards pages, `resources/blog/the-cost-of-uninformed-workforce-decisions`; removed `resources/blog/why-care-quality-is-the-most-underrated-financial-strategy`), SmartLinx +1 (`/hostedtime/`), M7, YouShift and NurseGrid 0. aladtec.com 403, ShiftWizard not an XML sitemap (known gaps). | Claude |
| 2026-10-20 | **Two support quotes re-verified live (Playwright)** for the `vendor-support-decline-nurse-scheduling-software` draft. QGenda, Wilmer R., Practice Administrator, Medical Practice, 3.0 stars, March 19, 2026 ("Also do not like how hard it is to find someone that can step in and help troubleshoot issues. I feel like I talk to 3 people before I get an actual answer", no closing period in the original): still posted and verbatim. SmartLinx, Carol G., Director of IT Services, March 22, 2021: still posted and verbatim. Her review is titled "Simple and reliable T&A for Nursing Homes", so describe her as an IT director whose review covers nursing homes, never as a hospital voice. Both quote lines in the vendor sections now carry the 2026-10-20 mark. | Claude |
| 2026-10-20 | **Aladtec unsourced price removed from live posts.** Pricing check of 2026-10-19 found no public Aladtec price (TCP product page shows none, `/products/aladtec/pricing/` 404, `aladtec.com/pricing` 403; aggregator estimates unsourced). Added the "Pricing (checked 2026-10-19)" note to the Aladtec section. Removed every "$200-450 per month" Aladtec figure, and the relative-cost claims built on it ("costs less than QGenda", "lower price point", "below SmartLinx and well below UKG", "mid-market range"), from 12 live posts: `aladtec-alternatives`, `best-nurse-scheduling-software-critical-access-hospitals`, `best-scheduling-software-25-bed-hospital`, `best-nurse-scheduling-software-texas`, `best-per-diem-nurse-scheduling-software`, `deputy-alternatives-healthcare`, `smartlinx-alternatives`, `qgenda-alternatives`, `schedule360-alternatives`, `onshift-alternatives`, `shiftwizard-alternatives`, `ukg-alternatives-small-hospitals`. Draft posts `best-scheduling-software-icu-nurses` and `best-scheduling-software-er-nurses` still carry the figure and must be fixed before publishing. | Claude |
| 2026-10-19 | **Aladtec healthcare-positioning timeline** (research brief `docs/seo/briefs/2026-10-aladtec-healthcare-positioning.md`). Live curl of tcpsoftware.com Aladtec + healthcare solution pages, plus Wayback raw captures. Dated the change: healthcare page last captured 2022-01-27, "Healthcare" left the homepage nav between 2022-02-02 and 2022-04-08, residual product-chooser tagline ("public safety, corrections, and healthcare") removed between 2026-03-07 and 2026-04-10. TCP's own 2021 acquisition release already slotted Humanity for healthcare and Aladtec for public safety. TCP's healthcare page now routes to Humanity + TimeClock Plus; Aladtec appears in the healthcare tree only for EMS. No source found for any exit announcement or change in support for hospital customers. Customer login portals still say "...Dispatch and Healthcare" (SERP-indicated, 403 on fetch). Capterra/G2/GetApp/TrustRadius/Software Advice all 403'd; ratings rows not re-verified. **Live posts that still call Aladtec a "healthcare and public safety" product need correcting:** `best-tcp-alternative-for-cah`, `tcp-scheduling-software-vs-managed-service`, `aladtec-alternatives` (intro + table), `aladtec-vs-managed-service` ("expanded to healthcare"). | Claude |
| 2026-10-06 | **symplr Smart Square re-verification (stale since 2026-05-17), Playwright.** Capterra Smart Square 4.6 (19) and symplr Workforce 4.1 (13), both unchanged; the Workforce listing needed the product-URL-first method again (first hit 403). G2 **blocked** (403, product and seller pages); the 4.3 (356) brand figure is now marked unverified. All four existing quotes still posted. **Two corrections:** Elisabeth C. (symplr Workforce) was cut mid-sentence, now the full verbatim sentences; acquisition date now "announced July 2, 2025, closed July 1, 2025" per AMN's SEC 8-K Ex. 99.1, with the $75M / $65M / $10M terms confirmed verbatim in the AMN IR press release. Hanna N. excerpt flagged as a cut sentence. **New quotes (4 Smart Square, 1 Workforce):** Betsy W. (Director of Nursing), Ginger H. (COO, setup), Hanna N. (RN, integration Cons), Stephanie T. (Cons, usability), Jordan E. (HR, March 5, 2026, complexity). symplr.com: Smart Square is still its own product ("Smart Square® Scheduling and Staff Planning"), 120-day claim still present, **"96% accuracy" now page-verified**, "9 of 10" now reads "Trusted by 9 out of 10 U.S. hospitals", the old 50%/75% payroll phrasings are gone, new "AI-enhanced schedule balancing ... explainable recommendations" copy, no published pricing. Mobile app is Smart Square Go (App Store 3.0, 610 ratings). Nearest small/rural reference: Henry Community Health case study (symplr Workforce, 984 employees, 3 rural health clinics, no bed count). TrustRadius and Gartner not re-checked. **Follow-up pass, same day:** added the subsection "Product mechanics and context (verified 2026-10-06)", 14 items with verbatim text, URL and status, for the "What Is Symplr Smart Square?" post. Highlights: Avantas bought by AMN Dec 22, 2014 ($16.5M + up to $8.5M earn-out); symplr is "integrating symplr Workforce and symplr Smart Square into a single workforce management platform" (Feb 23, 2026); Google Play 2.7 (150); KLAS 2025 (AMN, Feb 5, 2025) and 2026 (symplr, Feb 4, 2026) sourced. Correction: the 50%/75% payroll phrasings are still in the Feb 4, 2026 press release, so they were not dropped, only moved off the product pages. NOT DOCUMENTED: per-hospital login rationale, self-scheduling windows, patent number, "400+ models", "up to 80%", price/license, Smart Square implementation timeline, physician or senior-living use. |
| 2026-09-26 | Added **MYDUTY** section (personal nurse calendar app; App Store listing verified: 4wheels, "Free with in-app purchases", group 'Member Duty' feature) for the best-nurse-scheduling-app nurse-side section. |
| 2026-10-01 | Monthly `competitor-watch` + `sitemap-diff` run (October audit). **YouShift opened a comparison hub**: five new URLs, `youshift.com/compare` plus `youshift-vs-amion`, `youshift-vs-lightning-bolt`, `youshift-vs-qgenda`, `youshift-vs-shift-admin`. All four rivals are physician/provider schedulers; none names us, M7, or a nurse/CAH scheduler, so it is not in our lane yet. **YouShift homepage description rewritten again.** Before (recorded 2026-09-01): `YouShift connects scheduling, time off, time tracking, payroll, and workforce forecasting for healthcare teams, with AI agents helping coordinate the work.` After: `YouShift is healthcare staff scheduling software. One record carries the assignment from the scheduling rule through worked time to gross pay, with AI agents coordinating the day-to-day.` Reads as a move to a scheduling-to-payroll single-record claim; it is their own marketing, not verified capability. M7 home and who-we-help: the watcher logged `prices removed: "$10"`. Hypothesis, untested: a "$10M Series A" funding mention came off the page, not a price; the snapshot stores no context string. Test: fetch both pages and grep for "Series A". Pricing sentinels `m7health.com/pricing` and `inhouse.health/pricing` still 404. QGenda +13/-1 (events, webinars, enterprise), OnShift +4 (senior-care blog), SmartLinx +1/-1, M7 and NurseGrid 0. aladtec.com unreachable (403). | Claude |
| 2026-09-25 | **CAPTERRA RE-VERIFICATION PASS (Playwright, 8 listings).** Headers read from the rendered pages: Aladtec 4.6 (17), SmartLinx 4.5 (6; /reviews/ redirects to product page), QGenda 4.2 (68), NurseGrid Manager 4.2 (13), OnShift 3.9 (14), Deputy 4.6 (773), UKG Pro 4.3 (731), ShiftWizard 4.4 (723). **Only change: UKG Pro count 726 -> 731** (rating unchanged); OnShift count recorded for the first time. G2 not attempted. New PAGE-VERIFIED quotes: QGenda Bryan S. (Scheduler, Hospital & Health Care, Cons), OnShift David S. (Staff Coordinator, Hospital & Health Care, Pros; new OnShift quotes subsection), Deputy Julie B. (CEO/DON, second sentence from her existing review; existing excerpt confirmed still posted). UKG Pro: no nursing-leadership or scheduling reviewer on review pages 1-3, none added. Method note: the first /reviews/ hit of a session returned a Cloudflare 403 block page; loading the product URL first, then /reviews/, cleared it. Capterra offers no industry filter on these pages (filters are rating, company size, role, length and frequency of use). |
| 2026-09-22 | **THREE FOUNDER-FLAGGED FACT CORRECTIONS.** (1) **ScheduleAnywhere HAS a CAH reference** — Sarah D. Culbertson Memorial Hospital, 22-bed CAH, Rushville IL, in a vendor-written case study published by AONL April 2019 (PDF read directly, verified verbatim). Corrected the false limitation bullet in `best-nurse-scheduling-software-critical-access-hospitals.md` and softened the near-blanket claim in `rural-texas-hospital-nurse-scheduling-2026.md`; full entry + caveats added to the ScheduleAnywhere section. (2) **M7 is NOT YC-backed** — re-verified investors (Threshold, First Round, 25m Health/25madison, Lakehouse, January); guardrail added to the M7 section; the YC vendor here is YouShift (W25); no live page ever carried the wrong claim. (3) **OnShift belongs to ShiftKey** — the site never said ShiftMed, but `scheduling-software-vendor-acquisition-support.md` said **"Paradox acquired OnShift"** in three places (all fixed to ShiftKey, June 2022 from Clearlake, full integration July 2023), and `best-per-diem-nurse-scheduling-software.md` carried a stale "operate independently" framing. Also fixed in the same pass: Aladtec acquisition dated 2019 in one post vs October 21 2021 in six; an unsourced "documented CAH install base" claim for Aladtec; a site-wide-reading "only competitor" NurseGrid exclusivity claim contradicted by our own M7 posts; ScheduleAnywhere called "healthcare-focused" in one post and general-purpose in another. |
| 2026-09-22 | **PRICING-TRANSPARENCY SWEEP (new instrument, reproducible).** Requested the `/pricing` path on every vendor a CAH is likely to shortlist and recorded the response. **No pricing page:** M7 Health, In-House Health, OnShift, QGenda, SmartLinx (all 404). **ShiftWizard: `shiftwizard.com/pricing` now 301-redirects to `healthstream.com/solution/scheduling/nurse-and-staff-scheduling/shiftwizard`**, which page-verified as NO PRICE PUBLISHED, CTA verbatim "Request demo" and "Have questions? Let's talk". **Blocked, not missing (do NOT count either way):** aladtec.com/pricing and ukg.com/pricing both 403 to automated requests. **Publishes a price:** NurseGrid ("$5 per month, per staff member"), Deputy ($5 / $6.50 / $9 per user per month by tier), ScheduleAnywhere (from $25 per user/month, Capterra listing). This extends the two-sentinel watch (m7health, inhouse.health) to a five-vendor 404 set plus a redirect. Used as the spine of the 2026-09-22 refresh of `/blog/nurse-scheduling-software-pricing`. **CORRECTION MADE IN THE SAME PASS:** that live post previously stated OnShift "annual contracts range $10,000-$30,000", Aladtec "start at $2,000", and UKG "$50,000-$100,000+" with no source, and twice attributed figures to "administrator-reported" data. We are pre-launch with zero customers and the dossier records OnShift pricing as NOT DOCUMENTED, so all three figures and both attributions were removed. Never estimate an unpublished contract price. |
| 2026-04-30 | Initial quotes sourced from Capterra/G2 for all published alternatives posts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-05-15 | Verified verbatim: Melissa R. (ShiftWizard), Carol G. + Daniel C. (SmartLinx), Amber B. + Angela P. (Homebase), Portia A. + Julie B. + Jackie D. (Deputy). Corrected Capterra product IDs for ShiftWizard (178376), SmartLinx (154002), Homebase (153076), Deputy (167811).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-05-16 | Added In-House Health and M7 Health sections (VC-funded AI nurse-scheduling startups). In-House Health: no G2 listing, no Capterra listing, zero third-party reviews (verified 2026-05-16). M7 Health: Capterra listing confirmed (product ID 10037829) but 0.0/5 with 0 reviews, no accessible G2 listing, zero third-party reviews (verified 2026-05-16). Both: no usable verbatim quotes, neutral product-page framing required per checklist L66. Positioning and vendor stat claims captured verbatim from own sites and public press.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-05-16 | Secondary source pass (beyond G2/Capterra) for In-House Health + M7. Checked Software Advice, GetApp, Gartner Peer Insights, Apple App Store, Google Play, Reddit, LinkedIn, Product Hunt. In-House Health: iOS/Android apps exist (rating not retrievable, flagged for re-check); named PR quote (Kerridge, Chicago VA, via Fierce). M7: no consumer app; named partnership-PR quotes (Trainor/Ochsner, Jay/ScionHealth) on customer newsrooms. No independent third-party reviews found anywhere. Neutral product-page framing confirmed to stand for both.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 2026-05-17 | Added symplr Smart Square section (formerly Avantas Smart Square; acquired by symplr from AMN Healthcare 2025-07-02, $75M). Verified verbatim: Hanna N., Wanda C., Stephanie T. (Smart Square, Capterra p/275941, 4.6/5, 19 reviews); Elisabeth C. (symplr Workforce, Capterra p/241148, 4.1/5, 13 reviews). G2 standalone Smart Square rating not retrievable (G2 blocks automated fetch); symplr brand aggregate 4.3/5 (356) noted, flagged for manual re-check. KLAS profile subscriber-gated. No CAH/rural reference customers; neutral product-page framing per checklist L66.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-08-12 | Added Microsoft 365 Copilot + Teams Shifts section for the Copilot post. Page-verified Copilot's actual headline ("AI built for work") and Work IQ description; recorded that "productivity companion" appears NOWHERE on the page after a pre-publish review caught our draft attributing it as a quasi-quote. Recorded the CRITICAL framing rule: Copilot grounds on tenant data via Work IQ, so "no access to your roster" is false — limitations must be framed as ENFORCEMENT gaps, not access gaps. Added Teams Shifts (included with Teams; clock in/out, time off, swaps, open shifts; no healthcare compliance/overtime/credential claims) because it is the honest answer to "can we use what we already pay for". | Claude |
| 2026-08-19 | M7 Health Capterra listing re-verified live via Playwright: still `Based on 0 user reviews`. Ratings row date advanced from 2026-05-16. Used in the `m7-health-alternatives` comparison table, which now carries real ratings for ShiftWizard (4.3/405 G2, 4.4/723 Capterra) and Aladtec (4.5/94 G2, 4.6/17 Capterra) instead of yes/no. |
| 2026-08-10 | First full competitor-watch run (new `npm run competitor-watch`, 17 pages baselined). Added August update blocks to M7 Health and In-House Health. M7: homepage category label changed to "The AI-powered workforce operations platform for healthcare"; new `/roi-calculator` (bed-count sizing) and `/implementation` (four-week rollout, "IT team's role is minimal"); customer wall expanded to ~17 additional small rural/community hospitals via Lifepoint/ScionHealth (bed counts UNVERIFIED — the no-standalone-CAH-customer line still stands); SEO footprint is 24-of-25 branded/Ochsner navigational; 101 referring domains are job boards + VCs + aggregators with 47 on the bare homepage and one backlink on their best content page. In-House Health: homepage rewritten to "Restore Sustainability to Nursing" with four vendor metrics ($270K/unit/yr, 5.5H/user/wk, 31%, 4 weeks), `/skilled-nursing` segment page added, ~35-post content library + `/case-studies/the-center-at-lowry`, most-cited modern rival in the 2026-08-09 LLM autopsy; "$15M raised" secondary figure UNVERIFIED, do not cite. Neither publishes pricing (both `/pricing` URLs 404, now held as sentinels). Full analysis: `docs/seo/competitor-intel-2026-08.md`. | Claude |
| 2026-08-09 | ShiftWizard G2 Pricing Insights PAGE-VERIFIED via founder screenshot: Time to Implement 3 months, ROI 3 months, avg discount 8% (G2: averages from real user reviews); G2 rating 4.3/5, 405 reviews. Review-mining verification sweep now 5/5 COMPLETE — topics 1 and 2 of next-15 fully armed. | Founder + Claude |
| 2026-08-09 | PAGE-VERIFIED 4 of the 5 review-mining quote candidates via Playwright (real-browser pass beat the HTTP 403s): NurseGrid "Please Bring back the mobile app" = Nika S., Inpatient Director, Jun 17 2024 (same reviewer as the Android quote, name now known); QGenda pricing + hidden-costs + talk-to-3-people support quotes = Wilmer R., Practice Administrator, Mar 19 2026; ShiftWizard "website is slow and takes forever" = Jacob G., RN, Jul 18 2024, 1-star "Terrible system"; Deputy 12-month lock-in ($57/$572) = "Paul", AU, Trustpilot Apr 8 2026 + aggregate 2.8/5, 124 reviews, 24% 1-star. REMAINING: G2 ShiftWizard implementation-time field — G2 hard-blocks by device fingerprint; founder to open g2.com/products/shiftwizard/reviews manually. | Claude |
| 2026-08-25 | CHARGE-SCHEDULING RESEARCH PASS, PART 2 (NurseGrid, SmartLinx, Aladtec, QGenda). Same five-question method. THREE FINDINGS THAT CORRECT STANDING ERRORS: (1) NurseGrid Manager PUBLISHES pricing, `\ per month, per staff member`, and names critical access hospitals in its own positioning — a draft said `Contact for pricing` and that is wrong; (2) NurseGrid DOES document pre-publish coverage alerting (red cell + assigned/needed fraction on the `Balancing and Publishing a Draft Schedule` screen) — a draft asserted the opposite, and the true narrower point is that the requirement is per POSITION, not per charge qualification; (3) aladtec.com now 308s to tcpsoftware.com and the live Aladtec pages carry NO healthcare positioning at all (fire/EMS/law enforcement/corrections only), which upgrades the old reviewer-skew caveat to a vendor-own-copy fact, and blog.aladtec.com is retired so its old posts are uncitable. EVIDENCE ASYMMETRY, must be stated in any comparison: only NurseGrid has a public help center; QGenda's is login-gated and SmartLinx/Aladtec have none, so silence for those three is missing DOCUMENTATION, never a proven missing feature. Also recorded: SmartLinx's own nav has no hospital category; QGenda's gap detection is INTRADAY not pre-publish, and its equity mechanism is stated only on the provider page. Environment note: the Playwright browser on this machine injected unrelated redirects (tcpsoftware landed on deputy.com), so verify the resulting URL and page title before trusting a browser navigation. | Claude |
| 2026-08-25 | CHARGE-SCHEDULING RESEARCH PASS (original product-page research, vendor-owned domains only) for the best-charge-nurse-scheduling-software rebuild. Root cause: an audit found the dossier held ZERO charge-nurse data for ANY vendor, while the draft asserted ~40 charge capability/absence claims about 7 competitors. Added a five-question capability block (role designation / pre-publish coverage alert / equity over time / callout ranking by qualification / positioning) to Deputy, UKG and a NEW full OnShift section. Every answer tagged DOCUMENTED (verbatim + URL) or NOT DOCUMENTED; the approved prose wording for the latter is `not documented on product pages as of 2026-08-25`, NEVER `does not have`. Corrections made: UKG customer count now `more than 3,500 hospitals and 10,000 post acute care facilities` (was `3,500 healthcare organizations in the US`, and a draft had further mangled it into `3,000-employee health systems`); OnShift naming tightened to the vendor's own `OnShift, a ShiftKey brand`. New attribution traps recorded: Deputy's certification-filtering line is a CUSTOMER TESTIMONIAL not feature copy; UKG's EZCall equity lines sit in generic best-practice FAQ answers, not product description. ukg.com 403s WebFetch, browser pass used per the standing rule. | Claude |
| 2026-08-06 | OnShift ownership RESOLVED for best-nurse-scheduling-app publish: ShiftKey acquired OnShift (2022 investment, full integration July 2023, shiftkey.com news + Mergr/PitchBook cross-check). Approved: "now part of ShiftKey"; the draft had claimed "now part of Workday" (wrong, removed). | Claude |
| 2026-07-15 | Re-verified 7 vendors' ratings for the best-per-diem-nurse-scheduling-software post (Capterra page-verified, G2 search-indicated). Aladtec Capterra 4.6/17 (ID 248403) / G2 4.5/94; NurseGrid Capterra 4.2/13 (ID 254829) / G2 4.6/5; SmartLinx Capterra 4.5/6 (ID 154002) / G2 3.8/11; QGenda Capterra 4.2/68 (ID 90628) / G2 4.6/164; OnShift Capterra 3.9/14 (ID 122212) / G2 4.5/40; Deputy Capterra 4.6/773 (ID 167811) / G2 4.6/666; UKG Pro Capterra 4.3/727 (ID 480) / G2 4.3/2,167. Existing sections (Aladtec, NurseGrid, QGenda, Deputy) updated inline; SmartLinx/OnShift/UKG used in-post with verbatim quotes from their Capterra pages (SmartLinx Daniel C.; UKG Swaminathan S.; OnShift ratings-only, no dossier quote) — full standalone sections for those three are a TODO. G2 counts approximate (403 on fetch); watch seller-aggregate vs product-page figures (Aladtec/UKG). |
| 2026-07-15 | Refreshed Homebase ratings (dossier had tipped to 61 days). Capterra page-verified 4.6/5, 1,151 reviews (was 1,147; rating unchanged) via live product-page fetch. G2 could not be page-verified (403 on all g2.com fetches); its public listing now shows 539 reviews (title-confirmed) and a 4.6/5 rating (search summary), up from the 2026-04-30 page reading of 4.4/5 (271) — flagged as search-indicated in the section. Bumped dossierVerifiedDate in competitors.json to 2026-07-15. The two Amber B. + Angela P. Capterra quotes carried forward from the 2026-05-15 verbatim check (Capterra reviews persist; not re-fetched from pagination). |
| 2026-06-06 | Added AMiON (Amion) and ShiftWorx (healthcare, shiftworx.io) sections from the 2026-06-05 DataForSEO LLM-citation gap pull. AMiON: Doximity-owned (acq. from Spiral Software 2022) enterprise physician on-call scheduling; Capterra ID 9064 (slug "OnCall"), 5.0/1 review; no G2; App Store id481079171, 4.4/~5.6K; 1 verbatim Capterra review (Christopher G.); App Store review bodies truncated, titles only confirmed. ShiftWorx: HARD name collision with FreePoint Technologies manufacturing product (which owns all directory listings incl. Capterra p/188388); healthcare shiftworx.io has ZERO third-party reviews, post-acute/LTC focus, no hospital/CAH language, neutral framing only. Research on ScheduleAnywhere, ScheduleForward, Shiftable, EasyShifts was attempted same day but interrupted by a session limit — still pending.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-06-06 | Re-verification pass (Playwright/web). EasyShifts: confirmed exact Capterra dates for all 3 quotes (Jenafer J. 2024-01-16; Johanna Y. 2025-09-04; Cindee A. 2025-10-08, all Capterra ID 228499) — quotes now publish-ready; corrected Cindee A. source from GetApp to Capterra and expanded her con verbatim. ScheduleForward: site still 502 to direct fetch; removed unconfirmable founder names (Tom Smallwood/Scott Lowry); "$9/user/mo" and "1,000+ teams" flagged snippet-only/unconfirmable; still zero third-party listings. Shiftable: site is LIVE again (Vercel error cleared), now positions as "AI Nurse Scheduling for Healthcare Facilities"; pricing unconfirmable, do not use Wayback $29/mo; still zero third-party listings. Separately, CFR cites for the CMS-compliance blog post were Playwright-verified against eCFR: 30-min rule is §485.618(d) emergency-care practitioner (not §485.635); RN/CNS/LPN on duty is §485.631(a)(5).                                                                                                                                                                                                                                                                                                               |
| 2026-06-06 | Completed the remaining 4 from the LLM-citation gap pull. ScheduleAnywhere: now TCP-owned (acq. from Atlas Business Solutions), Capterra 4.6/61 (ID 134921), GetApp 4.6/61, G2 4.3/13 (snippet only, 403-blocked, verify); 3 verbatim RN reviewer quotes; healthcare focus + vendor credential-tracking claim, no CMS/FLSA/CAH docs; Basic from $25/user/mo. ScheduleForward: real ED-origin AI scheduler, vendor site 502 (snippet-sourced only), ZERO third-party listings/reviews anywhere, no CAH/CMS/FLSA docs, ED pricing "$9/user/mo" vendor claim — neutral framing only. Shiftable (shiftable.app by Plain Potato): generic horizontal AI scheduler, live site DOWN (Vercel), Wayback 2025-08-20 sourced, ZERO third-party reviews, vendor testimonials use placeholder employers, no CAH/CMS/FLSA/HIPAA, $29/mo — neutral framing only. EasyShifts (easyshifts.com, RN-founded 2008, SOC 2 Type II): Capterra 4.6/60 (ID 228499; older 241775 exists, do not cite), GetApp 4.6/60 same pool, G2 403/unconfirmed; verbatim quotes captured but DATES must be re-verified before publishing; general hospital + senior-living focus, no CAH/CMS/FLSA/credential docs; pricing conflict (official "Contact us" vs third-party ~$2.99–3.99/user/mo), 90-day trial. |
| 2026-06-12 | Added CronShift (cronshift.com, healthcare WFM platform): no G2, no Capterra, zero third-party reviews anywhere; site metrics are vendor claims; no CAH/rural docs; neutral product-page framing required. Added AI-visibility notes to M7 Health + CronShift: ChatGPT now ranks M7 FIRST for _best nurse scheduling software for critical access hospitals_ (citing recently published M7 CAH guidance) with CronShift also recommended and cited — the formerly open AEO lane (Jun 5 gap pull) is now contested. M7 = most direct AEO competitor.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-07-01 | Rebuilt the UKG (Kronos) section with live-verified data (was ratings-untracked, zero quotes). Verified verbatim on Capterra UKG Pro (p/480, 4.3/5, 726 reviews): Felicia W. (reporting "very complicated if not impossible"), Swaminathan S. ("complex for new users"), Patricia K. ("difficult to use and not user friendly"), Jessica J. (mobile app missing features) — all HR/payroll/ops roles, NOT nurses; flagged for "admin power-user" framing only. Captured UKG Ready (p/198579, 4.2/5, 1,143) + minor "system issues/bugs" note (Mayted B., Hospital & Health Care). Recorded Kronos Workforce Central end-of-life (on-prem Mar 31 2027; KPC Dec 31 2025; Healthcare IT Leaders + RSM sources). KEY finding: "Kronos is garbage" has NO attributable r/nursing source; allnurses/G2/TrustRadius nurse threads all 403-blocked (snippet-only, unverified). No independent CAH reviews of UKG exist. Used to pivot kronos-nurse-scheduling-problems-small-hospitals.md from unsourced "what nurses say" sentiment to a factual "built for enterprises, not CAHs" angle (still draft:true).                                                                                                                                                                    |
| 2026-07-06 | Added YouShift (you-shift.com, YC W25 physician-group AI scheduler): no G2/Capterra/Trustpilot/Product Hunt listings, App Store rating reset — zero third-party reviews, neutral framing only. Solver undisclosed ("optimization algorithms + agentic AI" marketing only); points-based preference system directional-not-quotable (site is unfetchable SPA); "$49/mo" is an unreliable third-party figure, do not cite; physician not nurse focus, no CAH/rural docs; flagged fan-clone youshift.vercel.app as a citation trap. |
| 2026-07-06 | M7 Health deep tech/GTM pass: solver undisclosed everywhere (job req frames AI/ML as to-build; turnover feature = baseline-deviation rules); AI copy outcome-framed only; no native mobile app (store-searched, absent); $10M Series A 2025-07 (Threshold), Ochsner 47-hospital rollout 2026-02; ALL named customers are systems — zero named CAH customers/case studies; CAH authority post (2026-04-01, ChatGPT-cited) is proof-free positioning. Full profile appended to M7 section. |
| 2026-07-12 | YouShift Playwright site pass (SPA rendered): agents "early access" (verbatim), enterprise pricing unpublished (verbatim FAQ), "hundreds to thousands of clinicians" scale, NEW managed-service option ("our team manages your scheduling end-to-end"), time tracking shipped, points system ABSENT from current site (downgrade to legacy claim). Also fetched ARISE bibliography appendix — primary citations verified into facts-dossier. |
| 2026-09-01 | Monthly `competitor-watch` run, 14 of 17 watched pages moved. **YouShift homepage rewritten onto our two core messages.** H1 verbatim before: `The Operating System for Healthcare Workforce`; after: `Stop managing your healthcare teams in spreadsheets`. Description before: `AI-powered scheduling, staffing optimization, and workforce intelligence — all in one platform.`; after: `YouShift connects scheduling, time off, time tracking, payroll, and workforce forecasting for healthcare teams, with AI agents helping coordinate the work.` The whole H2 set was replaced, and two of the new ones matter: `Let us build your next schedule.` and `Connected to EHR, payroll, credentialing, and licensing.` All three CTAs were REMOVED (`Schedule a demo`, `Schedule a Demo`, `Start Free Trial` → empty). Body grew 1,320 → 1,680 words. Read it correctly: the done-for-you angle is NOT new — the 2026-07-12 pass already recorded `our team manages your scheduling end-to-end` on an inner page. What is new is that it has been promoted to the homepage and paired with an Excel-replacement H1, so the message a first-time visitor sees is now the same message as ours. They still publish no price. Their integration H2 is a claim on their own page, NOT verified capability; never cite it as fact. **Aladtec sharpened AWAY from healthcare, which is the useful half.** H1 before: `Automate public safety scheduling for hometown heroes`; after: `Public safety scheduling software built for 24/7 agencies`. Description now names the verticals outright: `Aladtec simplifies 24/7 public safety scheduling for fire, EMS, and law enforcement agencies. Cover every shift and stay audit-ready.` This upgrades the 2026-08-25 finding (live pages carry no healthcare positioning) from an observation to the vendor's own headline. Anywhere we present Aladtec as a healthcare option needs re-reading against this. SmartLinx swapped one customer-story H2; qgenda/shiftwizard/nursegrid moved body text only. Sitemap diff same run: QGenda published 8 new URLs, all enterprise/ambulatory; aladtec.com 403s; shiftwizard.com serves no XML sitemap; smartlinx/onshift/nursegrid unchanged. Pricing sentinels `m7health.com/pricing` and `inhouse.health/pricing` both still 404 — nobody has published a price. | Claude |
| 2026-09-05 | ShiftWizard Capterra re-verification pass via Playwright (p/178376, default order, pages 1 to 8 walked). Header still 4.4 (723), page stamped "Last updated August 20th, 2026". RELOCATED verbatim: Melissa R. (page 4), Michalina W. (page 6), Erika A. (page 3, previously unconfirmed since 2026-08-14). RELOCATED with truncation caveats: Jennifer C. (page 2; live sentence continues "...fantastic to use for Hospital/clinic use!") and Amanda M. (page 1; live sentence continues "...as a code VS the shift type."). Both quotes now carry an ellipsis-not-period instruction. NOT RELOCATED: Jacob G. (1-star, not on pages 1 to 8; `?rating=1` URL filter ignored by the site); his 2026-08-09 page-verification is still inside the 60-day window. | Claude |
| 2026-09-08 | NurseGrid re-verification for the capability-question post (what-is-nursegrid-manager). Manager page pricing, 250-staff positioning and the manager-to-app workflow line re-confirmed verbatim; NEW: nurse app "100% free" quote and the nurse-app feature list added; help center last-updated date re-confirmed, topic pages are login-gated to fetchers (cite landing URL + topic name). Corrected two live posts: best-nurse-scheduling-app said "Contact for pricing" for NurseGrid Manager (now the published $5 line); nursegrid-alternatives carried a stale "3 drafts delivered in 48 hrs" cell. | Claude |
| 2026-09-09 | ShiftWizard and QGenda re-verification for the three-way comparison post. NEW: shiftwizard.com 301-redirects to HealthStream (reproduced by direct request); HealthStream page positioning, the four buyer roles, the "only ... certified Workday integration" claim and four named customers recorded verbatim; the undated "500+ hospital facilities" figure flagged as unsourced and quarantined; "designed by nurses" recorded as a REVIEWER line, not vendor copy. QGenda: homepage scale claims recorded; the full six-segment "Who We Serve" list recorded with a warning against quoting a partial list; an unverified 1,200-customers/5,000-hospitals claim quarantined. | Claude |
| 2026-09-12 | QGenda public-schedule exposure (Inquirer, 2026-08-31) recorded in the QGenda section: what was reported, the named systems, that NO patient data was involved, that it was a configuration problem rather than an intrusion, and the approved vendor-neutral framing with the reason attack framing is off-limits (founder ruling on login security as product-mode only). | Claude |
| 2026-09-15 | Publishing `scheduling-software-vendor-acquisition-support` (Topic 20) surfaced a fabricated-content near-miss: the draft (written pre-session) claimed TCP Software acquired Aladtec in "2019" and quoted "multiple Capterra reviewers" saying support declined after the acquisition. Neither checked out. Page-verified via TCP's own BusinessWire press release: the real date is **October 21, 2021**. Direct Capterra fetch found no support-decline review at all; current sentiment is positive (4.6/5, most recent verified quote Aug 2025 praises support). Corrected the acquisition date in this dossier's Aladtec entry and in two live posts (`aladtec-vs-managed-service`, `tcp-scheduling-software-vs-managed-service`) that had inherited "2019" from the same draft during cross-linking. Rewrote the draft's case study around the dossier's already-verified, checkable fact instead: Aladtec's post-acquisition positioning dropped healthcare entirely (2026-08-25 and 2026-09-01 findings above), which is real and citable, unlike the support-decline claim. | Claude |
