# SimpleScheduleAI: Codex project instructions

Claude reads CLAUDE.md. The block between the shared markers is the same in both files; edit it in both or the test fails.

<!-- shared:start. This block is identical in CLAUDE.md and AGENTS.md; scripts/tests/guidance-budget.test.mjs fails if they differ or grow past their budget. -->

## Product

SimpleScheduleAI: AI-native nurse scheduling for Critical Access Hospitals (CAHs, 25 beds or fewer), with Texas as the focus, not a limit. Two offers: the AI-native nurse scheduling service (our team builds and checks the schedule, one price per hospital) and the AI-native nurse scheduling software at /product (the hospital runs it, priced per user). Audience: CAH administrators and CEOs, nurse managers and DONs. Founder Pradeep: frame suggestions from hospital operations, not generic tech.

Facts are not copied into this file. Before any claim, read the section you need, with its source, date and exceptions:

- offer wording, prices, billing, free starts, page rule: `docs/seo/positioning-registry.md`
- numbers and product truths: `docs/seo/facts-dossier.md` (changes logged in `docs/seo/logs/facts-dossier-log.md`)
- what each mode can do: `docs/seo/product-capability-inventory-2026-08.md` (read MODE APPLICABILITY first)
- which source wins: `docs/seo/GOVERNANCE.md` (scripts > dossier > skill > checklist). Flag a conflict; never pick older wording silently.

Search for the topic heading and read that section; do not load a whole dossier for routine work. `docs/seo/archive/` is for history questions only.

## Which file to load

Pages are in `src/pages/`, blog posts in `src/data/post/`, articles in `src/data/article/`, the post template is `docs/seo/blog-post-template.mdx`.

| Task                                              | Load first                                                                                                 |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Any blog post or article: write, edit, gate, ship | `.claude/skills/publish-pipeline.md`                                                                       |
| Page copy, SEO, schema, AEO                       | `.claude/skills/seo-aeo-simplescheduleai.md` (router to `.claude/skills/seo-aeo/`)                         |
| Newsroom article (`src/data/article/`)            | `.claude/skills/trendjacking-articles.md`                                                                  |
| Competitor quotes, limitations, comparisons       | `.claude/skills/competitor-reviews.md`, then that competitor's section of `docs/seo/competitor-dossier.md` |
| Search Console, GA4, did an edit work             | `.claude/skills/seo-analyst.md` (weekly: `npm run change-log -- due`)                                      |
| Weekly priorities and other SEO Desk questions    | `.claude/skills/seo-desk.md`                                                                               |
| Code and dev work                                 | `.claude/skills/project-dev.md`                                                                            |
| Editing or creating a skill                       | `.claude/skills/skill-authoring.md`                                                                        |
| Product video                                     | `.claude/skills/programmatic-brand-video.md`                                                               |
| Reviewing a draft or a live-post edit             | `docs/seo/review-lessons.md` (the section for the post type)                                               |

Competitor data: a dossier quote verified under 60 days ago can be used as is; an older one is fetched fresh, checked word for word and updated, with a row in the maintenance log at the end of the dossier; a missing competitor gets a new section from a live fetch.

Before any live-post edit, check `docs/seo/change-log/` for an active measurement hold (the launch hold runs to 2027-01-27).

## Blog pipeline (the skill has the detail)

First command of any publish session: `npm run publish-gate <slug> -- --status`. Order: research brief -> draft -> mechanical gate -> inbound links -> proofread -> fact-check (new facts; on live-post edits also every changed claim) -> themes pass -> GEO review on a local build -> founder image check on the local build -> Claude final check -> founder approval -> test:scripts -> commit (hook verifies) -> push -> founder live review -> IndexNow/GSC only on his separate go-ahead.

The gate enforces the order: Claude's final check counts only after the other reviews and the image check, and only when Claude records it; approval counts only after the GEO review, the image check and the final check; a changed text or hero image stales them. The pre-commit hook blocks a draft flip that is not green. A green gate is required, never sufficient. Also run `scripts/auto-publish.js --check-file <file>` (read-only extras, pipeline phase 3) and the two checks under "Mandatory release checks outside the manifest" in `docs/seo/pre-publish-checklist.md`.

## Working rules

- Claude does the final check on everything Codex produces (founder 2026-12-30), not only posts: code, scripts, tests, instruction files, skills, docs, listings copy and PandeyG OS logs. Codex finishes its own checks, then reports what it changed, the commands it ran and what it could not verify; the work is not done, committed or pushed until Claude has read the diff itself and re-run the tests. For posts the pre-commit hook enforces this: a draft flip needs the whole gate green, and an edit to a live post needs proofread and fact-check, then `final-check` (recorded only by claude), all on the staged text.
- Checklist items need evidence: scripts for mechanical rules (never re-check a green row by hand), a quoted line or a run lookup for judgment items. If blocked or unsure, ask before skipping.
- A finding names the check that already ran; otherwise call it a hypothesis and name the test. Every count comes from a command.
- A wording change is a repo sweep: grep every variant across src/, public/, guidance docs, skills and listings copy, fix every hit in one pass, and add the phrase to `scripts/tests/stale-terms.test.mjs` if it can come back.
- A new gate rule gets adversarial fixtures first (text outside its container, reordered attributes, a URL as plain text, a line break inside the phrase, spelled-out numbers).
- Prices and billing basis use the registry's words, never a paraphrase. New outward copy is checked against the registry's rules: status, other states' laws not built in, each free start's trigger, where "under two minutes" may appear.
- Another agent's report is a hypothesis: check `git diff --stat`, word counts and preserved quotes and links yourself (trim agents here under-reported their cuts about 7x).
- Run `npm run test:scripts` after the last edit, before every commit. Stage explicit paths; run Prettier on changed files only. A push to main deploys.
- Keep instruction files small: when a mistake repeats, add a check to a script rather than a paragraph here. The stories behind these rules are in `docs/seo/archive/operating-lessons-history.md`.

<!-- shared:end -->

## Codex only

- `.codex/` is local configuration, never a project file. Never open, print, copy or stage its API-key configuration. Check staged paths before any authorized commit; do not change ignore rules without approval.
- `.agents/skills/<name>/SKILL.md` files are pointers to the shared files under `.claude/skills/`: read the target in full. Never paste skill content into `.agents/skills/`; the budget test fails on a copy.
- GEO review (pipeline phase 8a): use the linked `seo-geo` skill at `.agents/skills/seo-geo/SKILL.md` (the same source Claude uses) and apply its full method on the local preview URL: the weighted five-dimension assessment, passage-level findings, crawler, SSR and schema checks, and the `GEO-ANALYSIS.md` report. Record the source hash and tested URL, then `npm run publish-gate <slug> -- --set geo-review=PASS --by codex`. A spot-check, an audit of the old live version or a build alone is not the review; if it cannot run, report the gate as blocked.
- Model roles: follow the Model Tier Ladder in `~/.codex/AGENTS.md`.
- The founder confirmed the launch legal review, app acceptance checks and contact-form test on 2026-12-30; do not reopen them without new evidence.
