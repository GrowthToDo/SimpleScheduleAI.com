# Listings audit, 31 December 2026: what is wrong on every listing

Checked on 2026-12-31: the open pages by three agents (curl, WebFetch, the built-in browser), and the
login-walled ones by Claude in the founder's Chrome (GetApp, Software Advice, G2, Crunchbase,
LinkedIn, F6S, SourceForge, GoodFirms, theorg). Every quote below was copied from the live page that
day. The correct copy to paste is in `listings-update-guide.md` (paste blocks); this file only lists
what is wrong and where. This is a dated record, so it quotes old wording on purpose.

## The three problems almost every listing shares

1. **Old logo.** 9 listings show the March 2026 teal grid logo (Gartner's three sites show a blue
   version of it): GetApp, Software Advice, Capterra (same Gartner image), G2, SaaSHub, AlternativeTo,
   BuildVoyage, Wellfound, F6S. Crunchbase and LinkedIn show no logo at all. Only SourceForge and
   Slashdot have the current Route mark. Upload: `docs/brand/logo-square-512.png`.
2. **Old screenshots.** Every screenshot on any listing is from July 2026. Gartner (GetApp, Capterra,
   Software Advice) and SaaSHub carry `docs/seo/outreach/assets/01-product-hero.png` (it says "21 rule
   checks validate it" and "Excel roster in, PDF + Excel out") and the old demo page (`03-simulator.png`,
   with em-dashes and "our scheduling team relies on"). SaaSHub's two files are byte-identical to the
   repo files (MD5 checked). G2, BuildVoyage, AlternativeTo, SourceForge and Slashdot have none. F6S has
   an old demo video titled "Nurse Scheduling in Under a Minute".
3. **Service text under the app price.** GetApp, Software Advice, Capterra and SaaSHub show the $10 per
   user price with a description of the service (a scheduling team checks every draft, PDF delivery,
   no staff accounts). G2, Crunchbase, LinkedIn, F6S and Wellfound describe only the service, most of
   them as a "managed service".

**Before the sweep:** the new screenshots are made (2026-12-31): `docs/seo/outreach/assets/2026-12/`, with a
caption for each in its README. Still to do: a YouTube copy of the current product video
(`public/videos/ssai-product-v4g.mp4`) for listings that take only a video link.

## Fix order and status

| # | Listing | Offer it should show | Logo | Screens | Text | Who can edit |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | LinkedIn company page | Company | none | none | very wrong | Founder (admin) |
| 2 | G2 | App (company page) | old | none | wrong | Founder (admin, signed in) |
| 3 | GetApp | App | old | old | wrong | Gartner vendor login |
| 4 | Software Advice | App | old | old (assumed, same Gartner record) | wrong | Gartner vendor login |
| 5 | Capterra US + 4 old regional copies | App | old | old | wrong | Gartner vendor login |
| 6 | SaaSHub (only followed directory link) | App | old | old | wrong | "Edit" on the page |
| 7 | Crunchbase | Company | none | n/a | wrong | Founder (claimed in July) |
| 8 | F6S | Company | old | old video | wrong | Founder (page says "Claim page") |
| 9 | Wellfound | Company | old | none | wrong | Founder (admin access) |
| 10 | BuildVoyage | App | old | none | small fixes | Emailed manage link |
| 11 | AlternativeTo | Service (kept) | old | none | wrong | "Contribute to this app" |
| 12 | SourceForge + Slashdot | Service (kept) | current | none | gaps | Claim with a SourceForge account |
| 13 | GoodFirms | Service (kept) | ? | ? | ? | Not found publicly: check the vendor login |

Not live, nothing to fix (details at the end): ITQlick, TopBestAlternatives, Elion, TechnologyCounter,
SoftwareSuggest, Exafol, ebool, business-software.com, Foundigy, TheToolBus, Startup Stash, Product
Hunt (no product page), theorg.com. SoftwareWorld could not be read (Cloudflare check).

---

## 1. LinkedIn company page (linkedin.com/company/simplescheduleai)

