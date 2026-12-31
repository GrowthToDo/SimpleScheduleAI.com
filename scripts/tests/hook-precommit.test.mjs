import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectDraftFlips } from '../hook-precommit.mjs';

const show = (staged) => (p) => staged[p] ?? '';
const diffOld = (olds) => (p) => olds[p]; // undefined = new file

test('flip true->false detected', () => {
  const flips = detectDraftFlips(
    [{ status: 'M', path: 'src/data/post/a.md' }],
    show({ 'src/data/post/a.md': '---\ndraft: false\n---\nx' }),
    diffOld({ 'src/data/post/a.md': '---\ndraft: true\n---\nx' })
  );
  assert.deepEqual(
    flips.map((f) => f.slug),
    ['a']
  );
  assert.deepEqual(
    flips.map((f) => f.collection),
    ['post']
  );
});

test('new file with draft:false detected', () => {
  const flips = detectDraftFlips(
    [{ status: 'A', path: 'src/data/article/b.md' }],
    show({ 'src/data/article/b.md': '---\ndraft: false\n---\nx' }),
    diffOld({})
  );
  assert.deepEqual(
    flips.map((f) => f.slug),
    ['b']
  );
  assert.deepEqual(
    flips.map((f) => f.collection),
    ['article']
  );
});

test('new file with NO draft key is gated as live', () => {
  const flips = detectDraftFlips(
    [{ status: 'A', path: 'src/data/post/nokey.md' }],
    show({ 'src/data/post/nokey.md': '---\ntitle: X\n---\nx' }),
    diffOld({})
  );
  assert.deepEqual(
    flips.map((f) => f.slug),
    ['nokey']
  );
});

test('already-live edit and unrelated files ignored', () => {
  const flips = detectDraftFlips(
    [
      { status: 'M', path: 'src/data/post/live.md' },
      { status: 'M', path: 'scripts/check-blog.mjs' },
    ],
    show({ 'src/data/post/live.md': '---\ndraft: false\n---\nedited' }),
    diffOld({ 'src/data/post/live.md': '---\ndraft: false\n---\nx' })
  );
  assert.equal(flips.length, 0);
});

// Live-post edits (founder 2026-12-31): Claude's final check must be recorded on the staged text.
import { detectLiveEdits, liveEditProblem } from '../hook-precommit.mjs';
import { verdictHash } from '../lib/publish-shared.mjs';

const LIVE_OLD = '---\ndraft: false\nupdateDate: 2026-12-01\n---\nold body';
const LIVE_NEW = '---\ndraft: false\nupdateDate: 2026-12-31\n---\nnew body';
const ns1 = (p) => [{ status: 'M', path: p }];

test('a body edit to a live post is a live edit; a date bump alone is not', () => {
  const p = 'src/data/post/live.md';
  const e = detectLiveEdits(ns1(p), show({ [p]: LIVE_NEW }), diffOld({ [p]: LIVE_OLD }));
  assert.deepEqual(
    e.map((x) => x.slug),
    ['live']
  );
  const bump = '---\ndraft: false\nupdateDate: 2026-12-31\n---\nold body';
  assert.equal(detectLiveEdits(ns1(p), show({ [p]: bump }), diffOld({ [p]: LIVE_OLD })).length, 0);
});

test('flips, drafts, new files and other paths are not live edits', () => {
  const p = 'src/data/article/x.md';
  const draftOld = '---\ndraft: true\n---\nold body';
  assert.equal(detectLiveEdits(ns1(p), show({ [p]: LIVE_NEW }), diffOld({ [p]: draftOld })).length, 0);
  assert.equal(
    detectLiveEdits(ns1(p), show({ [p]: '---\ndraft: true\n---\nnew' }), diffOld({ [p]: LIVE_OLD })).length,
    0
  );
  assert.equal(detectLiveEdits([{ status: 'A', path: p }], show({ [p]: LIVE_NEW }), diffOld({})).length, 0);
  assert.equal(detectLiveEdits(ns1('src/pages/x.astro'), show({}), diffOld({ 'src/pages/x.astro': 'a' })).length, 0);
  assert.equal(detectLiveEdits([{ status: 'D', path: p }], show({}), diffOld({ [p]: LIVE_OLD })).length, 0);
});

