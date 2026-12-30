# Listings update guide (two-offer launch)

**Status:** started 2026-12-30. The ready-to-paste text is finished after /product is live. Then the
founder and Claude open every listing in one sitting, check each against this guide, fix what is wrong,
and log it. Until /product is live, fix only the facts that are wrong whichever offer a listing names
(marked "fix now" below).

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
| Description | "...validation by a scheduling team...", "post-ready schedules in PDF and Excel", "Implementation is completed in two weeks", "staff access is not required" | Describes the service, next to the $10 app price | App description (paste text to come) plus the line about the service | After launch |
| "What's included" bullets (US pricing box) | "Compliant, post-ready schedule delivered every cycle", "staff do not need to create accounts or download software", "Schedule delivered as PDF and Excel files", "Month-to-month subscription with the option to walk away if no real scheduling time is saved" | All service features, under the app price | App bullets (paste text to come) | After launch |
| Starting price | $10 per user per month | Correct for the app | Keep; add the annual price ($100 per user per year) if the form allows | After launch |
| Free trial / free version | Not available / not included | Correct | Keep | n/a |
| Screenshots | The old /product hero with "21 automated rule checks" | The count is 23 now | New screenshots of the live /product page | After launch |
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
| 4 | SaaSHub (our only followed directory link) | App price, service text | "credential matching", "three scored draft options", "Nothing for nurses to log into", "Free trial", "Platforms Windows" | App text plus the service line; platform Web; remove the free trial tag; "Official pricing" link to /product; "Visit website" stays on the homepage |
| 5 | G2 seller profile | Unknown | An AI summary read it as an "appointment-booking vendor" | Company text; category Nurse Scheduling; no review requests |
| 6 | Crunchbase | Company | Not readable automatically | Company text; website = homepage |
| 7 | LinkedIn company page | Company | Not checked | Company text in About; tagline "AI-native nurse scheduling for Texas Critical Access Hospitals" |
| 8 | Wellfound | Company, labelled as the service | "SimplescheduleAI"; "AI-powered nurse scheduling managed service" | Fix the spelling; company one-liner without "managed service" |
| 9 | BuildVoyage | App | "22 automated rule checks" | 23 (14 safety, 9 fairness); add the service line |
| 10 | F6S | Company (unverified) | Location "Texas City, TX" | Company text; location Covina, CA |
| 11 | SoftwareSuggest, Exafol, ebool | App | Not found or unverified | Check when live |
| 12 | ITQlick, TopBestAlternatives, Elion, SoftwareWorld, TechnologyCounter | App (assumed) | Old copy: "22 automated rule checks", "three scored draft options", "Nurses need no accounts" | Check each; app text plus the service line where editable |
| 13 | Product Hunt | Maker profile only | Launch deferred | At launch: app text, link /product |
| keep | SourceForge, Slashdot, AlternativeTo | Service | n/a | Keep as they are |
| 14 | GoodFirms | Service with pilot | Offers a 2-month free pilot | Change to the 30-day free pilot, counted from the first schedule |

## To finish after launch

1. The paste blocks: app short description (about 160 characters), long description, "what's included"
   bullets, the company block, the service line.
2. Update the paste sources first: `docs/seo/outreach/tier0-submission-kit.md`,
   `docs/seo/outreach/sprint-directory-kit-2026-11.md`, `docs/seo/directory-listing-sheet.md`.
3. The sweep: open every listing in one sitting, fix, log, then add each fixed listing to `sameAs`.
