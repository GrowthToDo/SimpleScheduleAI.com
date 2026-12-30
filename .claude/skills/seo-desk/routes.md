<!-- Reference file for .claude/skills/seo-desk.md. Field notes checked against the route code in seo-desk/lib/api/ and seo-desk/lib/api/ext/ on 2026-11-15. The code is the authority; if a field here is missing from a reply, trust the reply. -->

# SEO Desk routes: fields and units

All routes are GET, base `http://127.0.0.1:8766`. Every reply (except `/api/sources`) carries
`through`, `range` (`{start, end, text}`, can be null), `sources`, `empty` and sometimes `warnings`.
`/api/week` also warns "Recent edits from git have not been read yet. Refresh to read them." when the
repo files were read before the desk read git: then a page edited lately may be proposed.

## Route reference index

Read Units and only the section for the endpoint being used. For example, weekly priorities use route-reference/plan.md; search questions use route-reference/search.md. Do not load every route for a routine question. The API response and route code are authoritative.

- [units](route-reference/units.md)
- [plan](route-reference/plan.md)
- [search](route-reference/search.md)
- [insights](route-reference/insights.md)
- [health-and-ai](route-reference/health-and-ai.md)
- [workspace](route-reference/workspace.md)
