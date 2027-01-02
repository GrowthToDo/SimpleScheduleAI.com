// AI-tone vocabulary shared by every writing gate (check-blog.mjs for posts,
// check-linkedin-post.mjs for LinkedIn drafts). Moved here from check-blog.mjs
// on 2027-01-01 so both gates read one list; comments below are the originals.

// AI-tone phrases that must not appear in our voice. Per checklist, verbatim
// Capterra/G2 reviewer quotes are exempted. We detect blockquote regions and
// skip them. Our paraphrasing must still avoid the phrase. This is the FULL
// checklist list.
export const AI_TONE_PHRASES = [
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
export const AI_TONE_WORDS =
  /\b(fosters?|fostered|fostering|utilizes?|utilized|utilizing|facilitates?|facilitated|facilitating|empowers?|empowered|empowering|supercharges?|supercharging|supercharged)\b/i;

// AI mannerisms: sentence shapes, not words, that make a post read as machine-written
// (founder 2027-01-01, starting with "not X but Y"; the rest from a review of his posts
// and common AI-writing tells). Matched on text with line breaks folded to spaces.
// `fail` entries block a LinkedIn draft; `warn` entries are for the reviewer.
const Q = "['\u2019]"; // straight or curly apostrophe
const AP = (s) => new RegExp(s.replace(/'/g, Q), 'i');
export const AI_MANNERISMS = [
  // The contrast reframe in all its forms.
  {
    level: 'fail',
    id: 'not-x-but-y',
    re: AP(String.raw`\bnot (?:just |only |merely |simply )?[^.?!,;:]{1,50}, but\b`),
  },
  {
    level: 'fail',
    id: 'x-isnt-y-its-z',
    re: AP(
      String.raw`\b(?:isn't|aren't|wasn't|weren't|is not|are not|was not|it's not|that's not|this is not|this isn't)\b[^.?!;]{1,60}[.;,]\s*(?:it's|it is|they're|they are|that's|this is|it was|but)\b`
    ),
  },
  { level: 'fail', id: 'not-x-sentence', re: /(?:^|[.!?]\s+)Not [^.?!]{1,60}\.\s+[A-Z]/ },
  {
    level: 'fail',
    id: 'heres-signpost',
    re: AP(
      String.raw`\bhere's (?:the (?:thing|truth|kicker|catch|deal|twist|problem|reality|part|question|interesting|honest|actual|real|math|breakdown)|what|why|how|where|when)\b`
    ),
  },
  {
    level: 'fail',
    id: 'rhetorical-question-reveal',
    re: /(?:^|[.!?]\s+)(?:the |my )?(?:result|catch|answer|kicker|truth|twist|good news|bad news|problem|reality|secret|takeaway|lesson|difference|best part|outcome|verdict|stats?)\?\s+\S/i,
  },
  {
    level: 'fail',
    id: 'one-word-question-line',
    re: /(?:^|[.!?]\s+)(?:Curious|Sound familiar|Thoughts|Agree|The result)\?(?:\s|$)/,
  },
  { level: 'fail', id: 'no-x-no-y', re: /\bNo [^.?!]{1,40}\.\s+No [^.?!]{1,40}\./ },
  { level: 'fail', id: 'word-dot-word-dot', re: /(?:^|\s)[A-Za-z]+\.\s+[A-Za-z]+\.\s+[A-Za-z]+\.(?=\s|$)/ },
  {
    level: 'fail',
    id: 'stock-phrase',
    re: AP(
      String.raw`\blet that sink in|\bread that again|\bfull stop\b|\band that's when it (?:clicked|hit)|\bthat's when it (?:clicked|hit)|\bin today's (?:world|fast|landscape|age|market)|\b(?:nobody|no one) (?:talks|is talking) about|\blet's (?:dive|break (?:it|this) down|unpack)|\bwhat if i told you|\bpicture this\b|\bthink of it as\b|\bthe bottom line\b|\bthe truth is\b|\bquietly\b|\bspoiler:|\bmake no mistake|\bhere's the kicker|\bthe real question is|\bthe part nobody|\bit's that simple`
    ),
  },
  { level: 'fail', id: 'thats-it-sentence', re: AP(String.raw`(?:^|[.!?]\s+)That's it\.`) },
  // Softer tells: fine once in a while, a pattern when they pile up.
  {
    level: 'warn',
    id: 'most-people-think',
    re: /\b(?:most people|everyone|everybody) (?:thinks?|believes?|assumes?|worries|worried|says?)\b/i,
  },
  { level: 'warn', id: 'imagine-opener', re: /(?:^|[.!?]\s+)Imagine\b/ },
  { level: 'warn', id: 'rather-than', re: /\brather than\b/i },
  // "You start from a checked draft, not a blank grid." The short tail contrast.
  { level: 'warn', id: 'comma-not-tail', re: /, not (?:a|an|the|just|your|our|some)\b[^.?!,]{1,40}[.!?]/i },
];

export function findMannerisms(text) {
  const flat = text.replace(/\s+/g, ' ');
  const hits = [];
  for (const m of AI_MANNERISMS) {
    const g = new RegExp(m.re.source, m.re.flags.includes('g') ? m.re.flags : m.re.flags + 'g');
    for (const h of flat.matchAll(g)) hits.push({ level: m.level, id: m.id, text: h[0].trim().slice(0, 90) });
  }
  return hits;
}
