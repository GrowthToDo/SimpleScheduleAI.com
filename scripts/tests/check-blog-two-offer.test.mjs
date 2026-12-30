import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

// Two-offer launch (2026-12-30): rule 12b accepts a /product primary CTA for a
// software-led post, and --pages runs the positioning WARNs over page copy
// without ever failing. The fixtures fail other hard gates, so the 12b tests
// read the 12b message, not the exit code.
function run(args) {
  try {
    return {
      code: 0,
      out: execFileSync('node', [path.resolve('scripts/check-blog.mjs'), ...args], { encoding: 'utf8' }),
    };
  } catch (e) {
    return { code: e.status, out: String(e.stdout) + String(e.stderr) };
  }
}

function runGate(body, extraFm = '') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cbt-'));
  const rel = path.join('src', 'data', 'post');
  fs.mkdirSync(path.join(dir, rel), { recursive: true });
  const p = path.join(dir, rel, 'fixture.md');
  fs.writeFileSync(p, `---\ndraft: false\ntitle: F\n${extraFm}---\n\n${body}\n`);
  try {
    return run([p]).out;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('12b: a See the software button to /product counts as the primary CTA', () => {
  assert.doesNotMatch(runGate('<a href="/product">See the software</a>'), /Primary CTA missing/);
});

test('12b: a /pricing button still counts, and no CTA still fails', () => {
  assert.doesNotMatch(runGate('<a href="/pricing">See pricing</a>'), /Primary CTA missing/);
  assert.match(runGate('No button here.'), /Primary CTA missing/);
});

test('12b: a /product link without the fixed label does not count', () => {
  assert.match(runGate('<a href="/product">Learn more</a>'), /Primary CTA missing/);
});

test('--pages alone scans page copy and never fails', () => {
  const { code, out } = run(['--pages']);
  assert.equal(code, 0);
  assert.match(out, /Page copy \(WARN-only, never fails\)/);
  assert.doesNotMatch(out, /src\/data\/post/);
});

// Free pilot back as a 30-day offer (founder 2026-12-30).
test('12a: "30-day free pilot" passes; other lengths and the old 60-day pilot fail', () => {
  assert.doesNotMatch(runGate('Start with a 30-day free pilot.'), /Free-start length|Retired free-pilot/);
  assert.doesNotMatch(runGate('A 30-day free trial of the software.'), /Free-start length/);
  assert.match(runGate('Start with a 14-day free trial.'), /Free-start length/);
  assert.match(runGate('Two-month free pilot for the first hospital.'), /Free-start length/);
  assert.match(runGate('Our 60-day pilot.'), /Retired free-pilot/);
});

test('12a1b: posts dated from the cutoff need the free-start line; older posts do not', () => {
  assert.match(runGate('No offer line.', 'publishDate: 2027-01-05\n'), /No free-start line/);
  assert.doesNotMatch(runGate('Begin with a 30-day free pilot.', 'publishDate: 2027-01-05\n'), /No free-start line/);
  assert.doesNotMatch(runGate('No offer line.', 'publishDate: 2026-11-01\n'), /No free-start line/);
});

const box = (inner, href = '/how-it-works') =>
  `<div class="not-prose my-10 rounded-xl bg-primary/5 px-8">\n<p class="text-muted">${inner}</p>\n<a href="${href}">See how it works</a>\n<a href="https://cal.com/gautham-8bdvdx/30min">Book a call with our team</a>\n</div>`;
const NEW = 'publishDate: 2027-01-05\n';

test('12a1b: the line must be inside the CTA box, not elsewhere in the post', () => {
  assert.doesNotMatch(runGate(box('Start with a 30-day free pilot.'), NEW), /No free-start line/);
  assert.match(runGate('Start with a 30-day free pilot.\n\n' + box('Our team builds it.'), NEW), /No free-start line/);
});

test('12a1b: a /product box needs the trial, a service box needs the pilot', () => {
  assert.match(runGate(box('Start with a 30-day free pilot.', '/product'), NEW), /30-day free trial/);
  assert.doesNotMatch(runGate(box('Try it with a 30-day free trial.', '/product'), NEW), /No free-start line/);
  assert.match(runGate(box('Try it with a 30-day free trial.'), NEW), /30-day free pilot/);
});
