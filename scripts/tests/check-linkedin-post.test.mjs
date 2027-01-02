import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLinkedinPost } from '../check-linkedin-post.mjs';

const draft = ({
  offer = 'none',
  post,
  comment = '',
  claims = '| Claim | Source |\n| --- | --- |',
  visual = 'none',
  check = '',
}) =>
  `---\noffer: ${offer}\n---\n\n## Post\n\n${post}\n\n${comment ? `## First comment\n\n${comment}\n\n` : ''}## Claims\n\n${claims}\n\n## Visual\n\n${visual}\n\n## Final check\n\n${check}\n`;

const CLEAN = `The 7am handoff is where misses get caught. It is rarely where they start.

Most handoff advice fixes the handoff. Better templates. Structured formats. One more checklist line.

But look at who's actually standing there at shift change.

If the oncoming nurse has never worked that unit, no template saves that conversation.
The gap didn't start at shift change. It started days earlier, when someone built the schedule.
The handoff just makes it visible.

So before you rewrite the checklist, pull the assignment pattern behind your last few misses. That's usually where the answer already lives.`;
const SOURCED = '| Claim | Source |\n| --- | --- |\n| 7am handoff | scene, no figure |';

const fails = (o) => checkLinkedinPost(draft(o)).fails;

test('a clean post in his voice passes', () => {
  assert.deepEqual(fails({ post: CLEAN, claims: SOURCED, check: 'Claude, 2027-01-01, pass' }), []);
});

test('dashes, emoji and too many hashtags fail; styled letters warn', () => {
  assert.ok(fails({ post: CLEAN + '\nOne more thing \u2014 really.', claims: SOURCED }).some((f) => /dash/.test(f)));
  assert.ok(fails({ post: CLEAN + '\nOne more -- thing.', claims: SOURCED }).some((f) => /dash/.test(f)));
  const styled = checkLinkedinPost(
    draft({ post: '\u{1D5E7}\u{1D5F5}\u{1D5F6}\u{1D600} matters.\n' + CLEAN, claims: SOURCED })
  );
  assert.deepEqual(styled.fails, []);
  assert.ok(styled.warns.some((w) => /Unicode/.test(w)));
  assert.ok(fails({ post: CLEAN + ' \u{1F680}', claims: SOURCED }).some((f) => /emoji/.test(f)));
  assert.ok(fails({ post: CLEAN + '\n#a #b #c #d', claims: SOURCED }).some((f) => /hashtags/.test(f)));
  assert.deepEqual(fails({ post: CLEAN + '\n#nursing #rural #cah', claims: SOURCED }), []);
});

test('retired product claims fail, even split over two lines or spelled out', () => {
  const cases = [
    'SimpleScheduleAI is a managed\nservice.',
    'The engine builds three\ncomplete schedules.',
    'It builds 3 drafts for you.',
    'The audit trail captures what changed, who changed it, and why.',
    'The log records who approved it.',
    'It flags credential expirations before they bite.',
    "We're currently piloting this with two hospitals.",
    'Every shift covered, nobody in overtime.',
    'All 22 rule checks run on every draft.',
    'Book a live demo.',
  ];
  for (const c of cases) assert.ok(fails({ post: CLEAN + '\n' + c, claims: SOURCED }).length > 0, `should fail: ${c}`);
});

test('"under two minutes" passes only in a software post', () => {
  const line = '\nIn the app, a callout shortlist comes back in under two\nminutes.';
  assert.ok(fails({ offer: 'service', post: CLEAN + line, claims: SOURCED }).some((f) => /two minutes/.test(f)));
  assert.ok(fails({ offer: 'none', post: CLEAN + line, claims: SOURCED }).some((f) => /two minutes/.test(f)));
  assert.deepEqual(fails({ offer: 'software', post: CLEAN + line, claims: SOURCED }), []);
});

test('numbers and product claims need rows in the Claims table', () => {
  assert.ok(fails({ post: CLEAN }).some((f) => /numbers/.test(f)));
  assert.ok(
    fails({ post: CLEAN.replace(/7am|few/g, 'morning'), comment: 'SimpleScheduleAI builds the draft.' }).some((f) =>
      /product claim/.test(f)
    )
  );
  assert.deepEqual(fails({ post: CLEAN.replace(/7am/g, 'morning') }), []);
});

test('AI-tone words and stale facts from the shared lists fail', () => {
  assert.ok(fails({ post: CLEAN + '\nLet us delve into it.', claims: SOURCED }).some((f) => /AI-tone/.test(f)));
  assert.ok(fails({ post: CLEAN + '\nNSI puts it at $52,350 per nurse.', claims: SOURCED }).some((f) => /nsi/.test(f)));
});

test('a missing offer or section fails; the first comment is checked too', () => {
  assert.ok(checkLinkedinPost('## Post\n\nHello.').fails.some((f) => /offer/.test(f)));
  assert.ok(fails({ post: CLEAN, claims: SOURCED }).length === 0);
  assert.ok(
    checkLinkedinPost(draft({ post: CLEAN, claims: SOURCED }).replace('## Visual', '## Pic')).fails.some((f) =>
      /Visual/.test(f)
    )
  );
  assert.ok(
    fails({ post: CLEAN, claims: SOURCED, comment: 'Full breakdown \u2014 link below.' }).some((f) => /dash/.test(f))
  );
});

test('AI mannerisms fail, including curly apostrophes and line breaks inside', () => {
  const cases = [
    'Your overtime bill isn\u2019t a staffing\nproblem. It\u2019s a scheduling problem.',
    "It's not about the software, but about the habit.",
    'Not promising magic. Promising a checked draft.',
    "Here's the thing: the draft is checked.",
    'The result? A quieter Monday.',
    'No title. No extra pay. No end in sight.',
    'Consistency beats intensity. Every. Single. Time.',
    'Let that sink\nin.',
    'And that\u2019s when it clicked.',
    'Curious?',
  ];
  for (const c of cases)
    assert.ok(
      fails({ post: CLEAN + '\n' + c, claims: SOURCED }).some((f) => /AI mannerism/.test(f)),
      `should fail: ${c}`
    );
});

test('plain sentences with "not" or a question pass the mannerism check', () => {
  const ok = [
    'The nurse manager does not approve it until she has read it.',
    'She called at 7 PM. I answered.',
    'Has this happened on your unit?',
    'It was not ready, so we waited a week.',
  ];
  for (const c of ok) assert.deepEqual(fails({ post: CLEAN + '\n' + c, claims: SOURCED }), [], c);
});

test('softer tells only warn', () => {
  const r = checkLinkedinPost(draft({ post: CLEAN + '\nMost people think AI is magic.', claims: SOURCED }));
  assert.deepEqual(r.fails, []);
  assert.ok(r.warns.some((w) => /most-people-think/.test(w)));
});
