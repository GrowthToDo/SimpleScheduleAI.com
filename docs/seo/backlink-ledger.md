# Backlink Ledger

Every ask and placement, logged. Plan: `backlink-plan-2026-07.md`.
Format: `| date | target | tier/tactic | asset pitched | status | link URL |`

## Baseline (2026-07-22)

- **GSC Links export (2026-07-21): 5 referring domains** — g2.com (seller profile,
  en + es), crunchbase.com (org page), alternativeto.net (listing), reddit.com (one
  organic r/healthcare thread mention, ~17 language-variant URLs), growthtodo.com
  (founder-owned). Directory profiles pre-date this plan; claimed-status unverified.
- Bing link API: 0 known inbound links (Bing's graph lags Google's)
- Common Crawl index presence: 0 pages (AI-visibility audit 2026-07-21; Cloudflare unblock pending)

### Baseline re-check 2026-08-02

**The 5-referring-domain GSC figure REMAINS the working baseline.** Do not replace it
with a Bing number (see the anomaly below).

- **Cloudflare crawler blocking: RESOLVED (verified 2026-08-02).** All seven crawler
  user-agents return HTTP 200 with real content: Googlebot, bingbot, CCBot
  (Common Crawl), GPTBot, ClaudeBot, AhrefsBot, and desktop Chrome. Googlebot receives
  ~208KB with the correct `<title>` and zero challenge markers (no "just a moment",
  no Turnstile). Cloudflare still fronts the site but is passing bots through.
  robots.txt explicitly Allows every AI crawler. The "Cloudflare unblock pending"
  note above is therefore CLOSED.
- **Bing crawl health (Bing Webmaster API, 2026-04-14 to 2026-08-01):**
  `BlockedByRobotsTxt = 0` on EVERY day of the series. Pages in Bing's index grew
  9 -> 79; URLs returning 2xx grew 7 -> 119; recent daily crawl 20-66 pages with
  0-2 errors and no 5xx. Crawling is healthy and accelerating.
- **Bing `InLinks` anomaly — DO NOT RECORD AS BACKLINKS.** `CrawlStats.InLinks`
  reads 8 (series: 0 -> 1 on May 18 -> 6 on Jun 29 -> 9 on Jul 18 -> 8 from Jul 21,
  flat since). But three separate Bing endpoints return EMPTY and cannot enumerate
  a single link: `get_link_counts` -> `{"Links":[],"TotalPages":0}`,
  `get_url_links` (homepage) -> `{"Details":[],"TotalPages":0}`,
  `get_connected_pages` -> `[]`. The field's meaning is also unconfirmed (it sits
  beside `InIndex` as a per-day site counter and may not mean external referring
  domains at all). Treat 8 as UNVERIFIED. Cross-check via the free Moz / Common
  Crawl web-graph route before any figure enters reporting.
