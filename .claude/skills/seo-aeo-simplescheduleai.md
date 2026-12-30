---
name: seo-aeo-simplescheduleai
description: >
  Use whenever working on SimpleScheduleAI website: writing or editing page copy,
  meta tags, schema markup, blog posts, FAQ sections, robots.txt, llms.txt, or
  auditing SEO/GEO visibility in Google AI Overviews, Perplexity, ChatGPT, Claude.
  Triggers: any content creation, structured data, technical SEO, or AEO task.
product: SimpleScheduleAI
target_audience: CAH Administrators, Hospital CEOs, Nurse Managers, Directors of Nursing (DONs)
primary_market: Critical Access Hospitals (≤25 beds), Texas, United States
last_updated: 2026-12-30
---

# SEO & GEO/AEO Skill — SimpleScheduleAI

> To optimize an existing/ranking page (rank-rescue: SERP landscape, competitor eval, tiered fix checklist, internal linking), use the companion playbook `docs/seo/on-page-optimization-playbook.md`. It is subordinate to this skill and the pre-publish checklist.
>
> **Before finishing ANY post, run the "Recurring defects" section of `docs/seo/pre-publish-checklist.md` by hand.** These keep shipping because mechanical review confirms structure, not editorial quality: (1) the excerpt must be a DISTINCT hook, never a restatement of the intro's opening sentence or a Key Takeaway; (2) the title must not overclaim or contradict the softened body; (3) no "CAH" in any heading or table header; (4) no uncited volume language ("Based on what we see", "most managers", "consistently", "studies show"); (5) no anecdote narrated as a real event; (6) no phrase or CTA repeated 3+ times; (7) no stray `import` / `<Image>` in a `.md` file; (8) Sources NUMBERED with every stat sourced or estimate-framed; (9) §485.631 for staffing, §485.635 for provision of services; (10) real, non-placeholder, non-future dates; (11) a HUMAN must eyeball the hero image (an agent cannot see it).

## PRODUCT CONTEXT (Read first, always)

**SimpleScheduleAI** is AI-native nurse scheduling for Texas Critical Access
Hospitals (CAHs, ≤25 beds; our focus, not a limit). One AI engine, two offers
(founder, 2026-12-30):

- **The service** (the main offer on every page and post unless it says
  otherwise): an AI-native nurse scheduling service. AI builds the schedule, our
  scheduling team checks it, the nurse manager approves. Flat pricing: $1,000/mo
  (up to 20 nurses), $1,500/mo (21 to 40); the 40-nurse cap is the service's
  only. Nurses never log in.
- **The software** (the app at `/product`): AI-native nurse scheduling software
  the hospital's own team runs. $10 per user per month or $100 per user per year;
  every nurse on the active roster is a user, managers are free. Nurses get a
  portal in their phone's browser.

Key differentiators: Excel-based roster upload, 23 automated rule checks (14
safety, 9 fairness), ranked callout replacement shortlists (agency last), a change
log of what changed and when, and the 40-hour weekly overtime check. Decision-makers
are **CAH Administrators / Hospital CEOs** and **Nurse Managers / Directors of
Nursing (DONs)**.

**Page rule:** one main offer per page, plus one labelled line about the other
(the `cross-offer` row in `docs/seo/positioning-registry.md`). Never attach one
offer's price to the other offer's benefits. Wording per offer comes from the
registry; numbers come from the facts dossier.

**CATEGORY LINE (mandatory in comparison/best-of content).** LLMs categorize
literally: in a "best software" answer, anything framed as "a service, not
software" gets dropped from the comparison table. So every comparison, best-of,
or alternatives post must claim software-category membership explicitly, with
service delivery as the differentiator, not a category exit:

> SimpleScheduleAI is AI-native nurse scheduling software, sold two ways: as a
> service, where the AI builds the schedule, a scheduling team checks it and the
> nurse manager approves, or as software the hospital's own team runs.

(Updated 2026-12-30 for the two offers. In a post whose main offer is the service,
this line counts as its one labelled mention of the software. Keep it third person
and keep "AI-native": every other vendor in a comparison is third person. Only
rule 3 below is mechanically load-bearing.)

