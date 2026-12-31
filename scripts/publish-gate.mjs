#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  parseFrontmatter,
  contentHash,
  verdictHash,
  resolvePost,
  scanInboundLinks,
  assetsFingerprint,
} from './lib/publish-shared.mjs';
import { checkFacts } from './lib/facts-rules.mjs';
import {
  loadManifest,
  saveManifest,
  setMechanical,
  setRecorded,
  manifestStatus,
  RECORDED_FIELDS,
  ACCEPTED,
} from './lib/manifest.mjs';

const FIELD_ALIASES = {
  'founder-questions': 'founderQuestions',
  founderquestions: 'founderQuestions',
  proofread: 'proofread',
  factcheck: 'factCheck',
  'fact-check': 'factCheck',
  'geo-review': 'geoReview',
  'final-check': 'claudeFinalCheck',
  'claude-final-check': 'claudeFinalCheck',
  geo: 'geoReview',
  'image-eyeball': 'imageEyeball',
  'founder-approval': 'founderApproval',
  indexnow: 'indexNow',
  'index-now': 'indexNow',
  'gsc-sitemap': 'gscSitemap',
  gscsitemap: 'gscSitemap',
};

const NPX_CMD = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function runTool(cmd, args, cwd) {
  try {
    // On Windows, npx resolves to the npx.cmd shim; spawnSync fails with EINVAL
    // unless invoked through a shell. Plain `node` invocations don't need this.
    const shell = process.platform === 'win32' && cmd === NPX_CMD;
    execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: 'pipe', shell });
    return { ok: true, out: '' };
  } catch (e) {
    return { ok: false, out: String(e.stdout || '') + String(e.stderr || '') };
  }
}

async function imageCheck(data, root, network) {
  const url = String(data.image || '');
  // Local asset hero (e.g. ~/assets/images/blog/heroes/<slug>.webp): unique + generated,
  // so verify the file exists on disk and pass (skip the unsplash pool/uniqueness/network checks).
  // Self-hosted pool image (AI-generated set): ~/assets/images/pool/<id>.webp,
  // registered in image-pool.json by filename stem. Same pool + uniqueness rules
  // as unsplash, existence checked on disk instead of over the network. This
  // branch must run BEFORE the generic ~/assets early-pass so pool images do not
  // skip the pool cross-ref.
  const localPool = url.match(/\/images\/pool\/([a-z0-9-]+)\.(?:webp|jpg|png)$/);
  if (localPool) {
    const id = localPool[1];
    const abs = path.join(root, 'src', 'assets', 'images', 'pool', path.basename(url));
    if (!fs.existsSync(abs))
      return { ok: false, why: `pool image not found on disk: src/assets/images/pool/${path.basename(url)}` };
    const pool = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'image-pool.json'), 'utf8'));
    if (!pool.some((p) => p.id === id)) return { ok: false, why: `pool image id ${id} not in image-pool.json` };
    let uses = 0;
    for (const dir of ['post', 'article']) {
      const abs2 = path.join(root, 'src', 'data', dir);
      if (!fs.existsSync(abs2)) continue;
      for (const f of fs.readdirSync(abs2)) {
        if (/\.mdx?$/.test(f) && fs.readFileSync(path.join(abs2, f), 'utf8').includes(id)) uses++;
      }
    }
    if (uses > 1) return { ok: false, why: `pool image id ${id} used by ${uses} files (must be unique)` };
    return { ok: true };
  }
  // Generic local asset hero (e.g. ~/assets/images/blog/heroes/<slug>.webp): unique +
  // generated, so verify the file exists on disk and pass (skip pool/network checks).
  if (url.startsWith('~/assets/')) {
    const rel = url.replace(/^~\//, '').split('?')[0];
    const abs = path.join(root, 'src', rel);
    if (!fs.existsSync(abs)) return { ok: false, why: `local hero image not found on disk: src/${rel}` };
    return { ok: true };
  }
  const idMatch = url.match(/photo-([0-9]+-[0-9a-f]+)/);
  if (!idMatch) return { ok: false, why: 'image is neither a local ~/assets path nor an unsplash photo id' };
  const id = idMatch[1];
  const pool = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'image-pool.json'), 'utf8'));
  if (!pool.some((p) => p.id === id)) return { ok: false, why: `image id ${id} not in image-pool.json` };
  let uses = 0;
  for (const dir of ['post', 'article']) {
    const abs = path.join(root, 'src', 'data', dir);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs)) {
      if (/\.mdx?$/.test(f) && fs.readFileSync(path.join(abs, f), 'utf8').includes(id)) uses++;
    }
  }
  if (uses > 1) return { ok: false, why: `image id ${id} used by ${uses} files (must be unique)` };
  if (!network) return { ok: true };
  const res = await fetch(url.split('&')[0], { method: 'GET' });
  const type = res.headers.get('content-type') || '';
  if (!res.ok || !type.startsWith('image/')) return { ok: false, why: `image URL returned ${res.status} ${type}` };
  return { ok: true };
}

