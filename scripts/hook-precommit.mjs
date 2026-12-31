#!/usr/bin/env node
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter, verdictHash } from './lib/publish-shared.mjs';
import { loadManifest, saveManifest, FINAL_CHECK_BY } from './lib/manifest.mjs';

const CONTENT_RE = /^src\/data\/(post|article)\/[^/]+\.mdx?$/;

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
    edits.push({ path: norm, slug: slugOf(norm), collection: match[1], vHash });
  }
  return edits;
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

/** A live edit passes only with Claude's final check recorded against the staged text. */
export function liveEditProblem(manifest, vHash) {
  const e = manifest.recorded && manifest.recorded.claudeFinalCheck;
  if (!e) return 'no final check recorded';
  if (e.value !== 'PASS') return `final check is ${e.value}`;
  if (e.setBy !== FINAL_CHECK_BY) return `final check recorded by "${e.setBy}", not claude`;
  if (e.contentHash !== vHash) return 'final check was recorded on different text; run it again on this edit';
  return null;
}

function main() {
  const root = process.cwd();
  try {
    const ns = execFileSync('git', ['diff', '--cached', '--name-status'], { encoding: 'utf8' })
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((l) => {
        const [status, ...rest] = l.split('\t');
        return { status: status[0], path: rest[rest.length - 1] };
      });
    const readStaged = (p) => execFileSync('git', ['show', `:${p}`], { encoding: 'utf8' });
    const readStagedOrNull = (p) => {
      const r = spawnSync('git', ['show', `:${p}`], { encoding: 'utf8' });
      return r.status === 0 ? r.stdout : null;
    };
    const readHead = (p) => {
      const r = spawnSync('git', ['show', `HEAD:${p}`], { encoding: 'utf8' });
      return r.status === 0 ? r.stdout : undefined;
    };
    const flips = detectDraftFlips(ns, readStaged, readHead);
    const liveEdits = detectLiveEdits(ns, readStaged, readHead);
    if (flips.length === 0 && liveEdits.length === 0) process.exit(0);

    let blocked = false;
    for (const { slug, collection, vHash } of liveEdits) {
      // The manifest that counts is the one in this commit, not the working file (Codex review 2026-12-31).
      const staged = stagedManifest(slug, readStagedOrNull);
      const why = staged
        ? liveEditProblem(staged, vHash)
        : 'the manifest is not staged: git add .publish/' + slug + '.json';
      if (!why) continue;
      console.log(`\npre-commit live-post edit: ${slug}: ${why}`);
      console.log(
        `  Claude records it after reading the diff: node scripts/publish-gate.mjs ${slug} --set final-check=PASS --by claude`
      );
      blocked = true;
    }
    for (const { path: p, slug } of flips) {
      console.log(`\npre-commit publish gate: ${slug}`);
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
