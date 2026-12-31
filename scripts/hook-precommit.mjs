#!/usr/bin/env node
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

// Staged images can be several MB; the 1 MB default made a large image read as missing (reviewer, 31 Dec).
const BIG = 512 * 1024 * 1024;
import { fileURLToPath } from 'node:url';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString as mdToString } from 'mdast-util-to-string';
import {
  parseFrontmatter,
  verdictHash,
  contentHash,
  localImageRefs,
  assetsFingerprint,
} from './lib/publish-shared.mjs';
import { loadManifest, saveManifest, FINAL_CHECK_BY, ACCEPTED, recordedAfter } from './lib/manifest.mjs';

// Known limits, logged not fixed (founder 2026-12-31: fix only if a real file hits one):
// - a draft value written oddly ("draft: True", "draft: true # hold") is not read as a draft;
// - a hero URL folded over two lines ("image: >-") is not compared;
// - a post and an article with the same slug share one manifest check;
// - raw <h2> tags in a post are not counted as sections;
// - a remote hero is identified by its URL, so the provider swapping the image at that URL is not seen;
// - git merge and cherry-pick do not run this hook.
// - a hero image under public/ (none today) needs only the final check, not the GEO review and image check;
// - an image path with a space written as <...> or ~/assets/x shot.png is not read (localImageRefs).
const CONTENT_RE = /^src\/data\/(post|article)\/[^/]+\.mdx?$/;

/**
 * `git diff --cached --name-status -z` output as entries. NUL-delimited, so names Git would quote
 * (accents, spaces) come through as they are, and a rename or copy keeps both of its paths
 * (Codex review 2026-12-31). `path` is the new side; `paths` lists every side.
 */
export function parseNameStatusZ(z) {
  const parts = String(z).split('\0');
  const out = [];
  for (let i = 0; i < parts.length; ) {
    const code = parts[i++];
    if (!code) continue;
    const n = /^[RC]/.test(code) ? 2 : 1;
    const paths = parts.slice(i, i + n).filter(Boolean);
    i += n;
    if (paths.length) out.push({ status: code[0], path: paths[paths.length - 1], paths });
  }
  return out;
}

export function detectDraftFlips(nameStatus, readStaged, readHead) {
  const flips = [];
  for (const { status, path: p } of nameStatus) {
    const norm = p.replace(/\\/g, '/');
    const match = CONTENT_RE.exec(norm);
    if (!match) continue;
    if (status === 'D') continue;
    const collection = match[1];
    const staged = parseFrontmatter(readStaged(norm)).data;
    if (staged.draft === true) continue; // explicit draft stays ungated — it can't publish
    const headText = readHead(norm);
    if (headText === undefined) {
      // New file: any non-`draft: true` staged content is a flip — covers both
      // `draft: false` AND a missing `draft:` key (smoke-routes/Astro treat
      // missing-draft as LIVE, so a keyless new file must be gated too).
      flips.push({ path: norm, slug: slugOf(norm), collection });
      continue;
    }
    const head = parseFrontmatter(headText).data;
    if (head.draft === true) flips.push({ path: norm, slug: slugOf(norm), collection });
  }
  return flips;
}

/** The override's reason, trimmed, or null when it is missing or too short to say anything (Codex review 2026-12-31). */
export function overrideReason(raw) {
  const r = (raw || '').trim();
  return r.length >= 10 && r.toLowerCase() !== 'unspecified' ? r : null;
}

const slugOf = (p) => path.basename(p).replace(/\.mdx?$/, '');

/**
 * Edits to posts that are live before and after the commit (founder 2026-12-31: "OK" to gating them).
 * Only a change the reader can see counts: verdictHash ignores draft:, publishDate: and updateDate:.
 */
