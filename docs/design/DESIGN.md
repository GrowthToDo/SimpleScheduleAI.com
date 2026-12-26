# DESIGN.md — SimpleScheduleAI Visual Authority

**Status: BINDING** (founder decision 2026-07-21: the current theme IS the style pick —
redesign-plan Phase 0 closed with "current theme, formalized"). For visual matters the
authority order is: scripts > dossier > **DESIGN.md** > skill > checklist (GOVERNANCE.md).
A visual change conforms to this file or updates this file in the same commit.

## 1. Tokens (single source of truth)

Defined in `src/components/CustomStyles.astro`; Tailwind maps them in `tailwind.config.js`.
Never hardcode these hues — use the utility/token. Arbitrary-value `[#hex]` classes for
brand hues are banned (swept to zero 2026-07-21; keep it that way).

| Token | Value | Usage |
|---|---|---|
| `primary` | rgb(45 90 74) forest green | Buttons, links, accents, eyebrows |
| `secondary` | rgb(35 71 57) | Primary-button hover |
| `ink` | #1A2332 navy | Headings/body text, dark bands/canvas |
| `ivory` | #FAF7F2 warm ivory | Page background, text on dark bands |
| `sage` | #7BAF9B light green | Badges, dots, quiet accents (never body text on ivory) |
| `green-deep` | #234739 | Secondary green where primary is too light |
| `default` / `muted` | ink / ink-64% | Body text / secondary text |
| `hairline` | ink-12% | Borders (`border-hairline` utility) |
| Amber accent | #d9a441 (decks) / amber-50..500 (Our Take) | The single warm accent |

Theme mode: **light only** (`config.yaml ui.theme: 'light:only'`). `dark:` classes are
unreachable; never required (check-blog WARNs only). Existing dark: code may remain.

## 2. Type

- **Fraunces Variable** = display: h1-h3 global rule + `font-heading`. Weights 600/900.
- **Inter Variable** = body/UI. Loaded once via @fontsource in CustomStyles.astro.
- Standalone artifacts (decks, generated heroes, xlsx masthead) load Fraunces/Inter
  independently and must use the same pairing.

## 3. Components and idioms

- **Buttons:** `.btn-primary` (filled green) / `.btn-secondary` (outline) /
  `.btn-secondary-dark` (outline on dark bands) / `.btn-tertiary`. No other button styles;
  no raw-styled `<a>` buttons.
- **Page hero:** `DarkHero` widget (ink band, sage badge chip, ivory Fraunces H1).
  Homepage's custom `Hero` + station backdrop is a sanctioned exception (conversion
  redesign 2026-07-12).
- **Eyebrow:** none on the homepage, `/how-it-works` or `/product` (founder 2026-12-22): the heading
  stands alone, and labels inside cards and tables are sentence case. Other pages may keep the uppercase
  `tracking-[0.18em] text-primary` eyebrow (tracking-widest tolerated) until they are revisited.
- **Section bands:** those three pages alternate the ivory page with a soft green band, `bg-sage/15`,
  with `py-12 md:py-16`. Cards on a band are white. (`bg-primary/5` renders nothing: opacity modifiers
  work on `ink`, `ivory` and `sage` only.)
- **Homepage:** the service in four numbered steps plus a short callout paragraph (`ServiceFlow`, founder
  2026-12-26: the four-week grid, callout screen and rule teaser left the home page), the four files, then
  what changes by role (`RoleTabs.svelte`). Say each thing once; detail belongs on `/how-it-works`.
- **Long pages:** `/how-it-works` and `/product` carry a row of jump links under the hero. On
  `/how-it-works` the 23 rules show as two summaries with a "See all 23 rules" toggle; a link to
  `#compliance-rules` opens it (founder 2026-12-26).
