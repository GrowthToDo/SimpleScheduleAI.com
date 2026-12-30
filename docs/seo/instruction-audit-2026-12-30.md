# Instruction audit: Claude and Codex (2026-12-30, read-only)

A one-off report, not a guide to maintain. No files were changed by the audit. Counts come from `wc`, `diff`,
`grep` and `git` run on 2026-12-30. Tokens are bytes / 4. "Hypothesis" marks anything not verified.

**Spot-checked by Claude after the audit (all confirmed):** AGENTS.md is 32,320 B; the 2027-01-27 measurement
hold appears only in Codex files (AGENTS.md and two `.agents` copies), in no Claude file, skill, memory or the
launch change log; publish-pipeline.md:33 still says "T1 ... through T12" while the themes file has 32 themes;
pipeline:36-38 has no GEO phase and puts the image eyeball and IndexNow after the live review; aeo-patterns.md:200
says to refresh `dateModified` every week or two; aeo-publish-gate.md:45 asks for 134-167 word capsules;
positioning-registry.md:23 says "never customers, pilots, cohorts, or results"; `.codex/` is not ignored by git.

Note: the working tree has an uncommitted restructure started today (hypothesis: Codex): CLAUDE.md:7 "Reading
scope", history moved out of facts-dossier.md and positioning-registry.md into untracked `docs/seo/archive/`, and
4 lines in `.claude/skills/seo-aeo/schema-jsonld.md`. `AGENTS.md`, `.agents/` and `.codex/` are untracked.

## A. The problem in plain words

Rules live in too many places, and the copies have drifted apart.

- Claude and Codex follow two different publish runbooks. They disagree on the GEO gate, when the image check
  happens, when IndexNow is sent, and how much to fact-check.
- Founder and reviewer lessons keep landing in the root files (CLAUDE.md, AGENTS.md) and Claude's memory, which
  load every session. GOVERNANCE.md already says each kind of lesson has one home.
- 17 reference files were copied (not linked) into `.agents/skills`. Both copies were edited. Some fixes exist only
  in Codex's copy, so Claude never sees them; some errors exist only in Claude's copy.
- The measurement hold (no discretionary edits to live posts until 2027-01-27) is only in Codex's files.
- AGENTS.md is 448 bytes under Codex's default 32 KiB limit (hypothesis: the default applies; config unread).
- founder-feedback-themes.md is read in full twice per publish and is over its own ~25-theme cap (it has 32).

The fix is fewer copies, not fewer checks.

## What each agent loads, per task

| Agent | When | Files (instruction that loads them) | Lines | Words | Bytes | Est. tokens |
|---|---|---|---|---|---|---|
| Claude | Every session | ~/.claude/CLAUDE.md, CLAUDE.md, MEMORY.md (harness) | 317 | 4,036 | 31,819 | ~7,954 |
| Codex | Every session | ~/.codex/AGENTS.md, AGENTS.md | 253 | 4,999 | 36,743 | ~9,185 |
| Claude | Drafting | above + publish-pipeline (CLAUDE.md:67), router (CLAUDE.md:40), writing-rules, aeo-patterns, post-templates (router:106-107), founder-feedback-themes (pipeline:23, :33), pre-publish-checklist (router:18, pipeline:26) | 2,133 | 23,759 | 162,115 | ~40,528 |
| Codex | Drafting | above + same shared files (AGENTS:85-91) + GOVERNANCE (:87), aeo-publish-gate (:81), listings guide, free-start rollout plan, launch change log (:13, :91), CODEX-FEEDBACK.md (:95) | 2,501 | 30,901 | 213,566 | ~53,391 |
| Claude | Editing a live post | drafting set minus templates, plus seo-analyst.md (CLAUDE.md:44) and the on-page playbook (router:16) | 2,032 | 24,154 | 163,371 | ~40,842 |
| Codex | Editing a live post | Codex drafting set + on-page playbook + seo-analyst (AGENTS:93) + "local Codex references as supplements" (AGENTS:93; hypothesis: the `.agents` seo-aeo copies) | 3,559 | 39,956 | 273,123 | ~68,280 |