export function detectLiveEdits(nameStatus, readStaged, readHead) {
  const edits = [];
  for (const { status, path: p } of nameStatus) {
    const norm = p.replace(/\\/g, '/');
    const match = CONTENT_RE.exec(norm);
    if (!match || status === 'D') continue;
    const headText = readHead(norm);
    if (headText === undefined) continue; // a new file is a flip, gated above
    const stagedText = readStaged(norm);
    if (parseFrontmatter(stagedText).data.draft === true) continue; // being unpublished or still a draft
    if (parseFrontmatter(headText).data.draft === true) continue; // a flip, gated by the full gate
    const vHash = verdictHash(stagedText);
    if (vHash === verdictHash(headText)) continue;
    edits.push({
      path: norm,
      slug: slugOf(norm),
      collection: match[1],
      vHash,
      needs: liveEditNeeds(headText, stagedText),
    });
  }
  return edits;
}

/**
 * The post's section headings (level 2), read with the same Markdown parser the site uses, so indented
 * (up to three spaces) and underlined headings count, and code blocks do not (Codex review 2026-12-31).
 */
export function h2List(text) {
  let body = String(text);
  if (body.startsWith('---\n')) {
    const end = body.indexOf('\n---', 4);
    body = end < 0 ? '' : body.slice(body.indexOf('\n', end + 1) + 1);
  }
  const out = [];
  const walk = (n) => {
    if (n.type === 'heading' && n.depth === 2) out.push(mdToString(n).trim());
    for (const c of n.children || []) walk(c);
  };
  walk(fromMarkdown(body));
  return out;
}

/**
 * Extra reviews a live edit needs (founder 2026-12-31): the GEO review when the sections change, and the
 * GEO review plus the image check when the hero image changes. A text-only edit needs neither.
 */
export function liveEditNeeds(headText, stagedText) {
  const heroChanged =
    String(parseFrontmatter(headText).data.image || '') !== String(parseFrontmatter(stagedText).data.image || '');
  const structureChanged = JSON.stringify(h2List(headText)) !== JSON.stringify(h2List(stagedText));
  if (heroChanged) return ['geoReview', 'imageEyeball'];
  return structureChanged ? ['geoReview'] : [];
}

/**
 * A hero image replaced at the same path changes what readers see without touching the post text
 * (Codex review 2026-12-31). Each live post that uses a changed local asset counts as a live edit that
 * needs the GEO review and the image check. `postsUsing(assetPath)` lists post files that reference it.
 */
export function detectImageSwaps(nameStatus, postsUsing, readStaged) {
  const byPost = new Map();
  for (const entry of nameStatus) {
    for (const p of entry.paths || [entry.path]) {
      const norm = p.replace(/\\/g, '/').normalize('NFC');
      if (!norm.startsWith('src/assets/') && !norm.startsWith('public/')) continue;
      for (const post of postsUsing(norm)) {
        const match = CONTENT_RE.exec(post);
        const text = readStaged(post);
        if (!match || !text) continue;
        const { data } = parseFrontmatter(text);
        if (data.draft === true) continue;
        const shown = localImageRefs(text, post).map((r) => r.normalize('NFC'));
        if (!shown.includes(norm)) continue;
        const heroRef = String(data.image || '')
          .split('?')[0]
          .normalize('NFC');
        const isHero = norm.startsWith('src/assets/') && heroRef === '~/' + norm.slice('src/'.length);
        const needs = isHero ? ['geoReview', 'imageEyeball', 'assets'] : ['assets'];
        const had = byPost.get(post);
        byPost.set(post, {
          path: post,
          slug: slugOf(post),
          collection: match[1],
          vHash: verdictHash(text),
          needs: [...new Set([...(had ? had.needs : []), ...needs])],
        });
      }
    }
  }
  return [...byPost.values()];
}

// Gate inputs: what publish-gate and check-blog read besides the post itself (sibling posts for inbound
// links, images, manifests, the registry and dossier, the scripts).
const GATE_INPUTS = ['src/', 'public/', '.publish/', 'docs/seo/', 'scripts/'];
const UNTRACKED_INPUTS = ['src/', 'public/', '.publish/'];

