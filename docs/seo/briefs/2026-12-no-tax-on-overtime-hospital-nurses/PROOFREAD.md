# PROOFREAD.md

Article SHA-256: a62be0d882e68fb84fc63e074bc77c60b2408ce6a85b6ef28f8baa40237b1744

Process exit: 0

# Proofread verdict: NEEDS-FIXES

The arithmetic is right, the tone is vendor-neutral, and the structure matches the three live posts. Several judgment items still fail, though. Two of them are in the title and meta description, and most of the rest are in the sections that explain which extra payments qualify.

**Hash: not verified.** I only had read tools, so I couldn't run `shasum -a 256`. The prompt hash `a62be0d8…1744` is 64 hex characters, but I can't confirm the file I read matches it. The file is untracked in git status, so there is no committed copy to compare against either. Run `shasum -a 256 src/data/article/no-tax-on-overtime-hospital-nurses.md` before treating this verdict as bound to that revision.

**Not verified, because I only read the named files.** I didn't open the IRS fact sheet, the IRS W-2 instructions or `/blog/what-is-nursing-overtime`. So I can't confirm:
- the FS-2026-13 question numbers (11, 12, 15 to 18, 23) or what each says;
- the claim at line 54 about withholding and payroll taxes;
- the February 1, 2027 date;
- the claim at line 94 that the linked guide covers interrupted meal breaks and late handovers.

`check-links` and the manifest gate should cover these.

## Must fix

1. **The meta description and H2 overclaim.**
   - Line 19 says "the same 72 nurse hours can report $0 or $160". The H2 at line 58 and its TOC entry at line 33 ask why "the same 72 hours produce different overtime amounts".
   - Only the actual-hours column is what she worked. $0 comes from a schedule payroll should never use, and line 92 says so. A reader would conclude a W-2 can legitimately show $0 or $160.
   - The H2 also fails the standalone-query test, because "the same 72 hours" has no antecedent outside the post.
   - Suggested H2: "Why Can a Callout Change a Nurse's Overtime When Her Total Hours Stay the Same?" Reword the description to match.

2. **The title overclaims.**
   - "No Tax on Overtime for Hospital Nurses" (line 5) is a flat absolute that the body walks back. Line 54 says overtime stays subject to withholding, Social Security and Medicare. Line 50 says the deduction is "subject to eligibility and limits", and line 56 says it doesn't tell the manager what a nurse saves.
   - Because the phrase is the search term, I'd keep it but frame it, for example "The 'No Tax on Overtime' Deduction: What Hospital Nurse Managers Should Check Before the 2026 W-2".

3. **The excerpt says "overtime reported" where the body says premium.**
   - Line 7 says the W-2 reports "the overtime". Per KT2 and line 52, only the extra half-rate premium goes in code TT.
   - The excerpt also defines the W-2 for a third time (KT1 line 24 and intro line 40 do the same). Cut the definition from the excerpt and say "the overtime premium".

4. **Line 100: the $80 to $20 step is missing (T30).**
   - "Even if the hospital pays $80" jumps straight to $20. Show that $80 is the $40 ordinary rate plus $40 extra, and that only $20 of the extra qualifies.

5. **Line 102 compresses an exception and uses vague wording (T22, T32, T16).**
   - "Certain extra payments", "count toward the overtime premium the hospital owes" and "Only that part can qualify" give no example of which payments or why.
   - Add one concrete case with numbers, or cut the sentence. T32 says to explain what the payment counts toward.
   - The H2 at line 96 is a yes/no question. Its opening (line 98, "Payroll has to determine whether…") doesn't answer it. Lead with the answer: only the part federal law requires counts, and a bonus alone usually doesn't.

6. **Line 104 is a wall of text (T30, T5).**
   - It runs about ten sentences and mixes the regular-rate rule, the $44, $22 and $176 steps, the $16 shortfall and the year-timing rule.
   - Rewrite it as numbered steps, with the $176 − $160 = $16 subtraction shown. Move the 2026/2027 timing to its own sentence.

