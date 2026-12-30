# Two-offer launch baseline (taken 2026-12-30, before any launch edit)

Compare against these after the launch (28 days, then 6 to 8 weeks).

- `gsc-pages-90d.json`: Search Console by page, 2026-09-30 to 2026-12-28 (final data), 271 rows.
- `gsc-page-query-90d.json`: Search Console by page and query, same dates, 4,452 rows. Query rows hide
  about 95% of clicks (anonymised queries), so judge clicks by page, queries by impressions.
- Analytics (property 528589584), 2026-09-30 to 2026-12-29, lead events by page:
  generate_lead 3 on /resources/nurse-schedule-template, 2 on /contact; book_call_click 1 on /.
  No demo events: demo tracking was fixed on 2026-12-30 (commit e4bbcd92), so they start from zero.
- Lead tracker (read-only count, 2026-12-30): 20 website leads, 0 qualified (contact 3, template 17).
- AI answers about our pricing: Codex's audit of 2026-12-30 found 5 of 5 tested pricing questions
  answered with conflicting prices. The repeatable DataForSEO probe (`scripts/llm-citation-check.mjs
  --probes`, about $0.10 a lookup) was NOT run; it needs the founder's OK.
- Search Console clicks went to 0 for /product (noindex, unlisted) for the whole period.

Key pages, 90 days (clicks, impressions, average position):

| Page | Clicks | Impressions | Position |
| --- | --- | --- | --- |
| /blog/nurse-scheduling-software-pricing | 15 | 1,565 | 14.3 |
| / | 10 | 307 | 6.6 |
| /blog/best-nurse-scheduling-app | 10 | 2,770 | 18.9 |
| /nurse-scheduling-software | 1 | 2,143 | 41.4 |
| /pricing | 1 | 110 | 5.8 |
| /how-it-works | 0 | 130 | 12.9 |
| /blog/managed-service-vs-scheduling-software | 0 | 32 | 9.3 |
| /product | not in the data (noindex) | | |
