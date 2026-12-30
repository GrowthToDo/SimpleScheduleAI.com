# Two offers, one website: the page-by-page change list (2026-12-30)

This merges five audits into one list: four Claude sections (A core pages, B /product and shared parts,
C posts and articles, D rules and listings) and one independent Codex audit. Every quote below was
checked against the repo on 2026-12-30 (HEAD 4b4e0cc8). Nothing in the site was changed.

**The two offers.** The SERVICE: our team runs the scheduling, flat $1,000 or $1,500 per hospital per
month. The SOFTWARE (the app on /product): the hospital's own team runs it, $10 per user per month or
$100 per user per year.

**Founder decisions made today (they override the audits):**
- The 40-nurse cap belongs to the service only. The app takes any roster size. Say no user cap and no
  user minimum for the app, and never say "unlimited".
- Texas Critical Access Hospitals are our focus, not a limit, for both offers. Lines like "not a fit
  outside Texas" or "covers Texas only" become focus wording. Never claim another state's laws are
  built in.

**How to read the verdicts.**
- **MUST**: wrong or contradictory once /product is public (or, for Texas lines, wrong today). Fix before
  or on launch day.
- **DEPENDS ON 103**: a line about nurse logins. App to-do item 103 says a real hospital's nurses cannot
  be given logins yet. So "nurses never log in" is true today for a real hospital, and /product's nurse
  portal is ahead of the app. The fix direction depends on whether nurse logins ship before /product
  goes live. If they ship, these lines get "the service" as their subject and a line about the portal.
  If they do not, /product softens its portal claim and most of these lines can stay.
- **SHOULD**: not false, but an AI tool or reader could take it as covering both offers. Fix in the same
  batch if possible.
- **OPTIONAL**: a chance to help, not a problem.
- **TX**: the file has a Texas-limit line (founder decision today).

**Source labels.** A, B, C, D = the four Claude sections. Codex = the Codex audit. "both" = Claude and
Codex agree. "merge" = found while checking quotes for this document (no audit had it).

Some code words, in plain terms: **noindex** is a tag telling search engines not to list a page.
The **sitemap** is the list of pages we hand to search engines. **Structured data** (also "schema" or
"JSON-LD") is hidden labels in the page code that search engines and AI tools read. A **gate** is an
automatic check script that runs before publishing; a **WARN** is a warning it prints without blocking.

---

## 1. Summary

### Counts by verdict

| Group | MUST | DEPENDS ON 103 | SHOULD | OPTIONAL | NO CHANGE |
| --- | --- | --- | --- | --- | --- |
| Core pages (17 URLs in section 3) | 8 | (items inside 4 of them) | 7 | 2 | 0 |
| Other routes (/ask, /proof-of-work, /articles, /blog lists, 404, feeds, /alternatives, /slides, /unlisted) | 0 | 0 | 1 (/unlisted, switch day) | 1 (/slides) | 7 |
| Posts (124 live) | 28 | 22 | 16 | 1 | 57 |
| Newsroom articles (26) | 7 | 0 | 0 | 0 | 19 |
| Shared parts (rows of the section 4 table) | 9 | 0 | 5 | 2 | 2 rows (7 files) |
| Rules, gates and docs (D; the leads email doc is counted under shared parts) | 9 | 0 | 12 | 3 | 9 (plus 5 memory notes for the founder) |
| Directory and listing profiles (19) | 13 to fix | | | | 3 keep as is, 3 not live |

Posts and articles together: 74 of 150 files need something; 76 need nothing.

### The three app-side preconditions (before /product is indexed)

1. **Nurse logins for a real hospital (app to-do item 103, open).** The only nurse logins are two demo
   nurses. There is no screen to add a nurse login and no password set or reset. /product sells a nurse
   portal and counts every nurse as a $10 user.
2. **A separate live environment with sign-in turned on.** The facts dossier (line 1231) says that when
   the product launches it "runs in a SEPARATE environment holding real customer data, and auth-on
   becomes a launch requirement there." Nobody has recorded that this environment exists.
3. **The nurse ownership check (app to-do item 120).** Two nurse services skip the "is this yours"
   check, so one nurse could read another nurse's notifications. The fix is built locally as version
   1.32.1 and waits for the founder's go to push. The live app is 1.31.1.

### The live defect (fix now, independent of the launch)

`docs/ops/leads-apps-script.md:308`: the ROI breakdown email quotes the service fee, then says "you
get a ranked list in under two minutes." "Under two minutes" is a software-only claim (founder
2026-12-28). Change it to the service wording: "a ranked list of up to 3 replacements, your own nurses
first and agency last, within 1 hour in business hours and 3 hours after hours." Also change line 314
"Our fee (" to "Our service fee (". The founder then redeploys the script in the Google Apps Script
editor (the repo file is a copy; check the deployed code says the same).

### What today's decisions changed in the audits

- **Texas lines.** 25 files say we do not serve, or are not a fit for, hospitals outside Texas. The
  audits said to keep those exclusions; C marked 12 of these files NO CHANGE. All 25 now need focus
  wording. No core page has one.
- **The 40-nurse cap.** 7 places state the cap as if it covered the company, not just the service:
  `public/llms.txt:20` and 6 posts and articles. Each gets "the service" as its subject.
- **Nurse-login lines.** C called 37 of these MUST. They are true today for a real hospital, so they
  are now DEPENDS ON 103.

---

## 2. Before any page changes (order matters)

Do these in this order. If the rules and gates move after the pages, the gates will flag the new
two-offer copy as mistakes and block or slow the rewrite.

**Step 1. Legal (terms and privacy).**
- `/terms` says the opposite of what /product sells: "we do not license software for your team"
  (`src/pages/terms.astro:41`). Add a software subscription section. Details in section 3 (/terms).
- `/privacy` describes only website forms and analytics. The app stores nurse and manager accounts and
  staff data. Add an app section. Details in section 3 (/privacy).
- Both need the founder and, ideally, a lawyer (open questions 6, 7 and 11). Neither audit drafted
  legal text.

**Step 2. App preconditions.**
- Decide item 103 (open question 1) and confirm the separate environment with sign-in on (open
  question 2). Push item 120.
- Record the answers and the date in `docs/seo/facts-dossier.md` Product truths.
- If the answer is "not yet", /product stays noindex. The Texas lines (section 5) and the live
  defect (section 1) can still ship now: they do not depend on the launch.

**Step 3. Rule and gate changes (one branch, before the page rewrite).**
1. `docs/seo/facts-dossier.md` Product truths (D): add the software self-label "AI-native nurse
   scheduling software" next to the service one (line 1225). Add a brand-level line naming both offers.
   Replace "never mix the two models on one page" (line 1226) with "one primary offer per page, plus a
   labelled cross-offer line". Record today's two founder decisions (40-nurse cap is service only;
   Texas is the focus, not a limit). Record the software's commercial terms once confirmed (open
   questions 6 and 7).
2. `docs/seo/positioning-registry.md` (D, B, A, C; founder approval needed, open question 12):
   - Line 4 to 5 says product mode is for "everything else only after the founder-approved migration".
     There is no migration now: two offers sit side by side.
   - Line 19 "Never mix the two models in one page." Rewrite to: every page has one primary offer; the
     other offer appears only as the labelled cross-offer line or comparison block; never attach one
     offer's price to the other offer's benefits; never put "no per-nurse fees" next to a per-user price.
   - Add a `cross-offer` row with one wording for service pages and one for software pages. Fold in the
     `product-to-service-upgrade` row (line 43, "the ONLY sanctioned cross-mode link").
   - The product cells that say nurses need no accounts (line 37 `faq-accounts`, line 44 `no-it`) are
     DEPENDS ON 103. They match today's app for a real hospital and contradict /product. Fix them in
     the same direction as /product once question 1 is answered. Line 30's product `delivery` cell
     says the app exports a PDF; it exports Excel and a change-log CSV only (B).
   - Mark the migration runbook (lines 93 onward) as replaced by the two-offer plan. Do not run its
     Pass 1 swap script. Its Pass 2 item 3 (/pricing schema becomes SoftwareApplication) is wrong now:
     /pricing keeps its Service schema.
   - Add a maintenance-log row.
3. `docs/seo/GOVERNANCE.md` (D): add the registry to the authority map. It owns wording per offer; the
   dossier still wins on numbers.
4. `scripts/lib/positioning-rules.mjs` and `scripts/tests/positioning-rules.test.mjs`, in one commit,
   with `npm run test:scripts` green (D):
   - The `product-mode-leak` rule (lines 13 to 14) flags "23 automated rule checks", which is now true
     for both offers. Drop 23; move 21 and 22 to a new "stale rule count" rule. The test at line 27
     expects the old behaviour, so change it in the same commit.
   - Make the rule fire only when the sentence does not name the software (for example "self-serve",
     "/product", "$10 per user").
   - Add two WARN rules: a sentence mixing "$10 per user" with "flat", "$1,000", "$1,500" or "no
     per-nurse fees" without both offer labels; and "two minutes" in a sentence about the service.
   - Codex's version of the same idea: gates should reject an unscoped price rather than any mention of
     the product. Same goal.
5. `scripts/check-blog.mjs` (D, C, merge):
   - Run the positioning WARN over page copy (`src/pages` and widgets) too. Today no gate reads page
     copy at all; the only page check is a judgment review.
   - Once posts are fixed, add a rule that fails a SimpleScheduleAI sentence saying "not software",
     "not self-serve" or "no nurse-facing app" without the word "service" (C, G2).
   - New, from today's decisions (merge): a WARN for "outside Texas", "Texas only" or "not a fit ...
     Texas" with a SimpleScheduleAI subject, and for a 40-nurse cap stated without "service".
   - Rule 12b (lines 1498 to 1505) only accepts CTA buttons to /pricing or /how-it-works. Allow
     /product with a fixed label only if the founder wants software-led posts.