- Reviewing: Claude's proofread agent gets the checklist and 3 same-type canonical posts (pipeline:26,
  checklist:364); fact-check reads dossier sections (pipeline:27); the cold read gets no context (pipeline:29).
  Codex runs a fresh proofread, fact-check and cold read (AGENTS:109) plus a claim ledger (AGENTS:104-108).
- Publishing: Claude uses pipeline phases 9-12 and checklist "After publishing" (from :374). Codex uses the GEO
  gate (AGENTS:133), release checks (AGENTS:83) and its own phase order (AGENTS:135).
- Not counted: canonical example posts (the 3 BOFU examples are 147,209 B) and dossier sections (read by section).
- Codex already reads Claude's skill files as its primary source (AGENTS:29-32, 52-58, 86-88 name
  `.claude/skills/...`). The `.agents/skills/seo-aeo`, `seo-analyst` and `seo-desk` folders have no SKILL.md, so
  they are 17 drifting copies (167,038 B) reached only through the vague AGENTS:93.
- History loaded as if it were rules: CLAUDE.md:89-127 and its copy AGENTS:155-169; launch-day state
  (AGENTS:11, :15); one-off case lessons (AGENTS:95-131, 13,155 B, 41% of AGENTS.md); provenance inside T32/T33.

## Measurement: now vs proposed

"Proposed" uses measured sizes for unchanged files and estimates for rewritten ones (AGENTS.md ~9,000 B,
CLAUDE.md ~1,500 B + import, MEMORY.md ~10,000 B, themes ~23,000 B, router ~11,500 B, pipeline ~14,200 B,
writing-rules ~23,100 B).

| Load | Now | Proposed (est.) | Change |
|---|---|---|---|
| Claude, every session | 31,819 B, ~7,954 tok | ~25,288 B, ~6,322 tok | -21% |
| Codex, every session | 36,743 B, ~9,185 tok | ~13,423 B, ~3,355 tok | -63% |
| Claude, drafting | 162,115 B, ~40,528 tok | ~149,046 B, ~37,261 tok | -8% |
| Codex, drafting | 213,566 B, ~53,391 tok | ~137,181 B, ~34,295 tok | -36% |
| Claude, editing a live post | 163,371 B, ~40,842 tok | ~150,302 B, ~37,575 tok | -8% |
| Codex, editing a live post | 273,123 B, ~68,280 tok | ~138,437 B, ~34,609 tok | -49% |
| Duplicate skill copies on disk | 167,038 B | 0 | -100% |

File size is not context use. Real use depends on partial reads, re-reads (themes twice per publish), subagent
contexts, harness overhead and whether Codex truncates AGENTS.md; none of that was measured. Claude's gain is
mostly fewer conflicts and getting Codex's fixes; Codex's gain is mostly size.

## B. The most important duplications and conflicts

