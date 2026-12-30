# SimpleScheduleAI — Claude Project Instructions

## Product Context

**SimpleScheduleAI**: AI-native nurse scheduling for Critical Access Hospitals (CAHs, ≤25 beds), with Texas as the focus. Two ways to buy: the AI-native nurse scheduling service (our team builds and checks the schedule, flat price per hospital) and self-serve scheduling software at /product ($10 per user). Wording per offer: `docs/seo/positioning-registry.md`. Audience: CAH Administrators/CEOs & Nurse Managers/DONs.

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

After adding new verified data from a live fetch, always update the maintenance log at the end of `competitor-dossier.md` before closing the session. (Facts dossier changes are logged in `docs/seo/logs/facts-dossier-log.md`.)

## Rules

- **Blog posts:** Load `.claude/skills/seo-aeo-simplescheduleai.md` before writing/editing.
- **Newsroom / trendjacking articles:** Load `.claude/skills/trendjacking-articles.md` before writing, editing, re-timing, or QA-ing any `/articles` piece (`src/data/article/*`). It encodes the relevance gradient, the citable-hook rule, accuracy guardrails, and the draft-then-publish flow; it pairs with `docs/seo/articles-trendjacking-plan.md`.
- **Competitor content:** Load `.claude/skills/competitor-reviews.md` before Key Limitations, reviewer quotes, or feature comparisons. The skill will direct you to the dossier first.
- **Code/dev work:** Load `.claude/skills/project-dev.md` for tech stack, pages, schema, coding standards.
- **Search performance:** Load `.claude/skills/seo-analyst.md` before reading Search Console or GA4 data, diagnosing a traffic change, deciding to refresh, retitle or merge pages, or judging whether an edit to a live post worked. Weekly (about 10 minutes): `npm run change-log -- due`. **Current hold:** no discretionary edits to live posts until 2027-01-27 (`docs/seo/change-log/2026-12-30-two-offer-launch.md`, "Measurement hold").
- **Editing or creating a skill:** Load `.claude/skills/skill-authoring.md` before touching anything in `.claude/skills/`. It carries this repo's conventions: the router plus reference-file split, the test for what belongs in a skill versus a doc under `docs/`, and the insert-inside-the-existing-structure rule that two real regressions came from breaking.
- **Launch/marketing video:** Load `.claude/skills/programmatic-brand-video.md` (a product-agnostic Remotion method, also installed globally) before creating, re-timing, re-formatting, or QA-ing a product video. SSAI's video project lives at `ssai-launch-video/` (separate from this repo); its specifics are in the skill's "Worked example" section.
- **Checklist execution:** Every checklist item must be verified with evidence — no mental checks, no assumptions. Mechanical rules are delegated to scripts (run the gate; never re-check a green row by hand); judgment items are verified by grep-quoting the text or running the required lookup (web search, file read, live fetch). If blocked or uncertain, ask before skipping or guessing. Doc authority and conflicts: `docs/seo/GOVERNANCE.md` (scripts > dossier > skill > checklist).

## Subagent Strategy

Default: delegate. Main agent = orchestrator. Real work = subagents.

ALWAYS delegate:

- Bash >20 lines output → execute agent
- Multi-file exploration → Explore agent
- MCP calls w/ large payloads → mcp-fetch agent
- Code review → matching review agent
- Build/test/lint → execute agent

Main agent only: read known files, edit, write, compose answer, spawn subagents.

**Verify subagent output before trusting it.** After any trim/edit subagent, ground-truth the actual change — `git diff --stat`, a before/after body word count, and counts of preserved blockquotes / tool names / links — instead of the agent's self-reported numbers. Trim agents have under-reported their own cuts by ~7x (claimed ~200 words removed, actually ~1500). A self-report is a hypothesis; the diff is the fact.

## Blog Writing Pipeline (3-Agent Process)

The pipeline is manifest-enforced. Load `.claude/skills/publish-pipeline.md` before writing, gating, or publishing any post/article — it maps every phase to the `.publish/<slug>.json` manifest field that `npm run publish-gate` must show green. The pre-commit hook blocks a `draft: false` flip whose manifest is not green. First command on any publish session: `npm run publish-gate <slug> -- --status`.

Phase order (details in the skill): research brief -> draft (skills + facts dossier) -> mechanical gate -> inbound links -> proofread agent (post-type reference matrix) -> fact-check agent (new facts; on live-post edits also every changed claim and all claims in edited paragraphs) -> themes pass -> full GEO review on a local build -> founder image check on the local build -> founder approval -> test:scripts -> commit (hook verifies) -> push -> founder live review -> IndexNow/GSC only on his separate go-ahead.

## Operating Model (permanent, model-agnostic)

Follow the **Model Tier Ladder** in the global `~/.claude/CLAUDE.md`: roles
resolve against whatever model tiers exist today — judgment calls go to
`judgment-child` (Fable) if it spawns, else `deep-reasoner` (Opus), else the
main session; mechanical work to `fast-worker` (Sonnet floor); claim-checking
to `verifier`. Generic agent contracts live in `~/.claude/agents/`. Escalate
up instead of grinding on calls above your tier; a failed judgment-child
spawn just means that tier is absent today.

Website-repo specifics on top of the ladder:

- The blog pipeline's own gates (publish-gate manifest, check-blog,
  pre-commit hook) outrank any agent's judgment — a green gate is required,
  never sufficient.
- Ground-truth every subagent edit yourself (git diff + word counts +
  preserved blockquote/link counts) — trim agents here have under-reported
  cuts by ~7x. A self-report is a hypothesis; the diff is the fact.
- **No causal claim in a report without the command that tested it.** The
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
- **Lessons from Codex reviews (2026-12-30), the ones no script can catch.**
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
- The full reference implementation of this operating model (blocking verify
  gate, ground-truth script, project agent contracts) lives in the
  cah-scheduler repo's CLAUDE.md.
