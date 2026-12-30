# Positioning Registry: Service and Software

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
credential/license-expiry tracking; never customers, pilots, cohorts, or results;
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
"under two minutes" stays on /product only; service-only promises (our scheduling team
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
| `system-maintains` | our scheduling team maintains the [per-diem bench / availability list / roster] and keeps it current | the software maintains the [artifact] and keeps it current | NEVER attribute roster/list maintenance to '22 automated rule checks' (those validate drafts only); generic software subject is the honest product form (round-2 Major finding) |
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

## Old migration runbook (REPLACED 2026-12-30; kept for history, do not run)

**Replaced by the two-offer plan** (`docs/seo/two-offer-implementation-plan-2026-12-30.md`,
founder 2026-12-30). The service and the software now sit side by side, so there is no
migration from one to the other. Do not build or run the Pass 1 swap script. Pass 2
item 3 is wrong now: /pricing keeps its Service schema, and only /product carries a
SoftwareApplication. Pass 2 item 4 (the /product switch) is done by the plan's Phase 8
instead. The dry-run lessons below stay useful as method notes for the two-offer post
batches (diff-grounded ledgers, frontmatter as a positioning surface, non-prose
surfaces). Lesson 7's vendor-vs-vendor retitle was a migration-day step and is not part
of the two-offer plan.

Original text, unchanged below. Run only on an explicit founder go-ahead. Three passes, in order:

### Pass 1: deterministic swap (script, spec only today)

Build `scripts/lib/positioning-rules.mjs` modeled exactly on
`scripts/lib/facts-rules.mjs`:

- Export `POSITIONING_RULES`: one entry per registry row with `id` (the token),
  `trigger` (regex matching the service-mode phrase and near-verbatim drift of it),
  `replacement` (the product-mode column string), and `anchor`
  (`positioning-registry.md#mapping-table`).
- Export `checkPositioning(body)` returning `{line, id, text, anchor}` violations,
  honoring a `<!-- positioning-ok -->` line escape (mirrors `<!-- facts-ok -->`) for
  deliberate service-mode mentions (e.g. quoting the old positioning historically).
- Companion CLI `scripts/migrate-positioning.mjs`: `--dry-run` lists every match per
  file under `src/pages/` + `src/data/post/` + `src/data/article/`; `--write` applies
  exact-trigger replacements only; anything that triggers but is not an exact match is
  printed for the judgment pass, never auto-rewritten.
- Tests in `scripts/tests/positioning-rules.test.mjs` (node --test), one fixture per
  row, before any `--write` run.

### Pass 2: judgment list (hand review, never scripted)

1. Posts with "managed service" in the title or slug (e.g.
   `aladtec-vs-managed-service`): the service model IS the subject. Founder decides
   per post: retitle and reframe, keep as a category comparison written in third
   person, or retire with a 301.
2. Comparison content where service-vs-software is the argument itself: the
   `SoftwareVsService` widget and any software-vs-service blog posts. These need a
   rewrite or removal, not a token swap.
3. Schema: `/pricing` Service schema flips to SoftwareApplication; the homepage
   SoftwareApplication description and the how-it-works `featureList` get re-checked
   against the product-mode column.
4. `/product` flip to primary: remove `robots: { index: false }`, remove the
   `!page.includes('/product')` sitemap exclusion in `astro.config.ts`, add the page
   to `src/navigation.ts`, and decide the homepage and `/product` relationship (merge
   or coexist).
5. Self-label governance: update `facts-dossier.md#product-truths` self-label row and
   the check-blog "managed service" WARN in the same session, plus the maintenance
   logs of both dossiers.

### Pass 3: gates

`npm run check-blog -- --all` clean, `npm run check-links` clean,
`npm run build && npm run smoke` clean, then the standard judgment-only review pass
on every rewritten post before any draft flips.

### Dry-run lessons (2026-07-04, 3 vs-posts converted + adversarially reviewed)

Measured: token hits 18, judgment calls 56, premise-collapse locations 18 across 3 posts. The vs-class is NOT mostly mechanical; budget a hand-rewrite tier for it.

1. **Diff-grounded decision ledger is mandatory.** Every converted post gets a line-by-line ledger verified against `git diff`/file diff, never from the converter's self-report (Post 2's log under-reported: silent excerpt/tags/intro edits). Same rule as feedback_verify_subagent_edits.
2. **Frontmatter is a positioning surface.** title, excerpt, description, tags are IN scope for conversion AND for the ledger; excerpt edits are SEO-visible.
3. **Premise triage greps H2s and comparison-table headers, not just titles/slugs.** The worst premise collapse in the dry run lived in an internal H2 of a post whose title never says "managed service". Triage pattern: grep 'managed service|service, not software|run(s)? itself' across title+H2s+table headers+FAQ questions.
4. **Competitor-inflation guardrail (product-mode edition).** Retiring "managed service" pulls conversions toward casting competitors as "integration-heavy". Never state a competitor's IT/integration lift beyond its own cited product page; reframe OUR model, not their burden.
5. **H2 renames change anchor slugs.** Every premise-collapse H2 rename = a TOC anchor change + potential inbound-fragment break; the ledger must list old->new anchors.
6. **Ship gates for real migration:** facts scan 0, check-blog corpus 0 hard failures, the leftover sweep (we build/we deliver/our team/hands it to you/done for you/Thursday-delivery framing/bald No IT), and the overcorrection sweep (solo-config implications, invented features, zero-touch setup).