| # | Where | What differs | Which is right | Risk |
|---|---|---|---|---|
| 1 | CLAUDE.md:69; publish-pipeline.md:26-38; AGENTS.md:133-135; pre-publish-checklist.md:354, :376; aeo-publish-gate.md:35 | Two pipelines. GEO gate on a preview before push for Codex; Claude's runbook has no GEO phase and "No localhost preview step" (pipeline:36). Image eyeball before approval (CLAUDE.md:69, AGENTS:115) vs on the live page (pipeline:37). IndexNow/GSC after the live review (pipeline:38), only on separate approval (AGENTS:135), or right after deploy (checklist:376). | Founder decides (F1, F2, F4). Checklist:376 loses either way. | High |
| 2 | publish-pipeline.md:27, CLAUDE.md:69 vs AGENTS.md:135 | Fact-check "new facts only" vs "all changed claims and claims in edited paragraphs". Possibly different on purpose. | Founder decides (F3). | Medium |
| 3 | pre-publish-checklist.md:46-55, AGENTS.md:83 | `npm run test:scripts` before every push and SHA-256 in review records are mandatory for Codex; the pipeline and CLAUDE.md never mention them. | Checklist is right; pipeline needs the step. | Medium-high |
| 4 | publish-pipeline.md:33 | Themes pass says "T1 ... through T12"; the file has 32 themes, up to T33. | Themes file; runbook is stale. | Medium |
| 5 | founder-feedback-themes.md:47-51 vs :296-309; AGENTS.md:120, :125 | File's own rule is one line of rule + one of check, at most ~25 themes; it has 32. T32 (369 words) and T33 (408 words) are 16% of the file. T32 bundles ~15 sub-rules repeating T30, T31, T22, T4, T13 and the self-label gate, plus provenance. Keep: T33's exception that a table already showing 8 x $20 = $160 needs no numbered steps (a deliberate exception to T30). | Compress; keep T32's heading rule and T33's exception. | Medium |
| 6 | seo-aeo-simplescheduleai.md:18; memory feedback_blog_recurring_defects.md:14-24; checklist:85+ | Router lists 11 hand checks; items 3, 7, 8, 9, 10 are check-blog hard fails. Memory is a third copy with stale gate line numbers. | Checklist section. | Low-medium |
| 7 | aeo-publish-gate.md:45 vs writing-rules.md:223, router:87 | "134-167 word content capsules" vs "40 to 70 word direct answer" and Part 0 "NOT a capsule citation multiplier". | Part 0 and writing rules. | Medium |
| 8 | .claude aeo-patterns.md:200 (+ .agents :208); .claude schema-jsonld.md:206; writing-rules.md:227 vs .agents schema-jsonld.md:202 | "Refresh dateModified every week or two" / "Stale dates = AI citation penalty" vs "use the real date of a substantive verified edit". The first clashes with T12 and the hold. | Codex's schema line; both aeo-patterns copies wrong. | High |
| 9 | .claude post-templates.md:26 vs .agents :29, checklist:186, blog-post-template.mdx:164 | "3 criteria" vs "5 to 7 numbered criteria". | Codex copy and checklist. | Low-medium |
| 10 | .claude aeo-patterns.md:58, :78 vs .agents :59, :79 | Claude's copy suggests the FAQ "Is SimpleScheduleAI compliant with Texas nurse staffing regulations?"; Codex changed it to "Which scheduling rules does SimpleScheduleAI check?". | Codex (hypothesis: compliance self-claim is an overclaim). | Medium |
| 11 | AGENTS.md:15; .agents writing-rules:171, post-templates:9, :188, seo-analyst/change-log:19, seo-desk/answers:120 | The 2027-01-27 hold exists only in Codex files. | Needs one home both read. | High |
| 12 | AGENTS.md:11, :15; memory project_pilot_offer_retired.md:3, :13, :16 | "Claude is updating the gate for all posts" and "posts dated 2026-12-31 on"; check-blog.mjs:1531-1600 already applies 12a1b to every post. | The script. | Medium |
| 13 | memory product_no_pilot_customers.md:3, :10, MEMORY.md:30; project_rule_count_22.md:20; feedback_backlink_directories_product_mode.md:15; positioning-registry.md:23, :76; project-dev.md:18 | "pre-launch"; "say 22 rules" (contradicts its own line 8); "22 automated rule checks" twice; `/pilot` listed as a live page. Registry:23 "never ... pilots" collides with the offer name "30-day free pilot". | Registry rows `free-start` and `triad`. | Medium |
| 14 | .agents aeo-patterns.md:130 vs positioning-registry.md:58 | "$10 per active roster nurse per month" paraphrases "$10 per user per month ... every nurse on the active roster is a user". | Registry; Codex copy wrong. | Low-medium |
| 15 | CLAUDE.md:55, :57, :59, AGENTS.md:67, :69, :71, :139-145; publish-pipeline.md:14-16, :26 | "execute agent" and "mcp-fetch agent" do not exist. Codex is handed Claude's model ladder. Pipeline says "Strongest available model (Opus)". Proofreader `feature-dev:code-reviewer` is Claude-only. | Global ladder; pipeline should name roles. | Low-medium |
| 16 | CLAUDE.md:7 = AGENTS.md:19; CLAUDE.md:28-36 = AGENTS.md:40-48 = competitor-reviews.md:12-23; CLAUDE.md:89-103 = AGENTS.md:155-169; the "7x" rule at CLAUDE.md:63, :86-88, AGENTS.md:75, :152-154, MEMORY.md:16 + memory file, pipeline:61, checklist:364-366, global CLAUDE.md | Pure repetition. The two root files share 67 identical non-blank lines (7,183 B, 60% of CLAUDE.md). | Keep one copy each. | High in total |
| 17 | `.agents/skills/{seo-aeo,seo-analyst,seo-desk}` vs `.claude/skills/...` | 17 copies. Real differing lines after normalizing dashes: writing-rules 6, post-templates 23, aeo-patterns 56, keyword strategy 25, measurement 11, schema 32, technical-seo 15, change-log 2, answers 2. seo-desk route split has the same content as Claude's single file. | Per file, below. | High |
| 18 | AGENTS.md (32,320 B) | 448 B under the default 32,768 B limit (hypothesis). The next lesson could cut off the Operating Model tail. | Shrink it. | High if true |
| 19 | `.codex/`, AGENTS.md, `.agents/` | Untracked and not ignored. Public repo; `.mcp.json` leaked twice before. A `git add -A` would stage live keys. Codex's instructions have no history. | Founder decides (F5). | High |
| 20 | CLAUDE.md:30, AGENTS.md:42, competitor-reviews.md:14 | "Always read competitor-dossier.md" (268,669 B) before a fetch; too big for one read. | Read the competitor's section. | Low-medium |
| 21 | pre-publish-checklist.md:380 vs memory seo_aeo_decisions_jun2026.md:19 | Weekly scraper citation check marked superseded (by `npm run llm-citations`) only in Claude's memory. | Memory; checklist stale. | Low |

