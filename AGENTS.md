# SimpleScheduleAI - Codex Project Instructions

## Product Context

**SimpleScheduleAI**: AI-native nurse scheduling for Texas Critical Access Hospitals. One brand and one AI engine, two live offers. We focus on Texas Critical Access Hospitals (25 beds or fewer); hospitals in other states are welcome, but their staffing laws are not built in. Audience: CAH Administrators/CEOs and Nurse Managers/DONs.

- **AI-native nurse scheduling service:** our team builds and checks every schedule; the hospital manager approves before it posts. $1,000/month up to 20 nurses; $1,500/month for 21 to 40 nurses. One price per hospital. 30-day free pilot, counted from the first schedule. No card, no contract.
- **AI-native nurse scheduling software:** live, indexable at /product and linked in the header as Software. The hospital runs it. $10 per user per month or $100 per user per year; every nurse on the active roster counts, including per diem nurses. Managers are free. No roster minimum or cap; never say the roster size is unlimited. Monthly cancels any time; annual bills the starting roster, adds later nurses for the remaining year, runs to the end of the paid year, with no partial refund. A removed nurse stops counting from the next month. 30-day free trial, counted from go-live. No card needed. Neither offer has setup fees.
- **Page rule:** one main offer, service by default and software on /product. Use the registry's labelled cross-offer line once, or a labelled comparison block on buyer guides and /pricing. Never combine an offer's price with the other offer's benefits. Use the brand line "AI-native nurse scheduling for Texas Critical Access Hospitals." for company-wide descriptions; name the specific offer for individual offer claims.
- **Capability checks:** 23 rules, 14 safety and 9 fairness. The app builds a Fairness Optimized draft and offers a Cost Optimized option only when it qualifies. The service team checks the schedule; the app checks it automatically. Hospital staff make approvals and contact replacements; the software portal is for software customers only. Service callout coverage-blocking responses are within 1 hour in business hours and 3 hours after hours; blog copy uses the approved no-number wording. The app-specific shortlist speed belongs on /product only. Both offers are on sale, with no customers or customer/pilot results yet (dossier 2026-12-30). Do not claim observations from hospitals, completed pilots or measured outcomes. The former application page /pilot remains retired; the current free start does not revive it.
- **Free start and CTA:** all 150 live posts (124 blogs, 26 articles) received the 30-day free pilot line on 2026-12-30 (`318449c6`). Preserve this in existing posts and use the exact offer-specific 30-day phrase in every new post. The primary CTA button determines the offer: `/how-it-works` or `/pricing` for the service, `/product` for the software. One offer and the booking link inside the actual CTA box, not elsewhere in the body. Read the current `scripts/check-blog.mjs` rules 12a, 12a1 and 12a1b before relying on them. The previous date cutoff and fallback body scan were defects; Claude is updating the gate for all posts (live failure, draft warning). Check the actual box, offer, duration and booking link manually even if the gate passes. Include wrapped text, nested boxes, alternate class ordering, unrelated links, conflicting offers, missing in-box links and previously published posts in any gate regression review. Never mark a gate fix as released before verifying the final revision.

Read the canonical `docs/seo/positioning-registry.md` (page rule and brand, cross-offer, billing-terms and free-start rows), `docs/seo/facts-dossier.md` (product truths and Free start), `docs/seo/listings-update-guide.md`, `docs/seo/free-start-post-rollout-plan.md` and `docs/seo/change-log/2026-12-30-two-offer-launch.md`. The facts dossier wins on numbers, registry on offer wording, and the scripts on gates. If source documents conflict, flag the conflict rather than silently choosing obsolete wording. For directory copy use the listing guide, resolving conflicts with the current registry and dossier: active-roster nurses including per diem count for software, managers are free, no minimum or cap, distinguish both free-start triggers, and state that other states' staffing laws are not built in. No speed promise outside /product or customer results. Verify any declared character counts. Do not add a directory to sameAs until corrected.

**Measurement hold:** all 150 live posts were edited on 2026-12-30, including the 82 earlier two-offer changes. Hold further discretionary live-post edits until 2027-01-27 or later and respect any longer hold. Factual corrections may take precedence only with founder approval and a logged exception; never reset a measurement window silently. Judge same-day launch edits as a combined change, not independent results. Founder confirmed the launch legal review, app acceptance checks and contact-form test on 2026-12-30; do not reopen those without new evidence.

