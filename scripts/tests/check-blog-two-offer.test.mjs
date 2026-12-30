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

const box = (
  inner,
  href = '/how-it-works',
  label = 'See how it works',
  cls = 'not-prose my-10 rounded-xl bg-primary/5 px-8',
  book = true
) =>
  `<div class="${cls}">\n<div>\n<p class="text-muted">${inner}</p>\n</div>\n<a href="${href}">${label} →</a>\n${
    book ? '<a href="https://cal.com/gautham-8bdvdx/30min">Book a call with our team</a>\n' : ''
  }</div>`;

test('12a1b: every live post needs the line in its CTA box; a draft only warns', () => {
  assert.match(runGate('No box here.'), /No free-start line/);
  assert.match(runGate(box('Our team builds it.'), 'publishDate: 2026-11-01\n'), /✗.*No free-start line/);
  assert.doesNotMatch(
    runGate(box('Start with a 30-day free pilot.'), 'publishDate: 2026-11-01\n'),
    /free-start|Free-start/
  );
});

test('12a1b: the line must be inside the CTA box, not elsewhere in the post', () => {
  assert.match(runGate('Start with a 30-day free pilot.\n\n' + box('Our team builds it.')), /No free-start line/);
});

test('12a1b: a /product box needs the trial, a service box needs the pilot', () => {
  assert.match(runGate(box('Start with a 30-day free pilot.', '/product', 'See the software')), /30-day free trial/);
  assert.doesNotMatch(runGate(box('A 30-day free trial.', '/product', 'See the software')), /free-start|Free-start/);
  assert.match(runGate(box('A 30-day free trial.')), /30-day free pilot/);
});

test('12a1b: a service box with a secondary /product link still needs the pilot', () => {
  const b = box('Start with a 30-day free pilot. Or <a href="/product">try the app</a>.');
  assert.doesNotMatch(runGate(b), /free-start|Free-start/);
});

test('12a1b: a line break inside the phrase still counts', () => {
  assert.doesNotMatch(runGate(box('Start with a 30-day free\n    pilot.')), /free-start|Free-start/);
});

test('12a1b: reordered classes still find the box, so text outside it does not count', () => {
  const b = box('Our team builds it.', '/how-it-works', 'See how it works', 'px-8 bg-primary/5 not-prose rounded-xl');
  assert.match(runGate('Start with a 30-day free pilot.\n\n' + b), /No free-start line/);
});

test('12a1b: both offers in one box fail', () => {
  assert.match(runGate(box('A 30-day free pilot or a 30-day free trial.')), /Free-start conflict/);
});

test('12a1b: the booking link must sit inside the box', () => {
  const b = box('Start with a 30-day free pilot.', '/how-it-works', 'See how it works', undefined, false);
  assert.match(
    runGate(b + '\n\n<a href="https://cal.com/gautham-8bdvdx/30min">Book a call with our team</a>'),
    /no booking link inside/
  );
});

test('12a1b: the primary button must be inside the box', () => {
  const inner =
    '<p>Start with a 30-day free pilot.</p>\n<a href="https://cal.com/gautham-8bdvdx/30min">Book a call with our team</a>';
  const b = `<div class="rounded-xl bg-primary/5 px-8">\n${inner}\n</div>`;
  assert.match(runGate('<a href="/how-it-works">See how it works</a>\n\n' + b), /no primary button inside/);
});

test('12a1b: a button label must match its page', () => {
  assert.match(runGate(box('Start with a 30-day free pilot.', '/product', 'See pricing')), /belongs to \/pricing/);
});

test('12a1b: a booking URL typed as text inside the box does not count', () => {
  const b = box(
    'Start with a 30-day free pilot. https://cal.com/gautham-8bdvdx/30min',
    '/how-it-works',
    'See how it works',
    undefined,
    false
  );
  assert.match(
    runGate(b + '\n\n<a href="https://cal.com/gautham-8bdvdx/30min">Book a call with our team</a>'),
    /no booking link inside/
  );
});

test('12a1b: the older bg-blue-50 box is still found', () => {
  const b = box('Start with a 30-day free pilot.', '/pricing', 'See pricing', 'rounded-xl bg-blue-50 px-8');
  assert.doesNotMatch(runGate(b), /free-start|Free-start/);
});

test('12a1: spelled-out lengths other than thirty days fail', () => {
  assert.match(runGate('A one-month free pilot.'), /Free-start length/);
  assert.match(runGate('A fourteen-day free trial.'), /Free-start length/);
  assert.doesNotMatch(runGate('A thirty-day free pilot.'), /Free-start length/);
});

test('self-label shapes that reached live posts now fail', () => {
  assert.match(runGate('The managed service delivers a schedule each cycle.'), /✗.*used as our own label/);
  assert.match(runGate('See [how the managed service works](/how-it-works).'), /✗.*used as our own label/);
  assert.match(
    runGate('Patient tracking belongs in the EHR, not in the nurse scheduling managed service.'),
    /✗.*used as our own label/
  );
  assert.doesNotMatch(
    runGate('A managed service builds the schedule for you; software leaves it to you.'),
    /used as our own label/
  );
});

test('"pre-launch" fails in a live post', () => {
  assert.match(runGate('SimpleScheduleAI is pre-launch.'), /✗.*no longer true/);
  assert.doesNotMatch(runGate('SimpleScheduleAI has no customers yet.'), /no longer true/);
});