- **Homepage motion:** the video under the headline (`StoryVideo`, silent until asked) and one moving
  piece below it, `HoursShift.svelte`, in the nurse manager tab. That one runs once, can be replayed, and
  holds still with reduced motion. The four sample files (`HomeFiles.svelte`)
  change every 4 seconds (founder 2026-12-22), wait under the pointer, and have a Pause button. Once a
  visitor clicks or taps a file (in the list or inside it), they stop for good (founder 2026-12-22); with
  reduced motion they hold still and show no Play button. Downloads under the viewer and on
  `/how-it-works#files` come from `public/samples/`, built by `scripts/sample-pack/`. No other
  looping motion on these pages. No left accent stripes and no
  01/02/03 numerals on lists whose order does not matter.
- **Step animations:** `/product` uses `ScreenTour.svelte` and `/how-it-works` uses `WeekFlow.svelte`.
  Both share `widgets/tour/` (player, sample month, rules, callout list): each screen runs once, waits
  while off screen, stops when a visitor picks a step, and shows its finished state with reduced motion.
  `tour/sample-month.json` and `tour/sample-files.json` are real app output on the sample roster; never
  edit them by hand.
- **Deliverables:** `DeliverableFiles.svelte` on `/how-it-works#files` (click to open, no autoplay). The
  home page reuses its `tour/BoardSheet.svelte`, so both pages show the same schedule.
- **FAQ:** `FAQs` accordion widget on pages. (Resource pages with bespoke FAQ markup:
  converge opportunistically.)
- **Dark bands** (Footer, CallToAction, DarkHero, deck canvas): bg-ink, ivory text,
  sage accents, `.btn-secondary-dark`.
- **Decks** (`slides*.astro`, `proof-of-work/slides`): ink canvas #1A2332 (panel
  #141b28-#1c2636 ramp), sage + forest accents, amber #d9a441 highlight, Fraunces
  display. Never blue/violet/neon/pink.

## 4. Blog/article in-post idioms (checklist-governed)

- **CTA box:** exactly one per post: `not-prose my-12 rounded-xl bg-primary/5 border
  border-primary/20 px-8 py-10 text-center` box, `text-default` headline, `text-muted`
  subtext, one `bg-primary hover:bg-secondary` button -> /how-it-works, and a `text-primary`
  cal.com text link under it. (Recolored blue -> brand green site-wide 2026-07-22; the gate
  counts CTA boxes by `rounded-xl bg-primary/5`.) The mid-post free-template callout uses the
  same brand tint at `my-8 rounded-lg`.
- **Our Take:** amber `bg-amber-50 border-l-4 border-amber-500`, immediately before
  What-to-Do.
- **Tables:** slate borders (`border-slate-300`); dark: variants optional (light-only).
- **Visuals:** Tailwind div/table constructs; brand hues via `bg-[#1A2332]`-class tokens
  in .md content are tolerated (Tailwind tokens unavailable in md HTML at authoring
  time = use the hex-matching classes already in the corpus); avoid teal/purple/pink/
  indigo entirely.
- **Heroes:** free Unsplash photos preferred when a relevant one exists; branded
  generated heroes (`scripts/gen-hero.mjs`, 110px side safe-zone) are the fallback
  (pool exhausted 2026-07). Both are sanctioned.

## 5. Do not

- No new hex literals for brand hues in class attributes (use tokens).
- No new button variants; no third CTA style.
- No dark:-required rules; no dark-mode work without a founder decision to re-enable.
- No blue/violet/neon accents anywhere; semantic status colors (red/green/amber chips
  in product-demo mockups) are allowed but never as brand chrome.
- SVG brand marks keep literal hex (fill attrs can't use Tailwind) — Route mark colors:
  ink stroke, sage dot, primary #2D5A4A on light.

## 6. Reference implementations

Page: `src/pages/pricing.astro` · Widget band: `Footer.astro` · Deck:
`src/pages/proof-of-work/slides.astro` · Post idioms: `free-nurse-schedule-templates.md`
· Conformance state + deferred recolor list: `theme-conformance-audit-2026-07-21.md`.
