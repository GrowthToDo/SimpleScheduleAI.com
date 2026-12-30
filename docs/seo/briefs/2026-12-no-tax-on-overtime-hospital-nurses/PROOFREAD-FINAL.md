# PROOFREAD-FINAL.md

Article SHA-256: a29af110066b5f12021ada7b83d8504fdec0074a0a4cfc2cb58875b077d2df00

Process exit: 0

# Verdict: NEEDS-FIXES

The earlier title, excerpt, description, H2 and worked-math blockers are resolved. Two fixes are only partial, and one new check step does not match the article's own thesis.

**Scope and limits.**
- I reviewed the pasted text only. I did not recompute `a29af110…df00` against a file, and I ran none of `check-blog`, `check-links`, `publish-gate` or `test:scripts`. This verdict is not bound to that hash.
- I did not open the IRS or DOL sources, `/blog/what-is-nursing-overtime`, or the live siblings. The following are unverified:
  - FS-2026-13 question numbers and content (11, 12, 16, 17, 23, and the compensatory-time item)
  - the withholding and payroll-tax claim
  - the 29 CFR 778.601 "no switching" sentence
  - the Fact Sheet 17N title
  - the live status of the `/blog/` link
- By hand, the five TOC anchors match their H2s, and I found no em or en dashes.

## Prior blockers

| Prior item | Status |
|---|---|
| 1 Description and H2 overclaim | Resolved. The new H2 stands alone, and the "$0 or $160" wording is gone. |
| 2 Title overclaim | Resolved. The title is framed as "What to Check Before the 2026 W-2". |
| 3 Excerpt says "overtime reported" | Resolved. It now says "overtime premium", and the W-2 definition is gone from the excerpt. |
| 4 $80 to $20 step | Resolved ($40 + $40 extra, $20 qualifies). |
| 5 Vague exception | **Partial.** See B2. |
| 6 Wall of text | Resolved. It is now three numbered steps, with the $176 − $160 = $16 subtraction shown and the 2026/2027 timing in its own sentence. |
| 7 Unsourced tax years | Resolved (26 USC 225 link, with $12,500 and $25,000 named). |
| 8 Compensatory time and 40-hour assumption | Mostly resolved. The assumption is now in the setup and the "Ask payroll how the alternative arrangements apply" repeat is gone. |
| 9 Table working | **Partial.** See B3. |
| 10 Our Take invented concept | Resolved (about 62 words, placed before What to Do). |
| 11 "Ask payroll" repetition | Improved (about 4 literal uses, down from about 7). |

## Real blockers

**B1. The year-end check misses the article's own case.** The check lives in "What Should the Nurse Manager Check Before W-2s Go Out?" and the text reads: "Ask payroll for its list of all workweeks over 40 hours … where overtime premiums were paid in 2026. Compare the qualifying premium for each of those weeks with payroll's records used for the W-2."
- Limiting the list to weeks where premiums were paid cannot surface the failure the table shows: 48 hours worked and $0 paid.
- It also never says what the premium is compared against. T5 and T16 both apply.
- Fix: the manager lists weeks where timecards show more than 40 hours, and payroll shows the premium paid for each. Any week with a gap is the one to chase.
- What to Do item 3 ("Pull the actual worked hours and qualifying premiums paid") inherits the same ambiguity.

**B2. The extra-pay exception is still abstract (T22, T32).**
- Two lines carry it: "If the employer uses other premiums to meet its federal overtime obligation, payroll must identify the portion actually counted toward that obligation" and "extra payments that count toward the required premium".
- There is no example, and "counted toward" is exactly the construction T32 says to explain.
- The 36-hour bonus example and the $80 double-time example are good, but this sentence is the carve-out they leave unexplained. Add one numbered case from the source, or cut the sentence.

**B3. The table still does not carry its own working (T4, T17, T30).**
- The cells show "$160 (8 x $20)", but no cell says where $20 comes from. The $40 rate appears only in the paragraph above the table, and the half-rate step only in prose and step 2.
- Add a row such as "Extra half of the $40 rate, per overtime hour: $20".
- The table still lacks `not-prose` and `text-xs sm:text-sm` (a gate WARN). Check the render for a scrollbar.

## Should fix (not blockers)

