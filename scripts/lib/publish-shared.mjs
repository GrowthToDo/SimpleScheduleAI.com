import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

/** Minimal YAML-subset frontmatter parser (key: value lines; quoted strings; booleans; > folded excerpt kept raw). */
export function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: text };
  const data = {};
  let pendingKey = null;
  for (const rawLine of m[1].split(/\r?\n/)) {
    if (pendingKey !== null) {
      if (/^\s+\S/.test(rawLine)) {
        data[pendingKey] += (data[pendingKey] ? ' ' : '') + rawLine.trim();
        continue;
      }
      pendingKey = null;
    }
    const kv = rawLine.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    let val = kv[2].trim();
    if (val === '>' || val === '|') {
      data[key] = '';
      pendingKey = key;
      continue;
    }
    if (/^'.*'$/.test(val) || /^".*"$/.test(val)) val = val.slice(1, -1);
    if (val === 'true') val = true;
    else if (val === 'false') val = false;
    data[key] = val;
  }
  return { data, body: text.slice(m[0].length) };
}

export function contentHash(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

/**
 * Hash used for RECORDED verdicts (proofread, factCheck, imageEyeball,
 * founderApproval, indexNow, gscSitemap). Flipping `draft:` or bumping
 * `publishDate:`/`updateDate:` is a process action, not a content edit — it
 * should not stale a human verdict that already reviewed the actual content.
 * Strips lines matching those three keys from the frontmatter block only
 * (the body, and any occurrence of those words in the body, is untouched),
 * then hashes what remains. MECHANICAL fields (checkBlog, dateSanity, etc.)
 * must keep using the full `contentHash` — dateSanity in particular has to
 * re-run whenever publishDate/updateDate actually change.
 */
export function verdictHash(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return contentHash(text);
  const fmBody = m[1]
    .split(/\r?\n/)
    .filter((line) => !/^(draft|publishDate|updateDate):.*$/.test(line))
    .join('\n');
  const rest = text.slice(m[0].length);
  return contentHash(`---\n${fmBody}\n---\n${rest}`);
}

const COLLECTIONS = [
  { collection: 'post', dir: ['src', 'data', 'post'] },
  { collection: 'article', dir: ['src', 'data', 'article'] },
];

export function resolvePost(slugOrPath, root = process.cwd()) {
  const norm = slugOrPath.replace(/\\/g, '/');
  for (const { collection, dir } of COLLECTIONS) {
    const rel = dir.join('/');
    if (norm.includes(`${rel}/`)) {
      const filePath = path.resolve(root, norm);
      if (!fs.existsSync(filePath)) throw new Error(`Not found: ${slugOrPath}`);
      return { slug: path.basename(filePath).replace(/\.mdx?$/, ''), collection, filePath };
    }
  }
  for (const { collection, dir } of COLLECTIONS) {
    for (const ext of ['.md', '.mdx']) {
      const filePath = path.join(root, ...dir, slugOrPath + ext);
      if (fs.existsSync(filePath)) return { slug: slugOrPath, collection, filePath };
    }
  }
  throw new Error(`Not found in any collection: ${slugOrPath}`);
}

export function listPosts(root = process.cwd()) {
  const out = [];
  for (const { collection, dir } of COLLECTIONS) {
    const abs = path.join(root, ...dir);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs)) {
      if (!/\.mdx?$/.test(f)) continue;
      const filePath = path.join(abs, f);
      const { data, body } = parseFrontmatter(fs.readFileSync(filePath, 'utf8'));
      out.push({ filePath, slug: f.replace(/\.mdx?$/, ''), collection, data, body });
    }
  }
  return out;
}

/** Inbound links to /blog/<slug> or /articles/<slug> from LIVE sibling posts (draft !== true). */
export function scanInboundLinks(slug, collection, root = process.cwd()) {
  const urlPath = collection === 'article' ? `/articles/${slug}` : `/blog/${slug}`;
  const needle = new RegExp(`\\]\\(${urlPath.replace(/\//g, '\\/')}\\)`);
  const sources = [];
  for (const p of listPosts(root)) {
    if (p.slug === slug && p.collection === collection) continue;
    if (p.data.draft === true) continue;
    if (needle.test(p.body)) sources.push(path.relative(root, p.filePath));
  }
  return { count: sources.length, sources };
}

/**
 * Repo paths of the local images a post shows (founder 2026-12-31: a swapped screenshot needs a fresh final
 * check): `~/assets/...` and `/src/assets/...` (src/assets), root-relative paths such as
 * `/images/blog/x.png` or the same on simplescheduleai.com (public/), and, given the post's repo path,
 * `./` and `../` paths. Remote URLs on other hosts are skipped. Sorted and unique.
 * Known limit (logged, not fixed): a path with a space written as `<...>` or `~/assets/x shot.png`.
 */
export function localImageRefs(text, postPath) {
  const out = new Set();
  const t = String(text).replace(/https?:\/\/(?:www\.)?simplescheduleai\.com(?=\/)/gi, '');
  const ext = String.raw`\.(?:png|jpe?g|webp|gif|svg|avif)(?![\p{L}\p{N}_])`;
  const chars = String.raw`[^\s"'<>\[\]!?#]*?`;
  const safeDecode = (x) => {
    try {
      return decodeURI(x);
    } catch {
      return x;
    }
  };
  for (const m of t.matchAll(new RegExp(String.raw`~\/assets\/${chars}${ext}`, 'giu')))
    out.add('src/' + safeDecode(m[0].slice(2)));
  for (const m of t.matchAll(new RegExp(String.raw`(?<![\p{L}\p{N}_:/.~-])\/${chars}${ext}`, 'giu'))) {
    const ref = safeDecode(m[0]);
    out.add(ref.startsWith('/src/assets/') ? ref.slice(1) : 'public' + ref);
  }
  if (postPath) {
    const dir = path.posix.dirname(String(postPath).replace(/\\/g, '/'));
    for (const m of t.matchAll(new RegExp(String.raw`(?<![\p{L}\p{N}_/.~-])\.{1,2}\/${chars}${ext}`, 'giu')))
      out.add(path.posix.normalize(path.posix.join(dir, safeDecode(m[0]))));
  }
  return [...out].sort();
}

/**
 * One fingerprint of the bytes of every local image a post shows. `readBytes(path)` returns the bytes
 * (Buffer or string) or null when the file is not there; a missing image is written into the fingerprint.
 */
export function assetsFingerprint(text, readBytes, postPath) {
  const lines = localImageRefs(text, postPath).map((p) => {
    const b = readBytes(p);
    return `${p}\t${b === null || b === undefined ? 'missing' : contentHash(b)}`;
  });
  const missing = lines.some((l) => l.endsWith('\tmissing'));
  return (missing ? 'missing:' : '') + contentHash(lines.join('\n'));
}
