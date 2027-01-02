// Mechanical gate for a short-video or carousel script (added 2027-01-02).
// Usage: node scripts/check-video-script.mjs <script.md> [more.md ...] [--library <dir>]
//
// Scripts live outside this repo on purpose (the private SSAI LinkedIn folder, video-scripts/).
// A script has frontmatter (id, format, length, audience, content_type, offer, voice,
// ai_disclosure, status), then "## Hook", "## Script" (a table: Time | Voice | On screen | Scene),
// "## Caption", "## Sources", "## Persona panel" and "## Video check". The workflow that uses it
// is VIDEO-WORKFLOW.md in that folder.
//
// Besides this repo's claim rules, it checks the script against every other script in the same
// folder and its _made/ subfolder (videos already rendered), because both platforms cut reach
// for near-identical, template-made videos (Instagram 2026-04-30, YouTube 2026-10-01). A FAIL
// blocks the script; a WARN is for the reviewer to judge. A pass is mechanical only.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AI_TONE_PHRASES, AI_TONE_WORDS, findMannerisms } from './lib/ai-tone.mjs';
import { checkFacts } from './lib/facts-rules.mjs';
import { checkPositioning } from './lib/positioning-rules.mjs';
import { RETIRED, TWO_MIN, DASH, EMOJI } from './check-linkedin-post.mjs';

const ENUMS = {
  format: ['motion', 'text-only', 'carousel'],
  audience: ['nurse-manager', 'executive', 'bedside-nurse'],
  content_type: ['humour/pov', 'teaching', 'manager toolkit', 'executive maths', 'product'],
  offer: ['none', 'software', 'service', 'both'],
  voice: ['kokoro', 'none'], // founder 2027-01-02: one AI voice everywhere, no founder voice-over
  ai_disclosure: ['not-needed', 'required'],
  status: ['idea', 'scripted', 'copy checked', 'video checked', 'approved', 'posted'],
};

// Voice words allowed per target length, at about 2.5 words a second (VIDEO-WORKFLOW.md).
const WORDS_FOR = { 15: [30, 55], 20: [35, 60], 30: [60, 90], 45: [95, 125], 60: [120, 155] };

