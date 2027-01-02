# Listings update guide (two-offer launch)

**Status:** /product went live on 2026-12-30 (commit 34deea03) and the paste blocks below are
written. Next: the founder and Claude open every listing in one sitting, check each against this
guide, fix what is wrong, and log it. This guide is the single source for listing copy; the older
kits (`outreach/tier0-submission-kit.md`, `outreach/sprint-directory-kit-2026-11.md`,
`directory-listing-sheet.md`) point here. **What is wrong on each live listing today (logo, screenshots,
every field), checked 2026-12-31: `listings-audit-2026-12-31.md`.** Work from that list in its order.

## The rule for every listing

- One offer per listing, with that offer's own price, plus one line about the other offer.
- **App listings** price line: "$10 per user per month, or $100 per user per year. Every nurse on the
  active roster is a user; managers are free. No setup fees." No user cap, no minimum, never "unlimited".
- **Line about the service** on app listings (no price in it, so a price box never shows $1,000 next to
  $10): "Prefer our team to build and check every schedule for you? SimpleScheduleAI also runs nurse
  scheduling as a service, priced per hospital."
- **Free start** (founder 2026-12-30): app listings add "30-day free trial, counted from go-live. No card
  needed." Where a listing has a free-trial field, tick it. Service and company copy: "30-day free pilot,
  counted from your first schedule." Never any other length.
- **Company profiles** (LinkedIn, Crunchbase, G2 seller page): name both offers; Texas Critical Access
  Hospitals as the focus, not a limit.
- Website field: /product for app listings, once /product is live; the homepage for company profiles.
- Keep as they are (founder 2026-12-24): SourceForge (and Slashdot), AlternativeTo. GoodFirms keeps its
  service listing, but its pilot changes from 2 months to 30 days (founder 2026-12-30: "30 days everywhere").
- After each fix: log it in `docs/seo/backlink-ledger.md`; then the listing can go into the site's
  `sameAs` markup.

## Capterra (checked in the founder's Chrome, 2026-12-30)

**One product, not two.** The India listing (capterra.in, id 1108519) shows exactly the same
description and $10 per user price as the US listing (capterra.com/p/10053102). Capterra shows one
product record on its regional sites, so the India page cannot become a separate service listing.
Editing the product in the Gartner vendor account (the same login covers Capterra, GetApp and Software
Advice) updates both. Ask Gartner support only if the India page still shows the old text a few weeks
after the edit.

What both pages showed on 2026-12-30:

| Field | Shows now | Problem | Fix | When |
| --- | --- | --- | --- | --- |
| Company country (capterra.in "Local product" badge with the Indian flag) | India | Capterra treats the company as Indian | United States, with the Covina, CA business address | Fix now |
| Deployment | "Cloud-based", "On-premise" (US: "Hosted" and "On-Premise Deployment") | Not true: it runs in the browser only | Cloud / web only | Fix now |
| Support | "Phone Support 24/7 (Live rep)"; US also lists chat, in-person training, webinars | We do not offer 24/7 live phone support | Email and help desk, phone in business hours, knowledge base, live online training, documentation. Untick 24/7, chat, in person, webinars unless they are real | Fix now |
| Typical users (US) | Freelancers, small businesses, mid-size businesses, enterprises | Not our customers | Small businesses only | Fix now |
| Vendor name | "SimplescheduleAI" | Wrong capitals | "SimpleScheduleAI" | Fix now |
| Description | "...validation by a scheduling team...", "post-ready schedules in PDF and Excel", "Implementation is completed in two weeks", "staff access is not required" | Describes the service, next to the $10 app price | App long description from the paste blocks (it carries the service line) | Now |
| "What's included" bullets (US pricing box) | "Compliant, post-ready schedule delivered every cycle", "staff do not need to create accounts or download software", "Schedule delivered as PDF and Excel files", "Month-to-month subscription with the option to walk away if no real scheduling time is saved" | All service features, under the app price | The app "What's included" bullets from the paste blocks | Now |
| Starting price | $10 per user per month | Correct for the app | Keep; add the annual price ($100 per user per year) if the form allows | Now |
| Free trial / free version | Not available / not included | Out of date since 2026-12-30: the app has a 30-day free trial | Free trial: yes, 30 days. Free version: no | Now |
| Screenshots | The old /product hero with "21 automated rule checks" | The count is 23 now | New screenshots of the live /product page | Now |
| Features (US) | Includes "Shift Swapping", "Time Off Requests" | True for the app (nurse portal) | Keep | n/a |
| AI summary (US) | "runs in the cloud, on the web and on Windows" | Capterra writes it from the fields; Windows is not true | Fixes itself once deployment says cloud / web only | Fix now (via deployment) |