6. `docs/seo/keyword-registry.json` (D): add a /product entry with its own primary keyword (open
   question 4), checked with `node scripts/check-keyword-registry.mjs "<keyword>"`.
7. Skills, checklists and templates (D): `seo-aeo-simplescheduleai.md` (product context, category
   line, comparison rows), `seo-aeo/schema-jsonld.md` (brand-level Organization; SoftwareApplication url
   /product with its offers; a Service template for /pricing), `publish-pipeline.md` line 64 (page
   review names the page's primary offer), `pre-publish-checklist.md` lines 190 to 194 (software price
   line), `blog-post-template.mdx` (VS-SERVICE template note), capability inventory lines 43 and 48
   (line 48 still says "three drafts").
8. Listing kits stay as they are until /product is indexed, then change (section 6).
9. Founder approves: the 5 memory notes D lists, and the self-label in `CLAUDE.md` and `AGENTS.md`
   line 5 ("AI nurse scheduling managed service"), which the house rule bans.

**Step 4. The page work (sections 3 to 5), then the go-live switch (section 4).**

---

## 3. Core pages

### /product (`src/pages/product.astro`)
**Verdict: MUST** (two items DEPEND ON 103). This becomes the software's public page.

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "robots: { index: false, follow: true }," (src/pages/product.astro:17) | Delete on switch day, in the same commit as the sitemap and nav changes. | Software | both |
| 2 | "Product Tour \| AI Nurse Scheduling Software" (src/pages/product.astro:14) | Brand-led title that names the offer and does not repeat the /nurse-scheduling-software head term. B suggests "SimpleScheduleAI Nurse Scheduling App: $10 per User". Never "self-scheduling" (in nursing that means nurses picking shifts). | Software | B (open question 4) |
| 3 | "Nurse scheduling software for hospitals of 25 beds or fewer." (src/pages/product.astro:16) | Say this is the run-it-yourself offer and give the price. Whether "25 beds or fewer" stays is open question 18. | Software | B, merge |
| 4 | "For 25-bed hospitals" (src/pages/product.astro:81) | Badge names the offer ("SimpleScheduleAI software, run it in-house"). Add one answer-first line under the subtitle: same engine as the service, run by your team, $10 per user per month, about four weeks to go live. | Software | B |
| 5 | No way to start is stated; only demo and "Book a call" buttons (product.astro:85, 467) | In the pricing section add: "To start, book a call. We schedule your guided setup session and you are live in about four weeks." Codex also wants a distinct software enquiry (separate booking link or tracking tag). | Software | both |
| 6 | "'@type': 'SoftwareApplication'," with "name: 'SimpleScheduleAI'," and no id (product.astro:44, 45) | Give it a fixed id (`https://simplescheduleai.com/product#software`), a clear name and the Organization as provider. Only /product carries a SoftwareApplication (see /nurse-scheduling-software). | Software | both |
| 7 | "'@type': 'AggregateOffer'," (product.astro:66) | Reads as one product priced $10 to $100. Replace with two offers: $10 per user per month and $100 per user per year. | Software | both |
| 8 | "'FLSA overtime threshold tracking'," (product.astro:62) | "40-hour weekly FLSA overtime threshold tracking" (house wording). | Software | B |
| 9 | "is a separate offer priced per hospital: $1,000 or $1,500 a month by roster size." (product.astro:409) | Keep. Link "the service" to /pricing. Do not add the service's "up to 20 / 21 to 40 nurses" bands here: next to the $10 price they could read as an app cap. | Both | B, merge |
| 10 | FAQ has three questions; none on software versus service (product.astro:440 onward) | Add "What is the difference between the software and the service?" with both prices and both timelines. Codex: also refresh the FAQ against the current app. | Both | both |
| 11 | "Nothing to download. Nurses get a portal built primarily for their phone" (product.astro:451) | **DEPENDS ON 103.** If logins ship: lead with "Each nurse gets a login to a portal in their phone's browser." If not: do not promise the portal yet. | Software | B, orchestrator |
| 12 | "Nurses use a portal in their phone's browser." (product.astro:256) and the PortalFlow illustration | **DEPENDS ON 103.** Same choice as row 11. Codex: refresh screenshots, video and portal against the current app (live 1.31.1). | Software | both |
| 13 | "Billed to the facility, cancel anytime." (product.astro:432) | The founder confirms monthly and annual cancellation and how roster changes are billed, then records them in the dossier (open questions 6, 7). Keep "Users are added or removed as your roster changes". No user cap or minimum is stated: keep it that way. | Software | both |
| 14 | "ranks up to 3 eligible replacements in under two minutes" (product.astro:457) | B: allowed here (software-only claim). Codex: not independently timed; resolve first. Open question 13. | Software | B vs Codex |
| 15 | Site header button "Get your first schedule" (src/navigation.ts:36) shows on /product | Override the header on /product with "Try the interactive demo". | Software | B |
| 16 | "Come back only when a rule changes." (src/components/widgets/ScreenTour.svelte:11) | Can read as the manager setting rules alone. Say the rules are mapped with you in the guided setup session. | Software | B |
| 17 | No breadcrumb data; shares the default social image | OPTIONAL: add Home > Software breadcrumb; own social image. | Software | B |
| 18 | "That's the service." (product.astro:392) | No change: the right in-flow pointer. | Both | B |

### /pricing (`src/pages/pricing.astro`)
**Verdict: MUST.** This is the page AI tools cite for "how much does SimpleScheduleAI cost".

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "title: 'Pricing'," (src/pages/pricing.astro:7) and "One price per hospital, not per nurse" (pricing.astro:9) | Title "Pricing: Service and Software". Meta names both prices. Keep the URL (Codex). | Both | both |
| 2 | (nothing) after the two service tiers | Add a short "Two ways to buy" block. Service: our team runs it, $1,000 or $1,500 per hospital per month, first schedule inside two weeks. Software: your team runs it, $10 per user per month or $100 per year, every nurse and manager is a user, about four weeks with a guided setup session. Link "See software pricing" to /product#pricing. Never "no per-nurse fees" or a user cap in the software column. | Both | both |
| 3 | "Simple pricing for Critical Access Hospitals" (pricing.astro:100) | Name the offer: "Service pricing for Critical Access Hospitals", or scope the badge at line 99. | Service | A |
| 4 | "'@type': 'Service'," (pricing.astro:68) | Keep. Add a fixed id (`.../pricing#service`) so other pages point to one service record. | Service | both |
| 5 | "Billed monthly. No setup or per-nurse fees. Cancel anytime." (pricing.astro:132) | "Service plans are billed monthly. ..." so "no per-nurse fees" cannot cover the software. | Service | A |
| 6 | "Above 40 nurses or more than one facility?" (pricing.astro:133) | No change. This is the service cap, which the founder confirmed today. | Service | merge |
| 7 | "no software for your staff" (pricing.astro:22) | No change once the page is labelled as the service. | Service | A |