/**
 * publish-gate reads the working tree, so a flip is judged on what is committed only when no gate input
 * has unstaged or untracked changes (reviewer 2026-12-31: inbound links that existed only as unstaged
 * edits in sibling posts let a flip pass). Lists of repo paths in, a message or null out.
 */
export function flipTreeProblem(unstaged, untracked) {
  const u = unstaged.filter((p) => GATE_INPUTS.some((d) => p.startsWith(d)));
  const n = untracked.filter((p) => UNTRACKED_INPUTS.some((d) => p.startsWith(d)));
  const show = (l) => l.slice(0, 5).join(', ') + (l.length > 5 ? ` and ${l.length - 5} more` : '');
  if (u.length) return `unstaged changes in gate inputs (${show(u)}): stage them or undo them before publishing`;
  if (n.length) return `untracked files in gate inputs (${show(n)}): add them or move them out before publishing`;
  return null;
}

/**
 * publish-gate reads the working files, so a flip is gated on what is committed only when the post, its
 * manifest and its local hero image have no unstaged changes (Codex review 2026-12-31).
 * `hasUnstaged(path)` is true when the working file differs from the staged one.
 */
export function flipStagingProblem(post, slug, readStagedOrNull, hasUnstaged) {
  const manifest = `.publish/${slug}.json`;
  if (readStagedOrNull(manifest) === null) return `the manifest is not staged: git add ${manifest}`;
  const text = readStagedOrNull(post) || '';
  const url = String(parseFrontmatter(text).data.image || '');
  const hero = url.startsWith('~/assets/') ? 'src/' + url.replace(/^~\//, '').split('?')[0] : null;
  if (hero && readStagedOrNull(hero) === null) return `the hero image ${hero} is not staged: git add it`;
  // Every local image the post shows must be in the commit too, ignored files included: the gate's
  // untracked-file scan skips ignored files (Codex, 31 Dec).
  const images = localImageRefs(text, post).filter((p) => p !== hero);
  for (const img of images) {
    if (readStagedOrNull(img) === null) return `the image ${img} the post shows is not staged: git add it`;
  }
  for (const p of [post, manifest, hero, ...images].filter(Boolean)) {
    if (hasUnstaged(p)) return `unstaged changes in ${p}: the gate reads the working file, so stage them or undo them`;
  }
  return null;
}

/** The manifest as staged for this commit, or null when it is not in the index. */
export function stagedManifest(slug, readStagedOrNull) {
  const text = readStagedOrNull(`.publish/${slug}.json`);
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// Reviews every live-post edit needs before Claude's final check (founder 2026-12-31). liveEditNeeds adds
// the GEO review and the image check when the sections or the hero image change.
export const LIVE_EDIT_REVIEWS = ['proofread', 'factCheck'];

/**
 * A live edit passes only with its reviews (proofread, fact-check, plus `needs`) recorded on the staged
 * text, the image check on the staged hero bytes (`imageHash`), then Claude's final check after all of them.
 * fact-check NOT_REQUIRED counts, for an edit that changes no claim.
 */
export function liveEditProblem(manifest, vHash, needs = [], imageHash, assetsHash) {
  const rec = manifest.recorded || {};
  const reviews = [...LIVE_EDIT_REVIEWS, ...needs.filter((n) => n !== 'assets')];
  if (needs.includes('imageEyeball') && imageHash === 'missing')
    return 'the hero image is missing from the commit: stage it, or point the post at an image that is';
  for (const f of reviews) {
    const r = rec[f];
    if (!r) return `no ${f} recorded`;
    if (!ACCEPTED[f].includes(r.value)) return `${f} is ${r.value}`;
    if (r.contentHash !== vHash) return `${f} was recorded on different text; run it again on this edit`;
    if (f === 'imageEyeball' && imageHash !== undefined && r.imageHash !== imageHash)
      return 'the image check was on a different image; look at the staged hero image and record it again';
  }
  const e = rec.claudeFinalCheck;
  if (!e) return 'no final check recorded';
  if (e.value !== 'PASS') return `final check is ${e.value}`;
  if (e.setBy !== FINAL_CHECK_BY) return `final check recorded by "${e.setBy}", not claude`;
  if (e.contentHash !== vHash) return 'final check was recorded on different text; run it again on this edit';
  for (const f of reviews) {
    if (!recordedAfter(e, rec[f])) return `final check was recorded before ${f}; run it again after it`;
  }
  // An image the post shows was changed: the final check must have been on these exact images.
  if (needs.includes('assets') && (!assetsHash || assetsHash.startsWith('missing') || e.assetsHash !== assetsHash))
    return assetsHash && assetsHash.startsWith('missing')
      ? 'an image the post shows is missing from the commit'
      : 'the final check was on different images; look at the staged images and run it again';
  return null;
}

/** Fingerprint of the staged hero image, as publish-gate's imageFingerprint does for the working file. */
function stagedImageHash(text, readStagedBuffer) {
  const url = String(parseFrontmatter(text).data.image || '');
  if (!url.startsWith('~/assets/')) return '';
  const buf = readStagedBuffer('src/' + url.replace(/^~\//, '').split('?')[0]);
  return buf === null ? 'missing' : contentHash(buf);
}

function main() {
  const root = process.cwd();
  try {
    const ns = parseNameStatusZ(
      execFileSync('git', ['diff', '--cached', '--name-status', '-z', '-M'], { encoding: 'utf8', maxBuffer: BIG })
    );
    const readStaged = (p) => execFileSync('git', ['show', `:${p}`], { encoding: 'utf8', maxBuffer: BIG });
    const readStagedOrNull = (p) => {
      const r = spawnSync('git', ['show', `:${p}`], { encoding: 'utf8', maxBuffer: BIG });
      return r.status === 0 ? r.stdout : null;
    };
    const readHead = (p) => {
      const r = spawnSync('git', ['show', `HEAD:${p}`], { encoding: 'utf8', maxBuffer: BIG });
      return r.status === 0 ? r.stdout : undefined;
    };
    const flips = detectDraftFlips(ns, readStaged, readHead);
    const readStagedBuffer = (p) => {
      const r = spawnSync('git', ['show', `:${p}`], { maxBuffer: BIG });
      return r.status === 0 ? r.stdout : null;
    };
    // Find candidate posts by the file name (raw and URL-encoded), whatever form the path takes in the
    // post; detectImageSwaps then keeps only posts whose image references resolve to this file.
    const postsUsing = (asset) => {
      const name = asset.split('/').pop();
      const r = spawnSync(
        'git',
        [
          'grep',
          '--cached',
          '-z',
          '-l',
          '-F',
          '-e',
          name,
          '-e',
          encodeURI(name),
          '--',
          'src/data/post',
          'src/data/article',
        ],
        { encoding: 'utf8', maxBuffer: BIG }
      );
      return r.status === 0 ? r.stdout.split('\0').filter(Boolean) : [];
    };
    // A post edited and given a new image file in one commit is one live edit, needing both sets of reviews.
    const bySlug = new Map();
    for (const e of [...detectLiveEdits(ns, readStaged, readHead), ...detectImageSwaps(ns, postsUsing, readStaged)]) {
      const had = bySlug.get(e.slug);
      bySlug.set(e.slug, had ? { ...had, needs: [...new Set([...had.needs, ...e.needs])] } : e);
    }
    const liveEdits = [...bySlug.values()];
    if (flips.length === 0 && liveEdits.length === 0) process.exit(0);

    let blocked = false;
    for (const { path: p, slug, vHash, needs } of liveEdits) {
      // The manifest that counts is the one in this commit, not the working file (Codex review 2026-12-31).
      const staged = stagedManifest(slug, readStagedOrNull);
      const why = staged
        ? liveEditProblem(
            staged,
            vHash,
            needs,
            stagedImageHash(readStaged(p), readStagedBuffer),
            assetsFingerprint(readStaged(p), readStagedBuffer, p)
          )
        : 'the manifest is not staged: git add .publish/' + slug + '.json';
      if (!why) continue;
      console.log(`\npre-commit live-post edit: ${slug}: ${why}`);
      console.log(
        `  Order: proofread=READY, fact-check=PASS (or NOT_REQUIRED when no claim changed)` +
          (needs.some((n) => n !== 'assets')
            ? `, ${needs.filter((n) => n !== 'assets').join(' and ')} (sections or hero image changed)`
            : '') +
          (needs.includes('assets') ? ' (an image it shows changed: the final check must come after)' : '') +
          `, then Claude reads the diff and records\n` +
          `  node scripts/publish-gate.mjs ${slug} --set final-check=PASS --by claude; stage .publish/${slug}.json with the post.`
      );
      blocked = true;
    }
    const hasUnstaged = (p) => spawnSync('git', ['diff', '--quiet', '--', p], { maxBuffer: BIG }).status !== 0;
    const zList = (args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: BIG }).split('\0').filter(Boolean);
    for (const { path: p, slug } of flips) {
      console.log(`\npre-commit publish gate: ${slug}`);
      const staging =
        flipStagingProblem(p, slug, readStagedOrNull, hasUnstaged) ||
        flipTreeProblem(
          zList(['diff', '--name-only', '-z']),
          zList(['ls-files', '--others', '--exclude-standard', '-z', '--', 'src', 'public', '.publish'])
        );
      if (staging) {
        console.log(`  ${staging}`);
        blocked = true;
        continue;
      }
      const r = spawnSync('node', [path.join(root, 'scripts', 'publish-gate.mjs'), p], { stdio: 'inherit' });
      if (r.status !== 0) blocked = true;
    }
    if (!blocked) process.exit(0);

    if (process.env.PUBLISH_OVERRIDE === '1') {
      const reason = overrideReason(process.env.PUBLISH_OVERRIDE_REASON);
      if (!reason) {
        console.log('\nPUBLISH_OVERRIDE=1 needs a reason: PUBLISH_OVERRIDE_REASON="why" (at least 10 characters).');
        process.exit(1);
      }
      for (const { slug, collection } of [...flips, ...liveEdits]) {
        const m = loadManifest(slug, root, collection);
        m.overrides.push({
          override: true,
          at: new Date().toISOString(),
          reason,
        });
        saveManifest(m, root);
        execFileSync('git', ['add', path.join('.publish', `${slug}.json`)]);
      }
      console.log('\nPUBLISH_OVERRIDE=1 — committing anyway; override recorded in manifest.');
      process.exit(0);
    }
    console.log('\nCommit BLOCKED: publish manifest not green. Fix the rows above,');
    console.log('or record verdicts: node scripts/publish-gate.mjs <slug> --set <field>=<value>');
    console.log('Emergency bypass: PUBLISH_OVERRIDE=1 PUBLISH_OVERRIDE_REASON="why" git commit ...');
    process.exit(1);
  } catch (err) {
    // Fail closed on unexpected errors (e.g. unusual git index states that make
    // `git show`/`git diff` throw). Intentionally NOT override-bypassable here:
    // PUBLISH_OVERRIDE=1 is a policy override for a known-red publish gate, not
    // a shield against a broken/unreadable git state. If the enforcement layer
    // itself can't run, the operator must fix the git state first, then retry
    // (at which point the normal override path works again if still needed).
    console.log('\npre-commit publish gate: internal error — commit blocked (fail closed)');
    console.log(err.message);
    console.log(
      'Fix the git state or bypass once with PUBLISH_OVERRIDE=1 PUBLISH_OVERRIDE_REASON="why" git commit ...'
    );
    process.exit(1);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
