# OpenSEO (every-app/open-seo, MIT) - catalog of every data screen

Source: public repo read via `gh api` only (nothing cloned or run). Repo state: HEAD as of 2026-12-19 (release notes to v0.1.36). Everything below was read from the code or docs; where a number comes from a code comment or doc rather than a live call, it is labelled. Nothing here was priced against live DataForSEO.

Conventions used below:
- "Raw $" = DataForSEO's price. Hosted OpenSEO charges raw x 1.28 (28% markup). 1 credit = $0.001. Self-hosters pay raw (no markup, no credits).
- Paths are DataForSEO v3 endpoints unless stated.
- Sources: `src/client/features/*`, `src/server/features/*`, `src/server/lib/dataforseo/{labs,backlinks,serp,ai,ai-tracking,lighthouse,google-ads,business,pricing}.ts`, `src/shared/*`, `web/content/docs/*`, `docs/maintainers/specs/*`, `docs/DATAFORSEO_API_KEY.md`.

## 0. Sidebar map (src/client/navigation/items.ts)

Project-scoped nav, in groups:
- Overview: Dashboard
- Research: Keyword Research, Domain Overview, Backlinks
- AI Visibility: Prompt Research, Prompt Explorer, Prompt Tracking
- My Site: GSC Insights, Rank Tracking, Local SEO, Saved Keywords, Site Audit
- AI Tools: Reports, Context, Agent setup
- Outside the project nav: Billing, Settings (organization, team), Project settings (incl. Integrations), "SEO Wrapped" (route `/p/$projectId/wrapped`, also a popup), Help pages (DataForSEO key, OpenRouter key). `brand-lookup` route is only a redirect to AI Visibility.

Design principle written in the nav: "My Site" = the project's own tracked domain; "Research" = point-at-anything lookup tools.

---

## 1. Dashboard (`/p/$projectId`, tabs Overview / Keywords / Backlinks)

Question: "How is my own website doing right now, and what should I set up next?" Spec 0015. Inactive tabs do not fetch data.