**Repository safety:** .codex/ is not a publishable project artifact. Never open, print, copy or stage its API-key configuration. Check staged paths before any authorized commit; do not change ignore rules without approval.

**Reading scope:** Keep the full publishing pipeline, applicable SEO skill and founder-feedback pass. For the facts dossier and positioning registry, search for the relevant topic or product-truth heading and read that section with its source, date and exceptions. Do not load the entire dossier for routine work. Historical material is in docs/seo/archive/; open it only for an explicit history question. Read only the SEO Desk route for the question. Use current source facts, not archived examples.

Founder Pradeep. Frame suggestions: hospital ops perspective, not generic tech.

## Key File Locations

| What                         | Where                                                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Pages                        | `src/pages/`                                                                                                                         |
| Blog posts                   | `src/data/post/`                                                                                                                     |
| SEO/AEO skill                | `.claude/skills/seo-aeo-simplescheduleai.md`                                                                                         |
| Competitor review skill      | `.claude/skills/competitor-reviews.md`                                                                                               |
| Dev reference skill          | `.claude/skills/project-dev.md`                                                                                                      |
| Programmatic video skill     | `.claude/skills/programmatic-brand-video.md`                                                                                         |
| Blog post template           | `docs/seo/blog-post-template.mdx`                                                                                                    |
| Pre-publish checklist        | `docs/seo/pre-publish-checklist.md`                                                                                                  |
| **Governance authority map** | **`docs/seo/GOVERNANCE.md`**                                                                                                         |
| Facts dossier                | `docs/seo/facts-dossier.md`                                                                                                          |
| **What the product can do**  | **`docs/seo/product-capability-inventory-2026-08.md`** (code-verified; read its MODE APPLICABILITY section before any product claim) |
| **Competitor dossier**       | **`docs/seo/competitor-dossier.md`**                                                                                                 |

## Competitor Data Rule

**Always read `docs/seo/competitor-dossier.md` before any live web fetch for competitor reviews, ratings, or product data.** The dossier contains pre-verified verbatim quotes with confirmed Capterra product IDs and verification dates.

- Quote in dossier + verification date <60 days old → use directly, no web fetch needed
- Quote in dossier + verification date >60 days old → fetch fresh, verify verbatim, update dossier
- Competitor not in dossier → fetch live, add new section to dossier, then use

After adding new verified data from a live fetch, always update the dossier maintenance log before closing the session.

## Rules

- **Blog posts:** Load `.claude/skills/seo-aeo-simplescheduleai.md` before writing/editing.
- **Newsroom / trendjacking articles:** Load `.claude/skills/trendjacking-articles.md` before writing, editing, re-timing, or QA-ing any `/articles` piece (`src/data/article/*`). It encodes the relevance gradient, the citable-hook rule, accuracy guardrails, and the draft-then-publish flow; it pairs with `docs/seo/articles-trendjacking-plan.md`.
- **Competitor content:** Load `.claude/skills/competitor-reviews.md` before Key Limitations, reviewer quotes, or feature comparisons. The skill will direct you to the dossier first.
- **Code/dev work:** Load `.claude/skills/project-dev.md` for tech stack, pages, schema, coding standards.
- **Search performance:** Load `.claude/skills/seo-analyst.md` before reading Search Console or GA4 data, diagnosing a traffic change, deciding to refresh, retitle or merge pages, or judging whether an edit to a live post worked. Weekly (about 10 minutes): `npm run change-log -- due`.
- **Editing or creating a skill:** Load `.claude/skills/skill-authoring.md` before touching anything in `.claude/skills/` or `.agents/skills/`. It carries this repo's conventions: the router plus reference-file split, the test for what belongs in a skill versus a doc under `docs/`, and the insert-inside-the-existing-structure rule that two real regressions came from breaking.
- **Launch/marketing video:** Load `.claude/skills/programmatic-brand-video.md` (a product-agnostic Remotion method, also installed globally) before creating, re-timing, re-formatting, or QA-ing a product video. SSAI's video project lives at `ssai-launch-video/` (separate from this repo); its specifics are in the skill's "Worked example" section.
- **Checklist execution:** Every checklist item must be verified with evidence - no mental checks, no assumptions. Mechanical rules are delegated to scripts (run the gate; never re-check a green row by hand); judgment items are verified by grep-quoting the text or running the required lookup (web search, file read, live fetch). If blocked or uncertain, ask before skipping or guessing. Doc authority and conflicts: `docs/seo/GOVERNANCE.md` (scripts > dossier > skill > checklist).

