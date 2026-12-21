import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

// Founder's live-page review of flexible-scheduling-nurses-small-hospital,
// 2026-12-21. The two points a script can decide are held here; the ones that
// need judgment are in writing-rules.md 3.6 and founder-feedback-themes.md.
// The fixtures fail other hard gates, so the tests read the warning text only.
function gateOutput(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cbw-'));
  const rel = path.join('src', 'data', 'post');
  fs.mkdirSync(path.join(dir, rel), { recursive: true });
  const p = path.join(dir, rel, 'fixture.md');
  fs.writeFileSync(p, `---\ndraft: true\ntitle: F\n---\n\n${body}\n`);
  try {
    return execFileSync('node', [path.resolve('scripts/check-blog.mjs'), p], { encoding: 'utf8' });
  } catch (e) {
    return String(e.stdout) + String(e.stderr);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const YES = /do not use "yes" as a noun/;
const ANCHOR = /Link sits on the word "example"/;

test('the sentence the founder called weird is flagged', () => {
  assert.match(gateOutput('- **Put a number on every "no weekends" yes.** Count first.'), YES);
});

test('"the third yes to" is flagged', () => {
  assert.match(gateOutput('The third yes to "no weekends" puts the rest on every other weekend.'), YES);
});

test('ordinary uses of yes are not flagged', () => {
  const out = gateOutput(
    'Answer a yes/no question first. It is a yes-or-no choice. You can say yes to a swap. The nurse asked, "Can I?" Yes, if the shift is covered.'
  );
  assert.doesNotMatch(out, YES);
});

test('a link on the words "example roster" is flagged', () => {
  assert.match(gateOutput('Take our [example roster](/blog/some-guide) of 11 nurses.'), ANCHOR);
});

test('a link on the name of the guide is not flagged', () => {
  assert.doesNotMatch(gateOutput('The example uses our [nursing staff scheduling guide](/blog/some-guide).'), ANCHOR);
});

test('a link to a page of examples is not flagged', () => {
  assert.doesNotMatch(gateOutput('See our [12-hour nurse schedule examples](/blog/some-guide).'), ANCHOR);
});