function dateSanity(data) {
  const pub = new Date(String(data.publishDate));
  const upd = data.updateDate ? new Date(String(data.updateDate)) : pub;
  if (isNaN(pub)) return { ok: false, why: 'publishDate unparseable' };
  if (pub.getFullYear() >= 2099) return { ok: false, why: 'placeholder publishDate' };
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (pub > today) return { ok: false, why: 'publishDate in the future' };
  if (upd < pub) return { ok: false, why: 'updateDate earlier than publishDate' };
  return { ok: true };
}

/**
 * The piece must have its own entry in docs/seo/keyword-registry.json, with a
 * primaryKeyword no other entry already uses. Added 2026-10-02: two monthly audits
 * running found live pieces missing from the registry (7 in September, 4 in
 * October) because adding the entry depended on memory.
 */
export function keywordRegistryCheck(slug, collection, root) {
  const file = path.join(root, 'docs', 'seo', 'keyword-registry.json');
  if (!fs.existsSync(file)) return { ok: false, why: 'docs/seo/keyword-registry.json not found' };
  const registry = JSON.parse(fs.readFileSync(file, 'utf8'));
  const own = registry.filter((e) => e.slug === slug && e.type === collection);
  if (own.length === 0)
    return { ok: false, why: `no ${collection} entry for "${slug}" (add one, then run npm run keyword-check)` };
  if (own.length > 1) return { ok: false, why: `${own.length} entries for "${slug}"; keep one` };
  const kw = String(own[0].primaryKeyword || '')
    .trim()
    .toLowerCase();
  if (!kw) return { ok: false, why: `entry for "${slug}" has no primaryKeyword` };
  const clash = registry.find(
    (e) =>
      e !== own[0] &&
      String(e.primaryKeyword || '')
        .trim()
        .toLowerCase() === kw
  );
  if (clash) return { ok: false, why: `primaryKeyword "${kw}" is already owned by ${clash.url || clash.slug}` };
  return { ok: true };
}

export function parseCheckLinksOutput(out, canonical) {
  // Tolerate ONLY the canonical self-URL 404 (expected pre-deploy).
  // A non-zero exit with no [BROKEN] lines is a tool failure, not a pass.
  const broken = out.split(/\r?\n/).filter((l) => l.includes('[BROKEN]'));
  return broken.length > 0 && broken.every((l) => canonical && l.includes(canonical));
}