Which copy is right, per drifted file (row 17):

- writing-rules: Codex adds three two-offer rules (.agents:169-171); Claude's :169 is more precise about the gate.
  Merge both, pointing offer rules to the registry.
- post-templates: Codex (5 to 7 criteria, offer-specific CTA, free-start line in the CTA card).
- aeo-patterns: Codex on the compliance FAQ and callout wording; wrong on the price paraphrase (row 14).
- keyword-and-content-strategy: Codex (illustrative worked example instead of a fake case-study title).
- measurement-authority: Codex (company-level bio covering both offers).
- schema-jsonld: mixed. Codex on dateModified, "per diem included" and a service-only callout FAQ. Claude's FAQ
  mixes both offers in one answer. Claude's copy also has uncommitted edits today.
- technical-seo: mixed. Neither example title matches the live /product title (product.astro:16).
- seo-analyst/change-log and seo-desk/answers: Codex's launch notes are session state; belong in the launch log.
- handoff/SKILL.md: intentional difference (Codex avoids a Claude-only `/clear`). Keep separate.

Offer consistency: no conflict found on prices, who runs the schedule, free-start triggers, or pilot (service) vs
trial (software), by grep for free pilot, free trial, per nurse, two minutes and 22/23 rules. Problems are stale
state (rows 12-13), one paraphrase (row 14) and registry:23's ambiguous "never ... pilots".

## C. Recommended file structure

```
AGENTS.md                      Shared root for both agents (~9 KB): offers in 4 lines pointing to the registry, reading
                               scope, task -> files table, gates and approvals in 6 lines, current holds with end dates,
                               report habits, feedback routing rule, short "Codex only" tail (~1 KB).
CLAUDE.md                      "@AGENTS.md" import + Claude-only (~1.5 KB): ladder pointer, which Claude agents fill each
                               pipeline role, "memory never holds product truths or post rules".
.claude/skills/                Single tracked source for every project skill and reference.
  publish-pipeline.md          THE runbook and only phase order: adds GEO phase, release checks, edit fact-check scope;
                               names roles, not models.
  seo-aeo-simplescheduleai.md  Router; :18 becomes a pointer to the checklist section.
  seo-aeo/*.md                 Merged best-of-both copies; offer rules point to the registry.
  seo-desk.md + seo-desk/routes.md (index) + route-reference/*.md   Codex's split adopted.
  seo-analyst*, competitor-reviews, trendjacking-articles, project-dev, skill-authoring   Stale lines fixed.
.agents/skills/
  seo-geo -> library           As now.
  caveman-distillate, subagent-first -> symlinks to ../../.claude/skills/...
  handoff/SKILL.md             Codex copy kept (intentional).
  (seo-aeo/, seo-analyst/, seo-desk/ removed)
docs/seo/
  GOVERNANCE.md                Authority map + "root files and memory take no writing or review rules".
  positioning-registry.md, facts-dossier.md, competitor-dossier.md   Read by section; 2 stale registry lines fixed.
  pre-publish-checklist.md     Judgment catalog; absorbs Codex's durable review checks.
  founder-feedback-themes.md   Back under ~25 themes, one line rule + one line check each.
  aeo-publish-gate.md          GEO method; pass criteria aligned with Part 0.
  change-log/2026-12-30-two-offer-launch.md   Owns launch state and the 2027-01-27 hold.
  briefs/<post>/               Post-specific case notes (AGENTS:95-131 material).
  archive/                     Incident stories and provenance.
scripts/tests/guidance-budget.test.mjs   New mechanical check (D16).
Claude memory (outside repo)   Index trimmed; product truths become pointers to registry and dossier.
```

