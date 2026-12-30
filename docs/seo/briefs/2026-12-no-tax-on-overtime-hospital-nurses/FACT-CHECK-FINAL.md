# FACT-CHECK-FINAL.md

Article SHA-256: a29af110066b5f12021ada7b83d8504fdec0074a0a4cfc2cb58875b077d2df00

Process exit: 0

# Verdict: NEEDS-FIXES

The article's substance is accurate against the supplied IRS text. Every FS-2026-13 reference it makes (Q11, 12, 16, 17, 18, 23) now checks out, and the arithmetic is correct. One factual misattribution (the "IRS" filing deadline) needs a wording fix. A few recommended edits and some residual proof gaps are listed below.

## Required fix

**1. Filing is with the SSA, not the IRS.**
- The Key Takeaways say "The IRS filing and employee delivery deadline is February 1, 2027."
- What to Do item 1 says "The IRS deadline for 2026 W-2s is February 1, 2027."
- W-2 instructions L455 set Feb 1, 2027 as the due date for filing with the SSA. L1100 sets the same date for furnishing statements to employees. The IRS issues the instructions but does not receive Copy A.
- Suggested wording: "The deadline to file with the SSA and furnish employee copies is February 1, 2027." The intro sentence already phrases this acceptably.

## Recommended edits (not factual errors)

- **Regular rate with a second job.** The two-jobs advice cites FS54, whose "Two Different Jobs" excerpt supports combining hours for the same employer. That excerpt also says the regular rate becomes a weighted average. Add a clause so the article's $40 assumption isn't read as holding across departments with different rates.
- **Workweek definition.** Cite FS-2026-13 Q13 (L202–205) directly instead of the FS54 link. Q13 is where the "168 hours, any day or hour set by the employer" wording lives.
- **Q23 scope.** A23 is framed around an employer unwilling or unable to issue a W-2c. Consider also citing Q22 (L352–354), under which the employee must request a W-2c. The current text is not wrong.
- **8-and-80 switching sentence.** FS54 (supplied) says an employer can use both systems for different employees but "cannot use both for a single individual employee." Citing FS54 there is firmer than relying on 778.601 alone.

## Source mapping

| Article claim | Source |
|---|---|
| Code TT is in Box 12. Only the "half" is reported. Overtime stays subject to income tax withholding, Social Security and Medicare. | W-2 instructions L425–427, L1435–1436; Q1 L61–64 |
| Applies to tax years 2025 through 2028 | 26 USC 225(g) (nothing for years beginning after 12/31/2028); effective date note (after 12/31/2024); W-2 instructions L424. Prior item 2 is resolved. |
| $12,500 / $25,000 cap. Reduction above the MAGI thresholds | Q2 L66–69; §225(b) |
| Employer reports the full amount paid, even above the cap | Q10 L168–174 |
| Reporting starts in 2026 | Q10 L166–167 |
| Overtime in 2026 W-2 is based on wages paid in the calendar year. A January 2027 payment goes on the 2027 W-2. | W-2 instructions L1132. Q3 and Q18 apply the same "paid" principle. |
| Workweek is fixed. No averaging across two weeks. | Q13 L202–205; 29 CFR 778.104 (L10 shows 30/50 hours still produces overtime) |
| Per-workweek formula: hours over 40 × ½ × regular rate | Q12 L183–188 |
| Creditable premiums count only to the extent credited | Q12 L189–191 |
| Double time: only the amount minimally required qualifies | Q16 L237–239. Its example ($20 rate, $10 required) scales to the article's $40 / $20. |
| Non-FLSA daily, weekend and bonus premiums not eligible | Q1 L59; Q16 L228–236 |
| Regular rate includes shift differentials and bonuses | Q15 L218–223; FS54 (attendance bonus included: $1,444 ÷ 112 = $12.89; $1 differential included: $408 ÷ 48 = $8.50) |
| 8-and-80 needs a prior agreement, uses a 14-day period, and pays after 8 hours a day or 80 hours per period | FS54 supplied text |
| 8-and-80 premium actually paid is used. Do not recompute on a 40-hour basis. | Q17 L256–265 |
| Public employers' comp time is addressed in the IRS guidance | Q18 L273–283. A18 says qualified overtime is paid when comp time is taken or cashed out, not when earned. The article only points to this and does not misstate it. |
| Two jobs: hours combine | FS54 "Two Different Jobs" (nurses' aide plus receptionist: 40 + 16 = 56 hours) |
| W-2c required for errors, given to the employee promptly | Q11 L177–180 ("as soon as possible"; "promptly" is a fair paraphrase) |
| Form 4852 cannot be used | Q23 L380–385 (§225(a), 6051(a)(19)) |
| Exempt DON gets no qualifying overtime | Q1 L56–60 (only FLSA-required overtime qualifies); FS17N, verified previously (duties plus salary basis) |

## Arithmetic (all correct)

- **36/36:** no week is over 40, so 0 overtime hours and a $0 premium.
- **48/24:** 8 overtime hours × ($40 ÷ 2 = $20) = **$160**.
- **Shift counts:** 3 × 12 = 36; 4 × 12 = 48; 2 × 12 = 24; 6 shifts in both columns; 72 total hours in both.
- **Double time:** $40 × 2 = $80, of which $40 is straight time and $40 is the extra. Required premium is $20, so $20 qualifies.
- **$4 night differential on all 48 hours:** regular rate $44; half is $22; 8 × $22 = **$176**. Underpayment of $176 − $160 = **$16**. Paid in 2026 the week totals $176. If paid in January 2027, the $16 goes on the 2027 W-2.

## Genuine missing proof

- **SHA-256 (a29af110…df00):** I can't verify this, because I can't hash text without tools. I reviewed the pasted text only and can't confirm it matches that hash. The prior report's hash (a62be0d8…) belongs to a different draft.
- **Not in the supplied text, relied on from the prior review:** 29 USC 207, 29 CFR 778.601, FS53 and FS17N. The prior review's own item 4 said 778.601 doesn't expressly bar one employee from using both systems. It only supports the "no switching back and forth to reduce overtime" statement. That sentence rests on the prior review alone. FS54 supports a related but different point, that both systems can't apply to one employee.
- **Truncated FS54 extract:** about 459 tokens are missing. The word "nondiscretionary" does not appear in the supplied FS54 text. The article's paraphrase ("bonuses that the employer promises for meeting conditions") is supported by the attendance-bonus example. The statutory exclusions come from 207(e), verified previously.
- **FS-2026-13 identifier:** the extract has no title line. The number comes from the URL and the prior IR-2026-88 reading. The August 6, 2026 dates are confirmed in the extract.
- **Extract gaps:** Q4–Q9, the end of Q18 (L289–344) and Q19–Q21 were not supplied. The article doesn't rely on them. The start of Q10's question line is also cut off, but A10 is complete.
- **Not verifiable from these sources:**
  - The internal guide `/blog/what-is-nursing-overtime`, and its claimed coverage of workweeks, interrupted meal breaks and late charting.
  - The author bio.
  - The SimpleScheduleAI service description.

Once the filing-deadline wording is fixed, I'd treat this as PASS, subject to the residual items above.