const BANNED = [
  /\bdid you know\b/i,
  /\bin (this|today'?s) video\b/i,
  /\blet'?s dive\b/i,
  /\blike (and|&) subscribe\b/i,
  /\bsmash (that|the) (like|follow)\b/i,
  /\bfollow for more\b/i,
  /\bhey (guys|everyone)\b/i,
  /\bwelcome back\b/i,
  /\bwait (for it|till the end|until the end)\b/i,
];
const FEAR_BAIT = [
  /\bbreaking the law\b/i,
  /\bnobody('s| is) talking about\b/i,
  /\byou won'?t believe\b/i,
  /\b(before it'?s too late|act now|urgent)\b/i,
  /\byou'?re doing it wrong\b/i,
];
const MOCKS_LEADERS =
  /\b(clueless|useless|lazy|incompetent|idiot\w*)\s+(nurse )?(managers?|dons?|directors?|admins?|administrators?|executives?|ceos?)\b|\b(managers|administrators|executives|admin) (are|be) like\b/i;
// Founder 2027-01-02: nothing controversial. No politics, unions or strikes (satire on managers is MOCKS_LEADERS).
const OFF_LIMITS =
  /\b(unions?|unioni[sz]\w*|collective bargaining|(on|nurses'?|nursing) strikes?|strike votes?|walk-?outs?|picket\w*|democrats?|republicans?|GOP|elections?|partisan|politic(s|al|ians?)|trump|biden)\b/i;
const AI_IN_HOOK = /\bA\.?\s?I\b|\bartificial intelligence\b|\balgorithm/i;
const AI_DECIDES =
  /\b(A\.?\s?I|the algorithm|the software|the app)\s+(builds?|decides?|makes?|picks?|chooses?|replaces?|runs?|schedules?)\b/i;
const PRODUCT = /\bsimple\s?schedule\s?ai\b|\bour (software|app|service|scheduler|team)\b/i;
const NUM_WORD =
  /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million)\b/i;
const TURN = /\b(but|so|except|until|only|yet)\b/i;
const PHOTOREAL =
  /\bphoto-?real\w*|\brealistic (ai|a\.i\.)|\bai[- ]generated (person|people|nurse|doctor|patient|hospital|face)/i;
const STOP = new Set(
  'a an the and or but so of to in on at for with is are was were be it its this that you your we our i my me they them he she his her as by from not no do does did just if then than there their what who when how'.split(
    ' '
  )
);

export function parseScript(text) {
  const fm = {};
  let body = text;
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (m) {
    for (const line of m[1].split(/\r?\n/)) {
      const kv = line.match(/^(\w[\w-]*):\s*(.*?)\s*(#.*)?$/);
      if (kv) fm[kv[1].toLowerCase()] = kv[2].trim();
    }
    body = text.slice(m[0].length);
  }
  const sections = {};
  let cur = null;
  for (const line of body.split(/\r?\n/)) {
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) {
      cur = h[1].toLowerCase();
      sections[cur] = [];
    } else if (cur) sections[cur].push(line);
  }
  const get = (k) => (sections[k] || []).join('\n').trim();
  const rows = tableRows(get('script'));
  const header = rows.length ? rows[0].map((c) => c.toLowerCase()) : [];
  const col = (name) => header.findIndex((h) => h.startsWith(name));
  const [ti, vi, oi, si] = ['time', 'voice', 'on screen', 'scene'].map(col);
  const beats = rows.slice(1).map((r) => ({
    time: ti >= 0 ? r[ti] || '' : '',
    voice: vi >= 0 ? clean(r[vi]) : '',
    screen: oi >= 0 ? clean(r[oi]) : '',
    scene: si >= 0 ? (r[si] || '').trim().toLowerCase() : '',
  }));
  return {
    fm,
    hook: get('hook').replace(/\s+/g, ' ').trim(),
    beats,
    hasScriptTable: ti >= 0 && vi >= 0 && oi >= 0,
    caption: get('caption'),
    sourceRows: tableRows(get('sources'))
      .slice(1)
      .filter((r) => r.some((c) => c.trim())),
    panel: get('persona panel'),
    videoCheck: get('video check'),
    has: (k) => k in sections,
  };
}

function tableRows(block) {
  return block
    .split('\n')
    .filter((l) => /^\s*\|/.test(l) && !/^\s*\|\s*:?-{2,}/.test(l))
    .map((l) =>
      l
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((c) => c.trim())
    );
}
const clean = (s = '') => (s.trim() === '-' ? '' : s.replace(/<br\s*\/?>/gi, ' ').trim());
const words = (s) => s.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w));
const tokens = (s) =>
  new Set((s.toLowerCase().match(/[a-z0-9']+/g) || []).map((w) => w.replace(/'s$/, '')).filter((w) => !STOP.has(w)));
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}
function endSeconds(t) {
  const nums = (t.match(/\d+(\.\d+)?/g) || []).map(Number);
  return nums.length ? nums[nums.length - 1] : NaN;
}
const numbersIn = (s) => new Set(s.match(/\d+(\.\d+)?/g) || []);

export function checkVideoScript(text, { library = [] } = {}) {
  const fails = [];
  const warns = [];
  const s = parseScript(text);
  const fm = s.fm;

  for (const [k, allowed] of Object.entries(ENUMS)) {
    const v = (fm[k] || '').toLowerCase();
    if (!allowed.includes(v)) fails.push(`frontmatter "${k}:" must be one of: ${allowed.join(', ')}`);
  }
  if (!fm.id) fails.push('frontmatter "id:" is missing (the Video Ideas ID)');
  const format = (fm.format || '').toLowerCase();
  const audience = (fm.audience || '').toLowerCase();
  const ctype = (fm.content_type || '').toLowerCase();
  const offer = (fm.offer || '').toLowerCase();
  const status = (fm.status || '').toLowerCase();
  const length = Number(fm.length);

  if (!s.hook) fails.push('no "## Hook" section, or it is empty');
  if (!s.hasScriptTable || !s.beats.length) {
    fails.push('"## Script" needs a table with Time, Voice, On screen and Scene columns');
    return { fails, warns };
  }
  for (const k of ['caption', 'sources', 'persona panel', 'video check'])
    if (!s.has(k)) fails.push(`missing "## ${k[0].toUpperCase() + k.slice(1)}" section`);

  const voice = s.beats
    .map((b) => b.voice)
    .filter(Boolean)
    .join(' ');
  const screen = s.beats
    .map((b) => b.screen)
    .filter(Boolean)
    .join(' ');
  const copy = [s.hook, voice, screen, s.caption].filter(Boolean).join('\n');
  const flat = copy.replace(/\s+/g, ' ');
  const lower = flat.toLowerCase();

  // Hook
  const hookWords = words(s.hook).length;
  if (hookWords > 10) fails.push(`hook is ${hookWords} words on screen; keep it to 4 to 8 (10 at most)`);
  else if (hookWords && hookWords < 3) warns.push(`hook is ${hookWords} words; will it say what the video is about?`);
  if (s.beats[0] && jaccard(tokens(s.hook), tokens(s.beats[0].screen + ' ' + s.beats[0].voice)) < 0.5)
    warns.push('the hook is not in the first beat: text, picture and voice should say it in frame one');

  // Timing and length
  if (format !== 'carousel') {
    if (!Number.isFinite(length) || length <= 0) fails.push('frontmatter "length:" must be the target seconds');
    if (length > 60) fails.push(`length ${length} s: keep Shorts under 60 s; split it into a two-part series`);
    const end = Math.max(...s.beats.map((b) => endSeconds(b.time)).filter(Number.isFinite), 0);
    if (end > 60) fails.push(`the script runs to ${end} s; keep it under 60 s`);
    else if (end && Number.isFinite(length) && Math.abs(end - length) / length > 0.25)
      warns.push(`the beats end at ${end} s but length says ${length} s`);
    const firstEnd = endSeconds(s.beats[0].time);
    if (Number.isFinite(firstEnd) && firstEnd > 3)
      warns.push(`the first beat runs to ${firstEnd} s; the problem should land by about 2 s`);
    if (format === 'motion' && (fm.voice || '').toLowerCase() !== 'none') {
      const key = Object.keys(WORDS_FOR)
        .map(Number)
        .reduce((best, k) => (Math.abs(k - length) < Math.abs(best - length) ? k : best), 30);
      const [lo, hi] = WORDS_FOR[key];
      const n = words(voice).length;
      if (n < lo || n > hi)
        fails.push(`voice is ${n} words; a ${key} s script takes ${lo} to ${hi} (about 2.5 words a second)`);
      if (length >= 25) {
        const cut = (end || length) * 0.6;
        const early = s.beats
          .filter((b) => endSeconds(b.time) <= cut + 0.001)
          .map((b) => b.voice)
          .join(' ');
        if (!TURN.test(early)) warns.push('no "but" or "so" turn in the first 60%: where does it re-hook?');
      }
    }
    if (format === 'text-only') {
      const n = words(screen).length;
      if (n < 15 || n > 50) warns.push(`text-only video has ${n} on-screen words; aim for 20 to 40`);
    }
  } else {
    const n = s.beats.length;
    if (n < 5 || n > 10) warns.push(`carousel has ${n} slides; Instagram 5 to 7, LinkedIn 6 to 10`);
  }

  // Openers, closers, bait, tone
  for (const re of BANNED) {
    const hit = flat.match(re);
    if (hit) fails.push(`"${hit[0]}": stock opener or closer; cut it`);
  }
  for (const re of FEAR_BAIT) {
    const hit = flat.match(re);
    if (hit) fails.push(`"${hit[0]}": fear bait backfires with hospital leaders`);
  }
  const mock = flat.match(MOCKS_LEADERS);
  if (mock) fails.push(`"${mock[0]}": jokes aim at the situation, never at managers or leaders`);
  const offLimits = flat.match(OFF_LIMITS);
  if (offLimits)
    fails.push(`"${offLimits[0]}": off-limits topic (politics, unions, strikes); keep clear of controversy`);

  // AI wording
  const nurseFacing = audience === 'bedside-nurse' || ctype === 'humour/pov';
  if (nurseFacing && AI_IN_HOOK.test(s.hook))
    fails.push('"AI" in the hook of a nurse-facing video: lead with fair rules and the manager\'s call');
  const decides = flat.match(AI_DECIDES);
  if (decides) {
    const msg = `"${decides[0]}": the manager makes the call; never say software or AI decides`;
    (nurseFacing ? fails : warns).push(msg);
  }

  // Product placement: at most once, in the last third, unless it is a product video.
  if (ctype !== 'product') {
    const cutoff = Math.ceil(s.beats.length * 0.67);
    const earlyHit = s.beats.slice(0, cutoff).find((b) => PRODUCT.test(b.voice + ' ' + b.screen));
    if (earlyHit || PRODUCT.test(s.hook)) warns.push('the product is named before the last third: utility first');
    const count = (voice + ' ' + screen).match(new RegExp(PRODUCT.source, 'gi'))?.length || 0;
    if (count > 1) warns.push(`the product is named ${count} times; once, late, is enough`);
  }

  // Numbers need a source row or an on-screen "Illustrative" label.
  const hasNumber = /\d/.test(s.hook + voice + screen) || NUM_WORD.test(s.hook + ' ' + voice + ' ' + screen);
  const labelled = /\billustrative\b/i.test(screen + ' ' + s.caption);
  if (hasNumber && !s.sourceRows.length && !labelled)
    fails.push('numbers with no Sources row and no "Illustrative" label on screen');
  if (hasNumber && s.sourceRows.some((r) => /illustrative/i.test(r.join(' '))) && !labelled)
    warns.push('a Sources row says illustrative, but the screen does not say "Illustrative"');

  // Caption
  const tags = s.caption.match(/(^|\s)#[A-Za-z]\w*/g) || [];
  if (tags.length > 5) fails.push(`${tags.length} hashtags; Instagram allows 5`);
  if (!s.caption) warns.push('caption is empty; its first line should be what a nurse manager would search');

  // AI disclosure
  if ((fm.ai_disclosure || '').toLowerCase() === 'not-needed' && PHOTOREAL.test(text))
    fails.push('the script mentions photoreal or AI-generated people or places but ai_disclosure is not-needed');

  // The website's claim rules
  if (DASH.test(copy)) fails.push('em dash, en dash or " -- "; use a comma, period or colon');
  if (EMOJI.test(copy)) warns.push('emoji in the copy; fine in a caption only if it earns its place');
  for (const r of RETIRED) {
    const hit = flat.match(r.re);
    if (hit) fails.push(`"${hit[0]}": ${r.why}`);
  }
  if (TWO_MIN.test(flat) && offer !== 'software')
    fails.push('"under two minutes" is a software claim only; set offer: software or cut it');
  for (const phrase of AI_TONE_PHRASES) if (lower.includes(phrase)) fails.push(`AI-tone "${phrase}"`);
  const w = flat.match(AI_TONE_WORDS);
  if (w) fails.push(`AI-tone "${w[0]}"`);
  for (const h of findMannerisms(copy)) warns.push(`AI mannerism (${h.id}): "${h.text}"`);
  for (const v of checkFacts(flat)) fails.push(`${v.id}: ${v.message} (${v.anchor})`);
  for (const v of checkPositioning(copy, { offer: offer === 'software' ? 'product' : 'service' }))
    warns.push(`${v.id}: ${v.message} (line: ${v.text})`);

  // Sameness against every other script and every video already made.
  const mine = {
    hook: tokens(s.hook),
    first: norm(s.beats[0]?.voice || s.beats[0]?.screen || ''),
    last: norm(s.beats[s.beats.length - 1]?.voice || ''),
    scenes: s.beats.map((b) => b.scene).filter(Boolean),
    body: tokens(voice + ' ' + screen),
    nums: numbersIn(voice + ' ' + screen),
  };
  for (const other of library) {
    const o = parseScript(other.text);
    if (o.fm.id && fm.id && o.fm.id === fm.id && other.path !== 'self') continue;
    const name = o.fm.id || other.path;
    const oVoice = o.beats
      .map((b) => b.voice)
      .filter(Boolean)
      .join(' ');
    const oScreen = o.beats
      .map((b) => b.screen)
      .filter(Boolean)
      .join(' ');
    const hj = jaccard(mine.hook, tokens(o.hook));
    if (mine.hook.size >= 3 && hj >= 0.6) fails.push(`hook is ${Math.round(hj * 100)}% the same as ${name}`);
    else if (mine.hook.size >= 3 && hj >= 0.4) warns.push(`hook is ${Math.round(hj * 100)}% like ${name}`);
    const oFirst = norm(o.beats[0]?.voice || o.beats[0]?.screen || '');
    if (mine.first && mine.first === oFirst) fails.push(`the opening line is the same as ${name}: no fixed intro`);
    const oLast = norm(o.beats[o.beats.length - 1]?.voice || '');
    if (mine.last && mine.last === oLast) warns.push(`the closing line is the same as ${name}: vary the close`);
    const oScenes = o.beats.map((b) => b.scene).filter(Boolean);
    if (mine.scenes.length >= 3 && mine.scenes.join('>') === oScenes.join('>'))
      fails.push(`the scene sequence is the same as ${name}: change the scene types`);
    const bj = jaccard(mine.body, tokens(oVoice + ' ' + oScreen));
    if (bj >= 0.5) fails.push(`the script is ${Math.round(bj * 100)}% the same words as ${name}`);
    else if (bj >= 0.35) warns.push(`the script shares ${Math.round(bj * 100)}% of its words with ${name}`);
    const oNums = numbersIn(oVoice + ' ' + oScreen);
    if (mine.nums.size >= 2 && mine.nums.size === oNums.size && [...mine.nums].every((n) => oNums.has(n)))
      warns.push(`the same example numbers as ${name}: use a different worked example`);
  }

  // Review state
  const panelPass = ['don', 'ceo', 'nurse'].every((p) =>
    new RegExp(`^\\s*[-*]?\\s*${p}\\b[^\\n]*\\bpass\\b`, 'im').test(s.panel)
  );
  const panelFix = /\bfix\b/i.test(s.panel) && !panelPass;
  const needsPanel = ['copy checked', 'video checked', 'approved', 'posted'].includes(status);
  if (!panelPass) (needsPanel ? fails : warns).push('persona panel: DON, CEO and Nurse must each record PASS');
  if (panelFix) warns.push('a persona asked for a FIX; re-run the panel after the change');
  const videoDone = /\b(pass|done|checked)\b/i.test(s.videoCheck);
  if (['video checked', 'approved', 'posted'].includes(status) && !videoDone)
    fails.push('status says the video is checked, but "## Video check" records no result');

  return { fails, warns };
}

export function loadLibrary(dirs, selfPath) {
  const out = [];
  const self = selfPath ? resolve(selfPath) : null;
  for (const d of dirs) {
    for (const sub of [d, join(d, '_made')]) {
      if (!existsSync(sub)) continue;
      for (const f of readdirSync(sub)) {
        const p = resolve(join(sub, f));
        if (!f.endsWith('.md') || p === self || /^readme/i.test(f)) continue;
        out.push({ path: p, text: readFileSync(p, 'utf8') });
      }
    }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const libArg = args.indexOf('--library');
  const extra = libArg >= 0 ? [args.splice(libArg, 2)[1]] : [];
  if (!args.length) {
    console.error('usage: node scripts/check-video-script.mjs <script.md> [more.md ...] [--library <dir>]');
    process.exit(2);
  }
  let failed = 0;
  for (const f of args) {
    const library = loadLibrary([dirname(resolve(f)), ...extra], f);
    const { fails, warns } = checkVideoScript(readFileSync(f, 'utf8'), { library });
    console.log(`\n${f}  (compared with ${library.length} other scripts)`);
    for (const x of fails) console.log(`  FAIL ${x}`);
    for (const x of warns) console.log(`  WARN ${x}`);
    if (!fails.length) console.log('  PASS (mechanical only: the persona panel and video check still decide)');
    failed += fails.length ? 1 : 0;
  }
  process.exit(failed ? 1 : 0);
}
