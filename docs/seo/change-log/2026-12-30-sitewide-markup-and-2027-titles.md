# Site-wide markup fixes and 2027 titles (2026-12-30, commit e4bbcd92)

Founder instruction 2026-12-30: "Ship everything now, even 2027 changes, then log in seo desk."
This overrides the 28-day hold for the pages below. Treat 2026-12-30 as a change date for every
page when judging edits: the markup changes touched all pages at once.

Source of the findings: the SEO/AEO hunt of 2026-12-30 (15 measurement agents) plus Codex's
second-pass audit, each claim re-checked on the live site before the fix.

## Every page (template changes, no visible text change)

- FAQ schema (blog and Newsroom templates): an answer now stops at a heading, a rule, an HTML
  block or the italic author bio. Before, the last answer ran on through the Sources list and the
  bio (worst case 6,397 characters on the rural grants article). After: longest answer 1,100
  characters, 0 answers carrying headings or the bio (checked on the build, 689 answers).
- Organization and publisher logo: /images/logo.png (404) -> /icon-512.png (the Route mark).
- robots meta: max-image-preview:large added.
- RSS: Newsroom articles added (124 -> 150 items).
- Sitemap: <lastmod> from frontmatter updateDate (else publishDate) on all 150 posts and
  articles; /simulator added (168 URLs).
- Hero image alt text: empty (decorative photo; the summary is shown as text directly above it).
- Demo (/simulator): events now go through gtag; the old dataLayer pushes were never recorded.

## Pages with visible changes

- /nurse-scheduling-software: title "2026 Guide" -> "2027 Guide"; NurseGrid Manager pricing cell
  "No, quote only" -> "Yes: $5 per staff member per month"; the paragraph under the table says
  SimpleScheduleAI and NurseGrid Manager both publish pricing; two related-post labels to 2027.
- /critical-access-hospital-scheduling: three related-post labels to 2027.
- /simulator: comment only; now in the sitemap.
- 29 buyer guides: "2026" -> "2027" in the title. best-nurse-scheduling-software-2026 also
  changed its description, excerpt, two question headings and their TOC anchors to 2027, and
  "The market in 2026" / "in 2026 it is" to "today". Link labels pointing at that guide were
  updated in 5 posts (including what-automated-nurse-scheduling-actually-means).
- Kept 2026 on purpose: joint-commission-nurse-staffing-standards, nurse-staffing-texas-2026,
  nurse-to-patient-ratios-by-state, critical-access-hospitals-in-texas,
  rural-texas-hospital-nurse-scheduling-2026, both Newsroom titles, every "verified <month> 2026"
  source date, and the "What Changed in Nurse Scheduling Software in 2026?" section. updateDate
  was not changed on title-only edits.

## Not shipped

- Organization sameAs: held. The candidate listings (Capterra, GetApp, SaaSHub, AlternativeTo)
  currently carry wrong prices or a banned credentialing claim; add them once the founder fixes
  the listing copy.