Future feedback: GOVERNANCE.md:39-47 already defines one home per rule type. Add: "AGENTS.md, CLAUDE.md and memory
never take a new writing, review or offer rule. A post-specific lesson goes in that post's brief. A durable lesson
sharpens an existing theme first." Enforce it with the budget test, not prose.

## D. File-by-file change list

1. **AGENTS.md**: rewrite to ~9 KB as the shared root. Move :11, :15 to the launch change log. Move durable checks
   from :95-131 into the checklist (claim ledger, exact founder meaning, visuals vs alt text, review on the final
   hash) and the newsroom lines (:119-131) into trendjacking-articles.md; story details to briefs. Delete :40-48,
   :61-75, :139-169. Codex-only tail: seo-geo usage, `.codex/` safety, "no memory; the registry is the truth".
2. **CLAUDE.md**: `@AGENTS.md` + ~1.5 KB Claude-only. Drop :49-61, :63, :86-88, :69; archive :89-127 (habits move
   to AGENTS.md). Confirm in a test session that Claude Code resolves the import first (not verified).
3. **publish-pipeline.md**: only phase order; add GEO phase (F1), release checks (test:scripts, SHA-256), edit
   fact-check scope (F3), image position (F4); :33 "every theme"; :14-16 role names; :26 role, not agent name.
