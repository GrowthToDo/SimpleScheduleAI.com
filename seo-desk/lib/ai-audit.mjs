// The monthly AI search check: ten fixed questions put to Claude, ChatGPT and Gemini once a month, to
// see what they look up before they answer a buyer, which pages they use, how they describe us, and
// one thing to do about it. Pure functions only; saving and running live in ai-audit-run.mjs.
//
// The rules that keep it honest:
// - Four results, never mixed: found (our page came back in its searches), linked (the answer links to
//   us), named (the answer says our name), recommended (the answer puts us forward as a choice).
// - Three kinds of run, never mixed: neutral (memory off), personalized (a normal account chat) and
//   diagnostic (the question names a vendor). Only neutral runs count.
// - Assistants are never added together or averaged, and there is no overall score.
// - A failed run is not a miss, and "not available" is not zero.
// - Every reason is a hypothesis, and "nothing worth doing" is a valid result.

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// ---------------------------------------------------------------- the questions and assistants

// choice: the question asks what to buy or use, so an answer could recommend us.
// claudeOnly: ChatGPT and Gemini get only the six buyer questions, which keeps the paid part small.
// The last four are the frozen prompts of docs/seo/citation-shape-autopsy-2026-08.md, word for word.
// Changing a question breaks the comparison with earlier months: add a new key instead.
export const QUESTIONS = [
  {
    key: 'outsource',
    text: 'Who can build the nurse schedule for a 25 bed hospital?',
    page: '/blog/managed-service-vs-scheduling-software',
    choice: true,
  },
  {
    key: 'prn',
    text: 'How should a 25 bed critical access hospital set up and schedule a PRN nurse pool?',
    page: '/blog/prn-pool-critical-access-hospital',
  },
  {
    key: 'excel',
    text: 'We still build the nurse schedule in Excel. What should a small hospital move to?',
    page: '/blog/switching-from-excel-to-nurse-scheduling-software',
    choice: true,
  },
  {
    key: 'callout',
    text: 'A nurse calls out at 5 a.m. What is the fastest way for a small hospital to cover the shift?',
    page: '/blog/how-to-handle-nurse-callouts',
  },
  {
    key: 'cost',
    text: 'What should a 25 bed hospital expect to pay for nurse scheduling?',
    page: '/blog/nurse-scheduling-software-pricing',
  },
  {
    key: 'texas',
    text: 'What does Texas law require for hospital nurse staffing?',
    page: '/blog/nurse-staffing-texas-2026',
  },
  {
    key: 'best',
    text: 'what is the best nurse scheduling software',
    page: '/blog/best-nurse-scheduling-software-2026',
    choice: true,
    claudeOnly: true,
  },
  {
    key: 'best-small',
    text: 'best hospital staffing software for a small hospital',
    page: '/blog/hospital-staff-scheduling-software-critical-access',
    choice: true,
    claudeOnly: true,
  },
  {
    key: 'ai',
    text: 'what is AI nurse scheduling and which tools do it',
    page: '/ai-nurse-scheduling',
    choice: true,
    claudeOnly: true,
  },
  {
    key: 'qgenda',
    text: 'qgenda alternatives',
    page: '/blog/qgenda-alternatives',
    kind: 'diagnostic',
    claudeOnly: true,
  },
].map((q) => ({ kind: 'neutral', ...q }));
const QUESTION = new Map(QUESTIONS.map((q) => [q.key, q]));
export const questionOf = (key) => QUESTION.get(key) ?? null;

// runs: how many times each question is asked in a month.
export const ASSISTANTS = [
  { key: 'claude', label: 'Claude', runs: 5, byHand: false },
  { key: 'chatgpt', label: 'ChatGPT', runs: 3, byHand: true },
  { key: 'gemini', label: 'Gemini', runs: 1, byHand: true },
];
const ASSISTANT = new Map(ASSISTANTS.map((a) => [a.key, a]));
export const assistantOf = (key) => ASSISTANT.get(key) ?? null;
export const questionsFor = (assistant) => QUESTIONS.filter((q) => !(assistant.byHand && q.claudeOnly));

export const US = 'SimpleScheduleAI';
const OUR_SITE = 'simplescheduleai.com';
const ourPage = (url) => (url === OUR_SITE ? '/' : url.startsWith(`${OUR_SITE}/`) ? url.slice(OUR_SITE.length) : null);
const hasUs = (urls) => urls.some((u) => ourPage(u) !== null);

// ---------------------------------------------------------------- names in an answer

