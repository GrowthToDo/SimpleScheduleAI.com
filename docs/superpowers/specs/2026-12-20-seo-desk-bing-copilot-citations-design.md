# SEO Desk: Bing and Copilot citations on AI visibility (short design)

Asked 2026-12-19: "add bing and perplexity, and gemini if it is free". The founder verified
the domain in Clarity's AI Visibility on 2026-12-20 ("clarity done").

## Intent

The AI visibility page today covers ChatGPT and Google's AI answers only (DataForSEO's stored
answers, paid), plus visits from AI assistants (GA4, free). Bing and Copilot are free through
Microsoft Clarity's Citations report, which the desk can read with the Clarity connection it
already uses on every refresh.

## Goals

- On each refresh, the Clarity pull also reads the citations report for the last 28 days: the
  overview (citations, share of all sources cited, latest update date), the top questions
  (with citations and share) and the top cited pages.
- AI visibility shows a "Bing and Copilot" section: one line of plain numbers, the top
  questions and the top pages, the "Updated" date from Clarity, and a line naming the source
  ("Microsoft Copilot and partners").
- No paid call. A failed citations read leaves the old numbers and says so; it never fails the
  Clarity pull for sessions and clicks.

## Non-goals

- Perplexity (paid, awaiting the founder's yes) and Gemini (no dependable free route).
- No trend chart in this change; the snapshot keeps the numbers, so a trend can come later.

## Approaches

1. Read the citations through the existing Clarity connection on refresh (chosen): free, no
   new login, same failure handling as the rest of the Clarity pull.
2. A separate button: unnecessary, since the read is free and fast.
3. Ask the founder to export a CSV from Clarity: manual and easy to forget.

## Honesty rules for the words

- A citation is one time an AI answer linked one of our pages; one answer can cite a page more
  than once, so say "cited our pages N times", never "N answers".
- The share is our citations out of all sources cited in those answers ("16% of the sources
  those answers cited").
- Clarity's own data covers Copilot and Bing's AI answers and partners that use Bing. It does
  not cover ChatGPT, Gemini or Perplexity, and the page says so.

## Left to the builder

The exact snapshot key, the section's place on the page (after the existing citation check
section), and the test fixtures.
