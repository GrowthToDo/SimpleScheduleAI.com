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

function runGate(body) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cbt-'));
  const rel = path.join('src', 'data', 'post');
  fs.mkdirSync(path.join(dir, rel), { recursive: true });
  const p = path.join(dir, rel, 'fixture.md');
  fs.writeFileSync(p, `---\ndraft: false\ntitle: F\n---\n\n${body}\n`);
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
