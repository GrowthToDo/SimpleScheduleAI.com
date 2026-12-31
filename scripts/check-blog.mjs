#!/usr/bin/env node
/**
 * Pre-publish mechanical checks for blog posts.
 *
 * The single authoritative MECHANICAL pre-publish linter for blog posts.
 * Every HARD FAIL here is a true, unambiguous, deterministic defect. Anything
 * fuzzy or context-dependent is a WARN, so the gate passes cleanly on
 * already-compliant posts. Trust over coverage.
 *
 * Per docs/seo/GOVERNANCE.md this script (with check-links/publish-gate/smoke)
 * is the single authoritative home of every mechanical rule — the checklist is
 * judgment-only and points here. A new greppable rule gets added HERE (with a
 * test), never to a doc. Works on drafts and live posts equally — frontmatter
 * draft: status is reported but does not affect rule application, with one
 * exception: the [ADD: ...] / [NEED SOURCE: ...] marker rule (13b) FAILS a live
 * file and only WARNS on a draft, because drafts are expected to carry markers.
 *
 * Usage:
 *   npm run check-blog src/data/post/<slug>.md   — check one file
 *   npm run check-blog -- --all                  — check every .md in src/data/post/
 *   npm run check-blog -- --live                 — check only draft: false posts
 *   npm run check-blog -- --draft                — check only draft: true posts
 *   npm run check-blog -- --pages                — positioning WARNs over page and widget copy
 *                                                  (WARN-only; combine with --all to run both)
 *
 * Exit codes:
 *   0  every checked file passes every hard gate
 *   1  one or more files failed a hard gate
 *   2  invalid arguments / file not found
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, basename } from 'node:path';
import { checkFacts } from './lib/facts-rules.mjs';
import { checkPositioning } from './lib/positioning-rules.mjs';
import { overusedFamily, familyOf } from './lib/image-pool.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const POSTS_DIR = resolve(__dirname, '../src/data/post');
const IMAGE_POOL_PATH = resolve(__dirname, 'image-pool.json');

const COLOR = process.stdout.isTTY
  ? { red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', dim: '\x1b[90m', bold: '\x1b[1m', reset: '\x1b[0m' }
  : { red: '', green: '', yellow: '', dim: '', bold: '', reset: '' };

const PASS = `${COLOR.green}✓${COLOR.reset}`;
const FAIL = `${COLOR.red}✗${COLOR.reset}`;
const WARN = `${COLOR.yellow}⚠${COLOR.reset}`;

// AI-tone phrases that must not appear in our voice. Per checklist, verbatim
// Capterra/G2 reviewer quotes are exempted. We detect blockquote regions and
// skip them. Our paraphrasing must still avoid the phrase. This is the FULL
// checklist list.
const AI_TONE_PHRASES = [
  'delve',
  'dive into',
  "it's worth noting",
  'in conclusion',
  'in summary',
  'robust',
  'leverage',
  'game-changing',
  'seamless',
  'comprehensive solution',
  'transformative',
  'at the end of the day',
  'unlock',
  'harness',
  'navigating',
  'streamline',
  'serves as',
  'stands as',
  'marks a',
  'represents a',
  // Added 2026-08-10 from the no-ai-slop pattern list (github.com/petergyang/
  // no-ai-slop). Multi-word only; single words live in AI_TONE_WORDS below
  // because substring matching false-positives on them.
  'cutting-edge',
  'paradigm shift',
  'game changer',
  'this is huge',
];

// Single-word AI vocabulary, matched as EXPLICIT VERB FORMS only. Two false
// positives from the 2026-08-10 regression run forced this precision: a greedy
// stem caught "underutilized" (fine word) and, worse, "utilization review",
// which is a real hospital department and the subject of an entire article.
// The slop is the verb "utilize" standing in for "use"; the noun
// "utilization" is domain vocabulary and must pass. Same exemptions as
// AI_TONE_PHRASES: verbatim blockquotes and the canonical author bio.
const AI_TONE_WORDS =
  /\b(fosters?|fostered|fostering|utilizes?|utilized|utilizing|facilitates?|facilitated|facilitating|empowers?|empowered|empowering|supercharges?|supercharging|supercharged)\b/i;

// Founder word bans: reader-facing vocabulary the founder has rejected by
// name. This list exists because "arithmetic" was rejected verbally, never
// written down anywhere, and then shipped in 21 live posts and twice more in
// a single new one. Any word-level preference belongs HERE, in the linter, the
// same session it is given — not in a memory file or a themes doc, both of
// which depend on someone remembering to re-read them.
//
// WARN, not FAIL: each of these entered the corpus before its rule existed, so
// failing would block unrelated work. A corpus sweep is a separate, deliberate
// change the founder approves.
const FOUNDER_BANNED_WORDS = [
  ['arithmetic', 'use "the numbers" or "the math" (founder 2026-08-27)'],
  // Non-native usage. Our reader is a nurse manager in Texas; British idiom and
  // invented jargon both read as written by an outsider (founder 2026-08-31).
  ['fortnight', 'say "two weeks" (founder 2026-08-31)'],
  ['got worked', 'not nursing usage; say "the schedule your nurses actually worked" (founder 2026-08-31)'],
  // A CEO cold-read on 2026-09-01 said of "rota": "Nobody in a Texas hospital
  // says rota. I read it as a typo on the first pass."
  ['rota', 'say "schedule" or "roster" (cold read 2026-09-01)'],
  // Statute shorthand. The founder read "most expansion adults must show 80 hours"
  // in a Key Takeaway and asked "what are expansion adults?" (2026-11-09).
  // "Yes" used as a noun. The founder on "Put a number on every 'no weekends' yes":
  // "weird sentence" (2026-12-21). The lookahead keeps "a yes/no question" and
  // "a yes-or-no answer" legal.
  [
    '(?:(?:a|each|every|third|same) |[a-z]+["”] )yes(?![/-])',
    'do not use "yes" as a noun; say "agree to the request" (founder 2026-12-21)',
  ],
  ['expansion adults', 'say "adults who get Medicaid through an expansion" (founder 2026-11-09)'],
];

// BRITISH SPELLING. FAIL, not warn — unlike the list above, there is no context
// in an American corpus where these are right, so nothing gets grandfathered.
//
// Why it exists: critical-access-conversion-nurse-staffing shipped a whole draft
// in British spelling (licence, organising, judgement, labour) and the founder
// caught it by eye. A corpus sweep on 2026-09-01 then found "rota" in
// build-vs-buy, "licence" five times in why-nurse-managers-stop-using-
// scheduling-automation, and "judgement" in best-charge-nurse-scheduling-
// software, all live. Eye-checking a category this mechanical was always going
// to leak.
//
// Deliberately EXCLUDES centre/programme/cancelled/travelling: the first two
// appear in legitimate proper nouns we cite, and the last two are accepted
// American variants. High precision matters more than coverage here — a check
// that cries wolf gets waved through, which is how "arithmetic" shipped 21 times.
// Note the -is[ei] endings: they must not match "specialist" or "analysis".
const BRITISH_SPELLING =
  /\b(licence|judgement|labour|defence|behaviour|whilst|amongst|enrolment|fulfil|fulfilment|practise|(?:organi|speciali|analy|prioriti|recogni|utili)s(?:e|ed|ing|ation))\b/i;

// Structural AI-slop patterns (WARN, not fail: each has legitimate uses, so a
// human judges). Sourced from the no-ai-slop pattern list, scanned against the
// live corpus 2026-08-10 before adopting. Everything below scored ZERO live
// hits except binary-contrast, which appeared in 27 of 81 files.
const SLOP_STRUCTURES = [
  [
    'binary contrast ("X is not A, it is B")',
    /\b(is|are|it'?s|that'?s) not (a|an|the) [^,.;]{3,45}[,.] (it|they|that) (is|are|'?s|'?re) (a|an|the) /i,
  ],
  ['throat-clearing opener', /\b(here'?s the thing|let me be clear|make no mistake|the truth is,)/i],
  [
    'faux-insight setup',
    /\b(what (most people|nobody|everyone|no one) (gets? wrong|misses|tells you)|the part everyone misses)/i,
  ],
  ['rhetorical setup', /\b(what if i told you|think about it\.|ask yourself|picture this)/i],
  ['dramatic fragment', /(^|\s)(that'?s it\.|that'?s the whole (thing|point)\.|full stop\.|end of story\.)/i],
  ['interpretive metadiscourse', /\b(matters more than it sounds|the key point (here )?is|worth pausing on)/i],
  ['fake-profound kicker', /\b(the future (is|isn'?t) (already )?(here|coming)|that is the real (story|lesson))/i],
  ['negative listing', /\bnot [a-z]+\. not [a-z]+\./i],
  [
    'superficial -ing analysis',
    /,\s(highlighting|underscoring|showcasing|demonstrating) (the|its|their|a) [a-z]+ (commitment|dedication|focus)/i,
  ],
  // Widened 2026-08-14. The original list (secret/catch/best part/twist/kicker)
  // scored zero live hits, but the same construction was shipping under duller
  // nouns: "The pattern to notice:", "The pattern in these accounts:", "The
  // trade-off:". Same tell, same fix (state the claim directly), so the nouns
  // that actually appear in our corpus are now covered.
  // The defect is a NOUN-PHRASE FRAGMENT plus colon ("The catch: ...", "The
  // pattern to notice: ..."). A complete clause before the colon ("The trade-off
  // is clear: ...") is ordinary punctuation, not the tell, so the lookahead
  // excludes a following linking verb.
  [
    'colon reveal',
    /^\*?\*?(the (secret|catch|best part|twist|kicker|pattern|trade-?off|upshot|takeaway))(?!\s+(is|are|was|were|here|looks|seems|becomes|holds|runs))\b[^:.]{0,30}\*?\*?:/i,
  ],
];

// Unclear-referent openers (WARN). Added 2026-08-14 after the founder flagged
// the SAME defect four times in four different sentences of one article, and
// each round only the flagged sentence got fixed. The defect: a paragraph opens
// on an abstraction with no concrete referent in that sentence, so the reader
// has to hold the previous paragraph in mind to parse it. Real examples from
// that piece: "Going back is the hard direction" (back from what, to what),
// "A designation change rewrites what the roster has to produce" (designation
// of what), "That framing misses where it lands", "Leaving is close to
// paperwork" (leaving what).
//
// Scoped deliberately to PARAGRAPH-OPENING sentences. That is where a clarity
// read of the whole article found every remaining instance clustered, because
// transitions are written while the author holds the argument in mind and the
// reader does not. Scanning mid-paragraph would bury the signal: a pronoun one
// sentence after its noun is fine.
const UNCLEAR_REFERENT_OPENERS = [
  [
    'paragraph opens on a bare pronoun subject',
    /^(this|that|these|those|it|they)\s+(is|are|was|were|means?|makes?|does|do|can|will|would|should|has|have|had)\b/i,
  ],
  [
    'paragraph opens on a demonstrative plus an abstract noun',
    /^(this|that|these|those|the)\s+(framing|change|switch|move|shift|trade|direction|designation|category|provision|obligation|requirement|approach|distinction|difference|dynamic|pattern|logic|model|situation|process|point|thing)\b/i,
  ],
  [
    'paragraph opens on a bare gerund with no object',
    /^(leaving|going back|returning|converting|switching|moving|changing|coming back)\s+(is|are|was|were|means?|takes?|costs?)\b/i,
  ],
];

// Sentence-level unclear referents (WARN). Added 2026-10-26. The paragraph
// check above only reads paragraph OPENERS and caps at 5, so the founder kept
// finding vague pronouns mid-paragraph (theme C4, was T16, sharpened 2026-10-20; then
// again on a live article 2026-10-26: "By October 23, one of them had a signed
// contract" should have named "those 28 applications"). Two shapes:
//   (a) a sentence that opens on a bare pronoun or a demonstrative with no noun
//       after it ("They wrote:", "This means", "Those were"). A demonstrative
//       plus a concrete noun ("This guide", "These support terms") is the fix,
//       not the defect, so it passes.
//   (b) a partitive with no noun after it anywhere in a sentence ("one of
//       them", "most of those.", "two of these are").
// Low precision by design, like the paragraph check: read each hit as "would a
// reader who skimmed the previous sentence know what this points at?"
//
// It/Its are deliberately NOT in (a). Measured 2026-10-26 on 125 live files:
// 743 of 1,328 raw hits were it/its, almost all with one clear noun in the
// sentence just before ("When I Work is the budget option. It handles shift
// scheduling..."). The founder's C4 (was T16) cases are plural pronouns and this/that
// pointing back at a list, so it/its was dropped; a paragraph-initial "It is"
// is still read by the paragraph check (2c).
const REFERENT_PRONOUNS = new Set(['they', 'them', 'their']);
const REFERENT_DEMONSTRATIVES = new Set(['this', 'that', 'these', 'those', 'both', 'either']);
const REFERENT_AUX = new Set(
  (
    'is are was were be been being has have had does do did can cannot could will would should may might must ' +
    "isn't aren't wasn't weren't hasn't haven't hadn't doesn't don't didn't can't couldn't won't wouldn't shouldn't"
  ).split(' ')
);
// Words that, right after a demonstrative, mean no noun follows: adverbs and
// common verbs whose base or past form does not end in -s/-ed (the -s/-ed
// forms are caught by suffix below).
const REFERENT_NON_NOUN = new Set(
  (
    'also alone only still just often usually never always already again too all mostly rarely sometimes then now ' +
    'here there not matter mean make leave give put create change explain sound happen work apply show take raise ' +
    'add help let cover include require say tell hit cost feel look seem become depend come go get keep turn set cut ' +
    'wrote said told found showed made meant came went got became took gave ran fell rose left sat stood held ' +
    'brought bought paid sent kept lost won began grew drew knew saw led met read spent'
  ).split(' ')
);
// -s / -ed words that are nouns, so "This process" or "These needs" pass.
const REFERENT_S_NOUN = /(ss|us|is|ics|ws|ys|as|os)$/;
const REFERENT_ED_NOUN = new Set(['need', 'bed', 'speed', 'feed', 'seed', 'shed', 'red', 'hundred', 'breed']);
// Fixed phrases that open on a demonstrative but carry no referent problem.
// "That is 416 ÷ 11 nurses" continues a worked calculation, so it passes too.
const REFERENT_FIXED =
  /^(?:(?:that said|that way|either way|this way|that is,|that is to say|this one|that one|so that)\b|(?:this|that) (?:is|comes to|works out to)(?: about| roughly| only| just)? [\d$])/i;
// A short leading adverbial with a comma ("In 2025, they", "By October 23, those")
// is stripped so the pronoun behind it is still read as the opener.
const REFERENT_LEAD_IN =
  /^(?:(?:and|but|so|yet|or)\s+|(?:[\w$%'’-]+\s+){0,3}[\w$%'’-]+,\s+(?=(?:they|them|their|this|that|these|those|both|either)\b))/i;
const REFERENT_PARTITIVE =
  /\b(one|some|most|all|none|each|both|many|several|any|neither|either) of (them)\b|\bof (these|those)(?=\s*(?:[.,;:!?)]|$|(?:is|are|was|were|has|have|had|will|would|can|could)\b))/i;

// Returns a short reason when the sentence opens on a vague referent, else null.
function sentenceOpenerReferent(sentence) {
  let s = sentence.replace(/^[\s*_"'“‘([]+/, '');
  for (let k = 0; k < 2; k++) s = s.replace(REFERENT_LEAD_IN, '');
  if (REFERENT_FIXED.test(s)) return null;
  const m = s.match(/^([A-Za-z]+)(['’](?:s|re|ll|d|ve))?\b\s*(\S*)/);
  if (!m) return null;
  const word = m[1].toLowerCase();
  const contraction = m[2];
  const nextRaw = m[3] || '';
  // Drop a possessive so "This year's" reads as demonstrative + noun.
  const next = nextRaw
    .toLowerCase()
    .replace(/['’]s$/, '')
    .replace(/[^a-z'’]/g, '');
  if (REFERENT_PRONOUNS.has(word)) return `opens on a bare pronoun "${m[1]}${contraction || ''}"`;
  if (!REFERENT_DEMONSTRATIVES.has(word)) return null;
  const why = `opens on "${m[1]}${contraction || ''}" with no noun after it`;
  if (contraction) return why;
  // Punctuation or end straight after the demonstrative: "This, in turn," / "That."
  if (nextRaw === '' || /^[.,;:!?)]/.test(nextRaw)) return why;
  if (/^\d/.test(next) || next === '') return null;
  // A hyphenated compound ("This count-based approach") is a modifier before
  // a noun, not a verb, even when it ends in -ed or -s.
  if (/[a-z]-[a-z]/i.test(nextRaw)) return null;
  if (REFERENT_AUX.has(next) || REFERENT_NON_NOUN.has(next)) return why;
  // "Those who work nights" defines its referent in place.
  if (word === 'those' && /^(who|whose|with|without|in|on|at|of|that|which|under|over|above|below)$/.test(next)) {
    return null;
  }
  if (word === 'both' || word === 'either') return null;
  // Singular demonstrative + an -s word is almost always a verb ("This means",
  // "That leaves"); plurals take nouns ending in -s, so the rule is singular-only.
  if ((word === 'this' || word === 'that') && /s$/.test(next) && !REFERENT_S_NOUN.test(next)) return why;
  if (/ed$/.test(next) && !REFERENT_ED_NOUN.has(next)) return why;
  return null;
}

// Split a block (one or more wrapped source lines) into sentences, each tagged
// with the source line it starts on. Links collapse to their text, URLs and
// inline code are dropped, so a period inside a URL does not split.
function splitSentences(parts) {
  let joined = '';
  const starts = [];
  for (const { text, lineNo } of parts) {
    const clean = text
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/`[^`]*`/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) continue;
    if (joined) joined += ' ';
    starts.push({ at: joined.length, lineNo });
    joined += clean;
  }
  if (!joined) return [];
  const cuts = [0];
  for (const m of joined.matchAll(/(?<=[.!?:]["'”’*_)]*)\s+(?=["'“‘*_(]*[A-Z0-9$])/g)) {
    cuts.push(m.index + m[0].length);
  }
  return cuts.map((at, k) => ({
    sentence: joined.slice(at, cuts[k + 1] ?? joined.length).trim(),
    lineNo: starts.filter((s) => s.at <= at).pop().lineNo,
  }));
}

// Anything in this list is forbidden anywhere (including blockquotes — these
// are formatting characters, not vocabulary, so the reviewer-quote exemption
// does not apply).
const FORBIDDEN_DASHES = [
  { char: '—', name: 'em-dash' },
  { char: '–', name: 'en-dash' },
];

// Retired pilot language from the 2026 spring offer (a 60-day pilot with an
// application page). Any of these in the body is a hard failure. The free pilot
// itself came back on 2026-12-30 as a 30-day offer (founder): "free pilot" is
// allowed again, and PILOT_LENGTH_RE below fails any other length.
const RETIRED_PILOT_STRINGS = [
  '/pilot',
  'Apply for a Pilot Spot',
  'Claim a Pilot Spot',
  '60-day pilot',
  'Get a Free Schedule Review',
];

// The only free start is 30 days: the service's 30-day free pilot (counted from
// the first schedule) and the software's 30-day free trial (counted from
// go-live). Source: docs/seo/positioning-registry.md, `free-start` row.
const PILOT_LENGTH_RE =
  /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fourteen|fifteen|thirty|sixty|ninety)[- ](day|week|month)s?[- ](?:free[- ])?(pilot|trial)\b/gi;
const isThirtyDays = (n, unit) => (n === '30' || n.toLowerCase() === 'thirty') && unit.toLowerCase() === 'day';

// The CTA box: a <div> whose class carries both `rounded-xl` and `bg-primary/5`
// (in any order), or the older template's `rounded-xl bg-blue-50`. Each box is
// returned whole, matched to its own closing </div> by depth. Info boxes write
// `rounded-xl border ... bg-blue-50` and are not CTA boxes.
export function findCtaBoxes(text) {
  const boxes = [];
  const openRe = /<div\b[^>]*\bclass=["']([^"']*)["'][^>]*>/gi;
  let m;
  while ((m = openRe.exec(text))) {
    const cls = m[1].split(/\s+/);
    const isBox =
      (cls.includes('rounded-xl') && cls.includes('bg-primary/5')) || /\brounded-xl bg-blue-50\b/.test(m[1]);
    if (!isBox) continue;
    const tagRe = /<div\b[^>]*>|<\/div>/gi;
    tagRe.lastIndex = m.index + m[0].length;
    let depth = 1;
    let end = text.length;
    let tag;
    while ((tag = tagRe.exec(text))) {
      depth += tag[0][1] === '/' ? -1 : 1;
      if (depth === 0) {
        end = tag.index + tag[0].length;
        break;
      }
    }
    boxes.push(text.slice(m.index, end));
    openRe.lastIndex = end;
  }
  return boxes;
}

// Setup-timeline canon violations (HARD). SERVICE mode carries exactly two
// numbers and they are never interchangeable: onboarding is 3 to 5 BUSINESS
// days, the first schedule arrives INSIDE TWO WEEKS. Every pattern below is a
// way the two got collapsed into one, all of them found live on 2026-08-10.
const SETUP_TIMELINE_VIOLATIONS = [
  {
    re: /(first schedule|drafts?|schedules?|delivered|delivers|arrives?|go(es)? live|live)[^.]{0,40}\b48 hours\b/i,
    why: 'a 48-hour delivery claim',
  },
  { re: /\b48 hours\b[^.]{0,40}(from|of)\s+(your\s+)?(excel\s+)?(staff\s+)?roster/i, why: 'a 48-hour delivery claim' },
  { re: /\b(live|operational|running)\s+in\s+days\b/i, why: 'an unquantified "in days" delivery claim' },
  { re: /\bgoes?\s+live\s+in\s+days\b/i, why: 'an unquantified "in days" delivery claim' },
  { re: /\b3\s*(-|–|to)\s*5\s*days\b/i, why: 'onboarding stated in calendar days rather than business days' },
  {
    re: /(go-?live|goes live)[^.]{0,25}3 to 5 business days/i,
    why: 'the onboarding number used as the go-live number',
  },
];

// Canonical booking host fragment for the secondary CTA.
const BOOKING_URL_FRAGMENT = 'cal.com/gautham-8bdvdx';

// Sources-section brand -> expected domain map. Keys are lowercase and
// word-boundary matched against the label text (before the first comma or
// bracket) on a numbered Sources line. If the label mentions a brand but the
// link's URL host does not end with the mapped domain, that is a hard fail.
const SOURCE_BRAND_DOMAINS = {
  findlaw: 'findlaw.com',
  cornell: 'cornell.edu',
  ecfr: 'ecfr.gov',
  cms: 'cms.gov',
  cdc: 'cdc.gov',
  niosh: 'cdc.gov',
  ahrq: 'ahrq.gov',
  jama: 'jamanetwork.com',
  'nsi nursing': 'nsinursingsolutions.com',
  'american nurses association': 'nursingworld.org',
  aonl: 'aonl.org',
  rhihub: 'ruralhealthinfo.org',
  'rural health information hub': 'ruralhealthinfo.org',
  dol: 'dol.gov',
  bls: 'bls.gov',
  'texas legislature': 'statutes.capitol.texas.gov',
  hrsa: 'hrsa.gov',
  pubmed: 'nih.gov',
  'national nurses united': 'nationalnursesunited.org',
};

function readFile(path) {
  try {
    return readFileSync(path, 'utf8').split(/\r?\n/);
  } catch (err) {
    console.error(`${FAIL} cannot read ${path}: ${err.message}`);
    process.exit(2);
  }
}

/**
 * Parse YAML-ish frontmatter. Captures top-level `key: value` pairs AND one
 * level of nested keys (e.g. `metadata:` followed by an indented `canonical:`),
 * exposing the deepest nested leaf on `fm` directly (so `fm.canonical` resolves
 * even though canonical is nested under `metadata:`). Top-level keys win over
 * nested keys of the same name.
 */