test('a live edit passes only with a fresh PASS recorded by claude', () => {
  const v = verdictHash(LIVE_NEW);
  const ok = { value: 'READY', seq: 1, contentHash: v };
  const m = (row) => ({
    recorded: row
      ? { proofread: ok, factCheck: { ...ok, value: 'PASS', seq: 2 }, claudeFinalCheck: { seq: 3, ...row } }
      : { proofread: ok, factCheck: { ...ok, value: 'PASS', seq: 2 } },
  });
  assert.match(liveEditProblem(m(null), v), /no final check/);
  assert.match(liveEditProblem(m({ value: 'PASS', setBy: 'codex', contentHash: v }), v), /not claude/);
  assert.match(
    liveEditProblem(m({ value: 'PASS', setBy: 'claude', contentHash: verdictHash(LIVE_OLD) }), v),
    /different text/
  );
  assert.equal(liveEditProblem(m({ value: 'PASS', setBy: 'claude', contentHash: v }), v), null);
});

import { overrideReason } from '../hook-precommit.mjs';

test('the emergency override needs a real reason', () => {
  assert.equal(overrideReason(undefined), null);
  assert.equal(overrideReason('   '), null);
  assert.equal(overrideReason('why'), null);
  assert.equal(overrideReason('unspecified'), null);
  assert.equal(
    overrideReason('  sweep of 150 posts: pilot line, reviewed by Claude  '),
    'sweep of 150 posts: pilot line, reviewed by Claude'
  );
});

import { stagedManifest } from '../hook-precommit.mjs';

test('a live edit reads the manifest staged with it, not the working file', () => {
  const row = { recorded: { claudeFinalCheck: { value: 'PASS', setBy: 'claude', contentHash: 'h' } } };
  assert.deepEqual(
    stagedManifest('a', (p) => (p === '.publish/a.json' ? JSON.stringify(row) : null)),
    row
  );
  assert.equal(
    stagedManifest('a', () => null),
    null
  );
  assert.equal(
    stagedManifest('a', () => '{not json'),
    null
  );
});

import { geoSkillNotes } from '../publish-gate.mjs';

test('publish-gate --status names a missing seo-geo skill link', () => {
  assert.deepEqual(
    geoSkillNotes('/r', () => true),
    []
  );
  const notes = geoSkillNotes('/r', (p) => !p.includes('.agents/'));
  assert.equal(notes.length, 1);
  assert.match(notes[0], /\.agents\/skills\/seo-geo is missing/);
});

test('a live edit needs proofread and fact-check on the staged text, then the final check after both', () => {
  const v = verdictHash(LIVE_NEW);
  const old = verdictHash(LIVE_OLD);
  const row = (value, seq, contentHash = v, setBy = 'claude') => ({ value, seq, contentHash, setBy });
  const m = (r) => ({ recorded: r });
  const fc = row('PASS', 3);
  assert.match(liveEditProblem(m({ factCheck: row('PASS', 2), claudeFinalCheck: fc }), v), /no proofread/);
  assert.match(liveEditProblem(m({ proofread: row('READY', 1), claudeFinalCheck: fc }), v), /no factCheck/);
  assert.match(
    liveEditProblem(m({ proofread: row('READY', 1, old), factCheck: row('PASS', 2), claudeFinalCheck: fc }), v),
    /proofread was recorded on different text/
  );
  assert.match(
    liveEditProblem(m({ proofread: row('READY', 1), factCheck: row('FAIL', 2), claudeFinalCheck: fc }), v),
    /factCheck is FAIL/
  );
  assert.match(
    liveEditProblem(m({ proofread: row('READY', 1), factCheck: row('PASS', 4), claudeFinalCheck: fc }), v),
    /final check was recorded before factCheck/
  );
  const good = { proofread: row('READY', 1), factCheck: row('NOT_REQUIRED', 2), claudeFinalCheck: fc };
  assert.equal(liveEditProblem(m(good), v), null);
});

import { liveEditNeeds, detectImageSwaps, h2List } from '../hook-precommit.mjs';

test('h2List reads section headings, not code or deeper headings', () => {
  const t = '---\ntitle: x\n---\n## One\ntext\n### Sub\n```\n## not a heading\n```\n## Two\n';
  assert.deepEqual(h2List(t), ['One', 'Two']);
});

test('a changed hero or structure on a live post needs the GEO review and image check', () => {
  const base = '---\ndraft: false\nimage: ~/assets/images/a.png\n---\n## One\nbody';
  assert.deepEqual(liveEditNeeds(base, base.replace('body', 'body two')), []);
  assert.deepEqual(liveEditNeeds(base, base + '\n## Two\nnew section'), ['geoReview']);
  assert.deepEqual(liveEditNeeds(base, base.replace('a.png', 'b.png')), ['geoReview', 'imageEyeball']);
});

