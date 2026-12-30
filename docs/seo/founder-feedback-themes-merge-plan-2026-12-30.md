# Plan: shorten and group the founder feedback themes (30 Dec 2026)

Status: **approved by PandeyG 30 Dec 2026 (all four decisions as proposed) and done the same day.** The result: 22 themes (16 core, 6 in groups), 1,070 words of theme text instead of about 4,015, every old theme kept word for word in `founder-feedback-examples.md`.

## The problem, measured

- `docs/seo/founder-feedback-themes.md` has 32 themes. Its own header caps it at about 25.
- The themes total about 4,015 words. It is read in full twice on every post (before drafting, and in phase 8).
- The header says a theme is "one line of rule plus one line of check". Most of the length is examples and quoted feedback: T4 is 624 words, T6 273, T30 255, T5 252, T18 222, T16 210.

## The approach

1. **Keep one file, in groups.** A core list for every post, then short groups that apply only when the post has that feature. Each group's trigger is a plain fact about the post, so nobody has to judge whether to skip it.
2. **Each theme becomes a rule plus a check, 60 words or fewer.** The heading keeps the old numbers, for example "(was T1, T2)", so old review notes still make sense.
3. **Nothing is deleted.** Every example and every quote of yours moves word for word to a new file, `docs/seo/founder-feedback-examples.md`, under the new theme's name. A script confirms no line was lost, the same check I ran when CLAUDE.md was cut.
4. **Overlapping themes merge.** 32 themes become 22: 16 core and 6 in groups. T23 (clarity outranks the word band) moves into the "How to run the pass" note, because it tells you how to handle a check-blog warning; it isn't something to read the draft for.

## Proposed map (every old theme accounted for)

### Core: every post (16)

| New | Name | Merges | Why together |
|---|---|---|---|
| C1 | Every sentence and figure earns its place for this title | T1, T2 | Same test: what does this reader lose if it is cut? |
| C2 | The reader's words, not ours | T4 (main rule, our product vocabulary) | |
| C3 | Simple sentences: one fact each, no decoding, no metaphor | T5 | |
| C4 | Name the thing every time | T16, T18 (second half: "asks for what?", "which request?") | Both are a missing object or referent |
| C5 | Say the part the reader would have to rebuild | T22, T28, T29 | The hidden exception, the missing alternative, the missing middle step |
| C6 | Answer a yes/no question with a whole sentence | T27 | |
| C7 | Units and counts the reader can check | T3 | |
| C8 | One fact, one figure, across the whole site | T10 | |
| C9 | Product claims match the capability inventory, in both directions | T20, T24, T26 | All three ask "is this exactly what we do?" |
| C10 | Educational posts: where we appear and what we say | T6 | Kept whole in meaning; your 28 Dec scope ruling stays word for word |
| C11 | Headings are real searches, and they get answered | T7, T11 | |
| C12 | Summaries (excerpt, Key Takeaways, FAQ, Our Take) match the body, read last | T25, plus the excerpt parts of T2 and T4 | All about the parts read before the body |
| C13 | Match live posts of the same type: sections and internal link count | T9, T15 | Both are "diff against the siblings" |
| C14 | Links: named, at first mention, on the right words, never a bare "See" | T8, T13, T14 | T14's link-only approval rule stays word for word |
| C15 | Dates are honest | T12 | |
| C16 | At a small hospital, name every role that can do the job | T31 | |

### Groups: only when the post has this (6)

| Trigger | New | Name | Merges |
|---|---|---|---|
| The post works through numbers or has a table of derived numbers | W1 | A worked example the reader can track | T30, plus the worked-example and table parts of T4 |
| Same | W2 | Finish every worked number | T33 (its exception stays word for word) |
| The post has a table | W3 | Table cells stand alone and differ visibly | T17 |
| The post compares vendors or products | V1 | SimpleScheduleAI in third person; every advantage answers this post's buying question | T18 (first half), T19 |
| The post reports a study or explains a law or policy | R1 | No study or statute vocabulary in the body | T4 (research part, "expansion adults") |
| Newsroom article, or a post on tax or legal rules | L1 | Name the rule in the heading; each condition beside its example; a role in every instruction; a source for every detail | T32 |

### Moved to "How to run the pass" (1)

- T23, clarity outranks the word band: kept as one line in the pass instructions, with your 27 Aug words in the examples file.

## What three rewritten themes would look like

**C1. Every sentence and figure earns its place for this title (was T1, T2).**
Rule: each sentence, bullet and number answers this post's title question for a CAH reader; a true, sourced side fact still fails.
Check: for each Key Takeaway and each figure, say in one sentence why this reader needs it here. If you cannot, cut it or move it.

**C9. Product claims match the capability inventory, in both directions (was T20, T24, T26).**
Rule: say exactly what the inventory supports, no more and no less.
Check: (a) for each limitation, confirm we really do not do the adjacent thing; (b) read each how-to passage beside the product section and ask whether a reader would think we do it for them; (c) answer every reader checklist or vendor question about ourselves, and say so where the honest answer is no or partly.

**W1. A worked example the reader can track (was T30, part of T4).**
Rule: numbered steps, one number per step, every starting value stated, every number in a formula named with its unit, and a total shown as the sum of its named parts. Derived numbers in a table get a "how it is worked out" column.
Check: cover the prose and rebuild each total from the page alone.

## What this does to reading

- A simple post with no worked numbers, no comparison, no study and no table reads the 16 core themes. Today it reads 32.
- Length: about 1,300 words in the themes file instead of about 4,015. This is an estimate from the 60-word limit; the real figure comes from a word count after the rewrite.
- A post with worked numbers and a table adds three more themes.

## How I'd keep quality the same

1. **No lost lines.** A script compares the old file with the new themes file plus the examples file and lists any old line found in neither. It must list zero.
2. **Every past flag still has a home.** Each of your quoted lines in the examples file is tagged with the new theme that catches it. A test fails if any quote has no tag.
3. **A dry run on a real post.** I run the new pass on `nurse-staffing-coordinator` (four flags from you on 28 Dec) and confirm each of those four is caught by a named theme.
4. **A test so the file can't grow back.** At most 25 themes, each 60 words or fewer, every group with a stated trigger. It joins `npm run test:scripts`.

## Files that change

- `docs/seo/founder-feedback-themes.md`: rewritten as above.
- `docs/seo/founder-feedback-examples.md`: new; the examples and quotes, word for word.
- `.claude/skills/publish-pipeline.md` phase 8: "every theme" becomes "the core list, plus each group whose trigger applies".
- `.claude/skills/seo-aeo/writing-rules.md:177` and `docs/seo/review-lessons.md:10`: theme references updated to the new names.
- A new test in `scripts/tests/`.
- No change to CLAUDE.md or AGENTS.md. Codex reads the same file, so it gets a short note.

## Decisions for you

1. Do you approve the merge map above?
2. Is a core list of 16 acceptable, or should I push it smaller? Going smaller means merging more, which risks blurring rules.
3. Is moving T23 into the pass instructions acceptable?
4. Should C10 (educational posts) stay core? Nearly every post is educational, so I've kept it core.
