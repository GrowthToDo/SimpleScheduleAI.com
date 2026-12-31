# S. 380 signing correction | Final text, December 31, 2026

Source SHA-256 `4eaab42c1d5fdd589a5bdd061acd276387c17af88684dcde7cdcc4435b956470`

Changes after Codex's reviewed revision `fff7a85c`, all approved by Pradeep:

| Before | After | Why |
| --- | --- | --- |
| "expands federal support for training. The law makes no promise to pay for a replacement nurse." | "authorizes more federal money for rural obstetric care, including training. Congress must still approve the spending, and the law makes no promise to pay for a replacement nurse." | The takeaway alone read as money available now. |
| "The new law authorizes $15 million a year" | "For these networks, the new law authorizes $15 million a year" | Section 3 separately authorizes $17.3 million a year for another program, so $15 million is not the law's total. |
| "is due January 1, 2027" (42 CFR 485.649 FAQ) | "applies from January 1, 2027" | Stays true after the date passes. |

- Signing date read by Claude on Congress.gov all actions: "12/30/2026 Signed by President." Status: Became Law.
- Proofread READY and cold read are on this text. GEO report: [GEO-ANALYSIS.md](GEO-ANALYSIS.md). The current review rows are in the publish manifest.
- The desktop and phone images in this folder show revision `fff7a85c`. The layout and photo are the same.

Codex's record for revision `fff7a85c` follows.

---

## Codex review of revision `fff7a85c`

Source SHA-256 `fff7a85c3d106ce121202521815bdcdf5a5b5ad4b99dd8fa938fe05966bcebe6`