function extractFrontmatter(lines) {
  if (lines[0] !== '---') return null;
  const end = lines.indexOf('---', 1);
  if (end === -1) return null;
  const fm = {};
  const nested = {};
  let currentParent = null;
  let parentIndent = 0;
  for (let i = 1; i < end; i++) {
    const raw = lines[i];
    if (raw.trim() === '') continue;
    const indentMatch = raw.match(/^(\s*)/);
    const indent = indentMatch ? indentMatch[1].length : 0;
    const kv = raw.match(/^(\s*)([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[2];
    const value = kv[3];
    if (indent === 0) {
      // Top-level key.
      currentParent = value === '' ? key : null;
      parentIndent = indent;
      if (value !== '') fm[key] = value;
    } else if (currentParent && indent > parentIndent) {
      // One level of nesting under the most recent parent-with-no-value.
      if (value !== '') nested[key] = value;
    }
  }
  // Merge nested leaves without clobbering top-level keys of the same name.
  for (const [k, v] of Object.entries(nested)) {
    if (!(k in fm)) fm[k] = v;
  }
  fm._end = end;
  return fm;
}

// Strip surrounding single/double quotes from a frontmatter scalar.
function unquote(v) {
  if (!v) return v;
  const t = v.trim();
  if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
    return t.slice(1, -1);
  }
  return t;
}

// Extract excerpt text, handling single-line and YAML folded (`>`/`|`) blocks.
// The frontmatter parser does not capture folded continuation lines, so read
// them straight from the raw lines between `excerpt:` and the next top-level key.
function getExcerptText(lines, fmEnd) {
  const idx = lines.findIndex((l, i) => i < fmEnd && /^excerpt:/.test(l));
  if (idx === -1) return '';
  const inline = (lines[idx].match(/^excerpt:\s*(.*)$/)?.[1] || '').trim();
  if (inline && !/^[>|][-+]?$/.test(inline)) return unquote(inline);
  const parts = [];
  for (let i = idx + 1; i < fmEnd; i++) {
    if (/^\S/.test(lines[i])) break;
    if (lines[i].trim()) parts.push(lines[i].trim());
  }
  return parts.join(' ');
}

function inBlockquote(line) {
  return /^\s*>/.test(line);
}

function tocRange(lines) {
  const start = lines.findIndex((l) => /^##\s+Table of Contents/.test(l));
  if (start === -1) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^##\s/.test(lines[i])) {
      end = i;
      break;
    }
  }
  return { start, end };
}

/**
 * GitHub-style heading slug, matching Astro's auto-generated heading IDs:
 * lowercase; drop any character that is not alphanumeric, space, or hyphen
 * (so `?`, `.`, `:`, `&`, parentheses are removed); trim; spaces -> hyphens;
 * collapse runs of hyphens. Markdown link syntax inside the heading is reduced
 * to its visible text first.
 */
function slugify(text) {
  return stripInlineMarkup(text)
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// Reduce inline markdown/HTML in a heading or TOC label to plain visible text:
// [text](url) -> text, drop emphasis markers, strip stray tags.
function stripInlineMarkup(text) {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // [text](url) -> text
    .replace(/[*_`]+/g, '') // emphasis / code markers
    .replace(/<[^>]+>/g, '') // stray inline HTML
    .trim();
}

// Collect markdown ATX headings (level 2..6) from the body with their plain text.
function collectHeadings(lines, fromOffset) {
  const headings = [];
  lines.forEach((line, i) => {
    const m = line.match(/^(#{2,6})\s+(.*)$/);
    if (m) {
      const text = stripInlineMarkup(m[2]);
      headings.push({ level: m[1].length, text, raw: m[2].trim(), slug: slugify(m[2]), lineNo: fromOffset + i + 1 });
    }
  });
  return headings;
}

// Color-utility detector. Returns true only for genuine Tailwind COLOR
// utilities (bg-/text-/border- followed by a palette color + shade, or a
// named color). Layout utilities like text-left, text-xs, border-b,
// border-collapse, border-2 are NOT colors and return false — this is what
// keeps the dark-mode table check from false-positiving.
const NAMED_COLORS = new Set(['white', 'black', 'transparent', 'current', 'inherit']);
function colorPrefixOf(cls) {
  // cls is a bare utility token, possibly with a variant prefix already stripped.
  const m = cls.match(/^(bg|text|border)-(.+)$/);
  if (!m) return null;
  const prefix = m[1];
  const rest = m[2];
  // Named color, e.g. bg-white, text-black.
  if (NAMED_COLORS.has(rest)) return prefix;
  // Palette color + numeric shade, e.g. slate-100, blue-700, red-500.
  // Also tolerate an opacity suffix (blue-700/50) and arbitrary values.
  if (/^[a-z]+-\d{2,3}(\/\d{1,3})?$/.test(rest)) return prefix;
  if (/^\[#?[0-9a-fA-F]{3,8}\]$/.test(rest)) return prefix; // arbitrary hex value
  // Everything else (left, center, xs, sm, lg, b, b-2, t, collapse, 2, x, y...)
  // is a layout/size/style utility, not a color.
  return null;
}

function check(file) {
  const path = resolve(file);
  const lines = readFile(path);
  const fm = extractFrontmatter(lines);
  const body = lines.slice(fm ? fm._end + 1 : 0);
  const bodyOffset = fm ? fm._end + 1 : 0;
  const failures = [];
  const warnings = [];

  const fail = (rule, lineNo, snippet) => failures.push({ rule, lineNo, snippet });
  const warn = (rule, lineNo, snippet) => warnings.push({ rule, lineNo, snippet });

  const selfSlug = basename(path, '.md');
  const bodyText = body.join('\n');

  // --- HARD GATES ---

  // 1. No em-dashes or en-dashes anywhere (including frontmatter and blockquotes).
  lines.forEach((line, i) => {
    for (const d of FORBIDDEN_DASHES) {
      if (line.includes(d.char)) fail(`No ${d.name}s`, i + 1, line.trim().slice(0, 100));
    }
  });

  // 1b. No markdown link inside an HTML block. In CommonMark a line that
  //     starts with a tag opens an HTML block that runs to the next blank
  //     line, and markdown inside it is NOT parsed, so `[FLSA](https://...)`
  //     ships to readers as literal brackets. Found live on 2026-12-10 in 7
  //     posts (table cells, card text, Our Take boxes). Use <a href> there.
  {
    let inHtml = false;
    let inFence = false;
    body.forEach((line, i) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return;
      if (line.trim() === '') {
        inHtml = false;
        return;
      }
      if (!inHtml && /^\s{0,3}<[a-zA-Z!/]/.test(line)) inHtml = true;
      if (!inHtml) return;
      const md = line.match(/\[[^\]\n]+\]\((?:\/|https?:)[^)\s]*\)/);
      if (md)
        fail(
          'Markdown link inside an HTML block renders as raw text — use <a href="...">',
          bodyOffset + i + 1,
          md[0].slice(0, 100)
        );
    });
  }

  // 2. No AI-tone phrases in our voice (blockquotes exempt — verbatim quotes
  //    can contain the word, our paraphrasing cannot). The canonical italic
  //    author-bio line is also exempt: its exact wording ("He serves as Deputy
  //    General Manager of Operations at Apollo Hospitals") is mandated verbatim
  //    by the checklist, so "serves as" there is required, not AI-slop.
  body.forEach((line, i) => {
    if (inBlockquote(line)) return;
    if (/_\[Pradeep Pandey\]\(\/about\/pradeep-pandey\)/.test(line)) return;
    const lower = line.toLowerCase();
    for (const phrase of AI_TONE_PHRASES) {
      if (lower.includes(phrase)) {
        // Skip URLs (e.g. "navigating" appears in some URL slugs).
        const stripped = lower.replace(/https?:\/\/\S+/g, '');
        if (stripped.includes(phrase)) {
          fail(`AI-tone "${phrase}"`, bodyOffset + i + 1, line.trim().slice(0, 100));
          break;
        }
      }
    }
    const wordHit = line.replace(/https?:\/\/\S+/g, '').match(AI_TONE_WORDS);
    if (wordHit) fail(`AI-tone "${wordHit[0]}"`, bodyOffset + i + 1, line.trim().slice(0, 100));
    for (const [word, guidance] of FOUNDER_BANNED_WORDS) {
      if (new RegExp(`\\b${word}\\b`, 'i').test(line.replace(/https?:\/\/\S+/g, ''))) {
        warn(`Founder-banned word "${word}": ${guidance}`, bodyOffset + i + 1, line.trim().slice(0, 100));
      }
    }
    // Quotes are exempt, and this carve-out is load-bearing rather than
    // defensive: the first corpus run flagged Portia A.'s Capterra review, which
    // really does say "organised". Correcting a reviewer's spelling falsifies a
    // citation, so both quote forms are stripped before matching — block quotes
    // (a leading >) and inline quoted spans. Everything outside them is our own
    // prose and gets the American form.
    if (!line.trim().startsWith('>')) {
      const brit = line
        .replace(/https?:\/\/\S+/g, '')
        .replace(/"[^"]*"|“[^”]*”/g, '')
        .match(BRITISH_SPELLING);
      if (brit) {
        fail(
          `British spelling "${brit[0]}" — our reader is a nurse manager in Texas`,
          bodyOffset + i + 1,
          line.trim().slice(0, 100)
        );
      }
    }
  });

  // 2a-quinquies. MINIMUM VISUAL ELEMENTS BY POST TYPE.
  //
  // Checklist line 206 has required this since June: 3 for BOFU/how-to, 2 for
  // vs-service and comparison MOFU, 1 for MOFU/TOFU, 0 for glossary. It was a
  // manual tick-box, so it leaked. A founder spot-check on 2026-09-01 asked
  // whether recent posts actually carry their figures and tables; six of the
  // twelve most recent pieces did not, and four had zero.
  //
  // What counts: a markdown table, an HTML <table>, or a Tailwind `not-prose`
  // block presenting data. What does NOT count is chrome that appears on almost
  // every post — the Our Take box and the closing CTA panel. Without that
  // exclusion every post scores 2 for free and the check is worthless, which is
  // exactly how the eyeball version of it passed these six.
  //
  // BUG FIXED SAME DAY, and it is the reason this comment is long. The first
  // version counted only `<div class="not-prose">` and markdown pipes, so it
  // missed every HTML table wrapped in `<figure class="not-prose">` — which is
  // how most of this corpus's tables are actually built. It reported 21 posts
  // below the minimum when the real number is far smaller, and it nearly caused
  // tables to be added to posts that already had them. Count <table> directly,
  // and count a not-prose wrapper only when it does NOT contain a <table>, so a
  // figure-wrapped table is one visual rather than two.
  const VISUAL_MIN = { bofu: 3, comparison: 2, 'vs-service': 2, mofu: 1, tofu: 1, glossary: 0 };
  const vPostType = fm && fm.postType ? unquote(fm.postType).toLowerCase() : null;
  if (vPostType && VISUAL_MIN[vPostType] !== undefined) {
    let tableCount = (bodyText.match(/<table[\s>]/g) || []).length;
    for (let i = 1; i < body.length; i++) {
      const sep = body[i];
      if (sep.includes('|') && /^\s*\|?[\s:|-]*-[\s:|-]*\|/.test(sep) && body[i - 1].includes('|')) tableCount++;
    }
    const divBlocks = [...bodyText.matchAll(/<div class="not-prose[\s\S]*?<\/div>\s*(?=\n\n|\n##|$)/g)].map(
      (m) => m[0]
    );
    const dataDivs = divBlocks.filter(
      (d) => !/Our Take|cal\.com|href="\/how-it-works"|href="\/contact"/.test(d) && !/<table[\s>]/.test(d)
    ).length;
    const visuals = tableCount + dataDivs;
    const needed = VISUAL_MIN[vPostType];
    if (visuals < needed) {
      warn(
        `Only ${visuals} data visual(s) for postType "${vPostType}" — checklist minimum is ${needed} (tables and data blocks count; Our Take and the CTA panel do not)`,
        1,
        ''
      );
    }
  }

  // 2a-quater. BODY SHOULD OPEN WITH KEY TAKEAWAYS. WARN, and deliberately so.
  //
  // Founder question 2026-09-01, on free-nurse-scheduling-software: "we go for KT
  // then excerpt, why have we switched that here?" Nothing had been switched —
  // that post has opened on prose since June. But the question exposed a real
  // split nobody had recorded: 52 live posts open on `## Key Takeaways` and 45
  // open on an intro paragraph. The three most recent posts are all KT-first, so
  // the house style drifted that way without a decision being written down.
  //
  // Founder's call: apply it to new work, do not churn the 45 existing posts.
  // Hence WARN — it flags the shape on anything being written or edited now, and
  // an old post that trips it is not a failure, it is a candidate. If the corpus
  // is ever standardised, promote this to fail().
  const firstBodyLine = body.find((l) => l.trim());
  if (firstBodyLine && !/^##\s+Key Takeaways/.test(firstBodyLine.trim())) {
    warn(
      'Body does not open with "## Key Takeaways" — house style since 2026-09-01 puts KT first and lets the excerpt do the intro job',
      bodyOffset + body.indexOf(firstBodyLine) + 1,
      firstBodyLine.trim().slice(0, 100)
    );
  }

  // 2a-ter. STATED COUNT vs THE LIST UNDER IT. FAIL — this is arithmetic against
  // the post's own text, not a judgment call.
  //
  // build-vs-buy shipped "Three situations, stated plainly" over a list of four,
  // through every gate, and the founder caught it by eye. Scoped tightly so it
  // stays silent: the number must sit in a NON-list line whose very next
  // non-blank line opens a "**1. " run. A looser first draft of this check fired
  // on "five years" inside item 2 and on numbers buried mid-list; this version
  // produces ZERO hits across all 133 live files and one hit on the pre-fix post.
  //
  // What it CANNOT catch, and why theme C12 (was T25) exists: the same post repeated the
  // error in an FAQ answer ("Only in the three situations above") where no list
  // follows, so the count has nothing to be checked against. A stated count that
  // refers backwards is still a human read.
  const COUNT_WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const isListLine = (l) => /^\s*([-*+]\s|\d+\.\s|\*\*\d+\.\s)/.test(l);
  body.forEach((line, i) => {
    if (isListLine(line)) return;
    const said = line.match(/\b(two|three|four|five|six|seven|eight|nine|ten)\b/i);
    if (!said) return;
    let j = i + 1;
    while (j < body.length && body[j].trim() === '') j++;
    if (!/^\*\*1\.\s/.test(body[j] || '')) return;
    let listMax = 1;
    for (let k = j; k < Math.min(j + 60, body.length); k++) {
      if (/^#{2,3} /.test(body[k])) break;
      const n = body[k].match(/^\*\*(\d+)\.\s/);
      if (n) listMax = Math.max(listMax, Number(n[1]));
    }
    const claimed = COUNT_WORDS[said[1].toLowerCase()];
    if (claimed !== listMax) {
      fail(
        `Says "${said[1]}" but the list below it has ${listMax} items`,
        bodyOffset + i + 1,
        line.trim().slice(0, 100)
      );
    }
  });

  // 2a-bis. Reader-comprehension checks, added 2026-08-27 after the Baylor
  // shift post shipped green through every gate and then took three rounds of
  // founder feedback, all of it comprehension rather than mechanics.
  //
  // (i) COINED SHORTHAND USED BEFORE IT IS EXPLAINED. The post invented
  // "32-for-24" while drafting a table, then used it in Key Takeaways and two
  // later sections. To the author it was defined by the table; to a reader
  // arriving at the takeaways it was noise. Shorthand of the form <n>-for-<n>
  // or <n>/<n> must be spelled out in words ("36 hours for 24 worked") at or
  // before its first use.
  //
  // (ii) DOMAIN JARGON WITH NO PLAIN-LANGUAGE GLOSS. Terms a nurse manager
  // will not know cold need explaining the first time they appear. The trigger
  // was "the regular rate", which the post used four times before ever saying
  // it means the hourly figure overtime is calculated from.
  //
  // Both WARN: each has legitimate uses (a glossary post defining the term, a
  // verbatim quote), so a human decides.
  const SHORTHAND_RE = /\b\d{1,3}-for-\d{1,3}\b/;
  const JARGON_TERMS = [
    ['regular rate', /\b(hourly figure|rate .{0,40}overtime is (calculated|figured) from|all .{0,30}pay divided by)/i],
    ['8-and-80', /\b(14-day|fourteen-day|80 hours? in)/i],
    ['FTE', /\b(full-time equivalent|full time equivalent)/i],
  ];
  {
    const seenShorthand = new Set();
    body.forEach((line, i) => {
      if (inBlockquote(line)) return;
      const m = line.match(SHORTHAND_RE);
      if (m && !seenShorthand.has(m[0])) {
        seenShorthand.add(m[0]);
        // Spelled out on the same line, or anywhere earlier in the body?
        const upTo = body.slice(0, i + 1).join(' ');
        const [a, b] = m[0].split('-for-');
        const spelledOut = new RegExp(`${a}\\s*hours?\\s+for\\s+${b}`, 'i').test(upTo);
        if (!spelledOut) {
          warn(
            `Coined shorthand "${m[0]}" used before it is spelled out — write "${a} hours for ${b} worked" at first use`,
            bodyOffset + i + 1,
            line.trim().slice(0, 100)
          );
        }
      }
    });
  }
  {
    const flagged = new Set();
    body.forEach((line, i) => {
      if (inBlockquote(line)) return;
      for (const [term, glossRe] of JARGON_TERMS) {
        if (flagged.has(term)) continue;
        if (!new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(line)) continue;
        flagged.add(term);
        // Gloss must appear on this line or an adjacent one.
        const window = body.slice(Math.max(0, i - 1), i + 2).join(' ');
        if (!glossRe.test(window)) {
          warn(
            `Jargon "${term}" appears with no plain-language gloss at first use`,
            bodyOffset + i + 1,
            line.trim().slice(0, 100)
          );
        }
      }
    });
  }

  // 2a-ter. Rules moved OUT of founder-feedback-themes.md and into code, so the
  // themes file stays short enough to be read in full on every publish. The
  // founder's standing constraint is that an unread checklist catches nothing,
  // so anything mechanizable belongs here, not there. Added 2026-08-31.
  //
  // (i) CANONICAL ACTION HEADING. The founder flagged "What Should You Do This
  // Week?" as ungrammatical for a heading. The corpus was three-way split: 63
  // files on the house form, 27 on the question form, 14 with a stray question
  // mark. Normalized to 104 via scripts/normalize-action-heading.mjs, so this
  // can be a hard failure rather than a warning.
  //
  // (ii) SYSTEM AND WEB JARGON (was theme T21). Status codes and internal
  // vocabulary in reader-facing prose. Origin: "their pricing URL returns a
  // 404" — the founder's note was "Our ICP dont know 404". Translate to what
  // the reader would observe.
  {
    const badActionHeadings = [/^## What Should You Do This Week\??$/i, /^## What to Do This Week\?$/i];
    body.forEach((line, i) => {
      for (const re of badActionHeadings) {
        if (re.test(line.trim())) {
          fail(
            `Action heading must be exactly "## What to Do This Week" (no question, no question mark)`,
            bodyOffset + i + 1,
            line.trim().slice(0, 100)
          );
        }
      }
    });

    // (iii) FALSE VENDOR OWNERSHIP. OnShift is a ShiftKey brand, verified at
    // onshift.com/company/about-us ("OnShift, a ShiftKey brand") on 2026-08-31.
    // It is NOT and never was part of Workday. The competitor dossier has said
    // "NEVER 'now part of Workday'" since 2026-08-25 and recorded the claim
    // recurring in two drafts; it was nonetheless live in two posts until
    // 2026-08-31, including a whole OnShift section premised on it. A dossier
    // line alone clearly does not hold this one, so it is a hard failure.
    body.forEach((line, i) => {
      if (/OnShift[^.\n]{0,60}Workday|Workday[^.\n]{0,60}OnShift/i.test(line)) {
        fail(
          'OnShift is a ShiftKey brand, never "part of Workday" — see competitor-dossier.md',
          bodyOffset + i + 1,
          line.trim().slice(0, 100)
        );
      }
    });

    // (iv) AI-ILLUSTRATION CREDIT ON POOL IMAGES. Founder 2026-08-31: "Have you
    // stopped writing AI illustration below the images?" The answer was yes, by
    // drift rather than decision. 8 pool-image posts carried the credit and 13
    // did not, including every recent publish, while the template renders the
    // field. Backfilled via scripts/add-image-credit.mjs, and a failure here so
    // it cannot drift again.
    if (fm && fm.image && unquote(fm.image).startsWith('~/assets/images/pool/') && !fm.imageCredit) {
      fail("Pool image needs `imageCredit: 'AI-generated illustration'` in frontmatter", 0, '');
    }

    // (iv-b) LINK ON THE WORD "EXAMPLE". Founder 2026-12-21, on "Take our
    // [example roster](...) of 11 nurses": "why is the hyperlink on example
    // roster? giving wrong sense". The reader expects the roster and gets a
    // guide. Zero live hits when added.
    body.forEach((line, i) => {
      for (const m of line.matchAll(/\[([^\]]*\bexample\b[^\]]*)\]\(\/[^)]*\)/gi)) {
        warn(
          'Link sits on the word "example": link the name of the guide it opens instead (founder 2026-12-21)',
          bodyOffset + i + 1,
          m[1].slice(0, 100)
        );
      }
    });

    // (v) KEY TAKEAWAYS WITH NO LINKS. Founder 2026-08-31: "No hyperlink/internal
    // link for KT section or initial bits?" The takeaways are the most-read part
    // and often the only part read, so a reader who stops there should still have
    // somewhere to go. WARN, because a short glossary post may legitimately have
    // none.
    {
      const ktStart = body.findIndex((l) => /^##\s+Key Takeaways/i.test(l));
      if (ktStart >= 0) {
        const ktEnd = body.findIndex((l, i) => i > ktStart && /^##\s/.test(l));
        const ktBlock = body.slice(ktStart, ktEnd > ktStart ? ktEnd : body.length).join('\n');
        if (!/\]\((https?:\/\/|\/)/.test(ktBlock)) {
          warn(
            'Key Takeaways contains no link — a reader who stops there has nowhere to go',
            bodyOffset + ktStart + 1,
            ''
          );
        }
      }
    }

    const WEB_JARGON = [
      [/\b(?:returns?|throw(?:s|ing)?|gives?)\s+a\s+40\d\b/i, 'say what the reader sees, e.g. "the page is missing"'],
      [/\b40[34]\b(?!\s*(?:CFR|TAC|CCR))/, 'a status code means nothing to a nurse manager'],
      [/\b50\d\s+error\b/i, 'describe the failure, not the code'],
      [/\bHTTP\b/, 'internal vocabulary'],
      [/\bAPI endpoint\b/i, 'internal vocabulary'],
    ];
    body.forEach((line, i) => {
      if (inBlockquote(line)) return;
      const stripped = line.replace(/https?:\/\/\S+/g, '').replace(/`[^`]*`/g, '');
      for (const [re, why] of WEB_JARGON) {
        if (re.test(stripped)) {
          warn(`System/web jargon in reader-facing prose: ${why}`, bodyOffset + i + 1, line.trim().slice(0, 100));
          break;
        }
      }
    });
  }

  // 2b. Structural AI-slop patterns, WARN so a human judges each one. On the
  // binary contrast the founder's ruling (2026-08-10) is stricter than the
  // first pass: a defensible instance is still a prominent AI tell, and the
  // claim reads stronger stated directly, so every occurrence is flagged rather
  // than capped. Swept to zero across the live corpus the same day.
  body.forEach((line, i) => {
    if (inBlockquote(line)) return;
    for (const [name, re] of SLOP_STRUCTURES) {
      if (re.test(line)) warn(`AI-slop structure: ${name}`, bodyOffset + i + 1, line.trim().slice(0, 100));
    }
  });

  // 2c. Unclear-referent paragraph openers, WARN so a human judges each one.
  // A hit is not automatically wrong: an opener whose referent is genuinely
  // obvious reads fine. The question the WARN asks is "could a reader who has
  // forgotten the previous paragraph parse this sentence?" If yes, ignore it.
  //
  // ADOPTION BASELINE, corrected 2026-08-14 after reading all 67 live hits.
  // The first estimate ("most are real", written off a sample) was WRONG. Of 67
  // openers on live posts, roughly 61 are ordinary cohesive prose whose referent
  // sits in the immediately preceding sentence: "That difference cascades" right
  // after naming the difference, "Those are legitimate questions" right after
  // listing them. Rewriting those would damage the prose and add repetition.
  //
  // So this WARN has LOW precision by design, and that is acceptable for a
  // question-shaped check, but it must never be treated as a to-do list. The
  // six genuine hits found in the full read were: a bare "It" whose product
  // referent sat a paragraph up, one vague "This switch", and three colon
  // reveals that the slop-pattern regex was too narrow to catch (see the widened
  // pattern above). All six are fixed; the remainder were deliberately left.
  //
  // Read a hit as a question, never a verdict: could a reader who has forgotten
  // the previous paragraph parse this sentence? Usually yes. Capped per file so
  // a legacy post cannot flood its own report.
  {
    const UNCLEAR_REFERENT_CAP = 5;
    let unclearReferentHits = 0;
    let prevBlank = true;
    let inFence = false;
    // A paragraph that directly answers a heading has its referent in that
    // heading, and answer-first capsules under question H2s are the house
    // style, so those openers are exempt. Same for an FAQ answer under its
    // bold question line. Without this exemption the check flags the pattern
    // the style guide asks for.
    let lastNonBlank = '';
    body.forEach((line, i) => {
      const raw = line.trim();
      if (/^```/.test(raw)) inFence = !inFence;
      const blank = raw === '';
      if (inFence || blank || /^```/.test(raw)) {
        prevBlank = blank;
        return;
      }
      const isOpener = prevBlank;
      const precededByHeading = /^#{1,6}\s/.test(lastNonBlank) || /^\*\*.+\?\*\*$/.test(lastNonBlank);
      prevBlank = false;
      lastNonBlank = raw;
      if (!isOpener || precededByHeading) return;
      // Prose paragraphs only: skip headings, lists, tables, blockquotes, raw
      // HTML and the italic author-bio line.
      if (/^(#{1,6}\s|[-*+]\s|\d+\.\s|>|\||<|_\[Pradeep)/.test(raw)) return;
      if (unclearReferentHits >= UNCLEAR_REFERENT_CAP) return;
      // Strip leading bold/italic markers so "**That change**" is still seen.
      const text = raw.replace(/^\*{1,2}|^_/g, '');
      for (const [name, re] of UNCLEAR_REFERENT_OPENERS) {
        if (re.test(text)) {
          unclearReferentHits += 1;
          warn(`Unclear referent: ${name}`, bodyOffset + i + 1, raw.slice(0, 100));
          break;
        }
      }
    });
  }

  // 2d. Sentence-level unclear referents (WARN). See REFERENT_* above. Covers
  // what 2c cannot see: sentences after the first in a paragraph, and the
  // partitive "one of them" anywhere. A paragraph opener that 2c already reads
  // (its regex matched, or it sits under a heading/FAQ question, or it is the
  // first sentence of a list item or table cell) is left to 2c's design, so
  // the two checks never double-report a line. Wrapped source lines are joined
  // into one block first, so a sentence broken across lines is read whole.
  // Skips code fences, blockquotes (verbatim quotes), headings, table header
  // rows, the Sources section and the author bio. Capped high (25) with an
  // "N more" line; hits are sorted by tier (partitives, then plural pronouns,
  // then this/that), so the hidden ones are the lowest-yield.
  {
    const SENTENCE_REFERENT_CAP = 25;
    const hits = [];
    const blocks = [];
    let cur = null;
    const flush = () => {
      if (cur) blocks.push(cur);
      cur = null;
    };
    let inFence = false;
    let inSources = false;
    let prevBlank = true;
    let lastNonBlank = '';
    body.forEach((line, i) => {
      const raw = line.trim();
      const lineNo = bodyOffset + i + 1;
      if (/^```/.test(raw)) {
        inFence = !inFence;
        flush();
        prevBlank = false;
        return;
      }
      if (inFence) return;
      if (raw === '') {
        flush();
        prevBlank = true;
        return;
      }
      const isOpener = prevBlank;
      const afterHeading = /^#{1,6}\s/.test(lastNonBlank) || /^\*\*.+\?\*\*$/.test(lastNonBlank);
      prevBlank = false;
      lastNonBlank = raw;
      if (/^##\s/.test(raw)) inSources = /^##\s+(A Note on Sources|Sources)\b/i.test(raw);
      if (
        inSources ||
        /^#{1,6}\s/.test(raw) ||
        inBlockquote(line) ||
        /^_\[Pradeep|^(import|export)\s|^---+$|^\|?\s*:?-{3,}/.test(raw) ||
        /^\*\*Q:.*\*\*$/.test(raw)
      ) {
        flush();
        return;
      }
      if (/^\|/.test(raw)) {
        // Table: skip the header row (the row directly above a separator row);
        // each body cell is its own block, read like a list item.
        flush();
        if (/^\|?\s*:?-{3,}/.test((body[i + 1] || '').trim())) return;
        for (const text of raw
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean)) {
          blocks.push({ parts: [{ text, lineNo }], firstExempt: true });
        }
        return;
      }
      if (/^([-*+]\s|\d+\.\s)/.test(raw)) {
        flush();
        cur = { parts: [{ text: raw.replace(/^([-*+]\s|\d+\.\s)/, ''), lineNo }], firstExempt: true };
        return;
      }
      if (cur && !isOpener) {
        // A wrapped continuation of the current paragraph or list item.
        cur.parts.push({ text: raw, lineNo });
        return;
      }
      flush();
      const text = raw.replace(/^\*{1,2}|^_/g, '');
      const coveredBy2c =
        isOpener && (afterHeading || /^</.test(raw) || UNCLEAR_REFERENT_OPENERS.some(([, re]) => re.test(text)));
      cur = { parts: [{ text: raw, lineNo }], firstExempt: coveredBy2c };
    });
    flush();

    for (const { parts, firstExempt } of blocks) {
      splitSentences(parts).forEach(({ sentence, lineNo }, si) => {
        const snippet = sentence.slice(0, 90);
        const p = sentence.match(REFERENT_PARTITIVE);
        if (p) {
          hits.push({ tier: 0, why: `"${p[0]}" with no noun after it`, lineNo, snippet });
          return;
        }
        if (si === 0 && firstExempt) return;
        const why = sentenceOpenerReferent(sentence);
        if (!why) return;
        // Order hits by how often the shape is the founder's defect: plural
        // pronouns pointing back at a list (theme C4) first, then this/that.
        const opener = (why.match(/"([A-Za-z]+)/) || [])[1]?.toLowerCase();
        const tier = /^(this|that)$/.test(opener) ? 2 : 1;
        hits.push({ tier, why: `sentence ${why}`, lineNo, snippet });
      });
    }
    hits.sort((a, b) => a.tier - b.tier || a.lineNo - b.lineNo);
    hits
      .slice(0, SENTENCE_REFERENT_CAP)
      .forEach((h) => warn(`Unclear referent (sentence): ${h.why}`, h.lineNo, h.snippet));
    if (hits.length > SENTENCE_REFERENT_CAP) {
      warn(
        `Unclear referent (sentence): ${hits.length - SENTENCE_REFERENT_CAP} more hit(s) not shown (${hits.length} total)`,
        0,
        ''
      );
    }
  }

  // 3. No inline <svg> in .md files (must be Tailwind div / table).
  lines.forEach((line, i) => {
    if (/<svg[\s>]/i.test(line)) fail('No inline <svg> in .md', i + 1, line.trim().slice(0, 100));
  });

  // 4. No blank lines inside raw HTML <div> blocks (Astro parser bug — exits
  //    HTML mode on a blank line and escapes subsequent tags to &lt;div).
  let inHtmlDiv = 0;
  let divStart = -1;
  lines.forEach((line, i) => {
    const opens = (line.match(/<div(\s|>)/g) || []).length;
    const closes = (line.match(/<\/div>/g) || []).length;
    if (inHtmlDiv > 0 && line.trim() === '') {
      fail(
        'Blank line inside <div> block (Astro escapes subsequent tags)',
        i + 1,
        `(block opened at line ${divStart + 1})`
      );
    }
    if (inHtmlDiv === 0 && opens > 0) divStart = i;
    inHtmlDiv += opens - closes;
    if (inHtmlDiv < 0) inHtmlDiv = 0;
  });

  // 5. ## Sources (or ## A Note on Sources) NOT listed in TOC.
  //    Supporting section, not navigational. Established Schedule360 commit
  //    146a266, codified in checklist commit acdd575.
  const toc = tocRange(lines);
  if (toc) {
    for (let i = toc.start + 1; i < toc.end; i++) {
      if (/\[Sources?\]\(#sources?\)|\[A Note on Sources\]\(#a-note-on-sources\)/i.test(lines[i])) {
        fail('Sources entry in TOC (supporting section, not navigational)', i + 1, lines[i].trim());
      }
    }
  }

  // 6. No links to known draft posts. Dynamically scan draft slugs at runtime.
  const allPostFiles = readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'));
  const draftSlugs = allPostFiles
    .map((f) => ({ slug: basename(f, '.md'), path: resolve(POSTS_DIR, f) }))
    .filter(({ path: p }) => {
      try {
        return readFileSync(p, 'utf8').includes('draft: true');
      } catch {
        return false;
      }
    })
    .map(({ slug }) => slug);
  body.forEach((line, i) => {
    for (const slug of draftSlugs) {
      if (slug === selfSlug) continue;
      const re = new RegExp(`\\(/blog/${slug}\\)`);
      if (re.test(line)) fail(`Link to draft post /blog/${slug}`, bodyOffset + i + 1, line.trim().slice(0, 120));
    }
  });

  // 7. No DSHS for Texas hospital LICENSING (licensing moved to HHSC Jan 2025).
  //    DSHS remains a valid source for health statistics (e.g. the Texas Center
  //    for Nursing Workforce Studies / Hospital Nurse Staffing Study), so only
  //    flag DSHS when it co-occurs with licensing language on the same line.
  body.forEach((line, i) => {
    if (/\bDSHS\b/.test(line) && /licens/i.test(line))
      fail('DSHS — Texas hospital licensing is HHSC since Jan 2025', bodyOffset + i + 1, line.trim().slice(0, 100));
  });

  // 8. No Texas Labor Code §62.002 cite (wrong section — that is state
  //    minimum wage, not overtime).
  body.forEach((line, i) => {
    if (/§?\s*62\.002/.test(line) && /Texas Labor Code/i.test(line)) {
      fail(
        'Texas Labor Code §62.002 — wrong section (use FLSA Fact Sheet #54)',
        bodyOffset + i + 1,
        line.trim().slice(0, 120)
      );
    }
  });

  // 9. No FLSA 8-and-80 attributed to SimpleScheduleAI as a built-in feature.
  //    Educational mentions of the rule are fine.
  body.forEach((line, i) => {
    if (inBlockquote(line)) return;
    if (/8-and-80/.test(line)) {
      // Only flag when the SSAI verb directly governs 8-and-80 within the same
      // sentence (short gap, no period), so educational/"confirm with us" mentions
      // in the same paragraph-line are not false-flagged.
      const ssaiAttrib =
        /(simplescheduleai|ssai|the service|our (service|scheduler))\s+(builds?|tracks?|applies|enforces?|handles?|has?|includes?|covers?|uses?)[^.]{0,60}8-and-80/i.test(
          line
        );
      const featurePhrasing = /8-and-80[^.]{0,40}(built in|built-in|by default|automatic|applied automatically)/i.test(
        line
      );
      if (ssaiAttrib || featurePhrasing) {
        fail(
          'FLSA 8-and-80 attributed to SimpleScheduleAI as a feature (not yet shipped)',
          bodyOffset + i + 1,
          line.trim().slice(0, 120)
        );
      }
    }
  });

  // 9a. PRODUCT ABSENCES attributed to us (added 2026-09-02, founder request).
  //
  //     Origin: a live post said our escalation record was "the four fields above
  //     kept for you", where those fields were who you called and what they said.
  //     We log escalation STEPS, not call content. The founder caught it after the
  //     mechanical gate, the proofread agent and the fact-check agent had all
  //     passed the sentence, and asked why the gate does not know what the product
  //     can do. It does now, for the flat absences.
  //
  //     Source of truth: docs/seo/product-capability-inventory-2026-08.md §6
  //     ("NOTABLE ABSENCES ... These do not exist. Do not claim any of them") and
  //     §4.6. Only things §6 lists as categorically absent belong here. A PARTIAL
  //     or a judgment call does not; those stay with the human reviewer.
  //
  //     Scoping, because most mentions of these words are legitimate. The corpus
  //     is full of educational explanation, competitor capabilities, and
  //     "ask your vendor whether they do X" evaluation lists. This fires ONLY when
  //     an SSAI subject governs the absent capability inside one sentence, with no
  //     negation in that sentence, so our own honest-boundary lines ("we do not
  //     track credential expiry") stay clean. Blockquotes are exempt.
  const SSAI_SUBJ =
    '(simplescheduleai|ssai|our (service|scheduler|software|platform|system|engine)|the service|we|our team)';
  const CLAIM_VERB =
    '(builds?|tracks?|records?|logs?|monitors?|manages?|handles?|applies|enforces?|integrates? with|syncs? with|sends?|notifies|supports?|offers?|provides?|includes?|captures?|stores?|flags?|alerts?|has|have|does|do)';
  const NEGATED =
    /\b(do(es)?\s+not|don't|doesn't|cannot|can't|never|no longer|without|is not|are not|we are not|not right for|nothing|neither|nor|rather than|instead of)\b|,\s*not\s/i;
  const PRODUCT_ABSENCES = [
    ['EHR/EMR integration', /\b(ehr|emr|epic|cerner|meditech|athenahealth|hl7|fhir)\b/i, '§6.1'],
    ['payroll or HRIS integration', /\b(payroll|hris|adp|paycom|workday)\b/i, '§6.2'],
    [
      'time clock or actual-hours tracking',
      /\b(time ?clocks?|punch(es|ed|ing)?|time ?sheets?|actual hours|hours actually worked)\b/i,
      '§6.3 — every hours figure is SCHEDULED hours',
    ],
    ['labor cost in dollars', /\b(labou?r costs?|hourly rates?|dollar cost)\b/i, '§6.4'],
    [
      'credential or licence expiry tracking',
      /\b(credential|licen[sc]e|certification)s?\b[^.]{0,30}\b(expir\w*|renewals?|validity)\b/i,
      '§6.5 — certifications is a string[] with no expiry, consulted by no rule',
    ],
    ['travel/contract nurse management', /\btravel (nurses?|contracts?)\b|\bcontract (start|end) dates?\b/i, '§6.6'],
    [
      'physician or non-nursing scheduling',
      // No "APPs?" here: it is the abbreviation for advanced practice provider
      // and it matched the ordinary word "app" on the first corpus sweep.
      /\b(physicians?|MDs?|DOs?|nurse practitioners?|physician assistants?|respiratory therap\w+)\b/i,
      '§6.7 — staff.role is exactly RN | LPN | CNA',
    ],
    [
      'a native mobile app',
      /\b(native (mobile )?app|ios app|android app|installable pwa|offline[- ]capable)\b/i,
      '§6.8',
    ],
    [
      'nurse self-scheduling or open-shift claiming',
      /\b(self[- ]schedul\w+|claim (an? )?open shifts?|bid on shifts?|shift bidding)\b/i,
      '§6.9/§6.15 — coverage requests are manager-approved only',
    ],
    [
      'email or SMS notification',
      /\b(emails?|SMS|text messages?|texts? them)\b/i,
      '§6.10 — notifications are in-app rows only',
    ],
    [
      'agency integration',
      /\bagency (integration|api|request|booking)\b/i,
      '§6.12 — selecting agency records a decision only',
    ],
    [
      'call content or conversation records',
      /\b(what (was|they) (said|discussed)|call (content|recordings?|transcripts?)|phone conversations?)\b/i,
      '§3.2 — escalationStepsTaken is STEP-level only',
    ],
    ['forecasting or predictive census', /\b(forecast\w*|predictive census|predicts? (the )?census)\b/i, '§6.18'],
  ];
  body.forEach((line, i) => {
    if (inBlockquote(line)) return;
    // Judge attribution, negation and mood per sentence.
    line.split(/(?<=[.!?])\s+/).forEach((sentence) => {
      if (NEGATED.test(sentence)) return;
      // Interrogatives are the "Does SimpleScheduleAI do X?" FAQ shape. The
      // answer underneath carries the claim, so let the answer be checked.
      if (/\?/.test(sentence) || /^\W*(does|do|can|is|are|will|should|would|what|how|why)\b/i.test(sentence.trim()))
        return;
      for (const [label, re, ref] of PRODUCT_ABSENCES) {
        const m = sentence.match(re);
        if (!m) continue;
        // The capability must follow the attributing verb closely, with no
        // sentence boundary between, so an incidental "the hospitals we build
        // for" earlier in a long sentence does not turn an unrelated noun into a
        // product claim.
        const lit = m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        // A verb trailed by a preposition is a relative clause, not a claim:
        // "the standalone hospitals we build FOR, everything else (EHR ...)".
        // The multiword verbs that legitimately take one ("integrates with",
        // "syncs with") are already spelled out in CLAIM_VERB.
        const NOT_A_CLAIM = '(?!\\s+(for|at|in|to|from|about|around|because|since|when|where|who|that)\\b)';
        const claimed = new RegExp(`\\b${SSAI_SUBJ}\\s+${CLAIM_VERB}\\b${NOT_A_CLAIM}[^.]{0,60}?${lit}`, 'i').test(
          sentence
        );
        if (claimed) {
          fail(
            `Product absence claimed as ours: ${label} (inventory ${ref})`,
            bodyOffset + i + 1,
            sentence.trim().slice(0, 120)
          );
        }
      }
    });
  });

  // 9a-iii. CHANGE-LOG OVERCLAIMS (added 2026-12-14, founder ruling).
  //
  //     Origin: about a dozen live pieces said our change log records "who made
  //     it" and that any AI draft "can be rebuilt later exactly as it was first
  //     produced". The code says otherwise: performedBy is a role label
  //     ("nurse_manager"), never the signed-in person, and runs log their seed but
  //     not their inputs, so old drafts cannot be rebuilt. The founder chose to
  //     soften the copy (facts dossier, Product truths, "CHANGE LOG: NO WHO").
  //
  //     These claims are written in the passive ("every change is logged with who
  //     made it"), so 9a's SSAI-subject test never sees them. In this corpus that
  //     passive phrasing is only ever used about our own log; educational lines
  //     say "should log ... (who made it ...)" or "keeps no note of who made it"
  //     and do not match. Negated sentences and questions are exempt. A competitor
  //     sentence in this shape is better rewritten anyway ("X's report shows who
  //     changed each shift").
  const CHANGE_LOG_OVERCLAIMS = [
    [
      'change log records the person (it records a role label)',
      /\b(logged|recorded|logs|records|change log|event record)\b[^.]{0,80}?\bwith (a timestamp and )?(who made it|who made the change|who changed it|the person who (made|changed) it|the identity of who|who approved it)\b/i,
    ],
    ['identity of who made a change', /\bidentity of who (made|changed)\b/i],
    [
      'old AI drafts rebuilt exactly (only the latest draft is kept)',
      /\b(rebuilt|reproduced|regenerated|recreated)\b[^.]{0,40}?\bexactly as (it was )?(first )?(produced|generated|built)\b|\bexactly as it was first produced\b/i,
    ],
  ];
  body.forEach((line, i) => {
    if (inBlockquote(line)) return;
    line.split(/(?<=[.!?])\s+/).forEach((sentence) => {
      if (NEGATED.test(sentence) || /\?/.test(sentence)) return;
      for (const [label, re] of CHANGE_LOG_OVERCLAIMS) {
        if (re.test(sentence)) {
          fail(
            `Change-log overclaim: ${label} (facts dossier, Product truths, CHANGE LOG: NO "WHO", NO REBUILD)`,
            bodyOffset + i + 1,
            sentence.trim().slice(0, 120)
          );
        }
      }
    });
  });

  // 9a-ii. Back-referenced product claims (WARN).
  //
  //     The absence table above catches blunt attribution ("we track credential
  //     expiry"). It does NOT catch the form that actually shipped, because the
  //     claim's object was a pointer: "Each step is then recorded on that callout
  //     ... which is THE FOUR FIELDS ABOVE kept for you", where those four fields
  //     were defined fifteen lines earlier and included what a nurse said on the
  //     phone. No regex resolves that antecedent, and neither did two human-shaped
  //     review passes: the sentence reads as modest until you scroll up.
  //
  //     So flag the shape instead. A sentence that both attributes a capability to
  //     us AND points at an antecedent somewhere else is the exact construction
  //     that smuggles an overclaim past review. Rewrite it to name what is
  //     actually stored, in the sentence making the claim.
  // Backward pointers only. A forward pointer ("the evaluation below") is
  // ordinary signposting, not the shape that hides a claim, and it was the one
  // corpus false positive on the first sweep.
  const BACKREF =
    /\b(the (same |four |three |five )?\w+ (above|earlier)|as above|the (above|preceding|former)\b|those (fields|items|steps|four)|the same \w+ (list|fields|four))/i;
  body.forEach((line, i) => {
    if (inBlockquote(line)) return;
    line.split(/(?<=[.!?])\s+/).forEach((sentence) => {
      if (!BACKREF.test(sentence)) return;
      if (NEGATED.test(sentence)) return;
      const attributed = new RegExp(`\\b${SSAI_SUBJ}\\s+${CLAIM_VERB}\\b`, 'i').test(sentence);
      const keptForYou = /\b(kept|handled|done|captured|recorded|tracked|logged|stored)\s+for you\b/i.test(sentence);
      if (attributed || keptForYou) {
        warn(
          'Product claim points at an antecedent elsewhere — name what is actually stored in this sentence',
          bodyOffset + i + 1,
          sentence.trim().slice(0, 120)
        );
      }
    });
  });

  // 9b. Facts drift: known stats/regs must match docs/seo/facts-dossier.md wording.
  for (const v of checkFacts(bodyText)) {
    fail(`Facts drift [${v.id}]: ${v.message} -> docs/seo/${v.anchor}`, bodyOffset + v.line, v.text);
  }

  // 10. Frontmatter: image present and (for remote URLs) not quoted; author
  //     canonical name. The checklist no-quotes rule targets remote `https://`
  //     featured images. A quoted local `~/assets...` path is defensible YAML
  //     (a bare leading `~` is significant in YAML), so it is a WARN, not a
  //     hard fail — only quoted REMOTE URLs hard-fail.
  if (fm) {
    if (fm.image && (fm.image.startsWith("'") || fm.image.startsWith('"'))) {
      const inner = unquote(fm.image);
      if (/^https?:\/\//i.test(inner)) {
        fail('Frontmatter image: remote URL must not be quoted', 0, `image: ${fm.image.slice(0, 80)}`);
      } else {
        warn(
          'Frontmatter image: local-asset path is quoted (acceptable, but unquoted preferred)',
          0,
          `image: ${fm.image.slice(0, 80)}`
        );
      }
    }
    if (!fm.image) fail('Frontmatter image: missing', 0, '');
    if (fm.author && !/Pradeep Pandey/.test(fm.author)) {
      warn(`Frontmatter author: not Pradeep Pandey (${fm.author})`, 0, '');
    }
  }

  // 11. Required internal hub links: all three pillars + /how-it-works (HARD).
  //     /ai-nurse-scheduling became HARD on 2026-10-20 (founder). It had been a
  //     WARN that fired only when the body mentioned AI, so two live posts
  //     shipped without the third pillar link.
  const requiredHubs = [
    { path: '/nurse-scheduling-software', label: 'pillar 1 (nurse scheduling software)' },
    { path: '/critical-access-hospital-scheduling', label: 'pillar 2 (critical access hospital scheduling)' },
    { path: '/ai-nurse-scheduling', label: 'pillar 3 (AI nurse scheduling)' },
    { path: '/how-it-works', label: '/how-it-works' },
  ];
  for (const r of requiredHubs) {
    if (!bodyText.includes(`(${r.path})`)) fail(`Required link missing: ${r.label}`, 0, '');
  }

  // 12a. Retired pilot language (the 2026 spring 60-day pilot and its /pilot
  //      application page) must not appear in the body. The 30-day free pilot
  //      that came back on 2026-12-30 is allowed; 12a1 polices its length.
  RETIRED_PILOT_STRINGS.forEach((needle) => {
    body.forEach((line, i) => {
      if (line.includes(needle)) {
        fail(
          `Retired free-pilot reference "${needle}" (the old 60-day pilot and /pilot page are retired; the current offer is the 30-day free pilot)`,
          bodyOffset + i + 1,
          line.trim().slice(0, 120)
        );
      }
    });
  });

  // 12a1. Free-start length (HARD): a pilot or trial of any length but 30 days.
  body.forEach((line, i) => {
    for (const m of line.matchAll(PILOT_LENGTH_RE)) {
      if (!isThirtyDays(m[1], m[2])) {
        fail(
          `Free-start length "${m[0]}": the only offer is a 30-day free pilot or trial`,
          bodyOffset + i + 1,
          line.trim().slice(0, 120)
        );
      }
    }
  });

  // 12a1b. Free-start line in the CTA box (FAIL live, WARN draft), on every
  //        post since the 2026-12-30 rollout. The box's primary button (the
  //        12b labels) sets the offer: "See the software"/"See the app" to
  //        /product needs "30-day free trial"; "See pricing"/"See how it works"
  //        needs "30-day free pilot". The primary button and the booking link
  //        must both be real <a> links inside the box (a URL typed as text does
  //        not count), and the button's label must match its page. One offer per
  //        box. Text is read with tags stripped and whitespace collapsed, so a
  //        line break inside the phrase does not matter.
  {
    const problems = [];
    const boxes = findCtaBoxes(bodyText);
    if (boxes.length === 0) {
      problems.push('No free-start line: no CTA box found to carry it');
    } else {
      const box = boxes[0];
      const links = [...box.matchAll(/<a\b[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi)].map((a) => ({
        href: a[1],
        path: a[1].replace(/^https?:\/\/(www\.)?simplescheduleai\.com/i, '').replace(/[?#].*$/, '') || '/',
        label: a[2]
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim(),
      }));
      const PRIMARY = [
        { re: /See pricing/i, path: '/pricing' },
        { re: /See how it works/i, path: '/how-it-works' },
        { re: /See the (software|app)/i, path: '/product' },
      ];
      let primary = null;
      for (const l of links) {
        const kind = PRIMARY.find((k) => k.re.test(l.label));
        if (kind) {
          primary = { ...l, want: kind.path };
          break;
        }
      }
      if (!primary) {
        problems.push(
          'CTA box has no primary button inside it: "See pricing", "See how it works" or "See the software" must be a link in the box'
        );
      } else if (primary.path !== primary.want) {
        problems.push(`CTA button "${primary.label}" links to ${primary.path}; that label belongs to ${primary.want}`);
      }
      const software = primary ? primary.want === '/product' : false;
      const text = box.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const hasPilot = /30-day free pilot/i.test(text);
      const hasTrial = /30-day free trial/i.test(text);
      if (hasPilot && hasTrial) {
        problems.push('Free-start conflict: the CTA box names both the pilot and the trial; one offer per box');
      } else if (software ? !hasTrial : !hasPilot) {
        problems.push(
          `No free-start line in the CTA box: it needs ${
            software
              ? '"30-day free trial" (its button sells the software)'
              : '"30-day free pilot" (its button sells the service)'
          }`
        );
      }
      const booking = links.some(
        (l) => l.href.includes(BOOKING_URL_FRAGMENT) && /Book a call with our team/i.test(l.label)
      );
      if (!booking) {
        problems.push('CTA box has no booking link inside it: "Book a call with our team" belongs in the box');
      }
    }
    const isDraft = fm && unquote(fm.draft || '') === 'true';
    for (const msg of problems) {
      if (isDraft) warn(msg, 0, '');
      else fail(msg, 0, '');
    }
  }

  // 12a2. Setup-timeline canon (HARD). The service claim is TWO numbers that are
  //       not interchangeable: onboarding = 3 to 5 business days, first schedule
  //       = inside two weeks. Collapsing them ("live in 48 hours", "goes live in
  //       days", "3 to 5 days to first draft") had drifted across 40 live files
  //       before the 2026-08-10 sweep. Source of truth: positioning-registry
  //       `setup-timeline`, facts-dossier "Setup timeline SPLITS BY MODE".
  SETUP_TIMELINE_VIOLATIONS.forEach(({ re, why }) => {
    body.forEach((line, i) => {
      // Shift arithmetic legitimately says "48 hours"; only our delivery claims fail.
      if (/48 hours worked|hits 48 hours|working 48|picks up|response time|48-hour queue|24 to 48 hours/i.test(line))
        return;
      const m = line.match(re);
      if (m) {
        fail(
          `Setup-timeline canon: ${why} (found "${m[0].trim()}"; canon = 3 to 5 business days onboarding, first schedule inside two weeks)`,
          bodyOffset + i + 1,
          line.trim().slice(0, 120)
        );
      }
    });
  });

  // 12b. CTA requirement: a primary CTA (See pricing -> /pricing OR See how it
  //      works -> /how-it-works OR, for a software-led post, See the software /
  //      See the app -> /product) AND a secondary "Book a call with our team"
  //      with the canonical cal.com URL.
  const hasPricingCTA = /See pricing/i.test(bodyText) && /href=["']\/pricing/i.test(bodyText);
  const hasHowItWorksCTA = /See how it works/i.test(bodyText) && /href=["']\/how-it-works/i.test(bodyText);
  const hasProductCTA = /See the (software|app)/i.test(bodyText) && /href=["']\/product["'#?]/i.test(bodyText);
  if (!hasPricingCTA && !hasHowItWorksCTA && !hasProductCTA) {
    fail(
      'Primary CTA missing: "See pricing" -> /pricing OR "See how it works" -> /how-it-works OR "See the software" -> /product',
      0,
      ''
    );
  }
  const hasBookCall = /Book a call with our team/i.test(bodyText);
  const hasBookingUrl = bodyText.includes(BOOKING_URL_FRAGMENT);
  if (!hasBookCall || !hasBookingUrl) {
    const missing = [];
    if (!hasBookCall) missing.push('"Book a call with our team" text');
    if (!hasBookingUrl) missing.push(`${BOOKING_URL_FRAGMENT} URL`);
    fail(`Secondary CTA missing: ${missing.join(' + ')}`, 0, '');
  }

  // 12c. CTA structure: one primary button + a "Book a call" text link below it.
  //      The deprecated two-button row (flex flex-col sm:flex-row) is banned, and
  //      there must be exactly ONE CTA box per post (one canonical booking link).
  body.forEach((line, i) => {
    if (line.includes('flex flex-col sm:flex-row')) {
      fail(
        'Two-button CTA row (flex flex-col sm:flex-row): use one primary button + a "Book a call with our team" text link below it',
        bodyOffset + i + 1,
        line.trim().slice(0, 120)
      );
    }
  });
  // Count actual CTA BOXES by the canonical box background, not booking links
  // (a post may legitimately have an inline cal.com link in a "What to Do" step
  // without that being a second CTA box). `rounded-xl bg-blue-50` is the older
  // template box: still counted so a copy pasted from an old template is caught.
  // Info boxes write `rounded-xl border ... bg-blue-50`, so they do not match.
  const ctaBoxCount = findCtaBoxes(bodyText).length;
  if (ctaBoxCount > 1) {
    fail(`More than one CTA box (${ctaBoxCount}): exactly one CTA box per post, after "What to Do This Week"`, 0, '');
  }

  // 13. Author bio canonical italic-linked format (not the older block format).
  if (/\*\*Written by Pradeep Pandey\*\*/.test(bodyText)) {
    fail('Old "**Written by Pradeep Pandey**" bio format — use italic-linked', 0, '');
  }
  if (!/_\[Pradeep Pandey\]\(\/about\/pradeep-pandey\)/.test(bodyText)) {
    fail('Italic-linked author bio not found at end', 0, '');
  }

  // 13b. Unfilled drafting markers (added 2026-11-17, founder-questions step in
  //      publish-pipeline.md phase 1). A draft marks missing founder input with
  //      [ADD: what is needed] and an unsourced claim with [NEED SOURCE: the
  //      claim]. Each one is filled from a real answer or source, or its sentence
  //      is cut; it is never filled by inference. FAIL on a live file (anything
  //      not `draft: true`, matching the pre-commit hook, which treats a missing
  //      draft key as live), WARN on a draft. Whole file, frontmatter included,
  //      because an excerpt can carry a marker too. Case-sensitive, and `\b`
  //      after ADD so "[ADDENDUM]" or a template's "[Add ...]" do not trip it.
  {
    const isDraft = !!fm && unquote(fm.draft || '') === 'true';
    const MARKER_RE = /\[(ADD\b|NEED SOURCE\b)[^\]]*\]?/g;
    lines.forEach((line, i) => {
      for (const m of line.matchAll(MARKER_RE)) {
        const kind = m[1] === 'ADD' ? 'ADD' : 'NEED SOURCE';
        const todo =
          kind === 'ADD'
            ? "fill it with the founder's answer or cut the sentence"
            : 'add a source for the claim or cut the sentence';
        const snippet = m[0].slice(0, 100);
        if (isDraft) warn(`Unfilled [${kind}] marker in a draft: ${todo} before publishing`, i + 1, snippet);
        else fail(`Unfilled [${kind}] marker in a live file: ${todo}`, i + 1, snippet);
      }
    });
  }

  // A. Canonical matches slug.
  if (fm && fm.canonical) {
    const canon = unquote(fm.canonical);
    // Newsroom pieces live in src/data/article and canonicalize under /articles/;
    // blog posts under /blog/. Pick the section from the file path.
    const section = /[\\/]article[\\/]/.test(path) ? 'articles' : 'blog';
    const expected = `https://simplescheduleai.com/${section}/${selfSlug}`;
    if (canon !== expected) {
      fail(`Canonical does not match slug (expected ${expected}, got ${canon})`, 0, '');
    }
  } else if (fm) {
    warn('Canonical URL absent from frontmatter (expected under metadata:)', 0, '');
  }

  // B. Merged heading / stray glued `?`.
  body.forEach((line, i) => {
    const isHeading = /^#{1,6}\s/.test(line);
    // Heading with text after the `?` on the same line.
    if (/^#{2,6}\s.*\?.+$/.test(line)) {
      fail(
        'Merged heading: text after `?` on the same line (heading must sit alone)',
        bodyOffset + i + 1,
        line.trim().slice(0, 120)
      );
    }
    // A body sentence then a glued `?` (e.g. "...how-it-works).?"). Headings
    // legitimately end in `?`, so skip them. Also skip lowercase abbreviation
    // dots (a.m.? / p.m.? / e.g.? / i.e.?) — that `.` is not a sentence end.
    if (!isHeading && /[.?!]\?\s*$/.test(line) && !/\b([ap]\.m|e\.g|i\.e)\.\?\s*$/i.test(line)) {
      fail('Stray glued `?` after sentence punctuation', bodyOffset + i + 1, line.trim().slice(0, 120));
    }
  });

  // C. No "CAH" in headings / table headers / figcaptions (body prose is fine).
  body.forEach((line, i) => {
    if (/^#{1,6}\s/.test(line) && /\bCAH\b/.test(line)) {
      fail(
        '"CAH" abbreviation in a heading (spell out Critical Access Hospital)',
        bodyOffset + i + 1,
        line.trim().slice(0, 120)
      );
    }
    if (/<th\b[^>]*>[^<]*\bCAH\b/i.test(line)) {
      fail('"CAH" abbreviation in a table header <th>', bodyOffset + i + 1, line.trim().slice(0, 120));
    }
    if (/<figcaption\b[^>]*>[^<]*\bCAH\b/i.test(line)) {
      fail('"CAH" abbreviation in a <figcaption>', bodyOffset + i + 1, line.trim().slice(0, 120));
    }
  });

  // D. No stray MDX in a .md file.
  body.forEach((line, i) => {
    if (/^import\s/.test(line)) {
      fail('Stray MDX `import` in a .md file (renders as literal text)', bodyOffset + i + 1, line.trim().slice(0, 120));
    }
    if (line.includes('astro:assets')) {
      fail('Stray MDX `astro:assets` reference in a .md file', bodyOffset + i + 1, line.trim().slice(0, 120));
    }
    if (/<Image[\s/>]/.test(line)) {
      fail(
        'Stray MDX `<Image>` component in a .md file (use <img> or markdown image)',
        bodyOffset + i + 1,
        line.trim().slice(0, 120)
      );
    }
  });

  // E. TOC integrity — broken jump links + visible-text mismatch.
  if (toc) {
    const headings = collectHeadings(body, bodyOffset).filter((h) => h.level === 2 || h.level === 3);
    const headingBySlug = new Map();
    for (const h of headings) {
      if (!headingBySlug.has(h.slug)) headingBySlug.set(h.slug, h);
    }
    for (let i = toc.start + 1; i < toc.end; i++) {
      const line = lines[i];
      // Skip entries the existing rules already handle (Sources/FAQ exclusion).
      if (/\[Sources?\]|\[A Note on Sources\]|\[Frequently Asked Questions\]|\[FAQ\]/i.test(line)) continue;
      const linkRe = /\[([^\]]+)\]\(#([^)]+)\)/g;
      let m;
      while ((m = linkRe.exec(line)) !== null) {
        const visible = stripInlineMarkup(m[1]);
        const anchor = m[2].trim().toLowerCase();
        const target = headingBySlug.get(anchor);
        if (!target) {
          fail(`TOC broken jump link: #${anchor} matches no H2/H3 slug`, i + 1, line.trim().slice(0, 120));
        } else if (visible !== target.text) {
          fail(
            `TOC text mismatch: link reads "${visible}" but heading is "${target.text}"`,
            i + 1,
            line.trim().slice(0, 140)
          );
        }
      }
    }
  }

  // F. Sources numbered, not bulleted.
  const sourcesStart = body.findIndex((l) => /^##\s+(A Note on Sources|Sources)\b/i.test(l));
  if (sourcesStart !== -1) {
    let sourcesEnd = body.length;
    for (let i = sourcesStart + 1; i < body.length; i++) {
      if (/^##\s/.test(body[i])) {
        sourcesEnd = i;
        break;
      }
    }
    for (let i = sourcesStart + 1; i < sourcesEnd; i++) {
      // A reference list item rendered as a bullet (markdown `- ` or `* `).
      if (/^\s*[-*]\s+\S/.test(body[i])) {
        fail('Sources entry is bulleted (must be a numbered list)', bodyOffset + i + 1, body[i].trim().slice(0, 120));
      }
      // Sources label/URL domain mismatch: the label names a known brand but
      // the link host does not belong to that brand's domain.
      const srcMatch = body[i].match(/^\d+\.\s+([^,[]+),?\s*\[.*\]\((https?:[^)]+)\)/);
      if (srcMatch) {
        const label = srcMatch[1].trim().toLowerCase();
        const url = srcMatch[2];
        let host = '';
        try {
          host = new URL(url).host.toLowerCase();
        } catch {
          /* unparseable URL; skip domain check */
        }
        if (host) {
          for (const [brand, domain] of Object.entries(SOURCE_BRAND_DOMAINS)) {
            const brandRe = new RegExp(`\\b${brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
            if (brandRe.test(label) && !host.endsWith(domain)) {
              fail(
                `Sources label/URL mismatch: label mentions "${brand}" but URL host is ${host}`,
                bodyOffset + i + 1,
                body[i].trim().slice(0, 140)
              );
            }
          }
        }
      }
    }
  }

  // G. Date sanity.
  if (fm) {
    const pub = unquote(fm.publishDate || '');
    const upd = unquote(fm.updateDate || '');
    if (/^2099/.test(pub)) {
      fail('publishDate year is 2099 (placeholder date)', 0, `publishDate: ${pub}`);
    }
    if (pub && upd) {
      const pubD = new Date(pub);
      const updD = new Date(upd);
      if (!isNaN(pubD) && !isNaN(updD) && updD < pubD) {
        fail(`updateDate (${upd}) is earlier than publishDate (${pub})`, 0, '');
      }
    }
  }

  // H. Key Takeaways present and before TOC.
  const ktIdx = body.findIndex((l) => /^##\s+Key Takeaways\b/i.test(l));
  const tocIdxInBody = body.findIndex((l) => /^##\s+Table of Contents\b/i.test(l));
  if (ktIdx === -1) {
    fail('## Key Takeaways heading missing', 0, '');
  } else if (tocIdxInBody !== -1 && ktIdx > tocIdxInBody) {
    fail('## Key Takeaways appears AFTER ## Table of Contents (must be before)', bodyOffset + ktIdx + 1, '');
  }

  // I. No TL;DR.
  body.forEach((line, i) => {
    if (/^#+\s*TL;DR/i.test(line)) {
      fail('TL;DR heading present (Key Takeaways replaces TL;DR)', bodyOffset + i + 1, line.trim().slice(0, 100));
    } else if (/\*\*TL;DR/i.test(line)) {
      fail('**TL;DR label present (Key Takeaways replaces TL;DR)', bodyOffset + i + 1, line.trim().slice(0, 100));
    }
  });

  // J. Image-pool cross-reference (Unsplash featured images only).
  if (fm && fm.image) {
    const imgVal = unquote(fm.image);
    const photoMatch = imgVal.match(/photo-([a-zA-Z0-9_-]+)/);
    // Self-hosted pool images (AI-generated set) live at /images/pool/<id>.webp
    // and are registered in image-pool.json by filename stem, same as Unsplash ids.
    const localMatch = imgVal.match(/\/images\/pool\/([a-z0-9-]+)\.(?:webp|jpg|png)/);
    const poolMatch = photoMatch || localMatch;
    if (poolMatch) {
      const id = poolMatch[1];
      let pool;
      try {
        pool = JSON.parse(readFileSync(IMAGE_POOL_PATH, 'utf8'));
      } catch (err) {
        warn(`Cannot read image pool for cross-ref: ${err.message}`, 0, '');
        pool = null;
      }
      if (Array.isArray(pool)) {
        const inPool = pool.some((p) => p && p.id === id);
        if (!inPool) {
          fail(`Featured image id "${id}" not found in scripts/image-pool.json`, 0, '');
        }
        // Duplicate use across other posts + family usage by live siblings.
        const dupes = [];
        const siblingImages = [];
        for (const f of allPostFiles) {
          if (basename(f, '.md') === selfSlug) continue;
          try {
            const raw = readFileSync(resolve(POSTS_DIR, f), 'utf8');
            const otherFm = extractFrontmatter(raw.split(/\r?\n/));
            const otherImg = otherFm && otherFm.image ? unquote(otherFm.image) : '';
            const otherMatch =
              otherImg.match(/photo-([a-zA-Z0-9_-]+)/) ||
              otherImg.match(/\/images\/pool\/([a-z0-9-]+)\.(?:webp|jpg|png)/);
            if (otherMatch && otherMatch[1] === id) dupes.push(basename(f, '.md'));
            if (otherMatch) {
              siblingImages.push({
                slug: basename(f, '.md'),
                imageId: otherMatch[1],
                live: !raw.includes('draft: true'),
              });
            }
          } catch {
            /* ignore unreadable sibling */
          }
        }
        if (dupes.length > 0) {
          fail(`Featured image id "${id}" duplicated in: ${dupes.join(', ')}`, 0, '');
        }
        // Visually near-duplicate heroes pass the exact-ID check; the family
        // field catches them. WARN (human judges) when the chosen image's
        // family is already the hero family of 3+ LIVE posts.
        // A SMALL family is a twin trap the 3+ saturation check cannot see. When a
        // family has only two members and the other one is already live, the two
        // images are near-certain visual twins whatever the live count says. That
        // is exactly how rural-texas-02 shipped as a twin of rural-texas-01 on
        // 2026-09-09: family live-count was 1, under the saturation threshold, so
        // nothing fired. Scoped to size <= 2 deliberately; at <= 3 this flags 17
        // live posts and becomes noise, at <= 2 it flags 2.
        {
          const fam = familyOf(pool, id);
          if (fam) {
            const famSize = pool.filter((p) => p && p.family === fam).length;
            if (famSize <= 2) {
              const liveTwins = siblingImages
                .filter((s) => s.live && familyOf(pool, s.imageId) === fam)
                .map((s) => s.slug);
              if (liveTwins.length > 0) {
                warn(
                  `Image family "${fam}" has only ${famSize} images and ${liveTwins.join(', ')} already uses one — these read as the same picture; pick another family`,
                  0,
                  ''
                );
              }
            }
          }
        }
        const over = overusedFamily(pool, id, siblingImages, 3);
        if (over) {
          warn(
            `Image family "${over.family}" already used by ${over.count} live posts (${over.slugs.slice(0, 6).join(', ')}${over.slugs.length > 6 ? ', ...' : ''}) — pick a different visual family`,
            0,
            ''
          );
        }
      }
    } else {
      warn(
        `Featured image is not an Unsplash /photo- URL — skipped image-pool cross-ref (${imgVal.slice(0, 70)})`,
        0,
        ''
      );
    }
  }

  // K2. In-body blog images must live in THIS post's own folder.
  //     Convention (blog-post-template.mdx): public/images/blog/<slug>/<file>.
  //     A src pointing at another post's folder renders that post's exact
  //     image file. That is what the founder saw on what-is-nursegrid-manager
  //     2026-09-08: its NurseGrid screenshot was served straight out of
  //     /images/blog/nursegrid-alternatives/. The featured-image checks above
  //     only look at the hero, so nothing caught it. The corpus was at zero
  //     cross-slug refs across 151 in-body images when this check landed.
  lines.forEach((line, i) => {
    const m = /<img[^>]+src="(\/images\/blog\/([^/"]+)\/[^"]+)"/.exec(line);
    if (m && m[2] !== selfSlug) {
      fail(
        `In-body image "${m[1]}" points at another post's folder — copy it to public/images/blog/${selfSlug}/ and reference that`,
        i + 1,
        m[1]
      );
    }
  });

  // K3. Sources belongs BELOW the FAQ (checklist: "above bio, below FAQ"). The
  //     dominant live convention is Our Take > What to Do > FAQ > Sources (50
  //     posts) against 6 using any other order; the founder confirmed it on
  //     2026-09-10 after a post shipped with Sources ahead of Our Take. WARN, not
  //     FAIL: 22 of the 87 live posts carrying both sections still have the old
  //     order, so a hard gate would block unrelated edits to those files.
  {
    const iSrc = bodyText.search(/^## Sources\s*$/m);
    const iFaq = bodyText.search(/^## Frequently Asked Questions/m);
    if (iSrc >= 0 && iFaq >= 0 && iSrc < iFaq) {
      warn(
        'Sources appears before the FAQ — house order is Our Take, What to Do, FAQ, then Sources (above the author bio)',
        0,
        ''
      );
    }
  }

  // K. Dark-mode variants on tables. For each <table>...</table> region, if any
  //    non-dark COLOR utility of a given prefix (bg-/text-/border-) appears, a
  //    matching dark: utility of the same prefix must appear somewhere in that
  //    same region. Layout/size/style utilities (text-left, border-b, etc.) are
  //    ignored via colorPrefixOf, which only matches real color tokens.
  const tableRegions = [];
  {
    const tableOpenRe = /<table\b/gi;
    let searchFrom = 0;
    while (true) {
      const openIdx = bodyText.indexOf('<table', searchFrom);
      if (openIdx === -1) break;
      // Confirm it's a tag boundary (<table or <table ...>).
      const after = bodyText[openIdx + 6];
      if (after !== undefined && !/[\s>]/.test(after)) {
        searchFrom = openIdx + 6;
        continue;
      }
      const closeIdx = bodyText.indexOf('</table>', openIdx);
      const end = closeIdx === -1 ? bodyText.length : closeIdx + '</table>'.length;
      tableRegions.push(bodyText.slice(openIdx, end));
      searchFrom = end;
    }
    void tableOpenRe;
  }
  for (let t = 0; t < tableRegions.length; t++) {
    const region = tableRegions[t];
    const classAttrRe = /class\s*=\s*["']([^"']*)["']/gi;
    const nonDark = { bg: new Set(), text: new Set(), border: new Set() };
    const darkPrefixes = new Set();
    let cm;
    while ((cm = classAttrRe.exec(region)) !== null) {
      const tokens = cm[1].split(/\s+/).filter(Boolean);
      for (const tok of tokens) {
        if (tok.startsWith('dark:')) {
          const inner = tok.slice('dark:'.length);
          const p = colorPrefixOf(inner);
          if (p) darkPrefixes.add(p);
          continue;
        }
        // Skip any other variant-prefixed utility (sm:, hover:, etc.) for the
        // "needs a dark variant" accounting — only bare color utilities require
        // a dark counterpart.
        if (tok.includes(':')) continue;
        const p = colorPrefixOf(tok);
        if (p) nonDark[p].add(tok);
      }
    }
    for (const prefix of ['bg', 'text', 'border']) {
      if (nonDark[prefix].size > 0 && !darkPrefixes.has(prefix)) {
        // Demoted from fail to warn 2026-07-21: site is light:only (founder
        // decision), so dark: variants are unreachable. Kept as a warn so the
        // signal survives if dark mode is ever re-enabled.
        warn(
          `Table has no dark: variant for ${prefix}-* colors (table #${t + 1}) — fine while the site is light:only`,
          0,
          ''
        );
      }
    }
  }

  // L. "Our Take" callout placement: one per post, immediately before the
  //    "What to Do This Week" section (no H2 heading may separate them).
  const ourTakeIdxs = [];
  body.forEach((l, i) => {
    if (/>\s*Our Take\s*</.test(l)) ourTakeIdxs.push(i);
  });
  const whatToDoIdx = body.findIndex((l) => /^##\s+What\b.*\bDo This Week/i.test(l));
  if (ourTakeIdxs.length > 1) {
    fail(`More than one "Our Take" callout (${ourTakeIdxs.length}): one per post`, bodyOffset + ourTakeIdxs[1] + 1, '');
  }
  if (ourTakeIdxs.length >= 1 && whatToDoIdx !== -1) {
    const otIdx = ourTakeIdxs[0];
    if (otIdx > whatToDoIdx) {
      fail(
        '"Our Take" callout is after "What to Do This Week" (must sit immediately before it)',
        bodyOffset + otIdx + 1,
        ''
      );
    } else {
      let h2Between = false;
      for (let j = otIdx + 1; j < whatToDoIdx; j++) {
        if (/^##\s/.test(body[j])) {
          h2Between = true;
          break;
        }
      }
      if (h2Between) {
        fail(
          '"Our Take" callout is not in the section immediately before "What to Do This Week" (an H2 heading separates them)',
          bodyOffset + otIdx + 1,
          ''
        );
      }
    }
  }

  // --- SOFT WARNINGS ---

  // In-body images whose src is neither .webp nor an Unsplash URL.
  body.forEach((line, i) => {
    // HTML <img src="...">
    const htmlImg = line.match(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
    // Markdown ![alt](src)
    const mdImg = line.match(/!\[[^\]]*\]\(([^)]+)\)/);
    const src = htmlImg ? htmlImg[1] : mdImg ? mdImg[1] : null;
    if (src) {
      const isWebp = /\.webp(\?|$)/i.test(src);
      const isUnsplash = /images\.unsplash\.com|\/photo-/.test(src);
      if (!isWebp && !isUnsplash) {
        warn(`In-body image src is neither .webp nor Unsplash (${src.slice(0, 70)})`, bodyOffset + i + 1, '');
      }
    }
  });

  // <table> missing the standard layout classes table-fixed / break-words / align-top.
  for (let t = 0; t < tableRegions.length; t++) {
    const region = tableRegions[t];
    const missingStd = ['table-fixed', 'break-words', 'align-top'].filter(
      (c) => !new RegExp(`\\b${c}\\b`).test(region)
    );
    if (missingStd.length > 0) {
      warn(`Table #${t + 1} missing standard class(es): ${missingStd.join(', ')}`, 0, '');
    }
  }

  // Word count vs the DECLARED post type. The funnel type is not inferable from
  // the file, so it is declared in frontmatter (postType). We WARN only when the
  // count is outside that type's range, so a TOFU at 5000 words is flagged while
  // a BOFU at 5000 is not. If postType is absent, skip (dormant until the field
  // is added); an unknown value is flagged so typos surface.
  const WORD_RANGES = {
    glossary: [600, 1600], // definitional + CoP/requirements references run 1000-1600 in this corpus; 600-1000 false-warned on every glossary post
    tofu: [1000, 1500],
    mofu: [1500, 2500],
    comparison: [1500, 4500], // single-competitor comparisons run deep (full profile + limitations + verdict)
    howto: [2000, 3000],
    bofu: [3000, 5500], // comprehensive 10-tool buyer guides with verbatim quotes earn the headroom
  };
  const wordCount = bodyText
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`|]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const postType = fm && fm.postType ? unquote(fm.postType).toLowerCase() : null;
  if (postType && WORD_RANGES[postType]) {
    const [lo, hi] = WORD_RANGES[postType];
    if (wordCount < lo || wordCount > hi) {
      warn(`Body word count ${wordCount} is outside the ${postType} range (${lo}-${hi})`, 0, '');
    }
  } else if (postType) {
    warn(`Unknown postType "${postType}" (use glossary|tofu|mofu|comparison|howto|bofu)`, 0, '');
  }

  // Hyperlinks and references (internal links AND external source citations)
  // should appear EARLY — ideally within the first 2 content sections — so an
  // LLM sees the link/reference signal up front. Soft heuristic (not every post
  // fits); WARN only when the post HAS hyperlinks but NONE land in the early
  // zone (intro + Key Takeaways + first 2 content sections). TOC #-anchors and
  // the boilerplate author-bio /about link are excluded.
  {
    const contentH2 = [];
    body.forEach((l, i) => {
      if (/^##\s/.test(l) && !/^##\s+(Key Takeaways|Table of Contents)\b/i.test(l)) contentH2.push(i);
    });
    const earlyEnd = contentH2.length >= 3 ? contentH2[2] : body.length;
    let earlyLinks = 0;
    let totalLinks = 0;
    body.forEach((line, i) => {
      const re = /\]\(((?!#)[^)]+)\)/g; // any markdown link whose href is not a #anchor
      let m;
      while ((m = re.exec(line)) !== null) {
        if (m[1].includes('/about/pradeep-pandey')) continue;
        totalLinks++;
        if (i < earlyEnd) earlyLinks++;
      }
    });
    if (totalLinks > 0 && earlyLinks === 0) {
      warn(
        `No hyperlink/reference in the first 2 sections (${totalLinks} link(s) total, all later). Front-load a link or source reference early for LLM signal.`,
        0,
        ''
      );
    }
  }

  // No volume language near vendor names ("consistently", "widely", etc.).
  // Heuristic only — flag the line, human verifies.
  const volumeWords = ['consistently', 'widely', 'many reviewers', 'most users', 'multiple reviewers'];
  body.forEach((line, i) => {
    if (inBlockquote(line)) return;
    const lower = line.toLowerCase();
    for (const w of volumeWords) {
      if (lower.includes(w)) {
        warn(`Volume language "${w}" — verify not near competitor name`, bodyOffset + i + 1, line.trim().slice(0, 100));
        break;
      }
    }
  });

  // "Not right for" / honest-limitation disclaimer present somewhere.
  if (!/not (the )?right (fit|for)|honest limitation|outside Texas/i.test(bodyText)) {
    warn('"Not right for" / honest-limitation disclaimer not found', 0, '');
  }

  // Founder credibility surfaces in body or bio.
  if (!/Apollo Hospitals|IIM Trichy|30\+ nurse manager interviews|Deputy General Manager/.test(bodyText)) {
    warn('Founder credibility signal (Apollo / IIM Trichy / interviews) not found', 0, '');
  }

  // Author bio references Critical Access Hospitals (any phrasing). Checks the
  // bio line itself, so valid variants like "built for Texas Critical Access
  // Hospitals" pass; only a bio with no CAH reference at all warns.
  const bioLine = body.find((l) => /_\[Pradeep Pandey\]\(\/about\/pradeep-pandey\)/.test(l));
  if (bioLine && !/Critical Access Hospital/.test(bioLine)) {
    warn('Author bio does not reference Critical Access Hospitals', 0, '');
  }

  // Excerpt readability: a meta-description sentence over 40 words reads as a
  // run-on and gets truncated in SERPs. Flag the longest offending sentence.
  const excerptText = fm ? getExcerptText(lines, fm._end) : '';
  if (excerptText) {
    for (const s of excerptText.split(/(?<=[.!?])\s+/)) {
      const wc = s.split(/\s+/).filter(Boolean).length;
      if (wc > 40) {
        warn(
          `Excerpt has a ${wc}-word sentence (>40) — split it; long run-ons read poorly and get truncated as a meta description`,
          0,
          s.slice(0, 90)
        );
        break;
      }
    }
  }

  // Body-prose readability: simple declarative sentences (founder directive
  // 2026-08-03, from the AEO structure rules — BLUF / atomic / simple). A body
  // sentence over 35 words usually carries two ideas and reads badly both to a
  // nurse manager and to an AI chunker. WARN only, capped at 5 per file.
  // Prose lines only: skip HTML, tables, headings, blockquotes, code, the bio.
  {
    let longSentenceWarns = 0;
    let inFence = false;
    body.forEach((line, i) => {
      if (/^```/.test(line.trim())) {
        inFence = !inFence;
        return;
      }
      if (inFence || longSentenceWarns >= 5) return;
      const t = line.trim();
      if (!t || t.startsWith('<') || t.startsWith('#') || t.startsWith('|') || inBlockquote(line)) return;
      if (/_\[Pradeep Pandey\]\(\/about\/pradeep-pandey\)/.test(line)) return;
      // Strip URLs, markdown link targets, inline code, and residual tags so
      // punctuation inside them cannot distort the word counts.
      const prose = t
        .replace(/https?:\/\/\S+/g, '')
        .replace(/\]\([^)]*\)/g, ']')
        .replace(/`[^`]*`/g, '')
        .replace(/<[^>]+>/g, '')
        .replace(/^[-*\d.]+\s+/, '');
      for (const s of prose.split(/(?<=[.!?])\s+/)) {
        const wc = s.split(/\s+/).filter(Boolean).length;
        if (wc > 35) {
          warn(
            `Body sentence has ${wc} words (>35) — split it; one idea per sentence, subject-verb-object`,
            bodyOffset + i + 1,
            s.slice(0, 90)
          );
          longSentenceWarns++;
          break;
        }
      }
    });
  }

  // "managed service" as a SELF-label is banned (SSAI self-label = "AI-native
  // nurse scheduling service"). Category/comparison/model-description uses are
  // fine, so match only the two clearest self-label shapes to avoid false hits.
  const managedSelfLabel = [
    /SimpleScheduleAI\b[^.\n]{0,40}\bis an?\b[^.\n]{0,15}managed[- ]service/i,
    /\bour\s+managed[- ][\w\s]{0,30}?service\b/i,
  ];
  for (const re of managedSelfLabel) {
    const m = bodyText.match(re);
    if (m) {
      warn(
        `Possible "managed service" SELF-label ("${m[0].trim().slice(0, 48)}") — use "AI-native nurse scheduling service"; category/comparison use is fine`,
        0,
        ''
      );
      break;
    }
  }

  // Self-label and status shapes that slipped past the WARN above and reached
  // live posts (Codex review 2026-12-30). "The managed service delivers/uses",
  // "how the managed service works" and "nurse scheduling managed service"
  // only ever mean us. "Pre-launch" stopped being true on 2026-12-30, when both
  // offers went on sale: say "no customers yet". FAIL live, WARN draft.
  {
    const hard = [
      {
        re: /\bthe managed[- ]service (delivers|uses|builds|checks|sends|handles|runs|works|is designed|includes|gives)\b|\bhow the managed[- ]service works\b|\bnurse scheduling managed[- ]service\b/i,
        msg: '"managed service" used as our own label: say "the SimpleScheduleAI service" or "the service"',
      },
      {
        re: /\bpre-?launch\b/i,
        msg: '"pre-launch" is no longer true (both offers on sale since 2026-12-30): say "no customers yet"',
      },
    ];
    const isDraft = fm && unquote(fm.draft || '') === 'true';
    for (const { re, msg } of hard) {
      body.forEach((line, i) => {
        const m = line.match(re);
        if (!m) return;
        const where = bodyOffset + i + 1;
        const snippet = line.trim().slice(0, 120);
        if (isDraft) warn(`${msg} ("${m[0]}")`, where, snippet);
        else fail(`${msg} ("${m[0]}")`, where, snippet);
      });
    }
  }

  // Positioning-registry drift (docs/seo/positioning-registry.md): software-only
  // phrases in sentences that do not name the software, stale rule counts,
  // mixed service/software pricing, "two minutes" for the service, Texas as a
  // limit, an unscoped 40-nurse cap, triad wording drift, novel we-do-X-for-you
  // constructions, and retired "live demo" wording. All WARN-severity:
  // judgment-adjacent phrasing, not deterministic defects. The same rules run
  // over page copy with --pages (checkPageCopy below).
  for (const v of checkPositioning(bodyText)) {
    warn(`Positioning drift [${v.id}]: ${v.message} -> docs/seo/${v.anchor}`, bodyOffset + v.line, v.text);
  }

  return { file: path, draft: fm?.draft === 'true', failures, warnings };
}

function report(results) {
  let totalFails = 0;
  let totalWarns = 0;
  for (const r of results) {
    const status = r.failures.length === 0 ? PASS : FAIL;
    const draftTag = r.page
      ? `${COLOR.dim}(page)${COLOR.reset}`
      : r.draft
        ? `${COLOR.dim}(draft)${COLOR.reset}`
        : `${COLOR.bold}(live)${COLOR.reset}`;
    console.log(`\n${status} ${basename(r.file)} ${draftTag}`);
    if (r.failures.length === 0 && r.warnings.length === 0) {
      console.log(`  ${COLOR.dim}all checks pass${COLOR.reset}`);
    }
    for (const f of r.failures) {
      console.log(`  ${FAIL} ${f.rule}`);
      if (f.lineNo > 0) console.log(`    ${COLOR.dim}L${f.lineNo}:${COLOR.reset} ${f.snippet}`);
      else if (f.snippet) console.log(`    ${COLOR.dim}${f.snippet}${COLOR.reset}`);
      totalFails++;
    }
    for (const w of r.warnings) {
      console.log(`  ${WARN} ${w.rule}`);
      if (w.lineNo > 0) console.log(`    ${COLOR.dim}L${w.lineNo}:${COLOR.reset} ${w.snippet}`);
      totalWarns++;
    }
  }
  console.log(
    `\n${COLOR.bold}Summary:${COLOR.reset} ${results.length} file(s) checked, ${totalFails} failure(s), ${totalWarns} warning(s)`
  );
  return totalFails;
}

// Count, for each post in the set, how many OTHER posts in the set link to it
// via a /blog/<slug> internal link (distinct source posts; self-links ignored).
function computeInboundCounts(files) {
  const inbound = new Map();
  const linkRe = /\/blog\/([a-z0-9-]+)/g;
  const perFile = files.map((f) => {
    const slug = basename(f, '.md');
    const text = readFileSync(f, 'utf8');
    const targets = new Set();
    let m;
    while ((m = linkRe.exec(text)) !== null) {
      if (m[1] !== slug) targets.add(m[1]);
    }
    return { slug, targets };
  });
  for (const { slug } of perFile) inbound.set(slug, 0);
  for (const { targets } of perFile) {
    for (const t of targets) {
      if (inbound.has(t)) inbound.set(t, inbound.get(t) + 1);
    }
  }
  return inbound;
}

// Page copy (--pages): the positioning WARN rules over src/pages/**/*.astro and
// src/components/widgets/*.{astro,svelte}. WARN-only, never a failure, so post
// pass/fail is unchanged. Tags are stripped per line; imports and comment-only
// lines are skipped. Copy that is the software's own skips serviceOnly rules.
const PAGES_DIR = resolve(__dirname, '../src/pages');
const WIDGETS_DIR = resolve(__dirname, '../src/components/widgets');
// /product and the widgets only /product imports (checked 2026-12-30).
const PRODUCT_COPY = new Set([
  'src/pages/product.astro',
  'src/components/widgets/ProductFlow.astro',
  'src/components/widgets/PortalFlow.svelte',
  'src/components/widgets/ScreenTour.svelte',
]);

function collectPageFiles() {
  const pages = readdirSync(PAGES_DIR, { recursive: true })
    .filter((f) => f.endsWith('.astro'))
    .map((f) => resolve(PAGES_DIR, f));
  const widgets = readdirSync(WIDGETS_DIR)
    .filter((f) => /\.(astro|svelte)$/.test(f))
    .map((f) => resolve(WIDGETS_DIR, f));
  return [...pages, ...widgets].sort();
}

function checkPageCopy(path) {
  const rel = path.slice(resolve(__dirname, '..').length + 1);
  const text = readFile(path)
    .map((l) => (/^\s*(import\s|\/\/|\/?\*|<!--)/.test(l) ? '' : l.replace(/<[^>]+>/g, ' ')))
    .join('\n');
  const offer = PRODUCT_COPY.has(rel) ? 'product' : 'service';
  const warnings = checkPositioning(text, { offer }).map((v) => ({
    rule: `Positioning drift [${v.id}]: ${v.message} -> docs/seo/${v.anchor}`,
    lineNo: v.line,
    snippet: v.text,
  }));
  return { file: path, draft: false, page: true, failures: [], warnings };
}

function collectFiles(args) {
  const flags = new Set(args.filter((a) => a.startsWith('--')));
  const paths = args.filter((a) => !a.startsWith('--'));
  if (
    flags.has('--pages') &&
    paths.length === 0 &&
    !flags.has('--all') &&
    !flags.has('--live') &&
    !flags.has('--draft')
  ) {
    return [];
  }
  if (flags.has('--all') || flags.has('--live') || flags.has('--draft')) {
    const all = readdirSync(POSTS_DIR)
      .filter((f) => f.endsWith('.md'))
      .map((f) => resolve(POSTS_DIR, f));
    if (flags.has('--live')) {
      return all.filter((p) => !readFileSync(p, 'utf8').includes('draft: true'));
    }
    if (flags.has('--draft')) {
      return all.filter((p) => readFileSync(p, 'utf8').includes('draft: true'));
    }
    return all;
  }
  if (paths.length === 0) {
    console.error('Usage:');
    console.error('  npm run check-blog src/data/post/<slug>.md');
    console.error('  npm run check-blog -- --all     check every post');
    console.error('  npm run check-blog -- --live    check only live posts');
    console.error('  npm run check-blog -- --draft   check only drafts');
    console.error('  npm run check-blog -- --pages   positioning WARNs over page copy (never fails)');
    process.exit(2);
  }
  return paths.map((p) => resolve(p));
}

const args = process.argv.slice(2);
const files = collectFiles(args);
const results = files.map(check);
// TODO (audit 2026-12-30 section 2 step 3 item 5, after the posts are fixed):
// FAIL a SimpleScheduleAI sentence saying "not software", "not self-serve" or
// "no nurse-facing app" without the word "service".

// Corpus-level orphan check: a per-file gate cannot see inbound links, so this
// runs only when checking the whole set (--all/--live/--draft, >3 files). A
// live post with <2 inbound internal links from sibling posts is an orphan:
// crawlers get a weak or absent path to it, which strands it in GSC's
// "Crawled/Discovered - currently not indexed" limbo. WARN, never fail.
if (files.length > 3) {
  const inbound = computeInboundCounts(files);
  for (const r of results) {
    if (r.draft) continue;
    const n = inbound.get(basename(r.file, '.md')) || 0;
    if (n < 2) {
      r.warnings.push({
        rule: `Internal-link orphan: ${n} inbound internal link(s) from sibling posts (need >=2). Link this post from >=2 related posts so crawlers and readers can reach it.`,
        lineNo: 0,
        snippet: '',
      });
    }
  }
}

const fails = files.length > 0 || !args.includes('--pages') ? report(results) : 0;
if (args.includes('--pages')) {
  console.log(`\n${COLOR.bold}Page copy (WARN-only, never fails):${COLOR.reset}`);
  report(collectPageFiles().map(checkPageCopy));
}
process.exit(fails > 0 ? 1 : 0);
