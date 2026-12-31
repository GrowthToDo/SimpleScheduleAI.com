# Founder feedback themes: the themes-pass file

Every theme here came from founder feedback on a real post. **Process rule
(publish-pipeline.md phases 2 and 8): read the core list and every group whose
trigger applies before drafting, then read the draft against them before
flipping any post live, and fix what fails.** Judgment only; mechanical rules
live in check-blog.

**Keep this file short.** A theme is a rule plus a check, 60 words or fewer,
with the old theme numbers in its heading. The examples and the founder's own
words are in `docs/seo/founder-feedback-examples.md` under the same name: read
one there when a rule alone is unclear. At most 25 themes; both limits are
enforced by `scripts/tests/feedback-themes.test.mjs`. If new feedback duplicates
a theme, sharpen that theme instead of adding one.

**The way to keep it short is to move rules OUT, not to refuse new ones.**
Anything a script can decide belongs in `scripts/check-blog.mjs` and gets
deleted from here. Already moved: the banned-word list, undefined shorthand,
jargon without a plain-language gloss, the canonical "What to Do This Week"
heading, T21's system/web jargon rule, and a stated count that does not match
its list. When new founder feedback arrives, ask first whether a check can
decide it; only what needs a human eye lands here.

## Core: every post

**C1. Every sentence and figure earns its place for this title (was T1, T2).**
Each sentence, bullet and number answers the title's question for this reader. A
true, well-sourced side fact still fails. Key Takeaways are strictest: one point
per bullet. Check: for each Key Takeaway and each figure, say in one sentence
why this reader needs it here. If you cannot, cut it or move it.