| Field | Shows now | Fix |
| --- | --- | --- |
| Logo | Grey placeholder, no logo | Route mark |
| Cover image | None | Optional: a brand banner |
| Tagline | "AI-powered nurse scheduling for Critical Access Hospitals- managed, not software" | Company one-liner: "AI-native nurse scheduling for Texas Critical Access Hospitals." |
| Overview | "a managed nurse scheduling service built exclusively for Critical Access Hospitals (CAHs) in Texas" | Company About block (both offers; Texas as focus) |
| Overview | "we generate three draft schedule options (balanced, cost-optimized, and fairness-prioritized)" | Remove: one draft plus a Cost option |
| Overview | "a full audit trail, so you have documentation if a CMS surveyor or HR review asks who worked what shift" | Remove (no CMS claims; the change log does not record who) |
| Overview | "Texas-specific overtime compliance built in" | Remove (the rule is the federal 40-hour FLSA threshold) |
| Overview | "60-day pilot program, no commitment, completely free" | Remove: 30-day free pilot from the first schedule (service) and 30-day free trial from go-live (software) |
| Overview | "We're currently accepting three Texas Critical Access Hospitals into our pilot cohort." | Remove |
| Overview | "No IT involvement, no software to install- Excel is fine" | Keep the idea, fix the dash spacing; the About block covers it |
| Website | https://simplescheduleai.com/ | Correct |
| Location | Not shown on the About tab | Add Covina, CA, United States |
| Industry / size | Hospitals and Health Care, 2-10 employees | Fine (or Software Development) |

## 2. G2 (g2.com/sellers/simple-schedule-ai and /products/simple-schedule-ai)

The founder is signed in as administrator. Profile is "20% Complete" (to do: screenshot, pricing).

