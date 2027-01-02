# Positioning Registry: Service and Software

Reading scope: search this file for the topic and read the relevant section, including source dates and exceptions. Historical logs are linked at the end.

One source for every positioning-bearing phrase on the site and in the blog corpus.
SimpleScheduleAI sells two offers side by side, built on one AI engine (founder,
2026-12-30). The SERVICE: our scheduling team runs the scheduling for the hospital.
The SOFTWARE: the app at `/product`, which the hospital's own team runs. Neither
replaces the other, and there is no migration from one to the other. Each row below
gives the service wording and the software wording for the same token. Unless a page
says otherwise, its main offer is the service; `/product` leads with the software.
Older notes in the table say "service mode" for the service and "product mode" for
the software; read them that way.
Same authority level as the facts dossier for positioning phrases; GOVERNANCE.md
conflict rule applies (scripts > dossier > skill > checklist). The `pricing` row
mirrors `facts-dossier.md#product-truths`; on any drift, the facts dossier wins on
the numbers and this registry wins on the wording for each offer.

Hard guardrails that bind BOTH columns (facts-dossier.md#product-truths):
never the FLSA 8-and-80 calculation method; for any claim about what we do, say
"the 40-hour weekly FLSA overtime threshold", never "applicable FLSA overtime
threshold(s)" (founder 2026-10-26; the scheduler counts only the 40-hour workweek); never
credential/license-expiry tracking; never customers, pilot results, cohorts, or outcomes (offering the 30-day free pilot is fine);
pricing numbers SPLIT BY OFFER (founder 2026-07-06; software terms added 2026-12-30):
SERVICE = $1,000 / $1,500 flat monthly by roster size, up to 40 nurses (the 40-nurse
cap is the service's only), no per-nurse fees, no setup fees. SOFTWARE = $10 per user
per month or $100 per user per year, no setup fees; every nurse on the active roster
is a user, per diem included; managers are free; no user cap and no minimum, and never
"unlimited". NEVER "no per-nurse fees" next to a per-user price (software pricing IS
per-user).

Page rule (founder 2026-12-30; replaces the old "Never mix the two models in one
page"): every page has ONE main offer. The other offer appears only as one labelled
line (the `cross-offer` row) or, on buyer guides and the /pricing "Two ways to buy"
block, as a labelled comparison block. Guardrails: never attach one offer's price to
the other offer's benefits; never put "no per-nurse fees" next to a per-user price;
"under two minutes" is a software claim: it may appear anywhere the copy is about the software
(/product, software listings, the product video, software short videos, the labelled software
line), never in copy about the service (founder 2027-01-01); service-only promises (our scheduling team
checks every draft, the 1-hour and 3-hour callout times, nurses never log in) never sit
in a software sentence, and the nurse portal never sits in a service sentence. Texas
Critical Access Hospitals (25 beds or fewer) are the FOCUS of both offers, not a limit:
write "We focus on Texas Critical Access Hospitals; hospitals in other states are
welcome.", never "not a fit outside Texas" or "Texas only", and never claim another
state's staffing laws are built in.
No em-dashes or en-dashes in either column. No check-blog AI-tone phrases.

## Mapping table

| Token | Service (canonical, verbatim on site today; the main offer unless a page says otherwise) | Software (the app at /product; verbatim on /product and in labelled software lines) | Service source |
| --- | --- | --- | --- |
| `brand` (added 2026-12-30, founder) | AI-native nurse scheduling for Texas Critical Access Hospitals. | AI-native nurse scheduling for Texas Critical Access Hospitals. (Identical: it names the company, not an offer.) | Use where a page or listing speaks for the whole company and both offers: Organization markup, footer brand line, llms.txt opening, directory company descriptions. Never as a substitute for the offer self-label on an offer page. |
| `self-label` | An AI-native nurse scheduling service for Texas Critical Access Hospitals. | AI-native nurse scheduling software for Texas Critical Access Hospitals. (Confirmed founder 2026-12-30. Texas is the focus, not a limit.) | index.astro hero subtitle |
| `triad` | AI builds your schedule, our scheduling team checks it, you approve. No IT. | The AI builds your schedule, 23 automated rule checks (14 safety, 9 fairness) validate every draft, you approve. Runs in the browser, no installation, no IT department required. | index.astro hero subtitle |
| `triad-long` | Our AI builds your schedule. Our scheduling team checks every draft. Your manager approves. | The AI builds your schedule. Built-in quality checks validate every draft. Your manager approves. | how-it-works.astro DarkHero subtitle |
| `onboarding` (= landing FAQ 1, "How long does it take to get started?") | Under two weeks. You send us your staff list and shift structure via Excel. We configure the rules, run a test cycle, and hand you a draft schedule for review. No IT involvement required. | About four weeks, every step accounted for: staff Excel in, workspace set up, roster imported, units and rules configured in a guided setup session, DON trained, go live. No installation, no integration project. (Superseded 2026-07-05 by facts-dossier#product-truths setup-timeline; old "Under two weeks" product cell was STALE, never reuse.) | index.astro FAQ + faqSchema (service); product.astro FAQ 1 (product) |
| `delivery` | You get a PDF and Excel file by Thursday. That's it. | You export the schedule as an Excel workbook every cycle, and the change log as a CSV file. (Corrected 2026-12-30: the app exports Excel and a change-log CSV, not a PDF.) | index.astro FAQ 2 (second sentence) |
| `delivery-cadence` | Every Thursday: a post-ready schedule, a cost check, and the change log. Delivered at 3pm (or your chosen cadence). Just post and hand off. | Ready every Thursday 3pm (or your chosen cadence). No more spreadsheet chaos. Just post and hand off. | WeeklyPackage.astro title + subtitle (service copy updated 2026-07-12, landing redesign) |
| `callout` (= landing FAQ 5, "Who do we contact when there's a call-out at 2AM?") | Log the callout with us and the system generates up to 3 eligible replacement candidates with reasons, agency last, checked by our scheduling team, sent within 1 hour in business hours and 3 hours after hours (never "under two minutes": that is product-only, founder 2026-12-28). You pick, we update the schedule and send the corrected copy. No phone tree, and we're reachable if something unusual comes up. | Log the callout and the system ranks up to 3 eligible replacement candidates in under two minutes, with reasons, agency last: skills, role, charge coverage, overtime risk. You pick one and reach out to that nurse; once they accept, you record it and a corrected copy is ready to post. (Updated 2026-07-12 to match facts-dossier#product-truths callout-contact split: the manager contacts the nurse; the schedule does NOT auto-update.) | index.astro FAQ + faqSchema (service); product.astro FAQ 3 (product) |
| `pricing` | **Cost:** Flat monthly price by roster size: $1,000/month for up to 20 nurses, $1,500/month for 21 to 40 nurses. No per-nurse fees, no setup fees. | **Cost:** $10 per user per month, or $100 per user per year. Every nurse on the active roster is a user, per diem included. Managers are free. No setup fees. (Updated 2026-12-30, founder: managers are no longer counted as users.) | facts-dossier.md#product-truths (canonical) |
| `billing-terms` (added 2026-12-30, founder) | n/a (one flat monthly price per hospital; see `pricing`) | A nurse removed from the roster stops counting from the next month. The annual plan bills the roster at the start; nurses added later are charged for the rest of the year. The annual plan runs to the end of the paid year, with no partial refund. The monthly plan cancels any time. No user cap, no minimum. | facts-dossier.md#product-truths. Never "unlimited users". Legal wording on /terms may differ in form, never in substance. |
| `pricing-short` | $1,000 to $1,500 a month, by roster size. One price per hospital, not per nurse. | $10 per user per month, or $100 per user per year. No setup fees. | index.astro CallToAction subtitle, pricing.astro hero badge |
| `cta-primary` | Get your first schedule (href /contact) | Try the interactive demo (href /simulator) | index.astro Hero action |
| `cta-secondary` | Book a call with our team (href https://cal.com/gautham-8bdvdx/30min) | Book a call with our team (href https://cal.com/gautham-8bdvdx/30min). Identical in both modes. | index.astro Hero action |
| `faq-accounts` (landing FAQ 2, "Do my nurses need to create accounts or download anything?") | No. Your staff never touches the software. You get a PDF and Excel file by Thursday. That's it. | Nothing to download. Nurses get a portal that opens in their phone's browser: they see their schedule, send leave and swap requests, and give their per diem availability. The manager approves every request and exports the schedule to Excel. (Rewritten 2026-12-30: the app has a nurse portal; nurse logins, item 103, are treated as done for launch planning by founder decision 2026-12-30. The old "no nurse-facing app" cell is WRONG for the software, never reuse.) | index.astro FAQ + faqSchema (service); product.astro (software) |
| `faq-existing-system` (landing FAQ 3, "What if we already have a scheduling system?") | We are built to replace spreadsheets or a basic tool that doesn't enforce rules. We don't replace your EMR. We deliver the schedule so you don't have to build it. | It replaces spreadsheets or a basic tool that does not enforce rules. It does not replace your EMR. It builds the schedule so you do not have to. | index.astro FAQ + faqSchema |
| `faq-unit-rules` (landing FAQ 4, "How do you handle our unit-specific rules?") | We configure them before your first cycle. Charge nurse requirements, skill mix ratios, on-call limits: all mapped to your unit. Changes take effect the next cycle. | You set them once during onboarding. Charge nurse requirements, skill mix ratios, on-call limits: all mapped to your unit. Rule changes take effect the next cycle. | index.astro FAQ + faqSchema |
| `team-reference` | checked by our scheduling team / our scheduling team checks it (any "our scheduling team" construction) | validated by the built-in quality checks (23 automated rules) | index.astro, how-it-works.astro, pricing.astro |
| `escalation` (added 2026-07-12, founder commitments) | Named contact = Pradeep, co-founder; direct number shared at onboarding, NEVER published on a page. Coverage-blocking issues (uncovered shift, schedule cannot post): response within 1 hour in business hours, 3 hours after hours (softened from any-hour 2026-07-13 to avoid a single-point-of-failure 24/7 SLA). Everything else: same business day. Wrong draft: corrected copy the same day. Trust line: "If something slips on our side, you hear it from us first." | "Our support team stays a call away." NO 1-hour or any-hour commitments in product mode; the written protocol is a service-mode differentiator. | EscalationPromise.astro (how-it-works), pricing.astro reference line |
| `retainer-itemization` (added 2026-07-12) | Four groups on /pricing "What the month buys": The cycle runs / Someone is accountable / Changes are included / The paper trail. Rule changes are INCLUDED and uncapped ("applied for the next cycle"), consistent with faq-unit-rules. Manager summary = what-we-did ledger: schedules built, callouts covered, changes applied. | n/a (product pricing is per-user, no retainer framing) | pricing.astro monthBuys |
| `free-start` (added 2026-12-30, founder) | 30-day free pilot, counted from your first schedule. No card, no contract. (Short form under a button: "Start with a 30-day free pilot.") | 30-day free trial, counted from go-live. No card needed. (Never call the software's free start a "pilot".) | Founder answers 2026-12-30: both offers start free; the service's 30 days count from the first delivered schedule so the hospital lives with real callouts before paying. Pages, shared CTAs and every live post since 2026-12-30 (check-blog 12a1b: inside the CTA box, matched to its offer). check-blog 12a1 fails any other length. Terms (service engagement + software Price and billing) carry the same wording. |
| `cross-offer` (added 2026-12-30, founder page rule; folds in the old `product-to-service-upgrade` row of 2026-07-12) | On a service page, one labelled line, near the bottom: "Would your team rather run the schedule itself? See the software, $10 per user per month." (links /product) | On a software page: "Rather have all of it done for you? That's the service." (links /how-it-works; on /product it sits after the guided-setup section) | The ONLY sanctioned wording for mentioning the other offer outside a labelled comparison block. One per page. The line names its own offer and carries only that offer's price, never the other offer's benefits. index.astro final call to action (service); product.astro (software). |
| `no-it` | No IT involvement required. / No IT Setup / No new software for your staff. | No installation, no integration project, no IT department required. Runs in the browser; nurses use a portal in their phone's browser, with nothing to install. (2026-12-30: "nurses need no accounts" removed; it is wrong for the software.) Founder rules (2026-07-04): in product mode NEVER use the bald service-style claim 'No IT.'; always name what is absent (installation/integration/IT department). AND never claim the manager configures rules solo: setup is 'guided setup session' (vendor maps unit rules with the manager, once); only the ONGOING weekly cycle is manager-alone. Claiming solo rule-configuration contradicts our own anti-UKG/QGenda thesis that CAH managers cannot absorb configuration burden. | index.astro eyebrow, how-it-works.astro |
| `delivery-model-binary` | an AI-native nurse scheduling service: our team runs the software and checks every schedule, so the hospital does not run it itself | guided-setup software, not a self-configured platform the hospital integrates alone | Use this exact pair, do not re-derive. Service cell changed 2026-12-30: the old wording (our service called a managed service, set against "software the hospital runs itself") broke the self-label rule and now reads as if we sell no software (/product is live). |
| `guided-setup` | We configure your rules before your first cycle. | A guided setup session maps your unit rules with you, once. | CANONICAL STRING: always exactly 'guided setup session' (not 'guided onboarding session'/'one guided session'); load-bearing for the no-it founder rule |
| `shortlist-reasons` | ranked by skill match, competency for the unit, charge coverage, and overtime risk | the engine ranks by skill match, unit competency, charge coverage, and overtime risk | ADDED 2026-08-12 after a corpus sweep found SSAI claiming credential matching/filtering/enforcement in 51 places across 23 live files, including one live post asserting "Credential expiration dates are tracked against each nurse's profile". Inventory §4.6/§6.5: `staff.certifications` is a `string[]` with NO expiry dates and **is not consulted by any rule**; competency is a separate 1-5 integer WITH a hard rule (icu-competency) and a skill-mix soft rule. So: **NEVER** credential match / credential-filtered / credential enforcement / credential tracking / credential expiration in OUR voice. **ALWAYS** skill match, unit competency, charge-qualified, role. Competitor descriptions and statements of what a hospital NEEDS may keep the word "credential" — the ban is scoped to our own claims. |
| `fairness-record` | we can send you that record on request | you can export the per-nurse weekend and holiday distribution yourself | ADDED 2026-08-11 after the runbook step was written (`docs/ops/service-runbook.md` R1: DON or nurse manager emails, we send per-nurse night/weekend/holiday counts as PDF or spreadsheet, 1 business day, our scheduling team). Service form is BOUNDED to "on request" — never widen to "whenever you need it" / "any time", which reintroduces the 24/7 SLA shape the `escalation` row was deliberately softened to avoid. Product form is self-serve export, never "we send". |
| `system-maintains` | our scheduling team maintains the [per-diem bench / availability list / roster] and keeps it current | the software maintains the [artifact] and keeps it current | NEVER attribute roster/list maintenance to the '23 automated rule checks' (those validate drafts only); generic software subject is the honest product form (round-2 Major finding) |
| `setup-timeline` | Onboarding takes 3 to 5 business days. First schedule inside two weeks. | Setup takes about four weeks from roster upload to your first live schedule: a guided setup session maps your unit rules, then test cycles verify them before you go live. | FOUNDER RULE 2026-07-05: never carry service timelines into product mode. FOUNDER RULE 2026-08-10: the service pair is exactly TWO numbers and they are not interchangeable — **onboarding = 3 to 5 business days**, **first schedule = inside two weeks**. Any claim that the schedule itself lands in 48 hours, or "in days", or "3 to 5 days", is WRONG (it collapses the onboarding number onto the delivery number); swept out of 40 files on 2026-08-10 and gated in `check-blog.mjs`. Per-cycle DRAFT turnaround claims are separate from setup claims and must be clearly steady-state |
| `value-prop` | AI nurse scheduling for Texas Critical Access Hospitals. Send us your Excel roster, get back a checked schedule ready to post, with weekends shared fairly. | A fair schedule every cycle, without leaning on the same few nurses. Nurse scheduling software built for hospitals of 25 beds or fewer. (2026-12-30: 25 beds is the focus, not a limit; never word it as an exclusion.) | index.astro meta description, product.astro meta description |
| `promise-coverage` (added 2026-08-21; reworded 2026-12-22, founder: no "every shift covered" since the app can post named open shifts; 2026-12-22 again, founder: the point is load shared fairly, and overtime comes before agency, so no per diem/agency promise; hero now leads with the product line and this sits below the video) | A fair schedule every cycle. Weekends, holidays and extra shifts are shared across your whole team, not loaded onto the same few nurses. | A fair schedule every cycle. Weekends, holidays and extra shifts are shared across your whole team, not loaded onto the same few nurses. (2026-12-23: the per diem/agency line was dropped here too, for the same reason.) | index.astro (below the video), product.astro hero subtitle |
| `promise-predictability` (added 2026-08-21) | A schedule your nurses can build a life around, cycle after cycle. | A schedule your nurses can build a life around, cycle after cycle. | OutcomeStrip card 04 |
| `hours-returned` (added 2026-08-21; 2026-12-22: worded as our estimate, since there are no customers yet) | Most of those hours can go back to the floor. We estimate 1 to 2 hours of review a week remain. | Most of those hours can go back to the floor. We estimate 1 to 2 hours of review a week remain. | index.astro hero content |
| `accountability` (added 2026-08-21) **SERVICE-ONLY** | When something slips on our side, you have a name and a number, not a ticket queue. | *No product twin exists, by design. In product mode the hospital runs the software and there is no "our side" accountable for a schedule we did not build. Writing a twin would manufacture a support promise the product tier does not make.* | pricing.astro hero subtitle |
| `rotation-vs-agency` (added 2026-08-21) | An agency booking covers tonight. It doesn't change who gets asked tomorrow. | An agency booking covers tonight. It doesn't change who gets asked tomorrow. | index.astro FAQ |
| `excel-counter` (added 2026-08-21) | A spreadsheet does what you tell it. It won't tell you the shift has nobody charge-qualified on it. | A spreadsheet does what you tell it. It won't tell you the shift has nobody charge-qualified on it. | SoftwareVsService intro |
| `weekly-inputs` | Send us PTO, known constraints, or ED spikes. We take the "messy" data and process it into a clean, logical draft. | Enter PTO, known constraints, and ED spikes. The engine turns messy inputs into a clean, logical draft. | WeeklyCadence.astro step 02 |

Maintenance log addition 2026-08-11: added the `fairness-record` row, the first row created by the written-routine route rather than from existing copy. Sequence was runbook step first (`docs/ops/service-runbook.md` R1, founder-confirmed same day), then the registry row with its product-mode twin, then the wording became publishable. A pre-publish review had blocked the claim in `cyclical-scheduling-vs-self-scheduling-small-hospital.md` precisely because the runbook step did not exist yet; that is the intended order and worth repeating for the next unwritten routine (low census is the open one).

Maintenance log addition 2026-07-13: added `escalation`, `retainer-itemization`, and `product-to-service-upgrade` rows for the service-legibility batch (EscalationPromise.astro on /how-it-works, pricing.astro "What the month buys", product.astro upgrade line). Escalation response-time commitments are founder-set (Pradeep, co-founder; coverage-blocking 1hr in business hours / 3hr after; same-business-day otherwise).

Notes on the five landing FAQ answers: they map to rows `onboarding`, `faq-accounts`,
`faq-existing-system`, `faq-unit-rules`, and `callout`. The FAQ questions themselves are
mode-neutral and identical in both modes, except FAQ 5 where product mode drops the
"Who do we contact" framing and asks: "What happens when there's a call-out at 2AM?"

## Authoring rules for new service-mode content (blogs and pages)

(The heading keeps its old name because `scripts/lib/positioning-rules.mjs` links to its
anchor. Since 2026-12-30 the rules cover both offers.)

1. Any positioning-bearing claim (who builds, who checks, who delivers, what arrives,
   what it costs, how onboarding works) uses the column for the page's main offer
   VERBATIM: the service column by default, the software column on /product and in a
   labelled software line or comparison block. Do not paraphrase a row; quote it.
   The other offer appears only as the `cross-offer` row or a labelled comparison
   block (page rule at the top).
2. No novel "we do X for you" constructions outside this table. If a new one is truly
   needed, add a row (with its product-mode equivalent authored at the same time)
   BEFORE using the phrase. A service phrase without a software twin is a gap: write
   the twin in the same session, or mark the row SERVICE-ONLY with the reason.
3. Keep positioning claims out of H2s/H3s, table headers, and image alt text wherever
   possible. Headings carry the topic ("Callout coverage at 2AM"), not the mode
   ("We cover your callouts"). This keeps offer wording in body text, where it can be
   corrected without changing headings, and protects TOC anchors.
4. Blog FAQ answers that touch positioning quote a registry row verbatim, then may add
   post-specific detail AFTER the quoted sentence(s), never blended into them.
5. The `pricing` row is the facts-dossier canonical line; it is already enforced
   mechanically. Never restate pricing in any other shape.
6. Enforcement: built in `scripts/lib/positioning-rules.mjs` (`checkPositioning`),
   wired into `scripts/check-blog.mjs` as a WARN over `src/data/post/*` bodies.
   Covers product-mode phrase leaks, triad wording drift, novel
   we-do-X-for-you constructions, and retired "live demo" wording. Honors a
   `<!-- positioning-ok -->` per-line opt-out, mirroring `<!-- facts-ok -->`.
   Tests: `scripts/tests/positioning-rules.test.mjs`.


## Historical records

Historical migration runbook and maintenance log are preserved in [positioning-registry-history.md](archive/positioning-registry-history.md). Use the current mapping and facts above for new work.
