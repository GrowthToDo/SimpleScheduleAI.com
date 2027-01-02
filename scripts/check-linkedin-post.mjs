// Mechanical gate for a LinkedIn post draft (added 2027-01-01).
// Usage: node scripts/check-linkedin-post.mjs <draft.md> [more.md ...]
//
// Drafts and the writing guides are kept outside this repo on purpose. A draft has
// frontmatter (offer: service | software | both | none), then "## Post", optional
// "## First comment", "## Claims", "## Visual" and "## Final check". Only the Post and
// First comment text are read as copy. A FAIL blocks the draft; a WARN is for the reviewer
// to judge. The script lives here because it reuses this repo's claim rules (facts,
// positioning, AI-tone); it only catches what a script can.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { AI_TONE_PHRASES, AI_TONE_WORDS, findMannerisms } from './lib/ai-tone.mjs';
import { checkFacts } from './lib/facts-rules.mjs';
import { checkPositioning } from './lib/positioning-rules.mjs';

// Product claims that were once true or once written and are wrong today. Each names
// its source. Matched on the copy with line breaks folded to spaces, so a phrase split
// across two lines is still caught.
export const RETIRED = [
  {
    re: /\bmanaged[- ]service\b/i,
    why: 'never our own label; say "AI-native nurse scheduling service" (positioning-registry)',
  },
  {
    re: /\b(three|3) (complete |scored |different |ranked )?(drafts|schedules|schedule options|versions)\b/i,
    why: 'no three drafts since app 1.28: a fairness-first draft, plus a cost-first one when it qualifies (dossier)',
  },
  {
    re: /\bwho (changed|made|edited) (it|the change|what)\b|\bwho made (each|every|the) change\b|\brecords who\b/i,
    why: 'the change log does not record who; say "what changed and when, with the before and after" (dossier)',
  },
  {
    re: /\bcredential(s|ing)? (tracking|expir\w*|alerts?|flags?|lapses? flagged)\b|\btracks? (nurse )?credentials\b/i,
    why: 'no credential tracking (dossier)',
  },
  {
    re: /\bcurrently piloting\b|\bour (customers|clients|pilot hospitals|pilot sites)\b|\bhospitals (using|that use) (us|simplescheduleai)\b/i,
    why: 'no customers yet: no customer, pilot or usage claims (dossier)',
  },
  { re: /\bevery shift covered\b/i, why: 'retired promise; use registry promise-coverage' },
  { re: /\bpre-?launch\b/i, why: 'both offers are on sale since 2026-12-30' },
  { re: /\b2[12] (automated )?(rules|rule checks)\b/i, why: '23 rules: 14 safety, 9 fairness (registry)' },
  { re: /\blive demo\b/i, why: 'say "interactive demo" (registry)' },
];

export const TWO_MIN = /\bunder (two|2) minutes\b/i;
export const DASH = /[\u2013\u2014]| -- /;
// Mathematical bold/italic letters (the 𝗯𝗼𝗹𝗱 trick): screen readers spell them out.
const UNICODE_STYLED = /[\u{1D400}-\u{1D7FF}]/u;
export const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

export function parseDraft(text) {
  const fm = {};
  let body = text;
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (m) {
    for (const line of m[1].split(/\r?\n/)) {
      const kv = line.match(/^(\w[\w-]*):\s*(.*)$/);
      if (kv) fm[kv[1]] = kv[2].trim();
    }
    body = text.slice(m[0].length);
  }
  const sections = {};
  let cur = null;
  for (const line of body.split(/\r?\n/)) {
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) {
      cur = h[1].toLowerCase();
      sections[cur] = [];
    } else if (cur) sections[cur].push(line);
  }
  const get = (k) => (sections[k] || []).join('\n').trim();
  return {
    fm,
    post: get('post'),
    comment: get('first comment'),
    claims: get('claims'),
    visual: get('visual'),
    finalCheck: get('final check'),
    has: (k) => k in sections,
  };
}