| Field | Shows now | Fix |
| --- | --- | --- |
| Name | "Simple Schedule AI" (seller and product) | "SimpleScheduleAI" |
| Logo | Old grid logo (blue) | Route mark |
| Listed as | "Service", category "Healthcare Staffing Services" | Software, category Nurse Scheduling (staffing services means agencies) |
| Description | "a managed nurse scheduling service built for Critical Access Hospitals in Texas" | App long description (G2 product = the software) |
| Description | "without requiring nursing staff to log into any software" | Remove (nurses have a portal on the app) |
| Description | "filtered by credential, availability, and overtime status" | Remove credential; "up to 3 eligible replacements, agency last" |
| Description | "Texas nursing compliance checks" | Remove; "23 rules, 14 for safety and 9 for fairness" |
| Description | "returns a draft schedule for manager review within two weeks" | App: live in about four weeks |
| "What is Simple Schedule AI?" (G2's own summary) | "tools designed to streamline appointment booking and calendar management" | G2 writes it from the description and category; fixes itself after both change |
| Pricing | "Pricing details for this product isn't currently available" | $10 per user per month or $100 per user per year (pricing field) |
| Screenshots | 0 | Upload the new set |
| HQ location | "N/A" | Covina, CA, United States |
| Integrations | 5 shown: CloudSync, DataVault, FlowKit, NexaTools, PulseAPI | We have none. Check "Preview as Buyer": if buyers see them, ask G2 support to remove them |
| Overview by | founder's LinkedIn headline, which names his current employer | Founder's choice; flagged only |

## 3. GetApp (getapp.com/all-software/a/simplescheduleai/)

Readable in Chrome. Last updated "October 2026". Category: Medical Scheduling, Nurse Scheduling.

| Field | Shows now | Fix |
| --- | --- | --- |
| Logo | Old grid logo (blue), Gartner image ab550c3f | Route mark (one upload fixes GetApp, Capterra and Software Advice) |
| Screenshots | "Product hero" (21 rule checks, PDF + Excel out) and the old demo page | New set |
| Description | "a specialized nurse scheduling service ... combines artificial intelligence with human oversight" | App long description |
| Description | "a dedicated scheduling team validates each output" | Remove (service only) |
| Description | "generates multiple draft options scored by coverage adequacy, fairness metrics and cost" | Remove: one draft plus a Cost option |
| Description | "Every Thursday at three in the afternoon the system delivers a post-ready schedule package that includes a formatted PDF" | Remove |
| Description | "a complete audit trail documenting every modification with timestamps and attribution" | Remove (the change log does not record who) |
| Description | "no requirement for staff accounts" | Remove (nurse portal) |
| Description | "Implementation follows a two-week process" | Live in about four weeks |
| Description | "one thousand to one thousand five hundred dollars per month ... with no per-nurse fees" | Remove (service price on an app listing, beside $10 per user) |
| Description | "consumes eight to twelve hours of nurse manager time each week" | Remove unless sourced on the page |
| Price | $10 per user per month | Keep; add $100 per user per year |
| Free trial / free version | Not ticked | Free trial: yes, 30 days. Free version: no |
| Typical customers | Freelancers, Small businesses, Mid size businesses, Large enterprises | Small businesses only |
| Support | Email/Help Desk, Phone Support, 24/7 (Live rep) | Untick 24/7 (Live rep) |
| Regional copies | getapp.ca, getapp.co.uk, getapp.com.au, id 2112943 (blocked to agents) | Same record; check by eye after the edit |

## 4. Software Advice

The two addresses logged in August (`/medical/simplescheduleai-profile/`, `/scheduling/simplescheduleai-profile/`)
now return 404. The live page is https://www.softwareadvice.com/product/560696-SimplescheduleAI/
(on page 3 of the Nurse Scheduling category). Regional copies: softwareadvice.co.uk and .com.au, id 560696.

| Field | Shows now | Fix |
| --- | --- | --- |
| Name in the address | "SimplescheduleAI" | "SimpleScheduleAI" in the vendor account (the page title is already right) |
| Logo | Old grid logo (blue), same Gartner image | Route mark |
| About | "21 automated rule checks validate every draft" | 23 (14 safety, 9 fairness) |
| About | "the system produces three scored draft options" | One draft plus a Cost option |
| About | "credential matching" | Remove |
| About | "a clear record for CMS documentation and survey readiness" | Remove |
| About | "nurses need no accounts and nothing to download" | Nurse portal in the phone's browser, nothing to download |
| About | "You export a post-ready PDF and a full Excel workbook every cycle" | Excel in and out |
| About | "scheduling 15 to 40 nurses" | Remove (no roster cap on the app) |
| Plan includes | "Compliant, post-ready schedule delivered every cycle", "Weekly schedule delivery with audit trail and budget impact information", "staff do not need to create accounts or download software", "Schedule delivered as PDF and Excel files" | App "What's included" bullets |
| Free trial | "Not available" | 30-day free trial |
| Price | $10 per user per month | Keep; add the annual price |
| Features | Includes Shift Swapping, Time Off Requests, Sick Leave Tracking | True for the app; keep |

## 5. Capterra (US product 10053102, plus old product 1108519)

Cloudflare blocked both Claude and the agents today. The text was checked in the founder's Chrome
on 2026-12-30: see the Capterra table in `listings-update-guide.md` (country India, on-premise,
24/7 live phone, all company sizes, misspelt vendor name, service description and bullets, no free
trial, old screenshots, "Windows" in the AI summary). Add to that table:

- **Logo:** the same Gartner image as GetApp, so the old grid logo.
- **Old product 1108519 is still public** on four regional sites, all with "SimplescheduleAI" in the
  address: capterra.in, capterra.co.uk, capterra.ca, capterra.com.au. Ask Gartner support to retire it
  or merge it into 10053102. capterra.de returns 404; the other regional sites could not be read.

## 6. SaaSHub (saashub.com/simplescheduleai)

| Field | Shows now | Fix |
| --- | --- | --- |
| Logo | Old grid logo | Route mark |
| Screenshots | "Product Hero" and "Interactive Demo" (2026-07-29), identical to the July files | New set |
| Founders | "Pradeep Pandey, Gautham" | Founder to confirm |
| Description | "an AI-native nurse scheduling service ... we build and operate it for you" | App long description |
| Description | "credential matching" | Remove |
| Description | "It produces three scored draft options" | One draft plus a Cost option |
| Description | "a post-ready schedule as a PDF and an Excel workbook each cycle" | Excel in and out |
| Description | "a clear record for CMS documentation and survey readiness" | "Schedule edits are kept in a change log." |
| Description | "The service is pre-launch" | "on sale, with no customers or results to cite yet" |
| Features | "three scored draft schedules", "credential match", "CMS documentation and survey readiness" | The 9 paste-block features |
| Q&A | "Nothing for nurses to log into, and no IT project" | Nurse portal, nothing to install |
| Q&A | "currently in Texas", "roughly 15 to 40 nurses" | Texas as focus; no roster cap |
| Q&A | "enforces coverage, credentialing, and FLSA overtime limits" | Remove credentialing |
| Q&A | "gives you AI-generated schedule draft" | Grammar: "a fair schedule draft" |
| Platforms | "Windows" | Web |
| Price | Paid, free trial, $10 monthly per user | Correct; add $100 per user per year if the form allows |
| Links | "Visit website" to the homepage (followed); "Official pricing" to /product (nofollow) | Correct, keep |
| Location | Covina, the United States | Correct |

## 7. Crunchbase (crunchbase.com/organization/simplescheduleai)

| Field | Shows now | Fix |
| --- | --- | --- |
| Logo | Grey placeholder | Route mark |
| Short description | "AI-native nurse scheduling for small US hospitals: software we build and operate ourselves, delivered as a service" | Company one-liner (both offers) |
| About | "a managed nurse scheduling service built for Critical Access Hospitals in Texas ... without requiring nursing staff to log into any software" | Company About block |
| Industries | Artificial Intelligence, Health Care, Hospital, Service Industry | Swap Service Industry for Software (and Health Care IT if offered) |
| Website, size, email | simplescheduleai.com, 1-10, pradeep@ | Correct |
| Location, founded | Not visible on the free view | Check in edit mode: Covina, CA; 2026 |

## 8. F6S (f6s.com/company/simplescheduleai1)

| Field | Shows now | Fix |
| --- | --- | --- |
| Logo | Old grid logo | Route mark |
| Tagline | "AI nurse scheduling for small hospitals. We build & operate it, you approve" | Company one-liner |
| Location | "Texas City, Texas, United States" | Covina, CA, United States |
| About | "nurse scheduling software we build and operate ourselves, delivered as a service ... every draft is checked by our scheduling team" | Company About block |
| Video | "Nurse Scheduling in Under a Minute - Demo for Small Hospitals" | Current product video; the old title's claim should go |
| Ownership | "Claim page" button: page created from the founder's member account | Claim it if editing needs it |
| Member account | Named "SimpleScheduleAI" (July note) | Rename to "Pradeep Pandey" |

## 9. Wellfound (wellfound.com/company/simplescheduleai; the page is noindex)

| Field | Shows now | Fix |
| --- | --- | --- |
| Name | "SimplescheduleAI" (title, heading, jobs line) | "SimpleScheduleAI" |
| Logo | Old grid logo | Route mark |
| Tagline | "AI-powered nurse scheduling managed service for Critical Access Hospitals" | Company one-liner |
| Description | Empty | Company About block |
| Location | "Texas" | Covina, CA |
| Founder | "Pradeep Pandey, Founder" | Fine (guide says co-founder; founder's choice) |

## 10. BuildVoyage (buildvoyage.com/products/simplescheduleai)

| Field | Shows now | Fix |
| --- | --- | --- |
| Logo | Old grid logo (uploaded 2026-11-06, before the logo file was fixed that night) | Route mark |
| Overview | "22 automated rule checks validate every draft." | 23 (14 safety, 9 fairness) |
| Overview | Missing managers free, no setup fees, 30-day trial, the service line | Medium description plus the service line |
| Screenshots | 0 (empty placeholder box) | New set |
| Website | Homepage, nofollow | /product (app listing rule) |

## 11. AlternativeTo (alternativeto.net/software/simple-schedule-ai/), kept as a service listing

| Field | Shows now | Fix |
| --- | --- | --- |
| Logo | Old grid logo | Route mark |
| Name | "Simple Schedule AI" | "SimpleScheduleAI" |
| Tagline | "AI-assisted nurse scheduling managed service for Critical Access Hospitals — compliant schedules every cycle with automatic callout coverage." | AI-native nurse scheduling service line; no em-dash |
| Feature tag | "Fully managed service" | Remove |
| Description | "a managed nurse scheduling service" | Service block |
| Description | "receive three AI-drafted schedule options every cycle" | Remove |
| Description | "checking 13 safety rules and 8 fairness rules per slot" | 23 rules (14 safety, 9 fairness) |
| Description | "replacing a 1-3 hour manual phone tree with a 5-minute decision" | Remove (unproven outcome) |
| Description | "Texas overtime and CMS compliance built in" | Remove |
| Description | "Setup in under two weeks" | Onboarding 3 to 5 business days, first schedule inside two weeks |
| Description | "Schedules delivered every Thursday by 3pm" | Keep for the service (registry `delivery-cadence`), adding "or your chosen cadence" |
| Price | "Subscription ranging between $1000 and $1500 per month." | "$1,000 a month for up to 20 nurses, $1,500 for 21 to 40. One price per hospital." |
| Origin | "India" | United States |
| Screenshots | 0 | Add the new set |
| Pending edit | "Pradeep pandey updated Simple Schedule AI 6 days ago" but the old text still shows | The 25 Dec edit may be in moderation or lost; check before redoing |

## 12. SourceForge (sourceforge.net/software/product/SimpleScheduleAI/) and Slashdot, kept as service listings

| Field | Shows now | Fix |
| --- | --- | --- |
| Logo | Route mark | Correct |
| Ownership | "Claim this page" | Claim with a SourceForge account to edit |
| About | "an AI-assisted nurse scheduling service for Critical Access Hospitals in Texas" | "AI-native", "with Texas as our focus" (service block) |
| About | Missing 23 rules, 3 to 5 business days onboarding, up to 3 ranked replacements with agency last, 30-day free pilot, the software line | Service block |
| Pricing | "Core is $1,000 ... Plus is $1,500 per hospital per month for 21–40 nurses ... cancel anytime" | Correct: Core and Plus are the tier names on /pricing. Only write "21 to 40" without the en-dash |
| Features | Every Nurse Scheduling feature marked "Not Supported" | Tick what the service does |
| Screenshots | None | Add the new set |
| Website | Plain text, no clickable link | Add the homepage link if the form allows |
| Slashdot | Slashdot's own rewrite of the text, incl. "located in Texas" and a filler line we did not write | Follows the SourceForge record; recheck after the edit |

## 13. GoodFirms

The ledger logged a GoodFirms software listing on 2026-08-23. Today the site search finds no
"SimpleScheduleAI", the likely addresses redirect to the homepage, and its nurse-scheduling category
page is a 404. Founder to check from the GoodFirms vendor login whether the listing still exists;
if it does, change the pilot from 2 months to 30 days.

---

## Not live: nothing to fix

- **Never submitted (wrongly listed as live in the guide):** ITQlick, TopBestAlternatives, Elion,
  TechnologyCounter. Their site searches and product addresses show nothing, and the ledger has no
  submission row. New submissions would use the app paste blocks.
- **Submitted 2026-11-17, not published yet:** SoftwareSuggest, Exafol, ebool (free queue of about six
  months). Their submitted text came from the November kit, so check it against the paste blocks the
  day each goes live.
- **Submitted 2026-11-06, not published:** business-software.com, Foundigy, TheToolBus, Startup Stash.
- **Product Hunt:** no product page (launch deferred). The maker profile URL is not recorded.
- **theorg.com:** no page.
- **SoftwareWorld:** could not be read (Cloudflare check); the November sprint notes say a listing costs $99.

## Other things found with our name on them

- **RocketReach** person page for the founder (blocked to agents): search summaries show him based in
  Hyderabad. Scraped data; founder's call.
- **Old preview sites** (ssai-temp.netlify.app, starlit-brioche, v0-simple-schedule-ai.vercel.app) are
  404 now, but search results still show their old text ("free for 60 days", "13 compliance and safety
  rules"). Google's "Remove outdated content" tool can clear them.
- **Public GitHub repo** SimpleScheduleAI-com/cah-scheduler shows up for the brand name; search
  summaries say its README mentions "all 21 scheduling rules" (not read directly).
- **Press mentions** (Reworked, robust.ai, Nurse Magazine): correct as they are.

## Questions for the founder

1. SaaSHub lists "Pradeep Pandey, Gautham" as founders. Keep Gautham?
2. (Settled 2026-12-31: Core and Plus are the tier names on /pricing, so SourceForge is right.)
3. Do we have the product video on YouTube? Several listings take only a YouTube link.
4. G2 shows your LinkedIn headline, which names your current employer. Fine to keep?
