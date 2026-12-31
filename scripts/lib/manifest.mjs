import fs from 'node:fs';
import path from 'node:path';

export const MECHANICAL_FIELDS = [
  'checkBlog',
  'checkLinks',
  'inboundLinks',
  'image',
  'prettier',
  'dateSanity',
  'factsDossier',
  'keywordRegistry',
];
export const RECORDED_FIELDS = [
  'founderQuestions',
  'proofread',
  'factCheck',
  'geoReview',
  'imageEyeball',
  'claudeFinalCheck',
  'founderApproval',
  'indexNow',
  'gscSitemap',
];
// imageEyeball blocks the commit again from 2026-12-30 (founder decision): the
// founder checks the hero image on the local build BEFORE approving, so a post
// cannot go live without it. (2026-08-24 to 2026-12-30 it was checked on the
// live page after the push.)
// geoReview (added 2026-12-30, founder decision): the full /seo geo review on the
// local build, tied to the post text like the other verdicts.
// founderApproval counts only when it was recorded AFTER geoReview and
// imageEyeball (APPROVAL_AFTER), and imageEyeball also carries a hash of the
// local hero image bytes, so swapping the file at the same path stales it.
export const BLOCKING_RECORDED = [
  'founderQuestions',
  'proofread',
  'factCheck',
  'geoReview',
  'imageEyeball',
  'claudeFinalCheck',
  'founderApproval',
];
// claudeFinalCheck (founder 2026-12-30, "keep the last final check with you"):
// Claude reviews everything, last, after the other reviews and before approval.
// Only a row recorded by claude counts.
export const FINAL_CHECK_BY = 'claude';
// A row counts only when recorded AFTER every row listed for it.
export const MUST_FOLLOW = {
  claudeFinalCheck: ['proofread', 'factCheck', 'geoReview', 'imageEyeball'],
  founderApproval: ['geoReview', 'imageEyeball', 'claudeFinalCheck'],
};
export const APPROVAL_AFTER = MUST_FOLLOW.founderApproval;

// founderQuestions (added 2026-11-17) records that the brief's founder questions
// were answered or waived. It is set BEFORE drafting, so it is a verdict on the
// brief, not on the post's text: tying it to the content hash would stale it on
// every drafting edit. Unfilled answers in the text are caught separately, by
// check-blog's [ADD: ...] / [NEED SOURCE: ...] marker rule (part of checkBlog).
const NOT_TIED_TO_TEXT = ['founderQuestions'];

// Exported so publish-gate can refuse a bad value at --set time (2026-12-17:
// indexNow=SUBMITTED was written, shown as FAIL, and the run still printed
// ALL GREEN because the row is not commit-blocking).
export const ACCEPTED = {
  founderQuestions: ['ANSWERED', 'WAIVED'],
  proofread: ['READY'],
  factCheck: ['PASS', 'NOT_REQUIRED'],
  geoReview: ['PASS'],
  claudeFinalCheck: ['PASS'],
  imageEyeball: ['OK'],
  founderApproval: ['YES'],
  indexNow: ['DONE'],
  gscSitemap: ['DONE'],
};

const manifestPath = (slug, root) => path.join(root, '.publish', `${slug}.json`);

export function loadManifest(slug, root = process.cwd(), collection = 'post') {
  const p = manifestPath(slug, root);
  if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  return { schemaVersion: 1, slug, collection, mechanical: {}, recorded: {}, overrides: [] };
}

export function saveManifest(manifest, root = process.cwd()) {
  const dir = path.join(root, '.publish');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(manifestPath(manifest.slug, root), JSON.stringify(manifest, null, 2) + '\n');
}

export function setMechanical(manifest, field, status, contentHash) {
  if (!MECHANICAL_FIELDS.includes(field)) throw new Error(`Unknown mechanical field: ${field}`);
  manifest.mechanical[field] = { status, checkedAt: new Date().toISOString(), contentHash };
}

export function setRecorded(manifest, field, value, by, contentHash, extra = {}) {
  if (!RECORDED_FIELDS.includes(field)) throw new Error(`Unknown recorded field: ${field}`);
  if (!ACCEPTED[field].includes(value))
    throw new Error(`${field} does not accept "${value}". Accepted: ${ACCEPTED[field].join(', ')}`);
  if (field === 'claudeFinalCheck' && by !== FINAL_CHECK_BY)
    throw new Error(`claudeFinalCheck is recorded only by claude (--by claude), not "${by}"`);
  // seq = the order rows were recorded in; unlike setAt it never ties (Codex
  // review 2026-12-30: two rows at the same instant hid a wrong order).
  const seq = Math.max(0, ...Object.values(manifest.recorded).map((r) => (r && r.seq) || 0)) + 1;
  manifest.recorded[field] = {
    value,
    setBy: by || 'unknown',
    setAt: new Date().toISOString(),
    seq,
    contentHash,
    ...extra,
  };
}