### / home (`src/pages/index.astro` and the widgets it shows)
**Verdict: MUST** (three items DEPEND ON 103).

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "No. Your staff never touches the software." (src/pages/index.astro:223, and the FAQ data at :65) | /product answers the same question the opposite way. "With the service, no. Your staff never touches the software..." The safe minimum either way. The extra line about the portal **DEPENDS ON 103**. | Service | A |
| 2 | "Excel and scheduling software still leave the work with you" (src/components/widgets/SoftwareVsService.astro:42) | See SoftwareVsService in section 4. | Service | A, B |
| 3 | "One price per hospital, not per nurse." (index.astro:251) | Keep. Add one line in the final call-to-action: "Would your team rather run the schedule itself? See the software, $10 per user per month." A: put the pointer at the bottom, not the hero. Codex: add a two-path choice just below the hero. Open question 15. | Both | A vs Codex |
| 4 | "Built a system your nurses never have to log into." (src/components/widgets/FounderSection.astro:25) | **DEPENDS ON 103.** If logins ship: "Built the scheduling engine behind both the service and the software." | Brand | A |
| 5 | "They have nothing to install and no login to remember." (src/components/widgets/RoleTabs.svelte:32) | **DEPENDS ON 103.** If logins ship: "With the service, ..." | Service | A |
| 6 | "const softwareAppSchema = {" (index.astro:30), which is a Service record | Rename the variable so nobody flips its type later; point it at the /pricing service id. | Service | A |
| 7 | "Try the interactive demo" (index.astro:103), the hero button | Keep (the demo serves both offers; A's search data: /simulator has the best search click rate of any non-blog page). | Both | A |

### /how-it-works (`src/pages/how-it-works.astro`)
**Verdict: SHOULD.**

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "We configure your rules before your first cycle." (src/pages/how-it-works.astro:146) | After it, add: "Would your team rather run the schedule itself? The software takes about four weeks to go live, with a guided setup session, and costs $10 per user per month." Link /product. Codex also wants a service-specific heading. | Both | both |
| 2 | Service record (how-it-works.astro:19 to 41) | Point it at the /pricing service id; keep its offers identical or drop them. | Service | A |
| 3 | "There is no software to install, nothing for your nurses to learn" (how-it-works.astro:135) | No change: correct for the service. | Service | A |

### /nurse-scheduling-software (`src/pages/nurse-scheduling-software.astro`)
**Verdict: MUST.** A's search data: 2,105 impressions, 1 click, average position 41 (2026-09-30 to
12-27). Keep it as the category buyer's guide and make it the page that explains both ways to buy.

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "'@type': 'SoftwareApplication'," (src/pages/nurse-scheduling-software.astro:16), described as a "service" | Delete. Once /product is indexed our site would carry two SoftwareApplication records named SimpleScheduleAI, priced $10 and $1,000. | Both | A, B |
| 2 | "'@type': 'Product'," with a $1,000 to $1,500 price range (nurse-scheduling-software.astro:52) | Delete. Replace both with a guide (Article) record that points to the /pricing service id and the /product software id, with no price. | Both | A, B |
| 3 | FAQ data and visible FAQ do not match (two questions each are missing from the other) | Build both from one list, as /ai-nurse-scheduling does. | Both | A |
| 4 | "SimpleScheduleAI is a flat monthly price per facility instead" (nurse-scheduling-software.astro:130) | Give both prices: software $10 per user per month ($100 per year), every nurse and manager counted; service flat $1,000 or $1,500 per hospital per month. | Both | A |
| 5 | "the nurse manager reviews a finished schedule instead of operating an app." (nurse-scheduling-software.astro:146, 712) | The portal half **DEPENDS ON 103**. Separately, "handles certifications" in the same answer is wrong today (no rule reads certifications): say "skill and unit competency". | Both | A |
| 6 | "when self-serve tools fit, and when a service beats them. Flat pricing, no IT setup." (nurse-scheduling-software.astro:11) | "...when a service fits better, and the two ways SimpleScheduleAI is sold." | Both | A |
| 7 | "SimpleScheduleAI is the AI-native nurse scheduling service" (nurse-scheduling-software.astro:187), the quick answer | Add: "It is also sold as self-serve software for teams that want to run scheduling themselves." | Both | A |
| 8 | "Ranked shortlist, minutes" (nurse-scheduling-software.astro:297) | Wrong today: the service promises 1 hour in business hours. Service row: "within 1 hour (business hours)". Add a software row. | Both | A |
| 9 | "Service-run; first schedule inside two weeks via Excel upload, no IT" (nurse-scheduling-software.astro:323) | Split into two rows: service, and software ($10 per user per month, about four weeks with guided setup). Claude labels the first row "SimpleScheduleAI service"; Codex labels it "SSAI Managed". Open question 16. | Both | both (label differs) |
| 10 | "not just a software subscription" (nurse-scheduling-software.astro:373) and "SimpleScheduleAI prices differently" (:507) | Retitle to "How does SimpleScheduleAI work: service or software?" with one paragraph each. Line 507: "offers both models". | Both | A |
| 11 | "AI-Native Scheduling Service vs Software License: Which Fits a CAH?" (:606) and "The license sits underused" (:610) | Keep the heading (a real buyer question). Rewrite as an honest fit test: software fits a team with someone who can run it; the service fits a team with no one. Link both. | Both | A |
| 12 | "Flat monthly pricing. No IT setup." (nurse-scheduling-software.astro:724) | "Two ways to buy: the service at a flat monthly price, or the software at $10 per user." Add a "See the software" button. | Both | A |
| 13 | "usually in the $2 to $8 range" (nurse-scheduling-software.astro:504) | Our own software ($10 per user) sits above the range this page calls typical. Reword so the page does not imply we are the cheap per-user option; check the range against the dossier. | Both | A, merge |
| 14 | "Updated August 9, 2026" (nurse-scheduling-software.astro:179) | OPTIONAL: stale next to the "2027 Guide" title. | Both | A |

### /ai-nurse-scheduling (`src/pages/ai-nurse-scheduling.astro`)
**Verdict: MUST.**

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "Configure-it-yourself AI product" ... "Weak: adds operating burden" (src/pages/ai-nurse-scheduling.astro:357, 360) | This row describes our own software as weak, and wrongly (we map rules with the manager). Rename it as a competitor class; add a "SimpleScheduleAI software" row; relabel ours "SimpleScheduleAI service". | Both | both |
| 2 | "Neither describes a 25-bed critical access hospital" (ai-nurse-scheduling.astro:374) | Some CAHs do have a scheduler; for them the software fits. | Both | both |
| 3 | "removes the operating burden that stops self-serve tools from being used." (ai-nurse-scheduling.astro:54) | Add: "SimpleScheduleAI sells both: a service, and software with a guided setup session for teams that will run it." | Both | both |
| 4 | "SimpleScheduleAI is an AI-native nurse scheduling service, not a software license." (:382) | "The service version of SimpleScheduleAI works like this:" plus one line pointing to /product. | Service | both |
| 5 | "why an AI-native nurse scheduling service beats configure-it-yourself tools." (:11) | "...when a service fits better than running the software yourself." | Both | A |
| 6 | "'@id': 'https://simplescheduleai.com/ai-nurse-scheduling#service'," (:17) | A second service record with a different id. Point to the one /pricing id. | Service | A |

### /critical-access-hospital-scheduling (`src/pages/critical-access-hospital-scheduling.astro`)
**Verdict: SHOULD.** Keep the service as the recommendation (Codex agrees).

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "limited IT to operate a self-serve platform." (src/pages/critical-access-hospital-scheduling.astro:128) | Drop the clause; add "It is also sold as self-serve software for CAHs that want to run scheduling in-house." | Both | both |
| 2 | "What is the best scheduling software for a 25-bed hospital?" (:54) | Add the software sentence with its own timeline (about four weeks). | Both | A |
| 3 | "SimpleScheduleAI is an AI-native nurse scheduling service, not a software license." (:381) | "As a service, SimpleScheduleAI works like this:" | Service | both |
| 4 | "AI-native nurse scheduling. Flat monthly pricing. No IT setup." (:682) | OPTIONAL: add a /product button. | Both | A |

### /contact (`src/pages/contact.astro`, `src/components/ui/forms/ContactForm.astro`)
**Verdict: SHOULD.** Needed to count enquiries by offer.

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | The form's only dropdown asks how the visitor heard of us (`name="heard"`, ContactForm.astro:107) | Add "Which are you interested in? The service / The software / Not sure yet", and the matching column in the leads Apps Script. Codex adds: preselect it from the button that sent the visitor, ask roster size, staff count and role, and track each offer separately. Open question 8. | Both | both |
| 2 | "No spam. No software rollout. Excel is fine." (src/pages/contact.astro:63) | "No spam. Excel is fine." (a software buyer does roll out a nurse portal). | Both | both |
| 3 | "reply with your onboarding plan and timeline." (contact.astro:10) | No change: works for both. | Both | A |

### /about (`src/pages/about.astro`)
**Verdict: MUST.** AI tools read this page for "what is SimpleScheduleAI".

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "An AI-native nurse scheduling service for small Texas hospitals" (src/pages/about.astro:66) | Keep the service as the lead; subtitle adds "Hospitals that want to run scheduling themselves can use the same engine as software." | Brand | both |
| 2 | "This is an AI-native nurse scheduling service, not a software rollout." (about.astro:115) | "With the service, there is no software rollout." | Service | both |
| 3 | "Built the system so it works without your nurses touching any software." (about.astro:207) | **DEPENDS ON 103**, same fix as FounderSection. | Brand | A |
| 4 | "No new software rollout. No training burden." (about.astro:28) and "Scope of service" (:135) | Scope to the service ("For the service: ..."). | Service | A |

### /about/pradeep-pandey (`src/pages/about/pradeep-pandey.astro`)
**Verdict: SHOULD.**

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "for them: an AI-native nurse scheduling service." (src/pages/about/pradeep-pandey.astro:121) | Add "It is sold as a service, and as software for hospitals that run scheduling themselves." | Brand | both |
| 2 | "requires no software rollout for nursing staff." (pradeep-pandey.astro:131) | Scope: "in the service". | Service | A |
| 3 | "pricing, no IT setup. The first schedule ships in under two weeks." (:171) | No change (service band); OPTIONAL software link. | Service | A |

### /simulator (`src/pages/simulator.astro`, `src/components/demo-scheduler/DemoScheduler.svelte`)
**Verdict: SHOULD.**

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "we'll walk you through what next week's schedule would look like at your" (DemoScheduler.svelte:641) | Above the email form: "Two ways to use this engine: we run it for you (the service) or your team runs it (the software)", linking /pricing and /product. | Both | A, B |
| 2 | "checked against a few of the safety rules our scheduler uses." (simulator.astro:8) | Codex: label the demo plainly as a simplified demonstration, not the production app. The meta already says "a few of the safety rules"; add the same on the page. | Both | Codex |
| 3 | "The app never calls or texts nurses." (DemoScheduler.svelte:432) | No change: true for both. | Both | A |

### /roi (`src/pages/roi.astro`, `src/components/widgets/ROICalculatorWidget.svelte`)
**Verdict: SHOULD.** The calculator knows only the service fee.

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "Your roster size, for our monthly fee" (ROICalculatorWidget.svelte:349) and "Our fee (" (:380) | "for our service fee" / "Our service fee". | Service | both |
| 2 | "One price per hospital from our" pricing page (ROICalculatorWidget.svelte:366) | Add: "Prefer to run it yourself? The software is $10 per user per month." Link /product. | Both | B |
| 3 | The whole calculator | A: add a "We run it / Your team runs it" toggle with a user count now. Codex: label it as the service ROI now and build a separate software calculator later; never reuse the service savings for the software. B: toggle optional. Open question 9. | Both | A vs Codex |
| 4 | roi.astro page copy | No change: offer-neutral. | Both | A |

