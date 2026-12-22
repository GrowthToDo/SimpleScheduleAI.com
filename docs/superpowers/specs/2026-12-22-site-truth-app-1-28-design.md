# Website matches app 1.28.0: design

Date: 2026-12-22. Founder request: "Fix the app claims... change the whole landing page... use [Codex's review] as well."

## Intent

The app changed on 2026-12-20 (version 1.28.0). The website still describes the old app: three drafts, a Balanced option, 22 rules, "every shift covered", ICU Level 4+, "re-import anytime", made-up legal labels beside rules. A hospital reading the site and then seeing the app would find the site wrong. Goal: every product claim on the site's pages is true of 1.28.0, and the pages say what the app now does well.

Source of truth: code-verified fact sheet `side-session-notes/local_be91e455-.../app-1.28-fact-sheet.md` (read from `SSAI app/cah-scheduler-release-test` at f8bb91f). Founder-confirmed claims that stay: ranked list "in under two minutes" (memory `product_ranked_list_two_minutes`).

## Approach (founder picked A)

- **A. Same look and sections, new true content.** Chosen. Every page keeps its layout and DESIGN.md styling; text, numbers, mockup labels and FAQ answers change.
- B. New home page story around the two options. Not chosen: two to three times the work.

## Founder decisions (2026-12-22)

1. Headline promise: not "every shift covered". He wants it stronger than "open shifts are named": when the team can't cover a shift we turn to per diem and agency. Draft: "A fair schedule every cycle. When your own nurses can't cover a shift, we turn to per diem and agency, not the same few nurses." Open gaps are still named with a reason before posting (true in code).
2. Both page videos (home, /product) come off the pages until recut. Video files untouched.
3. The service team does make a PDF: keep the PDF on service pages; remove it from /product (the app exports Excel only).
4. Nurse phone portal on /product: keep as is (founder: real nurse logins will be ready before any customer starts).

## Facts to write (from the fact sheet)

- Two options: Fairness Optimized (becomes the draft) and Cost Optimized (offered only when at least $50 cheaper with no less coverage; if it cuts hours from a nurse under contract, it names the nurse and applying it needs a reason). No Balanced, no three drafts.
- 23 rules: 14 safety, 9 fairness. Use the plain list from the fact sheet. No OSHA / Joint Commission / CMS / "state regulation" labels beside rules.
- ICU/ER: Level 2 or higher; a Level 2 needs a Level 4+ RN on the shift; a Level 1 (outside ICU/ER) needs a Level 5. Charge nurse: RN, charge-qualified, Level 4+.
- A schedule can post with named open gaps and a recorded reason; any other safety break blocks posting.
- Import replaces everything; exports are Excel workbooks and a change-log CSV.
- Change log records what and when, and the role for manager actions, not the named manager.
- Callouts: up to 3 eligible replacements, agency last, reasons shown; a person makes the call; the app never texts or calls.
- 12-hour day and night shifts only. Leave blocks shifts that start on a leave day.
- New strengths to say: staffing by role (RN, LVN, CNA) from the census; units that see each other's shifts; weekends as Saturday + Sunday pairs with a limit; hours against each nurse's contract; the Cost option naming who loses hours.

## Scope

In: all pages and the widgets they render (home, How It Works, Product, Nurse Scheduling Software, AI Nurse Scheduling, CAH Scheduling, Pricing, About, Slides, Simulator demo, rural statistics), `public/llms*.txt`, the positioning registry and gate regex (22 -> 23).
Out (later batch): blog posts and articles. About 14 say three drafts; fix them a few at a time, most-viewed first, with change-log entries. Unused widgets (ProductShowcase, ScheduleStability) are left alone.
Codex's local preview (`~/Projects/SSAI SEO Local Preview - 2026-12-21`) is a reference for the AI pillar, CAH pillar and How It Works, not a source of facts.

## Gates

check-blog / positioning tests, `astro check`, build, browser check of each changed page at desktop and phone width, grep that no old claim remains on pages. Nothing is pushed or published without the founder's word.