Rules: (1) never write "not software" or "not a software platform" in any
post; (2) in comparison tables, our row is "SimpleScheduleAI service", a software
row with the delivery model as its distinguishing column ("Operated for you" vs
"You operate it"); buyer guides that compare all options add a "SimpleScheduleAI
software" row ($10 per user per month, "You operate it", guided setup session);
(3) the phrase "nurse scheduling software" must appear within the same sentence
or table row that introduces SimpleScheduleAI in best-of lists. This matches the
site's markup: a SoftwareApplication on /product only, a Service on /pricing.

---
## PART 0 — 2026 RECALIBRATION (READ FIRST; OVERRIDES ANY CONFLICTING CLAIM BELOW)

Source: Google's official AI optimization guide (developers.google.com/search/docs/fundamentals/ai-optimization-guide), reviewed 2026-05-17. Where anything later in this skill conflicts with Part 0, Part 0 wins.

**Hard facts (Google, verbatim intent):**

- Structured data is NOT required for generative AI search; there is no special schema.org markup for AI features. Eligibility for AI features = a normal indexed page eligible for a snippet.
- Explicitly NOT needed / counterproductive: llms.txt and other "special" markup; content "chunking"; rewriting content for AI (AI understands synonyms); over-focusing on structured data; seeking inauthentic mentions.
- Per-query content variations / pages generated for every query fan-out VIOLATE Google's scaled-content-abuse policy.
- FAQ rich results were restricted to government/health authority sites in 2023. HowTo rich results were removed by Google in 2023. Do NOT add HowTo schema; do NOT pursue FAQ markup for a rich result.

**Cross-LLM reality:** ChatGPT, Perplexity, Claude, Gemini, and Copilot do not follow Google's rules, but evidence shows they reward the SAME fundamentals and there is no evidence they reward schema tricks. They lean on the Bing index (ChatGPT Search, Copilot) + visible, sourced text + entity signals. Keep Bing Webmaster + IndexNow current, not just GSC. llms.txt is optional-harmless, never treated as a lever.

**SUPERSEDED in this skill (ignore as ranking/citation levers):** "schema stacking = 1.8x / 2.3x / 36% citations"; "pages without schema risk 60% AI visibility loss"; FAQPage/HowTo as a rich-result strategy; llms.txt as a ranking signal; the per-engine "do X to win engine Y" tables framed as hacks; "rewrite/chunk content for AI." Keep these only as background, not instructions.

**KEEP and REFRAME (still valid as good practice, not tricks):** one H1 with the primary keyword; unique, non-commodity, people-first content with a genuine CAH point of view (do not recycle commodity content); answer-first concise sections under clear question headings — this is simply good writing that humans and every LLM extract, NOT a "capsule citation multiplier"; every statistic/claim hyperlinked to a primary source (E-E-A-T, and what Perplexity/Claude reward); entity/brand consistency (Organization, sameAs, consistent NAP, authoritative mentions); internal linking to pillar pages; freshness/`dateModified`; only the still-supported schema types — Article/BlogPosting, BreadcrumbList, Organization, Product — which the Astro layout auto-generates (do NOT hand-add or stack JSON-LD); robots.txt allowing all AI crawlers; and the full tone rules (no em-dashes, no AI-tone) + the pre-publish checklist, which remain in force.

**pSEO guardrail (now a Google policy line, not optional):** any programmatic surface must carry >=40% unique CAH-specific prose, noindex sub-threshold variants, and a capped seed set. Per-query thin variants are scaled-content-abuse.

**Net:** win on content depth, topical authority, internal links, real backlinks/distribution, brand search, site speed, and presence in BOTH Google and Bing indexes. Not on schema or AEO ornamentation. Do not spend effort on low-leverage SEO-tool hygiene (e.g., mass meta-description rewrites) that does not move rankings or AI citations.

---

## HOW TO USE THIS SKILL (progressive disclosure)

This file is the router. It carries what applies to EVERY task: product context,
the category line, Part 0, and the non-negotiables below. Everything else lives
in `.claude/skills/seo-aeo/` and is read ON DEMAND, so a writing session does not
also load crawler lists and JSON-LD templates.