/**
 * True only with evidence that row `b` was recorded strictly after row `e`: a higher seq, or for older
 * rows without seq a later setAt. A tie or a missing value proves nothing, so it is false (Codex review
 * 2026-12-31: equal seqs and identical timestamps both passed).
 */
export function recordedAfter(b, e) {
  if (!b || !e) return false;
  if (Number.isInteger(b.seq) && Number.isInteger(e.seq)) return b.seq > e.seq;
  // Compared as times, not strings: offsets differ ("+05:30" vs "Z"), and a bad value proves nothing.
  const tb = typeof b.setAt === 'string' ? Date.parse(b.setAt) : NaN;
  const te = typeof e.setAt === 'string' ? Date.parse(e.setAt) : NaN;
  if (Number.isNaN(tb) || Number.isNaN(te)) return false;
  return tb > te;
}

/**
 * ADVISORY scores. Deliberately stored OUTSIDE `mechanical` and `recorded` so
 * they can never reach manifestStatus() and therefore can never block a commit.
 * Promoting a score to blocking is a separate, explicit change: add it to
 * RECORDED_FIELDS and BLOCKING_RECORDED. See docs/seo/content-scoring.md.
 */
export function setScore(manifest, name, payload, contentHash) {
  if (!manifest.scores) manifest.scores = {};
  manifest.scores[name] = { ...payload, scoredAt: new Date().toISOString(), contentHash };
}

export function getScore(manifest, name) {
  return manifest.scores ? manifest.scores[name] : undefined;
}

/**
 * @param {object} manifest
 * @param {string|{mechanicalHash: string, verdictHash: string}} hashes - either
 *   a single hash string (applied to both mechanical and recorded fields, for
 *   callers that don't distinguish), or an object separating the two: MECHANICAL
 *   fields are compared against `mechanicalHash` (the full content hash — dateSanity
 *   etc. must re-run on any content change including date bumps); RECORDED fields
 *   (human verdicts) are compared against `verdictHash` (draft:/publishDate:/
 *   updateDate: stripped), so flipping draft or bumping dates alone does not stale
 *   an already-recorded proofread/factCheck/etc. verdict.
 */
export function manifestStatus(manifest, hashes) {
  const { mechanicalHash, verdictHash, imageHash, assetsHash } =
    typeof hashes === 'string' ? { mechanicalHash: hashes, verdictHash: hashes } : hashes;
  const rows = [];
  let green = true;
  for (const f of MECHANICAL_FIELDS) {
    const e = manifest.mechanical[f];
    const fresh = !!e && e.contentHash === mechanicalHash;
    const pass = !!e && e.status === 'PASS' && fresh;
    rows.push({ field: f, kind: 'mechanical', status: e ? e.status : 'MISSING', fresh, ok: pass, blocking: true });
    if (!pass) green = false;
  }
  for (const f of RECORDED_FIELDS) {
    const e = manifest.recorded[f];
    let fresh = !!e && (NOT_TIED_TO_TEXT.includes(f) || e.contentHash === verdictHash);
    // When the caller knows the hero image (publish-gate always passes it), the
    // image check must have been recorded against these exact bytes.
    if (fresh && f === 'imageEyeball' && imageHash !== undefined) fresh = e.imageHash === imageHash;
    // The final check covers the post's local images too: a swapped screenshot stales it (founder 2026-12-31).
    if (fresh && f === 'claudeFinalCheck' && assetsHash !== undefined) fresh = e.assetsHash === assetsHash;
    // A hero file that is not there was never seen, whatever the row says (Codex review 2026-12-31).
    if (fresh && f === 'imageEyeball' && (imageHash === 'missing' || e.imageHash === 'missing')) fresh = false;
    let ok = !!e && ACCEPTED[f].includes(e.value) && fresh;
    let why;
    if (ok && f === 'claudeFinalCheck' && e.setBy !== FINAL_CHECK_BY) {
      ok = false;
      why = `recorded by "${e.setBy}"; only claude records the final check`;
    }
    if (ok && MUST_FOLLOW[f]) {
      for (const before of MUST_FOLLOW[f]) {
        const b = manifest.recorded[before];
        if (b && !recordedAfter(e, b)) {
          ok = false;
          why =
            f === 'founderApproval'
              ? `approval was recorded before ${before}; re-approve after it`
              : `recorded before ${before}; run the final check again after it`;
          break;
        }
      }
    }
    const blocking = BLOCKING_RECORDED.includes(f);
    rows.push({ field: f, kind: 'recorded', status: e ? e.value : 'MISSING', fresh, ok, blocking, why });
    if (blocking && !ok) green = false;
  }
  return { green, rows };
}
