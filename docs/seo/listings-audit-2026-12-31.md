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

**Founder decision 2027-01-01:** G2 holds this as a *service* listing (only service categories can be
requested for it; the nearest are "Other Healthcare Services" and "Healthcare Service"). Keep it as
the service listing: service paste block, service price, 30-day free pilot, category "Other
Healthcare Services" in place of "Healthcare Staffing Services". Add a second, free *software*
listing in G2's "Medical Staff Scheduling" category (there is no Nurse Scheduling category on G2)
with the app paste blocks. "Overview by" headline: keep it (founder). Approved G2 category changes
also apply on Capterra, GetApp and Software Advice (G2's request page, 2027-01-01).

**Done 2027-01-01 (service listing):** see the backlink-ledger row of that date. The software
listing did not need creating: G2 already shows `g2.com/products/simplescheduleai` (seller
"SimplescheduleAI", Medical Staff Scheduling, $10 per user, no description, last updated
2026-11-28), synced from the Gartner record and not editable from our G2 account. Fix it through the
Gartner vendor login with GetApp, Software Advice and Capterra. Still open with G2 support: seller
name, the five fake integrations, removing Healthcare Staffing Services.

**G2 support request: SENT by the founder 2027-01-01** via the profile-edit form
(support.g2.com/s/contact-support-profile-edits), "Both" (vendor + product details). G2's team is
offline until 2027-01-04 and replies within 2 to 3 business days. Text sent:

> Hello, I manage the SimpleScheduleAI service listing (g2.com/products/simple-schedule-ai-simplescheduleai).
> Three requests: (1) Please change the seller name from "Simple Schedule AI" to "SimpleScheduleAI", to
> match the product name and our website. (2) The profile lists five integrations (CloudSync, DataVault,
> FlowKit, NexaTools, PulseAPI). We have no integrations with these products and no reviews, so please
> remove them. (3) Please remove the category "Healthcare Staffing Services". We are a nurse scheduling
> service, not a staffing agency, and the removal form's Submit button stays disabled for us. "Other
> Healthcare Services" is now our main category. Thank you.

## 3. GetApp (getapp.com/all-software/a/simplescheduleai/)

**Done 2027-01-01 (software listing on all three Gartner sites).** The Gartner vendor portal
(app.g2digitalmarkets.com) is now read-only and hands over to my.G2. The software record is
edited at my.g2.com/simplescheduleai/, one editor for Capterra, GetApp and Software Advice (the G2
service listing is a different record, my.g2.com/simple-schedule-ai-simplescheduleai/). Done by
Claude in the founder's Chrome, each page checked after a reload:

- Shared fields: Route logo (`docs/brand/logo-square-512.png`); On-Premise off, Hosted on;
  24/7 (Live rep) unticked; seller year founded 2024, HQ Covina, CA, United States, seller
  description = the company About block; pricing description rewritten (every nurse on the roster
  is a user, managers free, 30-day free trial from go-live, no card); pricing URL UTM-tagged
  (g2-software); free trial 30 days; tier "Per user per month pricing" $10 with the 7 app
  "What's included" bullets. Categories (Medical Staff Scheduling main, Nurse Scheduling) were
  already right.
- Capterra: default and category descriptions = the 940-character long and 80-character short.
- GetApp: summary (159 characters), the full long description, tagline, 5 benefit lines.
- Software Advice: a 4-paragraph description (1,121 characters) that says there are no customers yet.
- Screenshots: images 01 to 05 with the approved captions on each of the three sites (GetApp and
  Software Advice had their own two July images; both replaced).
- Live check the same day: all three public pages show $10, the free trial, "23 rules" and
  "AI-native"; none shows "India" or "SimplescheduleAI". On Capterra, 24/7 (Live rep) and
  On-Premise show a cross and Hosted a tick.

Still open: the seller name reads "SimplescheduleAI" in my.G2 and cannot be edited there (part of
the G2 support request); the seller LinkedIn field shows only "www.linkedin.com"; target buyers
left at 11-50 employees and 11-50 users (typical customers not checked); AI Capabilities is a paid
field and stays empty; no video until the YouTube link is public; old Capterra product 1108519 is
still to retire (needs a support request, founder's go first). The G2 side of this same record,
g2.com/products/simplescheduleai, is edited separately ("Edit in G2.com", which opens the public page
in setup mode).

**Done 2027-01-01 (G2 software listing, g2.com/products/simplescheduleai):** the full app long
description (7 paragraphs, 1,978 characters, the same text as GetApp) and images 01 to 05 with the
approved captions as descriptions. Checked on the live page after a reload: description, "Screenshots
(5)" and the $10 per user per month tier all show. Still open here: seller name "SimplescheduleAI"
and the same five made-up integrations (CloudSync, DataVault, FlowKit, NexaTools, PulseAPI). The
support request sent today names only the service listing, so these need adding to that ticket once
G2 replies (after 2027-01-04). Banner, CTA, video, downloads, demo and integrations need the paid
Starter plan. Draft for the founder to add to the ticket:

> One more listing of ours has the same two problems: the SimpleScheduleAI software listing
> (g2.com/products/simplescheduleai). Please change its seller name from "SimplescheduleAI" to
> "SimpleScheduleAI" and remove the five integrations it shows (CloudSync, DataVault, FlowKit,
> NexaTools, PulseAPI). We have no integrations with these products and no reviews. Thank you.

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

**Done 2027-01-01:** see the note at the top of section 3. The table below is the before state.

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

**Done 2027-01-01 for product 10053102:** see the note at the top of section 3. The country no
longer shows as India on the live page. Old product 1108519 is still open.

Cloudflare blocked both Claude and the agents today. The text was checked in the founder's Chrome
on 2026-12-30: see the Capterra table in `listings-update-guide.md` (country India, on-premise,
24/7 live phone, all company sizes, misspelt vendor name, service description and bullets, no free
trial, old screenshots, "Windows" in the AI summary). Add to that table:

- **Logo:** the same Gartner image as GetApp, so the old grid logo.
- **Old product 1108519 is still public** on four regional sites, all with "SimplescheduleAI" in the
  address: capterra.in, capterra.co.uk, capterra.ca, capterra.com.au. Ask Gartner support to retire it
  or merge it into 10053102. capterra.de returns 404; the other regional sites could not be read.

## 6. SaaSHub (saashub.com/simplescheduleai)

**Done 2027-01-02 (software listing), checked on the live page.** Done by Claude in the founder's
Chrome after he logged in: tagline "AI-native nurse scheduling software, built for Critical Access
Hospitals."; the app long description (1,978 characters, 7 paragraphs); state spelled California;
price note "per user, or $100 per user per year; managers free"; pricing URL UTM-tagged
(saashub-software, a nofollow link); Route logo; the 5 new screenshots with captions as titles and the
two July ones removed; the 9 paste-block features; platform Web in place of Windows; four Q&A answers
rewritten for the software (unique, why choose, audience, technologies; no credentialing, no roster
range, Texas as focus). The founder story answer was kept as it was, and the "biggest customers"
question stays blank. The followed "Visit website" link still points at the homepage. The founders field stays "Pradeep Pandey, Gautham" (founder decision 2027-01-02: keep Gautham).

| Field | Shows now | Fix |
| --- | --- | --- |
| Logo | Old grid logo | Route mark |
| Screenshots | "Product Hero" and "Interactive Demo" (2026-07-29), identical to the July files | New set |
| Founders | "Pradeep Pandey, Gautham" | Keep (founder 2027-01-02) |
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

**Done 2027-01-02, checked on the live page.** Done by Claude in the founder's Chrome after his
login: short description = company one-liner; long description = company About block; founded 2024
(was 2026; the site schema says 2024); headquarters added (Covina, California, 440 N Barranca Ave
#3696, 91723); industry Service Industry removed and Software added (Crunchbase has no Health Care IT
tag). Route logo saved in a second save and live on the page.

| Field | Shows now | Fix |
| --- | --- | --- |
| Logo | Grey placeholder | Route mark |
| Short description | "AI-native nurse scheduling for small US hospitals: software we build and operate ourselves, delivered as a service" | Company one-liner (both offers) |
| About | "a managed nurse scheduling service built for Critical Access Hospitals in Texas ... without requiring nursing staff to log into any software" | Company About block |
| Industries | Artificial Intelligence, Health Care, Hospital, Service Industry | Swap Service Industry for Software (and Health Care IT if offered) |
| Website, size, email | simplescheduleai.com, 1-10, pradeep@ | Correct |
| Location, founded | Not visible on the free view | Check in edit mode: Covina, CA; 2026 |

## 8. F6S (f6s.com/company/simplescheduleai1)

**Claim requested 2027-01-02, nothing edited yet.** Editing needs the page claimed with a
company email. With the founder's OK, Claude entered pradeep@simplescheduleai.com in the claim form;
F6S answered "We'll get right back to you". Once it is claimed: company one-liner and About, location
Covina, founded 2024 (page shows 2026), Route logo, replace the old "Under a Minute" video, rename the
member account.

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

**Done 2027-01-02, checked on the live page.** Done by Claude in the founder's Chrome after his
login: company name "SimpleScheduleAI" (0 "SimplescheduleAI" left on the page); pitch = company
one-liner (Wellfound drops the final period); About us = company About block; Route logo; location
Covina, Los Angeles County (Texas removed); blog and LinkedIn URLs added. Founder line unchanged.

| Field | Shows now | Fix |
| --- | --- | --- |
| Name | "SimplescheduleAI" (title, heading, jobs line) | "SimpleScheduleAI" |
| Logo | Old grid logo | Route mark |
| Tagline | "AI-powered nurse scheduling managed service for Critical Access Hospitals" | Company one-liner |
| Description | Empty | Company About block |
| Location | "Texas" | Covina, CA |
| Founder | "Pradeep Pandey, Founder" | Fine (guide says co-founder; founder's choice) |

## 10. BuildVoyage (buildvoyage.com/products/simplescheduleai)

**Done 2027-01-02, checked on the live page.** Done by Claude in the founder's Chrome after his
login: tagline = app tagline; description rewritten (887 characters: 23 rules, callout shortlist,
nurse portal, price with managers free, no setup fees, 30-day trial, the service line without a
price; "22 rule checks" and "full audit trail" gone); website = /product (the link is
"ugc nofollow noopener"); price note with managers free; Route logo; screenshots 02 (fair schedule
draft) and 03 (callout shortlist), the site's maximum of 2. Open, founder to decide: image 02 shows
the app's own status chip "Every shift covered", a phrase retired as a claim on 2026-12-22. The
same image is on G2, Capterra, GetApp, Software Advice and SaaSHub.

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

**2027-01-02: switched to the software listing, waiting for AlternativeTo's admin.** Founder
decision: software directories carry the software; a second entry under the same name would be
merged as a duplicate. Edits by non-developers wait for review, which is why the 25 Dec edit never
showed. Developer access requested with pradeep@simplescheduleai.com and the email link confirmed;
AlternativeTo still has to switch it on. Submitted edit: name SimpleScheduleAI, app tagline, the
7-paragraph app long description (1,978 characters, ends with the service line, no service price),
website /product, price $10 per month subscription, Route logo, screenshots 01 to 05 with captions,
origin United States, "fully-managed-service" tag removed. AlternativeTo: "An admin will take a
look and approve them". Recheck the live page.

**2027-01-02, later: live.** AlternativeTo granted developer access (email "You now have developer
access to Simple Schedule AI"; edits now publish straight away, company details such as origin are
still checked by their crew). The live About page now shows the name SimpleScheduleAI, the app
tagline and long description, origin United States, "Subscription that costs $10 per month", the
/product link, the Route icon and the screenshots with captions; tags no longer include
fully-managed-service. One field left as it was: "Since 2026" (the first software version was
December 2025, the company was founded in 2024); change it only if the founder wants a year there.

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

**2027-01-02: claim submitted; the record switches to the software once approved.** The founder
created the SourceForge account (username ssaiteam; account country India with his Indian phone,
which SourceForge does not publish; the listing keeps the Covina address). Claim form submitted by
the founder after Claude filled it. SourceForge's 18 Dec reminder says one claim covers SourceForge,
Slashdot and Top Business Software. After approval: app long description, $10 per user pricing
(annual price, managers free, 30-day free trial), web/SaaS, tick the features the software does,
screenshots 01 to 05, website /product, service line without a price.

## 13. GoodFirms

The ledger logged a GoodFirms software listing on 2026-08-23. Today the site search finds no
"SimpleScheduleAI", the likely addresses redirect to the homepage, and its nurse-scheduling category
page is a 404. Founder to check from the GoodFirms vendor login whether the listing still exists;
if it does, change the pilot from 2 months to 30 days.

**2027-01-02: the founder could not find SimpleScheduleAI on GoodFirms either.** Treat the August
listing as gone; a fresh submission, now as the software, goes on the new-listings shortlist for
his approval.

**2027-01-02: fresh software listing built and submitted; GoodFirms reviews it.** The founder created the account; Claude
filled all 8 steps: app tagline, short and long descriptions (long ends with the service line, no
service price), Employee Scheduling category, Hospital & Health Care, web-based, no compliance badges
claimed, 5 features the software does, screenshots 01 to 05 with captions, pricing $10 per user
(monthly and annual, 30-day trial, no card), no open API. Support: email (support@simplescheduleai.com, the founder's change), Monday to Friday 8:00 to
12:00 US Central (founder 2027-01-02; that is 6:30 to 10:30 PM IST in US daylight time). The founder
submitted it. Note: /product says "our support team stays a call away" while this listing says email
only; reword /product after the 27 Jan hold, or add booked calls.

## 14. New software listings: LinkedIn Product Page, TrustRadius, AVIA (2027-01-02)

**LinkedIn Product Page: submitted; LinkedIn reviews it.** Built by Claude on the company page
(admin id 113351400) as the flagship product, so its name is locked to "SimpleScheduleAI". Category
Employee Scheduling Software; the same 974-character software description as GoodFirms (ends with
the service line, no service price); screenshots 01 to 05 with captions (01 primary); free trial
available, no free version; one plan "Software, per user", $10.00 per user per month, details give
the $100 annual price, managers free, no setup fees, 30-day trial from go-live, no card. Intended
for Nursing Manager, Director of Nursing, Hospital Administrator, Chief Executive Officer. LinkedIn
also asked, for its own categorising (not shown on the page), for keywords (nurse scheduling,
hospital staff scheduling, critical access hospital), competing companies (QGenda, ShiftMed,
Aladtec by TCP) and similar products (the same three). LinkedIn warns review times are long.

**TrustRadius: vendor access requested.** The founder made the account (pradeep@); Claude filled the
request: company not yet listed, name SimpleScheduleAI, homepage, LinkedIn page. TrustRadius states
a listed company needs a LinkedIn page with at least 10 employees on LinkedIn, which we likely do not
meet, so a refusal is possible. If approved, list the software with the demo at /simulator.

**AVIA Marketplace: company profile pending AVIA approval.** The founder made the account; Claude
set the profile type "I work for a solution company", Pradeep Pandey, Founder, organization
SimpleScheduleAI, website. AVIA says an administrator approves the new company profile; the
product profile gets filled after that.

**Montana RHTP Vendor and Subcontractor Directory: submitted 2027-01-02.** State form on
mt.accessgov.com; no legal name or registration asked. Company SimpleScheduleAI, contact Pradeep
Pandey, website /product, pradeep@ email, phone typed by the founder (public on the DPHHS page).
Primary services: the software description ($10 and $100 per user, managers free, 30-day trial from
go-live), the service line without a price, and "we have not built in other states' staffing laws".
Interest: workforce development and technology innovation, as vendor or subcontractor. The state
prints websites as plain text, so no link; value is rural hospital buyers and primes seeing us.
Check the directory page for the entry in a few days.

**SHRM HR Vendor Directory: stalled 2027-01-02.** Sign-up form filled (SimpleScheduleAI, Pradeep
Pandey, pradeep@, /product); the founder added the phone and submitted. SHRM then asks for a call with
its marketing team to confirm the listing, with no slot open for about two months. The founder emailed
them about it. Free tier shows the name only (website link is paid). Wait for their reply.

**Software Finder: profile submitted 2027-01-02** (vendor account created by the founder's go-ahead;
terms accepted, marketing emails unticked). Not listed before, so added manually (not the AI
generator). Company: slug simplescheduleai, founded 2024, HQ Covina, 512 logo. Profile: category Human
Resources Software; the 974-character software text; specifications Employee Self-Service Portal and
Leave Management only (Labor Compliance and Mobile App left off); tags Employee Scheduling Software,
AI Powered Workforce Management Software; the 5 screenshots, 01 main; no video yet (YouTube draft is
private); meta title "SimpleScheduleAI Nurse Scheduling Software" (the field strips ":" and "$"), meta
description without a price; features: fair draft, 23 rules, callout shortlist agency last, nurse
portal; FAQs from the registry (`faq-accounts`, `setup-timeline` + `free-start` software cells); plan
"Per user", $10 seat/month, subtitle "Or $100 per user per year. Managers are free.", included: 30-day
trial from go-live no card, managers free no setup fees, guided setup, nurse portal. Review invites
skipped (no customers). Editorial review, "2 working days". **Open:** the website field only accepts
a bare domain, so it is simplescheduleai.com (the service homepage); after approval, try /product in
the profile editor, else ask their support. Add the product video once public. Link type: sponsored
nofollow per the shortlist; check once live.

**Digital.Health: company submitted 2027-01-02, status Pending.** Account created on the founder's
go-ahead (he typed the password; role Startup Team). Company: SimpleScheduleAI, founded 2024, logo,
741-character description (software, Texas focus with the other-states line, 23 rules, callout
shortlist, nurse portal, one service line without a price), keywords nurse scheduling, staff
scheduling, critical access hospital, rural hospital, Covina CA, URLs /product, LinkedIn, Crunchbase.
Editorial review 2 to 5 business days. **Open:** the product profile can only be created after
approval (a pending company is not selectable). Plan: name SimpleScheduleAI, released 2024, main image
01, additional image 03, short description from `gf_short`, description the software text, URL
/product, category Health System Operational Solutions.

**Instagram: account created 2027-01-02** (listings plan item 16):
https://www.instagram.com/simplescheduleai/. Business profile, Software category, Route-mark photo,
147-character bio covering both offers, no public contact info. Website link (tagged, homepage) added by the founder in the phone app. Footer icons and `sameAs` now list Instagram and YouTube (plan item 19). No posts yet; the first short videos are plan
item 17.

**Tracxn, PitchBook, Serchen: worked 2027-01-02.** Company-data profiles; low value for buyers,
some for AI answers.

- **PitchBook:** "Review your profile" request form (name, business email, phone, company,
  privacy-policy box). Claude filled name, pradeep@ and company; the founder typed the phone, ticked
  the box and submitted ("Thank you!"). PitchBook researches and builds the profile; expect a sales
  follow-up. Full platform is subscriber-only, so the profile can only be checked through their free
  preview search.
- **Serchen:** no existing listing to claim, and a new listing now goes straight to "Premium
  Membership: $49.95 a month" before submission. Its free tier also carries no website link.
  Skipped, like Startup Stash.
- **Tracxn:** free Lite account created 2027-01-02 on the founder's OK (pradeep@, code and terms by
  the founder, marketing emails off, geography United States). No existing profile, so a curation
  request was raised from My Claims ("We have received your request to curate company profile for
  SimpleScheduleAI. We will notify you via email once this is complete"; no credits used), with the
  website, /product, LinkedIn, founding year, Covina and the software description in the comments.
  A claim as founder (visible to other users) was filed too; the founder ticked the Contribution Policy and submitted ("We have received your request, we will update you over email").
  2027-01-02, later: Tracxn emailed "Your account has been created" (account active). That is the
  account only; the curated profile is still pending their email.

**Maryland and New Jersey rural health vendor directories: checked 2027-01-02. Maryland parked, New Jersey asked by email.**

- **Maryland** (health.maryland.gov, Rural Health Vendor Directory, 325 vendors listed, with each
  vendor's email and website shown as text). Entry is a Google Form linked from the Rural Health
  Transformation Program page ("To be listed in the Directory, please complete this form"). Its
  first required field is "Vendor/Company Legal Name", plus phone and street address, so it is
  parked until a company is registered, like Idaho. The rest is short: vendor type
  Technology/Software, areas of expertise, a 100-character description, public listing yes/no.
- **New Jersey** (nj.gov, RHT Resource Directory, a PDF, latest version 2026-10-01). No form: the
  list came from a survey of vendors at the 2025-12-04 NJDOH networking session and "will be
  updated if new information is provided"; questions go to RHTP.Application@doh.nj.gov. The only
  route is an email asking to be added. Sent 2027-01-02 from pradeep@ on the founder's go:

  > Subject: Request to be added to the NJ RHT Resource Directory
  >
  > Hello, could SimpleScheduleAI be added to the next version of the Rural Health Transformation
  > Program Vendor Resource Directory? SimpleScheduleAI is AI-native nurse scheduling software for
  > small and rural hospitals. It builds a fair nurse schedule, checks it against 23 safety and
  > fairness rules, and ranks replacements when a nurse calls out. Our focus is Texas, and we have
  > not built in other states' staffing laws. Website: https://simplescheduleai.com/product.
  > Contact: Pradeep Pandey, Founder, pradeep@simplescheduleai.com. If there is a form for new
  > vendors, I would be glad to fill it in. Thank you, Pradeep Pandey

**November listings, restarted 2027-01-02** (item 15b; founder: "start fresh"). A public check found
none of the seven live (each site's search, likely slug URLs, `site:` search). What was done:

- **SoftwareSuggest:** the vendor account existed (founder signed in with an emailed code) but no
  software or service profile had ever been added, so the November ledger row overstated it. Added
  fresh: /product URL (fixed after submission; changes go through their support), primary category
  Nurse Scheduling plus Employee Scheduling, Employee Shift Scheduling, Healthcare HR; 13 features,
  all shipped (no compliance, labor law or credential boxes); English; free trial yes, API no, AI
  yes; support email and training; Web App, cloud, SMBs, monthly and yearly; short text (236) and
  software long text; 5 screenshots recompressed under 150 KB; LinkedIn page; plan "Per user" $10
  User/Month with the yearly price, free managers, trial from go-live, guided setup; the two registry
  FAQs; one short description per category. Status "Unapproved" (their review, up to 3 business days).
- **Exafol:** no account needed; submitted with the software text, key and other features, three use
  cases and a "made for" block written only from checked claims (none of the November kit's section 4
  lines that are no longer verified), Healthcare and Hospitals, small business, web, free trial and
  subscription. Reference ADD-MYE7F4TZ-CB7207, review 2 to 3 business days.
- **ebool:** the November free listing is in the account (pradeep@, order #2516, 2026-11-17), still
  "Pending review" in the ~6 month free queue. Its text said "three scored draft schedules" and "22
  automated rule checks"; replaced with the 494-character software text, features and Covina address.
  No website field in the editor. No duplicate filed.
- **TheToolBus:** resubmitted on the free queue ("several weeks"): /product, Business Tools, Paid,
  the 236-character text.
- **business-software.com:** contact form refilled with the software and /product; the founder typed
  the CAPTCHA and confirmed it sent. They reply within 2 business days to complete the listing.
- **Startup Stash:** no free route now ($19 editor review; listings $299, $599, $999), and the entry
  flow writes the page with AI. Skipped.
- **Foundigy:** Google Form submitted 2027-01-02 ("Your response has been recorded"), on the founder's
  go-ahead and his personal Google account (the form records it with the uploads). /product, launched
  2026-12-30, Covina, team 1-5, bootstrapped, pre-revenue, found via AI, two-paragraph software text,
  offer "30-day free trial counted from go-live". Logo and 3 screenshots uploaded by the founder
  (Google's file window). Free queue is slow; $15 fast track not bought.


---

## Not live: nothing to fix

- **Never submitted (wrongly listed as live in the guide):** ITQlick, TopBestAlternatives, Elion,
  TechnologyCounter. Their site searches and product addresses show nothing, and the ledger has no
  submission row. New submissions would use the app paste blocks.
- **Submitted 2026-11-17, not published yet:** SoftwareSuggest, Exafol, ebool (free queue of about six
  months). Their submitted text came from the November kit, so check it against the paste blocks the
  day each goes live.
- **Submitted 2026-11-06, not published:** business-software.com, Foundigy, TheToolBus, Startup Stash.
- **2027-01-02, founder:** these seven are pending, not closed. Each now has a follow-up item in the
  listings plan (item 15b): check status, chase, switch to the software listing once live.
- **2027-01-02, worked:** none of the seven was live. Founder: start fresh with the software. Results
  per site are in section 14 ("November listings, restarted").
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

1. SaaSHub lists "Pradeep Pandey, Gautham" as founders. Keep Gautham? **Answered 2027-01-02: keep him.**
2. (Settled 2026-12-31: Core and Plus are the tier names on /pricing, so SourceForge is right.)
3. (Settled 2027-01-01: both videos go on the existing YouTube channel; see
   `listings-and-channels-plan-2027-01.md`.)
4. G2 shows your LinkedIn headline, which names your current employer. Fine to keep?
