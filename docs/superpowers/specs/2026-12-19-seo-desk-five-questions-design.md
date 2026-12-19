# SEO Desk: five plain questions (navigation redesign)

Status: draft for Pradeep's approval, 19 December 2026.
Builds on: `2026-12-19-seo-desk-data-tab-design.md` (the Data tab and the money guard, stage 1 done).

## Why

Pradeep asked for the desk to be "very easy to navigate", for "someone who is not very pro at reading dashboards". He picked the "five plain questions" option over tidying the current layout.

What makes it hard today, measured on 19 December by loading every page in the browser and counting (words, buttons, screens of scrolling at an 800 by 600 window):

| Page | Words | Buttons | Screens |
| --- | --- | --- | --- |
| Did it work? | 24,822 | 195 | 171 |
| This week | 3,689 | 68 | 14 |
| Cannibalization | 2,861 | 64 | 13 |
| Secondary keywords | 2,416 | 63 | 10 |
| All opportunities | 2,462 | 48 | 7.5 |
| Decay | 2,083 | 51 | 10 |
| Newsroom | (cards) | 359 | n/a |

- The sidebar has 20 links. Eight sit under "Insights" with SEO words (Cannibalization, Runner-up keywords, Secondary keywords, Content gaps, Decay). Each is a slice of "All opportunities".
- Every item card shows up to about a dozen controls (card.js `actionButtons` and `linkButtons`): Copy brief, Mark as started, a size picker, Done, Snooze, Ignore, Reopen, Remove from this week, Pin, Add note, Open the page, Open in Search Console.
- Eight coloured dots in the top bar explain themselves only on hover (index.html:55, app.js `showSources`).
- A tab can show a bare "-" as its count (nav.js `countView`, when the number is not available).

## Goals

1. Someone new can say where to go for each of their five questions without being taught.
2. No page is a wall: the first screen of every page says what the page is for and what to do on it, and long lists start short.
3. Each item card shows at most three buttons; the rest are one click away under "More".
4. The top bar says in words whether the data is fresh.

## Non-goals

- No number, list, chart or action is removed. Everything that exists today stays reachable, at most one click deeper.
- No change to how anything is computed, ranked or judged. This is layout and wording only.
- No new data sources and no paid calls.

## Anti-goals (would make this a failure even if it works)

- An old link (bookmarks, briefs, docs, the research day prompt) stops working.
- A page that used to answer a question now hides the answer behind more than one click.
- New jargon replaces old jargon.

## The design

### 1. The sidebar becomes five questions

```
SEO Desk
─────────
What should I do this week?
How is the site doing?
What could I improve?
Did my changes work?
Ask a question
─────────
Settings
```

Each question is one sidebar link. Its pages appear as tabs across the top, the way the Data tab already works (views/data-tabs.js `dataStrip`). The sidebar link is lit for every page under it.

| Question | Tabs (existing route in brackets) |
| --- | --- |
| What should I do this week? | This week (week), Newsroom (newsroom), Monthly report (month) |
| How is the site doing? | the Data tabs as built in stage 1: Search, Keywords, Competitors, Site health, AI visibility, Visitors, Spend |
| What could I improve? | All ideas, ranked (opportunities), Pages losing views (decay), Almost on page one (runner-up), Two pages, one search (cannibalization), Searches with no page (content-gaps), Extra searches a page could win (secondary-keywords), Pages that need links (links), Every search and its page (keyword-map) |
| Did my changes work? | Verdicts (results), Done and put away (closed) |
| Ask a question | Ask (ask); the sidebar keeps its question box |

Settings stays at the bottom of the sidebar on its own.

Counts that the sidebar shows today (for example 8 on This week, 9 on Cannibalization) move onto the matching tab, and the question link shows the sum that needs a look, using the same tone rules as today.

Every route name stays as it is; tabs only group them. `#/data` keeps landing on Performance. New short addresses for the questions (`#/do`, `#/improve`, `#/results` already exists) land on each question's first tab.

### 2. Plain names

The new names above replace the SEO words in the sidebar, the tabs and each page's title. The old word stays in small type under the title on the page ("Also called cannibalization") so the founder can still match it to articles and briefs. Briefs Claude copies keep their current wording.

### 3. Every page opens with one "what to do here" line

Under each page title, one sentence in the form "Use this page to ...", then what to press. Example for Pages losing views: "Use this page to find pages that are being shown less than before. Start with the top one: press Copy brief for Claude and paste it into Claude Code." It replaces nothing; the existing explainer stays under it.

### 4. Cards show three buttons, the rest under "More"

Every card drawn by `renderCard` (card.js) shows:

1. its main button (today's rule: Copy brief for Claude when `briefIsMain`, else Done),
2. Done (or Reopen when it is already done),
3. "More", a menu holding everything else in today's order: Mark as started, the size picker, Snooze (as a sub-list), Ignore or Dismiss, Remove from this week, Pin, Add note, Open the page, Open in Search Console, Open their page, and any view's extra actions.

The drag handle and arrows on This week stay as they are. Choice rows that are the point of a card (Consolidate / Differentiate / Leave alone on Two pages, one search) stay visible.

### 5. Long lists start short

One shared helper replaces the separate caps (table.js `pageSize`, insight.js `cardList`, opportunities.js `PAGE_SIZE`, keywords.js `foldList`, and the ones in audit, visitors, newsroom and results). Default: show the first 10, then a "Show 10 more" button and a "Show all N" button. Tables keep their own larger default.

"Did it work?" changes the most:

- The five tiles stay at the top.
- Each section (Verdicts, Due, Still waiting, Leave alone, Notes, What we have learned, Timeline) becomes a closed fold with its count in the heading ("Verdicts (39)"), except Verdicts, which is open and shows the newest 10.

This week keeps its five priorities open and folds Worries, Biggest opportunities, Leave alone, Waiting on you and Past weeks, each with its count.

### 6. The top bar says it in words

The dots are replaced by one line: "All 8 data sources are up to date" or "1 data source has a problem: Index checks", which links to the sources list on Settings. "Data through 16 December" and Refresh now stay. The standing line ("Search numbers show findability and credibility. They are not sales.") stays.

A bare "-" count becomes nothing; the tab's hover text says why there is no number.

## How we know it worked (acceptance)

The same measurement as the table above, re-run after the build, on first load (closed folds and menus not counted):

- This week: at most 5 screens and 25 visible buttons.
- Did it work?: at most 6 screens.
- Every Improve tab: at most 6 screens.
- Newsroom: at most 60 visible buttons.
- No card shows more than 3 buttons outside "More".
- Every route that worked before still opens a page (an automated check over the old route list).

## Constraints

- Tests pin sidebar groups and labels (tests/shell.test.mjs: 'the sidebar has four groups and one Data entry', 'the sidebar lists every entry once', 'the insight quick links row lists the six insights', 'Newsroom sits in the Plan group'). They are rewritten to the new design, not deleted.
- logic-p6.test.mjs:500 and newsroom.test.mjs:596 pin the main-button rule; that rule does not change.
- No colour literal in any view (shell.test.mjs 'no colour literal'). No em or en dashes in any text.
- Everything stays a desk change in `seo-desk/`. Nothing on the public website changes.

## Approaches considered

- Five plain questions (picked by Pradeep): fewest places to choose from, matches why he opens the desk.
- Tidy in place: plain names, labelled dots, short lists, three buttons, but the 20 links stay. Cheaper; still a menu to learn.
- A one-screen guided home with a simple and expert switch: two layouts to keep working, and This week already plays the home role. Dropped.

## Build order

One plan, built and checked task by task like stage 1:

1. The shared tab strip generalised from `dataStrip` (one helper for all five questions), the new sidebar, plain names, and the route and test changes.
2. The top bar status line and the bare "-" fix.
3. Cards: three buttons and More.
4. The shared "show first 10" helper, then This week and Did it work? folds.
5. The "what to do here" line on every page, then the acceptance measurement.

## Questions from the builder check, settled (my calls, for Pradeep to check)

1. **The acceptance numbers are the gate; "first 10" is a starting default.** A "button" is a visible `<button>` inside the page (not the sidebar, not tab links, not anything inside a closed fold or menu). Where 10 full cards cannot fit the screen target, lists use the existing compact row card (card.js `rowCard`: one line, its main button, and "Details" to open the full card), and the first count may drop to 5.
2. **Newsroom is included.** Its cards get the same three buttons and More, and its list starts at 10 instead of 25.
3. **The three visible buttons, card by card.** Main button, then Done (or Reopen once done), then More. Where the main button already is Done, the second is Copy brief for Claude. Competitor cards show Seen and More. Cards limited by `only` show what they allow, at most two, then More. The "big or small change" picker moves into the Done confirm box, so it is never set by default without being seen. `menu()` in app.js is extended to hold links that open a new tab and the Snooze choices as plain items ("Snooze 1 week", "Snooze 2 weeks", "Snooze 4 weeks", "Snooze until a date").
4. **A fold with something urgent in it opens by itself.** Worries on This week is open whenever it has items (showing the first 3, then "Show all"), and Due for a verdict on Did it work? is open whenever something can be judged. Everything else starts closed with its count in the heading.
5. **The top bar sentence.** "Up to date" means pulled fresh with no error. Stale, failed, and "pulled, with a problem" are problems and are named: "7 of 8 data sources are up to date. Index checks has not refreshed for 2 days." A source never pulled or paused on purpose is not counted as a problem; it is listed on Settings only. The sentence links to a new "Data sources" anchor on Settings.
6. **One strip per question replaces the old quick-links row.** The six-link row on insight pages (nav.js `insightLinks`) goes, since the Improve tabs do the same job; its test is rewritten. At most two rows stack: the question's tabs, and a sub-row where a tab has several pages (as Search does today). Newsroom's and Keywords' own in-page tabs stay where they are, inside the page.

## Left to the builder

- Exact wording of each "what to do here" line (plain, one sentence, founder voice), checked by Pradeep at the end.
- Menu styling, reusing `menu()` in app.js.
- Whether the question link's count is a sum or the most urgent tab's count, as long as it follows today's tone rules.

## Addendum: the OpenSEO look (approved 2026-12-19)

Pradeep asked to take inspiration from OpenSEO's look and feel, and picked "Borrow the habits": the desk keeps its own colours and its light and dark switch, and adopts the habits that make OpenSEO's screens calm. Approaches he saw: match OpenSEO closely (its navy panels, blue accent and typefaces; changes every colour, two to three times the work) and sidebar only (smallest; pages unchanged). He picked the middle one.

The habits, as they land in the desk:

1. **Sidebar icons and a filled highlight.** An icon beside each of the five questions and Settings, drawn as small inline SVG line icons in `currentColor` (no icon library, nothing downloaded). The current entry is a filled, rounded row, not a side bar.
2. **Numbers in one slim strip.** The number boxes (`.tiles`, used on 10 pages) become one slim row: small label, number beside or under it at about half today's size. A row of four fits in one line on a laptop and costs no more than about 70 pixels of height.
3. **A header line on every list.** Each list sits in a panel whose first line is the list's title, its count in muted text, and the list's own buttons (filter, search, export) on the right. One helper draws it, so every list reads the same way.
4. **One main (blue) button per screen.** On first load a page shows at most one primary-coloured button: the page's own main action. Buttons on cards are all the plain style; the first one on a card stays first, so the order still says which to press.
5. **A plain word next to a number** only where the desk already works out that word (for example up or down on a change, or a status). No new thresholds are invented for this.

Acceptance: at 800 by 600, every page keeps the targets above; no page shows more than one primary button on first load; every number strip is one row tall at 1280 wide; the sidebar shows an icon on all six entries in light and dark. Left to the builder: the exact icons, the strip's spacing, which lists already have a header the helper replaces.

### More from OpenSEO's sub pages (approved 2026-12-19)

Pradeep asked to look at OpenSEO's sub pages too (Domain Overview, Backlinks, Rank Tracking, Site Audit, Saved Keywords) and picked all four ideas offered:

6. **List beside its detail** (after their Site Audit). On the Improve pages that list items (All ideas, Pages losing views, Two pages one search, Extra searches, Content gaps), the list sits on the left, grouped where the page already has groups (needs a look, watching), each group with its count. Pressing a row opens the full item on the right: what it is, what to do, the pages involved, and the item's buttons (Copy brief for Claude first). The first item is open on arrival. On a narrow window (under 900 pixels) the detail opens under the row instead, as Details does today. The keyboard moves up and down the list. This replaces opening rows one by one with Details on wide windows.
7. **Biggest moves, up and down** (after their Rank Tracking). A short panel, "Biggest moves since the last period": up to 5 target searches that rose and up to 5 that fell, each with an arrow, how many places, and old place to new place. It uses the target-keyword positions the desk already computes (`targetsView` in `lib/api/search.mjs`: `position`, `prevPosition`, `change`), so no new data and no paid call. It goes on How is the site doing? and Did my changes work?. With fewer than 3 comparable searches it says so in one line instead of a panel.
8. **Numbers with their context.** A number says what it counts and over what: "25 pages, last 28 days", "45 of 100", "21 on 42 pages". Each panel whose data comes from a source shows when that source was last updated in its header ("Updated 16 Dec, 2:29 pm").
9. **Filter chips with counts, and tabs inside the panel header.** Where a list has filters today, they become one row of chips, each with its count ("All 20", "Comparison 5"), the current one filled. Where a panel switches between two views of the same data (for example searches or pages), the switch sits in the panel's header line as a small segmented control.

Order: 6 and 7 are their own tasks after the habits task, because 6 changes how the Improve pages work and 7 adds a panel. 8 and 9 ride with the habits task.
