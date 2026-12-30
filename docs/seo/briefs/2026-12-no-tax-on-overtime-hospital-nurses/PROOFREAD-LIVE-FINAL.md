# PROOFREAD-LIVE-FINAL.md

Article SHA-256 (measured by orchestration): `8a323e7b5eed4fa764b2c8f8b4473403acf26974b0c602280a97873334402685`

Process exit: 0

# Verdict: NEEDS FIXES

Three clarity problems should be fixed before publishing. None is a factual error. All three are the "reader needs a second pass" defect the checklist and T16 target. One of them sits in approved change 4, and a second is in approved change 2.

**What I could not check.** I only have the pasted text, with no repo, no sibling posts, and no scripts run.
- `check-blog`, `check-links` and `test:scripts` were not run, so treat their results as unknown.
- No canonical siblings were supplied, so the structural diff is not done.
- I did not verify the SHA-256.
- I did not open the IRS or DOL sources, so the Q10 to Q23 pin-cites and the W-2 instruction claims are unverified.

## Blocking (clarity)

1. **Holiday paragraph: "counts" has no object** (approved change 4). The text reads: "can count toward the overtime owed that week. If $20 of it covers $20 of required federal overtime, that $20 counts. Extra pay beyond the federal requirement does not."
   - In the first sentence it counts toward the overtime owed. In the second, "that $20 counts" could mean toward overtime owed or toward the deduction. The section heading asks about the deduction.
   - Name it: "counts toward the deduction" and "does not count toward the deduction".
   - "$20 of it" is also unanchored. No holiday shift, rate or hours are stated, and the $20 only matches the earlier $40 rate by coincidence (T30, T16).
   - The tax claim ("that $20 counts") links only to 29 U.S.C. §207, which supports the FLSA crediting, not the IRS treatment. T32 asks for tax details to be tied to the supporting source. Confirm FS-2026-13 supports it and cite that.
2. **"the same nurse" is now ambiguous.** The text is "Suppose the same nurse earns $40 an hour plus $4 extra for nights… all 48 hours in week one."
   - The new holiday paragraph, plus the 36-hour bonus nurse before it, puts two other hypotheticals between this sentence and the 48-hour nurse.
   - A reader will take "the same nurse" as the 36-hour nurse, which contradicts "48 hours".
   - Say "the nurse in the callout example".
3. **"It shrinks above $150,000 in modified adjusted gross income"** (approved change 2).
   - The previous sentence's subject is "The IRS guidance", so "It" reads as the guidance. The deduction is not named.
   - The edit also dropped the plain-language gloss for "modified adjusted gross income". Re-run `check-blog`, since the jargon-gloss check may now fail.
   - Fix: "The deduction shrinks above $150,000 of income (…)", with a short gloss for the income measure.

## Approved changes

| # | Change | Result |
|---|---|---|
| 1 | KT: "Payroll must file the W-2s… by February 1, 2027" | Pass. It names the role and matches the intro and What to Do. February 1 is correct because January 31, 2027 is a Sunday. |
| 2 | W-2 reporting and cap paragraph | Fix: see blocking item 3. The paragraph is shorter and the reporting role is clearer. |
| 3 | "Moving one shift into week one created eight overtime hours…" | Pass. It now matches the table (3 to 4 shifts, 36 to 48 hours) and fixes the earlier "callout created" misattribution. |
| 4 | Holiday premium split into its own paragraph | Fix: see blocking items 1 and 2. |
| 5 | Q17 8-and-80 wording | Pass. It says what counts (the premium actually paid under 8 and 80), and the next sentence consistently says not to recalculate. |
| 6 | Our Take closing | Pass. It ends on a concrete benefit (T32), about 58 words, and sits just before What to Do. |

## Should fix (not blockers)

- **KT6 and its first sentence have no actor.** "Check worked hours with payroll" does not say who checks. T32 wants the role named in every takeaway, so say "The nurse manager checks…".
- **Internal links (T15).** There is one `/blog/` link (`what-is-nursing-overtime`). Compare against live siblings, which typically carry several.
- **`/blog/` vs `/articles/`.** The internal link uses `/blog/` but the canonical is `/articles/…` and the file is in `src/data/article/`. Confirm the link resolves and `check-blog` canonical-matches-slug passes.
- **"extra daily pay under hospital policy"** is abstract (T5a). Plain version: extra pay for hours over eight in a day under hospital policy.
- **KT1 says "label TT"**, while the body and FAQ say "code TT". Use "code" throughout.
- **Opener of the "extra shift pay" section.** It says pay counts "only if federal law requires that part". The holiday case is creditable toward required overtime rather than required itself. This reconciles once blocking item 1 is fixed.

## Optional style

- The excerpt uses "overtime premium" unexplained (T2).
- The workweek link points to the IRS fact sheet. A DOL or 29 CFR source would be a more natural destination (T14).
- Table: there are no explicit per-column widths, which is a WARN. A person should confirm the render.
- The section 5 dispute list item 3 flips from "give payroll" to "Ask payroll".
- Length is probably around 2,500 or more words against a MOFU band of 1,500 to 2,500. Clarity outranks the band (T23), so say so in the handover.

## Passes

- **Body vs summary agreement:** KTs, FAQ and Our Take agree with the body after the edits (T25).
- **Worked math:** the $160 and $176/$16 arithmetic is correct and labeled illustrative, with every starting value stated.
- **Excerpt and links:** the excerpt is distinct from the intro. No tracking parameters, bracketed reference numbers or em dashes are visible. TOC anchors match the H2s.
- **Scope and CTA:** the vendor-neutral body is consistent with T32. The AI-native descriptor is preserved. There is one CTA box with a book-a-call link, and all three pillar links plus `/how-it-works` are present.

