# Two-offer launch: implementation plan (30 Dec 2026)

**Goal:** sell the self-serve app (/product) beside the scheduling service, with every page, post,
listing and rule saying the same thing about who each offer is for and what it costs. AI assistants
should stop reporting two conflicting prices.

**Source:** the page-by-page audit in `docs/seo/two-offer-audit-2026-12-30.md` and the founder's
answers of 30 Dec (recorded below). Line numbers and quotes live in the audit; this plan sets the
order, the decisions and the checks.

**Launch shape:** one batch, one switch commit, logged as one change. It overrides the 28-day holds
(founder decision). The work happens on a branch; nothing reaches the live site until the founder has
reviewed it on localhost and given a standalone go.

---

## Decisions this plan follows (founder, 30 Dec)

| Topic | Decision |
| --- | --- |
| Labels | Company: "AI-native nurse scheduling for Texas Critical Access Hospitals". Service: "AI-native nurse scheduling service". App: "AI-native nurse scheduling software". (Default; see the note on "AI-native" in the reply.) |
| Menu | Header keeps "How it Works" (the service) and adds "Software" (/product). Footer: "How the Service Works", "Pricing", "Scheduling Software". (Default; see the reply.) |
| Pages | /product and /nurse-scheduling-software stay separate. /nurse-scheduling-software is the buyer's guide comparing all options, both of ours included. /product is the app's own page with a brand-led title. |
| Homepage | Stays about the service. One line near the bottom points to the app. |
| Comparison tables | Our row becomes "SimpleScheduleAI service". Buyer guides add a "SimpleScheduleAI software, $10 per user" row. |
| Billing | Every nurse on the active roster is a user, per diem included. Managers are free. Someone removed stops counting from the next month. Annual plan bills the roster at the start; nurses added later are charged for the rest of the year; it runs to the end of the paid year, no partial refund. No cap, no minimum. |
| Limits | 40-nurse cap and Texas focus apply to the service; the app takes any roster size and any state. 25 beds or fewer is a focus, not a limit, for the app. |
| Claims | "Under two minutes" stays on /product only. Nurse portal claims stay (logins, item 103, ship before the first client). |
| Leads | Contact form asks which offer (service, software, not sure). One booking link for both. |
| ROI calculator | No software switch for now. Label the fee as the service fee and say the savings shown are for the service. |
| Legal | Claude drafts the software sections of /terms and /privacy. A lawyer's read is advised before the first paying app customer. |
| Out of scope now | /slides (investor deck), a software ROI mode, a second booking link, second directory listings beyond the old Capterra India one. |

---

## Phase 0. Before any edit

1. **Baseline, so the launch can be judged.** Save today's numbers to `docs/seo/data/two-offer-baseline-2026-12/`:
   Search Console by page (90 days) for /, /pricing, /how-it-works, /nurse-scheduling-software,
   /product and the buyer guides; Analytics leads by form; and the answers AI assistants give to five
   fixed buyer questions about our pricing. The AI questions run through `scripts/llm-citation-check.mjs`;
   if that script calls a paid service, ask the founder before running it.
2. **Branch.** Create `two-offer-launch` from main. All phases below commit there.
3. **Record the decisions** above in `docs/seo/facts-dossier.md` (Product truths), dated.

## Phase 1. Rules and checks first

If these move after the pages, our own checks flag the new copy as mistakes. Audit section 2, step 3.

1. `docs/seo/positioning-registry.md`: replace "never mix the two models in one page" with "one main
   offer per page, plus one labelled line about the other". Add the brand-level row, the software
   self-label and a cross-offer row (one wording for service pages, one for app pages). Fix the app
   cells that say nurses need no accounts, and the app `delivery` cell (the app exports Excel and a
   change-log file, not a PDF). Mark the old migration runbook as replaced.
2. `docs/seo/facts-dossier.md`: same rule change; billing terms; the two limit decisions.
3. `docs/seo/GOVERNANCE.md`: add the registry to the authority map.
4. `scripts/lib/positioning-rules.mjs` and its test, in one commit: stop flagging "23 automated rule
   checks" (true for both offers); flag product wording only when the sentence does not name the app;
   add warnings for a sentence that mixes the two prices without labels, "two minutes" in a service
   sentence, "outside Texas"/"Texas only" about SimpleScheduleAI, and a 40-nurse cap without "service".
5. `scripts/check-blog.mjs`: run those warnings over page copy too (today no check reads the main
   pages). After Phase 5, turn "not software / not self-serve / no nurse app" without "service" into a
   failure.
6. `docs/seo/keyword-registry.json`: a /product entry with its own main search term.
7. Skills, checklist and template updates listed in the audit (section 2, step 3, item 7).

**Check:** `npm run test:scripts` green; `check-blog` over every post shows no new failures.

## Phase 2. Legal pages

1. `/terms`: remove "we do not license software for your team to operate"; add a software subscription
   section (who is a user, monthly and annual billing as decided, cancellation, the hospital's
   responsibilities, support, data, ending the subscription). Service terms stay as they are.