## Subagent Strategy

Default: delegate. Main agent = orchestrator. Real work = subagents.

ALWAYS delegate:

- Bash >20 lines output → execute agent
- Multi-file exploration → Explore agent
- MCP calls w/ large payloads → mcp-fetch agent
- Code review → matching review agent
- Build/test/lint → execute agent

Main agent only: read known files, edit, write, compose answer, spawn subagents.

**Verify subagent output before trusting it.** After any trim/edit subagent, ground-truth the actual change - `git diff --stat`, a before/after body word count, and counts of preserved blockquotes / tool names / links - instead of the agent's self-reported numbers. Trim agents have under-reported their own cuts by ~7x (claimed ~200 words removed, actually ~1500). A self-report is a hypothesis; the diff is the fact.

## Blog Writing Pipeline (3-Agent Process)

The pipeline is manifest-enforced. Load `.claude/skills/publish-pipeline.md` before writing, gating, or publishing any post/article - it maps every phase to the `.publish/<slug>.json` manifest field that `npm run publish-gate` must show green. The pre-commit hook blocks a `draft: false` flip whose manifest is not green. First command on any publish session: `npm run publish-gate <slug> -- --status`.

**Claude workflow parity (required):** The current `.claude/skills/` files and `docs/seo/` governance documents are the shared source of truth, not imported copies. Read both `docs/seo/pre-publish-checklist.md` and `.claude/skills/publish-pipeline.md`, plus `docs/seo/aeo-publish-gate.md`, before any content publish session. Follow their current steps and the supplemental `scripts/auto-publish.js --check-file <file>` check; do not confuse a successful mechanical check with completion of judgment or launch steps.