test('the extra reviews must be on the staged text, with the image check on the staged bytes', () => {
  const v = verdictHash(LIVE_NEW);
  const row = (value, seq, extra = {}) => ({ value, seq, contentHash: v, setBy: 'claude', ...extra });
  const base = { proofread: row('READY', 1), factCheck: row('PASS', 2) };
  const needs = ['geoReview', 'imageEyeball'];
  const fc = row('PASS', 9);
  assert.match(liveEditProblem({ recorded: { ...base, claudeFinalCheck: fc } }, v, needs, 'img1'), /no geoReview/);
  const withGeo = { ...base, geoReview: row('PASS', 3) };
  assert.match(
    liveEditProblem({ recorded: { ...withGeo, claudeFinalCheck: fc } }, v, needs, 'img1'),
    /no imageEyeball/
  );
  const oldBytes = { ...withGeo, imageEyeball: row('OK', 4, { imageHash: 'img0' }) };
  assert.match(
    liveEditProblem({ recorded: { ...oldBytes, claudeFinalCheck: fc } }, v, needs, 'img1'),
    /image check was on a different image/
  );
  const all = { ...withGeo, imageEyeball: row('OK', 4, { imageHash: 'img1' }) };
  assert.match(
    liveEditProblem({ recorded: { ...all, claudeFinalCheck: row('PASS', 4) } }, v, needs, 'img1'), // a tie proves no order
    /before imageEyeball/
  );
  assert.equal(liveEditProblem({ recorded: { ...all, claudeFinalCheck: fc } }, v, needs, 'img1'), null);
});

test('replacing a live hero image file at the same path is a live edit of that post', () => {
  const post = 'src/data/post/live.md';
  const text = '---\ndraft: false\nimage: ~/assets/images/hero.png\n---\n## One\nbody';
  const ns = [{ status: 'M', path: 'src/assets/images/hero.png' }];
  const refs = { 'src/assets/images/hero.png': [post] };
  const swaps = detectImageSwaps(ns, (img) => refs[img] || [], show({ [post]: text }));
  assert.deepEqual(swaps, [
    {
      path: post,
      slug: 'live',
      collection: 'post',
      vHash: verdictHash(text),
      needs: ['geoReview', 'imageEyeball', 'assets'],
    },
  ]);
  const draft = text.replace('draft: false', 'draft: true');
  assert.deepEqual(
    detectImageSwaps(ns, (img) => refs[img] || [], show({ [post]: draft })),
    []
  );
  assert.deepEqual(
    detectImageSwaps([{ status: 'M', path: 'src/pages/x.astro' }], () => [post], show({})),
    []
  );
});

test('a live edit with identical timestamps and no seq numbers does not prove the order', () => {
  const v = verdictHash(LIVE_NEW);
  const t = '2026-12-31T10:00:00.000Z';
  const r = (value) => ({ value, setAt: t, contentHash: v, setBy: 'claude' });
  const m = { recorded: { proofread: r('READY'), factCheck: r('PASS'), claudeFinalCheck: r('PASS') } };
  assert.match(liveEditProblem(m, v), /before proofread/);
});

import { flipStagingProblem } from '../hook-precommit.mjs';

test('a flip is gated on the working files, so they must match what is staged', () => {
  const post = 'src/data/post/a.md';
  const text = '---\ndraft: false\nimage: ~/assets/images/a.png\n---\nbody';
  const staged = { [post]: text, '.publish/a.json': '{}', 'src/assets/images/a.png': 'bytes' };
  const read = (p) => (p in staged ? staged[p] : null);
  assert.equal(
    flipStagingProblem(post, 'a', read, () => false),
    null
  );
  assert.match(
    flipStagingProblem(post, 'a', read, (p) => p === post),
    /unstaged changes in src\/data\/post\/a\.md/
  );
  assert.match(
    flipStagingProblem(post, 'a', read, (p) => p === 'src/assets/images/a.png'),
    /unstaged changes in src\/assets\/images\/a\.png/
  );
  const noManifest = (p) => (p === '.publish/a.json' ? null : read(p));
  assert.match(
    flipStagingProblem(post, 'a', noManifest, () => false),
    /manifest is not staged/
  );
});

// Codex review 2026-12-31 (second pass): renamed heroes, quoted file names, missing images, other headings.
import { parseNameStatusZ } from '../hook-precommit.mjs';