7. **vs-class retitle pattern (founder decision 2026-07-04, Option A):** on migration day, "X vs. Managed Service" posts retitle to vendor-vs-vendor: "X vs. SimpleScheduleAI: Which Nurse Scheduling Software Fits a Critical Access Hospital? (2026)", with a NEW slug (x-vs-simplescheduleai) and a 301 from the old managed-service slug in netlify.toml. Applied in the dry-run to shiftwizard-vs-managed-service.

8. **Ledger reconciles to the FULL diff, including cosmetic/CSS hunks.** Round 2 leaked one unlogged class-attribute change; completeness claims require hunk-level reconciliation, not positioning-lines-only.
9. **Link-graph check before migration day:** any internal link whose ANCHOR TEXT carries positioning ("managed scheduling service") must migrate its anchor AND have its target slug's migration status checked in the same pass; two rounds hit anchor-vs-target drift on /blog/managed-service-vs-scheduling-software. Build the slug dependency map before the corpus pass.
10. **"we [verb]" sweep is migration-day-only.** First-person capability claims (we build/track/flag/alert/document/check) are legitimate service-mode copy today; add the verb list to the migration leftover sweep, NOT to live check-blog WARNs.
11. **Non-prose positioning surfaces are first-class conversion targets.** Image alt text, rating/comparison table cells, and author bios carry the same "SimpleScheduleAI is a service" self-label as body prose, but every leftover sweep to date (H2, S3, and others) scoped its greps to prose capability-claim verbs and missed these surfaces entirely. The residue survived 6 batches uncaught: `alt="SimpleScheduleAI managed nurse scheduling service..."`, `New service; no public reviews yet` table cells, and the standing bio sentence "...an AI-native nurse scheduling service built for Critical Access Hospitals in Texas." across most staged files. Two greps are now a MANDATORY ship gate on every batch, run in addition to the leftover sweep, before a batch's gates can be marked clean:
    ```
    grep -niE 'alt="[^"]*(managed|service)' docs/seo/migration-staging/post/*.md
    grep -niE 'new service|weekly service|default service|standard service|is an AI-native nurse scheduling service' docs/seo/migration-staging/post/*.md
    ```
    Any hit that is not a legitimate category/competitor reference (e.g. a competitor's own "emergency services" industry description, or the category contrast "software vs. a managed service") is residue and must be fixed before the batch ships.

Dry-run artifacts: docs/seo/migration-dryrun/ (3 converted posts + DECISIONS.md; NOT for publication).

## Maintenance log

| Date       | Change                                              | By     |
| ---------- | --------------------------------------------------- | ------ |
| 2026-07-04 | Initial registry: 18 rows, authoring rules, runbook | Claude |
| 2026-07-04 | Built `positioning-rules.mjs` + check-blog WARN wiring (authoring-rule enforcement, not the Pass-1 migration script) | Claude |
| 2026-07-05 | Swept SSAI self-referential "service" residue from non-prose surfaces (alt text, table cells, author bios) across 13 staged files in batches H2 and S3; added runbook lesson 11 and the two mandatory ship-gate greps | Claude |
| 2026-08-21 | Adopted 8 rows from `docs/strategy/POSITIONING.md` after founder approval. AMENDED `value-prop` (was a deliverable pitch aimed at the administrator's budget scoreboard) and `pricing-short` (`No IT setup` / `No per-nurse fees` demoted out of the headline slot under More-for-More; replaced by `One price per hospital, not per nurse`, which keeps the anti-per-seat signal without the affordability identity). ADDED `promise-coverage`, `promise-predictability`, `hours-returned`, `accountability` (SERVICE-ONLY, no product twin is possible by design), `rotation-vs-agency`, `excel-counter`. Shipped to index.astro, pricing.astro, product.astro, SoftwareVsService.astro, OutcomeStrip.astro the same day. | Claude |
| 2026-12-30 | TWO-OFFER MODEL (founder, 2026-12-30). Rewrote the intro (two offers side by side, no migration). Replaced "Never mix the two models in one page" with the page rule: one main offer per page plus one labelled `cross-offer` line or a labelled comparison block, with its guardrails. Added `brand`, `billing-terms` and `cross-offer` rows (`cross-offer` folds in `product-to-service-upgrade`). Software column: self-label confirmed; pricing now counts every nurse on the active roster, per diem included, managers free; `faq-accounts` and `no-it` now name the nurse portal (nurse logins, item 103, treated as done for launch planning by founder decision); `delivery` corrected to Excel plus a change-log CSV (no PDF); `value-prop` words 25 beds as focus. 40-nurse cap scoped to the service; Texas is the focus of both offers, not a limit. Old migration runbook marked REPLACED by `docs/seo/two-offer-implementation-plan-2026-12-30.md`, kept for history. | Claude |
