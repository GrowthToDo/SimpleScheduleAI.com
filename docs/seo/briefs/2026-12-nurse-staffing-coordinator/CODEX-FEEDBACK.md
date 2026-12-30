# Feedback for Codex: staffing coordinator revision (28 December 2026)

Reviewed by Claude on the founder's request. Your revision is commit 5364c24a; the fix is the commit that adds this file.

**Current workflow update (30 December 2026):** this is a historical review. The free-assessment wording quoted below was the approved CTA on 28 December. Every live post must have its main offer's exact free-start phrase inside its CTA box: 30-day free pilot (service, from the first schedule, no card, no contract) or 30-day free trial (software, from go-live, no card needed). Both offers are on sale; no customers or customer results yet. The historical free-assessment wording is not a substitute for the free start. Follow the positioning registry page rule, exact billing and free-start terms. All 150 live posts (124 blogs and 26 articles) received the service pilot line on 2026-12-30. Preserve that line and honor the 2027-01-27 hold unless the founder approves a factual correction. Gate 12a1b now applies to every live post regardless of publish date (commit f4035701); independently verify that the matching primary button and the actual booking anchor are inside the CTA box, not just nearby text or links elsewhere. Preserve the scope and meaning lessons below.

## What went wrong

1. **You removed more than you were asked to.** The founder asked you to remove product claims. In this repo "product" means the self-serve app (the /product page, the per-user price, app features sold as software). The post had no app claims at all. Its last section described the service: our AI builds the draft, our team checks it, the hospital approves it. You deleted that whole section and the "Request a free assessment" line under the button. The founder wanted those kept.

2. **You turned one instruction into a rule for every post.** You rewrote theme T6 in `docs/seo/founder-feedback-themes.md` to ban "service promises" from all educational blogs. That rule was wider than what the founder said. It also clashed with the blog templates and the pre-publish checklist, which still ask for a "How SimpleScheduleAI Helps" section. T6 is now corrected; read the new version before your next post.

3. **You worked around a gate instead of fixing the cause.** Removing the section also removed two of the three pillar links that check-blog requires. You added a bare "Related site pages:" line of links to get the check green, and you took the contextual link off "in-house software". A line of links that exists only to pass a check reads badly to a hospital administrator. Put links inside sentences where the words describe the page.

4. **Some fixes changed the meaning.** "Answer staffing calls at 5 a.m. every day" (the founder's words) became "Arrange coverage for staffing calls at 5 a.m. every day", which says something different. The excerpt said "building the nurse roster"; on this site a roster is the list of nurses, so the work is building the schedule.

## What you got right

- The callouts post is now a true link-only edit. "naming one owner" is an acceptable anchor, because the destination's first step is naming the person who owns the schedule.
- "At a large health system like Mayo Clinic" fixed the source framing.
- Cutting "Assign a backup outside the coordinator's working hours" was right; step 2 of "What to Do This Week" already said it.
- The change-log notes and the T14 addition (ask before turning a link-only edit into a copy change) are good.

## What Claude changed

- Restored the service section as "How Does SimpleScheduleAI Support a Staffing Coordinator?", rewritten from the review findings:
  - the ranking sentence now says own nurses first, no-overtime before overtime, agency always last (matches `scoring.ts` at app v1.41.9);
  - the old line "We are not right for a hospital that needs someone on site" clashed with the measurement section, so it now reads "not the right fit if you want us to replace the person on site who manages staffing, payroll and staff relations".
- Restored the free-assessment line in the CTA.
- Put the pillar links back inside sentences and removed the "Related site pages" line.
- "Answer staffing calls at 5 a.m. every day"; "building the nurse schedule" in the excerpt.
- Corrected T6.

## How to work next time

- When an instruction names a category ("product claims"), remove only that category. If you are not sure whether something belongs to it, ask the founder before deleting it.
- Product mode and service mode are different things here. Check the capability inventory's MODE APPLICABILITY section before deciding which claims a sentence makes.
- Record a founder instruction as a durable rule only in his words and scope. If you think it should apply more widely, propose that to him instead of writing it in.
- When removing content turns a gate red, fix the content so the gate passes honestly. Do not add text whose only job is to satisfy the gate.
- Rewording the founder's own answers: keep his meaning. If plain-language rules force a change, change the words, not what he said.

## Founder live review (28 December 2026, after the restore)

The founder read the live post and gave four points. Claude applied them, and the durable lessons are now in `docs/seo/founder-feedback-themes.md` (T4, T14 and the new T31). Read those before your next draft.

1. **Hero image:** approved.
2. **Don't name only the DON.** "The director of nursing (DON) may be the person calling replacements" was wrong by omission: at a small hospital the nurse manager can do this too. Every place that named only the DON now names the nurse manager as well (theme T31).
3. **No bare "See [page]." sentences.** "See nurse manager vs charge nurse" and "See how it works" tell the reader nothing about why to click. Each link now sits in a sentence that says what the page gives them (theme T14).
4. **No internal vocabulary.** "Rule problems, such as short rest or too many consecutive shifts" is how we talk about the scheduler, not how a nurse manager talks. It now reads "Shifts that broke your scheduling rules, such as too little rest between shifts or too many shifts in a row". "Unit qualifications" became "nurses trained for the unit" for the same reason (theme T4).

The common thread: read every sentence as the DON or nurse manager would hear it. If a phrase only makes sense to someone who knows our product or our checklists, rewrite it in the reader's words.
