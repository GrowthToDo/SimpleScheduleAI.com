// The cleaner of the monthly AI search check. It turns one answer (pasted from ChatGPT or Gemini, or
// the output of a Claude run, or a reply of DataForSEO) into five fields and forgets the rest:
//
//   {model, searches, retrieved, cited, text}
//
// Everything is an allow-list: the code reads the few places those fields live in and never copies an
// object whole. So headers, tokens, cookies, chat ids, other questions and hidden reasoning are not
// filtered out, they are never picked up. What is picked up is cleaned again: a page address keeps only
// its site and path, and text loses anything shaped like a token, a key or an email address.
//
// `text` (the answer) is for reading names and claims in memory; the caller does not store it.
// A field the app did not show is null ("not available"), which is never the same as none.
//
//   cleanPaste(text, {question})   a paste; throws an error with `pasteError` and a fixed sentence
//   readClaudeStream(out)          a Claude run's stream-json output, or null when it is not an answer
//   readService(reply, assistant)  a DataForSEO reply for ChatGPT or Gemini, or null when it is no answer
//   cleanUrl(u), cleanText(s)      one address, one piece of text
//
// Errors carry fixed sentences only: nothing from the paste is ever repeated in one.

const MAX_LIST = 200;
const MAX_ANSWER = 60000;

const pasteError = (message) => Object.assign(new Error(message), { pasteError: true });
const MESSAGE = {
  empty: 'Paste the answer first.',
  secrets:
    'That paste holds sign-in details, so nothing was kept. Copy only the answer, or only the Response tab, and paste again.',
  recording: 'That is a recording of the whole page, with sign-in details in it, so nothing was kept.',
  unknown: 'The desk does not recognise that data, so nothing was kept. Copy the answer from the page instead.',
  other:
    'That chat is about a different question, so nothing was kept. Pick the right question, or paste its own chat.',
  noAnswer: 'There is no finished answer in that paste, so nothing was kept.',
};

// ---------------------------------------------------------------- one address, one text

// The assistants' own addresses: links to chats and accounts, never a source.
const OWN_HOSTS =
  /(^|\.)(chatgpt\.com|openai\.com|oaiusercontent\.com|claude\.ai|gemini\.google\.com|accounts\.google\.com|gstatic\.com|googleusercontent\.com)$/;

const mixed = (s) => /[a-z]/i.test(s) && /\d/.test(s);
// A piece of a path that looks like a token: one long unbroken run of letters and digits.
const tokenish = (s) => /^eyJ/.test(s) || s.split(/[-_.~]/).some((p) => p.length >= 20 && mixed(p));

export function cleanUrl(value) {
  let u;
  try {
    u = new URL(String(value ?? '').trim());
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  let host = u.hostname.toLowerCase().replace(/\.$/, '');
  if (/^(www\.)?google\.[a-z.]+$/.test(host) && u.pathname === '/url') {
    const to = u.searchParams.get('q') ?? u.searchParams.get('url');
    return to && !/google\.[a-z.]+\/url/.test(to) ? cleanUrl(to) : null;
  }
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z][a-z0-9-]+$/.test(host) || OWN_HOSTS.test(host)) return null;
  if (/\.(local|localhost|internal|test)$/.test(host)) return null;
  host = host.replace(/^www\./, '');
  const kept = [];
  for (const part of u.pathname.split('/').filter(Boolean)) {
    if (tokenish(part)) break;
    kept.push(part);
  }
  return [host, ...kept].join('/').slice(0, 300);
}

const SECRETS = [
  /\beyJ[\w-]{6,}(?:\.[\w-]+){0,4}/g,
  /\bBearer\s+\S+/gi,
  /\b(?:sk|pk|rk|sess|ghp|gho|xox[abp]|AIza)[-_]?[A-Za-z0-9_-]{16,}/g,
  /[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi,
];

export function cleanText(value, max = MAX_ANSWER) {
  let s = String(value ?? '')
    .replace(/\uE200[^\uE201]*\uE201/g, '') // ChatGPT's own citation marks
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B-\u001F\uE000-\uF8FF]/g, '');
  for (const re of SECRETS) s = s.replace(re, '[removed]');
  s = s.replace(/\b[A-Za-z0-9_+/=]{28,}\b/g, (t) => (mixed(t) ? '[removed]' : t));
  return s.trim().slice(0, max);
}

const unique = (list) => [...new Set(list.filter(Boolean))].slice(0, MAX_LIST);
const cleanSearches = (list) => unique(list.map((s) => cleanText(s, 200).replace(/\s+/g, ' ')));
const cleanUrls = (list) => unique(list.map(cleanUrl));