export async function runMechanical(slugOrPath, root, { network = true, externalTools = true } = {}) {
  const { slug, collection, filePath } = resolvePost(slugOrPath, root);
  const text = fs.readFileSync(filePath, 'utf8');
  const { data, body } = parseFrontmatter(text);
  const hash = contentHash(text);
  const manifest = loadManifest(slug, root, collection);
  manifest.collection = collection;
  const rel = path.relative(root, filePath);

  if (externalTools) {
    const cb = runTool('node', [path.join(root, 'scripts', 'check-blog.mjs'), rel], root);
    setMechanical(manifest, 'checkBlog', cb.ok ? 'PASS' : 'FAIL', hash);
    const pr = runTool(NPX_CMD, ['prettier', '--check', rel], root);
    setMechanical(manifest, 'prettier', pr.ok ? 'PASS' : 'FAIL', hash);
  } else {
    setMechanical(manifest, 'checkBlog', 'PASS', hash); // SKIPPED (test mode)
    setMechanical(manifest, 'prettier', 'PASS', hash); // SKIPPED (test mode)
  }

  if (network) {
    const cl = runTool('node', [path.join(root, 'scripts', 'check-links.mjs'), rel], root);
    const canonical =
      data.canonical || '' || `https://simplescheduleai.com/${collection === 'article' ? 'articles' : 'blog'}/${slug}`;
    setMechanical(manifest, 'checkLinks', cl.ok || parseCheckLinksOutput(cl.out, canonical) ? 'PASS' : 'FAIL', hash);
  } else {
    setMechanical(manifest, 'checkLinks', 'PASS', hash); // SKIPPED (no-network)
  }

  const inbound = scanInboundLinks(slug, collection, root);
  setMechanical(manifest, 'inboundLinks', inbound.count >= 2 ? 'PASS' : 'FAIL', hash);

  const img = await imageCheck(data, root, network);
  setMechanical(manifest, 'image', img.ok ? 'PASS' : 'FAIL', hash);
  if (!img.ok) console.log(`  image: ${img.why}`);

  const ds = dateSanity(data);
  setMechanical(manifest, 'dateSanity', ds.ok ? 'PASS' : 'FAIL', hash);
  if (!ds.ok) console.log(`  dateSanity: ${ds.why}`);

  const facts = checkFacts(body);
  setMechanical(manifest, 'factsDossier', facts.length === 0 ? 'PASS' : 'FAIL', hash);
  for (const v of facts) console.log(`  facts drift [${v.id}] L${v.line}: ${v.message}`);

  const kr = keywordRegistryCheck(slug, collection, root);
  setMechanical(manifest, 'keywordRegistry', kr.ok ? 'PASS' : 'FAIL', hash);
  if (!kr.ok) console.log(`  keywordRegistry: ${kr.why}`);

  saveManifest(manifest, root);
  return { manifest, hash, vHash: verdictHash(text) };
}

/**
 * Fingerprint of the hero image the founder looked at. A local asset is hashed
 * by its bytes, so replacing the file at the same path stales imageEyeball. A
 * remote image is identified by its URL, which is already part of the post
 * text (and so of the verdict hash): fingerprint '' for those.
 */