- **Index coverage gap to watch:** 79 pages in Bing's index against ~93 URLs
  submitted via IndexNow. Trend is upward (73 -> 79 in the five days to Aug 1 as the
  week's posts landed). Watch coverage, not crawl volume.

### Bing pulse 2026-11-01 (monthly audit step 4)

Bing MCP pinned to commit `ead1a469` since the 2026-10-01 repair (upstream
`mcp-server-bwt` moved to `mcp>=2.2` on 2026-09-25; our old `mcp<2` pin blocked it).

- `get_link_counts` -> `{"Links":[],"TotalPages":0}`. Still cannot enumerate a single
  inbound link, as in every pull since July (same on 2026-10-01).
- `CrawlStats.InLinks` = 30 on 2026-10-29, the latest row (19 on 10-28, 16 on 10-20,
  14 on 10-01, 12 on 2026-09-30, 11 on 09-01, 8 on 08-02). The 19 -> 30 jump is a single
  day. Still UNVERIFIED for the reason above; do not report it as backlinks.
- Bing index: `InIndex` 153 on 2026-10-29, up from 142 on 2026-09-30. `Code2xx` 186,
  `BlockedByRobotsTxt` 0 every day, no 5xx all October. Series has no rows for
  10-26, 10-27, 10-30, 10-31.
- GSC Links export: done, see the next block.

### GSC Links export 2026-11-01 (founder export, "Latest links")

**11 referring domains, 29 linking URLs** (was 5 domains on 2026-07-21). "Latest
links" lists recently crawled links only, so a domain missing from it is not proven
lost: crunchbase.com and alternativeto.net (both in the July baseline) are absent.

| Domain | URLs | What it is | Last crawled |
| --- | --- | --- | --- |
| linkedin.com | 11 | Founder's two LinkedIn articles; one of them in 9 language mirrors | 2026-10-24 |
| reddit.com | 4 | r/healthcare thread, language variants | 2026-04-03 |
| growthtodo.com | 4 | Founder-owned | 2026-10-14 |
| goodfirms.co | 2 | Software listing + a category page | 2026-08-23 |
| registerednursing.org | 1 | Article "nurse staffing and sustainability" (editorial) | 2026-08-15 |
| nursemagazine.co | 1 | Q&A on shift handoffs (editorial) | 2026-08-12 |
| saashub.com | 1 | Listing | 2026-10-06 |
| signalhire.com | 1 | Company data page (scraper-type) | 2026-09-29 |
| connectively.us | 1 | Founder profile | 2026-07-31 |
| f6s.com | 1 | Listing | 2026-07-23 |
| g2.com | 1 | Seller profile | 2026-05-05 |

Read: the two editorial domains (registerednursing.org, nursemagazine.co) are new
since July and are the only links a third party chose to give. Everything else is a
profile, a listing, or our own. Next export: 2027-02 (quarterly).

## Spam-link watch (opened 2026-08-30)

**What happened.** A Buddy Punch "paid partnership" email prompted a look at our
own profile. DataForSEO returned `backlinks_spam_score` 52 across only 19
referring domains. Pulling the domains explained it: **16 of 19 are scraper
spam, every one first seen between 2026-08-06 and 2026-08-29**, the most recent
the day before this check. Gambling (bestnz-poker-casinoslot, betwinnermirror,
ufabettererm4), fake-Forbes (forbesstories, theforbestimes), and off-topic
commercial scrapers (a pizza shop, Connecticut real estate, a fashion site).

**The three legitimate referring domains**, which must never be disavowed:

| Domain | Type | First seen |
| --- | --- | --- |
| alternativeto.net | our listing, nofollow, image link | 2026-05-02 |
| solguruz.com | in-article, organization | 2026-08-01 |
| headsetarmy.com | in-article, ecommerce | 2026-08-22 |

**Read this correctly.** It is not a penalty and we did not cause it. Scraper
spam hits most domains once they are crawled and harvested onto lists, and
Google discounts it automatically. The reason it is worth acting on is the
RATIO, not the links: at 19 total domains, 16 junk ones dominate every averaged
third-party score. For contrast, Buddy Punch carries 47,913 backlinks at a
domain spam score of 4. Ours is not worse, it is small enough for noise to win.

**Disavow file prepared:** `docs/seo/disavow-simplescheduleai.txt`. 16 domains,
`domain:` scope (the specific URLs will churn). Submission is a manual Search
Console upload and is the founder's call.

**Standing recheck, monthly with the SEO audit.** Re-run
`/v3/backlinks/referring_domains/live` for simplescheduleai.com and compare
against the 19 above. What to watch:

- **Is the drip continuing?** If new spam domains keep arriving after the
  disavow, it is background noise and needs no further action beyond appending.
- **Is the count of GOOD referring domains moving?** That is the number that
  matters and it is currently 3.
- Only escalate if a manual action appears in Search Console, which none of this
  predicts.

## Log

| Date | Target | Tier | Asset | Status | Link |
|---|---|---|---|---|---|
| 2026-07-22 | G2 profile | T0 audit | — | AUDITED: exists (en+es); bot-blocked to Claude; founder to claim + set category + paste kit copy | https://www.g2.com/sellers/simple-schedule-ai |
| 2026-07-22 | Crunchbase | T0 audit | — | AUDITED: exists; bot-blocked; founder to claim + paste kit copy | https://www.crunchbase.com/organization/simplescheduleai |
| 2026-07-22 | AlternativeTo | T0 audit | — | AUDITED: live listing; says "managed service", ORIGIN: India (founder decision), 0 likes; refresh copy in kit | https://alternativeto.net/software/simple-schedule-ai/ |
| 2026-07-22 | Reddit r/healthcare thread | T0 audit | — | Mention NOT visible in rendered thread (possibly deleted since GSC crawl); monitor only | https://www.reddit.com/r/healthcare/comments/1jvbviv/ |
| 2026-07-22 | Unlinked-mention sweep | T0 | — | No third-party unlinked mentions found; FOUND simplescheduleai.netlify.app duplicate ranking for brand -> 301 added to netlify.toml | — |
| 2026-07-22 | Gartner intake (Capterra/GetApp/SoftwareAdvice) | T0 submit | kit A | KIT READY — awaiting founder approval + submission | — |
| 2026-07-23 | G2 Digital Markets intake (Capterra family) | T0 submit | kit A + 4 screenshots | SUBMITTED by founder via app.g2digitalmarkets.com (product listing, small-business/healthcare target, flat pricing) — awaiting review; check each cabinet (Capterra/GetApp/SoftwareAdvice) separately once approved | — |
| 2026-07-22 | F6S | T0 submit | kit B | KIT READY — awaiting founder | — |
| 2026-07-23 | F6S | T0 submit | kit B | LIVE (pause resolved same day): company page with website link, LinkedIn, kit description, demo video, HR/Nurse Scheduling tags. Cosmetic TODO: rename member account "SimpleScheduleAI"->"Pradeep Pandey"; location says "Texas City, TX" (a real town — change if unintended) | https://www.f6s.com/company/simplescheduleai1 |
| 2026-07-22 | TORCH (free email) | T0 | kit D | DRAFT READY — founder sends from pradeep@ | — |
| 2026-07-22 | RHIhub resource submission | T0 | kit E | DRAFT READY — founder submits | — |
| 2026-07-23 | G2 + Crunchbase + AlternativeTo refresh | T0 claim | kit C copy | DONE by founder — profiles claimed/refreshed with kit copy (verify rendered copy + link on each in ~1wk) | see baseline URLs |
| 2026-07-23 | TORCH (free email) | T0 | kit D | SENT from pradeep@ — awaiting reply | — |
| 2026-07-23 | RHIhub resource submission | T0 | kit E | ~~SUBMITTED~~ **CORRECTED 2026-08-02: NOT SENT.** Founder confirmed only the TORCH email went out on 2026-07-23. This row previously read "SUBMITTED from pradeep@" and was wrong. RHIhub has never been contacted. Re-drafted as a FIRST pitch in `outreach/p1-association-outreach.md` section 2. | — |
| 2026-07-23 | TORCH (free email) | T0 | kit D | CONFIRMED SENT (founder screenshot 2026-08-02): sent 13:08 from pradeep@ to helpdesk@torchnet.org, bcc gautham@. Both assets pitched, vendor relationship disclosed in the opening line, no signup gate. No reply after 10 days. One follow-up drafted in `outreach/p1-association-outreach.md` section 1. | — |
| 2026-08-01 | SaaSHub | T0 submit | product-mode kit | LIVE + APPROVED. Link audit: 1 DOFOLLOW (hero CTA, empty rel) + 9 nofollow — our only confirmed dofollow directory link. Premium tier declined. | https://www.saashub.com/simplescheduleai |
| 2026-08-02 | SaaSHub URL fix | T0 | — | **RESOLVED.** The dofollow hero CTA now points at the homepage (`href="https://simplescheduleai.com" rel=""`), verified on the live listing. It previously pointed at `/product`, which is `noindex,follow`, so equity only passed through indirectly. A `/product` link remains in the hero-pricing button but carries `rel="nofollow"`, so it is irrelevant to equity. Our one confirmed dofollow directory link now lands on an indexable page. Listing still carries pre-ruling SERVICE-mode copy; refresh to product mode when convenient (cosmetic, not blocking). | https://www.saashub.com/simplescheduleai |
| 2026-08-01 | Capterra (via Gartner intake) | T0 submit | kit A | LIVE but on **capterra.in (India)**, NOT capterra.com — verified capterra.com/p/1108519 returns 404 and site search does not find us. Shows "LOCAL PRODUCT" India badge, name misspelled "SimplescheduleAI", and service pricing ($1,000 flat) instead of product $10/user. Region likely follows the vendor account country. FIX ORDER: name + URL (Product Details) -> pricing -> Capterra > International Markets for the region, else Gartner support ticket. | https://www.capterra.in/software/1108519/SimplescheduleAI |
| 2026-08-01 | Software Advice + GetApp (same Gartner listing) | T0 submit | kit A | UNPUBLISHED — both blocked only on missing descriptions. These are US .com properties, so completing them sidesteps the capterra.in problem entirely. SA/GetApp long + short descriptions and target market drafted 2026-08-01, ready to paste. | — |
| 2026-08-02 | Software Advice | T0 submit | product-mode long/short description + target market + benefits + pricing note | SUBMITTED by founder — "Under review", Gartner says 1-2 business days, notification by email. US .com property. On approval: verify rendered copy, confirm the website link points at the homepage (not /product), and check the product NAME renders "SimpleScheduleAI" not "SimplescheduleAI". | — |
| 2026-08-02 | GetApp | T0 submit | product-mode description + 7 benefit statements + $10/user pricing note | SUBMITTED by founder — "Under review", 1-2 business days. US .com property. Free-trial toggle set to No; interactive demo (/simulator) is the demo asset. Same post-approval checks as Software Advice. | — |
| 2026-08-02 | Link-type audit (6 directories) | P5 measurement | — | MEASURED on live pages: SaaSHub 1 dofollow + 9 nofollow; ITQlick nofollow (5/5); TopBestAlternatives nofollow (3/3); Elion nofollow (weak sample, 429); SoftwareWorld + TechnologyCounter UNVERIFIED (403 / JS-rendered). Directories reclassified as entity/AI-retrieval signal, not a ranking play. | — |
| 2026-08-05 | TORCH follow-up (P1 #1) | P1 | p1-association-outreach §1 | SENT by founder from pradeep@ to helpdesk@torchnet.org — the one-and-only follow-up to the 2026-07-23 original. If silence continues: DROP per the one-follow-up rule, revisit after launch. | — |
| 2026-08-05 | RHIhub resource suggestion (P1 #2, FIRST contact) | P1 | p1-association-outreach §2 | SUBMITTED by founder via the "Suggest a Resource" form (ruralhealthinfo.org/contact/suggestion). Stats page led, template secondary, vendor disclosure included. NO follow-up for form submissions — they review on their own schedule. If accepted: check the link's rel attribute and log it. | — |
| 2026-08-12 | **nursemagazine.co Q&A placement — DOFOLLOW, EARNED** | P3 editorial | — | **LIVE and VERIFIED in a real browser 2026-08-12** (the site 429s/Vercel-checkpoints automated fetches, so verify placements here with Playwright, not curl). URL: https://nursemagazine.co/qa/stronger-shift-handoffs-in-hospital-nursing-simple-moves-that-prevent-misses/ . TWO links: `https://simplescheduleai.com/` with **rel absent = FOLLOWED**, anchor text exactly "SimpleScheduleAI"; plus the founder LinkedIn (rel=nofollow). Byline block reads "Pradeep Pandey / Founder, SimpleScheduleAI". Contribution is a substantive ~250-word passage on handoff-by-exception that lands our own wedge in its last paragraph ("handoff quality is downstream of the schedule... check the assignment pattern before rewriting the handoff template") without a single product claim. **This is the third confirmed dofollow domain** (SaaSHub hero CTA, solguruz.com, now nursemagazine.co) and the first EARNED editorial one with brand-anchor text. Contrast with the Reworked placement, which linked the founder LinkedIn only — this one links the product AND is followed. | Earned — no ask |
| 2026-08-19 | nursemagazine.co share post | P3 amplification | `linkedin/post-nursemagazine-handoffs.md` | **POSTED by founder** on his LinkedIn profile, tagging Connectively per their reshare ask. Closes the gap found 2026-08-18: the placement had been logged on 08-12 with no amplification post written, and the founder went looking for one that did not exist. Standing rule now: an earned placement gets TWO artifacts in the same session, the ledger row and the share post. | Posted |
| 2026-08-18 | Chief Healthcare Executive "Viewpoint" (P3 target 4) | P3 editorial | p3-che-viewpoint-draft.md | **SENT by founder** to rsouthwick@mjhlifesciences.com. Piece in the email body, headshot attached, ~681 words. The first PROACTIVE P3 pitch; every prior editorial placement came in reactively via Qwoted/Connectively. Deliberately carries **zero links to our domain** after the founder challenged the earlier guidance: their non-promotional rule is non-negotiable, and a vendor byline linking the vendor's own site is what it forbids. Single link is a peer-reviewed span-of-control review. No follow-up before ~2026-09-01, one maximum. If it runs: check the rel attribute in a real browser, log it here, AND write the LinkedIn share post in the same session. | — |
| 2026-08-18 | LinkedIn crawl-path set (4 posts) | asset / indexing | `linkedin/posts-crawl-path-set.md` | OUTLINES DRAFTED, awaiting founder. NOT a link-building play: LinkedIn outbound links are nofollow and pass no equity. The single hypothesis is whether an EXTERNAL discovery path gets a never-fetched page fetched by Google. Targets the 4 posts sitting at "Discovered - currently not indexed" with `last_crawled: null` on 2026-08-18: how-ai-builds-a-nurse-schedule, is-ai-nurse-scheduling-safe, aladtec-vs-managed-service, managed-service-vs-scheduling-software. Highest-priority is managed-service-vs-scheduling-software, which carries **18 inbound internal links (17 from live posts) and has still never been fetched once** — the cleanest possible test, because every internal remedy has already failed on it. KILL CONDITION recorded in the file: re-check GSC coverage in ~3 weeks; if all four are unchanged, mark the hypothesis dead so nobody retries it. | — |
| 2026-08-18 | Connectively / nursemagazine.co amplification | P3 follow-through | — | Connectively "your article is live" email received by founder for the 2026-08-12 placement below (already logged and browser-verified). Their three suggested actions: (1) share on LinkedIn tagging Connectively, (2) add to a press page on our site, (3) third action cut off in the screenshot. **We have no press page** — `src/pages/` has no press/as-seen-in route, and `proof-of-work.astro` is the unlisted investor page, wrong audience. Decision needed: a press page is a real on-site asset once there are 2-3 placements to list (nursemagazine.co is the first EARNED editorial one), but building it for a single citation is thin. Revisit at 3 placements. | — |
| 2026-08-12 | NOSORH, support@nosorh.org (P2 #4) | P2 | p1-association-outreach "P2 QUEUE" | SENT by founder. Fourth of the P2 queue. Only the HIStalk tip (mr_histalk@histalk.com) now remains open in P2. | — |
| 2026-08-11 | National Rural Health Resource Center, ruralcenter.org (P2 #3) | P2 | p1-association-outreach "P2 QUEUE" | SENT by founder. Third of the P2 queue to go out. Remaining in the queue: NOSORH (support@nosorh.org) and the HIStalk tip (mr_histalk@histalk.com). | — |
| 2026-08-07 | Texas Tech F. Marie Hall Institute (P2 #2) | P2 | p1-association-outreach "P2 QUEUE" | SENT by founder from pradeep@ — To: tamara.alexander@ttuhsc.edu (Director Rural Initiatives), Cc: carson.scott@ttuhsc.edu (Managing Director, F. Marie Hall Institute). Routes verified same day on ttuhsc.edu staff page. One follow-up max, not before ~2026-08-21. REMAINING QUEUE (founder: Tuesday 2026-08-11 evening IST onwards): NOSORH (support@nosorh.org), ruralcenter.org contact form, HIStalk tip (mr_histalk@histalk.com). | — |
| 2026-08-07 | Texas A&M ARCHI (P2 #1) | P2 | p1-association-outreach "P2 SEND-READY" | SENT by founder from pradeep@ to lackeyrn@tamu.edu (Melissa Lackey, Rural Engagement Program TA; route verified on architexas.org 2026-08-06). Both assets pitched, MBQIP resource-list angle, disclosure included. One follow-up max, not before ~2026-08-21. | — |
| 2026-08-06 | Montefiore LinkedIn post (quotable-asset USE 2) | asset | quotable-asset drafts §3 | POSTED by founder on his LinkedIn profile. Barry soft share (USE 3a) to follow a day or two later; HIStalk tip (USE 3b) whenever. | — |
| 2026-08-06 | Capterra portal fixes | T0 | — | SUBMITTED by founder: name spelling + region/pricing corrections via Gartner portal. VERIFY in ~1 week: capterra.com US listing live, name renders "SimpleScheduleAI", product pricing $10/user shown, website link target. | — |
| 2026-08-06 | Brand-mirror cleanup CLOSED | hygiene | — | Both stale mirrors CONFIRMED DELETED and 404 (verified from two networks): ssai-temp.netlify.app (founder, Netlify) + v0-simple-schedule-ai.vercel.app (Gautham, Vercel; was serving retired 60-day-pilot copy to search). Full campaign: simplescheduleai.netlify.app 301'd (Jul), starlit-brioche dead (Jul), these two deleted 2026-08-06. Optional accelerator: GSC "Remove outdated content" submissions for both URLs (no ownership needed). netlify.toml defensive host-301 for ssai-temp is now dead weight, harmless, left in place. | — |
| 2026-08-06 | NRHA (P1 #3) | P1 | p1-association-outreach §3 | SENT by founder from pradeep@ to mail@ruralhealth.us (route verified 2026-08-06; old ruralhealthweb.org domain stale). Both assets pitched, vendor disclosure included. P1 LANE NOW FULLY IN FLIGHT: TORCH follow-up sent 08-05 (drop if silent), RHIhub declined-closed, Texas SORH sent 08-05, NRHA sent 08-06. One follow-up max, not before ~2026-08-20. | — |
| 2026-08-06 | RHIhub resource suggestion | P1 | — | **DECLINED** — reply from Erin Lord Kunz (erin@ruralhealthinfo.org, Aug 5 11:58 PM): "this resource does not meet our selection requirements," pointing to ruralhealthinfo.org/other/disclaimer. Expected for a vendor-hosted page on an HRSA-funded hub; disclosure did its job, no standing lost. CLOSED, no re-pitch. The stats-page asset remains valid for ARCHI/NOSORH-class targets whose lists do carry vendor resources. | — |
| 2026-08-05 | Texas SORH (P1 #4) | P1 | p1-association-outreach §4 | SENT by founder — To: Albert.Ruiz@TexasAgriculture.gov (SORH Program Coordinator), Cc: Shann.Turner@TexasAgriculture.gov (Director). Contacts from TDA's own Contact-Us page (site geo-blocks India; ruralcenter.org roster is stale). Watch for bounces; fallback contacts recorded in the outreach doc. One follow-up max, not before ~2026-08-19. | — |
| 2026-08-05 | NRHA (P1 #3) | P1 | p1-association-outreach §3 | NOT YET SENT — the only P1 email remaining. | — |
| 2026-08-03 | Ahrefs baseline (founder screenshots) | measurement | — | **DR 3.2, UR 4.5. 342 backlinks / 338 ref domains, of which 99.4% NOFOLLOW (directory-syndication/scraper spike, late Jul). Real equity = 2 dofollow domains: solguruz.com (DR 59) + growthtodo.com (founder-owned, DR 0.5, 3 links).** Ahrefs organic-keywords panel (1 kw / 16 traffic) is a db-floor artifact; GSC is ground truth. Ahrefs "404" list (38 pages incl /articles, texas-overtime, generator) re-verified 2026-08-03: ALL return 200 live; rows are stale crawls from the pre-unblock / pre-publish era (last crawled Apr-Jun) and the link counts on them are internal links. No 301s needed; self-heals as AhrefsBot recrawls. /cdn-cgi/l/email-protection 404 = Cloudflare artifact, ignore. Broken-backlinks report + Brand Radar are PAYWALLED on our plan — struck from the Sept audit plan; DataForSEO probes remain the brand-gap instrument. | — |
| 2026-08-03 | solguruz.com — FIRST organic third-party editorial DOFOLLOW | earned (unsolicited) | — | **VERIFIED LIVE: DR-59 dofollow, first seen 16 Jun 2026.** Their post "How to Develop a Nurse Staff Scheduling App Like ShiftKey" (updated Jul 10) cites us as a SOURCE, linking /blog/best-nurse-scheduling-software-2026 in its AI-scheduling section. Unsolicited; earned by the content itself. Note: solguruz.com also appears in ChatGPT's retrieval sources for our keywords (llm-citation-log 07-12) — the consensus flywheel working as designed. SEPT IMPLICATION: this DR-59 link points at the exact post under consolidation review; weigh external equity before any 301. | https://solguruz.com/blog/how-to-develop-a-nurse-staff-scheduling-app-like-shiftkey/ |
| 2026-08-03 | ssai-temp.netlify.app — DUPLICATE MIRROR (new finding) | hygiene | — | Second Netlify brand mirror found ranking in search, serving a full copy with `index, follow`. NOT covered by the earlier simplescheduleai.netlify.app 301. Defensive host-301 added to netlify.toml (effective only if that site deploys from this repo). **FOUNDER ACTION: check the Netlify dashboard for the ssai-temp site; delete or password-protect it if it is a manual/stale deploy.** | https://ssai-temp.netlify.app/ |

| 2026-08-04 | Gartner Digital Markets — all 3 channels | T0 verify | — | **GetApp LIVE on .com** (getapp.com/all-software/a/simplescheduleai/): correct name in title, links the HOMEPAGE not /product; outbound CTA is a tracked redirect (typical Gartner, no direct followed link). **SoftwareAdvice LIVE on .com** at both /medical/ and /scheduling/ -profile paths. **Capterra still India-only** (capterra.com/p/1108519 = 404): portal region fix still pending. Misspelling SimplescheduleAI persists in page DATA (not visible text) — the Product Details name fix still worth doing. | https://www.getapp.com/all-software/a/simplescheduleai/ |
| 2026-08-04 | Qwoted decline #2 (AI hours-saved query) | P3 triage | — | DECLINED: journalist required a US hospital AI deployment (stated twice) and excluded founders; our firsthand AI rollouts are Apollo/India and SSAI has zero deployments. Employer-risk note: current-employee commentary on Apollo internal AI decisions needs clearance. Journalist noted as on-beat for future queries. | — |
| 2026-08-04 | v0-simple-schedule-ai.vercel.app — THIRD brand mirror | hygiene | — | LIVE (200) Vercel copy found ranking in search, likely the v0 prototype; a stale mirror is serving RETIRED 60-day-pilot copy to search engines. starlit-brioche netlify mirror already dead (404). **FOUNDER/GAUTHAM ACTION: delete or password-protect the v0 project in Vercel.** ssai-temp netlify deletion still pending too. | https://v0-simple-schedule-ai.vercel.app/ |
| 2026-08-04 | Capterra US — LIVE (founder screenshot) | T0 verify | — | **capterra.com/p/10053102/SimpleScheduleAI/ live, NEW product id (old 1108519 was the India listing). Name spelled CORRECTLY, category Nurse Scheduling Software, updated Aug 4.** All 3 Gartner channels now live on .com. Pending verification (Cloudflare-challenged our browser): outbound link target (homepage vs /product) and whether service pricing was replaced by $10/user — founder can eyeball both on the listing. | https://www.capterra.com/p/10053102/SimpleScheduleAI/ |
| 2026-08-04 | Capterra US link + pricing | T0 verify | — | Founder verified PRICING CORRECT on the live US listing. No visit-website button found; Gartner renders the CTA identically across its 3 channels, and GetApp verifiably links the homepage, so the homepage assumption is reasonable (unverified on Capterra itself; Cloudflare blocks our browser). | — |
| 2026-08-04 | T2.3 competitor backlink gap — FIRST PASS (UNPARKED by DFS top-up) | T2.3 | — | Domain intersection vs m7health+shiftwizard+qgenda (2 pulls, ~$0.04): universe is only ~23 domains, mostly company-data aggregators (theorg, cbinsights, zoominfo, dealroom, pitchbook) and scraper junk. QGenda's large editorial linker base does NOT intersect the other two, so listicle-gap prospecting needs single-target pulls instead (queued). ACTIONABLE: (1) **theorg.com** links all 3 competitors, free org-profile platform — create SSAI page, ~10 founder-minutes; (2) **elion.health** links all 3 competitors and not us — prioritize finishing the Elion listing from the P5 batch; (3) Medium carries competitor mentions — republishing our LinkedIn articles there is a cheap own-property consensus play (parked with UGC lane). | — |
| 2026-08-04 | Gartner outbound links — CORRECTED assessment | T0 verify | — | Founder confirms NO visit-website button on ANY of the 3 Gartner channels. Gartner gates the outbound click behind its paid PPC program (their business model), so free listings = ZERO outbound link, entity/citation value only. We do not pay (founder rule). GetApp page data still contains our homepage URL for entity matching. | — |
| 2026-08-04 | Connectively | P3 | — | **PROFILE VERIFIED** (founder). Editorial lane now at full power: on-spec Qwoted/Connectively queries can be answered with full attribution weight. | — |
| 2026-08-04 | QGenda single-target linker pull (P4 prospecting) | T2.3/P4 | — | 60 spam-filtered referring domains analyzed. STRATEGIC FINDING: QGenda's dominant link class is CUSTOMER sites (hundreds of .edu + practice-site NAV links to their login) — unavailable pre-launch, automatic post-launch; playbook note added (linkable customer portal URL). Editorial vendor-linkers confirmed: HIStalk (new), HIT Consultant, ASHHRA, HFMA, AVIA marketplace. P2 .edu lane redirected from generic nursing pages (weak fit) to rural-health institutes: Texas A&M ARCHI (best fit, MBQIP resource portal), Texas Tech F. Marie Hall, ruralcenter.org, NOSORH. Targets + pitches in outreach/p1-association-outreach.md P2/P4 section. | — |
| 2026-10-02 | Founder status update | T0/P1 | — | FOUNDER-CONFIRMED DONE (not re-verified by Claude): Capterra listing now live on capterra.com; Software Advice and GetApp live; RHIhub contacted; all other doable items from the July plan done. Verify rendered copy + website link on each at the next quarterly backlink pulse (November). | — |
| 2026-11-01 | Directory batch 2 shortlist | P5 | `outreach/directory-batch-2-2026-11.md` | SHORTLIST, awaiting founder go: 45 directories checked from raw HTML, 10 free + followed + no badge, 4 conditional, 31 excluded. Nothing submitted. Before-number needed: current Ahrefs DR. | — |
| 2026-11-02 | Ahrefs baseline before directory batch 2 (founder screenshot) | measurement | — | **DR 1.7 (was 3.2 on 2026-08-03), UR 4.7. 915 backlinks / 875 ref domains (all time 1.1K / 1.1K).** Ahrefs organic: 26 keywords (12 in top 3), 48 traffic. DR fell while referring domains grew 338 -> 875: the extra domains are the scraper/syndication class (see Spam-link watch), which adds count and no DR. Founder chose option (a): founder creates accounts, Claude fills forms in founder Chrome with an OK before each submit. Re-read DR 4 weeks after the last batch-2 listing goes live. | — |
| 2026-11-06 | Directory batch 2 run (founder Chrome, OK before every submit) | P5 | `outreach/directory-batch-2-2026-11.md` | **4 submitted, 1 applied, 5 not done.** SUBMITTED: business-software.com (founder typed CAPTCHA; they contact within 2 business days), buildvoyage.com (founder ticked Cloudflare check + terms, confirm-by-email link; 48h review), foundigy.com (Google Form, founder uploaded images; free queue is slow, $15 fast track not bought), thetoolbus.ai (free directory listing, manual review). APPLIED: startupstash.com (curated, may decline; logo skipped, upload in iframe). NOT DONE: trendystartups.com (free route locked behind 10 credit points earned by 5 days of daily upvotes, then a months-long queue; paid $29 to $99; details saved under Your Startups), featuredcustomers.com (form is a sales lead form for paid plans, not a free profile), best-ai.org (blocked by the Chrome extension's site settings), product-tower.com (free launch now REQUIRES their badge on our site, dofollow only with badge: excluded under the no-reciprocity rule; research had it as no-badge), aitoolslist.io (site mid-redesign, "Forms pending", submit link dead). Copy: directory-listing-sheet product mode, "Recently Launched" on trendystartups (founder OK). Re-read Ahrefs DR and followed ref domains 4 weeks after the last listing goes live; check each live listing's link is followed. Side finding: homepage og:image is EMPTY (no share preview). | — |
| 2026-11-17 | GetApp (sprint check) | sprint week 1 | — | Founder checked the live listing: all OK. Listed on page 3 of the Nurse Scheduling category. | https://www.getapp.com/all-software/a/simplescheduleai/ |
| 2026-11-17 | SoftwareSuggest | sprint week 1, free listing | `outreach/sprint-directory-kit-2026-11.md` section 1 | SUBMITTED by founder (free vendor listing; paid upgrades declined). Check the live page and link type once published. | — |
| 2026-11-17 | Exafol | sprint week 1, free listing | kit section 1 + section 4 (use cases, made for) | SUBMITTED by founder | — |
| 2026-11-17 | SourceForge + Slashdot (one vendor form) | sprint week 1, free listing | kit section 1 (952-char description), logo-square-512.png, category Nurse Scheduling, $10/month/user, SaaS/Web, support Online, training Live Online, no free trial or free version | SUBMITTED 2026-11-17 ("Request Received"). First attempt failed: the description had a URL (not allowed) and the logo clears on every failed submit; the description now ends "A public interactive demo is available with no signup." A SourceForge account is optional until approval, and is needed to manage the page once approved. | — |
| 2026-11-17 | ebool (free tier only) | sprint week 1, free listing | kit (462-char description), logo, category Nurse Scheduling Software, United States; cookies rejected | SUBMITTED by founder 2026-11-17 (free tier; ~6-month queue, nofollow) | — |
| 2026-11-17 | Gitnux (info@gitnux.org) | sprint week 1, editor email | kit section 3 | HELD by founder: "not ready for Gitnux right now, with no proof, only concept". Revisit once there is a customer result or a real worked example to show. | — |
| 2027-01-01 | G2 service listing (two-offer sweep) | listing fix | service paste block, logo-square-512.png, service images 01-05 | DONE by Claude in the founder's Chrome, checked on the live page: name SimpleScheduleAI, Route logo, service description, tiers $1,000 (up to 20) and $1,500 (21 to 40) flat per month, 30-day free pilot, pricing URL UTM-tagged (g2-service), services offered, United States, HQ Covina CA, founded 2024, company About as seller description, 5 screenshots. Category Other Healthcare Services approved and set as main; removal of Healthcare Staffing Services would not submit (button stays disabled). Open: seller name still "Simple Schedule AI", 5 fake integrations, removal of the staffing category (G2 support). Renaming changed the URL; the old one redirects. Software: G2 already has /products/simplescheduleai (Medical Staff Scheduling, $10/user, synced from the Gartner record, not in this account); fix via the Gartner vendor login, no new G2 listing. | https://www.g2.com/products/simple-schedule-ai-simplescheduleai/reviews |
| 2027-01-01 | Capterra, GetApp, Software Advice software listing (two-offer sweep) | listing fix | software paste blocks, logo-square-512.png, software images 01-05 | DONE by Claude in the founder's Chrome via my.g2.com/simplescheduleai (the Gartner portal is read-only and hands over to my.G2), each page checked after a reload and on the live sites: Route logo, descriptions per site, $10 per user per month tier with the app bullets, pricing text with managers free and the 30-day trial from go-live, pricing URL UTM-tagged (g2-software), On-Premise and 24/7 off, founded 2024, HQ Covina CA, 5 screenshots with captions on each site. Live pages show no India badge. Open: seller name "SimplescheduleAI" (G2 support), seller LinkedIn URL, old Capterra 1108519 to retire, video, and the G2 side of this record (g2.com/products/simplescheduleai) still has no description or screenshots. | https://www.capterra.com/p/10053102/SimplescheduleAI/ |
| 2027-01-01 | G2 software listing (two-offer sweep) | listing fix | software long description, software images 01-05 | DONE by Claude in the founder's Chrome via "Edit in G2.com" (setup mode on the public page), checked on the live page after a reload: app long description (7 paragraphs), 5 screenshots with captions, $10 per user per month tier already set. Open: seller name "SimplescheduleAI" and 5 fake integrations (not in the support request sent today; draft follow-up in the listings audit); video and other extras need the paid Starter plan. | https://www.g2.com/products/simplescheduleai/reviews |
| 2027-01-02 | SaaSHub software listing (two-offer sweep) | listing fix | software paste blocks, logo-square-512.png, software images 01-05 | DONE by Claude in the founder's Chrome after his login, checked on the live page: tagline, app long description, Route logo, 5 new screenshots (July ones removed), 9 features, platform Web (Windows removed), price note with the annual price and managers free, pricing URL UTM-tagged (saashub-software), four Q&A answers rewritten for the software, state California. The followed "Visit website" link still points at the homepage (rel empty). Founders field keeps "Pradeep Pandey, Gautham" (founder 2027-01-02). | https://www.saashub.com/simplescheduleai |
| 2027-01-02 | BuildVoyage software listing (two-offer sweep) | listing fix | app tagline, app description (887 chars), logo-square-512.png, images 02 and 03 | DONE by Claude in the founder's Chrome after his login, checked on the live page: tagline, description with 23 rules, managers free, 30-day trial and the service line (no service price), website now /product, price note, Route logo, 2 screenshots (site maximum). Link is "ugc nofollow noopener". | https://buildvoyage.com/products/simplescheduleai |
| 2027-01-02 | Wellfound company profile (two-offer sweep) | listing fix | company one-liner + About block, logo-square-512.png | DONE by Claude in the founder's Chrome after his login, checked on the live page: name spelled SimpleScheduleAI, pitch, About us, Route logo, location Covina (Texas removed), blog and LinkedIn URLs. Page is noindex. | https://wellfound.com/company/simplescheduleai |
| 2027-01-02 | Crunchbase company profile (two-offer sweep) | listing fix | company one-liner + About block, logo-square-512.png | DONE by Claude in the founder's Chrome after his login, checked on the live page: one-liner, About block, founded 2024, HQ Covina CA, Software in place of Service Industry. Route logo saved in a second save, live. | https://www.crunchbase.com/organization/simplescheduleai |
| 2027-01-02 | F6S company page claim | listing fix | — | CLAIM REQUESTED with pradeep@simplescheduleai.com (founder's OK); F6S: "We'll get right back to you". Edits wait for the claim. | https://www.f6s.com/company/simplescheduleai1 |
| 2027-01-02 | GoodFirms | check | — | Founder could not find the profile from his login; the 2026-08-23 listing is treated as gone. Fresh software submission goes on the new-listings shortlist. | — |
| 2027-01-02 | AlternativeTo (switched to the software) | listing fix | app tagline, app long description, logo-square-512.png, software images 01-05 | SUBMITTED by Claude in the founder's Chrome; waits for AlternativeTo's admin until developer access (requested, email confirmed) is switched on. Recheck the live page. | https://alternativeto.net/software/simple-schedule-ai/ |
| 2027-01-02 | SourceForge claim (covers Slashdot and Top Business Software) | listing fix | — | CLAIM SUBMITTED by the founder (account ssaiteam) after Claude filled the form. Software edits wait for approval. | https://sourceforge.net/software/product/SimpleScheduleAI/ |
| 2027-01-02 | CB Insights company submission | new listing | company About block, homepage | SUBMITTED by the founder after Claude filled the form. Research check: profiles link with no rel (followed). Profile not guaranteed. | https://www.cbinsights.com/submit |
| 2027-01-02 | HPN Source Guide (Healthcare Purchasing News), free listing | new listing | 29-word software description, homepage, Covina address, categories Workforce Management, Workflow Management Systems, Apps/Mobile Tech | SUBMITTED; "Your submission has been received!", up to 3 business days. A sampled free listing had a followed link; HPN sells backlinks as a paid extra, so check the rel once live. | https://www.hpnonline.com/directory |
| 2027-01-02 | Idaho RHT vendor repository | new listing | — | SKIPPED: the form needs the full legal name and there is no registered company yet (founder). | — |
| 2027-01-02 | GoodFirms software listing | new listing | app tagline, 236-char short and 974-char long description, logo (500px copy), software images 01-05 as JPEG under 1 MB | BUILT by Claude in the founder's Chrome (account by the founder). Category Employee Scheduling; $10 per user, monthly and annual, 30-day trial, no card; pricing link /product#pricing, demo /simulator; support by email (support@simplescheduleai.com, set by the founder) Mon to Fri 8:00 to 12:00 Central (founder 2027-01-02). SUBMITTED by the founder; GoodFirms reviews before it goes live. GoodFirms links were nofollow in the November check. | — |
| 2027-01-02 | LinkedIn Product Page | new listing | software description (974 chars), screenshots 01-05, $10 per user plan, free trial | SUBMITTED for LinkedIn review; built by Claude on the company page, flagship product named SimpleScheduleAI. Category Employee Scheduling Software; users Nursing Manager, Director of Nursing, Hospital Administrator, CEO. Listings audit section 14. | — |
| 2027-01-02 | TrustRadius vendor access | request | company name, homepage, LinkedIn page | REQUESTED; account by the founder. TrustRadius asks for 10+ employees on LinkedIn, so a refusal is possible. Demo field for /simulator if approved. | — |
| 2027-01-02 | AVIA Marketplace | new company profile | name, title, organization, website | PENDING AVIA admin approval; account by the founder, profile type solution company. Product profile to fill after approval. | — |
| 2027-01-02 | Montana RHTP Vendor and Subcontractor Directory | state directory | software description (864 chars), RHTP interest: workforce development, technology innovation | SUBMITTED (form confirmed); filled by Claude, phone typed and submit clicked by the founder. Website shows as plain text, so no link; buyer reach only. Listings audit section 14. | — |
| 2027-01-02 | Ahrefs check (read in the founder's Chrome) | measurement | none | **DR 1.5 (1.7 on 2026-11-02), 851 backlinks / 818 ref domains, 324 of them followed, mostly link-seller spam.** Lost: the solguruz.com link, our strongest outside link (DR 59). Their article still opens but no longer mentions us (page source read on 2027-01-02). Broken backlinks: none. All 12 of our addresses that other sites link to answered 200. The 15 not-found addresses Ahrefs remembers on our site are old slide, theme and removed-post addresses with no links to them, so no redirects are needed. | none |