## The other listings (from the audit, to check in the sweep)

Source: `docs/seo/two-offer-audit-2026-12-30.md` section 6. Quotes there date from 2026-12-24 and
2026-12-30 and were not all re-checked.

| Order | Listing | Offer today | Known problems | Plan |
| --- | --- | --- | --- | --- |
| 1 | Capterra (US and India, one record) | App price, service text | See the Capterra section | Above |
| 2 | GetApp | App price, service text | A search summary says it shows $1,000 to $1,500 (not confirmed; GetApp blocks automatic reading); kit text says "Thursday 3pm delivery", "multiple drafts", a log "with attribution" | Same Gartner login; same app text as Capterra; one price |
| 3 | Software Advice | Unknown | Not readable automatically | Same Gartner login; check by eye |
| 4 | SaaSHub (our only followed directory link) | App price, service text | "credential matching", "three scored draft options", "Nothing for nurses to log into", "Platforms Windows" | App text plus the service line; platform Web; keep the free trial tag (true since 2026-12-30, 30 days); "Official pricing" link to /product; "Visit website" stays on the homepage |
| 5 | G2 seller profile | Unknown | An AI summary read it as an "appointment-booking vendor" | Company text; category Nurse Scheduling; no review requests |
| 6 | Crunchbase | Company | Not readable automatically | Company text; website = homepage |
| 7 | LinkedIn company page | Company | Not checked | Company text in About; tagline "AI-native nurse scheduling for Texas Critical Access Hospitals" |
| 8 | Wellfound | Company, labelled as the service | "SimplescheduleAI"; "AI-powered nurse scheduling managed service" | Fix the spelling; company one-liner without "managed service" (stale-ok: quotes the live listing) |
| 9 | BuildVoyage | App | "22 automated rule checks" | 23 (14 safety, 9 fairness); add the service line (stale-ok: quotes the live listing) |
| 10 | F6S | Company (unverified) | Location "Texas City, TX" | Company text; location Covina, CA |
| 11 | SoftwareSuggest, Exafol, ebool | App | Submitted 2026-11-17, not published on 2026-12-31 | Check against the app blocks when live |
| 12 | ITQlick, TopBestAlternatives, Elion, TechnologyCounter (SoftwareWorld unreadable, $99) | None | Never submitted: no page on 2026-12-31 | New submission only, with the app blocks |
| 13 | Product Hunt | Maker profile only | Launch deferred | At launch: app text, link /product |
| keep | SourceForge, Slashdot, AlternativeTo | Service | n/a | Keep as they are |
| 14 | GoodFirms | Service with pilot | Offers a 2-month free pilot | Change to the 30-day free pilot, counted from the first schedule |

## Paste blocks (written 2026-12-30, after /product went live)

Checked against the live /product, /pricing and /how-it-works copy and the founder rulings of
2026-12-30 (no roster cap, Texas as focus, managers free, 30-day free start). Character counts
include spaces. Use the app blocks on software directories, the service block only on the
listings that already list the service (GoodFirms, SourceForge), and the company block on
company profiles.

### App listings (software directories)

- **Product name:** SimpleScheduleAI
- **Website / product URL:** https://simplescheduleai.com/product
- **Demo field:** interactive demo, no signup: https://simplescheduleai.com/simulator ("interactive
  demo", never "live demo")