2. `/privacy`: add an app section (nurse and manager accounts, what staff data the app holds, who can
   see it, how long it is kept, deletion, the companies that host it, security).
3. Founder reads both on localhost. Advice: a lawyer reads them before the first paying app customer.

## Phase 3. Parts every page shares

Audit section 4. Navigation (header and footer as decided), the footer brand line, the Organization
markup on every page (names both offers, points to each offer's own markup), `src/config.yaml`,
`public/llms.txt` (both offers; the 40-nurse line scoped to the service), the homepage "software vs
service" table relabelled ("Typical scheduling software" / "SimpleScheduleAI service") plus one app
line, the contact form offer question (and its column in the contact script, done in the founder's
Chrome as with the ROI email), and the ROI widget's "service fee" label and savings note.

## Phase 4. Main pages

Audit section 3, one page at a time:

- **/product:** brand-led title ("SimpleScheduleAI Nurse Scheduling App: $10 per User"), markup with
  two offers (monthly and annual, no price range), billing terms as decided, 25 beds as focus, one line
  about the service, remove the noindex only in Phase 8.
- **/pricing:** keep the service prices; add a short "Two ways to buy" block linking to /product; scope
  "one price per hospital" and "no per-nurse fees" to the service.
- **/:** one line near the bottom about the app; FAQ "Do my nurses need accounts?" answered for the
  service, with the app's portal named.
- **/how-it-works:** service wording made explicit; one line for managers who want to run it themselves.
- **/nurse-scheduling-software:** remove its software-product and priced-product markup (the page is a
  guide, not a product); add the app row; keep the competitor evidence.
- **/ai-nurse-scheduling, /critical-access-hospital-scheduling, /about, /about/pradeep-pandey,
  /contact, /simulator ("a simplified demonstration"), /roi, /resources and the template page:** as
  listed in the audit.

## Phase 5. Posts and articles

Done in batches by agents working from the audit's exact line lists. After each batch I check it
myself: `git diff --stat`, words before and after, links and quotes kept, `check-blog` on the
changed files.

| Batch | What | Files |
| --- | --- | --- |
| 5a | Texas focus wording; 40-nurse cap scoped to the service | 25 + 7 places |
| 5b | "Not software", "not self-serve", "no nurse app", "nurses never log in": scoped to the service, app named where a reader would want it | 28 MUST + 22 that depended on item 103 |
| 5c | Comparison tables and "Cost" lines: "SimpleScheduleAI service"; app row in buyer guides | about 40 |
| 5d | The highest-value pages: best-nurse-scheduling-app lists our app; nurse-scheduling-software-pricing and managed-service-vs-scheduling-software explain both offers | 3 |
| 5e | Call-to-action boxes: "Flat monthly pricing" becomes "Flat monthly service pricing" | 27 |
| 5f | The remaining SHOULD items, then the 7 newsroom articles | 16 + 7 |

## Phase 6. Instruction files and memory

`CLAUDE.md` (remove the "managed service" self-label), the skills touched in Phase 1, and the five
memory notes the audit lists. `AGENTS.md` is untracked and belongs to the Codex setup: edit it to
match, but leave it uncommitted as before.

## Phase 7. Full check on the branch

`npm run test:scripts`, `check-blog` over all posts, `npm run check-links`, `npx astro check`,
`npm run build`, `npm run smoke`, `npm run site-hygiene`, ESLint and Prettier on changed files only.
Then searches across the built site: no "not a fit outside Texas", no "no per-nurse fees" next to a
per-user price, no "under two minutes" outside /product, no second software-product markup, and each
page's markup matching what it shows.

## Phase 8. Founder review, then the switch

1. Founder reviews on localhost: /product, /pricing, /, /how-it-works, /nurse-scheduling-software,
   /terms, /privacy, the contact form, and five sample posts.
2. On his standalone go, one switch commit: remove the /product noindex, remove the sitemap
   exclusion, add the nav links, drop /product from /unlisted. Merge the branch to main and push
   (pushing deploys the site in about 2 to 3 minutes).
3. Check the live site (with cache-busting): /product indexable and in the sitemap once, prices and
   markup as planned, the contact form sends.
4. Log it: one batch note in the change log plus one note per edited page, as with the 30 Dec batch.
5. IndexNow and Search Console only on the founder's go.

## Phase 9. After launch

1. **Listings guide** for the founder: per site, the text to paste (which offer it names, the price
   line, the one line about the other offer, which page to link). Order: Capterra, GetApp and Software
   Advice (one login, including the old India listing he is checking), SaaSHub (pricing link to
   /product), G2, Crunchbase, LinkedIn, Wellfound, the rest. AlternativeTo, SourceForge and GoodFirms
   stay as they are.
2. Add each listing to the site's `sameAs` markup only after it is fixed.
3. **Measure at 28 days and again at 6 to 8 weeks** against the Phase 0 baseline: /product indexed;
   the AI price questions name both offers correctly with no contradiction; enquiries split by offer.