- **Terminology drift.** The same amount is called "qualifying premium", "required premium", "federal premium", "qualifying amount", "overtime premium" and "qualified overtime compensation". KT1 says "label TT" while the body says "code TT". Pick one or two terms and define them once.
- **"It includes shift differentials …"** in section 3 has no clear referent (the regular rate or the DOL guidance). The sentence also ends with the vague "with exceptions defined by law".
- **Garbled sentence in the 8 and 80 section:** "qualify on the federal premium actually paid under that system". Suggested: "the premium they are actually paid under that system qualifies."
- **Roles contradict.** Section 3 ends "A manager can confirm the shift and hours. Payroll should calculate the correct rate." But item 4 of the four-things list has the manager hand payroll "night and weekend differentials", which payroll already holds. Say what the manager actually supplies, such as which nurses were promised which bonuses. "Nondiscretionary" in that item is unglossed.
- **Assumptions packing.** Six assumptions sit in two sentences before the table. A short list would be easier to track (T5).
- **Description.** "Add eight hours of overtime to a 72-hour schedule" can read as 72 + 8. Suggested: "can create eight overtime hours without adding any hours".
- **FS-2026-13 attribution.** "explains the distinction. A nurse with a regular rate of $40 …" reads as the IRS's example. It is ours, so say so (T32).
- **Vague income sentence.** "falls as income rises above the limits explained in the IRS guidance" says nothing concrete, and "limits" collides with the $12,500 limit. The $12,500 figure itself has no adjacent link. Name the thresholds or cut the sentence.
- **8 and 80 with 12-hour shifts (substance, to verify).** As I read 29 USC 207(j), each 12-hour shift carries four overtime hours under that system, so the callout swap would not change the premium. The section never says this, and the example's six 12-hour shifts would look very different under 8 and 80. Confirm against the source, then add one sentence.
- **Unsourced sentence.** "The regulation does not allow a hospital to switch a nurse back and forth …" is unverified and unexplained.
- **KT6.** It names the IRS deadline without a link at that mention (T13). KT1's link is anchored on "Box 12", not on the IRS.
- **Our Take.** "Repeating a full year's worth of work each January" is still loose.
- **Sources list.** It omits 26 USC 225 and 29 CFR 778.104, which are linked inline.
- **FAQ Q2** passes T27 in substance. It would still read better opening "Usually not."
- **Internal links (T15).** Still one `/blog/` link and no `/articles/` link. This needs a count against live siblings.

## Advisory, not applicable or low value for a vendor-neutral news article

- **T6 service section, free-assessment line, pricing line, "Not right for" disclaimer, comparison and x-alternatives items, use-case cheat sheet, `/roi` and simulator links.** Not applicable. T32 itself requires a vendor-neutral Newsroom body.
- **Numbered Sources.** The section is required only on BOFU and comparison posts. It is present here anyway.
- **Title length.** It runs about 88 characters against the 50 to 60 heuristic. This is not a gate.
- **Pronouns.** The hypothetical nurse is "she" throughout, and Our Take uses "I". Neutral wording would be safer.
- **Form 4852 paragraph.** A nurse manager rarely deals with it. Cut it or keep it, as you prefer.
- **"Resolve discrepancies before release"** and "year's worth of work" are mild office idiom.
- **Intro.** It still retells the full 36/48/24 scenario before the table.
- **Word count.** I estimate about 2,600 words against the 1,500 to 2,500 MOFU band. T23 says clarity wins, but a WARN is likely.
- **Attribution note.** It lacks the "AI-native nurse scheduling service" descriptor. The CTA box and bio carry it, which I take to satisfy T32.

## Separate from this verdict

**Hero founder review.** Still needed. I cannot see the render of `no-tax-overtime-pexels-7446988.webp`, its alt text, its size, or whether its image family is over-used.

**Release gates, none run by me:**
- `check-blog` and `check-links` (including the live `/blog/` target)
- `publish-gate` and inbound links from at least two live siblings
- `npm run test:scripts`
- the `grep "&lt;div"` build check
- recording the exact SHA-256 in the review files
- the founder's `draft: false` flip

## Checked and passing

- **Math.** 48 − 40 = 8, and 8 × $20 = $160. $60 splits into $40 and $20. $40 + $4 = $44, half is $22, 8 × $22 = $176, and $176 − $160 = $16. The 72-hour totals, six 12-hour shifts, and double time ($80 = $40 + $40, only $20 qualifies) all check out.
- **Honesty.** The scenario is conditional and labeled illustrative, with no customer claims.
- **Alignment.**
  - The title, excerpt, description and KTs agree with the body.
  - Excerpt and intro are distinct hooks.
  - The February 1, 2027 deadline and the 2026/2027 pay-year rule are consistent across the KTs, intro, FAQ and section 3.
- **Structure.**
  - KTs sit before the TOC, and the TOC is bulleted.
  - There is one Our Take, before What to Do, which has 5 items and then 4 FAQs.
  - There is one CTA box, and the pillar links are present in the note.
  - The date is today and `draft: true`.
- **Roles.** The nurse manager meets with payroll, and the DON is named in the FAQ.