test('name-status is read NUL-delimited, with both sides of a rename and unquoted names', () => {
  const z = 'M\0src/assets/images/hero-é.png\0R100\0src/assets/images/old.png\0src/assets/images/new.png\0';
  assert.deepEqual(parseNameStatusZ(z), [
    { status: 'M', path: 'src/assets/images/hero-é.png', paths: ['src/assets/images/hero-é.png'] },
    {
      status: 'R',
      path: 'src/assets/images/new.png',
      paths: ['src/assets/images/old.png', 'src/assets/images/new.png'],
    },
  ]);
});

test('renaming or deleting a live hero file still needs the reviews', () => {
  const post = 'src/data/post/live.md';
  const text = '---\ndraft: false\nimage: ~/assets/images/old.png\n---\n## One\nbody';
  const refs = { 'src/assets/images/old.png': [post] };
  const users = (img) => refs[img] || [];
  const ren = [
    {
      status: 'R',
      path: 'src/assets/images/new.png',
      paths: ['src/assets/images/old.png', 'src/assets/images/new.png'],
    },
  ];
  assert.equal(detectImageSwaps(ren, users, show({ [post]: text })).length, 1);
  const del = [{ status: 'D', path: 'src/assets/images/old.png', paths: ['src/assets/images/old.png'] }];
  assert.equal(detectImageSwaps(del, users, show({ [post]: text })).length, 1);
  const uni = 'src/assets/images/hero-é.png';
  const t2 = text.replace('old.png', 'hero-é.png');
  const one = [{ status: 'M', path: uni, paths: [uni] }];
  assert.equal(detectImageSwaps(one, (i) => (i === uni ? [post] : []), show({ [post]: t2 })).length, 1);
});

test('a missing hero image never counts as checked', () => {
  const v = verdictHash(LIVE_NEW);
  const row = (value, seq, extra = {}) => ({ value, seq, contentHash: v, setBy: 'claude', ...extra });
  const rec = {
    proofread: row('READY', 1),
    factCheck: row('PASS', 2),
    geoReview: row('PASS', 3),
    imageEyeball: row('OK', 4, { imageHash: 'missing' }),
    claudeFinalCheck: row('PASS', 5),
  };
  assert.match(
    liveEditProblem({ recorded: rec }, v, ['geoReview', 'imageEyeball'], 'missing'),
    /hero image is missing/
  );
});

test('a flip whose local hero is not in the index is refused', () => {
  const post = 'src/data/post/a.md';
  const text = '---\ndraft: false\nimage: ~/assets/images/a.png\n---\nbody';
  const staged = { [post]: text, '.publish/a.json': '{}' };
  const read = (p) => (p in staged ? staged[p] : null);
  assert.match(
    flipStagingProblem(post, 'a', read, () => false),
    /hero image src\/assets\/images\/a\.png is not staged/
  );
});

test('indented and underlined section headings count as sections', () => {
  assert.deepEqual(h2List('---\nt: x\n---\n   ## Indented\n\nUnderlined\n----------\n\n## Plain\n'), [
    'Indented',
    'Underlined',
    'Plain',
  ]);
  const base = '---\ndraft: false\nimage: x.png\n---\n## One\nbody';
  assert.deepEqual(liveEditNeeds(base, base + '\n\n  ## Two\nnew'), ['geoReview']);
  assert.deepEqual(liveEditNeeds(base, base + '\n\nTwo\n---\nnew'), ['geoReview']);
});

// Founder 2026-12-31: a swapped screenshot in a live post needs a fresh final check; a flip is judged on
// a clean set of gate inputs (reviewer, 31 Dec).
import { localImageRefs, assetsFingerprint } from '../lib/publish-shared.mjs';
import { flipTreeProblem } from '../hook-precommit.mjs';

test('localImageRefs finds the local images a post shows, not remote ones', () => {
  const t =
    '---\nimage: ~/assets/images/hero.png\n---\n![a](/images/blog/a.png)\n<img src="/images/b.webp" alt="b">\n' +
    '![r](https://cdn.example.com/images/c.png) and /images/d.jpg?w=2 in text';
  assert.deepEqual(localImageRefs(t), [
    'public/images/b.webp',
    'public/images/blog/a.png',
    'public/images/d.jpg',
    'src/assets/images/hero.png',
  ]);
});

test('assetsFingerprint changes when any local image byte changes, and marks a missing one', () => {
  const t = '![a](/images/a.png)';
  const bytes = { 'public/images/a.png': 'one' };
  const f1 = assetsFingerprint(t, (p) => bytes[p] ?? null);
  bytes['public/images/a.png'] = 'two';
  assert.notEqual(
    assetsFingerprint(t, (p) => bytes[p] ?? null),
    f1
  );
  assert.match(
    assetsFingerprint(t, () => null),
    /missing/
  );
});

