# FACT-CHECK.md

Article SHA-256: a62be0d882e68fb84fc63e074bc77c60b2408ce6a85b6ef28f8baa40237b1744

Process exit: 0

# Verdict: NEEDS-FIXES

The central arithmetic and most of the statute and DOL claims check out. I can't give a PASS because I couldn't read FS-2026-13, which the article leans on for Q10–18 and Q23. Several other claims also lack support in the sources I could read.

## Sources I could not read

- **FS-2026-13 PDF (Q10–18, 23): not readable.** WebFetch returned only compressed PDF binary and no question text. The IRS newsroom page for it (IR-2026-88, Aug 6, 2026) only links to the PDF and doesn't reproduce the questions. A web search returned summaries of the fact sheet. I didn't treat those as proof. Every claim the article attributes to Q11, 12, 15, 16, 17, 18 and 23 is therefore **unverified**, as are the question numbers themselves.
- **SHA-256 a62be0d8…1744: not verified.** I only had web tools, so I couldn't hash the text.
- **Method limit:** WebFetch answers through a small summarizing model, not raw page text. The quotes below come from that, so spot-check anything you plan to rely on.

## Verified

| Claim | Source and reference |
|---|---|
| Box 12 code TT reports qualified overtime. Only the "half" of time-and-a-half is reported in TT. | IRS W-2 instructions, Box 12 code TT: "Qualified overtime is compensation … required under section 7" and "only the 'half' portion … would be reported using code TT." |
| Employers must file Copy A with SSA and furnish Copies B, C and 2 by **Feb 1, 2027**. | W-2 instructions, deadline text |
| Overtime is generally subject to federal income tax withholding, Social Security and Medicare. | W-2 instructions, "Overtime compensation is generally subject to federal income tax withholding" and FICA |
| W-2 entries are based on wages paid in the calendar year. This supports the "paid in January 2027 goes on the 2027 W-2" statements. | W-2 instructions, "Calendar year basis" |
| Corrections use Form W-2c, and Box 12 corrections need both the code and the amount. | W-2 instructions, Form W-2c section |
| Overtime applies over 40 hours in a workweek at 1.5 times the regular rate. | 29 USC 207(a)(1) |
| The regular rate includes all remuneration, subject to the exclusions in 207(e). | 29 USC 207(e) |
| Premium pay under 207(e)(5)–(7) is creditable toward overtime due. | 29 USC 207(h) |
| 8-and-80 for hospitals needs a prior agreement and uses a 14-day period, with overtime over 8 hours a day and over 80 hours per period. | 29 USC 207(j); 29 CFR 778.601(a)–(c); DOL FS54 |
| Public agencies may give comp time instead of cash overtime. | 29 USC 207(o) |
| Shift differentials and nondiscretionary bonuses are in the regular rate. | DOL FS54 |
| Hourly RNs should get overtime. Exemption needs both a duties test and a salary basis. | DOL FS17N |
| Bona fide meal periods are not work time, and interrupted meals can be work time. | DOL FS53 |

## Math (all correct)

- **36/36:** no week is over 40, so 0 overtime hours and a $0 premium.
- **48/24:** 8 overtime hours × $20 = **$160**. Week 2 adds nothing.
- **$4 differential on all 48 hours:** regular rate = (48 × $44) / 48 = $44. The premium is 8 × $22 = **$176**. The shortfall from using $40 is $16. The 2026 and 2027 reporting split follows from the calendar-year rule.

## Items needing fixes or sourcing

1. **Q11, 12, 15, 16, 17, 18 and 23 are unverified.** This covers the double-time $20 example, the Q17 hospital-alternative statement, the Q18 comp-time reference, W-2c "promptly", and the Form 4852 statement. A search summary said Form 4852 can't be used to add unreported qualified overtime, which matches the article. That is not proof, and I couldn't confirm that Q23 says it.
2. **"Applies for tax years 2025 through 2028" has no support in the readable sources.** The W-2 instructions didn't surface it, so cite the statute or an IRS source.
3. **Comp time (Q18):** 207(o) confirms comp time exists for public agencies. The article only says "refer to Q18", so it never states when the premium is treated as paid. Q18 is unread, so I can't confirm the reference.
4. **"The same employee cannot be on both systems at once."** 29 CFR 778.601 doesn't expressly say this in the text I read. It does bar switching back and forth to cut overtime liability. Soften the sentence or find a source.
5. **Workweek averaging.** The article cites FS54 for "no averaging across a two-week period". The FS54 fetch said the page doesn't address averaging. 207(a)(1) supports the workweek rule, but the no-averaging point probably needs 29 CFR 778.104 or similar.
6. **"Include work in another department of the same hospital."** FS53 as fetched doesn't address this. It needs a different source or a softer statement.
7. **Internal link text** claims the nursing-overtime guide covers late handovers. FS53 doesn't address handovers. That's only a concern if the guide cites FS53 for it.
8. **Minor:** FS17N is revised September 2019 and shows a $684/week salary threshold. The article doesn't state a threshold, so no change is needed. Avoid adding one without a current source.

## What would let this reach PASS

Paste the text of FS-2026-13 Q10–18 and Q23, or give me a readable copy. I'd then re-check items 1 and 3, and the Q numbers.

Sources:
- [IRS W-2/W-3 instructions](https://www.irs.gov/instructions/iw2w3)
- [FS-2026-13 PDF (unreadable)](https://www.irs.gov/pub/taxpros/fs-2026-13.pdf)
- [IRS news release IR-2026-88](https://www.irs.gov/node/163431)
- [DOL FS54](https://www.dol.gov/agencies/whd/fact-sheets/54-healthcare-overtime)
- [DOL FS53](https://www.dol.gov/agencies/whd/fact-sheets/53-healthcare-hours-worked)
- [DOL FS17N](https://www.dol.gov/agencies/whd/fact-sheets/17n-overtime-nurses)
- [29 USC 207](https://www.law.cornell.edu/uscode/text/29/207)
- [29 CFR 778.601](https://www.law.cornell.edu/cfr/text/29/778.601)
