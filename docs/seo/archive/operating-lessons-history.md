# Operating lessons: history behind the short rules

Moved from CLAUDE.md and AGENTS.md on 2026-12-30 when both root files were cut to a shared block. The short rules in that block are current; this file keeps the stories that produced them. Open it only for a history question.

## Why a finding must name its check (2026-09-01)

**No causal claim in a report without the command that tested it.** The
founder raised the error rate on 2026-09-01. Behind almost every wrong
statement that week was the same pattern: a plausible causal story built from
partial data and handed over as a finding, when the test was one cheap command
away. Four in one session — "a four-way split on free/template intent" (it was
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

## Lessons from the Codex reviews of the two-offer launch (2026-12-30)

**Lessons from Codex reviews (2026-12-30), the ones no script can catch.**
Codex reviewed the two-offer launch three times and found real errors each
time. The repeatable ones are now checks (check-blog 12a1b and the hard
self-label and retired-status rules; `scripts/tests/stale-terms.test.mjs`).
The rest are habits:
1. **A count comes from a command, every time.** "All 150 posts were edited
   today" was 82; "expect 152 files" was 150. Before writing any number into a
   report, plan or brief for another agent, run the command and name it.
2. **A wording change is a repo sweep, not a line fix.** When a status, label or
   offer term changes, grep every variant across src/, public/, the current
   guidance docs, the skills and the listings copy, and fix every hit in one
   pass. Fixing only the reported lines left the retired status word and "the managed
   service" in live posts after they had been "fixed". If a new phrase
   can come back, add it to `stale-terms.test.mjs`.
3. **A gate rule parses structure and gets adversarial fixtures first.** Write
   the fixtures that try to fool it (the target text outside its container,
   attributes reordered, a URL typed as text, both alternatives at once, a line
   break inside the phrase, numbers spelled out), then the rule. Substring
   checks let all of these pass.
4. **Price and billing basis use the registry's words, not a paraphrase.** "Both
   priced on the nurses you schedule" quietly changed who counts as a user.
5. **New outward copy is checked against the registry's rules before it is
   called done**: status, boundaries (other states' laws not built in), the
   triggers of each free start, and where "under two minutes" may appear.

## Codex-only notes removed from AGENTS.md (2026-12-30)

- **Free start and CTA:** all 150 live posts (124 blogs, 26 articles) received the 30-day free pilot line on 2026-12-30 (`318449c6`). Preserve this in existing posts and use the exact offer-specific 30-day phrase in every new post. The primary CTA button determines the offer: `/how-it-works` or `/pricing` for the service, `/product` for the software. One offer and the booking link inside the actual CTA box, not elsewhere in the body. Read the current `scripts/check-blog.mjs` rules 12a, 12a1 and 12a1b before relying on them. Rule 12a1b applies to every post (live failure, draft warning). Check the actual box, offer, duration and booking link manually even if the gate passes. Include wrapped text, nested boxes, alternate class ordering, unrelated links, conflicting offers, missing in-box links and previously published posts in any gate regression review. Never mark a gate fix as released before verifying the final revision.
Read the canonical `docs/seo/positioning-registry.md` (page rule and brand, cross-offer, billing-terms and free-start rows), `docs/seo/facts-dossier.md` (product truths and Free start), `docs/seo/listings-update-guide.md`, `docs/seo/free-start-post-rollout-plan.md` and `docs/seo/change-log/2026-12-30-two-offer-launch.md`. The facts dossier wins on numbers, registry on offer wording, and the scripts on gates. If source documents conflict, flag the conflict rather than silently choosing obsolete wording. For directory copy use the listing guide, resolving conflicts with the current registry and dossier: active-roster nurses including per diem count for software, managers are free, no minimum or cap, distinguish both free-start triggers, and state that other states' staffing laws are not built in. No speed promise outside /product or customer results. Verify any declared character counts. Do not add a directory to sameAs until corrected.
**Measurement hold:** no discretionary live-post edits until 2027-01-27; rules in `docs/seo/change-log/2026-12-30-two-offer-launch.md` ("Measurement hold"). Founder confirmed the launch legal review, app acceptance checks and contact-form test on 2026-12-30; do not reopen those without new evidence.
**Claude workflow parity (required):** The current `.claude/skills/` files and `docs/seo/` governance documents are the shared source of truth, not imported copies. Read both `docs/seo/pre-publish-checklist.md` and `.claude/skills/publish-pipeline.md`, plus `docs/seo/aeo-publish-gate.md`, before any content publish session. Follow their current steps and the supplemental `scripts/auto-publish.js --check-file <file>` check; do not confuse a successful mechanical check with completion of judgment or launch steps.

**Mandatory release checks outside the manifest:** follow the two checks in [docs/seo/pre-publish-checklist.md](docs/seo/pre-publish-checklist.md#mandatory-release-checks-outside-the-manifest): run the full `npm run test:scripts` suite before every push with zero failures; derive hashes directly from `shasum` output and verify exact equality in each review file before committing. Both are required in addition to the publish gate.

## AGENTS.md product context before the cut (facts now read from the registry and dossier)

**SimpleScheduleAI**: AI-native nurse scheduling for Texas Critical Access Hospitals. One brand and one AI engine, two live offers. We focus on Texas Critical Access Hospitals (25 beds or fewer); hospitals in other states are welcome, but their staffing laws are not built in. Audience: CAH Administrators/CEOs and Nurse Managers/DONs.

- **AI-native nurse scheduling service:** our team builds and checks every schedule; the hospital manager approves before it posts. $1,000/month up to 20 nurses; $1,500/month for 21 to 40 nurses. One price per hospital. 30-day free pilot, counted from the first schedule. No card, no contract.
- **AI-native nurse scheduling software:** live, indexable at /product and linked in the header as Software. The hospital runs it. $10 per user per month or $100 per user per year; every nurse on the active roster counts, including per diem nurses. Managers are free. No roster minimum or cap; never say the roster size is unlimited. Monthly cancels any time; annual bills the starting roster, adds later nurses for the remaining year, runs to the end of the paid year, with no partial refund. A removed nurse stops counting from the next month. 30-day free trial, counted from go-live. No card needed. Neither offer has setup fees.
- **Page rule:** one main offer, service by default and software on /product. Use the registry's labelled cross-offer line once, or a labelled comparison block on buyer guides and /pricing. Never combine an offer's price with the other offer's benefits. Use the brand line "AI-native nurse scheduling for Texas Critical Access Hospitals." for company-wide descriptions; name the specific offer for individual offer claims.
- **Capability checks:** 23 rules, 14 safety and 9 fairness. The app builds a Fairness Optimized draft and offers a Cost Optimized option only when it qualifies. The service team checks the schedule; the app checks it automatically. Hospital staff make approvals and contact replacements; the software portal is for software customers only. Service callout coverage-blocking responses are within 1 hour in business hours and 3 hours after hours; blog copy uses the approved no-number wording. The app-specific shortlist speed belongs on /product only. Both offers are on sale, with no customers or customer/pilot results yet (dossier 2026-12-30). Do not claim observations from hospitals, completed pilots or measured outcomes. The former application page /pilot remains retired; the current free start does not revive it.
