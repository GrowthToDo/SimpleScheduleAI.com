# Monthly SEO Audit — runbook

> **Replaced on 2026-12-04 by the monthly research day (`docs/seo/research-day.md`).** Pradeep merged the two rituals; the research day now carries this audit's steps. This file stays as the method reference the research day points to (step 2b for the GA4 AI-referral pull, the near-page-one bands, the target-positions method). Do not run it as a separate ritual.

Founder trigger (1st of each month, any session): **"run the monthly SEO audit"**.
Claude executes every step, presents drafted fixes for founder review, ships only
title/meta/H1 rewrites after approval. First run under this runbook: 2026-08-01.

## Steps (in order)

0. **Judge past edits** (added 2026-10-30): load `.claude/skills/seo-analyst.md`,
   run `npm run change-log -- due`, then `npm run change-log -- judge --pull`
   (the reference file `seo-analyst/change-log.md` has the steps). Then run
   `npm run gsc-diagnose -- --pull` and read its report in
   `docs/seo/diagnostics/`: page movement by drop type, lost queries, split
   queries, questions people ask, near page one, unserved demand, and target
   keywords on the wrong page. Its near-page-one section replaces step 1's
   manual band arithmetic; step 1 still drafts the rewrites. Lead
   the report with the batch verdicts. The same check also runs weekly, in
   about 10 minutes, so this step normally finds little left to judge.

1. **Page-2 goldmine** (the core, from the 20-prompt thread + ctr-rewrite-queue.md):
   pull GSC `query,page` for trailing 90 days (`get_advanced_search_analytics`).
   Band A = position 11-20, >=30 impressions; Band B = position 4-10.9, >=50.
   Per-query clicks are privacy-suppressed — never read 0 literally. Draft exact
   title/excerpt rewrites (scope rule: title/meta/H1 ONLY, founder review, one
   commit). Compare last month's shipped rewrites: position/impressions delta on
   their target queries -> log outcome in ctr-rewrite-queue.md.
   **Draft rewrites for Band B ONLY (2026-09-01).** At positions 12-20 nobody
   scrolls to page 2 and then declines to click over wording, so the constraint
   is position, not the snippet. Proof: the `free-nurse-scheduling-software`
   title was rewritten 2026-08-02 and its seven variants (424 impressions) did
   not move off 12.4-15.7. **Band A is a link-and-authority worklist; Band B is
   the CTR worklist.** Also strip the Ochsner navigational cluster before
   reporting Band B — 2,003 of its impressions are M7 login searches, not demand.
2. **AEO snapshot**: `npm run llm-citations` (dataset endpoints; ~$0.30-0.60 —
   SKIP with a note if DataForSEO balance is empty). Appends docs/seo/aeo-trend.jsonl.
2a. **AI perception check** (added 2026-11-18): `npm run llm-citations -- --eval`
   (3 evaluation prompts x 3 engines, ~$1.08; ask the founder first). Run
   `-- --eval --dry-run` to list the prompts without spending. Full answers append
   to docs/seo/llm-evaluation-log.md. Read each one against the inventory and the
   positioning registry, fill in its Verdict line, and act only on a gap that repeats
   across two runs or two engines (method at the top of that log).
