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
// (founder 2026-12-30). Instructions wrap over lines, and the condition can come before or after the command,
// so the check reads one whole instruction at a time: a list item, a table row or a paragraph (Codex review
// 2026-12-31: a one-line check missed "Submit the GSC\nsitemap" and flagged a go-ahead on the next line).
// "Without the go-ahead" is not permission, unless it is itself forbidden ("never ... without the go-ahead").
const INDEXNOW_CMD =
  /\b(?:re)?submit\w*\s+(?:it\s+|them\s+)?(?:via\s+|to\s+)?indexnow|npm run indexnow|internally link, indexnow|\b(?:re)?submit\w*\s+(?:the\s+|a\s+)?(?:gsc\s+|search console\s+)?sitemap/i;
// The founder's own word is "separate": the go-ahead to publish does not cover IndexNow or GSC.
const GO_AHEAD = /\bseparate\s+go[- ]?ahead\b/i;
// ...and that separate go-ahead must not be the one to publish (Codex review 2026-12-31: "separate go-ahead to
// publish, then submit the GSC sitemap automatically" passed), and the submit is never "automatic".
// ...and a go-ahead "for/to/on" something must name indexing, not the publish or the content (Codex reviews
// 2026-12-31: "to publish", "for the article", "for publication" were each read as indexing permission).
// An allow list, so a new word for publishing cannot slip through. This check is a safety net for
// guidance text, not proof of approval: the founder's go-ahead is given in chat.
// The whole clause after "go-ahead to/for/on", up to the next punctuation (Codex, 2026-12-31: a
// four-word window missed "to submit the newly written article").
const GO_AHEAD_OBJECT = /\bgo[- ]?ahead\s+(?:to|for|on)\s+([^.;,:!?\n]+)/gi;
const DET = String.raw`(?:(?:the|this|that|a|an|his|its|each|every)\s+)?`;
const INDEXING_OBJECT = new RegExp(String.raw`^${DET}(?:indexnow|gsc|google|search|sitemap|index\w*)`, 'i');
// When the head of the object is itself indexing ("indexing this article", "the IndexNow submission of
// this post"), naming the content after it is fine.
const INDEXING_HEAD = new RegExp(
  String.raw`^${DET}(?:index(?!now)\w*|(?:indexnow|gsc|google|search|sitemap)\s+(?:re)?submissions?)\b`,
  'i'
);
// "submit" and a bare "submission" must say where to, as a phrase ("to Google", "via IndexNow"), or submit
// the sitemap itself. A keyword alone is not enough ("submit the Google article"), nor is a place that is
// not a search index ("submission to the editor", "in the Google doc") (Codex, 2026-12-31).
const SUBMIT_VERB = new RegExp(String.raw`^${DET}(?:re)?submi(?:t|ssions?)\b`, 'i');
const DEST_NAME = String.raw`(?:indexnow|gsc|google(?:\s+search(?:\s+console)?)?|bing(?:\s+webmaster(?:\s+tools)?)?|search\s+console|(?:the\s+)?(?:index|sitemap))`;
const NOT_AN_INDEX = String.raw`(?!\s+(?:docs?|documents?|sheets?|drive|slides|forms?|folders?|accounts?|team|editors?)\b)`;
const DESTINATION = new RegExp(String.raw`\b(?:to|into|via|through)\s+(?:the\s+)?${DEST_NAME}\b${NOT_AN_INDEX}`, 'i');
const SUBMITS_SITEMAP = new RegExp(
  String.raw`^${DET}(?:re)?submit\s+(?:the\s+)?(?:(?:gsc|xml|google)\s+)?sitemaps?\b`,
  'i'
);
// Otherwise the object must be about indexing and must not name the content: "for the Google article" is
// publish permission, not indexing permission.
const CONTENT_OBJECT =
  /\b(?:article|post|page|publication|content|draft|piece|blog|story|copy|launch|doc|document|sheet|slide|drive)s?\b/i;
