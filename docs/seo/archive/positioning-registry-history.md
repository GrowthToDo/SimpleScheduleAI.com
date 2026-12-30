# Historical migration runbook and maintenance log

Historical reference only. Current rules are in the original source file.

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
