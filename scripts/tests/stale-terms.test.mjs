import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Retired wording must not come back in the files that tell writers and agents
// what is true now, or in site copy. Added 2026-12-30 after a Codex review found
// "pre-launch", the managed-service self-label and "under two minutes" outside
// /product surviving in docs, skills, listings copy and live posts after the
// launch had changed them. History files (change logs, audits, plans, briefs,
// outreach kits marked superseded) are not scanned: they record what was true.
// To retire another phrase, add it to TERMS; to add a guidance file, add it to
// GUIDANCE. A line that QUOTES old wording on purpose (for example the text a
// listing shows today, so it can be found and fixed) carries the marker
// `stale-ok` with a reason.

// A step that submits to IndexNow or the GSC sitemap must say it waits for the founder's separate go-ahead
// (founder 2026-12-30). The condition often sits a line or two above the command in a wrapped list item, so
// the check reads two lines back. "Without the go-ahead" is not permission (Codex review 2026-12-31), unless
// it is itself forbidden ("never ... without the founder's go-ahead").
const INDEXNOW_CMD =
  /\b(?:re)?submit\w*\s+(?:it\s+|them\s+)?(?:via\s+|to\s+)?indexnow|npm run indexnow|internally link, indexnow|\b(?:re)?submit\w*\s+(?:the\s+|a\s+)?(?:gsc\s+|search console\s+)?sitemap/i;
const GO_AHEAD = /\bgo[- ]?ahead\b/i;
const WITHOUT_GO_AHEAD = /\bwithout\b[^.;]{0,40}\bgo[- ]?ahead\b/i;
const FORBIDS_WITHOUT = /\b(?:never|do not|don't|not)\b[^.;]{0,60}\bwithout\b/i;
export function indexNowStepWithoutGoAhead(lines, i) {
  if (!INDEXNOW_CMD.test(lines[i])) return false;
  const window = lines.slice(Math.max(0, i - 2), i + 1).join(' ');
  if (WITHOUT_GO_AHEAD.test(window) && !FORBIDS_WITHOUT.test(window)) return true;
  return !GO_AHEAD.test(window);
}

const TERMS = [
  { re: /\bpre-?launch\b/i, why: 'both offers are on sale since 2026-12-30; say "no customers yet"' },
  {
    re: /a managed service, not software/i,
    why: 'old self-label pair; see positioning-registry delivery-model-binary',
  },
  {
    re: /\bthe managed[- ]service (delivers|uses|builds|checks|sends|handles|runs|works|is designed)\b|how the managed[- ]service works|nurse scheduling managed[- ]service/i,
    why: '"managed service" as our own label',
  },
  { re: /\b22 (automated rule checks|rule checks)\b/i, why: 'the app checks 23 rules (14 safety + 9 fairness)' },
  {
    re: /every week or two and refresh|stale dates = ai citation penalty|keep `?dateModified`? current/i,
    why: 'dates move only on a real, verified edit (theme C15); never refresh for freshness',
  },
  { re: /134-167 word/i, why: 'no word-count capsule target; answer first in 40 to 70 words (writing-rules)' },
];
// "Under two minutes" is a /product claim only (founder ruling 2026-12-28).
const TWO_MIN = /\bunder (two|2) minutes\b/i;
const TWO_MIN_ALLOWED = new Set([
  'src/pages/product.astro',
  // Dormant /alternatives/homebase data: rewrite before that page is enabled.
  'src/data/competitors.json',
]);

const GUIDANCE = [
  'CLAUDE.md',
  'AGENTS.md',
  'docs/seo/aeo-publish-gate.md',
  'docs/seo/positioning-registry.md',
  'docs/seo/facts-dossier.md',
  'docs/seo/pre-publish-checklist.md',
  'docs/seo/founder-feedback-themes.md',
  'docs/seo/listings-update-guide.md',
  'docs/seo/directory-listing-sheet.md',
  'docs/seo/GOVERNANCE.md',
  'docs/seo/blog-post-template.mdx',
  'docs/seo/product-capability-inventory-2026-08.md',
  'public/llms.txt',
  'docs/seo/review-lessons.md',
  'docs/seo/articles-trendjacking-plan.md',
  'docs/seo/aeo-tracking.md',
];

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isSymbolicLink()) continue;
    if (e.isDirectory()) walk(p, exts, out);
    else if (exts.some((x) => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

function files() {
  // Both agents' skill folders: Claude's .claude/skills and Codex's .agents/skills.
  const skills = [...walk('.claude/skills', ['.md']), ...walk('.agents/skills', ['.md'])];
  const site = walk('src', ['.astro', '.ts', '.md', '.mdx', '.json']);
  return [...new Set([...GUIDANCE.filter((f) => fs.existsSync(f)), ...skills, ...site])];
}

test('no retired wording in guidance docs, skills or site files', () => {
  const hits = [];
  for (const f of files()) {
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (line.includes('stale-ok')) return;
      // IndexNow: a submit step must say it waits for the founder's go-ahead (founder 2026-12-30). The
      // condition often sits a line or two above the command in a wrapped list item, so look back two lines.
      if (indexNowStepWithoutGoAhead(lines, i))
        hits.push(
          `${f}:${i + 1} IndexNow and GSC only on the founder's separate go-ahead: ${line.trim().slice(0, 90)}`
        );
      for (const t of TERMS) if (t.re.test(line)) hits.push(`${f}:${i + 1} ${t.why}: ${line.trim().slice(0, 90)}`);
      const sitefile = f.startsWith('src/') || f.startsWith('public/');
      if (sitefile && !TWO_MIN_ALLOWED.has(f) && TWO_MIN.test(line))
        hits.push(`${f}:${i + 1} "under two minutes" belongs on /product only: ${line.trim().slice(0, 90)}`);
    });
  }
  assert.deepEqual(hits, [], 'Retired wording found:\n' + hits.join('\n'));
});

test('the IndexNow check catches submit-on-publish steps and spares go-ahead lines', () => {
  const flag = (text) => text.split('\n').some((_, i, ls) => indexNowStepWithoutGoAhead(ls, i));
  for (const l of [
    'then submit via IndexNow (Bing) + GSC.',
    'publish fast, gate, internally link, IndexNow.',
    '1. **Multi-index** (after any publish/deploy): `npm run indexnow`;',
    'Submit them to IndexNow after the deploy',
    'Ship it.\nThen deploy.\nThen run `npm run indexnow`.',
    'Submit GSC sitemap after publishing.',
    'Run npm run indexnow without the founder go-ahead.',
    'Resubmit the sitemap in Search Console once it deploys.',
  ])
    assert.ok(flag(l), 'should flag: ' + l);
  for (const l of [
    'IndexNow/GSC only on his separate go-ahead.',
    "Submit to IndexNow (Bing) and GSC only on the founder's separate go-ahead (founder 2026-12-30).",
    "- [ ] IndexNow ONLY on the founder's separate go-ahead (founder 2026-12-30),\n      never automatically after deploy. Then run `npm run indexnow` and\n      resubmit the GSC sitemap.",
    '- IndexNow: 38 URLs -> HTTP 200 OK.',
    "Never run `npm run indexnow` without the founder's separate go-ahead.",
    "Resubmit the GSC sitemap only on the founder's separate go-ahead.",
  ])
    assert.ok(!flag(l), 'should pass: ' + l);
});
