# FACT-CHECK-LIVE-FINAL.md

Article SHA-256 (measured by orchestration): `8a323e7b5eed4fa764b2c8f8b4473403acf26974b0c602280a97873334402685`

Process exit: 0

# Fact-check: revised article (revision `8a323e7b…2685`)

**Verdict: PASS** on the content as checked against the evidence below, with three non-blocking wording notes.

**Limits of this check**
- I did not open any IRS, DOL or statute text myself. "Fresh" below means the 30 Dec source checks you reported. "Prior" means the earlier source map and fact-check reports. I compared the article text to both.
- I did not compute or verify the SHA-256 hash. The article exists to me only as pasted text, and the earlier reports cite different hashes.

## Changed claims

| Claim in revision | Evidence | Result |
|---|---|---|
| Payroll must file W-2s with the SSA and furnish employee copies by Feb 1, 2027 (takeaways, intro, What to Do #1) | **Fresh:** W-2 instructions L454–455 and L761–762 | Supported. This also fixes the earlier "IRS filing deadline" misattribution. |
| Payroll reports the full qualifying premium paid during the year, in Box 12 TT, starting with 2026 | **Fresh:** Q10 L166–174 (total qualifying compensation paid is reported even above the cap) | Supported. |
| Cap is $12,500 individual or $25,000 joint | **Fresh:** Q2 L66–69 | Supported. |
| Phaseout starts above $150,000 MAGI ($300,000 joint) | **Fresh:** Q2 | Supported. |
| Overtime stays subject to income tax withholding, Social Security and Medicare | **Prior:** W-2 instructions L1435–1436 | Supported, not re-read. |
| Holiday premium at time and a half or more can count toward overtime owed that week. Only the portion covering required overtime counts. | **Fresh:** 29 USC 207(e)(6) (holiday premium of at least 1.5× the good-faith rate for like non-overtime work); 207(h)(2) (credit toward overtime required under the section); Q12 L189–191 (credited only to the extent used) | Supported. The $20-covers-$20 example is consistent with the statute and Q12. |
| Q17: valid alternative-system employees can qualify, and the premium actually paid under 8 and 80 is what counts | **Prior only:** source map for Q17 | Supported by prior evidence, not freshly confirmed. See note 2. |
| "Moving one shift into week one created eight overtime hours" | Worked math below | Correct. One 12-hour shift moves from week 2 to week 1, and 36 + 12 = 48. |
| December wages paid in January go on the 2027 W-2 | **Fresh:** W-2 instructions L1132 | Supported. |
| "Our Take" closing sentence | Opinion | No factual claim to check. |

## Recomputed arithmetic

- **Shifts and hours:** week 1 is 3 → 4 shifts and 36 → 48 hours. Week 2 is 3 → 2 shifts and 36 → 24 hours. Total is 72 hours in both columns, with 6 shifts in both.
- **Schedule column:** no week is over 40, so 0 overtime hours and **$0**.
- **Actual column:** 48 − 40 = 8 hours. The extra half of $40 is $20, and 8 × $20 = **$160**. Week 2 adds nothing.
- **Double time:** $40 × 2 = $80, which is $40 straight plus $40 extra. The statute requires only $20 extra, so **$20** qualifies.
- **Night differential:** $40 + $4 = $44. Half is $22, and 8 × $22 = **$176**. The shortfall is $176 − $160 = **$16**.
- **Timing:** paid in 2026, the week totals $176. If the $16 is paid in January 2027, it goes on the 2027 W-2.
- **Holiday example:** at a $40 rate, the time-and-a-half premium is $20 per hour. If it covers $20 of required overtime, $20 counts, consistent with Q12.

All figures match the article.

## Non-blocking notes

1. **Cap attribution.** "The IRS guidance caps the deduction" is loose. The cap and phaseout come from 26 USC 225, and the IRS guidance restates them. Consider "Under the deduction rules, as the IRS guidance explains, the cap is…".
2. **Q17 wording.** "The federal overtime premium the hospital actually paid under 8 and 80" would be tighter as "the required premium actually paid". That keeps it in line with Q16 and Q12, so extra pay above the legal requirement isn't implied to count. This claim rests on prior evidence only.
3. **"Only one system at a time."** The earlier reports flagged that "at a time" implies switching is allowed. FS54 says the employer "cannot use both for a single individual employee". The revision leaves this unchanged. Dropping "at a time" would be cleaner.

## Residual gaps (unchanged)

- 29 CFR 778.601, FS53 and FS17N were not re-read and rest on earlier reviews.
- The internal guide link, the author bio and the SimpleScheduleAI description can't be verified from these sources.
- The FS-2026-13 extract gaps (Q4–Q9, Q18 end, Q19–Q21) remain. The article doesn't rely on them.

