import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { loadManifest, setMechanical, setRecorded, manifestStatus, MECHANICAL_FIELDS } from '../lib/manifest.mjs';

// Founder decisions 2026-12-30: the full GEO review and the founder's image
// check happen on the local build BEFORE his approval. These fixtures try to
// get a post to ALL GREEN without that order, or with a stale image check.
// Added after a Codex review found the gate only checked that the rows existed.

const H = { mechanicalHash: 'm1', verdictHash: 'v1', imageHash: 'img1' };
const at = (m, field, iso) => {
  m.recorded[field].setAt = iso;
};

function readyExceptOrder() {
  const m = loadManifest('p', fs.mkdtempSync(path.join(os.tmpdir(), 'po-')));
  for (const f of MECHANICAL_FIELDS) setMechanical(m, f, 'PASS', 'm1');
  setRecorded(m, 'founderQuestions', 'ANSWERED', 'founder', 'v1');
  setRecorded(m, 'proofread', 'READY', 'reviewer', 'v1');
  setRecorded(m, 'factCheck', 'PASS', 'checker', 'v1');
  for (const f of ['founderQuestions', 'proofread', 'factCheck']) at(m, f, '2026-12-30T09:00:00.000Z');
  return m;
}

test('the right order is green: GEO review and image check, then approval', () => {
  const m = readyExceptOrder();
  setRecorded(m, 'geoReview', 'PASS', 'geo', 'v1');
  setRecorded(m, 'imageEyeball', 'OK', 'founder', 'v1', { imageHash: 'img1' });
  setRecorded(m, 'claudeFinalCheck', 'PASS', 'claude', 'v1');
  setRecorded(m, 'founderApproval', 'YES', 'founder', 'v1');
  at(m, 'geoReview', '2026-12-30T10:00:00.000Z');
  at(m, 'imageEyeball', '2026-12-30T10:05:00.000Z');
  at(m, 'claudeFinalCheck', '2026-12-30T10:07:00.000Z');
  at(m, 'founderApproval', '2026-12-30T10:10:00.000Z');
  assert.equal(manifestStatus(m, H).green, true);
});

test('no GEO review: not green, even with every other row passed', () => {
  const m = readyExceptOrder();
  setRecorded(m, 'imageEyeball', 'OK', 'founder', 'v1', { imageHash: 'img1' });
  setRecorded(m, 'founderApproval', 'YES', 'founder', 'v1');
  assert.equal(manifestStatus(m, H).green, false);
  assert.equal(manifestStatus(m, H).rows.find((r) => r.field === 'geoReview').status, 'MISSING');
});

test('GEO review on an older text is stale', () => {
  const m = readyExceptOrder();
  setRecorded(m, 'geoReview', 'PASS', 'geo', 'v0-older-text');
  setRecorded(m, 'imageEyeball', 'OK', 'founder', 'v1', { imageHash: 'img1' });
  setRecorded(m, 'founderApproval', 'YES', 'founder', 'v1');
  assert.equal(manifestStatus(m, H).green, false);
});

test('approval recorded BEFORE the image check does not count', () => {
  const m = readyExceptOrder();
  setRecorded(m, 'geoReview', 'PASS', 'geo', 'v1');
  setRecorded(m, 'founderApproval', 'YES', 'founder', 'v1');
  setRecorded(m, 'imageEyeball', 'OK', 'founder', 'v1', { imageHash: 'img1' });
  at(m, 'geoReview', '2026-12-30T10:00:00.000Z');
  at(m, 'founderApproval', '2026-12-30T10:05:00.000Z');
  at(m, 'imageEyeball', '2026-12-30T10:10:00.000Z');
  const s = manifestStatus(m, H);
  assert.equal(s.green, false);
  assert.match(s.rows.find((r) => r.field === 'founderApproval').why, /before imageEyeball/);
});

test('approval recorded BEFORE the GEO review does not count', () => {
  const m = readyExceptOrder();
  setRecorded(m, 'imageEyeball', 'OK', 'founder', 'v1', { imageHash: 'img1' });
  setRecorded(m, 'founderApproval', 'YES', 'founder', 'v1');
  setRecorded(m, 'geoReview', 'PASS', 'geo', 'v1');
  at(m, 'imageEyeball', '2026-12-30T10:00:00.000Z');
  at(m, 'founderApproval', '2026-12-30T10:05:00.000Z');
  at(m, 'geoReview', '2026-12-30T10:10:00.000Z');
  const s = manifestStatus(m, H);
  assert.equal(s.green, false);
  assert.match(s.rows.find((r) => r.field === 'founderApproval').why, /before geoReview/);
});

