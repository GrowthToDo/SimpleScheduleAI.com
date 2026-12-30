# PROOFREAD-RELEASE.md

Article SHA-256: 3a016aba16a7394d582f7504987a33337e6b00ecbd7d784c83de5b928a251cd6

Process exit: 0

# Verdict: READY

I read the draft inline. I did not open the external sources or run the hash, so the claims below that depend on them are marked unverified.

## Prior must-fix items

| # | Item | Status |
|---|---|---|
| 1 | Meta description and H2 overclaim | Resolved. The H2 and TOC now read "Why Can a Callout Change a Nurse's Overtime When Total Hours Stay the Same?" and the description no longer says $0 or $160. |
| 2 | Title absolute | Resolved. The title is now framed as "The 'No Tax on Overtime' Deduction… What to Check Before the 2026 W-2", and the body states the withholding and payroll-tax limits. |
| 3 | Excerpt says "overtime reported" | Resolved. It now says "overtime premium", and the duplicate W-2 definition is gone. |
| 4 | Missing $80 to $20 step | Resolved. It shows $40 ordinary pay plus $40 extra, with only $20 qualifying. |
| 5 | Vague extra-payment section | Resolved. It leads with the answer, and a 36-hour bonus example is added. |
| 6 | Wall of text in the regular-rate section | Resolved. It is now numbered steps with the $176 − $160 = $16 subtraction shown, and the 2026/2027 timing has its own sentence. |
| 7 | Unsourced tax-year claim | Resolved. It links 26 U.S.C. §225, and the caps and phase-out are named in the next section. |
| 8 | Comp-time and 40-hour assumption | Resolved. The comp-time passage is plain-language, and the 40-hour assumption is stated in the 8-and-80 section. |
| 9 | Table without working | Resolved. The cells show 48 − 40 and 8 × $20, and a numbered derivation follows. |
| 10 | Invented ending concept | Resolved. Our Take now ends on repeating the full year-end check each January, which matches what the post proposes. |
| 11 | "Ask payroll" repetition | Largely resolved. See advisory items. |

## Fresh checks

- **Arithmetic:** correct throughout.
  - 48 + 24 = 72, and 48 − 40 = 8.
  - 8 × $20 = $160, and $44 ÷ 2 = $22.
  - 8 × $22 = $176, and $176 − $160 = $16.
  - The $60, $40 and $20 split is right.
- **Law and tax facts:** consistent with my knowledge.
  - The deduction years 2025 to 2028 and the $12,500 and $25,000 caps are correct.
  - Overtime remains subject to withholding and payroll taxes.
  - The 8-and-80 system requires a prior agreement.
- **Internal consistency:** the title, excerpt, key takeaways, headings, TOC and FAQ agree with the body. The Q1 "No" answer is consistent with the premium-only framing.
- **Structure:** key takeaways, TOC, Our Take, What to Do (5 items), FAQ (4), Sources and CTA are all present. The body has no vendor pitch, and the attribution note says the service does not prepare W-2s or give tax advice.
- **KT5 and the deadline:** the key takeaway and What to Do item 1 now separate the February 1, 2027 filing deadline from the hospital's internal review date.

## Not verified

- The SHA-256 of the file. I can't confirm the hash `3a016aba…cd6` from inside this review, so treat it as the parent's measurement.
- The IRS FS-2026-13 question numbers (11, 12, 16, 17, 23) and what each says.
- The IRS W-2 instruction details, including the TT code and the February 1, 2027 date.
- That `/blog/what-is-nursing-overtime` is live and covers meal breaks and charting.

## Advisory only, not blocking

- "Ask payroll" and "payroll should" still recur many times. Merging a couple would read better.
- "Exempt" in What to Do item 2 has no plain-language gloss there. The FAQ defines it.
- "Some holiday or weekend premiums may also be applied toward required overtime" is a little abstract. A one-line example would help.
- The hypothetical nurse and director are "she" and "her". "The nurse" or "they" would be more neutral.
- The table classes lack the siblings' `not-prose` and `text-xs sm:text-sm`, so check the render for scroll behavior.
- There is only one `/blog/` link. A link to the training-overtime article would be natural.

No unresolved material clarity, accuracy or structure issues.
