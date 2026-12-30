# Founder feedback themes — the final-check file

Every theme here came from founder feedback on a real post. **Process rule
(publish-pipeline.md phases 2 and 8): read this list before drafting, then read
the draft against it before flipping any post live, and fix what fails.**
Judgment only; mechanical rules live in check-blog.

**Keep this file short.** It has to be read in full, in one pass, on every
publish. A theme is one line of rule plus one line of check, with the example in
parentheses. If a new theme duplicates an existing one, sharpen the existing one
instead of adding. If the list ever exceeds ~25 themes, merge the weakest rather
than letting it grow, because an unread checklist catches nothing.

**The way to keep it short is to move rules OUT, not to refuse new ones.**
Anything a script can decide belongs in `scripts/check-blog.mjs` and gets deleted
from here. Already moved: the banned-word list, undefined shorthand, jargon
without a plain-language gloss, the canonical "What to Do This Week" heading, and
T21's system/web jargon rule (retired 2026-08-31, now a mechanical check). This
file is for judgment only. When new founder feedback arrives, ask first whether a
check can decide it; only what needs a human eye lands here.

## Facts and takeaways

**T1. Key Takeaways answer the title's question, nothing else.**
Every sentence must earn its place: ask what the reader loses if it is cut.
If the answer is nothing, cut it. Key Takeaways are strictest: one point per
bullet, every sentence supports that point. A true, well-sourced side fact still
fails. (A BLS wage bullet in a "what is a nurse manager" post: "How is KT2 relevant here?")
(Obstetrics, 2026-12-23: "On a day off, the nurse has no patients to hand
over" added nothing to the overtime calculation.)

**T2. Every number justifies its presence to this reader.**
For each figure, say in one sentence why the ICP needs it here. If it answers a
different question, move it there or cut it.
("What is the need of this- median $117,960 in May 2024?")
The excerpt and Key Takeaways are read before the body, so a figure there must
explain itself in the same sentence or be replaced by its plain meaning.
("Budget two night nurses at 2,080 hours each" in an excerpt: "where is 2080 number coming from?")

**T3. State denominators and time units so numbers cannot collide.**
When two figures with different units share a paragraph, name each unit in the
sentence.
("We say 8 to 12 hours per week, and then you are talking about a 4- to 6-week cycle. Are the numbers making sense?")
When promising a count of conditions, steps, rules or exceptions, the reader
must be able to count exactly that many on one read. Use a numbered list for
three or more; never join two conditions in one sentence. (Obstetrics,
2026-12-23: four legally correct training-time conditions read as three
because they were packed into two sentences.)

**T10. One fact, one figure, across the whole corpus.**
For any load-bearing figure, grep the corpus first; reconcile before publishing.
("Have we used this number anywhere else, in other blogs?")

**T20. Under-claiming is a defect too.**
When writing a limitation, verify against the capability inventory that the
product genuinely does not do the adjacent thing. Check overclaims and
underclaims with equal care.
(Said charge concentration was entirely manual; the engine does spread charge nurses across shifts. "We try to keep charge nurse scattered, that doesnt count?")

## Language

**T4. The reader's words, not stat-speak or formal register.**
Read each abstract noun and ask whether a DON says it aloud.
("consumer" for a time cost; "patient safety" where a nurse says "falls" or "med errors"; "a hospital may not require HOURS beyond the shift" — founder 2026-09-02: "what is requiring hours?" Put the person in the sentence: making a nurse keep working after her shift ends.)
Research write-ups are where this fails hardest. A study's own vocabulary (study designs, confidence intervals, p-values, "treated" or "comparison" groups, sensitivity checks) stays out of the body; say once, in plain words, who was compared with whom, and translate each number into what it means for one county or one hospital. Every count names its noun ("3 of the 14 closed hospitals", never "3 of the 14").
(Founder 2026-10-07, JAMA closures article: "what are comparison counties, closure counties?", "14 what?", "the whole article is sounding too statistical, technical. Our ICP might not understand the whole thing.")
Worked examples follow the same rule: every derived number shows its steps where it appears, and every claimed reaction carries its reason. When units run something different ways, offer the choices instead of presenting our arithmetic as how it works, and translate yearly counts into the language units use ("every other weekend", "one weekend in three").
When a table carries derived numbers, put the working in the table itself: one row per step, a "how it is worked out" column, and a line saying which rows are the source's and which are ours. A total with its inputs scattered across prose fails.
(Founder 2026-11-09, Texas Medicaid expansion article: "most expansion adults must show 80 hours a month of work or similar activity" in a Key Takeaway: "this sentence reads weird. what are expansion adults?" A policy term of art from the statute ("expansion adults", "the expansion group") used as if the reader knew it. Fixed by saying who they are every time: "adults who get Medicaid through an expansion", and by spelling out "similar activity". The phrase now fails check-blog.)
(Founder 2026-11-06, CARE rule article: "How did we get Staff hours saved each year number in table? I didnt understand. In fact all the calculation should be shown in the table only"; and a KT line packing a share comparison and a per-hospital average into one breath was "not easy to understand".)
(Founder 2026-10-15, fair schedule post: "Signing off two more nurses brings the share to about 7 in 10: I didn't understand this. How?"; on counting a half-time nurse as half: "Is this practical? This how it works in real life?"; "if senior nurses are getting leaves, why would they push back?")
Our own product vocabulary counts as jargon too: "rule problems", "short rest" and "unit qualifications" are how we talk about the scheduler, not how a nurse manager talks about her week. Say what happened: "shifts that broke your scheduling rules, such as too little rest between shifts or too many shifts in a row", "nurses trained for the unit".
(Founder 2026-12-28, staffing coordinator post: "Rule problems, such as short rest or too many consecutive shifts: this is language very specific to us, use language that readers can easily understand".)
**The excerpt takes one step only.** Answer the title directly and keep the snippet concise; avoid vague consequences or unnecessary repetition. (Staffing coordinator, 2026-12-28.) Say who stops doing what, and what happens to the others. Leave the roster assumptions for the body. ("Too difficult to understand" on "On an example roster of 11 nurses, with two on every 12-hour shift, the third yes to 'no weekends' puts everyone else on every other weekend", 2026-12-21. Now: "letting three stop working weekends can leave the other eight working every other weekend".)

**T5. Simple sentences. If the founder asks what a passage means, a reader is already lost.**
Any sentence needing two reads gets split. Most-repeated feedback in the project.
Two recurring shapes, both caught again 2026-08-31:
(a) **An abstract noun the reader has to decode.** "The draw is Medicare
reimbursement at 101 percent" — founder: "Do you mean reason by draw?" Name the
thing plainly: hospitals convert BECAUSE Medicare pays them more.
(b) **Three facts in one sentence.** The necessary-provider line packed a
grandfather date, a cannot-be-obtained rule and a 75 percent staff test into one
breath. If a sentence carries more than one fact the reader must retain, split it.
**check-blog already warns at 35 words. Those warnings are the signal, not noise:
every instance the founder later flagged had been flagged by the gate first and
waved through as "quote-bearing". Only a verbatim quote earns that pass.**
(c) **A metaphor or an office idiom standing in for the concrete thing.** Three
sessions running, the founder has asked "what does this mean" of a figure of
speech, never of a fact: "the building work" (read as a physical building),
"the one to sit with", "the wrong test", "close the ticket", "the settings sat
as they sat", "with a date and a name against it". Each was replaced with the
literal statement and lost nothing. The tell is that the phrase would survive
being deleted. Help-desk and consulting idiom is the most common source, and our
reader does not work a ticket queue.

**T16. No abstraction without its referent.**
Every claim-bearing noun phrase says, in the same sentence, of what or to what.
The more elegant the phrase, the more likely it fails.
("The goal is a return" — return to what? "Which advisory board?")
_Sharpened 2026-10-20:_ the same applies to a pronoun that opens a sentence. A
"these", "they", "them" or "this" that points back across a sentence to a list
must name the thing again. ("If these are only in the sales conversation, they
are not guaranteed. Ask for them in writing" — these what? them what? Fixed to
"A support promise made only in a sales call is not guaranteed. Ask the vendor
to write each of these support terms into the contract.")
_Sharpened 2026-11-09:_ when a post compares two things of the same kind, every
mention says which one, every time, including the excerpt. A bare "schedule" in
a post about a home health visit schedule and a nurse shift schedule fails.
("Your home health schedule and your inpatient schedule can each look fine": "not
clear that we are talking about nurse schedule. Check this for the whole blog."
Fixed to "your home health agency's visit schedule and your hospital's nurse shift
schedule"; 16 sentences changed in the sweep.)

**T31. At a small hospital, name every role that can do the job.**
Scheduling, callouts and staffing calls at a Critical Access Hospital can sit with the nurse manager, the DON or another designated employee. Do not write as if the DON is the only one ("the DON may be the person calling replacements"); name the nurse manager too, unless a source or the founder's answer names one role on purpose.
(Founder 2026-12-28, staffing coordinator post: "director of nursing (DON) may be the person calling replacements: not necessary, nurse manager can also do this".)

**T22. A rule with an exception needs the exception spelled out, not compressed.**
Check: any sentence of the form "X does not count against Y, and it works both
ways" or similar. Say which cases are excluded and which still count, ideally
with a concrete instance. Symmetry phrasing reads as completeness and hides the
carve-out.
("Indian Health Service and Tribal facilities are not counted against non-IHS facilities, and the exclusion runs both ways" — not clear, and it buried that two IHS facilities DO count against each other.)

**T27. Answer a yes/no question with a whole sentence, not a fragment plus a trailing condition.**
Check: any answer that opens "Not for ...", "Only if ...", "Yes, when ..." followed by an
"if" clause. Name who the answer is about first, in plain words, then say what happens to
them. Replace legal labels ("exempt") with what they mean ("not paid overtime").
("Not for a day the hospital cancels, if the nurse is paid a salary and is exempt from
overtime" — not very clear to understand. Fixed to "A nurse on a fixed salary who is not paid
overtime cannot have that salary cut for a day the hospital itself cancels.")

**T29. State the step that makes a conclusion follow.** When a conclusion rests on two numbers, put both numbers in the sentence and say how they compare. A "so" that joins a fact to a conclusion with the middle step missing makes the reader stop and reconstruct it.
("Visa numbers are now going to nurses who joined the line about two and a half years ago, so the review runs while the nurse waits anyway." Founder: "Didnt understand this line in the context." The missing step: the wait is about two and a half years, the review takes 10 to 12 months, so the review finishes long before the nurse's turn. Fixed 2026-11-25.)

**T30. A worked example the reader can track: numbered steps, every starting value stated.** When an example runs through several numbers, write it as short numbered steps, one number per step, each built from numbers already on the page. State every starting value a later step uses (a nurse's usual weekly hours, a budget in hours), and show a total as the sum of its named parts. Put two reports of the same period side by side instead of in one paragraph. ("I didnt understand the calculation in this whole section properly... calculation is not easy to keep track." Founder on `position-control-nursing`, 2026-12-01. The worked example dropped the full-timers' 36-hour week, so "4 hours normal, 8 overtime" could not be traced, and the 0.75 FTE under budget appeared with no 960-hour budget beside it. Rewritten as four steps plus "What payroll reports" next to "What the schedule shows".) **Say what every number in a formula is, and what one unit covers.** "Time off is 250 × 36 ÷ 40 = 225 hours" fails if the cell does not say that 250 is the hours a 40-hour nurse takes off in a year. "416 ÷ 11 = about 38, a little over one weekend in three" fails because 38 counts shifts and "one in three" counts weekends, and nothing says a full weekend is two shifts. Give each unit its own column. ("what is 250 here? Make things clear", "only if a nurse is working only 1 day on a weekend, right?" Founder on `flexible-scheduling-nurses-small-hospital`, 2026-12-21.)

**T28. Spell out the comparison a benefit depends on.**
A phrase like "close to home", "faster" or "cheaper" only makes sense next to what it beats. If the
sentence leaves the alternative out, the reader invents one and gets it wrong.
("The hospital changes that patient's status to swing bed for therapy, close to home" — founder: "How
can a patient move close to home without changing beds?" The missing half was the alternative: a
transfer to a nursing home that may be in another town. Fixed 2026-11-23.)

**T26. Never let advice to the reader become a claim about the product.**
_Partly mechanical since 2026-09-02: check-blog 9a fails on product absences
attributed to us and warns on the back-reference shape. The gate cannot resolve
an antecedent or judge a PARTIAL capability, so this stays a human check too._
When a post tells the reader to keep a record, do a sequence, or track a thing,
the product section must not then imply we do that same thing for them unless
the inventory says so at the same level of detail. Check: read the how-to
passage and the product passage together, and ask whether a reader would finish
the second one believing the first is handled.
("Each step is then recorded on that callout with what was attempted, the result
and the time, **which is the four fields above kept for you**" — founder: "we dont
record the calls made and what was discussed." The system logs escalation STEPS;
the four fields were who you called and what they said, which nothing captures.
The inventory line was accurate; the leap from it was not.)

**T6. Educational posts mention us only as attribution, plus one service section.**
Founder 2026-12-28, corrected the same day: "remove product claims" means the
self-serve app (product mode: /product, the per-user price, app features sold as
software). It does NOT mean the service. An educational post keeps its one
sanctioned "How SimpleScheduleAI ..." section near the end and the standard CTA
with its free-start line (since 2026-12-30 the "30-day free pilot" line, which
replaced the free-assessment line; the software's "30-day free trial" only in a
software-led post). That section describes only the service, in
service-mode wording from the capability inventory and the facts dossier: our AI
builds the draft, our team checks it, the hospital approves it, the callout
shortlist our team sends, and what stays with the hospital. Engine facts the
service delivers (the 23 rules, the ranked callout list) count as service claims.
No app features, app prices or self-serve setup. When the scope of a removal
instruction is unclear, ask before removing more than was named.
(Codex, staffing coordinator post, 2026-12-28: asked to remove product claims, it
deleted the whole service section and the free-assessment line, and rewrote this
theme to ban service content from every educational post.)
"Our interviews" beats the company name. The opening
(excerpt, Key Takeaways, intro) names neither us nor a competitor unless the post
is about that vendor: the reader came for the topic, not a pitch.
("Do we need to mention us in an educational blog?"; 2026-10-05, physician
scheduling post: "why are we naming qgenda specifically in the start?" and
"we don't have to mention ourselves so soon. It should not sound like a sell")

**T18. Third person for SimpleScheduleAI in comparisons.**
The product is a subject like any other vendor, not "we" or "ours". Author-voice
"we" for the research itself is fine, as are reviewer quotes and house labels
like Our Take. Comparison posts must still carry "nurse scheduling software" in
the sentence introducing the product (seo-aeo skill, category-line rule 3).
("Should we talk about it in first person? That's not the standard.")

_Sharpened 2026-11-16:_ a verb or noun that points at the post's subject must
name it, even when the subject feels obvious. In a post about one process, the
author drops the object: "if the nurse asked out loud" (asked what?), "14
calendar days from the moment the nurse asked" (14 days to do what?), "does not
cancel the request" (which request?), "the nurse asks before starting" (asks
what?). Check: read every "ask", "asked", "request", "clock" and "deadline" and
confirm the sentence itself says for what. Fixed by writing "asks for safe
harbor", "the safe harbor request", "14 calendar days to review the assignment".
Also name roles the way the reader's unit does: "the supervisor who made the
assignment" read as if only supervisors assign work; say "the person who made the
assignment (the rule calls that person the supervisor; it may be the charge
nurse)".
(Founder 2026-11-16, safe-harbor-nursing-texas, five lines in one review.)

## Structure

**T7. H2s are real standalone queries.**
Would someone type this heading into a search box? Every vague "it" or "this"
fails.
("What Does Texas Require?" — require about what?)

**T9. Match the live posts of the same type.**
Diff against live same-type siblings before writing, not after: which sections
exist, what goes in each, ratings not yes/no cells, competitor images.
("Please redo the blog, learn from live vs blogs on what goes where")

**T24. Never set a test we would fail.**
Any diagnostic question, checklist or "ask your vendor" list you put in front of a
reader is a standard we are implicitly claiming to meet. Before shipping one,
check the capability inventory and answer it about ourselves. If the honest
answer is no or partly, say so in the post; that is more persuasive than the
question was. Watch for the softer version too: a self-check where every item can
only be passed by buying software, which reads as a quiz whose answer key is the
CTA.
("Can you get back to last cycle's schedule as it was published?" — founder: "we
also dont do this. How are we defending this?" We reconstruct it from the change
log; we do not store a frozen copy. The post now says exactly that.)

**T25. Summary passages must still match the body after any edit.**
Key Takeaways, FAQ answers and Our Take restate the body, so every body edit can
silently falsify one of them. Read all three against the body last, not first.
The failure to watch for is a summary that drops the item that matters most for
the question it answers, because the FAQ and KT are exactly what an AI assistant
lifts and quotes.
(build-vs-buy said "Three situations" over a list of four. check-blog now FAILs
on that. But the same post repeated it in the FAQ, "Only in the three situations
above", where no list follows and no check can help, and the reason it dropped
was the fourth, the only one that applies at 25 beds. The FAQ question was
literally "Should a 25-bed hospital ever build its own scheduler?")

**T19. Every advantage bullet earns its place for this post's question.**
Read each bullet and name the buying question it answers. A true, code-verified
capability that sits off-topic distracts.
(agency-skipped-on-charge in a software comparison: "is this something we should mention here?")

**T17. Table cells stand alone and differ visibly.**
(a) Read the distinguishing column alone; if two rows say the same thing, put
the real difference in the cell. (b) Read each cell cold; tables are scanned, so
"the same X", "as above" and every backward reference fails.
("what is the difference between 2nd and 3rd option?" then "same nurse-on-duty floor means? same as what?")

**T11. Tone matches structure.**
No blunt declarative immediately after a question H2; question headings get
answered, not lectured at.

**T12. Date honesty.**
No future placeholders. Update dates move only for substantive updates. Landscape
claims ("no federal law requires", "the only vendor that") carry a date
qualifier, but write it as a month, not a timestamp.
("Do we need this date?" — keep the qualifier, drop the machine formatting)

**T23. Clarity outranks the word band.**
The post-type range in check-blog is a WARN and a sanity signal, never a target.
If trimming to reach it would remove an explanation, a defined term, or worked
numbers, keep the writing and let the post run long. Say so when handing over,
rather than cutting quietly. Cut whole sections that do not earn their place;
never cut the connective tissue that tells a reader what you are talking about.
(what-is-a-baylor-shift ran 3,556 against a 2,500 mofu band after three rounds of
clarity fixes: "leave word band, the blog being clear is more important",
founder 2026-08-27. The band itself was left unchanged, so the WARN still fires.)

## Links

**T8. Inline named hyperlinks in body prose, never bracketed reference numbers.**
The Sources section keeps its numbering; the body links words.
("Why are we keeping reference numbers, we should have reference hyperlinks in main blog text.")

**T13. Every named source gets a hyperlink at first mention, including in Key Takeaways.**
A source named in the body but linked only in the Sources list fails.
(NPG 12 named in KT with no link; the Flex Monitoring brief cited in prose with no link)

**T14. Anchor the link on what the destination is about.**
For a link-only approval, link existing words without adding or rewriting a sentence;
if no honest anchor exists, ask before making a copy change (2026-12-28).
("Why is the hyperlink on medicare cert and not critical access hospitals here?")
("example roster" in "Take our example roster of 11 nurses" linked to the staffing guide: "why is the hyperlink on example roster? giving wrong sense", 2026-12-21. Link the name of the guide, not a noun inside the example.)
Never end a passage with a bare "See [page]." sentence. Put the link in a sentence that tells the reader what the page gives them: "Our guide to the nurse manager and charge nurse roles explains who builds the schedule between those two roles"; "How it works walks through a scheduling week, from the files you send to the schedule you approve".
(Founder 2026-12-28, staffing coordinator post, on "See nurse manager vs charge nurse" and "See how it works": "can be framed in better way".)

**T15. Internal link count matches live siblings.**
Count unique `/blog/` links here and in two or three live same-type posts.
Passing the required-hub gate is not the same as being well linked.
(shipped with 1 where siblings carry 5 to 17, twice)

**T32. Name the rule in the heading when two rules produce similar outcomes.**
A daily premium under hospital policy is not the federal 8 and 80 overtime system. Headings must name the legal arrangement, not merely a shared threshold. Where rates differ, show a small worked example with explicit assumptions and separate paid amounts from amounts owed. Attach a tax or regulatory detail to the exact source that supports it, even where two government documents cover the same topic. Avoid unexplained terms such as crediting premiums; explain what the payment counts toward. Address the reader in their actual role (the nurse manager meets with payroll, not “with the nurse manager”). Preserve the approved service descriptor “AI-native nurse scheduling service” even in a brief attribution box, while keeping a vendor-neutral Newsroom body.
For a time-sensitive operational article, choose the action the actual ICP can control, not merely a technically interesting comparison: illustrate an ordinary callout and shift swap crossing workweeks rather than contrasting two payroll arrangements the manager cannot change. Distinguish the published schedule, actual timecards, and what payroll paid (including unpaid-but-owed hours and payment-year boundaries); show the threshold and the exact cause of the change. Keep condition and example adjacent: e.g., only a qualifying holiday premium at time and a half or more can count toward statutory overtime, and only the portion that covers required overtime qualifies. Name the responsible role in every takeaway, instruction and deadline (payroll files W-2s; manager supplies worked hours); spell out unfamiliar forms at first mention, identify examples by their figures, and finish Our Take with the concrete action or benefit rather than a vague reference to work saved. Recheck adjacent sentences as a pair, not just each claim in isolation. Keep legally relevant caps or exceptions concise and send individual tax questions to payroll or a tax preparer; never imply that a deduction is the same as tax savings. Clean tracking parameters off editorial links and check deadlines directly against the governing primary source. Preserve approved founder steps, including the distinction between a one-time reconciliation and ongoing exception checks.
(Founder-shared Claude topic, draft, release and live review feedback on `no-tax-on-overtime-hospital-nurses`, 30 Dec 2026; optional cap simplification was a suggestion, not a blanket rule.)

**T33. Finish every worked number: say what it counts toward and what happens to it next.**
Four founder catches on one live article:

- **Name the object of every "counts".** "Only the extra half of the hourly rate counts" leaves the reader asking: counts toward what? Write "counts toward the deduction", and say what does not count. ("counts towards what?")
- **Point ahead to the example.** When a paragraph states a rule or a reporting line whose effect is worked out later, add one sentence pointing to it: "The next section works through an example: one callout swap that adds $160 to that figure." ("maybe we should write that an example is there in next section")
- **Show a calculation once, then say what the result does.** A table already showing 8 x $20 = $160 does not need numbered steps repeating it; cut the steps. Spend the words on the reader's next question instead: where the money goes (the paycheck, split into ordinary pay and premium), where it shows up (the running total for Box 12, code TT), and what it does at the end (it lowers taxable income; it is not a refund). ("table is self-explanatory about the $160 figure... But what happens with that $160?")
- **Compare cases in one table.** When a section walks through several cases in prose (double time, a pickup bonus, daily overtime by hospital policy, a holiday premium, a night differential), put them in one table: one row per case, the same columns for each (what was worked, the extra pay, what federal law requires, what counts). Keep three or so short rules under the table to say why. State the table's assumptions in the sentence above it (the pay system, the base rate). Keep one term for one number: if a later row raises the regular rate to $44, call the $40 "base pay", not "regular rate". Keep one unit per column: say "$176 for the week ($22 x 8)" when the other rows are per hour. ("Can we explain this also in a table form?... all the three scenarios side by side")

(Founder live review of `no-tax-on-overtime-hospital-nurses`, 30 Dec 2026. Claude applied these in the live article; the proofreader then caught the "regular rate" versus "base pay" clash and the missing 40-hour assumption above the table. Codex: pull the latest main before touching this article again. Claude committed edits in 04bd1084 and 0e842120, and this pass follows them.)

## How to run the pass

Read the draft once per section above. Two checks are mechanical enough to run
as commands, and both have been missed by eye:

- **Links (T13, T15):** list every named source and confirm a first-mention
  link; count unique `/blog/` links against two live same-type siblings.
- **Table cells (T17):** read the distinguishing column top to bottom, then read
  each cell in isolation.

Note in the publish commit that the themes pass ran. When new founder feedback
arrives, add or sharpen a theme the same session.
