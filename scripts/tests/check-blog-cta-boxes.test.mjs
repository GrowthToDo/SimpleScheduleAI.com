import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

// Rule 12c: exactly one CTA box per post. The counter matched only the live
// box style (rounded-xl bg-primary/5), while docs/seo/blog-post-template.mdx
// carried the older rounded-xl bg-blue-50 box, so a second box pasted from an
// old template copy went uncounted (found 2026-12-10). The fixtures fail other
// hard gates, so the tests read the 12c message, not the exit code.
function runGate(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cbc-'));
  const rel = path.join('src', 'data', 'post');
  fs.mkdirSync(path.join(dir, rel), { recursive: true });
  const p = path.join(dir, rel, 'fixture.md');
  fs.writeFileSync(p, `---\ndraft: false\ntitle: F\n---\n\n${body}\n`);
  try {
    try {
      return execFileSync('node', [path.resolve('scripts/check-blog.mjs'), p], { encoding: 'utf8' });
    } catch (e) {
      return String(e.stdout) + String(e.stderr);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const LIVE_BOX =
  '<div class="not-prose my-12 rounded-xl bg-primary/5 border border-primary/20 px-8 py-10 text-center">\n  <p>CTA</p>\n</div>';
const LEGACY_BOX =
  '<div class="not-prose my-12 rounded-xl bg-blue-50 dark:bg-slate-800 border border-blue-100 px-8 py-10 text-center">\n  <p>CTA</p>\n</div>';
const INFO_BOX =
  '<div class="rounded-xl border border-blue-100 bg-blue-50 p-5 dark:border-slate-700 dark:bg-slate-800">\n  <p>Note</p>\n</div>';

test('a live-style box plus a legacy template-style box counts as two CTA boxes', () => {
  assert.match(runGate(`${LIVE_BOX}\n\n${LEGACY_BOX}`), /More than one CTA box \(2\)/);
});

test('two legacy template-style boxes count as two CTA boxes', () => {
  assert.match(runGate(`${LEGACY_BOX}\n\n${LEGACY_BOX}`), /More than one CTA box \(2\)/);
});

test('one CTA box plus a blue info box is not flagged', () => {
  assert.doesNotMatch(runGate(`${LIVE_BOX}\n\n${INFO_BOX}`), /More than one CTA box/);
});