**Mandatory release checks outside the manifest:** follow the two checks in [docs/seo/pre-publish-checklist.md](docs/seo/pre-publish-checklist.md#mandatory-release-checks-outside-the-manifest): run the full `npm run test:scripts` suite before every push with zero failures; derive hashes directly from `shasum` output and verify exact equality in each review file before committing. Both are required in addition to the publish gate.

**Required reading before drafting or editing any blog (in order):**
1. `.claude/skills/publish-pipeline.md` - full process; first command is `npm run publish-gate <slug> -- --status`.
2. `docs/seo/GOVERNANCE.md` - authority and conflict rules.
3. `.claude/skills/seo-aeo-simplescheduleai.md`, then `.claude/skills/seo-aeo/writing-rules.md` and `.claude/skills/seo-aeo/aeo-patterns.md`.
4. `docs/seo/founder-feedback-themes.md` - read in full before drafting and again before calling the draft ready.
5. `docs/seo/pre-publish-checklist.md` - verify applicable judgment items by quoting exact evidence, and use scripts for mechanical items.
6. Read relevant sections of `docs/seo/facts-dossier.md`, `docs/seo/positioning-registry.md` and `docs/seo/product-capability-inventory-2026-08.md`: authoritative facts, offer wording and mode-specific product claims. Include source dates and exceptions. Read the current launch and free-start rollout notes named in Product Context; confirm the main offer and CTA in the brief.

When editing an existing post, also load `docs/seo/on-page-optimization-playbook.md` and `.claude/skills/seo-analyst.md`. Make a before/after removal ledger for the original published text: list every meaningful removed search synonym, section, useful fact, source, example, product detail, link and call to action, and state whether restored, corrected, merged or deliberately removed, with reason. Check product underclaims as carefully as overclaims; confirm against the inventory and code when uncertain. Preserve the original search intent; make any title/URL change explicit. For competitor content also read `.claude/skills/competitor-reviews.md` and `docs/seo/competitor-dossier.md`. Use the shared Claude workflow and current offer facts; read the local Codex references as supplements. If an older shared example conflicts with the launch registry or dossier, flag the inconsistency and use the current offer facts. Do not silently rewrite shared guidance.

**Scope and meaning check (Claude review, staffing coordinator, 2026-12-28).** Read the case in `docs/seo/briefs/2026-12-nurse-staffing-coordinator/CODEX-FEEDBACK.md` and current T6/T14 before the next blog review. Apply these checks at the start of an edit and again before accepting its final diff; they supplement, not replace, the shared Claude pipeline.

1. **Classify the claim before changing it.** Read MODE APPLICABILITY in the capability inventory. Here “product” means self-serve app mode (e.g. /product, per-user pricing, nurse portal and app-operated features), not the scheduling service. Engine outputs shared by both modes may be described as service outputs when supported (AI prepares, our team checks, hospital approves, ranked shortlist). In educational posts preserve the sanctioned service section and standard service CTA with the 30-day free pilot per the current T6, registry and templates; do not delete them on an instruction to remove product claims. If the requested category, claim, or scope is ambiguous, ask before deleting it.
2. **Keep approval and future rules within scope.** Before editing, write down the exact founder instruction, what it authorizes, and what is explicitly unchanged. Compare every proposed removal in the existing before/after ledger against that scope. Record durable feedback only in the founder's actual meaning and scope. Check existing shared templates, checklist and governance for conflicts; propose any broader change instead of silently turning a post-specific correction into a universal rule.
3. **Make a gate pass for the reader, not just the script.** Mandatory links must be naturally anchored inside relevant useful sentences. No bare link list, artificial bridge, hidden text, or filler just to satisfy the gate. If removal breaks a required link or section, preserve or rewrite meaningful context within approval; if that conflicts with the instructions, report the blocker and ask. Never bypass the gate. For link-only approval, link existing words without changing copy (T14).
4. **Preserve founder meaning and repo vocabulary.** Compare every rewrite of a founder answer against its verbatim brief: actor, action, object, timing, condition, and strength of claim must remain the same. “Answer staffing calls at 5 a.m. every day” is not the same as “arrange coverage for staffing calls”; a roster is the staff list, a schedule is assignments to shifts. Prefer the founder's own plain wording where it is accurate. If clarification would change the meaning, ask the founder rather than substituting. Recheck excerpt, Key Takeaways, body, Our Take, FAQ and CTAs together after revisions.

**Comparison validation evidence (Claude review, per-diem guide, 2026-12-29).** The repeated failures were in execution, not a lack of rules. Before drafting or revising a comparison, obey the existing shared Claude pipeline and make this evidence in the review brief; don't just repeat the checklist:

1. **Claim ledger before edits.** For the decision-driving claims, tabulate vendor, capability/price, exact current source wording and URL, plan/module/beta limits, what remains unknown, and every occurrence in excerpt, table, body, FAQ, Our Take, CTA/action step. Start with the dossier and actual product documentation. Before concluding a capability is absent or undocumented, actively search the vendor's help centre, resource/blog and product pages using the specific feature and synonyms (e.g. pre-sorted, projected hours, overtime warning, ranked list). Record what was found; distinguish vendor claim from demonstrated behavior. Check the dossier's conflicting older instructions and explicitly mark superseded material; preserve historical observations.
2. **Own-product canonical claims first.** Read MODE APPLICABILITY and specific capability-inventory sections, plus current site copy. Copy the approved category wording for comparison articles, weekly scheduled-hours/40-hour FLSA threshold, combined eligible full-time/per-diem list, hospital-supplied availability, manager approval, and actual limitations. Check these statements across the entire article, including graphics and CTA; distinctly label service and software prices, features, billing and free starts, and compare the same units (hospital vs active roster nurse). don't use generic FLSA terms or imply credential verification, payroll, 8-and-80, or automatic nurse contact. Use exact protected founder passages.
3. **Walk a buyer's decision end to end.** Read the opening and first table as a buyer, then compare each verdict, Our Take, FAQ, and next-step recommendation. Every promised comparison should exist in the actual table or body. Match the advice to the buyer's goal, price, feature, and mode, including worthwhile alternatives. Check current directly vendor-published prices separately from review-directory estimates/unknown units. Read FAQ question and answer together. Recheck the repeated claim ledger on the exact final diff.
4. **Inspect the actual visuals.** Open each touched or retained comparison screenshot and compare the visible subject to its alt text: homepage vs product interface, manager vs nurse app, industry/role. Do not infer from file names. Any chart width, score, ranking or weight needs a traceable source or an explicitly identified editorial basis allowed by the checklist; remove unsupported pseudo-data. A mechanical image check isn't editorial or founder picture approval.
5. **Two distinct outputs at handoff.** The reader-facing article gets the useful, current answer and verified source attribution; the review brief gets cached-source discrepancies, quote date disagreements, historical values and supersessions. Verify ratings on the actual current product-specific pages, retry plausible alternate product/reviews paths if snapshots differ, record what was checked and don't burden readers with resolved retrieval details. If broader fixes exceed scope, flag them instead of changing them.
6. **Evidence and independent review after writing, before readiness.** Report the actual diff, protected text/image path checks, verified sources, build and exact SHA-256. Run fresh independent proofread, fact-check and cold read per the shared pipeline, even if the mechanical checks are green; a self-review is not an independent review. If independent review cannot run, explicitly say the draft is only ready for independent review and provide the precise handoff, never claim editorial work is complete or release-ready. Do not use the founder as the proofreader. After a correction, verify the reported defects and the whole-file claim ledger again, and rerun all affected gates on the final hash. No stale judgment approval.

**Final judgment evidence:** include a short scope/semantic-diff confirmation in the review record, identifying what was removed, what was deliberately preserved, and any contextual anchor change. Independent reviewers should check against the source founder answers and corrected T6, not just the revised draft. A green manifest and cold-read score do not excuse lost meaning or unauthorized scope.

**Evidence-attribution and readability check (Claude review lesson):** On each claim, verify the actual author/speaker, original evidence and published date, not just the host domain or URL. Identify vendor-sponsored content, webinars, advertorials and potential commercial interest; never attribute a guest or sponsor's claim as the host organization's independent position. Record competing dates (for example, listing date vs detail-page metadata) and use only justified precision. For worked math, use numbered steps with every input and unit stated. For clinical/operational copy, use the reader's everyday words and direct action. After reviewer feedback, rerun the final-text checks, update the fact dossier/maintenance log by targeted additions rather than copying a stale file, verify unchanged unrelated paths, and never carry forward stale approval or gate verdicts.

**Practical usefulness check (Claude review lesson):** Before calling an article ready, inspect every link transition, explanation of why a recommendation matters, and Our Take conclusion. Replace empty link bridges (such as “the same approach matters”) with honest descriptive reading links, make the reason actionable (for example, a spreadsheet when IT support is limited), and state the condition that makes a recommendation fit rather than simply saying it may be justified. Keep useful links and verify their context. Ask the founder to approve both final text and images before publication when requested; never treat a local preview as approval.

**Newsroom review memory (Claude Code, 2026-12-23).** Keep saving verified lessons from every Claude Code review here, merging repeat feedback. Record story-specific findings and rejected leads in the brief. Read the current shared Claude skills each time.

- Test the original hook against the provider's actual workflow before pitching it. If a whole care team practices together, ask about repeat sessions for complete teams. Never assume individuals can stagger attendance. Check unit coverage and backup first, then each nurse's weekly hours. Present the founder's recommendations as opinions unless he supplies firsthand evidence.
- Compare training on an agreed day off with relief during a scheduled shift. Separate hours actually worked from planned hours, overtime pay from the authority to require an extra day, and an attendee's hours from a replacement's. Cite the pay rule, specify the workweek or 8-and-80 arrangement, and label illustrative assumptions. Check the value of additional practice before recommending a shorter class.
- Read the enrolled text and official action history. Distinguish congressional passage, presentation, signature, effective date, authorization, appropriations and actual award terms. Recheck status on publication day. Never infer a covered expense or open application. Identify existing state programs separately from future federal funding.
- Score direct audience relevance separately from news momentum. Document any unmeasured demand and distinguish an editorial scheduling angle from a reported event. Link earlier rule coverage briefly, keep unrelated product copy to the footer, and date the best deferred lead for reconsideration.
- Before review, read the excerpt and first two intro sentences alone. Give the answer in the excerpt. Name the event and its verified status in the opening, then show the staffing decision. Carry the provider's real workflow through the coverage section, takeaways and next steps. Account for everyone away at once before narrowing to one nurse.
- Compare Our Take with the founder's complete answer. Preserve the decision, reason, fallback and condition that could change it. Keep opinions in his voice. If space is tight, trim repetition before dropping the fallback.
- For a worked example, state what happens at the threshold and what one more hour changes. If a FAQ asks about another pay system, apply it to the same decision with actual numbers and units. Separate additional overtime from overtime already earned. Read each legal exception independently, including geographic and timing conditions. Distinguish what triggers an exception from what can happen while it applies.
- Inspect the actual photo and its final crop for role, setting, branding and subject. Verify the ID across the site and check theme reuse before proposing it. Distinguish a preparatory talk from hands-on training and verify eligibility, credit and dates before linking.
- Check incoming link candidates against change history, open measurements and pending verdicts before suggesting exact copy and placement. Respect edit holds and the founder's scope. At release recheck official actions and every dependent conditional statement, including metadata and FAQs. After edits compare protected passages with the previous revision and rerun all affected checks on the final file.

- Check that regulatory citations display the actual relevant subsection in a real reader view, not merely HTTP 200. If a legal mirror has a blank rule, prefer the direct rule source and match the label; log source corrections in the dossier. Do not change unrelated live posts.
- Read the opening, meta description, section transitions and FAQ as standalone answers. State the verified event once; avoid repeating its date in the funding section. Lead yes/no questions with the answer, keep Our Take within its 50 to 100-word guide while retaining the complete decision/fallback, and name how many people need simultaneous relief and how many paid hours that entails.
- Verify photo fit for the specific audience (actual nurses in scrubs, not generic doctors, volunteers, procedures or distressed patients), license, distinct visual family, exact-ID usage and final crop. For a bespoke licensed local hero, record source/credit and check duplicate usage manually. Refresh the brief photo note, both screenshots, cold-read observations, REVIEW and GEO report to the same final source hash; never leave old screenshots labeled current.

**Mandatory GEO execution:** After build and before push, execute the installed claude-seo v2 `/seo geo <preview URL>` workflow for every new or significantly edited blog post (see AEO gate). In Codex, invoke the linked `seo-geo` skill in `.agents/skills/seo-geo/SKILL.md` (the exact same source as Claude, with references); the Claude SEO router explicitly delegates individual commands to that sub-skill. Apply its full methodology and output format, including the weighted five-dimension assessment, passage-level findings and evidence, crawler/SSR/schema checks and `GEO-ANALYSIS.md` report. Observe project governance and existing approval/cost boundaries. Record the source/content hash and tested URL; fix approved findings and rerun if the content changes. A partial manual spot-check, stale/live-old-version audit or a build alone is NOT the GEO gate. If the shared skill, required inputs or audit execution are unavailable, flag the gate as blocked; never silently substitute or mark it passed. No publication before explicit founder approval.

Phase order (details in the skill): research brief -> draft (skills + facts dossier) -> mechanical gate -> inbound links -> proofread agent (post-type reference matrix) -> fact-check agent (all changed claims and all claims in edited paragraphs; recheck vendor facts before changing updateDate) -> human image eyeball -> post-build GEO gate (see AEO gate) -> founder approval -> commit (hook verifies) -> push -> inspect live pages -> IndexNow/GSC only on separate founder approval.

## Operating Model (permanent, model-agnostic)

Follow the **Model Tier Ladder** in the global `~/.codex/AGENTS.md`: roles
resolve against whatever model tiers exist today - judgment calls go to
`judgment-child` (Fable) if it spawns, else `deep-reasoner` (Opus), else the
main session; mechanical work to `fast-worker` (Sonnet floor); claim-checking
to `verifier`. Generic agent contracts live in `~/.codex/agents/`. Escalate
up instead of grinding on calls above your tier; a failed judgment-child
spawn just means that tier is absent today.

Website-repo specifics on top of the ladder:

- The blog pipeline's own gates (publish-gate manifest, check-blog,
  pre-commit hook) outrank any agent's judgment - a green gate is required,
  never sufficient.
- Ground-truth every subagent edit yourself (git diff + word counts +
  preserved blockquote/link counts) - trim agents here have under-reported
  cuts by ~7x. A self-report is a hypothesis; the diff is the fact.
- **No causal claim in a report without the command that tested it.** The
  founder raised the error rate on 2026-09-01. Behind almost every wrong
  statement that week was the same pattern: a plausible causal story built from
  partial data and handed over as a finding, when the test was one cheap command
  away. Four in one session - "a four-way split on free/template intent" (it was
  a two-way split plus a format mismatch), "the live float-pool post draws zero
  float-pool impressions" (it draws 6, all definitional, which was the stronger
  argument), "those two pages are stranded for want of links" (they had 6 and
  16, while a thriving sibling has 3), and "people search outsourced nurse
  scheduling instead" (no volume for any phrasing of it). Each needed one GSC
  filter or one grep.
  So: **state something as a finding only if the check has already run, and name
  the check.** Otherwise label it a hypothesis and name the test that settles it.
  Drafts and first attempts being wrong is fine and expected; that is what the
  gates are for. Reports being wrong is not.
- The full reference implementation of this operating model (blocking verify
  gate, ground-truth script, project agent contracts) lives in the
  cah-scheduler repo's AGENTS.md.
