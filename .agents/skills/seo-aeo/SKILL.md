---
name: seo-aeo
description: "Use for any SimpleScheduleAI website writing or SEO/AEO task: page copy, meta tags, schema, blog posts, FAQs, robots.txt, llms.txt, AI-search visibility. Router plus reference files."
---

# seo-aeo (pointer to the shared source)

This is a pointer, not a copy. Read and follow `.claude/skills/seo-aeo-simplescheduleai.md` in full: it is the one source both
Claude and Codex use. Never copy its content here: a copy drifts (2026-12-30 audit,
`docs/seo/instruction-audit-2026-12-30.md`). `scripts/tests/guidance-budget.test.mjs` fails if a
copy comes back.

It routes to the reference files in `.claude/skills/seo-aeo/` (writing-rules, aeo-patterns, post-templates,
keyword-and-content-strategy, measurement-authority-and-concepts, schema-jsonld, technical-seo). Load only the
ones the router names for the task.