const LINK = /https?:\/\/[^\s<>"'`\])}]+/g;
const linksIn = (text) => String(text).match(LINK) ?? [];

// ---------------------------------------------------------------- one ChatGPT message

const listOf = (v) => (Array.isArray(v) ? v : []);
const str = (v) => (typeof v === 'string' ? v : '');

// The words of a question, to tell whether a chat asked this one.
const words = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const partsText = (m) =>
  listOf(m?.content?.parts)
    .filter((p) => typeof p === 'string')
    .join('\n');

// What one message shows, from the named places only.
function readMessage(m, into) {
  const role = m?.author?.role;
  if (role !== 'assistant' && role !== 'tool') return;
  const meta = m.metadata ?? {};
  if (str(meta.model_slug)) into.model = cleanText(meta.model_slug, 60);
  for (const q of listOf(meta.search_queries)) into.searches.push(str(q) || str(q?.q));
  for (const q of listOf(meta.search_model_queries?.queries)) into.searches.push(str(q));
  for (const g of listOf(meta.search_result_groups))
    for (const e of listOf(g?.entries)) into.retrieved.push(str(e?.url));
  for (const r of listOf(meta.content_references)) {
    into.cited.push(str(r?.url));
    for (const e of [...listOf(r?.items), ...listOf(r?.sources)]) into.cited.push(str(e?.url));
  }
  for (const c of listOf(meta.citations)) into.cited.push(str(c?.metadata?.url));
  if (role !== 'assistant' || m?.content?.content_type !== 'text') return;
  if (m.channel && m.channel !== 'final') return; // working notes, not the answer
  if (m.recipient && m.recipient !== 'all') return; // a message to a tool
  into.text.push(partsText(m));
}

// The messages that answer `question`: from the last time it was asked to the next question.
function turnOf(messages, question) {
  const asked = messages.map((m, i) => (m?.author?.role === 'user' ? i : -1)).filter((i) => i >= 0);
  if (!asked.length) return messages;
  const at = asked.filter((i) => words(partsText(messages[i])) === words(question)).at(-1);
  if (at === undefined) throw pasteError(MESSAGE.other);
  return messages.slice(at + 1, asked.find((i) => i > at) ?? messages.length);
}

function fromMessages(messages, question) {
  const got = { model: null, searches: [], retrieved: [], cited: [], text: [] };
  for (const m of turnOf(messages, question)) readMessage(m, got);
  const raw = got.text.filter(Boolean).join('\n\n');
  if (!raw.trim()) throw pasteError(MESSAGE.noAnswer);
  const cited = cleanUrls([...got.cited, ...linksIn(raw)]);
  const searches = cleanSearches(got.searches);
  const retrieved = cleanUrls(got.retrieved);
  return {
    model: got.model,
    // The app shows these only when it searched; none shown is "not available", not "none".
    searches: searches.length ? searches : null,
    retrieved: retrieved.length ? retrieved : null,
    cited: cited.length || retrieved.length ? cited : null,
    text: cleanText(raw),
  };
}

// The chat's messages in order: from the message it ends on, back up through the parents.
function chatMessages(chat) {
  const out = [];
  const seen = new Set();
  let id = chat.current_node;
  while (id && !seen.has(id) && Object.hasOwn(chat.mapping, id)) {
    seen.add(id);
    const node = chat.mapping[id];
    if (node?.message) out.unshift(node.message);
    id = node?.parent;
  }
  return out;
}

// ---------------------------------------------------------------- a live answer stream

// The places in a message a stream may fill. Anything else it sends is not read.
const FILLABLE =
  /^\/message\/(content\/(parts(\/\d+)?|content_type)|channel|recipient|metadata\/(model_slug|search_queries|search_model_queries|search_result_groups|content_references|citations)(\/.*)?)$/;
const NEVER = new Set(['__proto__', 'constructor', 'prototype']);

function applyDelta(root, path, op, value) {
  if (!FILLABLE.test(path)) return;
  const keys = path.split('/').slice(1);
  if (keys.some((k) => NEVER.has(k))) return;
  let at = root;
  for (const k of keys.slice(0, -1)) {
    if (at === null || typeof at !== 'object') return;
    at[k] ??= {};
    at = at[k];
  }
  const last = keys.at(-1);
  if (at === null || typeof at !== 'object') return;
  if (op === 'append' && typeof at[last] === 'string') at[last] += str(value);
  else if (op === 'append' && Array.isArray(at[last])) at[last].push(...(Array.isArray(value) ? value : [value]));
  else if (op !== 'remove') at[last] = value;
}

function streamMessages(text) {
  const out = [];
  let cur = null;
  let path = '';
  let op = 'add';
  const start = (message) => {
    const same = message.id ? out.findIndex((x) => x.message.id === message.id) : -1;
    cur = { message };
    if (same >= 0) out[same] = cur;
    else out.push(cur);
  };
  for (const row of text.split(/\r?\n/)) {
    if (!row.startsWith('data:')) continue;
    let e;
    try {
      e = JSON.parse(row.slice(5));
    } catch {
      continue; // [DONE], or a line cut short
    }
    if (e === null || typeof e !== 'object' || Array.isArray(e)) continue;
    if (e.type === 'input_message' && e.input_message) start(e.input_message);
    else if (e.message?.author) start(e.message);
    else if (e.v?.message?.author) {
      start(e.v.message);
      path = '';
      op = 'add';
    } else if ('v' in e && cur) {
      path = str(e.p) || path;
      op = str(e.o) || op;
      if (op === 'patch') for (const d of listOf(e.v)) applyDelta(cur, str(d?.p), str(d?.o), d?.v);
      else applyDelta(cur, path, op, e.v);
    }
  }
  return out.map((x) => x.message);
}

// ---------------------------------------------------------------- a paste

const HEADER_LINE = /^\s*['"]?(authorization|cookie|set-cookie|openai-sentinel[\w-]*|x-csrf[\w-]*)['"]?\s*:/im;

export function cleanPaste(input, { question } = {}) {
  const text = String(input ?? '').trim();
  if (!text) throw pasteError(MESSAGE.empty);
  if (/^(curl|fetch)\b/i.test(text)) throw pasteError(MESSAGE.secrets);

  if (/^[[{]/.test(text) && !/^\[[^\]"{}]*\]\(/.test(text)) {
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      throw pasteError(MESSAGE.unknown);
    }
    if (data?.log?.entries) throw pasteError(MESSAGE.recording);
    if (!data?.mapping || typeof data.mapping !== 'object') throw pasteError(MESSAGE.unknown);
    return fromMessages(chatMessages(data), question);
  }
  if (/^(data|event):/m.test(text) && /^data:/m.test(text)) return fromMessages(streamMessages(text), question);
  if (HEADER_LINE.test(text)) throw pasteError(MESSAGE.secrets);
  if (text.startsWith(")]}'")) throw pasteError(MESSAGE.unknown);

  const cited = cleanUrls(linksIn(text));
  return {
    model: null,
    searches: null,
    retrieved: null,
    cited: cited.length ? cited : null,
    text: cleanText(text),
  };
}

// ---------------------------------------------------------------- a Claude run

export function readClaudeStream(out) {
  const searches = [];
  const retrieved = [];
  const asked = new Set();
  let answered = 0;
  let shown = 0; // searches that worked and listed the pages they found
  let searchMode = null;
  let model = null;
  let result = null;
  for (const row of String(out ?? '').split('\n')) {
    let e;
    try {
      e = JSON.parse(row);
    } catch {
      continue;
    }
    if (e?.type === 'system' && e.subtype === 'init') model = cleanText(e.model, 60) || null;
    else if (e?.type === 'result') result = e;
    else if (e?.type === 'assistant') {
      for (const b of listOf(e.message?.content))
        if (b?.type === 'tool_use' && b.name === 'WebSearch') {
          asked.add(b.id);
          searches.push(str(b.input?.query));
          searchMode ??= cleanText(b.input?.mode, 20) || null;
        }
    } else if (e?.type === 'user') {
      const worked = listOf(e.message?.content).filter(
        (b) => b?.type === 'tool_result' && asked.has(b.tool_use_id) && !b.is_error
      ).length;
      answered += worked;
      const lists = listOf(e.tool_use_result?.results).filter((r) => Array.isArray(r?.content));
      if (worked && lists.length && lists.every((r) => r.content.every((p) => str(p?.url)))) shown += 1;
      for (const r of lists) for (const p of r.content) retrieved.push(str(p?.url));
    }
  }
  if (!result || result.is_error || !str(result.result).trim()) return null;
  // No search, or every search failed: Claude answered from memory, which is not the test.
  if (!answered) return null;
  return {
    model,
    searchMode, // which way it searched: the results change a great deal with it
    searches: cleanSearches(searches),
    // One search that hid its pages is enough: our page may have been among them.
    retrieved: shown === answered ? cleanUrls(retrieved) : null,
    cited: cleanUrls(linksIn(result.result)),
    text: cleanText(result.result),
  };
}

// ---------------------------------------------------------------- a DataForSEO reply

// The answer as the app shows it, less what nobody says in it: pictures and their captions, a source tag
// (a link whose words are only an address), the follow up buttons under a Gemini answer, and the
// backslashes that keep a dollar sign plain.
const PICTURE = /!\[[^\]]*\]\([^)]*\)/g;
const SOURCE_TAG = /\(?\[(?:[a-z0-9-]+\.)+[a-z]{2,}\]\([^)]*\)\)?/gi;
const BUTTON = /^.+ -> .+$/gm;

export function readService(reply, assistant) {
  const task = reply?.tasks?.[0];
  const r = task?.status_code === 20000 ? task.result?.[0] : null;
  const raw = str(r?.markdown).replace(PICTURE, '');
  if (!raw.trim()) return null;
  const words = raw.replace(SOURCE_TAG, '').replace(/\\([$:~.()#+!|>-])/g, '$1');
  const searches = cleanSearches(listOf(r.fan_out_queries).map(str));
  const retrieved = cleanUrls(listOf(r.search_results).map((x) => str(x?.url)));
  return {
    model: cleanText(r.model, 60) || null,
    // Gemini never shows these two, and ChatGPT only when it searched: "not available", not "none".
    searches: searches.length ? searches : null,
    retrieved: retrieved.length ? retrieved : null,
    // The whole answer came back, so no link in it means none.
    cited: cleanUrls([...listOf(r.sources).map((x) => str(x?.url)), ...linksIn(raw)]),
    text: cleanText(assistant === 'gemini' ? words.replace(BUTTON, '') : words),
  };
}
