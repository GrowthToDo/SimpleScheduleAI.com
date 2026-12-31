# Two-offer launch (2026-12-30, branch two-offer-launch)

Founder instruction 2026-12-30: build on localhost first, review, then "Take it live". The
service and the self-serve software now sit side by side on one site, in one batch. Audit and
plan: `docs/seo/two-offer-audit-2026-12-30.md`, `docs/seo/two-offer-implementation-plan-2026-12-30.md`.
Baseline for judging it: `docs/seo/data/two-offer-baseline-2026-12/` (90 days of GSC to
2026-12-28, GA4 lead events, lead-tracker counts).

Treat 2026-12-30 as a change date for every page below. Judge at 28 days and again at 6 to 8
weeks against the baseline. IndexNow and GSC were submitted later the same day on the founder's
go (see "Indexing" below).

## Measurement hold: no discretionary live-post edits until 2027-01-27

All 150 live posts and articles changed on 2026-12-30 (82 two-offer edits plus the free-start line in
every file). Make no further discretionary edits to live posts until 2027-01-27 or later, and respect
any longer hold on a single page. A factual correction may go ahead only with founder approval and a
logged exception note. Never reset a measurement window silently. Judge the same-day launch edits as
one combined change, not as separate results. Both agents read this section: it is the single home of
the hold.

### S. 380 factual correction, December 31, 2026

Pradeep's standing instruction authorizes preparing the signing correction for
`rural-obstetrics-readiness-act-nurse-training` only. The President signed on December 30.
The local revision covers enactment, directly dependent wording and sources, and updateDate.
The original title, photo, offer, CTA and measurement window stay in place.
Released December 31, 2026 on Pradeep's approval, as a logged exception to the hold. Two
sentences were also corrected before release: the $15 million is tied to the rural obstetric
networks, and the 42 CFR 485.649 training rule "applies from January 1, 2027". Submitted to Bing (URL submission)
and Google (sitemap) the same day. Account for this edit when judging the page.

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

## Same day, later: 30-day free pilot line in every live post (150 files)

Founder go on 2026-12-30 ("Do it today, add the pilot line, change those 2 blogs"). One sentence
added to the end of the description line in each post's single CTA box: "Start with a 30-day free
pilot, counted from your first schedule." All 124 live posts and 26 articles, every one
service-led, so none takes the software trial line. Done the same day as the launch edits so the
82 posts edited in the launch keep one edit date for the 28-day read. Plan and batch ranking:
`docs/seo/free-start-post-rollout-plan.md` (the batches were not needed).

Two posts the launch audit had passed also got a wording fix:
`healthcare-workforce-management-cah` (cost section argued against per-employee pricing next to
our own per-user software; now it criticises paying for every employee on staff and names both
offers) and `hipaa-compliant-nurse-scheduling-software` ("the managed service" self-label, 2
places).

Checks: check-blog posts 0 failures (word-count WARNs on two posts tipped over their range by the
11 words, nothing else new), articles 0 failures, build 318 pages, smoke-routes pass, localhost
eyeball of the CTA box and the cost paragraph.

## Indexing (2026-12-30, founder go)

IndexNow: all 169 live sitemap URLs, HTTP 200. Search Console: sitemap-index.xml and sitemap-0.xml
resubmitted (pending processing). The 28-day read starts from this date.