**C2. The reader's words, not ours (was T4).**
Use what a DON says aloud, with the person in the sentence instead of an
abstract noun. Our product vocabulary ("rule problems", "short rest", "unit
qualifications") and study terms are jargon too: say what happened. Check: read each abstract
noun and product term and ask whether a nurse manager would say it about her
week.

**C3. Simple sentences (was T5).**
One fact the reader must keep per sentence. Name things plainly, not with a noun
to decode ("the draw") or a metaphor or office idiom ("close the ticket"). Check:
treat every check-blog 35-word warning as real; only a verbatim quote earns a
pass. Split any sentence that needs two reads.

**C4. Name the thing every time (was T16, T18 second half).**
Every claim-bearing noun, opening pronoun and process verb says of what, to
what or for what ("asks for safe harbor", not "asks"). When a post covers two
things of one kind, every mention says which one. Check: read every "this",
"these", "they", "ask", "request" and "deadline" and confirm its sentence names
the thing.

**C5. Say the part the reader would have to rebuild (was T22, T28, T29).**
Spell out a rule's exception (which cases are excluded, which still count), the
alternative a benefit beats ("close to home" compared with what), and the step
behind a "so" (with both numbers and how they compare, when it rests on numbers). Check: read every "works
both ways", every comparative and every "so", and confirm the reader supplies
nothing.

**C6. Answer a yes/no question with a whole sentence (was T27).**
Name who the answer is about first, then what happens to them, and replace legal
labels ("exempt") with what they mean ("not paid overtime"). Check: an answer
that opens "Not for", "Only if" or "Yes, when" and then adds an "if" clause
fails.

**C7. Units and counts the reader can check (was T3).**
When two figures with different units share a paragraph, name each unit in its
sentence. A promised count of conditions, steps, rules or exceptions must be
countable on one read: a numbered list for three or more, never two conditions
joined in one sentence. Check: count each promised list by eye.

**C8. One fact, one figure, across the whole site (was T10).**
A load-bearing figure says the same thing in every post that uses it. Check:
grep the corpus for each one and reconcile any difference before publishing.

**C9. Product claims match the capability inventory, in both directions (was T20, T24, T26).**
Say what the inventory supports, no more, no less. Never set a reader test we would fail, or a self-check only buying software passes. Check: confirm each limitation we state is true; read each how-to beside the product section (would a reader think we do it?); answer every checklist or vendor question about ourselves, saying no or partly where true.

**C10. Educational posts: where we appear and what we say (was T6).**
"Remove product claims" means the self-serve app (product mode: /product, the
per-user price, app features sold as software). It does NOT mean the service.
Keep the one "How SimpleScheduleAI ..." section near the end, in service-mode
wording, and the standard CTA. The opening names neither us nor a competitor.
Check: ask before removing more than was named.

**C11. Headings are real searches, and they get answered (was T7, T11).**
Each H2 is a query someone would type; a vague "it" or "this" fails. A question
heading is answered, not followed by a blunt declarative. Check: read the H2s
alone, then the first sentence under each.

**C12. Summaries match the body, and are read last (was T25, excerpt parts of T2 and T4).**
Excerpts take one step: answer the title, say who stops doing what and what the others do when roles change, and leave roster assumptions for the body. Check: after the final edit, read excerpt, Key Takeaways, FAQ and Our Take against the body; none may contradict it or drop what matters most, and each figure explains itself in its sentence.

**C13. Match live posts of the same type (was T9, T15).**
Same sections, the same kind of content in each, and a similar number of
internal links; passing the required-hub gate is not the same as being well
linked. Check: before drafting, diff against two or three live same-type posts;
before shipping, count unique `/blog/` links here and in them.

**C14. Links: named, at first mention, on the right words (was T8, T13, T14).**
Link inline, never bracketed numbers. Link each named source at first mention, Key Takeaways included, on words naming its subject, in a sentence saying what the page gives the reader; never a bare "See [page].". A link-only approval links existing words and changes no sentence; with no honest anchor, ask before changing copy. Check: run step 3 of the pass.

**C15. Dates are honest (was T12).**
No future placeholders, and update dates move only for substantive updates.
Landscape claims ("no federal law requires", "the only vendor that") carry a
date qualifier. Check: each qualifier is written as a month, not a timestamp.

**C16. At a small hospital, name every role that can do the job (was T31).**
Scheduling, callouts and staffing calls can sit with the nurse manager, the DON
or another designated employee. Check: no sentence treats one role as the only
one, unless a source or the founder names that role on purpose.

## Groups: read only when the trigger applies

**Worked numbers.** Applies when the post works out any number, even one in a
prose sentence, or has a table of derived numbers.

**W1. A worked example the reader can track (was T30, the choices part of T4).**
Numbered steps, one number per step, every starting value stated, every formula number named with what one unit covers, and a total as the sum of its named parts. Where units do it differently, offer the choices, not our arithmetic as fact; say yearly counts as weekends ("one weekend in three"). Check: rebuild each total from the page alone.

**W2. Finish every worked number (was T33).**
Name the object of every "counts", compare cases in one table with the same
columns, and keep one term and one unit per number. A table already showing 8 x
$20 = $160 does not need numbered steps repeating it; cut the steps. Check: the
reader can say where each amount goes and what it does at the end.

**W4. Every derived number shows its working and its source (was the worked-example and table parts of T4).**
Any number we work out, even one in a prose sentence, shows its steps where it appears, and every claimed reaction gives its reason. In a table, the working goes in a "how it is worked out" column, with a line saying which rows are the source's and which are ours. Check: point to the step behind each derived number.

**Tables.** Applies when the post has a table.

**W3. Table cells stand alone and differ visibly (was T17).**
Tables are scanned, so each cell must make sense read alone. Check: read the
distinguishing column top to bottom; if two rows say the same thing, put the
real difference in the cell. Then read each cell cold: "the same X", "as above"
and every backward reference fail.

**Comparisons.** Applies when the post compares vendors or products.

**V1. SimpleScheduleAI in third person; every advantage answers this post's buying question (was T18 first half, T19).**
The product is a subject like any other vendor, not "we" or "ours"; author
"we", reviewer quotes and Our Take are fine. The sentence introducing it still
says "nurse scheduling software". Check: name the buying question each
advantage bullet answers, and cut the ones that answer none.

**Research and policy.** Applies when the post reports a study or explains a
law or policy.

**R1. No study or statute vocabulary in the body (was the research part of T4).**
Leave out study designs, confidence intervals, "comparison" groups and statute
terms of art ("expansion adults"). Say once, plainly, who was compared with
whom, and what each number means for one hospital or county. Check: every
count names its noun ("3 of the 14 closed hospitals").

**Legal, tax, Newsroom and rule comparisons.** Applies to a Newsroom article, a
post on tax or legal rules, or any post that sets two rules with similar outcomes
side by side (a hospital policy beside a law, say).

**L1. Name the rule in the heading when two rules produce similar outcomes (was T32).**
The heading names the legal arrangement, not a shared threshold. Keep each
condition next to its example, and name the responsible role in every
instruction. Check: each tax or legal detail is tied to the exact source that
supports it.

## How to run the pass

1. Decide the groups first, and note in the review which triggers apply and
   which do not.
2. Read the draft once per core theme and once per applying group's theme.
3. Two checks are mechanical enough to run as commands, and both have been
   missed by eye. Links (C13, C14): list every named source and confirm a
   first-mention link; count unique `/blog/` links against two live same-type
   siblings. Table cells (W3): read the distinguishing column top to bottom,
   then each cell in isolation.
4. **Clarity outranks the word band (was T23).** The check-blog word range is a
   warning, never a target. If trimming would remove an explanation, a defined
   term or worked numbers, keep the writing, let the post run long, and say so at
   handover. Cut whole sections that do not earn their place, never the words
   that tell a reader what you are talking about.
5. Note in the publish commit that the themes pass ran and which groups applied.
   When new founder feedback arrives, sharpen or add a theme the same session,
   and put the example in the examples file.
