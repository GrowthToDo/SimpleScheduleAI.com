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
    why: 'dates move only on a real, verified edit (theme T12); never refresh for freshness',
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
      for (const t of TERMS) if (t.re.test(line)) hits.push(`${f}:${i + 1} ${t.why}: ${line.trim().slice(0, 90)}`);
      const sitefile = f.startsWith('src/') || f.startsWith('public/');
      if (sitefile && !TWO_MIN_ALLOWED.has(f) && TWO_MIN.test(line))
        hits.push(`${f}:${i + 1} "under two minutes" belongs on /product only: ${line.trim().slice(0, 90)}`);
    });
  }
  assert.deepEqual(hits, [], 'Retired wording found:\n' + hits.join('\n'));
});