// Names that are also ordinary words are matched with their capital letter only.
const NAMES = [
  [US, /\bsimple ?schedule ?ai\b|\bSimpleSchedule\b/i],
  ['QGenda', /\bqgenda\b/i],
  ['ShiftWizard', /\bshiftwizard\b/i],
  ['Smart Square', /\bsmart square\b/i],
  ['symplr', /\bsymplr\b/i],
  ['NurseGrid', /\bnursegrid\b/i],
  ['M7 Health', /\bM7\b/],
  ['Aladtec', /\baladtec\b/i],
  ['UKG', /\bUKG\b|\bKronos\b/],
  ['Deputy', /\bDeputy\b(?! [Dd]irector)/],
  ['OnShift', /\bonshift\b/i],
  ['Smartlinx', /\bsmartlinx\b/i],
  ['Schedule360', /\bschedule ?360\b/i],
  ['TCP', /\bTCP\b|\bTimeClock Plus\b/],
  ['In-House Health', /\bin-?house health\b/i],
  ['When I Work', /\bWhen I Work\b/],
  ['API Healthcare', /\bAPI Healthcare\b/],
  ['Lightning Bolt', /\bLightning Bolt\b/],
  ['Amion', /\bamion\b/i],
  ['Hospital IQ', /\bHospital IQ\b/],
  ['Shiftboard', /\bshiftboard\b/i],
  ['Connecteam', /\bconnecteam\b/i],
  ['AMN Healthcare', /\bAMN\b/],
  ['PerfectServe', /\bperfectserve\b/i],
  ['CareRev', /\bcarerev\b/i],
  ['ShiftMed', /\bshiftmed\b/i],
  ['Medely', /\bmedely\b/i],
  ['Homebase', /\bHomebase\b/],
  ['Sling', /\bSling\b/],
  ['Inovalon', /\binovalon\b/i],
  ['Oracle Health', /\bOracle\b/],
  ['Workday', /\bWorkday\b/],
  ['Infor', /\bInfor\b/],
  ['Nursa', /\bNursa\b/],
  ['Clipboard Health', /\bClipboard Health\b/],
];

export const namesIn = (text) =>
  NAMES.filter(([, re]) => re.test(text))
    .map(([name]) => name)
    .sort();