export function checkLinkedinPost(text) {
  const fails = [];
  const warns = [];
  const d = parseDraft(text);
  const offer = (d.fm.offer || '').toLowerCase();

  if (!['service', 'software', 'both', 'none'].includes(offer))
    fails.push('frontmatter "offer:" must be service, software, both or none');
  if (!d.post) {
    fails.push('no "## Post" section, or it is empty');
    return { fails, warns };
  }
  for (const k of ['claims', 'visual', 'final check'])
    if (!d.has(k)) fails.push(`missing "## ${k[0].toUpperCase() + k.slice(1)}" section`);

  const copy = [d.post, d.comment].filter(Boolean).join('\n');
  const flat = copy.replace(/\s+/g, ' ');
  const lower = flat.toLowerCase();

  if (DASH.test(copy)) fails.push('em dash, en dash or " -- " in the copy; use a comma, period or colon');
  if (UNICODE_STYLED.test(copy))
    warns.push('Unicode bold/italic letters: screen readers spell them out; plain text is the default');
  if (EMOJI.test(copy)) fails.push('emoji in the copy (his posts use none)');
  const tags = copy.match(/(^|\s)#[A-Za-z]\w*/g) || [];
  if (tags.length > 3) fails.push(`${tags.length} hashtags; at most 3, at the very end`);

  for (const r of RETIRED) {
    const hit = flat.match(r.re);
    if (hit) fails.push(`"${hit[0]}": ${r.why}`);
  }
  if (TWO_MIN.test(flat) && offer !== 'software')
    fails.push('"under two minutes" is a software claim only; set offer: software or cut it');

  for (const phrase of AI_TONE_PHRASES) if (lower.includes(phrase)) fails.push(`AI-tone "${phrase}"`);
  const word = flat.match(AI_TONE_WORDS);
  if (word) fails.push(`AI-tone "${word[0]}"`);

  for (const h of findMannerisms(copy)) {
    const msg = `AI mannerism (${h.id}): "${h.text}"; say it plainly`;
    (h.level === 'fail' ? fails : warns).push(msg);
  }

  for (const v of checkFacts(flat)) fails.push(`${v.id}: ${v.message} (${v.anchor})`);
  const positioningOffer = offer === 'software' ? 'product' : 'service';
  for (const v of checkPositioning(copy, { offer: positioningOffer }))
    warns.push(`${v.id}: ${v.message} (line: ${v.text})`);

  // Every number needs a source, or an "illustrative" label, in the Claims table.
  const claimRows = d.claims.split('\n').filter((l) => /^\|/.test(l) && !/^\|\s*-/.test(l)).length - 1;
  if (/\d/.test(copy) && claimRows < 1)
    fails.push('the copy has numbers but the Claims table has no rows; source each one or mark it illustrative');
  if (/\b(simplescheduleai|our (service|software|app|team)|we build)\b/i.test(flat) && claimRows < 1)
    fails.push('the copy makes a product claim but the Claims table has no rows; cite the registry or dossier line');

  const words = d.post.split(/\s+/).filter(Boolean).length;
  if (words < 80 || words > 400) warns.push(`post is ${words} words; his posts run 80 to 485, aim 150 to 300`);
  const first = d.post.split('\n')[0].split(/\s+/).filter(Boolean).length;
  if (first > 14) warns.push(`first line is ${first} words; his hooks are 14 or fewer`);
  if (!d.visual) warns.push('the Visual section is empty; say what the image is, or "none"');
  if (!/claude/i.test(d.finalCheck)) warns.push('no Claude final check recorded yet; not ready for the founder');

  return { fails, warns };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.error('usage: node scripts/check-linkedin-post.mjs <draft.md> [more.md ...]');
    process.exit(2);
  }
  let failed = 0;
  for (const f of files) {
    const { fails, warns } = checkLinkedinPost(readFileSync(f, 'utf8'));
    console.log(`\n${f}`);
    for (const x of fails) console.log(`  FAIL ${x}`);
    for (const x of warns) console.log(`  WARN ${x}`);
    if (!fails.length) console.log('  PASS (mechanical only: the voice and claims still need the review)');
    failed += fails.length ? 1 : 0;
  }
  process.exit(failed ? 1 : 0);
}