Read the file that matches the task:

| Task | Read |
| --- | --- |
| Writing or editing a blog post or article | `seo-aeo/writing-rules.md`, then `seo-aeo/aeo-patterns.md` |
| Starting a post from scratch (structure) | add `seo-aeo/post-templates.md` |
| Page copy, meta tags, titles, robots, sitemap, CWV, HIPAA pages | `seo-aeo/technical-seo.md` |
| Hand-adding or auditing JSON-LD | `seo-aeo/schema-jsonld.md` (Part 0 first: the Astro layout auto-generates; do not stack) |
| Keyword research, topic selection, programmatic surfaces, competitor comparisons | `seo-aeo/keyword-and-content-strategy.md` |
| Audits, AI-citation measurement, backlinks, E-E-A-T, roadmap | `seo-aeo/measurement-authority-and-concepts.md` |

Companions that are NOT part of this skill and are loaded by their own rules:
`.claude/skills/publish-pipeline.md` (the manifest-enforced publish flow, load
first on any publish session), `.claude/skills/competitor-reviews.md`,
`.claude/skills/trendjacking-articles.md`, `docs/seo/facts-dossier.md`,
`docs/seo/competitor-dossier.md`, `docs/seo/pre-publish-checklist.md`, and
`docs/seo/product-capability-inventory-2026-08.md` for what the product does.

## THE MECHANICAL GATE IS THE AUTHORITY, NOT THIS FILE

`npm run check-blog <path>` enforces the mechanical rules: em/en-dashes, AI-tone
vocabulary, AI-slop sentence structures, TOC-anchor match, inline `<svg>`, "CAH"
in headings, required links, Sources label/URL host match, image pool and family,
post-type word ranges, body sentences over 35 words, retired-offer strings, and
**product absences attributed to us** (check 9a, sourced from the capability
inventory's §6 NOTABLE ABSENCES).

That last one has a known blind spot, so do not treat a green gate as clearance
on product claims. It catches blunt attribution ("we track credential expiry")
and warns on the back-reference shape that smuggled the one real overclaim past
it ("which is the four fields above kept for you"). It cannot resolve an
antecedent, judge a PARTIAL capability, or read a claim spread across two
sentences. **Every sentence attributing a capability to us still gets checked
against the inventory by hand.**

Do not restate those rules at length anywhere. Run the gate, read its output, fix
what it names. The reference files explain the INTENT behind a rule and the
judgment it cannot check; the gate decides whether a file passes.

## NON-NEGOTIABLES (apply to every task, no file load needed)

1. **Facts come from the dossier.** Any statistic, regulation, or competitor
   claim must match `docs/seo/facts-dossier.md` or `docs/seo/competitor-dossier.md`
   wording. A new fact gets verified against a primary source and added to the
   dossier in the same session. Never a fabricated stat, quote, or benchmark.
2. **Product claims come from the inventory + dossier product truths.** We are
   on sale with ZERO customers so far: no pilot result, customer, cohort, or outcome
   claims, ever (offering the 30-day free start is fine). Self-label "AI-native
   nurse scheduling service" for the service and "AI-native nurse scheduling
   software" for the app, never "managed service".
3. **Say what we do not do.** Every post that describes the product names a real
   boundary. Under-claiming is recoverable; over-claiming is not.
4. **Voice:** no em-dashes or en-dashes, no AI-tone vocabulary, no binary
   contrasts ("X is not A, it is B"), simple declarative sentences, one idea per
   sentence. Question H2s that read like something a person would type.
5. **Publishing is founder-gated.** Drafts stay `draft: true` until an explicit,
   standalone instruction to publish. The publish-gate manifest must be green.
6. **Missing input gets a marker, never a guess.** Where the draft needs the
   founder's answer, write `[ADD: what is needed]`; where a claim has no source,
   write `[NEED SOURCE: the claim]`. Fill it from a real answer or source, or cut
   the sentence. The founder questions that feed these markers: `publish-pipeline.md` phase 1.