7. **The tax-year claim at line 50 has no source.**
   - "Tax years 2025 through 2028, subject to eligibility and limits" has no link. The only link in the sentence is the FLSA statute, which doesn't support it.
   - Link the IRS fact sheet at first mention (it's currently first linked at line 52). Also name what "limits" means, or drop it.

8. **Line 114 sends the reader elsewhere without saying why.**
   - "Public hospital districts that lawfully provide compensatory time… should also refer to Question 18 for when the premium is treated as paid" leaves "compensatory time" and "treated as paid" undefined. It also tells the reader to go read a document.
   - Explain it in one plain sentence or cut it.
   - The last sentence of that paragraph ("Ask payroll how the alternative arrangements apply") repeats the paragraph's own first instruction.
   - The 40-hour-system assumption appears only at line 114. It belongs in the assumptions at line 62.

9. **The table has derived numbers with no working in it (T30, T17).**
   - Lines 79 and 80 show 0 and 8 overtime hours and $0 and $160. The $40 rate, the $20 per hour and the "× 8" are only in the list below.
   - The rural sibling puts the arithmetic in its cells. Add rows or a "how it is worked out" column.
   - The table classes (line 65) lack the sibling's `not-prose`, `text-xs sm:text-sm` and column widths, so check the render for a scrollbar.

10. **The Our Take ending is an invented concept (line 135).**
    - "Without rebuilding the entire year's schedule every January" doesn't describe anything the post proposes. The year-end check is of worked hours, not schedules. Cut or rewrite it.

11. **"Ask payroll" is repeated too often.**
    - It appears about seven times (lines 102, 114 twice, 118, 126, 141 and 158), plus a near-miss at 143. Checklist item: no phrase repeated 3+ times. Vary it or merge the instances.

## Should fix

- **KT5 (line 28) conflates two dates.** It says to review "before the February 1, 2027 deadline". The IRS date is for filing and furnishing. The body (lines 118 and 140) says to review before payroll finalizes, on the hospital's earlier internal date. Say that.
- **Line 44 gives no reason.** The nurse "gives up one of her shifts in week two" with no stated reason (T4: every claimed reaction carries its reason). Add "so her total hours don't rise".
- **Lines 56 and 40 add little (T1).** "The deduction does not lower the amount the hospital owes the nurse" corrects a misreading no one would make. "among other information" is filler.
- **Lines 129 to 131 (Form 4852) may not earn their place.** A nurse manager rarely deals with substitute W-2s. Cut unless it's needed.
- **FAQ Q2 (line 154) fails T27.** It opens on a conditional ("A director of nursing who meets the federal exemption tests…") and never says yes or no. It also uses "exempt" without the plain meaning, "not paid overtime". WTD item 2 (line 141) uses "exempt" the same way.
- **"Reconcile" in the H2 at line 116 is office language (T4).** A nurse manager says "compare" or "check". The same applies to the TOC entry at line 36.
- **The same example is retold too many times.** The 36/36 versus 48/24 callout scenario appears in the excerpt, KT3, intro (line 44), table, steps, and line 92 ("The published schedule showed zero overtime…"). Cut the first sentence of line 92 and shorten the intro.
- **Hyphenation is inconsistent.** "8 and 80" is used in the H2, the TOC and the WTD, but "8-and-80" at line 110.
- **Two gaps against the siblings (T15).** Only one `/blog/` link, `/blog/what-is-nursing-overtime`. The siblings carry one to three `/blog/` links, and the rural sibling also links `/articles/`. Linking `/articles/rural-obstetrics-readiness-act-nurse-training`, the overtime-on-training piece, would be natural. Confirm that the `/blog/` target is live and not a draft.
- **The attribution note (line 171) says what we write about, not what we are.** The siblings say "We build…". T32 wants the descriptor "AI-native nurse scheduling service" preserved. It's in the CTA and bio but not the note. The CTA at line 175 also says "small Texas hospitals" where the rest of the site says Texas Critical Access Hospitals. Align the wording.
- **Pronouns.** The hypothetical nurse is "she" and "her" throughout (lines 7, 40, 44, 131), then "their" at line 54. This is low priority, but "the nurse" or "they" would be consistent and neutral.

## Checked and passing

- **Arithmetic.**
  - Weeks of 48 and 24 hours total 72, and six shifts of 12 hours total 72.
  - 48 − 40 = 8, and 8 × $20 = $160.
  - $44 ÷ 2 = $22, 8 × $22 = $176, and $176 − $160 = $16.
  - The $60, $40 and $20 split at line 52 is right.
  - Assumptions are stated, labeled illustrative, and none is presented as a customer result.
- **No sales pitch.** The body is vendor-neutral, the note says the service doesn't prepare W-2s or give tax advice, and there is no "How SimpleScheduleAI helps" section. That matches the Newsroom skill and the live siblings.
- **Structure.** Key Takeaways come before the TOC. There is one Our Take of about 75 words, before What to Do. What to Do has 5 numbered items. The FAQ has 4 Q&As. The Sources section is numbered. The CTA follows the standard pattern. One CTA box. It is not an anecdote presented as fact.
- **Counts.** The "four things" list at lines 122 to 127 has four items, and the callout exceptions in Our Take list four. Title, excerpt and KTs otherwise match the body. Date is today's, and `draft: true`.
- **Roles (T31).** The nurse manager and director of nursing are both named, and the nurse manager meets with payroll.

Don't treat any prior review's "READY" as covering these items. Item 1 (meta description and H2) and items 4 to 6 are the ones most likely to have been missed by a mechanical pass.
