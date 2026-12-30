# Two-offer launch (2026-12-30, branch two-offer-launch)

Founder instruction 2026-12-30: build on localhost first, review, then "Take it live". The
service and the self-serve software now sit side by side on one site, in one batch. Audit and
plan: `docs/seo/two-offer-audit-2026-12-30.md`, `docs/seo/two-offer-implementation-plan-2026-12-30.md`.
Baseline for judging it: `docs/seo/data/two-offer-baseline-2026-12/` (90 days of GSC to
2026-12-28, GA4 lead events, lead-tracker counts).

Treat 2026-12-30 as a change date for every page below. Judge at 28 days and again at 6 to 8
weeks against the baseline. IndexNow and GSC were not submitted with the deploy; they wait for a
separate founder go.

## What changed site-wide

- /product switched on: noindex removed, added to the sitemap, taken off /unlisted.
- Header: "Software" link to /product. Footer column "Scheduling": How the Service Works,
  Pricing, Scheduling Software. Footer brand line names both offers.
- Organization markup: makesOffer points to /pricing#service and /product#software;
  areaServed is the United States (the service markup keeps Texas as its focus).
- 30-day free start (founder 2026-12-30): service "30-day free pilot, counted from your first
  schedule. No card, no contract."; software "30-day free trial, counted from go-live." On
  pages and shared CTAs, terms and llms.txt. Existing posts do NOT carry it yet (founder: add
  slowly); new posts must (check-blog 12a1b).
- Booking clicks send the offer to GA4 (`book_call_click` param `offer`) and add
  `metadata[offer]` to the Cal.com link. The contact form asks "Which are you interested in?"
  (GA4 `offer_interest`).
- Shorter marketing H2s on home, /product, /how-it-works, /ask. The question H2s on the three
  pillar pages were left as they are.

## Pages with visible changes

See the per-URL lines in `docs/seo/change-log-notes.jsonl` dated 2026-12-30 that point here.
The biggest: /pricing (title, two ways to buy, pilot), /product (switch, title, offers markup,
trial, FAQs), /nurse-scheduling-software (Article markup, software row, $2 to $9 range),
/terms and /privacy (software sections, pilot and trial terms; a lawyer still has to read them).

## Posts and articles (82 files, 4 groups plus fixes)

Wording only: service and software lines kept apart; Texas as the focus, never a limit; the
40-nurse cap and "not software" lines scoped to the service; "no per-nurse fees" replaced with
"one price per hospital" wherever a per-user price sits nearby; software sub-entries in buyer
guides (best-nurse-scheduling-app lists "SimpleScheduleAI software" under entry 1). No title or
slug changes beyond the build-vs-buy H2. QGenda comparison: nurses can put their names forward
for open shifts (app 1.31+), the manager decides.

## Checks at the switch

test:scripts, check-blog --all (0 failures), --pages (WARN only), astro check (0 errors),
build, smoke-routes, site-hygiene: all green on the final build.