### /resources and the template page
**Verdicts: /resources OPTIONAL; /resources/nurse-schedule-template SHOULD (A) or OPTIONAL at next refresh (Codex).**
The template page is the site's highest-click non-blog page (97 clicks, 4,190 impressions in A's window).

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "SimpleScheduleAI is the operated version" (src/pages/resources/nurse-schedule-template.astro:312) | "SimpleScheduleAI offers both: software your manager runs, or a service where our team builds and checks the schedule." Both links. | Both | A (Codex: optional) |
| 2 | "Flat monthly pricing for small Texas hospitals." (nurse-schedule-template.astro:332) | OPTIONAL: add a software link. | Service | A |
| 3 | "when self-serve tools fit and when a service is better." (src/pages/resources/index.astro:44) | Still true. OPTIONAL: add a /product card. | Both | both |

### /rural-hospital-nurse-staffing-statistics
**Verdict: OPTIONAL.**

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "SimpleScheduleAI is an AI-native nurse scheduling service built for Texas Critical Access Hospitals" (src/pages/rural-hospital-nurse-staffing-statistics.astro:375) | OPTIONAL: "available as a service or as software". Data, licence and Dataset record: no change. | Service | both |

### /terms (`src/pages/terms.astro`)
**Verdict: MUST before the software is sold.** Codex calls it mandatory. Both want a lawyer.

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "we do not license software for your team" (src/pages/terms.astro:41) | Directly false once the subscription is sold. Replace with a statement naming both offers. | Both | both |
| 2 | "our nurse scheduling service." (terms.astro:7), "engaging with our scheduling service" (:26), "SimpleScheduleAI provides an AI-native nurse scheduling service" (:35) | Name both offers. | Both | both |
| 3 | "Pricing is a flat monthly fee by roster size" (terms.astro:55) | Keep under a "Service engagement" heading. Add a "Software subscription" section: who counts as a user and how mid-month roster changes are billed; monthly and annual cancellation and refunds; who creates accounts and looks after passwords; acceptable use; who owns the data and how to export it; what happens to data after cancelling; support scope (no 1-hour promise for the software); suspension for non-payment. | Both | both |
| 4 | "Scheduling drafts we produce for your organization" (terms.astro:127) | Add the same ownership statement for schedules and data the customer makes in the app. | Software | A |
| 5 | "paid to us in the most recent 30 days." (terms.astro:138) | Awkward for an annual prepaid plan. Lawyer's call. | Software | A |
| 6 | "const effectiveDate = 'June 8, 2026';" (terms.astro:10) | Update when changed. | Both | A |

### /privacy (`src/pages/privacy.astro`)
**Verdict: MUST before the software is sold.**