const publishGoAhead = (t) =>
  [...t.matchAll(GO_AHEAD_OBJECT)].some(({ 1: o }) => {
    if (INDEXING_HEAD.test(o)) return false;
    if (SUBMIT_VERB.test(o)) return !(DESTINATION.test(o) || SUBMITS_SITEMAP.test(o));
    return !INDEXING_OBJECT.test(o) || CONTENT_OBJECT.test(o);
  });
const AUTOMATIC = /\b(?:re)?submit\w*\b[^.;]{0,60}\bautomatic(?:ally)?\b|\bautomatic(?:ally)?\s+(?:re)?submit/i;
const WITHOUT_GO_AHEAD = /\bwithout\b[^.;]{0,40}\bgo[- ]?ahead\b/i;
const FORBIDS_WITHOUT = /\b(?:never|do not|don't|not)\b[^.;]{0,60}\bwithout\b/i;
const UNIT_START = /^\s*(?:[-*+]\s|\d+[.)]\s|#|\||```)/;

/** Splits text into instructions: list items, table rows, headings and paragraphs, with their first line. */
export function instructionUnits(text) {
  const units = [];
  let cur = null;
  text.split('\n').forEach((line, i) => {
    if (!line.trim()) return void (cur = null);
    if (!cur || UNIT_START.test(line)) {
      cur = { line: i + 1, parts: [] };
      units.push(cur);
    }
    cur.parts.push(line.trim());
  });
  return units.map((u) => ({ line: u.line, text: u.parts.join(' ').replace(/\u2019/g, "'") }));
}

export function indexNowProblems(text) {
  return instructionUnits(text).filter(({ text: t }) => {
    if (t.includes('stale-ok') || !INDEXNOW_CMD.test(t)) return false;
    if (WITHOUT_GO_AHEAD.test(t) && !FORBIDS_WITHOUT.test(t)) return true;
    if (publishGoAhead(t) || AUTOMATIC.test(t)) return true;
    return !GO_AHEAD.test(t);
  });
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
// "Under two minutes" is a software claim (founder 2026-12-28; widened 2027-01-01 to any copy about
// the software, such as listings and videos). On the site it stays on /product, the one page whose
// main offer is the software; a software-led post would need this list widened first.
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
    const text = fs.readFileSync(f, 'utf8');
    for (const u of indexNowProblems(text))
      hits.push(`${f}:${u.line} IndexNow and GSC only on the founder's separate go-ahead: ${u.text.slice(0, 90)}`);
    const lines = text.split('\n');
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

test('the IndexNow check catches submit-on-publish steps and spares go-ahead lines', () => {
  const flag = (text) => indexNowProblems(text).length > 0;
  for (const l of [
    'then submit via IndexNow (Bing) + GSC.',
    'publish fast, gate, internally link, IndexNow.',
    '1. **Multi-index** (after any publish/deploy): `npm run indexnow`;',
    'Submit them to IndexNow after the deploy',
    'Ship it.\nThen deploy.\nThen run `npm run indexnow`.',
    'Submit GSC sitemap after publishing.',
    'Run npm run indexnow without the founder go-ahead.',
    'Resubmit the sitemap in Search Console once it deploys.',
    // Codex review 2026-12-31: a command wrapped over lines
    'Submit the GSC\nsitemap\nafter publishing.',
    // the go-ahead in one list item does not cover the next item, or the next paragraph
    "- Submit the GSC sitemap only on the founder's separate go-ahead.\n- Then run `npm run indexnow`.",
    "IndexNow only on the founder's separate go-ahead.\n\nAfter deploy, run `npm run indexnow`.",
    // the go-ahead to publish is not the separate one (old trendjacking step 5)
    'On go-ahead: flip `draft: false`, internally link the piece, then submit via IndexNow (Bing) + GSC.',
    // Codex review 2026-12-31: the separate go-ahead is the one to publish
    "Get the founder's separate go-ahead to publish, then submit the GSC sitemap automatically.",
    "After the founder's separate go-ahead, submit to IndexNow automatically on every deploy.",
    "After the founder's separate go-ahead for the article, submit the GSC sitemap.",
    "Run `npm run indexnow` after the founder's separate go-ahead on the post.",
    // Codex 2026-12-31: anything other than indexing after "go-ahead for/to/on" is not indexing permission
    "After the founder's separate go-ahead for publication, submit the GSC sitemap.",
    "After the founder's separate go-ahead to submit the article, run npm run indexnow.",
    "After the founder's separate go-ahead to submit the newly written article, run npm run indexnow.",
    "After the founder's separate go-ahead to submit the Google article, run npm run indexnow.",
    "After the founder's separate go-ahead to submit the IndexNow article, run npm run indexnow.",
    "After the founder's separate go-ahead for submission to the editor, run npm run indexnow.",
    "After the founder's separate go-ahead to submit the article in the Google doc, run npm run indexnow.",
    "After the founder's separate go-ahead to submit the article to the Google doc, run npm run indexnow.",
    "After the founder's separate go-ahead for the Google doc, submit the GSC sitemap.",
    "Resubmit the GSC sitemap only on the founder's separate go-ahead to submit it.",
    "After the founder's separate go-ahead for the Google article, submit the GSC sitemap.",
    "Run npm run indexnow only on the founder's separate go-ahead to resubmit the post.",
    "Run `npm run indexnow` after the founder's separate go-ahead for the content.",
  ])
    assert.ok(flag(l), 'should flag: ' + l);
  for (const l of [
    'IndexNow/GSC only on his separate go-ahead.',
    "Submit to IndexNow (Bing) and GSC only on the founder's separate go-ahead (founder 2026-12-30).",
    "- [ ] IndexNow ONLY on the founder's separate go-ahead (founder 2026-12-30),\n      never automatically after deploy. Then run `npm run indexnow` and\n      resubmit the GSC sitemap.",
    '- IndexNow: 38 URLs -> HTTP 200 OK.',
    "Never run `npm run indexnow` without the founder's separate go-ahead.",
    "Resubmit the GSC sitemap only on the founder's separate go-ahead.",
    "Submit the GSC sitemap only on the founder's separate go-ahead for indexing.",
    "Run `npm run indexnow` only on the founder's separate go-ahead for IndexNow.",
    "Resubmit the GSC sitemap only on the founder's separate go-ahead to submit it to GSC.",
    "Resubmit the GSC sitemap only on the founder's separate go-ahead to resubmit the GSC sitemap.",
    "Run npm run indexnow only on the founder's separate go-ahead to submit the new URLs via IndexNow.",
    "Run npm run indexnow only on the founder's separate go-ahead for submission to IndexNow.",
    "Resubmit the GSC sitemap only on the founder's separate go-ahead to submit it to Google Search Console.",
    "Run npm run indexnow only on the founder's separate go-ahead to submit the newly written article to IndexNow.",
    "Run `npm run indexnow` only on the founder's separate go-ahead for the IndexNow submission.",
    "Submit the GSC sitemap only on the founder's separate go-ahead to submit the sitemap to Google.",
    "Submit the GSC sitemap only on the founder's separate go-ahead for indexing this article.",
    "Run npm run indexnow only on the founder's separate go-ahead for the IndexNow submission of this post.",
    // Codex review 2026-12-31: the condition after the command, wrapped, with a curly apostrophe
    'Submit the GSC sitemap\nonly after the founder\u2019s\nseparate go-ahead.',
    'Submit the GSC sitemap ' + '(stale-ok: quoted old step) after publishing.',
  ])
    assert.ok(!flag(l), 'should pass: ' + l);
  assert.deepEqual(
    indexNowProblems('# Heading\n\ntext\n\n- one\n- Submit the GSC\n  sitemap after deploy.').map((p) => p.line),
    [6]
  );
});