4. **seo-aeo-simplescheduleai.md:18**: point to the checklist's recurring judgment defects section.
5. **seo-aeo/*.md (Claude copies)**: port Codex's fixes (offer rules, 5-7 criteria, compliance FAQ, delete weekly
   dateModified advice at aeo-patterns:200, schema dateModified :206, service-only callout FAQ, no case-study title,
   company bio). Do not port the price paraphrase.
6. **seo-desk**: adopt Codex's routes index + route-reference split (a weekly-plan question reads 19,263 B, not 45,788 B).
7. **.agents/skills**: after step 5, delete the 17 copies; symlink caveman-distillate and subagent-first (0 diff
   lines today); keep handoff and seo-geo.
8. **founder-feedback-themes.md**: T32 and T33 to ~2 lines each (keep T32's heading rule and T33's exception), fold
   sub-rules into T22/T30/T31/T4, article-only points to the brief, the tracking-parameter point becomes a script
   (no utm check exists). Provenance and "Codex: pull main" to the archive. Merge to 25 themes or fewer.
9. **pre-publish-checklist.md**: :376 timing per F2; :380 to `npm run llm-citations`; :96 note live self-label hard
   fail; absorb Codex review checks from AGENTS:102-115.
10. **aeo-publish-gate.md**: :45 drop the 134-167 capsule target; :35 align with F1.
11. **positioning-registry.md**: :23 "never customers, pilot results, cohorts or outcomes (offering the 30-day free
    pilot is fine)"; :76 "22" to "23".
12. **project-dev.md:18**: remove `/pilot` (it 301s to /how-it-works).
13. **Launch change log**: one home for launch state and the 2027-01-27 hold; AGENTS.md points to it.
14. **Claude memory**: fix project_rule_count_22.md:20, feedback_backlink_directories_product_mode.md:15,
    product_no_pilot_customers.md + MEMORY.md:30, project_pilot_offer_retired.md, feedback_publish_flow_live_first.md:15,
    project_codex_seo_handover.md:11; archive feedback_blog_recurring_defects.md; shrink the "Product truths" index
    block (28 lines, 4,502 B) to pointers; one consolidate-memory pass.
15. **CLAUDE.md:30, AGENTS.md:42, competitor-reviews.md:14**: read the competitor's section, not the whole dossier.
16. **New scripts/tests/guidance-budget.test.mjs** in `npm run test:scripts`: fail if AGENTS.md > 12,000 B or
    CLAUDE.md > 3,000 B; themes > 25 or any theme > ~90 words; any `.agents/skills` file is a regular-file copy of a
    `.claude/skills` path; the pipeline names a theme range. Extend stale-terms.test.mjs to AGENTS.md and
    `.claude/skills/**` for "22 automated rule", "pre-launch", `/pilot` as a page.

Where each protection lives afterwards: source verification (dossiers, pipeline fact-check phase, T13, checklist);
both checklists (pre-publish-checklist + pipeline phases 5-7); full SEO/GEO review (aeo-publish-gate + seo-geo, now a
pipeline phase); image checks (checklist Images, pipeline phase 11, manifest rows); exact-revision reviews
(checklist:51-55 SHA-256, new pipeline step, manifest staleness); founder approval (pipeline phase 9, manifest,
pre-commit hook); publishing gates (check-blog, check-links, publish-gate, hook, test:scripts, unchanged);
measurement holds (launch change log, per-URL notes, one line in AGENTS.md, new for Claude).

## E. What to leave alone

- Scripts and gates: they are the authority and work. 12a1b already does what the docs promise.
- GOVERNANCE.md's conflict order (scripts > dossier > skill > checklist): right; one new line only.
- Registry and dossier content: large, but read by section; only two stale registry lines change.
- The uncommitted move of history into `docs/seo/archive/`: whoever started it should finish it first.
- Canonical example posts: task content, not guidance.
- Global ~/.claude/CLAUDE.md and ~/.codex/AGENTS.md (not read).
- programmatic-brand-video.md, library seo*/asb* skills, trendjacking-articles.md: load only for their tasks.
- The cold-read and themes passes themselves; only the themes file gets shorter.
- Codex's handoff/SKILL.md difference: intentional.

## F. Questions for the founder

1. **GEO gate timing.** (a) before push on a local build, or (b) after push on the live URL, before IndexNow?
   Only for new or significantly edited posts?
2. **IndexNow/GSC trigger.** After your live review, or only on a separate explicit go-ahead?
3. **Fact-check scope for live-post edits.** New facts only, or all changed claims and claims in edited paragraphs?
4. **Image check position.** Before your approval, or on the live page after push?
5. **Repo safety.** Add `.codex/` to `.git/info/exclude`? Commit AGENTS.md and `.agents/` so Codex's instructions
   have history?
6. **Memory scope.** Should Claude's memory stop holding product truths and point to the registry?
7. **T32/T33.** Compress to ~2 lines each, or keep any exact phrasing word for word?

## Founder answers (2026-12-30)

1. GEO review: before push, on a local build. A short live check after push (page loads, structured data present)
   stays, but the full review is local.
2. IndexNow and Search Console: only on the founder's separate, explicit go-ahead. Never automatic after a review.
3. Fact-check when editing a live post: both. Every new fact and every changed claim, including claims in the
   paragraphs that were edited.
4. Image check: before the founder's approval (not on the live page after push).
5. Repo safety: pending founder reply to Claude's recommendation (exclude `.codex/`; commit AGENTS.md and
   `.agents/` after a secrets check).
6. Memory scope: pending founder reply to Claude's recommendation (memory keeps how to work with the founder;
   product facts become one-line pointers to the registry).
7. T32/T33: pending founder reply to Claude's recommendation (general rules stay as short lines; article-specific
   details move to the no-tax-on-overtime brief; founder's quoted words kept there).