| # | Says now (file:line) | Change | Offer | Source |
| --- | --- | --- | --- | --- |
| 1 | "scheduling service for Critical Access Hospitals." (src/pages/privacy.astro:28) | Name both offers. | Both | both |
| 2 | The policy covers website forms, analytics and Google Sheets only | Add an app section (or a separate app notice linked from /product and the app's sign-in screen): what the app stores for each nurse and manager (names, logins, schedules, leave and swap requests, availability, in-app notices), hosting and other processors, cookies or session data, who can see what, security, deletion. Codex also lists subprocessors and retention. | Software | both |
| 3 | "We do not act as a HIPAA Business Associate in" (privacy.astro:71) | Confirm it also holds for the app (scheduling data only, no patient data). | Both | A |
| 4 | "relevant to an active conversation or service engagement." (privacy.astro:117) | Add how long app data is kept after a subscription ends. | Software | A |

### Pages and routes with no change (one line each)
- /ask: no change (noindex, nofollow; a service intro page).
- /proof-of-work and /proof-of-work/slides: no change (noindex investor pages; the quoted AI output is evidence, not our claim).
- /articles: no change (intro is offer-neutral).
- /blog, /category/*, /tag/* lists: no change.
- 404: no change.
- rss.xml and the statistics data feeds: no change in the files (the RSS description comes from `src/config.yaml`, see section 4).
- /alternatives/*: no change now (dormant, noindex). Before switching it on, its FAQ 2 and its single "SimpleScheduleAI" column need offer labels.
- /slides: OPTIONAL (noindex investor deck; founder's call whether it now says "service first, software to expand").
- /unlisted: remove the /product row ("Product Positioning Page", `src/pages/unlisted.astro:31`) on switch day.

---

## 4. Shared parts

| Part | Verdict | Says now (file:line) | Change | Source |
| --- | --- | --- | --- | --- |
| Header nav | MUST | "How it Works" (src/navigation.ts:10); no link to /product | Add a "Software" link to /product after How it Works. Codex: rename How it Works to "managed service" and add "Scheduling software". Claude: avoid "managed service" as a self-label (house rule); "How the service works" if renamed. Open question 3. | both (label differs) |
| Footer column | MUST | "title: 'Product'," (src/navigation.ts:42) holds only service pages | Rename (for example "Offers"), add "Scheduling Software" to /product, relabel "How It Works" as "How the Service Works". Codex: the footer calls service links "Product". | both |
| Footer brand line | MUST | "An AI-native nurse scheduling service for Critical Access Hospitals in Texas." (src/components/widgets/Footer.astro:44) | "AI-native nurse scheduling for Critical Access Hospitals in Texas. Our team runs it for you, or your team runs the software." Add it to the registry as a brand-level row. | both |
| Organization structured data (every page) | MUST | "description: 'AI-native nurse scheduling service for critical access hospitals in Texas.'," (src/layouts/Layout.astro:53) | Name both offers. Add `makesOffer` pointing to the /pricing service id and the /product software id. Add listings to `sameAs` only after each listing is fixed (section 6). Codex: one Organization, two offers, no invented ratings. | both |
| Site config | SHOULD | "We build a compliant schedule each cycle; you approve." (src/config.yaml:14) | The fallback description for any page without its own, and the RSS feed. Name both offers; drop "compliant" (stronger than the pages claim). OPTIONAL: the title template on line 13 uses an em dash in every page title; changing it rewrites every search title at once, so log it as one change. | A, B, Codex |
| llms.txt (a summary file written for AI tools) | MUST | "AI-native nurse scheduling service for Critical Access Hospitals" (public/llms.txt:3) | Brand-level opening naming both offers. Replace the "## Product" section with "Two ways to buy" (service and software, registry price lines word for word). Add /product and /simulator to Key Pages. Put "under two minutes" only under the software heading. | both |
| llms.txt roster line | MUST (new) | "up to 40 nurses on the roster (larger rosters and multi-facility groups by" (public/llms.txt:20) | The 40-nurse cap is service only (founder today). "The service's published prices cover up to 40 nurses; larger rosters by quote. The software is priced per user." No cap, no minimum, no "unlimited" for the software. | merge |
| SoftwareVsService widget (home page) | MUST | Column header "Scheduling software" (src/components/widgets/SoftwareVsService.astro:54); row text "You do, in the tool" (src/components/widgets/SoftwareVsService.astro:13) | Once we sell software, this table says our own second product leaves the work with you. Headers: "Excel" / "Typical scheduling software" / "SimpleScheduleAI service"; same for the mobile labels. One line under it: "Want to run it yourself? Our software is $10 per user per month." Or retire the widget (open question 14). | A, B |
| Page call-to-action boxes | SHOULD | for example "Flat monthly pricing. No IT setup." (nurse-scheduling-software.astro:724, critical-access-hospital-scheduling.astro:682) | Covered page by page in section 3. The shared CallToAction widget itself has no copy: no change. | A, B |
| Post call-to-action boxes | SHOULD | 27 live posts say "Flat monthly pricing" in the box (section 5) | Add "service" before the price wording at each post's next edit. Codex suggests "our managed scheduling service"; prefer "our scheduling service" (house rule against the "managed service" self-label). | both (wording differs) |
| Contact form | SHOULD | The only dropdown asks how the visitor heard of us (`name="heard"`, src/components/ui/forms/ContactForm.astro:107) | Add the offer question and its Apps Script column (section 3, /contact). | both |
| ROI widget | SHOULD | "Your roster size, for our monthly fee" (src/components/widgets/ROICalculatorWidget.svelte:349) | Label the fee as the service fee; add a one-line software pointer (section 3, /roi). | both |
| ROI email and lead notices (Apps Script copy) | MUST (live defect) | "you get a ranked list in under two minutes." (docs/ops/leads-apps-script.md:308) | Fix now (section 1). Line 314: "Our service fee (". Later: carry the contact form's offer field into the lead notice (lines 332 to 333). | B |
| Sitemap filter | MUST on switch day | "!page.includes('/product') &&" (astro.config.ts:76) | Delete lines 73 to 76 in the same commit as the noindex removal. It is a substring match, so do not keep a narrower version. | both |
| robots.txt, _headers, netlify.toml, manifest, PageLayout | NO CHANGE | nothing touches /product | None. | B |
| Header and CallToAction widgets | NO CHANGE | no fixed copy | None (the /product header override is done in product.astro). | B |
| Default social image; stray `public/social.png` | OPTIONAL | social.png is an unrelated template image, served publicly | Delete social.png; optional /product social image. | B |
| LandingLayout.astro | OPTIONAL | an unused template leftover with a "Download" button to a GitHub page | Delete for tidiness. | B |

### Go-live switch checklist

**Before the switch (all done, any order):**
1. Open questions 1 and 2 answered; item 120 pushed; software terms confirmed (questions 6, 7).
2. /terms software section live; /privacy app section live.
3. Section 2 step 3 done: dossier, registry, governance map, positioning rules and test, page scan,
   keyword registry, skills and checklists.
4. /product rows 2 to 16 done (rows 11 and 12 per question 1).
5. /nurse-scheduling-software no longer carries a SoftwareApplication or a priced Product; /pricing's
   Service record has its fixed id.
6. Shared copy done: Organization description and `makesOffer`, footer line, SoftwareVsService,
   config.yaml, llms.txt (both rows).
7. The live defect fixed and the Apps Script redeployed.
8. Post MUST items batched in one commit and logged as one change (open question 10).

**The switch (one commit; pushing it deploys the site):**
9. `src/pages/product.astro:17`: delete the noindex line.
10. `astro.config.ts:73-76`: delete the comment and the /product exclusion.
11. `src/navigation.ts`: header "Software" link and footer software link.
12. `src/pages/unlisted.astro`: remove the /product row.
13. At least two in-text links to /product besides nav and footer: the /pricing comparison block,
    /nurse-scheduling-software, and the SimpleScheduleAI entry in `/blog/best-nurse-scheduling-app` if
    the founder wants it (question 5).
14. Optional first: add `product` to the smoke test's key routes so a build that drops the page fails.
15. Run `npm run build && npm run smoke && npm run site-hygiene`, `npm run check-links`,
    `npx astro check`, and Prettier on the changed files only.

**After deploy:**
16. On the live page code (Cloudflare caches for hours): /product has no noindex; `sitemap-0.xml`
    lists /product once; the structured data passes Google's Rich Results Test (one SoftwareApplication
    with two offers; the Organization's offers resolve).
17. Google Search Console: inspect and request indexing for /product and /pricing. IndexNow
    (`npm run indexnow`) is the founder's to run or name.
18. `npm run change-log` entries for the go-live and each shared-copy change. Re-run the AI price
    questions after 28 days (D suggests adding "Does SimpleScheduleAI sell self-serve software as well as
    a service, and what does each cost?" to `scripts/llm-citation-check.mjs`).
19. Then the listings (section 6).

---

## 5. Posts and articles

**Fix patterns** (from C, adapted to today's decisions):
- **APP** (DEPENDS ON 103): make "the service" the subject. If nurse logins ship, add: "Our self-serve
  software has a phone-browser nurse portal for schedules, leave and swap requests and per-diem
  availability; the manager approves every request." Never "native app", "self-scheduling" or "claim
  open shifts" (true for neither offer; check-blog rule 9a fails them).
- **IDENT**: "The service is not software you run. SimpleScheduleAI also sells self-serve software for
  hospitals that want to run scheduling themselves, with a guided setup session."
- **FIT**: "If your hospital wants to run scheduling itself, the service is not the fit, but our
  self-serve software is." Keep true exclusions (multi-site systems, payroll or EHR integration,
  physicians). Do not keep the Texas exclusion (see TX).
- **PRICE**: put "service" in the subject ("SimpleScheduleAI's service is a flat ...", "Cost (service):",
  table header "SimpleScheduleAI (service)"). Optionally add the software price. Never put "no per-nurse
  fees" next to the software.
- **TX** (new): "Our focus is Texas Critical Access Hospitals. Hospitals in other states can talk to us
  too; their state's own staffing laws are not built into the rule checks."
- **CAP** (new): "The service's published prices cover rosters up to 40 nurses." Say nothing about a
  cap or minimum for the software, and never "unlimited".

**Holds.** Almost every file was edited after 2026-12-02, so it is inside its 28-day measurement hold.
"Hold clears" = last edit + 28 days (C's method; GSC data lags about 2 more days). Codex and C agree:
ship the MUST items at launch anyway in one batch and log it as one change (open question 10).

**Found by.** "both" = C and Codex's list of the 16 strongest conflicts. "C" = Claude only; Codex's
list of 42 posts to refine was not in the condensed copy by name, so a "C" file may be on it.
"Codex" = Codex only. "merge" = found in this check.

Changes column: M / 103 / S = number of MUST, DEPENDS ON 103 and SHOULD lines in the file.

| # | File | Verdict | M / 103 / S | Main line (quote, line) | Hold clears | Found by |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | post/nurse-scheduling-software-pricing | MUST (TX) | 5 / 0 / 1 | "SimpleScheduleAI charges $1,000 or $1,500 a month, flat" (L26). Also L103, L176, L229 (one price for the brand), L179 Texas | 2027-01-27 | C, Codex (most valuable of its 42) |
| 2 | post/inhouse-health-vs-simplescheduleai | MUST | 3 / 0 / 5 | "SimpleScheduleAI is a different category" (L32; C wrote L31). Also L125, L259 | 2027-01-27 | C |
| 3 | post/m7-health-vs-simplescheduleai | MUST | 2 / 0 / 2 | "Why does SimpleScheduleAI use a managed service model instead of software?" (L308). Also L65 | 2027-01-27 | both |
| 4 | post/build-vs-buy-hospital-scheduling-software | MUST (TX) | 4 / 1 / 1 | "Why Did We Build One and Not Sell It as Software?" (L114, and its contents link L39). Also L45, L138 "we are the wrong answer", L126 and L138 Texas | 2027-01-11 | both (heading Codex; L138 merge) |
| 5 | post/best-nurse-scheduling-software-critical-access-hospitals | MUST (TX) | 2 / 1 / 2 | "not the right fit for ... facilities that want self-serve configuration control" (L559). Also L180 "Not a self-serve platform you configure and run yourself." | 2027-01-27 | both (L180, L181 merge) |
| 6 | post/best-scheduling-software-25-bed-hospital | MUST | 1 / 1 / 2 | "It also does not suit organizations that want to operate self-" (L480) | 2027-01-27 | both |
| 7 | post/what-is-nursegrid-manager | MUST (TX) | 1 / 1 / 3 | "It is also not the fit for a hospital outside Texas or a roster above 40 nurses." (L337; its app half depends on 103). Also L310 | 2027-01-27 | both |
| 8 | post/best-tcp-alternative-for-cah | MUST | 1 / 4 / 0 | "SimpleScheduleAI is an AI-native nurse scheduling service, not a self-serve platform." (L289) | 2027-01-27 | C |
| 9 | post/qgenda-vs-shiftwizard-vs-simplescheduleai | MUST (TX) | 1 / 3 / 4 | "You are outside Texas, or your roster is above 40 nurses." (L178). Also L30, L143, L176 (app) | 2027-01-27 | C (L178 merge) |
| 10 | post/shiftwizard-vs-managed-service | MUST | 1 / 2 / 1 | "We are not a self-serve scheduling platform" (L240) | 2027-01-20 | C |
| 11 | post/m7-health-alternatives | MUST (TX) | 2 / 0 / 2 | "We are not right for a hospital that wants to run and configure its own platform" (L365). Also L196 "Texas only, and 25 beds or fewer" | 2027-01-27 | C (L196 merge) |
| 12 | post/schedule360-alternatives | MUST | 1 / 1 / 2 | "SimpleScheduleAI does not suit a hospital that wants to run and configure its own scheduling system" (L208). Also L229 no staff app | 2027-01-27 | C (L229 merge) |
| 13 | post/what-is-symplr-smart-square | MUST | 1 / 1 / 2 | "Its published pricing covers rosters of up to 40 nurses." (L322). Also L319 "There is no staff app." | 2027-01-19 | C (L322 merge) |
| 14 | post/medical-scheduling-software-buyer-guide | MUST | 1 / 0 / 1 | "are not software platforms the hospital operates" (L77) | 2027-01-08 | both |
| 15 | post/cna-patient-ratio-laws-by-state | MUST | 1 / 0 / 0 | "not right for a hospital that wants to run and configure its own platform" (L177) | 2027-01-20 | C |
| 16 | post/critical-access-hospitals-in-texas | MUST | 1 / 0 / 1 | "We are not right for a hospital that wants software it configures and runs itself." (L654). Box L675 says "no per-nurse fees" | 2027-01-19 | C |
| 17 | post/healthcare-scheduling-crisis | MUST | 1 / 0 / 0 | "SimpleScheduleAI is not a self-serve software tool." (L264) | 2027-01-19 | both |
| 18 | post/how-to-choose-nurse-scheduling-software | MUST (TX) | 1 / 0 / 0 | "not the right fit for a hospital that wants to configure and run scheduling in-house" (L144) | 2027-01-19 | both |
| 19 | post/nurse-schedule-generator | MUST | 1 / 0 / 0 | "a self-serve generator fits that workflow better than we do" (L169) | 2027-01-19 | C |
| 20 | post/nurse-scheduling-software-vs-excel | MUST | 1 / 0 / 0 | "SimpleScheduleAI is not a software platform you configure yourself" (L147) | 2027-01-19 | both |
| 21 | post/nursing-scheduling-software-ai | MUST (TX) | 2 / 0 / 0 | "SimpleScheduleAI is an AI-native nurse scheduling service, not a self-serve AI tool." (L148). Also L156 "outside Texas" | 2027-01-19 | C |
| 22 | post/what-automated-nurse-scheduling-actually-means | MUST | 1 / 0 / 0 | "not a software tool that helps the nurse manager build it faster." (L198) | 2027-01-27 | both |
| 23 | post/what-is-per-diem-nursing | MUST (TX) | 1 / 0 / 0 | "hospitals outside Texas today, or facilities that want only a self-serve app" (L151) | 2027-01-19 | C |
| 24 | post/deputy-alternatives-healthcare | MUST (TX) | 1 / 0 / 4 | "The service covers Texas only, and it does not schedule physicians." (L182) | 2027-01-27 | C (L182 merge) |
| 25 | post/best-scheduling-software-icu-nurses | MUST (TX) | 2 / 0 / 2 | "The service covers Texas only" (L223). Also L225 "you are outside Texas" | 2027-01-27 | C (L223, L225 merge) |
| 26 | post/best-charge-nurse-scheduling-software | MUST (TX) | 2 / 0 / 1 | "The service covers Texas only, and it does not schedule physicians." (L196). Also L198 | 2027-01-27 | C (L196, L198 merge) |
| 27 | post/how-to-stay-cms-compliant-nurse-scheduling | MUST (TX) | 1 / 0 / 0 | "SimpleScheduleAI is not the right fit for hospitals outside Texas." (L223) | 2027-01-26 | merge (C: no change) |
| 28 | post/nurse-scheduling-no-it-department-rural-hospital | MUST (TX) | 5 / 0 / 1 | "the service is Texas-only at this stage." (L160). Also L10 "Texas-only managed", L102, L106, L111; box L125 "No per-nurse fees" | 2027-01-19 | Codex (L106); rest merge (C: no change) |
| 29 | article/where-does-your-nurse-schedule-live | MUST (TX) | 1 / 1 / 0 | "It is also not built for hospitals outside Texas or rosters above 40 nurses." (L152; its app half depends on 103). Also L146 | 2027-01-19 | C (TX, cap merge) |
| 30 | article/rural-obstetrics-readiness-act-nurse-training | MUST (TX) | 1 / 0 / 0 | "We do not serve hospitals outside Texas." (L172) | 2027-01-20 | merge (C: no change) |
| 31 | article/cms-c-0896-emergency-protocols-critical-access-hospitals | MUST (TX) | 1 / 0 / 0 | "we are not the right fit for a hospital outside Texas or above 25 beds." (L168) | 2027-01-20 | merge (C: no change) |
| 32 | article/cms-care-rule-cah-emergency-training | MUST (TX) | 1 / 0 / 0 | "we are not the right fit for a hospital outside Texas or above 25 beds." (L182) | 2027-01-20 | merge (C: no change) |
| 33 | article/rural-health-transformation-deadline-nurse-salaries | MUST (TX) | 1 / 0 / 0 | "we are not the right fit for a hospital outside Texas or above 25 beds." (L234) | 2027-01-06 | merge (C: no change) |
| 34 | article/grow-your-own-nurses-texas-rural-grants | MUST (TX) | 1 / 0 / 0 | "We are not the right fit for a hospital outside Texas or above 25 beds." (L214) | 2027-01-06 | merge (C: no change) |
| 35 | article/texas-rural-health-transformation-signed-contracts | MUST (TX) | 1 / 0 / 0 | "We are not the right fit for a hospital outside Texas or above 25 beds." (L185) | clear now | merge (C: no change) |
| 36 | post/best-nurse-scheduling-app | DEPENDS ON 103 | 0 / 6 / 3 | "SimpleScheduleAI takes the no-app route" (L31). Also L80, L376, L400, L418; L192 "SimpleScheduleAI is not a traditional app" | 2027-01-27 | both (L192 Codex) |
| 37 | post/shiftwizard-alternatives | DEPENDS ON 103 | 0 / 3 / 5 | "nurses do not view schedules or submit shift trades through our system directly." (L468) | 2027-01-27 | C |
| 38 | post/aladtec-alternatives | DEPENDS ON 103 | 0 / 1 / 4 | "No staff-facing mobile app; nurses do not view schedules" (L197) | 2027-01-27 | C |
| 39 | post/nursegrid-alternatives | DEPENDS ON 103 | 0 / 3 / 1 | "The honest tradeoff is no nurse-facing mobile app" (L38) | 2027-01-27 | C |
| 40 | post/smart-square-alternatives-small-rural-hospitals | DEPENDS ON 103 | 0 / 1 / 3 | "No staff-facing mobile app; nurses do not view schedules" (L180) | 2027-01-27 | C |
| 41 | post/tcp-scheduling-software-vs-managed-service | DEPENDS ON 103 | 0 / 4 / 0 | "SimpleScheduleAI does not have a nurse-facing app." (L31) | 2027-01-27 | C |
| 42 | post/onshift-alternatives | DEPENDS ON 103 | 0 / 1 / 2 | "No staff-facing mobile app; nurses do not view schedules" (L179) | 2027-01-27 | C |
| 43 | post/free-nurse-scheduling-software | DEPENDS ON 103 | 0 / 1 / 1 | "that is not what SimpleScheduleAI is." (L156) | 2027-01-27 | C |
| 44 | post/hospital-staff-scheduling-software-critical-access | DEPENDS ON 103 | 0 / 1 / 1 | "does not include a nurse-facing self-service mobile app" (L149) | 2027-01-26 | C |
| 45 | post/hospital-staffing-software-features-cah | DEPENDS ON 103 | 0 / 1 / 1 | "staff self-service portals, or multi-site management, SimpleScheduleAI is not the right fit" (L156) | 2027-01-19 | both |
| 46 | post/kronos-nurse-scheduling-problems-small-hospitals | DEPENDS ON 103 | 0 / 1 / 1 | "wants a staff-facing self-service app where nurses pick up and swap shifts" (L123) | 2027-01-19 | both |
| 47 | post/nurse-scheduling-app-login-problems | DEPENDS ON 103 | 0 / 2 / 0 | "SimpleScheduleAI does not give them that." (L151). Also L145 | clear now | C |
| 48 | post/cyclical-scheduling-vs-self-scheduling-small-hospital | DEPENDS ON 103 | 0 / 1 / 0 | "Nurses do not log in, bid on open shifts, or claim them." (L189; keep "no bidding, no claiming") | 2027-01-19 | C |
| 49 | post/qgenda-alternatives | DEPENDS ON 103 | 0 / 1 / 2 | "No staff-facing mobile app; if nurse self-service features are a priority" (L192) | 2027-01-27 | C (L192 merge) |
| 50 | post/ukg-alternatives-small-hospitals | DEPENDS ON 103 | 0 / 1 / 2 | "No staff-facing mobile app; if nurse self-service shift pickup is a priority" (L182) | 2027-01-27 | C (L182 merge) |
| 51 | post/nurse-scheduling-software-reliability-crashes | DEPENDS ON 103 | 0 / 1 / 0 | "Your nurses never log into our software." (L127) | 2027-01-20 | C |
| 52 | post/nurse-staffing-models | DEPENDS ON 103 | 0 / 1 / 0 | "Your nurses never log in to anything." (L179) | 2027-01-19 | C |
| 53 | post/nursing-staff-scheduling-small-hospital | DEPENDS ON 103 | 0 / 1 / 0 | "Your staff never touches the software." (L225) | 2027-01-20 | both |
| 54 | post/prn-pool-critical-access-hospital | DEPENDS ON 103 | 0 / 1 / 0 | "Your PRN nurses never log in to anything." (L139) | 2027-01-25 | C |
| 55 | post/self-scheduling-manager-workload-trap | DEPENDS ON 103 | 0 / 1 / 0 | "entered by the manager during setup, not submitted by the nurse" (L191) | 2027-01-19 | C |
| 56 | post/self-scheduling-problems-critical-access-hospital | DEPENDS ON 103 | 0 / 1 / 0 | "nurses do not submit preferences directly into a self-service portal." (L171) | 2027-01-19 | C |
| 57 | post/why-nurse-managers-stop-using-scheduling-automation | DEPENDS ON 103 | 0 / 1 / 0 | "Your staff never touch software." (L184) | 2027-01-19 | both |
| 58 | post/best-nurse-scheduling-software-2026 | SHOULD | 0 / 0 / 3 | "Flat monthly price by roster size" with "No per-nurse or setup fees." (L254). Also L83, L633 | 2027-01-27 | C |
| 59 | post/smartlinx-alternatives | SHOULD | 0 / 0 / 3 | "Flat monthly price by roster size" with "No per-nurse or setup fees." (L195) | 2027-01-27 | C |
| 60 | post/ai-nurse-scheduling-vs-traditional | SHOULD | 0 / 0 / 2 | "with a managed service model" (L36). Also L294 | 2027-01-26 | C |
| 61 | post/aladtec-vs-managed-service | SHOULD | 0 / 0 / 2 | "SimpleScheduleAI uses flat monthly pricing" (L272). Also L429 | 2027-01-27 | C |
| 62 | post/best-nurse-scheduling-software-texas | SHOULD | 0 / 0 / 2 | "No per-nurse fees, no setup fees." (L202). Also L72 | 2027-01-27 | C |
| 63 | post/best-per-diem-nurse-scheduling-software | SHOULD | 0 / 0 / 2 | "No per-nurse or setup fees." (L193). Also L97 | 2027-01-27 | C |
| 64 | post/switching-from-excel-to-nurse-scheduling-software | SHOULD | 0 / 0 / 2 | "There is no platform for the manager to master" (L172). Also L193 | clear now | C |
| 65 | post/healthcare-staffing-software-small-hospitals | SHOULD | 0 / 0 / 1 | "SimpleScheduleAI is $1,000 a month for up to 20 nurses" (L174). OPTIONAL: table cell L66 "Service model, not self-serve software" (merge) | 2027-01-19 | C |
| 66 | post/nurse-scheduling-software-minimum-employees | SHOULD | 0 / 0 / 1 | "our published pricing covers rosters up to 40 nurses." (L137). Codex: do not imply a software seat minimum either | 2027-01-19 | both |
| 67 | post/ukg-too-complex-small-hospital | SHOULD | 0 / 0 / 1 | "There is no platform to configure or maintain." (L221) | 2027-01-20 | C |
| 68 | post/physician-medical-staff-scheduling-small-hospital | SHOULD (TX) | 0 / 0 / 1 | "for hospitals outside our Texas Critical Access focus" (L172) | clear now | merge (C: no change) |
| 69 | post/ukg-migration-small-hospital | SHOULD (TX) | 0 / 0 / 1 | "or for a hospital outside our Texas Critical Access focus." (L199) | 2027-01-19 | merge (C: no change) |
| 70 | post/nurse-staffing-texas-2026 | SHOULD (TX) | 0 / 0 / 1 | "a hospital outside Texas that needs another state's compliance rules out of the box." (L117; already true, reword to focus) | 2027-01-19 | merge (C: no change) |
| 71 | post/rural-texas-hospital-nurse-scheduling-2026 | SHOULD (TX) | 0 / 0 / 1 | "a facility outside Texas that needs another state's compliance rules out of the box." (L166; same) | 2027-01-19 | merge (C: no change) |
| 72 | post/nurse-scheduling-software-implementation-time | SHOULD | 0 / 0 / 1 | "Onboarding takes 3 to 5" (L201). Codex: split service timing (3 to 5 days, first schedule inside two weeks) from software timing (about four weeks). C: no change, the paragraph is scoped to the service | 2027-01-25 | Codex (C disagrees) |
| 73 | post/nurse-scheduling-software-small-hospital | SHOULD | 0 / 0 / 1 | Call-to-action box: "Flat monthly pricing for Texas Critical Access Hospitals, no per-nurse fees." (L208) | 2027-01-19 | Codex (box count), merge |
| 74 | post/managed-service-vs-scheduling-software | OPTIONAL | 0 / 0 / 0 (1 optional) | "How Does SimpleScheduleAI Work as a Managed Service?" (L311). The best place on the blog to say we sell both and link /product | 2027-01-25 | both (Codex: most valuable of its 42) |

Notes on single-audit findings:
- Only Codex: best-nurse-scheduling-app L192, build-vs-buy L114 and L39 (the heading), nurse-scheduling-no-it-department L106, implementation-time.
- Only this merge check: the Texas lines (C kept the Texas exclusions on purpose and marked 12 of the 25 files no change), the 40-cap lines (symplr L322, qgenda-vs L178, where-does L152), the "no staff app" lines in three SimpleScheduleAI profiles C missed (qgenda-alternatives L192, ukg-alternatives L182, schedule360 L229), best-CAH L180 and L181, build-vs-buy L138.
- Bed limits ("above 25 beds") appear next to most Texas lines. They are left alone until open question 18 is answered.

### Posts whose call-to-action box carries the price wording

Codex counted 12 posts "with flat price in the CTA box". This check found no box with a dollar figure.
It found 27 live posts whose box says "Flat monthly pricing" (or close). Four of them also say "no
per-nurse fees", which reads wrongly next to a public per-user price: fix those first.

- **Box also says "no per-nurse fees" (fix with the launch batch):** critical-access-hospitals-in-texas
  (L675), nurse-scheduling-no-it-department-rural-hospital (L125), nurse-scheduling-software-pricing
  (L203), nurse-scheduling-software-small-hospital (L208).
- **Box says flat pricing only (add "service" at the next edit):** best-nurse-scheduling-app (L401),
  best-nurse-scheduling-software-2026 (L596), best-nurse-scheduling-software-critical-access-hospitals
  (L578), best-nurse-scheduling-software-texas (L567), best-tcp-alternative-for-cah (L374),
  can-nurses-trust-ai-generated-schedule (L191), cms-pbj-reporting-scheduling-software (L176),
  december-nurse-callout-surge-cah (L198), fair-holiday-rotation-nurses-cah (L205),
  free-nurse-schedule-templates (L161), healthcare-scheduling-crisis (L338),
  how-to-choose-nurse-scheduling-software (L163), how-to-stay-cms-compliant-nurse-scheduling (L244),
  inhouse-health-vs-simplescheduleai (L232), nurse-scheduling-software-minimum-employees (L156),
  nurse-staffing-texas-2026 (L134), nursing-scheduling-software-ai (L175),
  texas-nursing-overtime-compliance-cah (L288), ukg-migration-small-hospital (L219),
  ukg-too-complex-small-hospital (L248), what-is-a-critical-access-hospital (L104),
  what-is-clinical-scheduling (L146), what-is-per-diem-nursing (L155).

Wording: "Flat monthly pricing for the service." Do not use "our managed scheduling service" (Codex's
wording) as a self-label.

### No change

57 posts and 19 newsroom articles need no change (names in the collapsed list at the end).

Also wrong today, not a two-offer issue (C): aladtec-vs-managed-service L114 and ukg-too-complex L194 say
"Contact for pricing" in the SimpleScheduleAI column although we publish a price; smart-square L577 says
"produces a first draft in days" (house rule: first schedule inside two weeks); 8 roundups use the
image alt text "SimpleScheduleAI nurse scheduling managed service", a banned self-label.

---

## 6. Directories and listings

Rule for every fix (D, Codex agrees): one offer per listing, its own price, plus one cross-offer line with
no web address in it. Software listings: "$10 per user per month, or $100 per user per year. Every nurse
and manager on the roster is a user. No setup fees." State no user cap or minimum. Cross-offer line:
"Prefer our team to check every schedule for you? SimpleScheduleAI also runs scheduling as a service,
priced per hospital." (Leave the service number out of listings, so a price box never picks up $1,000
next to $10.) Company profiles use a brand-level block naming both offers, with Texas as the focus.
Point the website field at /product only after it is indexed. Quotes below are from the listings or the
listing kits, as D read them (2026-12-24 and 2026-12-30); this check did not re-fetch them.

| Order | Profile | Offer it represents | What is wrong (quote, source) | Fix |
| --- | --- | --- | --- | --- |
| 1 | Capterra US (product 10053102) | Software ($10 per user), but the text describes the service | Text says a scheduling team checks each draft, ready in two weeks, PDF files; support "24/7 (Live rep)" (sprint kit section 5). Founder's Codex note: "no staff accounts required" next to $10 per user | Software block plus cross-offer line; both prices; untick 24/7 live rep; remove "two weeks", "PDF", "team checks". Website /product once indexed. |
| 2 | GetApp | Software in the price box, service in the text | "$1,000 to $1,500 a month in the text; Thursday 3pm delivery; multiple drafts; a log 'with attribution'" (kit section 5). The change log never records "who" | Same Gartner login as Capterra; same text; one price; untick 24/7. |
| 3 | Software Advice | Unknown (blocks automatic reading) | Not read | Same Gartner login and text; founder checks it by eye. |
| 4 | Old Capterra India (id 1108519) and 7 or 8 regional copies | Service | Misspelt "SimplescheduleAI"; "managed service", "three AI-drafted schedule options" (hunt CSV) | Ask Gartner support to retire it or merge it into 10053102 (open question 20). Else same software text and fix the name. |
| 5 | SaaSHub (our only followed directory link) | Software ($10 per user), text from the service | "credential matching", "three scored draft options", "Nothing for nurses to log into", "Free trial", "Platforms Windows" (raw page, 2026-12-30) | Software block plus cross-offer line; platform Web; remove the free-trial tag. Point "Official pricing" at /product once indexed. Where the "Visit website" link points is open question 19. |
| 6 | G2 seller profile | Unknown (blocks bots) | An AI summary read it as an "appointment-booking vendor" (hunt) | Company page: brand block; category Nurse Scheduling. Software block on any product page under it. No review requests. |
| 7 | Crunchbase | Company | Not readable; last given software-only copy | Brand block; website = homepage. |
| 8 | LinkedIn company page | Company | Not measured | Brand block in About; tagline "AI-native nurse scheduling for Texas Critical Access Hospitals". |
| 9 | Wellfound | Company, labelled as the service | "SimplescheduleAI"; "AI-powered nurse scheduling managed service" (a banned self-label); page is noindex | Fix the spelling; brand-level one-liner. Low priority. |
| 10 | BuildVoyage | Software | "22 automated rule checks validate every draft." (stale: 23 now) | 22 to 23 (14 safety, 9 fairness); add the cross-offer line. |
| 11 | F6S | Company (unverified) | Location "Texas City, TX" (ledger 2026-07-23); July product copy | Brand block; fix the location to the Covina, CA address if unintended. |
| 12 | SoftwareSuggest, Exafol, ebool | Software | Not found or unverified on 2026-12-30 | Check when live; add the cross-offer line if the form allows edits. |
| 13 | ITQlick, TopBestAlternatives, Elion, SoftwareWorld, TechnologyCounter | Software (assumed) | Old kit A copy: "22 automated rule checks", "three scored draft options", "Nurses need no accounts" | Check each; where editable, use the sprint kit section 1 text plus the cross-offer line. |
| 14 | Product Hunt | Maker profile only; launch deferred | No public product page | At launch: software block, link /product. |
| keep | SourceForge (and Slashdot, same form) | Service, $1,000 to $1,500 per hospital | Listed as the service at the service price | **Keep as is (founder 2026-12-24).** |
| keep | AlternativeTo | Service | "managed nurse scheduling service", "$1000-$1500 per month" | **Keep as is (founder 2026-12-24).** |
| keep | GoodFirms | The free 2-month pilot | Keeps the free pilot offer | **Keep as is (founder 2026-12-24).** |
| none | business-software.com, foundigy, thetoolbus.ai, startupstash | Software | Not listed (site search or 404) | Nothing to fix; use the updated kit if they publish. |
| none | theorg.com | none | Not created | Optional: brand block if created. |

Before any listing changes, update the paste sources (D): `docs/seo/outreach/tier0-submission-kit.md`
(delete its old section A, which still says "Nurses need no accounts"; reverse line 33 "Do NOT submit
`https://simplescheduleai.com/product`" once indexed), `docs/seo/outreach/sprint-directory-kit-2026-11.md`
(landing page /product; add the cross-offer line), `docs/seo/directory-listing-sheet.md` (split into a
company block and a software block), and `docs/seo/backlink-plan-2026-07.md` (the SaaSHub reason and the
"never both models" rule). Log each fix in `docs/seo/backlink-ledger.md`. Add a listing to the
Organization's `sameAs` only after it is fixed.

---

## 7. Open questions for the founder

1. **Ship nurse logins (item 103) before /product goes live?** Evidence: PENDING.md item 103 is open;
   /product sells a nurse portal and counts every nurse as a user. Recommended: yes. Ship 103 and push
   120 first. If that will take longer than you want to wait, index /product without the portal promise
   (rows 11 and 12) and add it back when logins work.
2. **Does the separate live environment with sign-in on exist?** Evidence: facts dossier line 1231 makes
   it a launch requirement. Recommended: confirm it, write the date in the dossier; until then /product
   stays noindex.
3. **What do we call the software in the nav and on the page?** Evidence: B and A suggest "Software";
   Codex suggests "Scheduling software" and renaming How it Works to "managed service". Recommended:
   "Software" in the header, "Scheduling Software" in the footer; keep "How it Works" (no "managed
   service" self-label).
4. **/product title and target keyword?** Evidence: the current title overlaps the
   /nurse-scheduling-software head term; "nurse scheduling app" (351 impressions) is held by the
   best-nurse-scheduling-app post (B, GSC). Recommended: brand-led "SimpleScheduleAI Nurse Scheduling
   App: $10 per User"; register a distinct keyword in the keyword registry.
5. **Should best-nurse-scheduling-app feature our app?** Evidence: it ranks for "nurse scheduling app"
   and has 5 nurse-login lines plus L192 (C, Codex). Recommended: yes, once logins ship (question 1):
   add the app as an entry linking /product. Until then, fix the denials only.
6. **Annual plan cancellation wording?** Evidence: /product says "cancel anytime" for both plans; /terms
   has no software terms; the dossier records none (B, Codex). Recommended: monthly cancels any time;
   annual runs to the end of the paid year with no partial refund. A lawyer confirms; record it in the
   dossier.
7. **Who is billed as a user?** Evidence: /product says "Every nurse and manager on the roster is a
   user"; open cases are per-diem (PRN) nurses, leaders who only view, and nurses who leave mid-month.
   Recommended: everyone on the active roster plus each manager login, PRN included; removals stop
   counting from the next billing month. No cap and no minimum, as decided today.
8. **Contact form: add the offer question?** Evidence: no field today; the experiment needs enquiries
   split by offer (A, B, Codex). Recommended: yes, three options, preselected from the button that sent
   the visitor, plus the Apps Script column.
9. **Software ROI calculator now or later?** Evidence: A wants a toggle now; Codex says later and never
   reuse service savings. Recommended: later. For now label the fee "service fee" and add one software
   pointer line.
10. **Launch as one batch that overrides the measurement holds, or wait for holds to clear?** Evidence:
    most MUST posts clear between 2027-01-19 and 2027-01-27 (C). Recommended: one batch at launch,
    logged as one change. A false claim outranks a clean measurement. If item 103 pushes the launch past
    late January, the holds clear on their own. The Texas lines are wrong today, so they can go sooner.
11. **Legal review of /terms and /privacy?** Evidence: both audits flag it; nobody drafted legal text.
    Recommended: yes, before taking money for the software.
12. **Amend the "Never mix the two models in one page" rule (registry line 19, your rule of
    2026-07-06)?** Evidence: /product already breaks it on purpose (line 409); the /pricing comparison
    needs the same. Recommended: yes, to "one primary offer per page plus a labelled cross-offer line".
13. **Keep "under two minutes" on /product?** Evidence: B says it is allowed there; Codex says it was
    never timed independently. Recommended: time ten callouts on the live software and record the result
    in the dossier before indexing. Until then use "in minutes".
14. **SoftwareVsService widget: relabel or retire?** Evidence: its "Scheduling software" column would
    describe our own software wrongly (A, B). Recommended: relabel ("Typical scheduling software" /
    "SimpleScheduleAI service") and add the one software line.
15. **Home page: two-path choice under the hero (Codex) or one pointer at the bottom (A)?**
    Recommended: the bottom pointer at launch. Test the two-path choice later, once there is lead data by
    offer.
16. **Label for our row in comparison tables: "SimpleScheduleAI service" (Claude) or "SSAI Managed"
    (Codex)?** Recommended: "SimpleScheduleAI service" (house rule against the "managed" self-label).
17. **List the service as a second listing where a directory allows it?** Evidence: Codex says list it
    separately where supported; D says one offer per listing plus the cross-offer line. Recommended: no
    second listings now; use the cross-offer line.
18. **Is "25 beds or fewer" also a focus, not a limit, for the app?** Evidence: /product line 16 says
    "for hospitals of 25 beds or fewer"; 6 articles say "not the right fit ... above 25 beds"; today's
    decisions covered roster size and Texas but not beds. Recommended: treat beds like Texas for the app
    (focus wording); the service stays sized for CAHs.
19. **SaaSHub "Visit website" link: keep it on the homepage or move it to /product?** Evidence: it is our
    only followed directory link (D). Recommended: keep it on the homepage; point "Official pricing" at
    /product.
20. **File a Gartner ticket to retire the old Capterra India listing (1108519)?** Recommended: yes; it
    still says "managed service" and the old features.
21. **Separate booking link for software enquiries?** Evidence: /product and the service share one
    cal.com link (product.astro line 21). Recommended: yes, a "Software setup call" event or a tracking
    tag, so bookings split by offer.
22. **Approve the instruction and memory updates?** Evidence: `CLAUDE.md` and `AGENTS.md` line 5
    self-label "managed service"; 5 memory notes still describe /product as a future experiment (D).
    Recommended: yes, after the launch decision.
23. **Update the investor deck (/slides)?** Evidence: it says "This is why we're a managed service".
    Recommended: optional, after launch.

---

<details>
<summary>No-change posts (57) and newsroom articles (19)</summary>

**Posts:** 12-hour-hospital-shifts-scheduling, 8-hour-vs-12-hour-nursing-shifts, acuity-based-staffing-small-hospital, after-hours-callout-coverage-small-hospitals, can-microsoft-copilot-generate-nurse-schedule, can-nurses-trust-ai-generated-schedule (box), clinical-ladder-nursing, cms-pbj-reporting-scheduling-software (box), cost-of-losing-a-nurse-rural-hospital, critical-access-hospital-requirements, december-nurse-callout-surge-cah (box), fair-holiday-rotation-nurses-cah (box), fair-nurse-schedule-small-hospital, flexible-scheduling-nurses-small-hospital, float-pool-nursing-small-hospitals, free-nurse-schedule-templates (box), healthcare-workforce-management-cah, hipaa-compliant-nurse-scheduling-software, home-health-care-scheduling-vs-hospital, how-ai-builds-a-nurse-schedule, how-to-handle-nurse-callouts, how-to-reduce-nurse-overtime, is-ai-nurse-scheduling-safe, island-shifts-night-nurses-cah, joint-commission-nurse-staffing-standards, low-census-small-hospital, mandatory-nurse-overtime-by-state, night-shift-nurse-schedule-coverage, nurse-burnout-scheduling-cah, nurse-fatigue-scheduling-small-hospital, nurse-manager-scheduling-time-breakdown, nurse-manager-vs-charge-nurse, nurse-on-call-schedule, nurse-retention-strategies-rural-hospital, nurse-rostering-vs-scheduling-software, nurse-schedule-audit-trail, nurse-scheduling-metrics-small-hospital, nurse-staffing-coordinator, nurse-staffing-ratios-critical-access-hospital, nurse-staffing-relief-factor, nurse-to-patient-ratios-by-state, position-control-nursing, safe-harbor-nursing-texas, scheduling-software-vendor-acquisition-support, staffing-grid-nursing, texas-nursing-overtime-compliance-cah (box), vendor-support-decline-nurse-scheduling-software, what-is-a-baylor-shift, what-is-a-charge-nurse, what-is-a-critical-access-hospital (box), what-is-a-float-pool-nurse, what-is-a-nurse-manager, what-is-a-swing-bed, what-is-clinical-scheduling (box), what-is-nurse-rostering, what-is-nursing-overtime, what-is-the-nurse-scheduling-problem.

**Newsroom articles:** cms-cah-location-eligibility-review-2026, critical-access-conversion-nurse-staffing,
crush-rule-medicare-enrollment-30-days, dol-schedule-a-foreign-nurses-green-card,
hca-timpani-ai-nurse-scheduling-small-hospital, july-2026-nurse-strikes-staffing,
no-tax-on-overtime-hospital-nurses, northern-maine-medical-center-er-nurse-schedule,
nurse-shortage-or-retention-crisis-rural-hospitals, paid-clinical-hours-texas-nursing-students,
rural-emergency-hospital-bill-nurse-staffing, rural-hospital-closures-mortality-texas-jama,
rural-hospital-losses-nurse-staffing-cost, rural-hospital-networks-nurse-staffing,
st-charles-staffing-violations-detection-gap, texas-medicaid-expansion-earliest-date,
texas-medicaid-freeze-critical-access-hospitals, texas-medicaid-retroactive-coverage-2027,
will-ai-replace-nurses-montefiore-layoffs.

"(box)" = no text change in the body, but the call-to-action box gets "service" at the next edit (section 5).
The one draft post (nurse-shift-schedules-types-rotation-patterns) was not audited.

</details>