test('re-approving after both checks makes it green again', () => {
  const m = readyExceptOrder();
  setRecorded(m, 'founderApproval', 'YES', 'founder', 'v1');
  setRecorded(m, 'geoReview', 'PASS', 'geo', 'v1');
  setRecorded(m, 'imageEyeball', 'OK', 'founder', 'v1', { imageHash: 'img1' });
  at(m, 'founderApproval', '2026-12-30T09:00:00.000Z');
  at(m, 'geoReview', '2026-12-30T10:00:00.000Z');
  at(m, 'imageEyeball', '2026-12-30T10:05:00.000Z');
  assert.equal(manifestStatus(m, H).green, false);
  setRecorded(m, 'claudeFinalCheck', 'PASS', 'claude', 'v1');
  at(m, 'claudeFinalCheck', '2026-12-30T10:07:00.000Z');
  setRecorded(m, 'founderApproval', 'YES', 'founder', 'v1');
  at(m, 'founderApproval', '2026-12-30T10:10:00.000Z');
  assert.equal(manifestStatus(m, H).green, true);
});

test('image file replaced at the same path: the image check goes stale', () => {
  const m = readyExceptOrder();
  setRecorded(m, 'geoReview', 'PASS', 'geo', 'v1');
  setRecorded(m, 'imageEyeball', 'OK', 'founder', 'v1', { imageHash: 'img1' });
  setRecorded(m, 'founderApproval', 'YES', 'founder', 'v1');
  at(m, 'geoReview', '2026-12-30T10:00:00.000Z');
  at(m, 'imageEyeball', '2026-12-30T10:05:00.000Z');
  at(m, 'founderApproval', '2026-12-30T10:10:00.000Z');
  const s = manifestStatus(m, { ...H, imageHash: 'img2-new-bytes' });
  assert.equal(s.green, false);
  assert.equal(s.rows.find((r) => r.field === 'imageEyeball').fresh, false);
});

test('an image check recorded without an image hash cannot pass once the gate knows the image', () => {
  const m = readyExceptOrder();
  setRecorded(m, 'geoReview', 'PASS', 'geo', 'v1');
  setRecorded(m, 'imageEyeball', 'OK', 'founder', 'v1'); // old-style row, no imageHash
  setRecorded(m, 'founderApproval', 'YES', 'founder', 'v1');
  at(m, 'geoReview', '2026-12-30T10:00:00.000Z');
  at(m, 'imageEyeball', '2026-12-30T10:05:00.000Z');
  at(m, 'founderApproval', '2026-12-30T10:10:00.000Z');
  assert.equal(manifestStatus(m, H).green, false);
});

// End to end through the CLI: a local hero image swapped on disk after the
// founder's check must make the gate red.
const GATE = path.resolve('scripts/publish-gate.mjs');
function gate(root, args) {
  try {
    return execFileSync('node', [GATE, ...args, '--root', root, '--no-network', '--skip-external-tools'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (e) {
    return String(e.stdout || '') + String(e.stderr || '');
  }
}

test('CLI: swapping the local hero image file after the check turns the gate red', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'po-cli-'));
  fs.mkdirSync(path.join(root, 'src', 'data', 'post'), { recursive: true });
  fs.mkdirSync(path.join(root, 'src', 'assets', 'images', 'blog', 'heroes'), { recursive: true });
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(root, 'docs', 'seo'), { recursive: true });
  fs.writeFileSync(path.join(root, 'scripts', 'image-pool.json'), '[]');
  const img = path.join(root, 'src', 'assets', 'images', 'blog', 'heroes', 'subject.webp');
  fs.writeFileSync(img, 'original-bytes');
  fs.writeFileSync(
    path.join(root, 'src', 'data', 'post', 'subject.md'),
    `---\ndraft: false\npublishDate: 2026-07-01T00:00:00Z\nupdateDate: 2026-07-01T00:00:00Z\ntitle: 'T'\nimage: ~/assets/images/blog/heroes/subject.webp\n---\n\nBody.\n`
  );
  for (const n of ['a', 'b'])
    fs.writeFileSync(
      path.join(root, 'src', 'data', 'post', `linker-${n}.md`),
      `---\ndraft: false\ntitle: ${n}\n---\n[x](/blog/subject)`
    );
  fs.writeFileSync(
    path.join(root, 'docs', 'seo', 'keyword-registry.json'),
    JSON.stringify([{ slug: 'subject', type: 'post', url: '/blog/subject', primaryKeyword: 'subject keyword' }])
  );
  gate(root, ['subject']);
  for (const s of ['founder-questions=ANSWERED', 'proofread=READY', 'factcheck=PASS', 'geo-review=PASS'])
    gate(root, ['subject', '--set', s]);
  gate(root, ['subject', '--set', 'image-eyeball=OK']);
  gate(root, ['subject', '--set', 'final-check=PASS', '--by', 'claude']);
  const before = gate(root, ['subject', '--set', 'founder-approval=YES']);
  // Mechanical rows may or may not be green in this bare fixture; what matters
  // is the image row: fresh now, stale after the bytes change.
  assert.match(before, /\[PASS \] imageEyeball/);
  fs.writeFileSync(img, 'different-bytes-same-path');
  const after = gate(root, ['subject', '--status']);
  assert.match(after, /\[STALE\] imageEyeball/);
  assert.match(after, /NOT publishable/);
});