- **Free trial field:** Yes, 30 days. No card needed.
- **Category:** Nurse Scheduling (secondary: Medical Staff Scheduling, Employee Scheduling)
- **Deployment / platform:** Cloud, web browser. Not on-premise, not Windows, no mobile app to
  install (nurses use a portal in their phone's browser).
- **Typical customers:** small businesses only.
- **Short description (80 characters):**
  AI nurse scheduling software for small and rural hospitals. Runs in the browser.
- **Summary (159 characters):**
  AI-native nurse scheduling software for small hospitals. Builds a fair schedule, checks 23 rules,
  ranks callout cover. $10 per user a month, 30-day free trial.
- **Tagline:** AI-native nurse scheduling software, built for Critical Access Hospitals.
- **Medium description (296 characters):**
  SimpleScheduleAI is AI-native nurse scheduling software your own team runs. It builds a fair
  schedule, checks it against 23 rules, ranks callout replacements and tracks the 40-hour weekly
  FLSA overtime threshold. Your manager approves it. $10 per user per month, managers free, 30-day
  free trial.
- **Long description:**

  > SimpleScheduleAI is AI-native nurse scheduling software that a hospital runs in-house. It is
  > designed for Critical Access Hospitals and other small hospitals. Our focus is Texas; hospitals
  > in other states are welcome, though we have not built in other states' staffing laws. There
  > is no roster minimum or cap.
  >
  > You start from the staff Excel you already keep. The AI builds a fair schedule as your draft,
  > working from coverage and skill mix, competency levels for ICU and ER shifts, charge coverage,
  > rest between shifts, weekends and holidays, and the 40-hour weekly FLSA overtime threshold. Every
  > draft is checked against 23 rules, 14 for safety and 9 for fairness. When a cheaper schedule is
  > possible without covering less, it also shows a Cost option and what that option would change.
  > Your manager chooses, approves and exports the schedule to Excel.
  >
  > When a nurse calls out, log the callout and the app ranks up to 3 eligible replacements, with
  > reasons. Nurses without overtime come first and agency comes last. You make
  > the call; the app never calls or texts nurses. Schedule edits are kept in a change log.
  >
  > Nurses get a portal in their phone's browser, with nothing to download. They see their schedule,
  > ask for leave or a swap, and put their names forward for open shifts. The manager approves each
  > request. It runs on 12-hour day and night shifts, with nothing to install and no integration
  > project. You are live in about four weeks, with a guided setup session where we map your unit
  > rules with you.
  >
  > $10 per user per month, or $100 per user per year. Every nurse on the active roster is a user;
  > managers are free. No setup fees. The first 30 days after go-live are a free trial, and no card
  > is needed.
  >
  > Prefer our team to build and check every schedule for you? SimpleScheduleAI also runs nurse
  > scheduling as a service, priced per hospital.
  >
  > SimpleScheduleAI is on sale, with no customers or results to cite yet. You can try a
  > public interactive demo with no signup.

- **"What's included" bullets (Capterra and GetApp pricing box):**
  - A fair schedule draft every cycle, plus a Cost option when it saves money
  - 23 automated rule checks on every draft (14 safety, 9 fairness)
  - Callout shortlist of up to 3 eligible replacements, agency last
  - Nurse portal in the phone's browser: schedule, leave, swaps, open shifts
  - Excel in and out, nothing to install
  - Guided setup session, live in about four weeks
  - Managers free; 30-day free trial, no card needed
- **Features (name: description):**
  - AI Schedule Generation: a fair schedule as your draft each cycle, plus a Cost option when it
    saves money without covering less.
  - 23 Automated Rule Checks: 14 for safety and 9 for fairness, run on every draft.
  - Competency and Charge Checks: ICU and ER shifts check each nurse's competency level, and charge
    slots go only to charge-qualified nurses.
  - Ranked Callout Coverage: log a callout and get up to 3 eligible replacements with reasons, no
    overtime first and agency last. A person makes the call.
  - FLSA Overtime Tracking: tracks each nurse's running hours against the 40-hour weekly FLSA
    overtime threshold.
  - Leave, Swaps and Open Shifts: nurses ask from a phone portal and can put their names forward for
    open shifts; the manager approves or denies.
  - Change Log: a record of schedule edits.
  - Excel In and Out: start from the staff Excel you already keep and export the schedule to Excel.
  - Runs in the Browser: nothing to install, no integration project.
- **Pricing field:** $10 per user per month, or $100 per user per year. Every nurse on the active
  roster is a user; managers are free. No setup fees. 30-day free trial. Check with 35 nurses:
  $350 a month or $3,500 a year.
- **Line about the service:** (inside the long description above) "Prefer our team to build and
  check every schedule for you? SimpleScheduleAI also runs nurse scheduling as a service, priced per
  hospital." No service price on an app listing.

### Service listings (GoodFirms, SourceForge, Slashdot)

> SimpleScheduleAI is an AI-native nurse scheduling service for Critical Access Hospitals, with
> Texas as our focus. Our AI builds your schedule, our scheduling team checks it against 23 rules,
> and your nurse manager approves it. Send us the staff list you keep in Excel: onboarding takes 3
> to 5 business days and the first schedule arrives inside two weeks. When a nurse calls out, we
> send up to 3 ranked replacements, agency last, and your manager makes the call. $1,000 a month
> for up to 20 nurses, $1,500 for 21 to 40. One price per hospital, no setup fees. Every hospital
> starts with a 30-day free pilot, counted from the first schedule. No card, no contract.
>
> Would your team rather run the schedule itself? See the software, $10 per user per month.

Pilot field (GoodFirms): "30-day free pilot, counted from your first schedule. No card, no
contract." (It said 2 months; founder 2026-12-30: 30 days everywhere.)

### Company profiles (LinkedIn, Crunchbase, G2 seller page, Wellfound, F6S)

- **One-liner / tagline (63 characters):** AI-native nurse scheduling for Texas Critical Access
  Hospitals.
- **About:**

  > SimpleScheduleAI makes AI-native nurse scheduling for Critical Access Hospitals, with Texas as
  > our focus; hospitals in other states are welcome, though we have not built in other states'
  > staffing laws. There are two ways to buy. With the scheduling service, our AI builds each
  > schedule, our scheduling team checks it, and your nurse manager approves it, for one flat price
  > per hospital, starting with a 30-day free pilot counted from your first schedule. With the
  > software, your own team runs the same AI engine in the browser for $10 per user per month,
  > managers free, with a 30-day free trial counted from go-live. Every schedule is checked against 23 rules, 14 for safety and 9 for
  > fairness.

- **Website:** https://simplescheduleai.com (the homepage)
- **Location:** Covina, CA, United States (440 N Barranca Ave #3696, Covina, CA 91723). Not Texas
  City and not India.
- **Founded / stage:** early stage: both offers on sale, no customers yet. **Employees:** 1-10. **Founder:** Pradeep Pandey, co-founder.

### Never on any listing

"managed service" as our label; a pilot or trial of any other length; "unlimited users"; "Texas
only" or "not for other states"; credential or licence expiry tracking; "8-and-80"; CMS or PBJ
documents; customer, pilot or outcome claims; "three drafts" or "22 rule checks"; "no per-nurse <!-- stale-ok: list of things never to say -->
fees" on an app listing; em-dashes.

## The sweep (next)

**The working plan for 1 and 2 January 2027, with YouTube, Instagram and the LinkedIn banners
added, is `listings-and-channels-plan-2027-01.md`.**

1. Done 2026-12-30: the paste blocks above; the three older kits now point here.
2. Open every listing in one sitting, in the order of the table, fix it from the paste blocks, and
   log it in `docs/seo/backlink-ledger.md`. Claude can read and check; the founder does every edit
   and sign-in.
3. Then add each fixed listing to the site's `sameAs` markup (`src/layouts/Layout.astro`).