export function imageFingerprint(text, root) {
  const url = String(parseFrontmatter(text).data.image || '');
  if (!url.startsWith('~/assets/')) return '';
  const abs = path.join(root, 'src', url.replace(/^~\//, '').split('?')[0]);
  return fs.existsSync(abs) ? contentHash(fs.readFileSync(abs)) : 'missing';
}

/**
 * The GEO review needs the shared seo-geo skill, which lives outside the repo (~/.claude/library) and is
 * linked in per Mac, so a fresh clone lacks it. Say so at --status, the first command of a publish session,
 * not at the GEO step (Codex review 2026-12-31). Advisory: it never changes the exit code.
 */
export function geoSkillNotes(root, exists = (p) => fs.existsSync(p)) {
  const missing = ['.claude/skills/seo-geo', '.agents/skills/seo-geo'].filter(
    (p) => !exists(path.join(root, p, 'SKILL.md'))
  );
  return missing.map(
    (p) =>
      `NOTE: ${p} is missing or a broken link: the GEO review needs it. Link it to ~/.claude/library/skills/seo-geo before drafting.`
  );
}

export function printStatus(manifest, hashes) {
  const { green, rows } = manifestStatus(manifest, hashes);
  console.log(`\nPublish manifest: ${manifest.slug} (${manifest.collection})`);
  for (const r of rows) {
    const freshness = r.status === 'MISSING' ? '' : r.fresh ? '' : '  <- STALE (post edited since)';
    // Mark from manifestStatus's own verdict (r.ok), so the display can never
    // call a row PASS that the gate counts as failing (e.g. imageEyeball=PASS,
    // whose only accepted value is OK).
    const accepted =
      r.ok ||
      (!r.fresh &&
        r.status !== 'MISSING' &&
        (r.kind === 'mechanical' ? r.status === 'PASS' : ACCEPTED[r.field].includes(r.status)));
    const mark = r.ok ? 'PASS ' : r.status === 'MISSING' ? 'TODO ' : accepted ? 'STALE' : 'FAIL ';
    console.log(`  [${mark}] ${r.field}${freshness}${r.why ? `  <- ${r.why}` : ''}`);
  }
  console.log(green ? '\nALL GREEN — publishable.' : '\nNOT publishable — clear the non-green rows above.');
  const open = rows.filter((r) => !r.blocking && !r.ok).map((r) => r.field);
  if (green && open.length) console.log(`Still open (does not block the commit): ${open.join(', ')}`);
  return green;
}

async function main() {
  const args = process.argv.slice(2);
  const consumed = new Set();
  const flagValue = (name) => {
    const i = args.indexOf(name);
    if (i < 0) return null;
    consumed.add(i);
    consumed.add(i + 1);
    return args[i + 1];
  };
  const rootArg = flagValue('--root');
  const root = rootArg ? path.resolve(rootArg) : process.cwd();
  const setArgRaw = flagValue('--set');
  const byArg = flagValue('--by');
  const network = !args.includes('--no-network');
  const externalTools = !args.includes('--skip-external-tools');
  const target = args.find((a, i) => !a.startsWith('--') && !consumed.has(i));
  if (!target) {
    console.error('Usage: publish-gate <slug|path> [--status] [--set field=value] [--by who]');
    process.exit(2);
  }

  const { slug, collection, filePath } = resolvePost(target, root);
  const fileText = fs.readFileSync(filePath, 'utf8');
  const currentHash = contentHash(fileText);
  const currentVerdictHash = verdictHash(fileText);
  const currentImageHash = imageFingerprint(fileText, root);
  const readLocal = (p) => {
    const abs = path.join(root, p);
    return fs.existsSync(abs) ? fs.readFileSync(abs) : null;
  };
  const currentAssetsHash = assetsFingerprint(
    fileText,
    readLocal,
    path.relative(root, filePath).split(path.sep).join('/')
  );
  const hashes = {
    mechanicalHash: currentHash,
    verdictHash: currentVerdictHash,
    imageHash: currentImageHash,
    assetsHash: currentAssetsHash,
  };

  if (setArgRaw) {
    const [rawField, value] = setArgRaw.split('=');
    const field = FIELD_ALIASES[rawField.toLowerCase()];
    if (!field || !RECORDED_FIELDS.includes(field)) {
      console.error(`Unknown field: ${rawField}`);
      process.exit(2);
    }
    if (!ACCEPTED[field].includes(value)) {
      console.error(`${field} does not accept "${value}". Accepted: ${ACCEPTED[field].join(', ')}`);
      process.exit(2);
    }
    if (field === 'claudeFinalCheck' && byArg !== 'claude') {
      console.error('claudeFinalCheck is recorded only by Claude: --set final-check=PASS --by claude');
      process.exit(2);
    }
    const manifest = loadManifest(slug, root, collection);
    // The final check also fingerprints every local image the post shows (founder 2026-12-31).
    const extra =
      field === 'imageEyeball'
        ? { imageHash: currentImageHash }
        : field === 'claudeFinalCheck'
          ? { assetsHash: currentAssetsHash }
          : {};
    setRecorded(manifest, field, value, byArg || 'unknown', currentVerdictHash, extra);
    saveManifest(manifest, root);
    process.exit(printStatus(manifest, hashes) ? 0 : 1);
  }

  if (args.includes('--status')) {
    for (const line of geoSkillNotes(root)) console.log(line);
    const manifest = loadManifest(slug, root, collection);
    process.exit(printStatus(manifest, hashes) ? 0 : 1);
  }

  const { manifest, hash, vHash } = await runMechanical(target, root, { network, externalTools });
  process.exit(printStatus(manifest, { ...hashes, mechanicalHash: hash, verdictHash: vHash }) ? 0 : 1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(2);
  });
}