[Rendered local revision](http://127.0.0.1:4591/articles/rural-obstetrics-readiness-act-nurse-training/?review=fff7a85c) · [Article source](../../../../src/data/article/rural-obstetrics-readiness-act-nurse-training.md) · [Desktop](desktop.jpeg) · [Mobile](mobile.jpeg) · [GEO report](GEO-ANALYSIS.md) · [Independent read](cold-read.json) · [Brief](../2026-12-rural-obstetrics-readiness-act-nurse-training.md)

**Local review only.** Pradeep authorized “change the status sentence and all dependent would/conditional wording, updateDate, preserve all other text and photo.” The December 30 launch hold runs through January 27. Its change log records this narrow factual correction. The measurement window stays unchanged. The article was already live, so draft remains false. No deployment, staging, commit, push or indexing. Previous evidence remains available in Git at `50301c01`.

### Source decision and changed claims

- [White House signing list](https://www.whitehouse.gov/briefings-statements/2026/12/president-trump-signed-103-congressional-bills-into-law-and-issued-3-vetoes/) names S. 380 among the bills signed December 30. The [Congress.gov bill](https://www.congress.gov/bill/119th-congress/senate-bill/380) and its actions were checked directly via API v3 on December 31. Two actions for December 30 read “Signed by President.” One has type BecameLaw. A separate repeat request still returned no laws field. No public law number inferred.
- [Congressional Record](https://www.govinfo.gov/content/pkg/CREC-2026-12-14/html/CREC-2026-12-14-pt1-PgH7114.htm) supports December 14 passage. [GovInfo BILLSTATUS](https://www.govinfo.gov/bulkdata/BILLSTATUS/119/s/BILLSTATUS-119s380.xml) ends at December 18 presentation and is cited for that event only. The White House notice is directly accessible without an API key.
- [Enrolled section 2](https://www.govinfo.gov/content/pkg/BILLS-119s380enr/html/BILLS-119s380enr.htm) covers emergency training, collaboration and telehealth in areas lacking specialty care or dedicated units. Its amendment to [42 USC 254c-1b](https://www.law.cornell.edu/uscode/text/42/254c-1b) authorizes $15 million annually for rural obstetric networks for FY 2028–32. The earlier authorization is $3 million annually through FY 2027. [31 USC 1102](https://www.law.cornell.edu/uscode/text/31/1102) gives the October 1 start. “Congress must still approve the spending before any of that money becomes available.” No grant availability, equipment or relief payment promised. The separate conditional allocation is not an award to a hospital.
- [Texas A&M Health](https://vitalrecord.tamu.edu/special-delivery-aggies-work-to-support-obstetrics-in-rural-communities/) reports state funding, a birth simulator and team practice. The independent verifier read the program page. Chrome in the separate QA session encountered Cloudflare 403. LinkedIn returned 999 and the search listing matched the author URL. The direct link checker found zero hard failures. No vendor comparison or new product claim.

### Before and after

The last article change in Git was `318449c6`. Compared with HEAD, git diff --numstat reports 11 lines added and 12 removed. A Python count of body tokens after stripping HTML tags and Markdown link destinations gives 2,081 before and 2,070 after. Link occurrences remain 58, blockquotes zero and unique blog destinations three. The URL set lost no external source. No sections, tools, examples, sales language, search synonyms unrelated to the status, or CTAs were removed.

| Original | Disposition |
| --- | --- |
| “would expand”, “What Would … Fund?” and its jump | Changed to present tense and “What Does the Rural Obstetrics Readiness Act Authorize?” so grants are distinct from spending. |
| Passage in the opening and presentation in the body | Replaced with signing in the opening. Preserved the two earlier dates and links in source 1. Removed “awaiting signature” and the obsolete December 23 status. |
| “would help”, “would raise”, “would still have to vote” | Revised grant purpose, dated authorizations and the spending caveat. Replaced pending-bill references in the takeaway, coverage limits and last FAQ. |
| “without waiting for S. 380” | State-supported training can be requested without waiting for federal funding. Remaining “would” uses describe people, choices or potential expenses. |
| Protected content | Python range comparisons confirmed author through first four takeaways, the nurse example, February program account through CMS FAQ, method note and sources 2 onward. Title, URL, publication date, metadata, staffing table, Our Take, CTA and photo file are unchanged. Only updateDate added to front matter. |

### Pre-publish and AEO checklist

- **Intent and clarity.** Key takeaway one begins “Four hours can fit without overtime.” The excerpt opens “Four hours of training on a day off can fit inside a 36-hour week without overtime under the weekly rule.” The lead opens “The President signed the Rural Obstetrics Readiness Act into law on December 30, 2026.” The excerpt summarizes the answer and overlaps the first takeaway by design. The title asks when training means overtime. “Suppose a Texas emergency nurse” signals illustration. No claims about typical manager behavior, customer outcomes or firsthand experience.
- **Themes.** Reviewed C1–C16 with W1–W3 for the hours/table, R1 for the grant policy and L1 for legal Newsroom coverage. V1, competitor, alternatives, pricing and buyer-guide items do not apply. Five takeaways cover the threshold, two hours over, simultaneous relief, Texas access and absence of a relief guarantee. The summary, single founder box and action list remain aligned. “If the unit cannot spare them” retains the fallback and “If the team needs the extra practice” retains the reason to spend more.
- **Numbers and action.** “This example is illustrative, not a customer result.” The cells show 3 × 12 = 36, totals of 40 and 42, then zero and two. “The two nurses still work 12 hours each” separates their time from eight relief hours. The four training conditions are individually numbered. The 8-and-80 example separates existing daily overtime from added class time. Five numbered actions precede three FAQs and eight source groups. The policy and hours examples use separate headings and legal references.
- **Source and link context.** First mentions link the weekly threshold, Texas A&M, enrolled Act, signing, networks, fiscal-year start, UNT, federal training rule, Texas extra-day rules, FLSA, assignment rule, 8 and 80 and CMS. Matching anchors cover the workweek, cross-unit coverage, nights and the earlier CMS article. A Python link count found three unique blog destinations here, one in CMS CARE and two in C-0896. The two live inbound paths already exist. No sibling changed.
- **Service boundary.** “The hospital arranges relief for part of a shift and calculates pay.” The service plans 12-hour shifts. The free-start phrase “30-day free pilot, counted from your first schedule” matches the registry and the See how it works button. The booking link remains in that box. Current positioning and free-start rollout supersede the old on-page playbook's retired-pilot wording. No portal, payroll or 8-and-80 feature implied. The about page identifies both co-founders. The byline names Apollo Hospitals and IIM Trichy.
- **Independent passes.** Proofreader READY against self-scheduling problems, after-hours callout coverage and night-shift coverage. Fact-check PASS for each changed paragraph, new source and preserved product statements. Both reconfirmed the final source hash. After clarification the cold reader understood the spending caveat in one pass. Advisory score 77. Remaining questions concern credit units, award terms and workday boundaries. The reader also reread relief and cost examples. Those passages are protected. Actual attendance, rates and grant terms require local inputs.
- **Visual and technical.** The PSA gate and Astro build produced 318 pages. Chrome at 1280 × 900 and 390 × 844 showed no horizontal overflow. Phone table width 342 px. The image warning is a skipped Unsplash lookup for a local file. Source search for 6129151 found this article only. The 44,842-byte illustrative photo shows two nurses at a station. Original credit and license are in the brief. Founder review remains open. See GEO for the existing empty alt, relative schema image and CMS FAQ omission. No change to templates or the photo.
- **Commands.** Ran publish-gate status before edits, publish-gate after edits, check-blog, check-links, scoped Prettier, the supplemental auto-publish check with the API key unset, cold-read record, the local Astro build, browser inspection, hash and link checks and the linked seo-geo assessment. The full script suite and exact review hash assertions are required again before any commit. The manifest is authoritative for the current rows.

### Go-live review

Only pre-publish-checklist.md and a YouTube checklist were found by git ls-files. No standalone article go-live checklist surfaced. Applied the release phases of publish-pipeline, the Newsroom steps and the After publishing section together with aeo-publish-gate.md.

1. Hold for Pradeep to inspect the local hero. Claude then reads the diff and reruns tests, records the final check and returns it for explicit founder approval. Existing approval and indexing records are stale. No one signed on the founder's or Claude's behalf.
2. At release recheck law number, status and any date-sensitive CMS language, especially if approval follows January 1. Preserve the hold and log the actual release date. Refresh reviews after any change, including a different image. Repeat the full script suite and exact hash comparisons before committing.
3. Only after authorization and deployment, verify the live result and obtain founder live review. Wait for a separate instruction for indexing. No sharing, paid probes or tracking changes. A new pillar drift baseline, routing smoke test and new tool links are outside this correction.

### Project files changed

```text
.publish/rural-obstetrics-readiness-act-nurse-training.json
docs/seo/briefs/2026-12-rural-obstetrics-readiness-act-nurse-training.md
docs/seo/briefs/2026-12-rural-obstetrics-readiness-act-nurse-training/GEO-ANALYSIS.md
docs/seo/briefs/2026-12-rural-obstetrics-readiness-act-nurse-training/REVIEW.md
docs/seo/briefs/2026-12-rural-obstetrics-readiness-act-nurse-training/cold-read.json
docs/seo/briefs/2026-12-rural-obstetrics-readiness-act-nurse-training/desktop.jpeg
docs/seo/briefs/2026-12-rural-obstetrics-readiness-act-nurse-training/mobile.jpeg
docs/seo/change-log/2026-12-30-two-offer-launch.md
docs/seo/facts-dossier.md
docs/seo/logs/facts-dossier-log.md
src/data/article/rural-obstetrics-readiness-act-nurse-training.md
```