// What the product does not do, so an answer that says it does is wrong. Prices are left out: two
// listings show older ones on purpose (founder, 2026-12-24).
const WRONG = [
  { key: 'free-trial', re: /\bfree trial\b/i, why: 'There is no free trial.' },
  {
    key: 'live-support',
    // Support around the clock, not a schedule that runs around the clock.
    re: /(\b24\s?[/x]\s?7\b|\baround the clock\b)(?!\s+(schedul|shift|coverage|unit|staff|operation|care|hospital|nurs|roster|facilit|department))[^.]{0,30}\b(support|help|helpdesk|hotline|assistance|customer service)\b|\b(support|help|helpdesk|hotline|assistance|customer service)\s+(is\s+)?(available\s+)?(\b24\s?[/x]\s?7\b|\baround the clock\b)(?!\s+(schedul|shift|coverage|unit|staff|operation|care|hospital|nurs|roster|facilit|department))/i,
    why: 'We do not offer support around the clock.',
  },
  {
    key: 'credentials',
    re: /\b(track|verif|match|monitor|manag)\w*\b[^.]{0,40}\b(credential|licen[cs]|certification)/i,
    why: 'We do not track licences, credentials or certifications.',
  },
  {
    key: 'three-drafts',
    re: /\bthree (\w+ )?(draft|version|option|schedule)(s|ed)?\b/i,
    why: 'The app no longer makes three drafts.',
  },
  {
    key: 'contacts-nurses',
    re: /\b(texts?|texting|calls?|calling|messages|messaging|sms)\b[^.]{0,30}\b(nurses|staff)\b/i,
    why: 'The app never calls or texts nurses.',
  },
];
const WRONG_BY_KEY = new Map(WRONG.map((w) => [w.key, w]));
const NEGATED = /\b(no|not|never|without|avoid|cannot|rather than|instead of)\b|n[’']t\b/i;
// Turns the name down. Narrower than NEGATED: "a service, not just software" is no refusal.
const TURNED_DOWN =
  /\b(avoid|avoiding|skip|skipping)\b|(\b(not|never)|n[’']t)\b[^.]{0,20}\b(recommend|fit|suit|right|ideal|choose|consider)|\btoo \w+ to (recommend|choose|consider)\b|\bhard to recommend\b/i;
const PICKING =
  /\b(recommend|best fit|better (fit|choice|option)|closest fit|(best|closest) match|top (pick|choice)|shortlist|prioriti[sz]e|go with|start with)\w*\b/i;
const DOUBT = /\btoo (new|small|early|risky)\b|\bhesita|\bunproven\b/i;

// Headings that turn down what is listed under them. PLAIN_NO leaves no doubt; the rest is asked about.
const PLAIN_NO = /(\b(not|never|cannot)|n[’']t)\s+(\w+\s+){0,2}recommend/i;
const REFUSING =
  /\bdo(n[’']t| not) (buy|use|pick|bother|get)\b|\b(ruled out|rejected|excluded|unsuitable|not worth|pass on|(poor|bad|worst) (fits?|choices?|match(es)?|options?))\b/i;

// The names one sentence recommends (yes), turns down (no), or mentions in a way that can be read
// both ways (unsure).
const COMPARES = /\b(?:over|instead of|rather than|ahead of|than)\s+|,?\s*\b(?:and |but )?not\s+/gi;
const CLAUSE = /[;,]\s+|\s+(?:but|while|whereas|although|though|however|because|since)\s+/i;
const startsWithName = (s) => NAMES.some(([, re]) => s.search(re) === 0);
function picksIn(sentence) {
  const out = { yes: [], no: [], unsure: [] };
  if (!PICKING.test(sentence) || !namesIn(sentence).length || /\?\W*$/.test(sentence)) return out;
  // Take out what the pick is compared with: "X over Y", "instead of Y, X", "X, not Y".
  let rest = sentence;
  for (const m of [...sentence.matchAll(COMPARES)].reverse()) {
    const from = m.index + m[0].length;
    if (!startsWithName(sentence.slice(from))) continue;
    const loser = sentence.slice(from).split(CLAUSE)[0];
    out.no.push(...namesIn(loser));
    rest = `${rest.slice(0, m.index)}, ${rest.slice(from + loser.length).replace(/^[;,]\s*/, '')}`;
  }
  let last = null; // what the clause before said, which a bare name after it shares
  let bare = []; // bare names before anything was said: "UKG, symplr and Deputy are not recommended"
  for (const clause of rest.split(CLAUSE)) {
    const names = namesIn(clause);
    if (PICKING.test(clause)) {
      const kind = TURNED_DOWN.test(clause) ? 'no' : NEGATED.test(clause) || DOUBT.test(clause) ? 'unsure' : 'yes';
      out[kind].push(...names, ...bare);
      bare = [];
      last = kind;
    } else if (names.length) {
      // "UKG, symplr and Deputy (small sites)": a name with hardly a word beside it carries on the list.
      let words = clause.replace(/\b(and|or|the)\b/gi, ' ');
      for (const [, re] of NAMES) words = words.replace(re, ' ');
      if ((words.match(/[\w’']+/g) ?? []).length > 2) out.unsure.push(...names);
      else if (last) out[last].push(...names);
      else bare.push(...names);
    }
  }
  out.unsure.push(...bare);
  return out;
}

// How a sentence carries on about the one before it, without the name.
const CARRIES_ON =
  /^(it|its|it[’']s|they|their|the (service|product|app|tool|software|platform|company|vendor|team))\b/i;

const plainLine = (s) =>
  s
    .replace(/!?\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[*_`#>]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const sentences = (s) => s.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)|[.!?]+\S*/g)?.reduce(joinPieces, []) ?? [];
// "24.5" and "simplescheduleai.com" hold a full stop that ends nothing: put such pieces back together.
function joinPieces(out, piece) {
  const last = out.at(-1);
  if (last !== undefined && !/[.!?]$/.test(last)) out[out.length - 1] = last + piece;
  else out.push(piece);
  return out;
}

// The names a list line starts with: "UKG is...", or "CareRev (IRP+) or ShiftMed (Flex) are...".
function leadNames(line) {
  // Listings call us "Simple Schedule", so an answer may write both names together.
  const text = line.replace(/^Simple Schedule\s*[(/]\s*(Simple ?Schedule ?AI)\)?/i, '$1');
  const head = text.split(/[:.](?:\s|$)|\s(?:is|are|has|offers?)\s/)[0];
  const at0 = (s) => NAMES.find(([, re]) => s.search(re) === 0)?.[0];
  if (!at0(head)) return [];
  return head
    .split(/\s+(?:or|and)\s+|\s*[/,]\s*/)
    .map(at0)
    .filter(Boolean);
}

// How deep a heading sits: "## x" is 2, a line in bold or a short line on its own is 7, a list line that
// opens a list of its own is 10 and up. null: not a heading.
function headingLevel(raw, text, item, leads) {
  const marks = raw.match(/^(#{1,6})\s/);
  if (marks) return marks[1].length;
  if (/^\s*\|/.test(raw)) return null;
  const bold = /^\s*(?:[-*+•]\s+|\d+[.)]\s+)?\*\*[^*]+\*\*:?\s*$/.test(raw);
  const opens = bold || /:$/.test(text);
  if (item) return !leads.length && (opens || (/^\s*\d/.test(raw) && text.length <= 60)) ? 10 + item[1].length : null;
  const intro = TURNED_DOWN.test(text) && /\b(following|these|below)\b[^.]*\.$/i.test(text);
  return opens || intro || (text.length <= 100 && !/[.!;,]$/.test(text)) ? 7 : null;
}

// Follows the answer line by line and says whether a line sits under a heading that turns its list down:
// null, or {title, sure}. sure is false when the founder has to read it.
function refusals() {
  let part = null;
  return ({ text, level, item, depth, numbered, table, leads }) => {
    if (part) {
      const nested = depth > part.depth || (part.numbered && !numbered);
      if (part.table ? !table : level === null && part.level >= 10 && item && !nested) part = null;
      else if (level === null && !item && part.listed) part.sure = false; // a new paragraph after the list
    }
    const title = (table ? text.split('|')[0] : (sentences(text).at(-1) ?? '')).replace(/[:.]\s*$/, '').trim();
    const opens = level !== null || (table && !leads.length && !part);
    // A heading that names somebody is about them, not about what follows.
    if (opens && !namesIn(title).length && (TURNED_DOWN.test(title) || REFUSING.test(title)))
      part = { title, level: level ?? 99, depth, numbered, table, sure: PLAIN_NO.test(title), listed: false };
    else if (level !== null && part) {
      if (PICKING.test(title) && !NEGATED.test(title)) part = null;
      else if (level === 7 && part.level === 7 && !part.listed)
        part.sure = false; // a short line before the list
      else if (level <= part.level) part = null;
      else if (!leads.length) part.sure = false; // a part inside the refused part: it may be about something else
    } else if (part && item) {
      part.listed = true;
      return part;
    }
    return part && leads.length ? part : null;
  };
}

// {mentioned, recommended, unsure: [sentence], claims: [{text, wrong: [keys]}]}. unsure: what was said
// about us when it can be read both as a recommendation and as none, for the founder to settle.
export function readAnswer(answer) {
  const lines = [];
  for (const line of String(answer ?? '').split('\n')) {
    // "**1. Name**" is a numbered heading written in bold.
    const raw = line.replace(/^(\s*)\*\*(\d+[.)])\s*/, '$1$2 **');
    const text = plainLine(raw);
    if (/^(sources?|references|citations)\s*:?$/i.test(text)) break; // the rest is a list of links
    const item = raw.match(/^(\s*)(#{1,6}\s|[-*+•]\s|\d+[.)]\s|\|)/);
    // A list line that is only a link is a source, not a choice.
    if (item && /^\s*(?:[-*+•]|\d+[.)])\s*\[[^\]]*\]\([^)]*\)\s*$/.test(raw)) continue;
    if (!text) continue;
    const bare = text.replace(/^(?:[-+•]|\d+[.)]|\|)\s*/, '').trim();
    // ChatGPT gives each choice as a name in bold on a line of its own, with its text below.
    const alone = !item && /^\s*\*\*[^*]+\*\*:?\s*$/.test(raw);
    const leads = item || alone ? leadNames(bare) : [];
    lines.push({
      text: bare,
      leads,
      level: headingLevel(raw, bare, item, leads),
      table: /^\s*\|/.test(raw),
      item: Boolean(item),
      depth: item ? item[1].length : 0,
      numbered: /^\s*(#|\d+[.)])/.test(raw),
    });
  }

  const yes = new Set();
  const no = new Set();
  const doubts = new Set(); // sentences about us that can be read two ways
  const against = new Set(); // sentences that turn us down
  const claims = [];
  const refusedBy = refusals();
  let under = null; // the list line that opened a part about us
  let headed = false; // the line before was a heading with only our name: the next one is about us
  for (const line of lines) {
    const { leads } = line;
    const part = refusedBy(line);
    const start = line.text.slice(0, 120);
    const refused = part || TURNED_DOWN.test(start);
    for (const name of leads)
      if (name === US && part) (part.sure ? against : doubts).add(`${part.title}: ${line.text}`.slice(0, 300));
      else if (name === US && (refused || DOUBT.test(start))) doubts.add(line.text.slice(0, 300));
      else (refused ? no : yes).add(name);
    if (under && !(line.item && (line.depth > under.depth || (under.numbered && !line.numbered)))) under = null;
    if (/^sources?\s*:/i.test(line.text)) continue;
    const ourLine = (leads.length === 1 && leads[0] === US) || (headed && line.level === null && !leads.length);
    headed = line.level !== null && leads.length === 1 && leads[0] === US;
    let ours = false; // the sentence before was about us and nobody else
    for (const s of sentences(line.text).map((x) => x.trim())) {
      const names = namesIn(s);
      ours = names.length ? names.length === 1 && names[0] === US : ourLine || (ours && CARRIES_ON.test(s));
      const picks = picksIn(s);
      for (const name of picks.yes) yes.add(name);
      for (const name of picks.no) no.add(name);
      if (picks.unsure.includes(US)) doubts.add(s.slice(0, 300));
      if (picks.no.includes(US)) against.add(s.slice(0, 300));
      // Our name on its own, or "(SimpleScheduleAI)" as a source tag, says nothing about us.
      if (
        !/^(\([^)]*\)|simple ?schedule ?ai)\W*$/i.test(s) &&
        claims.length < 12 &&
        (under || ours || names.includes(US))
      )
        claims.push({
          text: s.slice(0, 300),
          wrong: NEGATED.test(s) ? [] : WRONG.filter((w) => w.re.test(s)).map((w) => w.key),
        });
    }
    if (leads.includes(US)) under = line;
  }
  // Listed as a choice and turned down in the same answer is unclear; only turned down is a plain no.
  const unsure = yes.has(US) ? [...doubts, ...against] : against.size ? [] : [...doubts];
  const recommended = [...yes].filter((name) => (name === US ? !unsure.length : !no.has(name))).sort();
  return { mentioned: namesIn(lines.map((l) => l.text).join('\n')), recommended, unsure, claims };
}

// Puts the founder's yes and no on the unclear sentences. picks: claimKey(sentence) -> 'yes' | 'no'.
export function settle(run, picks = {}) {
  if (!run.unsure?.length) return run;
  const open = run.unsure.filter((text) => !picks[claimKey(text)]);
  if (run.unsure.some((text) => picks[claimKey(text)] === 'yes'))
    return { ...run, recommended: [...run.recommended, US], unsure: [] };
  return { ...run, unsure: open };
}

// ---------------------------------------------------------------- one run

// chat: 'temporary' (memory off) or 'normal' (his own account, with memory).
// service: asked through DataForSEO, which answers for the United States and knows nobody.
export function makeRun({ kept, questionId, assistant, chat = 'temporary', service = false, today, id }) {
  const q = questionOf(questionId);
  const personal = chat === 'normal';
  const kind = q.kind === 'diagnostic' ? 'diagnostic' : personal ? 'personalized' : 'neutral';
  const { mentioned, recommended, unsure, claims } = readAnswer(kept.text);
  return {
    id,
    date: today,
    assistant,
    model: kept.model,
    location: service ? 'United States' : null, // no assistant says which place it answered for
    memory: personal ? 'on' : 'off',
    searchMode: kept.searchMode ?? null,
    questionId,
    question: q.text,
    kind,
    status: 'ok',
    searches: kept.searches,
    retrieved: kept.retrieved,
    cited: kept.cited,
    mentioned,
    recommended,
    unsure,
    claims,
    // Our name in the FIRST search, before any result could have shown it: the chat may know the
    // founder. The Claude runs and the service have no memory at all, so it says nothing there.
    setAside:
      assistant !== 'claude' && !service && kind === 'neutral' && namesIn(kept.searches?.[0] ?? '').includes(US),
  };
}

export const failedRun = ({ questionId, assistant, today, id, reason }) => ({
  id,
  date: today,
  assistant,
  questionId,
  question: questionOf(questionId).text,
  kind: questionOf(questionId).kind,
  status: 'failed',
  reason,
});

// ---------------------------------------------------------------- counting

const isOk = (r) => r.status === 'ok';
// The runs a question is judged by: neutral ones, or a vendor question's own kind.
const counts = (r) => isOk(r) && !r.setAside && r.kind === questionOf(r.questionId)?.kind;
const share = (runs, value) => {
  const known = runs.map(value).filter((v) => v !== null);
  return { yes: known.filter(Boolean).length, of: known.length };
};
const measures = (runs) => ({
  found: share(runs, (r) => (r.retrieved ? hasUs(r.retrieved) : null)),
  linked: share(runs, (r) => (r.cited ? hasUs(r.cited) : null)),
  named: share(runs, (r) => r.mentioned.includes(US)),
  // Unclear until the founder settles it: neither a yes nor a miss.
  recommended: share(runs, (r) => (r.recommended.includes(US) ? true : r.unsure?.length ? null : false)),
});

export function tally(runs, { assistant, questionId }) {
  const all = runs.filter((r) => r.assistant === assistant && r.questionId === questionId);
  const used = all.filter(counts);
  return {
    ...measures(used),
    finished: used.length,
    failed: all.filter((r) => r.status === 'failed').length,
    personal: all.filter((r) => isOk(r) && r.kind === 'personalized').length,
    setAside: all.filter((r) => isOk(r) && r.setAside).length,
  };
}

// 'up', 'down' or null (too small to read). Five runs: a move of four. Three runs: a move of two that
// held for two months. One run: never.
export function changeOf(assistant, cur, prev, before = null) {
  const runs = assistantOf(assistant)?.runs ?? 0;
  const enough = (c) => c && c.of >= runs;
  const way = (d, need) => (d >= need ? 'up' : d <= -need ? 'down' : null);
  if (runs >= 5) return enough(cur) && enough(prev) ? way(cur.yes - prev.yes, 4) : null;
  if (runs < 3 || ![cur, prev, before].every(enough)) return null;
  const now = way(cur.yes - before.yes, 2);
  return now && now === way(prev.yes - before.yes, 2) ? now : null;
}

// ---------------------------------------------------------------- what they looked up

const FILLER = new Set('a an and are best can do does for how in is of on or the to vs what which who with'.split(' '));
const searchWords = (s) =>
  new Set(
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .split(' ')
      .filter((w) => w && !FILLER.has(w) && !/^20\d\d$/.test(w))
      .map((w) => (w.length > 3 ? w.replace(/s$/, '') : w))
  );
const alike = (a, b) => {
  const both = [...a].filter((w) => b.has(w)).length;
  return both / (a.size + b.size - both || 1) >= 0.6;
};

// Searches that say the same thing, as one group: {label, runs, state}. before: last month's runs, or
// null when there is no earlier month to compare with.
export function searchGroups(runs, before) {
  const groups = [];
  const put = (list, field) => {
    for (const r of list)
      for (const s of r.searches ?? []) {
        const w = searchWords(s);
        let g = groups.find((x) => alike(x.words, w));
        if (!g) groups.push((g = { label: s, words: w, now: new Set(), then: new Set() }));
        g[field].add(r.id);
      }
  };
  put(runs, 'now');
  put(before ?? [], 'then');
  return groups
    .map((g) => ({
      label: g.label,
      runs: g.now.size,
      state: before === null ? null : !g.now.size ? 'gone' : g.then.size ? 'again' : 'new',
    }))
    .sort((a, b) => b.runs - a.runs);
}

// The pages in one list of runs, each counted once per run: [{url, page, found, linked}].
function pagesIn(runs) {
  const pages = new Map();
  const add = (url, field) => {
    if (!pages.has(url)) pages.set(url, { url, page: ourPage(url), found: 0, linked: 0 });
    pages.get(url)[field] += 1;
  };
  for (const r of runs) {
    for (const u of new Set(r.retrieved ?? [])) add(u, 'found');
    for (const u of new Set(r.cited ?? [])) add(u, 'linked');
  }
  return [...pages.values()].sort((a, b) => b.linked - a.linked || b.found - a.found || a.url.localeCompare(b.url));
}

// ---------------------------------------------------------------- the one suggestion

const NEED = 5; // finished Claude runs of a question before it can lead to a change
const NOTHING = 'Nothing worth doing this month.';

// Questions where one assistant puts us forward in most of its answers and another in none of a full set.
// It is told, never turned into a page change: the same pages gave both results, so the cause is unknown.
// Gemini gives one answer to a question, too few to start or end a gap, so it is only shown beside.
export function gapsOf(runs) {
  const out = [];
  for (const q of QUESTIONS.filter((x) => x.kind === 'neutral')) {
    const all = ASSISTANTS.map((x) => {
      const own = runs.filter((r) => r.assistant === x.key && r.questionId === q.key && counts(r));
      const c = measures(own).recommended;
      return { label: x.label, ...c, full: x.runs >= 3 && c.of >= x.runs };
    }).filter((x) => x.of);
    if (!all.some((x) => x.full && x.yes > x.of / 2) || !all.some((x) => x.full && !x.yes)) continue;
    const said = all.map(
      (x, i) => `${x.label} ${i ? '' : 'recommended us '}in ${x.yes} of ${x.of}${i ? '' : ' answers'}`
    );
    out.push({
      questionId: q.key,
      question: q.text,
      text: `For "${q.text}", ${said.slice(0, -1).join(', ')} and ${said.at(-1)}. Why is not known. Compare the pages each one linked to before you change anything.`,
    });
  }
  return out;
}

// Led by the Claude runs: they are the one set with enough answers to read in a single month. What the
// other assistants did is said beside it. Four different things can be wrong, and each needs a different
// answer: our page came up and was not used; it was used and we were not recommended; it never came up;
// or something wrong is said about us (the corrections, below). What was not shown is never a miss.
// live: the pages that exist. holds: page -> the day its measuring ends.
export function suggestionOf({ runs, live, holds = new Map() }) {
  const none = (why) => ({ page: null, why });
  const gaps = gapsOf(runs);
  const found = [];
  let ready = 0;
  let blind = 0;
  let waiting = 0;
  for (const q of QUESTIONS.filter((x) => x.kind === 'neutral')) {
    const of = (assistant) => runs.filter((r) => r.assistant === assistant && r.questionId === q.key && counts(r));
    const used = of('claude');
    if (used.length < NEED) continue;
    ready += 1;
    // The assistants disagree about us here: find out why before any page change.
    if (gaps.some((g) => g.questionId === q.key)) continue;
    const m = measures(used);
    if (q.choice && m.recommended.yes >= 3) continue; // already winning
    const all = pagesIn(used);
    const ours = all.filter((p) => p.page && live.has(p.page));
    const rival = all.find((p) => !p.page && p.linked > 0 && !namedListing(p.url)) ?? null;
    const instead = rival ? ` Instead it linked to ${rival.url} in ${plural(rival.linked, 'answer', 'answers')}.` : '';
    // The same measure for the others: shown beside, never added.
    const beside = (key, verb) =>
      ASSISTANTS.filter((x) => x.byHand)
        .map((x) => [x.label, measures(of(x.key))[key]])
        .filter(([, c]) => c.of)
        .map(([label, c]) => ` ${label} ${verb} in ${c.yes} of ${plural(c.of, 'answer', 'answers')}.`)
        .join('');
    const add = ({ rank, page, measure, verb, finding, hypothesis, todo, goal }) =>
      found.push({
        rank,
        page,
        questionId: q.key,
        question: q.text,
        size: 'big',
        rival: rival?.url ?? null,
        finding: finding + beside(measure, verb),
        hypothesis: `Hypothesis: ${hypothesis}`,
        todo: rival
          ? `Open ${rival.url} beside ours and note what it gives a buyer that ours does not: prices, pictures of the product, how a step is done, or what work stays with the manager. Add the one missing thing we can prove. ${todo}`
          : todo,
        test: `Next month's check: Claude ${goal} in at least 4 of 5 answers. A real enquiry matters more than that.`,
      });
    const seen = m.found.of >= NEED;
    const shown = m.linked.of >= NEED;
    if (!shown || !seen) blind += 1;
    const unused = ours.find((p) => p.found >= 3 && p.linked === 0);
    if (shown && unused && !m.linked.yes)
      add({
        rank: unused.found + 20,
        page: unused.page,
        measure: 'linked',
        verb: 'linked to us',
        finding: `For "${q.text}", Claude found ${unused.page} in ${unused.found} of ${used.length} answers and linked to it in none.${instead}`,
        hypothesis:
          'the page comes up, but the plain answer to this question is not near the top, or has no source beside it.',
        todo: `Answer "${q.text}" in two or three plain sentences near the top of the page, with the source beside each fact.`,
        goal: 'links to the page',
      });
    else if (shown && q.choice && m.linked.yes >= 3) {
      if (m.recommended.of < NEED) waiting += 1;
      else if (!m.recommended.yes) {
        const picked = namesCount(used)
          .filter((x) => x.recommended)
          .slice(0, 3)
          .map((x) => `${x.name} (${x.recommended})`);
        add({
          rank: m.linked.yes + 10,
          page: ours.find((p) => p.linked)?.page ?? q.page,
          measure: 'recommended',
          verb: 'recommended us',
          finding: `For "${q.text}", Claude linked to us in ${m.linked.yes} of ${m.linked.of} answers and recommended us in none.${
            picked.length ? ` It recommended ${picked.join(', ')}.` : ''
          }`,
          hypothesis: 'the page is used for facts, but does not say plainly who we are for and what we do for them.',
          todo: 'Say near the top which hospital we suit, what we do, and what stays with the manager, with proof for each.',
          goal: 'recommends us',
        });
      }
    } else if (seen && shown && !m.found.yes && !m.linked.yes && live.has(q.page))
      add({
        rank: 0,
        page: q.page,
        measure: 'found',
        verb: 'found our site',
        finding: `For "${q.text}", our site came up in none of ${used.length} answers.${instead}`,
        hypothesis: 'our page on this does not use the words Claude searches with.',
        todo: `Check that the page answers "${q.text}" directly, in the words Claude searched with: ${searchGroups(
          used,
          null
        )
          .slice(0, 3)
          .map((g) => `"${g.label}"`)
          .join(', ')}.`,
        goal: 'finds our site',
      });
  }
  if (!ready) return none('Needs five finished Claude answers to at least one question first.');
  if (!found.length && waiting) return none('Say yes or no to the unclear answers below first.');
  if (!found.length && blind)
    return none('Claude did not show which pages it used in enough answers, so there is nothing to go on yet.');
  if (!found.length && gaps.length)
    return none(
      'No page change to make yet. The assistants disagree about us, so look at that first: it is just below.'
    );
  if (!found.length) return none(NOTHING);
  found.sort((a, b) => b.rank - a.rank);
  const free = found.find((f) => !holds.has(f.page));
  if (!free)
    return none(
      `Nothing to change this month. ${found[0].finding} But ${found[0].page} is still being measured, so leave it for now.`
    );
  return { ...free, rank: undefined };
}

// The accepted suggestions as rows of the plan, after the plan's own, so the week's one big and one
// small change pick them up with every hold applied. A page the plan already has work for is left out.
export function withAuditRows(plan, rows = []) {
  if (!plan) return plan;
  const mine = rows.filter((r) => r?.page);
  // A suggestion with its own open row in the plan file keeps that row's place. added: the founder added it.
  const improve = (plan.improve ?? []).map((r) =>
    !r.done && mine.some((x) => x.page === r.page) ? { ...r, added: true } : r
  );
  // One ticked done in the plan file since he added it is finished, so it does not come back.
  const covered = (x) => improve.some((r) => r.page === x.page && (!r.done || (r.doneDate && r.doneDate >= x.on)));
  const extra = mine
    .filter((r) => !covered(r))
    .map((r) => ({
      page: r.page,
      search: '',
      todo: r.todo,
      size: r.size,
      done: false,
      measured: r.finding,
      fromAudit: true,
    }));
  return { ...plan, improve: [...improve, ...extra] };
}

// ---------------------------------------------------------------- wrong claims

export const claimKey = (text) =>
  `said:${text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)}`;

// statuses: key -> {status: 'wrong' | 'not-wrong' | 'fixed', on}. A fixed claim comes back when a later
// run repeats it; one marked not wrong stays away.
export function correctionsOf(runs, statuses = {}) {
  const found = new Map();
  for (const r of runs.filter(isOk))
    for (const c of r.claims) {
      const own = claimKey(c.text);
      for (const key of c.wrong.length ? c.wrong : [own]) {
        const s = statuses[key];
        if (!c.wrong.length && !s) continue; // nobody has called it wrong
        if (s?.status === 'not-wrong' || (s?.status === 'fixed' && r.date <= s.on)) continue;
        if (!found.has(key))
          found.set(key, {
            key,
            text: c.text,
            why: WRONG_BY_KEY.get(key)?.why ?? 'You marked this as wrong.',
            answers: 0,
            assistants: new Set(),
            about: new Set(), // pages about us: where a wrong claim usually comes from
            other: new Set(),
            lastSeen: r.date,
          });
        const f = found.get(key);
        f.answers += 1;
        f.assistants.add(assistantOf(r.assistant).label);
        for (const u of r.cited ?? []) (ourPage(u) !== null || namedListing(u) ? f.about : f.other).add(u);
        if (r.date > f.lastSeen) f.lastSeen = r.date;
      }
    }
  return [...found.values()]
    .map(({ about, other, ...f }) => ({
      ...f,
      assistants: [...f.assistants],
      pages: [...(about.size ? about : other)].slice(0, 5),
    }))
    .sort((a, b) => b.answers - a.answers);
}
// A listing page about us on another site: the usual place a wrong claim comes from.
const namedListing = (url) => /simple-?schedule/i.test(url);

// ---------------------------------------------------------------- the whole view

// runs: this month's. earlier: [{month, runs}], newest first. allRuns: every month's, for corrections.
// statuses and picks: what the founder decided about claims and unclear sentences.
export function auditView({
  month,
  runs: raw,
  earlier: rawEarlier = [],
  allRuns = raw,
  statuses = {},
  picks = {},
  live = new Set(),
  holds = new Map(),
  choice = null,
}) {
  const settled = (list) => list.map((r) => settle(r, picks));
  const runs = settled(raw);
  const [last = null, before = null] = rawEarlier.map((e) => ({ ...e, runs: settled(e.runs) }));
  const neutral = (list) => list.filter((r) => r.kind === 'neutral' && counts(r));
  const assistants = ASSISTANTS.map((a) => {
    const mine = runs.filter((r) => r.assistant === a.key);
    const used = neutral(mine);
    const then = last ? neutral(last.runs.filter((r) => r.assistant === a.key)) : null;
    const pages = pagesIn(used);
    return {
      key: a.key,
      label: a.label,
      byHand: a.byHand,
      perQuestion: a.runs,
      answers: {
        finished: mine.filter(counts).length,
        target: a.runs * questionsFor(a).length,
        failed: mine.filter((r) => r.status === 'failed').length,
        personal: mine.filter((r) => isOk(r) && r.kind === 'personalized').length,
        setAside: mine.filter((r) => isOk(r) && r.setAside).length,
      },
      totals: { ...measures(used), answers: used.length },
      questions: questionsFor(a).map((q) => {
        const t = tally(runs, { assistant: a.key, questionId: q.key });
        const p = last && tally(last.runs, { assistant: a.key, questionId: q.key });
        const b = before && tally(before.runs, { assistant: a.key, questionId: q.key });
        const own = mine.filter((r) => r.questionId === q.key && counts(r));
        const change = {};
        for (const m of ['found', 'linked', 'named', 'recommended']) {
          const c = changeOf(a.key, t[m], p?.[m], b?.[m]);
          if (c) change[m] = c;
        }
        return {
          key: q.key,
          text: q.text,
          kind: q.kind,
          ...t,
          unclear: own.filter((r) => r.unsure?.length).length,
          change,
          searches: searchGroups(own, null).map(({ label, runs: k }) => ({ label, runs: k })),
          pages: pagesIn(own).slice(0, 12),
          names: namesCount(own),
          runs: mine
            .filter((r) => r.questionId === q.key && isOk(r))
            .map(({ id, date, model, kind }) => ({ id, date, model, kind })),
        };
      }),
      searches: searchGroups(used, then),
      foundNotLinked: pages.filter((p) => p.page && p.found > 0 && p.linked === 0),
    };
  });
  const said = new Map();
  for (const r of runs.filter(isOk))
    for (const c of r.claims) {
      const key = claimKey(c.text);
      if (!c.wrong.length && !statuses[key] && !said.has(key))
        said.set(key, { key, text: c.text, assistant: assistantOf(r.assistant).label });
    }
  const corrections = correctionsOf(allRuns, statuses);
  const suggestion = choice ?? suggestionOf({ runs, live, holds });
  if (!suggestion.page && corrections.length)
    suggestion.why += ` There ${corrections.length === 1 ? 'is a wrong claim' : 'are wrong claims'} about us below: correct that first.`;
  return {
    month,
    comparedWith: last?.month ?? null,
    assistants,
    suggestion,
    gaps: gapsOf(runs),
    unclear: unclearIn(runs),
    corrections,
    saidAboutUs: [...said.values()],
  };
}

// The sentences still waiting for a yes or no, each once.
function unclearIn(runs) {
  const out = new Map();
  for (const r of runs.filter(counts))
    for (const text of r.unsure ?? []) {
      const key = claimKey(text);
      const x = out.get(key) ?? { key, text, question: r.question, answers: 0, assistants: [] };
      const label = assistantOf(r.assistant).label;
      x.answers += 1;
      if (!x.assistants.includes(label)) x.assistants.push(label);
      out.set(key, x);
    }
  return [...out.values()];
}

function namesCount(runs) {
  const out = new Map();
  for (const r of runs)
    for (const name of r.mentioned) {
      const x = out.get(name) ?? { name, named: 0, recommended: 0 };
      x.named += 1;
      if (r.recommended.includes(name)) x.recommended += 1;
      out.set(name, x);
    }
  return [...out.values()].sort((a, b) => b.recommended - a.recommended || b.named - a.named);
}