2b. **GA4 AI-referral pull** (google-analytics MCP, wired 2026-08-03): `run_report` on
   property 528589584, dims `sessionSource,landingPage` (landing page added
   2026-10-30), metrics `sessions,engagedSessions,keyEvents`, trailing 90 days,
   dimension_filter = country "United States" AND sessionSource regex
   `chatgpt|openai|perplexity|claude|copilot|gemini` with **`match_type` 6
   (PARTIAL_REGEXP)**. Never use 5 (FULL_REGEXP): it only matches a source named
   exactly "chatgpt", never "chatgpt.com". Tested 2026-10-30 on the same 90 days:
   FULL gave 0 US sessions, PARTIAL gave 9 across 8 landing pages. The September
   audit's "0" may be this artifact; its match type was not recorded.
   Monthly also: GSC web UI, **Performance > Generative AI** ("Generative AI
   features", Beta; found 2026-11-01). Record total impressions for 28 days, search
   type Web, and use EXPORT for the page and query breakdown. First reading
   2026-11-01: **7.32k impressions in 28 days**, daily rising from about 120 (Oct 3)
   to a peak near 430 (Oct 27-28). The report shows impressions only. It was not in
   the GSC API or our MCP tool list when checked 2026-10-30; re-check each run.
   GA4 AI-referral **baseline 2026-08-03: 0 US
   sessions.** NEVER report the unfiltered number: founder verification clicks from
   Hyderabad/Bengaluru produced 168 chatgpt.com sessions from ~1 user in the same
   window and would fake a "#2 channel" story. Directional metric only (paid-ChatGPT
   in-content links pass no referrer). Structural fix pending: GA4 internal-traffic
   IP filter (founder-side); the US-only proxy breaks if founders browse from the US.
3. **Competitor radar** (both free, no API spend):
   - `npm run sitemap-diff` — new/removed competitor URLs. Feeds the trendjacking
     radar and tells us what they are publishing.
   - `npm run competitor-watch` — H1, title, meta, H2 set, CTA and price changes on
     17 watched pages. This is the one that catches positioning moves: the sitemap
     radar showed 0 new M7 URLs on 2026-08-10 while their homepage H1 had been
     rewritten to a new category label. Two of the watched URLs are **pricing
     sentinels** (`m7health.com/pricing`, `inhouse.health/pricing`) — they 404
     today; the day either returns a page, a competitor has published a price.
   - Anything that moves goes into the dossier's maintenance log the same day, with
     the verbatim before/after. Known gaps: YouShift ships no sitemap, ShiftWizard
     serves a Webflow catch-all, aladtec.com robots.txt is Cloudflare-blocked.
   - Quarterly (not monthly) DataForSEO pass, timeboxed to one hour:
     `domain_rank_overview` for each competitor plus ours, `ranked_keywords` for any
     whose keyword count moved >20%, and the T2.3 link-gap intersection. Baseline
     and method: `docs/seo/competitor-intel-2026-08.md`.
4. **Backlink pulse**: Bing `get_link_counts` + GSC Links UI export ask (founder,
   quarterly is enough) -> update backlink-ledger.md baseline block; review ledger
   asks-vs-placements; nudge stalled founder-side items.
5. **Crawl/AI-visibility pulse** (from the Common Crawl guide): CC index presence
   (`curl index.commoncrawl.org/<latest>-index?url=simplescheduleai.com/*`), robots.txt
   spot-check for the Cloudflare managed AI-block (until founder disables it),
   CCBot/GPTBot UA fetch = 200.
6. **Keyword-registry hygiene**: `npm run keyword-check` — 0 fails required.
6b. **Target-keyword positions** (added 2026-08-30, founder-requested): the
   only position number worth reporting. Run `npm run target-positions -- --keywords`
   for the list, pull GSC `dimensions=query` for the month with `row_limit 500`,
   then `npm run target-positions -- --record <rows.json> --label YYYY-MM-DD`
   and `npm run target-positions` for the movement table. The MCP pull is large
   enough that the tool writes it to a file; pass that file path straight to
   `--record` rather than reading it into context.
   **Report the like-for-like mean, never the site-wide GSC average.** Site-wide
   average position is impression-weighted, so while we publish weekly it drifts
   worse every time Google finds a new deep-ranking query for us. Worked example
   from the founder's 2026-08-30 question, kept because it will recur: site
   average went 12.7 -> 13.2 week over week while impressions rose 27% and clicks
   58%. Nothing had deranked. `best-nurse-scheduling-software-critical-access-hospitals`
   fell 20 -> 44.9 purely because Google began matching it to a new "clinical
   ladder software" cluster at positions 35-61, which is nursing career
   progression and not scheduling at all.
   Second thing this instrument shows: **how many targets return nothing.**
   Baseline 2026-08-28: only 14 of 101 registry keywords had any GSC data. That
   count moving is a better health signal than any average.
7. **Report**: one summary message — movements, drafted rewrites awaiting approval,
   founder-action list, and any anomaly (indexing drops, new competitor pages,
   citation changes).

## Standing constraints
- No body-copy changes to chase CTR (fact-check violation).
- All rewrites founder-gated; everything else here is read-only or already-sanctioned.
- If a data source is unavailable (DFS empty, GSC auth), note it and continue — a
  partial audit that runs beats a complete one that doesn't.
- **DataForSEO spend (founder, 2026-08-10): no fixed ceiling, but be frugal — and
  never skip something that needs a cadence in order to save credits.** Prefer
  small `limit` values, filter server-side, and reuse a pull rather than
  re-requesting it. Cadence beats completeness.

## Open decisions (raise at the next review)

- **Gate the free nurse schedule template?** (opened 2026-09-18, founder)
  Today the .xlsx at `/resources/nurse-schedule-template` is ungated by an earlier
  founder decision (reach + share value > email capture, pre-launch). It is getting
  good reach and producing **zero leads**. The question for the next review is
  whether to put an email gate in front of it (or a partial gate: ungated preview,
  gated full workbook) to start collecting leads.
  Bring to the decision: download/pageview counts for the landing page and the
  asset, GSC impressions/clicks for the template keyword lane, and the honest
  read on how many gated emails would actually be worth the reach we'd lose —
  note that content is not the acquisition channel here (route in is personal
  contacts), so the gate has to earn its cost in credibility terms too.