test('a swapped body image on a live post needs a final check on those images', () => {
  const post = 'src/data/post/live.md';
  const text = '---\ndraft: false\nimage: ~/assets/images/hero.png\n---\n## One\n![s](/images/blog/s.png)';
  const ns = [{ status: 'M', path: 'public/images/blog/s.png', paths: ['public/images/blog/s.png'] }];
  const swaps = detectImageSwaps(ns, (a) => (a === 'public/images/blog/s.png' ? [post] : []), show({ [post]: text }));
  assert.deepEqual(
    swaps.map((s) => s.needs),
    [['assets']]
  );
  const v = verdictHash(text);
  const row = (value, seq, extra = {}) => ({ value, seq, contentHash: v, setBy: 'claude', ...extra });
  const rec = (fc) => ({ recorded: { proofread: row('READY', 1), factCheck: row('PASS', 2), claudeFinalCheck: fc } });
  assert.match(
    liveEditProblem(rec(row('PASS', 3, { assetsHash: 'old' })), v, ['assets'], undefined, 'new'),
    /final check was on different images/
  );
  assert.match(
    liveEditProblem(rec(row('PASS', 3)), v, ['assets'], undefined, 'new'),
    /final check was on different images/
  );
  assert.equal(liveEditProblem(rec(row('PASS', 3, { assetsHash: 'new' })), v, ['assets'], undefined, 'new'), null);
});

test('a flip is refused while other gate inputs have unstaged or untracked changes', () => {
  assert.equal(flipTreeProblem([], []), null);
  assert.match(flipTreeProblem(['src/data/post/sibling.md'], []), /unstaged changes.*sibling\.md/);
  assert.match(flipTreeProblem([], ['public/images/new.png']), /untracked.*new\.png/);
  assert.equal(flipTreeProblem(['docs/2026-12-23-morning-report.md'], ['docs/seo/briefs/x/brief.md']), null);
});

test('localImageRefs reads the other ways a post can point at a local image (reviewer, 31 Dec)', () => {
  const t = [
    '![a](../../assets/images/rel.png)',
    '![b](/images/blog/x@2x.png)',
    '![c](/images/blog/x%20shot.png)',
    '![d](/images/blog/x(1).png)',
    '![e](/images/blog/x-café.png)',
    '![f](https://simplescheduleai.com/images/blog/site.png)',
    '![g](https://www.simplescheduleai.com/images/blog/www.png)',
    '![h](/src/assets/images/abs.png)',
    '![i](/images/one.png)![j](/images/two.png)',
    '![k](https://other.example.com/images/remote.png)',
  ].join('\n');
  assert.deepEqual(localImageRefs(t, 'src/data/post/p.md'), [
    'public/images/blog/site.png',
    'public/images/blog/www.png',
    'public/images/blog/x shot.png',
    'public/images/blog/x(1).png',
    'public/images/blog/x-café.png',
    'public/images/blog/x@2x.png',
    'public/images/one.png',
    'public/images/two.png',
    'src/assets/images/abs.png',
    'src/assets/images/rel.png',
  ]);
});

test('a flip is refused while a body image the post shows is not in the commit, ignored or not (Codex, 31 Dec)', () => {
  const post = 'src/data/post/a.md';
  const files = {
    [post]:
      '---\ndraft: false\nimage: ~/assets/images/a.png\n---\n![s](/images/review-ignored.webp)\n![r](../../assets/images/r.png)',
    '.publish/a.json': '{}',
    'src/assets/images/a.png': 'hero',
    'src/assets/images/r.png': 'rel',
  };
  const read = (p) => files[p] ?? null;
  assert.match(
    flipStagingProblem(post, 'a', read, () => false),
    /public\/images\/review-ignored\.webp .*not staged/
  );
  files['public/images/review-ignored.webp'] = 'img';
  assert.equal(
    flipStagingProblem(post, 'a', read, () => false),
    null
  );
  delete files['src/assets/images/r.png'];
  assert.match(
    flipStagingProblem(post, 'a', read, () => false),
    /src\/assets\/images\/r\.png .*not staged/
  );
  files['src/assets/images/r.png'] = 'rel';
  assert.match(
    flipStagingProblem(post, 'a', read, (p) => p === 'public/images/review-ignored.webp'),
    /unstaged changes in public\/images\/review-ignored\.webp/
  );
});