### 1a. Overview tab
- Onboarding/setup checklist (until done): workspace-level steps (run a domain overview, run keyword research, run an audit, connect an agent, skills, teammate, projects); steps can be skipped to "saved for later"; separate dismissible "agent card".
- Google Search panel (GSC): daily clicks and impressions chart, range 7 days / 28 days / 3 months, toggles for Clicks, Impressions, CTR, Average position, each with "vs previous period" delta; "New keywords" list (query, clicks, impressions; link "View all new keywords"). New keyword = at least 10 impressions in 7 completed days and no observations in the preceding 28 days (checks up to 25 candidates from the first 25,000 recent queries).
- Rankings panel (from the project's own rank trackers, free to read): average position, # in top 3, # in top 10, "Biggest moves" up/down with "Was #N", "Lost" keywords, "No position changes this week", "Waiting for the first check".
- Site health panel (latest audit matching the project site): top issues by severity (Critical / Warning / Info), pages affected, Lighthouse scores if present, progress while running, "Scan my website" button if no audit (starts a 50-page audit with JS rendering + Lighthouse; "a few cents").
- New backlinks / link activity card: new referring domains first (then new backlinks, then a CTA to the full backlink view); columns Referring domain, Referring page, Anchor, Backlinks; notes "A link may be older than the date it was found", "New backlinks are checked once a day, using a few credits".
- Analytics card (GA4 or PostHog/Umami/Plausible, whichever is active): sessions/visits, users/visitors, engagement rate (GA4) or bounce rate (others), key events (GA4), pageviews; daily organic trend. Unconnected state asks "which analytics do you use".
- Workspace merge banner, onboarding, and an Agent card (setup nudge).

### 1b. Keywords tab (Search Console only)
Three tables: New keywords ("New this week"), Top keywords (sorted by clicks, up to 25,000 queries from last 28 days), Striking distance (query/page pairs at average position 5-20, sorted by impressions). Columns: Keyword, Page, Clicks, Impressions, Avg. position. Filters: text, Top 3 / Top 10 / 11-20 position bands, minimum clicks (1+/10+/100+/1K+ style), sorting, pagination. Position is Google's average, not a live rank. Source notes say Google can omit some queries.

### 1c. Backlinks tab
Views: "New this week", "Lost links", "Active links" (up to 25 referring domains per view). Columns: Referring page, Target page, Anchor text, Link type (Follow/Nofollow, plus sponsored/UGC badges), Domain rank, Spam score. Filters: text, link type, domain rank bands (Under 30 / 30+ / 100+ / 300+ style), spam score. Info popover explains date semantics.

Data sources and cost:
- GSC (Search Analytics API, free), cached and refreshed on visit when older than 24 h (`DashboardCacheService`, `maxAgeMs: 86400_000`).
- Backlink lists: `/v3/backlinks/backlinks/live` (limit 25, `mode: one_per_domain`, order by `first_seen,desc` or `last_seen,desc`, filter on last 7 days, `status` live/lost) and `/v3/backlinks/referring_domains/live`. Raw $0.024/request + $0.000036/row (about $0.025 per call at 25 rows). Paid, refreshed at most every 24 h, on visits, no background schedule ("Scheduled refreshes would provide updates while customers are away. Visit-triggered refreshes fit this version").
- Site health: own crawler (free) + optional Lighthouse/rendering (paid, see section 9).
- Rankings panel: reads saved rank-tracker snapshots (no new call).
- Analytics: GA4 Data API or PostHog/Umami/Plausible APIs (free).
- On-demand/visit-driven; nothing scheduled.

---

## 2. Keyword Research (`/p/$projectId/keywords`)

Question: "What keywords relate to this seed, and how big/hard/valuable are they?"

Inputs: up to 5 seed keywords per submit (tabs per keyword via `search-tabs`), wildcard seeds like `best * for dogs` (Labs countries only), country picker (about 200 countries; Labs covers 94, others served from Google Ads data), language, optional local area (city/county/region from the same location registry as rank tracking; ZIP not offered), result limit 150 / 300 / 500, keyword source mode, clickstream toggle, "Group similar keywords" toggle. Also an AI "keyword suggestions" panel (StartPanels) and recent-search history.

Search modes ("Keyword source"): Auto (blend of phrase match + category ideas, half the limit each), Phrase match (`keyword_suggestions`), Category ideas (`keyword_ideas`), People also search for (`related_keywords`). Google-Ads-only countries: single source `keywords_for_keywords`, no difficulty/intent.

Table columns: Keyword (checkbox select, shift-range select), Volume (monthly avg searches; "shared" for grouped child keywords that share a parent's volume), Difficulty (0-100 colour band), CPC (currency-formatted), Competition (Google Ads paid competition 0-1, plus Low/Med/High label in overview), Intent (informational / commercial / transactional / navigational; "-" when unknown), row actions Research (open as new tab), Copy.
Filters: include words, exclude words, min/max volume, min/max KD, min/max CPC, intent multi-select. Sort by keyword/volume/difficulty/CPC/competition. Pagination, keyboard grid navigation.

Overview panel for the selected keyword: Monthly volume (or "Monthly volume in <city>"), Keyword difficulty + band word, Cost per click, Competition + label, intent tag, 12-month "Monthly searches" trend chart with date range, "No exact match... closest related keywords" notice. Local mode replaces volume/trend/CPC/competition with city-scoped Google Ads numbers; KD and intent stay national.

SERP column ("Top results"): rank, favicon, domain, page title, link out; export (CSV / Google Sheets: Rank, Title, URL, Domain); first load is top 10 organic, "Load top 100" is a separate bigger paid request with a tooltip saying it uses more credits. Takes "up to a minute". (The internal SerpResultItem type also carries etv, referringDomains, backlinks, rankChange, but the screen shows only rank/title/url/domain.)

Selection dock: Save (to Saved Keywords), Export (CSV / Sheets), Copy.

Data sources:
- `/v3/dataforseo_labs/google/keyword_suggestions/live`, `.../keyword_ideas/live`, `.../related_keywords/live` (volume, trend, KD, CPC, competition, intent in one row).
- Google-Ads-only countries: `/v3/keywords_data/google_ads/keywords_for_keywords/live`.
- Local volume: `/v3/keywords_data/google_ads/search_volume/live` with canonical `location_name`.
- SERP: `/v3/serp/google/organic/task_post` (priority queue, depth 10) then `task_get/advanced`.
- Free: `/v3/serp/google/locations/{iso}` (location registry, cached 30 days in KV), `/v3/keywords_data/google_ads/languages`.

Cost (spec 0004 + pricing.ts, Sep 2026 measurements):
- Labs: raw $0.012/task + $0.00012/row. Default 150-row Auto = 2 tasks of 75 rows = $0.042 raw = 54 credits ($0.054 billed). 300 rows $0.060 raw; 500 rows $0.084 raw. Clickstream doubles the cost; off by default; labelled "Uses 2x the credits".
- Google Ads endpoints: flat $0.09 raw per live request (spec 0004 text still says $0.075; pricing.ts says 0.09 - code is newer). Flat ~96+ credits.
- SERP read: about $0.0006 first page, queued, x2 for priority (about $0.0012 raw for the top 10). "Load top 100" costs more (per-page).
- Results cached: keyword research 24 h, SERP 12 h (per billing doc).
- On demand only. Saving keywords is free.

---

## 3. Saved Keywords (`/p/$projectId/saved`)

Question: "Which keywords have I shortlisted, grouped how, with fresh numbers?"
- Table columns: Keyword, Volume, Difficulty, CPC, Competition, Intent, Tags, Updated (fetched-at). "Not fetched yet" state.
- Tag rail + tag manager (create/rename/colour/delete tags; per-keyword tag chips; bulk tag modal), filter panel (text, metric ranges, tags), bulk action bar (Copy, Delete, Export, tag), import dialog (paste/CSV of keywords), export to CSV/Sheets.
- Button "Fetch volume, difficulty and CPC now" (Labs `keyword_overview`; Google Ads `search_volume` for Ads-only countries; local mode adds ~$0.09). Metrics are national, keyed by country + language; stored with `fetchedAt`.
- Cost: saving, tagging, importing, exporting = free; metric refresh = Labs keyword_overview raw $0.012 + $0.00012 per keyword (x2 clickstream). Prompt before spending ("Fetch ... now").
- Not scheduled; manual.

---

## 4. Rank Tracking (`/p/$projectId/rank-tracking`, list and `/$configId` detail)

Question: "Where does my domain rank on Google for the keywords I care about, and how is that moving?"

### 4a. Tracked domains list
Columns: Domain, Keywords count, Schedule, Devices, Location (whole country or city), Last checked, position summary; archive action; paused / skipped-check notices ("Scheduled checks are paused", "Positions aren't checked on the free plan", "This check is delayed").

### 4b. Add domain / configure (dialog)
Fields: Target Domain, Country, Language, Search targeting (National or Local = city/county/region from registry), Devices (Mobile only default / Desktop only / Desktop + Mobile; both = 2x cost), Schedule (Daily / Weekly default / Monthly end-of-month / Manual only, with day and time in user's timezone), Search depth (top 10 to top 100, default 40). Cost box: "up to $X" per check and per keyword ("up to $0.0xxx"), and a monthly figure for 50 keywords. Then a keyword suggestion step (domain's own ranked keywords, top 20 by traffic preselected = Labs `ranked_keywords`) or "Add keywords by hand" (one per line, optional "Match case").
Limits: 1,000 keywords per tracker (2,500 Pro, 5,000 Max/self-host), 500 trackers per project.

### 4c. Tracker detail
- Overview panel: domain, country/city, device/language chips, headline stats: Top 3 count, Top 10 count, In the top N (N = depth), "Moved since <period>" (up / down / new / lost), comparison picker (vs yesterday / last week / last month / 90 days ago), "Last check incomplete" warnings.
- Position distribution chart: stacked keyword counts per band (Top 3 / 4-10 / 11-20 / Below 20 / Not ranking) per check, over 30 / 90 days / all time; position-over-time chart.
- Movers: biggest Up and Down.
- Keyword table columns: Keyword (pin star, "Match case" marker), Position (with change "8 -> 5", "lost", "Not checked", "Not ranking / incomplete results"), Ranking page URL, Volume, Difficulty (KD), CPC, SERP features badges (FS featured snippet, PAA people also ask, AI AI Overview, Local local pack, KP knowledge panel, Video, Img images, Shop shopping, News top stories), device toggle for Desktop+Mobile trackers.
- Filters: keyword text, position band (Top 3, 4-10, 11-20, Below 20, Not ranking, Not checked), volume, KD, CPC; pinned first; export CSV/Sheets.
- History view: "By check" matrix of last 12 checks per keyword; per-keyword position-over-time dialog; "open results on Google" link.
- Actions: Add keywords, Check rankings now ("Check N keywords?" dialog with the max cost; check takes about an hour, at most 2), Update keyword stats ("Update keyword stats? ... Each keyword uses credits. Positions don't change."), Configure, Archive (history kept; re-adding restores), Remove keywords (history kept).

Data sources:
- Position checks: `/v3/serp/google/organic/task_post` (standard queue) polled via `task_get/advanced`, `resolve_poisoned_results` on; `location_name` for local trackers. A keyword is read up to 2 times per check (retry on missing result). Not-checked keywords keep their last position (not treated as lost).
- Keyword stats (volume/KD/CPC): Labs `keyword_overview` (+ Google Ads `search_volume` for local volume, about $0.09 per refresh, or Ads-only countries).
- Suggestion step: Labs `ranked_keywords` for the domain.
- Local location validation: DataForSEO sandbox (free) at tracker save; location registry free.

Cost:
- Per SERP read: raw $0.0006 first page + $0.00045 each extra page + $0.0006 for resolve_poisoned_results (shared/rank-tracking.ts, pricing.ts). Worked example from code: top-40 read = $0.00255 raw; up to 2 reads per check.
- Keywords with search operators (`site:`, `intitle:` etc.) bill 5x.
- UI shows the max before starting. Docs table says "$0.0150 per keyword per check at top 40, one device; 100 keywords weekly up to $6/month, daily up to about $45". NOTE: that docs figure does not reconcile with the code constants (code gives about $0.0065 billed per keyword per check max at top 40); treat the docs table as stale/conservative and the code constants as the better raw-price source. Hypothesis not tested: the docs table includes older pricing.
- Schedule: daily / weekly / monthly / manual; a Cloudflare cron fires every 5 minutes (`*/5 * * * *`) and starts due checks (plus a daily `17 3 * * *` maintenance cron); a check starts within about 15 minutes of its scheduled time. Checks only start if credits cover the max; otherwise skipped and a "skipped" notice is shown. Free plan: trackers can be set up but no checks run.

---

## 5. Local SEO (`/p/$projectId/local-seo`, list and `/$trackerId`)

Question: "Where does my business appear in Google Maps results at different spots around my location?" (geo-grid rank tracking)

- Tracker list: business name, area, keyword count, schedule, last check, paused/skipped notices.
- Create tracker: "Find the listing" lookup by business name + city ("Which listing is yours?" with title, address, category, rating, review count, map preview); choose area preset (Neighborhood 3x3 at 1 km, Town 3x3 at 2 km, City 5x5 at 2 km, Metro area 5x5 at 5 km; distance unit km/miles toggle); drag grid centre on a Google Maps basemap; keywords to track (starter keywords proposed from category and existing tracked keywords, "x" and "x near me"); schedule Daily / Weekly / Monthly / Manual.
- Tracker detail: Keywords table (Keyword, Avg. rank where found, In top 3 (points), Found at (points), latest status), Keywords view vs History matrix, "Average rank per check" chart, rank grid (each point colour-coded 1-3 / 4-10 / 11-20 / Not in top 20), map with pins on a Google Maps basemap, per-point result list (top 20 Maps listings at that point: rank, business title, address, rating, review count), check progress, pause/skip notices.
- Actions: Check rankings (shows keywords x points = searches, time estimate, and cost before running), Change area, Configure, Delete.
- Data: `/v3/serp/google/maps/live/advanced` (manual, "live") and `/v3/serp/google/maps/task_post` + `task_get/advanced` (scheduled, standard queue); depth 20 per point, fixed zoom computed from grid spacing so ranks are comparable. Listing lookup = Maps SERP live. Basemap = Google Map Tiles API, needs your own `GOOGLE_MAPS_API_KEY` (Google bills you; separate from DataForSEO).
- Cost: Maps live raw $0.002 per search (one per keyword per grid point), queued $0.0006 per search (task_post $0.0012 priority, pricing.ts). A 5x5 grid x 10 keywords = 250 searches = $0.50 raw live or $0.15 raw scheduled. The app displays the estimate in credits/USD before running. Pricing page treats a local SERP as 5 credits.
- Scheduled via the same */5 cron; manual runs on demand.

---

## 6. GSC Insights (`/p/$projectId/search-performance`)

Question: "What did Google actually measure for my site: clicks, impressions, CTR, position, and what moved?" Free (Search Console API).

Controls: Scope (All search / AI search = AI Overviews, AI Mode, Discover AI features; AI data starts 2026-05-18 and is pages-only with clicks/impressions/CTR), Date range (7 days / 28 days default / 3 months; ends 3 days ago), Search type (Web, Multimodal e.g. Lens, Discover, Google News; Discover/News/Multimodal pages-only; Discover/News no position), Device, Country, Filters (Page URL and Query, Contains or Exactly matches; "Branded queries" classification filter), Platform properties (YouTube, Instagram, TikTok, X verified properties selectable like sites).
Views/tabs:
- Performance: chart of Clicks, Impressions, Click-through rate, Average position, each with change vs previous period, toggleable lines, dashed previous period when one metric is on; table toggle Queries / Pages with columns Clicks, Change (clicks vs previous period), Impressions, CTR, Position; row detail drawer (own chart + pages that rank for the query, or queries for the page); dash in Change = previous period row unknown (only top 1,000 compared).
- What moved: five queries and five pages with biggest click gains and five with biggest losses, with position movement.
- Opportunities ("Striking distance"): queries whose best page ranks 5-20, sorted by impressions, up to 100; columns Query, Page to improve, Impressions, Clicks, CTR, Position; custom position range control; selection dock with Copy keywords, Save as keywords, Track rankings.
- Export: Queries or Pages table to CSV / Google Sheets, up to 1,000 rows.
Source: Search Analytics `query` API (dimensions query/page/date/country/device, row cap `GSC_API_MAX_ROW_LIMIT`), plus URL Inspection for the MCP only. Cached and reused between visits. No credits. On demand. Also feeds: dashboard, Wrapped, keyword suggestions, weekly email.

---

## 7. Domain Overview (`/p/$projectId/domain`) - competitor/organic footprint lookup

Question: "How much organic traffic and which keywords/pages does this site (or folder or page) get?"
- Inputs: domain or URL, Scope (Subdomains included / This hostname only / Subfolder / Exact URL), Country (Labs countries only), pre-built "start panels" with examples.
- Summary: Organic traffic (visits a month = Labs `etv`), Organic keywords (count); note when scope is narrower than the summary (summary always covers host + subdomains).
- Tab Top keywords: columns Keyword, Rank (position), Ranking page (URL), Traffic (estimated), Volume, Difficulty, CPC; filters include/exclude, min/max Traffic, Volume, CPC, KD, Rank; sort by rank / traffic / volume / score / CPC; rows-per-page choice; per-row "Research keyword" and Copy; select + dock (Save, Export, Copy); "Over budget" note.
- Tab Top pages: columns Page (relative path), Traffic, Keywords (count), Share (of traffic); filters include/exclude, traffic, volume; per-page "Look up this page's keywords".
- Source: `/v3/dataforseo_labs/google/domain_rank_overview/live` (summary), `/v3/dataforseo_labs/google/ranked_keywords/live` (paged), `/v3/dataforseo_labs/google/relevant_pages/live` (paged). Not shown in the UI: SERP competitors (`serp_competitors/live`) is only exposed to AI agents via MCP.
- Cost: Labs raw $0.012/task + $0.00012/row per page of results (e.g. 100 rows = $0.024). Cached 12 h. Paid per page fetched; on demand. No history/trend chart on this screen.
- Not available for Google-Ads-only countries.

---

## 8. Backlinks (`/p/$projectId/backlinks`)

Question: "Who links to this site/page/folder, how authoritative are they, and how is the link profile growing?"
- Inputs: target (domain/subfolder/URL), Scope (subdomains / domain / subfolder / exact URL), links-per-domain mode ("One per domain" / "All links").
- Overview panel metrics: Referring domains, Backlinks, Domain authority (Page authority for a URL), Link spam score; facts: Linking pages, Broken links (clickable, shows top pages with most broken links), Broken pages, Site spam score (x of 100). "Updated N ago".
- Charts (whole-host lookups only; need crawl history): Growth (toggle Referring domains / Backlinks / Authority, month-end values over 12 months) and Won and lost (new vs lost links or domains per month).
- Tab Links: columns Linking page, Anchor text ("No anchor text" state), Links to (target), Follow (Follow / Nofollow, badges Sponsored, UGC), Domain authority, Link authority, Spam, First seen ("When the crawler first found this link"), Last seen / "Lost", "This link points to a broken page".
- Tab Referring domains: Domain, Backlinks, Linking pages, Domain authority, Spam, First seen, Broken links.
- Tab Top pages: Page, Backlinks, Referring domains, Page authority, Broken links; "Look up" actions.
- Filters: link text search, Follow only / Nofollow only, hide lost links, hide broken links, domain authority min (20+/40+/60+), spam score caps (Under 10 / Under 40 / 40+), referring-domain minimums (2+/10+/100+); export CSV/Sheets; copy URLs/domains.
- Source: `/v3/backlinks/summary/live`, `/v3/backlinks/history/live` (365 days, daily to month ends), `/v3/backlinks/backlinks/live` (default limit 100, order by `rank,desc`, status live/lost/all), `/v3/backlinks/referring_domains/live`, `/v3/backlinks/domain_pages_summary/live`. Subfolder uses backlinks rows for a derived overview.
- Cost: raw $0.024/request + $0.000036/row. A full overview (summary + 365-day history) is about $0.061 raw = 79 credits. Each tab load is another request of limit rows. Cached 6 h. On demand. No schedule.

---

## 9. Site Audit (`/p/$projectId/audit`, `/audit/issues/$resultId`)

Question: "What technical SEO problems does my site have (crawlability, titles, links, speed)?"
- Launch view: start URL, Max pages (default 50; 10,000 paid/self-host), options "Include Lighthouse" (up to 10 template-representative pages, mobile and desktop), "Render JavaScript" (cost shown "Costs up to $X"), Advanced "Exclude paths" (up to 20, robots-style patterns), schedule (manual / weekly / monthly with day/time), Previous Audits list (View, delete; account capacity cap).
- Running view: progress, pages crawled so far (no cancel; delete stops it).
- Results view (tabs Issues / Pages / Performance):
  - Summary: Issues count by severity, Average response time, average Lighthouse Performance / SEO / Accessibility scores.
  - Issues: grouped by type with severity Critical / Warning / Info; each opens with explanation, "how to fix", up to 100 affected URLs, "Copy a prompt for your AI coding agent to fix this issue". Issue catalog (36 types, `src/shared/audit-issues.ts`): Critical: Crawler was blocked, Server error (5xx), Broken internal link, Missing title tag. Warning: JS rendering suspected, Rate limited (429), Crawl stopped early (rate limit / time limit / cost limit / page limit), Page returns an error (4xx), Duplicate title, Duplicate meta description, Duplicate page content, Missing meta description, Missing H1, Multiple H1, Redirect chain, Redirect loop, Conflicting canonical signals, Thin content, Images missing alt text, Orphan page, Page has no outgoing links. Info: Title too long / too short, Meta description too long / too short, Heading levels skip, Slow server response, Page is noindex, Canonicalized to another URL, Page is deep in the site structure.
  - Pages: Page URL, Status, Title, H1, Words, Images (with missing-alt count), Response (ms), Issues count; filters Status class (2xx / 3xx / 4xx and 5xx / No status), Crawl result (Finished / Failed / Blocked / Rate limited), Indexable, In sitemap, Internal links, H1 count, Words, Images (alt), Issue type, Response; page detail drawer with per-page issues.
  - Performance (Lighthouse): per URL and device Performance, Accessibility, SEO scores (best-practices category also stored), Core Web Vitals LCP, CLS, INP, TTFB (plus FCP, SI, TBT, TTI in the Lighthouse issues screen); filters by device, score bands, LCP max.
  - Lighthouse issues screen: category tabs (All actionable, Performance, Accessibility, Best practices, SEO), per-audit rows with "Estimated savings", metric table, "Saved Lighthouse payload" (raw).
- Export: Google Sheets / CSV / JSON.
- Source: own crawler (user agent `OpenSEO-Audit`; reads robots.txt and sitemaps; stays on host; Shopify has a signature flow), optional JS rendering through a rendering vendor (Cloudflare browser on CF; Context.dev API key on Docker), Lighthouse via `/v3/on_page/lighthouse/live/json`.
- Cost: crawl and checks free. Lighthouse raw $0.005 per mobile or desktop request, 20 checks max per audit = up to $0.10 raw (docs: "up to about $0.14"). Render JavaScript about $1.28 per 1,000 pages (hold shown on the form; audit stops if cost runs higher). Dashboard "Scan my website" turns both on (a few cents).
- Schedule: manual, weekly, monthly (scheduled audits skip on plan_required, insufficient_credits, capacity_reached, renderer_unavailable etc.).

---

## 10. AI Visibility - three screens plus history

### 10a. Prompt Research (`/ai-visibility/research`) - paid plan on hosted
Question: "What questions do people ask about my keyword, and which sites do AI answers cite?"
- Keyword list (editable via Edit; keeps topics you track; up to a max).
- Per keyword: list of questions ("most common first"; near-duplicates merged with variants), per question: whether you are already tracked, "Yours" brand mentioned, own domain cited, cited sources (domain, URL, title, own flag), sample ChatGPT answer. Select questions to track.
- Data: `/v3/ai_optimization/llm_mentions/search/live` (DataForSEO LLM Mentions: questions mostly from Google "People also ask", limit 100 rows; not logged ChatGPT prompts; US English only). OpenRouter LLM (your key) clusters/dedupes/generates suggestions.
- Cost: raw $0.10/request + $0.001/row x 100 = $0.20 raw; doc says "about $0.25 per keyword" in credits. Results reused 24 h. On demand.

### 10b. Prompt Explorer (`/prompt-explorer`) - paid plan on hosted
Question: "What does ChatGPT / Claude / Gemini / Perplexity answer to this one prompt, and what do they cite?"
- Prompt box, Models multi-select (defaults ChatGPT; also Claude, Gemini, Perplexity), options: "Let models search the web", country, "Highlight a brand"; suggestions panel; "Answers by model" tabs, rendered markdown answer, cited sources/citations per model, skipped-model notes.
- Data: `/v3/ai_optimization/{chat_gpt|claude|gemini|perplexity}/llm_responses/live` (API model answers, not consumer sites; model lists from `.../llm_responses/models`).
- Cost: token priced, upper-bound estimates in pricing.ts at 4,096-token cap: ChatGPT $0.09 (web) / $0.05, Claude $0.18 / $0.08, Gemini $0.11 / $0.05, Perplexity $0.04 raw. Cached 7 days. On demand.

### 10c. Prompt Tracking (`/ai-visibility`, `/prompts/$promptId`)
Question: "Over time, do AI engines mention my brand or cite my site, versus competitors, for the prompts I care about?"
- Setup/edit: topics, exact prompts (max 300 unarchived per project; branded vs non-branded flag; pause/archive; edit wording starts a new prompt), engines (ChatGPT, Gemini default; Google AI Overviews, Google AI Mode, Claude, Perplexity), market (country/language; unsupported engine-country combos listed), schedule Daily / Weekly / Monthly (or paused), brands (own brand name + competitors from Project Context), cost review before enabling ("N answers, about $X a month, run-now cost").
- Tabs: Prompts, Competitors, Citations. Filters: engine, topic, period (7 / 28 / 90 days / All / Custom), Branded / Non-branded / All.
  - Overview/trend: Brand mention rate and Owned citation rate over time (one point per finished run), change vs previous period (percentage points, only when comparison is fair), By AI model rates, Answers collected, Share of voice (your share of all tracked brands' mentions in the latest run, non-branded prompts only), coverage (expected / completed / no answer / failed / pending).
  - Prompts table: Prompt, topic, per-engine mention/citation marks, answer status, collected-at, errors; row opens prompt history page with per-run answer text, answer markdown, highlighted brand mentions, sources in engine order, per-brand Mentioned / Cited / first-mention position, Avg. position, Share of voice.
  - Competitors: Brand, mentions, citations, avg. mention position per brand across engines.
  - Citations: Pages or Sites grouping; columns source, Owner (Yours / Competitors / Third party), Answers, Prompts, engines; filter by owner and AI model.
- Export saved results (free). Retention handled server-side.
- Data (tracking): ChatGPT `/v3/ai_optimization/chat_gpt/llm_scraper`, Gemini `/v3/ai_optimization/gemini/llm_scraper` (consumer-site scrapes), AI Overviews `/v3/serp/google/organic` (with AI overview load), AI Mode `/v3/serp/google/ai_mode`; Claude and Perplexity via live `.../llm_responses/live` at live API pricing (no scraper exists). Scheduled runs: standard queue `task_post` then free `task_get/advanced`. "Run now": live calls, 6 per workflow step, usually within a minute.
- Cost: raw $0.0012 per answer (queued, ChatGPT/Gemini/AIO/AI Mode), $0.004 per answer (live "Run now"); Claude/Perplexity use model API prices ($0.04-$0.18 raw per answer). Pricing page treats one AI prompt check as 2 credits. Checks stop when credits run out.
- Schedule: daily / weekly / monthly, driven by the same cron; enabling tracking starts an initial baseline check.

---

## 11. Reports (`/p/$projectId/reports`, `/$reportId`, `/templates`)

Question: "What reports has my AI agent written about this project, and can I share them?"
- No in-app authoring: the agent writes one self-contained HTML page via the free MCP tool `save_report`. List (100 most recent) shows title, creator ("Ben · Claude Code"), skill/template used, last updated. Report page: sandboxed viewer, full screen, new tab, Share (public link toggle; link shows "Made with OpenSEO"; unindexed), Export (print to PDF), Delete.
- Templates (up to 10 per project): Name, Description, Instructions (audience, sections, tone, sign-off, accent colour). Public share links and embed links (spec 0014/0022) work without an account.
- Free: saving, sharing, exporting. Research behind the report costs credits as usual.
- Also related: weekly email summary of GSC clicks/impressions/CTR/position with up/down movers (hosted, Monday 15:00 UTC window, via Loops).

---

## 12. Context (`/p/$projectId/context`) and Project settings

- Context (free): The business, Competitors (name, domain, why they matter), Key pages (page, role, target topic), Notes, Research log, Custom sections, Writing preferences; "Unsaved changes" dock (Cmd+S). It is shared memory for the AI agent and also drives AI-visibility brand/competitor matching. Provenance tracked (who or which agent wrote an entry).
- Project settings: general (name, domain, brand name, market country/language), Integrations (Google Search Console, GA4, PostHog, Umami, Plausible, Shopify crawler signature, IndexNow key and URL submission, embed links, per-project analytics active provider), Agent setup (MCP, skills).
- Integrations are free to read. IndexNow (Bing/Yandex/Naver etc., not Google) submits up to 10,000 URLs per request, free.

---

## 13. SEO Wrapped (`/p/$projectId/wrapped`, also a popup)

Question: "What did we achieve in this period?" Shareable slide deck.
- Slides from three sources: Search Console (clicks, impressions, average position, keywords in top 10, keywords ranking higher, biggest win), rank-tracker snapshots (only the project's own domain), OpenSEO activity (rank checks, site audits, AI visibility checks, reports, keywords saved).
- Period modes: since install, new project (pre-project GSC history), recent window. Share as PNG or on LinkedIn / X; copy image.
- Free (reads stored data and GSC).

---

## 14. Analytics providers (cards, free)

GA4 (organic sessions, active users, engagement rate, key events; reports for page performance, ecommerce, site search, audience, measurement health are MCP-only), PostHog (sessions, visitors, pageviews, bounce rate; HogQL; organic = channel type Organic Search), Umami (visits, visitors, pageviews, bounce rate; no weekly trend), Plausible (visits, visitors, pageviews, bounce rate; conversions = goals). One active provider per project drives the dashboard card, agent tools and reports. API-key providers share `analytics_key_connections`.

---

## 15. Billing, Settings, Team (hosted only)

Billing tabs: Credits (balance, plan credits vs top-up credits), Usage (last 30 days by day, by feature, by project: Keyword Research, Domain Overview, Backlinks, Site Audit, Rank Tracking, AI Citations, AI Prompt Responses, AI Search, Local SEO, Web Research, AI Usage), Invoices (last 12 with PDF), auto-reload, plan change, annual plan.

---

## 16. Data the product can fetch but does NOT show on any screen (MCP / agent only)

Useful for gap checking; source files `src/server/mcp/tools/*`, `web/content/docs/mcp-tools.md`:
- SERP competitors across a keyword set (`/v3/dataforseo_labs/google/serp_competitors/live`, raw $0.012 + $0.00012/row).
- Live Google organic SERP for any keyword (`get_serp_results`).
- Local business search near a coordinate (`business_data/business_listings/search/live`, $0.012 + $0.00036/row), Google Business Profile audit (`business_data/google/my_business_info/live`, $0.0054), Q&A, reviews incl. extended reviews, Google Business posts (task-queue endpoints), business categories, Maps and Local Finder SERPs (`/v3/serp/google/maps/live/advanced`, `local_finder/live/advanced`).
- Google Jobs SERP (`/v3/serp/google/jobs/task_post`).
- Backlinks profile and overview via MCP; domain keyword suggestions, keyword metrics ("hydrate" keywords with trend).
- GSC URL Inspection (up to 10 URLs per call; index status, crawl, canonical).
- GA4/PostHog/Umami/Plausible landing pages, acquisition, conversions; "search opportunities" = GSC pages ranking 4-20 joined with analytics.
- IndexNow submission, project context read/write, report and template read/write.
- DataForSEO utility calls: `/v3/appendix/goto_url_converter` ($0.001 per request of up to 100 URLs from 2026-11-30), `/v3/appendix/user_data` (free price table).

---

## 17. Cost facts (summary used for the return message)

1. Hosted OpenSEO charges DataForSEO raw cost + 28%; 1 credit = $0.001; self-hosting pays raw with no credits (README, `src/shared/billing.ts`, pricing page). DataForSEO itself: $1 free credit on signup, minimum top-up $50 (`docs/DATAFORSEO_API_KEY.md`); the treg.to reseller removes the $50 minimum.
2. Biggest per-action prices: Labs keyword research $0.012/task + $0.00012/row (default 150 rows = $0.042 raw, 54 credits; clickstream = 2x, off by default); Backlinks $0.024/request + $0.000036/row (a full overview ~ $0.061 raw); Google Ads keyword/volume calls flat $0.09; Prompt Research ~$0.20 raw per keyword; AI answer $0.0012 queued / $0.004 live.
3. Rank tracking cost = keywords x devices x checks x SERP depth: first page $0.0006 + $0.00045 per extra page + $0.0006 poison-resolve per read, up to 2 reads per check, 5x for `site:`/`intitle:` keywords; daily checks cost ~7x weekly. Docs table and code constants disagree (see section 4).
4. Free: Search Console, GA4/PostHog/Umami/Plausible, the crawler (site audit without Lighthouse/rendering), saved keywords, reports, context, IndexNow, location registries. Lighthouse $0.005 raw per request (max 20 per audit); JS rendering about $1.28 per 1,000 pages. Local SEO grid: $0.002 live or $0.0006 queued per point per keyword, plus your own Google Map Tiles key.
5. Caching is the cost control: keyword research and Prompt Research 24 h, SERP and domain data 12 h, backlinks 6 h, Prompt Explorer 7 days, dashboard backlink/GSC views 24 h; refreshes happen on visit, there is no background refresh for dashboards (only rank checks, local checks, AI tracking, scheduled audits, weekly email run from the cron).

---

## 18. UX conventions worth noting for a non-technical founder

- Navigation: left sidebar grouped by intent (Overview / Research / AI Visibility / My Site / AI Tools); "My Site" = your own domain with tracked data, "Research" = look up anything. A project = one website plus its market (country, language), brand name, competitors; most pages inherit these.
- One dashboard, three tabs, visit-driven: Overview (setup checklist until done, then search/rankings/site health/links/analytics), Keywords, Backlinks. Inactive tabs do not fetch (so they do not spend money). "Source" popovers state data limits (e.g., GSC average position is not a live rank; "a link may be older than the date it was found").
- Cost shown before paid actions: rank tracker form shows "up to $X" per check and per keyword and a monthly estimate; "Check rankings" dialog shows max cost; AI tracking shows an estimate and "about $X a month" before enabling a schedule; audit form shows "Costs up to $X" for JS rendering; "Update keyword stats?" confirm dialog; "Load top 100" has a tooltip warning of more credits; clickstream toggle says "Uses 2x the credits"; deeper actions are separate buttons rather than automatic. Out-of-credits shows "You're out of credits" with upgrade/top-up, never silently fails; scheduled jobs are skipped with a visible "skipped" reason (plan required, insufficient credits).
- Atomic credit holds before every paid call (spec 0002), and an "up to" estimate that is an upper bound; the real cost is settled afterwards.
- Reuse over re-spend: "Running the same lookup again soon after is free" because results are cached per project.
- Saved Keywords is a shared shortlist with tags, import, export; keyword rows can be sent from Keyword Research, Domain Overview, GSC Opportunities, and into Rank Tracking ("Save as keywords", "Track rankings").
- Row selection dock pattern everywhere: select rows -> floating bar with Save / Export / Copy; Export always offers Google Sheets or CSV.
- Position conventions: "Not checked" is shown separately from "Not ranking" and never treated as a lost ranking; changes shown as "8 -> 5".
- Reports are not a UI feature: an AI agent writes an HTML report, the app only lists, shares (public link toggle), prints to PDF. Report templates are plain-language briefs (Name, Description, Instructions).
- Scheduled work is limited to rank checks, local checks, AI prompt tracking, site audits, and a Monday weekly email; frequencies are Daily / Weekly (default) / Monthly / Manual, in the user's own time zone, with a check starting within about 15 minutes of its slot.
- Keyboard-first tables (arrow keys, space to select, shift-range select), an "Agent setup" page prominent in the nav (MCP for Claude/ChatGPT/Codex), and per-page empty states that explain what to do next.

---

## 19. Gaps / unverified (do not treat as findings)

- No live API call was made; every price is from code constants or docs. The rank-tracking "up to" table in the docs does not match the code; not reconciled.
- Screens in `src/client/features/{team,settings,onboarding,integrations,billing}` were read only at the level of docs and file names.
- The marketing site (`web/`) has free public tools (backlink checker, keyword generator, domain age checker, SEO report by email); they were not catalogued as app screens.
- Domain Overview shows no traffic-over-time chart; whether that is deliberate was not checked.
