import { test } from 'node:test';
import assert from 'node:assert/strict';

// The monthly AI search check: what is kept from a pasted answer, and what never is. Every address,
// name and token here is invented.

const c = await import('../lib/ai-audit-clean.mjs');

const Q = 'Who can build the nurse schedule for a 25 bed hospital?';
const TOKEN = 'eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJpbnZlbnRlZCJ9.c2lnbmF0dXJlLWludmVudGVk';
const KEY = 'sess-Zx81kLmQ09aBcD47eFgH22iJ';

const msg = (role, over = {}) => ({
  author: { role },
  content: { content_type: 'text', parts: [''] },
  metadata: {},
  recipient: 'all',
  ...over,
});
// A saved chat in the shape ChatGPT's own page loads: messages in a tree, the last one named.
const chat = (messages, extra = {}) => {
  const mapping = { root: { id: 'root', parent: null, message: null } };
  let parent = 'root';
  messages.forEach((m, i) => {
    mapping[`n${i}`] = { id: `n${i}`, parent, message: m };
    parent = `n${i}`;
  });
  return { title: 'Private title', mapping, current_node: parent, ...extra };
};
const user = (text) => msg('user', { content: { content_type: 'text', parts: [text] } });
const answer = (text, metadata = {}) =>
  msg('assistant', { content: { content_type: 'text', parts: [text] }, channel: 'final', metadata });

const SEARCHED = {
  model_slug: 'gpt-invented',
  search_queries: [{ type: 'search', q: 'outsourced nurse scheduling' }],
  search_result_groups: [
    {
      entries: [
        { url: `https://www.rival.example/guide?utm_source=chatgpt.com&token=${KEY}#top`, title: 'x' },
        { url: 'https://simplescheduleai.com/pricing/' },
      ],
    },
  ],
  content_references: [{ type: 'grouped_webpages', items: [{ url: 'https://rival.example/guide?ref=1' }] }],
};

// ---------------------------------------------------------------- addresses

test('a page address keeps only the site and the path', () => {
  assert.equal(
    c.cleanUrl('https://user:pw@www.Rival.example:8443/Guide/?utm_source=x&session=abc#part'),
    'rival.example/Guide'
  );
  assert.equal(c.cleanUrl('https://rival.example/'), 'rival.example');
  assert.equal(
    c.cleanUrl('https://www.google.com/url?q=https%3A%2F%2Frival.example%2Fa%3Fx%3D1&sa=D'),
    'rival.example/a',
    'a Google redirect link becomes the page it leads to'
  );
});

test('an address that is not a public page is dropped', () => {
  for (const u of [
    'http://localhost:8766/api/ask',
    'http://192.168.1.4/x',
    'https://chatgpt.com/c/1234',
    'https://accounts.google.com/signin',
    'javascript:alert(1)',
    'file:///etc/passwd',
    'not an address',
    '',
    null,
  ])
    assert.equal(c.cleanUrl(u), null, String(u));
});

test('a token inside the path is cut off, a long page name is not', () => {
  assert.equal(c.cleanUrl(`https://rival.example/share/${TOKEN}/view`), 'rival.example/share');
  assert.equal(c.cleanUrl('https://rival.example/k/a8F3kLm29QzXc71bNv04TyRe'), 'rival.example/k');
  const long = 'rival.example/blog/best-nurse-scheduling-software-for-critical-access-hospitals-2026';
  assert.equal(c.cleanUrl(`https://${long}`), long);
  const pdf = 'rival.example/files/UKG_Ready_for_Healthcare_DIY-0689-US-EN.pdf';
  assert.equal(c.cleanUrl(`https://${pdf}`), pdf);
});

test('text loses tokens, keys and email addresses', () => {
  const t = c.cleanText(`Ask pat@hospital.example. Bearer ${KEY} and ${TOKEN} done`);
  assert.equal(/hospital\.example|sess-|eyJ/.test(t), false, t);
  assert.match(t, /^Ask /);
  assert.match(t, /done$/);
});

// ---------------------------------------------------------------- the whole paste

test('a saved ChatGPT chat gives searches, pages found, pages linked and the model', () => {
  const out = c.cleanPaste(JSON.stringify(chat([user(Q), answer('Try Rival.', SEARCHED)])), { question: Q });
  assert.deepEqual(out, {
    model: 'gpt-invented',
    searches: ['outsourced nurse scheduling'],
    retrieved: ['rival.example/guide', 'simplescheduleai.com/pricing'],
    cited: ['rival.example/guide'],
    text: 'Try Rival.',
  });
});

test('hidden reasoning, tool text and other questions in the same chat are never kept', () => {
  const out = c.cleanPaste(
    JSON.stringify(
      chat([
        user('What is wrong with my knee?'),
        answer('Private knee answer', { search_queries: [{ q: 'knee pain' }] }),
        user(Q),
        msg('assistant', { content: { content_type: 'thoughts', thoughts: [{ content: 'SECRET THOUGHT' }] } }),
        msg('assistant', { channel: 'analysis', content: { content_type: 'text', parts: ['SECRET ANALYSIS'] } }),
        msg('tool', { content: { content_type: 'text', parts: ['TOOL TEXT'] } }),
        answer('Try Rival.'),
        user('And what about my tax return?'),
        answer('Private tax answer'),
      ])
    ),
    { question: Q }
  );
  assert.equal(out.text, 'Try Rival.');
  assert.equal(/knee|SECRET|TOOL|tax/.test(JSON.stringify(out)), false);
  assert.equal(out.searches, null, 'no search was shown, so it is not available');
  assert.equal(out.retrieved, null);
});

test('a chat about another question is refused', () => {
  assert.throws(
    () => c.cleanPaste(JSON.stringify(chat([user('What is wrong with my knee?'), answer('x')])), { question: Q }),
    (e) => e.pasteError === true && /different question/.test(e.message) && !/knee/.test(e.message)
  );
});

test('a live answer stream is put back together', () => {
  const ev = (o) => `event: delta\ndata: ${JSON.stringify(o)}\n`;
  const stream = [
    ev({ type: 'resume_conversation_token', token: TOKEN }),
    ev({ type: 'input_message', input_message: user(Q) }),
    ev({ p: '', o: 'add', v: { message: answer(''), conversation_id: KEY } }),
    ev({ p: '/message/content/parts/0', o: 'append', v: 'Try ' }),
    ev({ v: 'Rival' }),
    ev({
      o: 'patch',
      v: [
        { p: '/message/content/parts/0', o: 'append', v: '.' },
        { p: '/message/metadata/search_result_groups', o: 'add', v: SEARCHED.search_result_groups },
        { p: '/message/metadata/content_references', o: 'add', v: SEARCHED.content_references },
        { p: '/message/metadata/search_queries', o: 'add', v: SEARCHED.search_queries },
        { p: '/message/metadata/resume_token', o: 'add', v: TOKEN },
        { p: '/message/__proto__/polluted', o: 'add', v: 'yes' },
      ],
    }),
    'data: [DONE]\n',
  ].join('\n');
  const out = c.cleanPaste(stream, { question: Q });
  assert.equal(out.text, 'Try Rival.');
  assert.deepEqual(out.cited, ['rival.example/guide']);
  assert.deepEqual(out.searches, ['outsourced nurse scheduling']);
  assert.equal({}.polluted, undefined);
  assert.equal(/eyJ|sess-/.test(JSON.stringify(out)), false);
});

test('a plain copied answer keeps its links; what it does not show is not available', () => {
  const out = c.cleanPaste('1. **Rival** builds it. [Guide](https://www.rival.example/guide?utm_source=chatgpt.com)', {
    question: Q,
  });
  assert.deepEqual(out.cited, ['rival.example/guide']);
  assert.equal(out.searches, null);
  assert.equal(out.retrieved, null);
  assert.equal(out.model, null);
  assert.equal(c.cleanPaste('Rival builds it.', { question: Q }).cited, null, 'no links shown is not the same as none');
});

test('recordings, request headers, chat lists and broken data are refused in fixed words', () => {
  const refused = [
    JSON.stringify({ log: { entries: [{ request: { headers: [{ name: 'Cookie', value: KEY }] } }] } }),
    `curl 'https://chatgpt.com/x' -H 'authorization: Bearer ${TOKEN}'`,
    `authorization: Bearer ${TOKEN}\ncookie: a=${KEY}`,
    JSON.stringify({ items: [{ title: 'Private chat' }], total: 4 }),
    JSON.stringify({ accessToken: TOKEN }),
    `{"mapping": {"a": "${TOKEN}`,
    `)]}'\n[["wrb.fr","${KEY}"]]`,
    '   ',
  ];
  for (const text of refused)
    assert.throws(
      () => c.cleanPaste(text, { question: Q }),
      (e) => e.pasteError === true && !/eyJ|sess-|Private/.test(`${e.message}${e.stack}`) && !/[–—]/.test(e.message),
      text.slice(0, 20)
    );
});

// ---------------------------------------------------------------- Claude's own output

const line = (o) => JSON.stringify(o);
const CLAUDE = [
  line({ type: 'system', subtype: 'init', model: 'claude-invented' }),
  line({
    type: 'assistant',
    message: {
      content: [
        { type: 'thinking', thinking: 'SECRET' },
        { type: 'tool_use', id: 't1', name: 'WebSearch', input: { query: 'nurse schedule service', mode: 'standard' } },
      ],
    },
  }),
  line({
    type: 'user',
    message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: 'x' }] },
    tool_use_result: { results: [{ content: [{ url: 'https://rival.example/a?x=1' }] }, 'a summary'] },
  }),
  line({ type: 'result', is_error: false, result: 'See [Rival](https://rival.example/a).' }),
  line({ type: 'system', subtype: 'task_summary' }),
];

test('a Claude run gives its searches, pages found and pages linked, without its thinking', () => {
  assert.deepEqual(c.readClaudeStream(CLAUDE.join('\n')), {
    model: 'claude-invented',
    searchMode: 'standard',
    searches: ['nurse schedule service'],
    retrieved: ['rival.example/a'],
    cited: ['rival.example/a'],
    text: 'See [Rival](https://rival.example/a).',
  });
});

test('a Claude run that never searched, or whose searches all failed, is not an answer to this check', () => {
  assert.equal(c.readClaudeStream([CLAUDE[0], CLAUDE[3]].join('\n')), null, 'answered from memory');
  const broken = [
    CLAUDE[0],
    CLAUDE[1],
    line({
      type: 'user',
      message: { content: [{ type: 'tool_result', tool_use_id: 't1', is_error: true, content: 'no' }] },
    }),
    CLAUDE[3],
  ].join('\n');
  assert.equal(c.readClaudeStream(broken), null);
  assert.equal(c.readClaudeStream('rubbish'), null);
});

test('a search that worked but did not show its pages is not available, never none', () => {
  const found = (id, tool_use_result) =>
    line({
      type: 'user',
      message: { content: [{ type: 'tool_result', tool_use_id: id, content: 'x' }] },
      ...(tool_use_result === undefined ? {} : { tool_use_result }),
    });
  const pagesFrom = (...rows) => c.readClaudeStream([CLAUDE[0], CLAUDE[1], ...rows, CLAUDE[3]].join('\n')).retrieved;
  assert.equal(pagesFrom(found('t1')), null, 'no structured result at all');
  assert.equal(pagesFrom(found('t1', { results: ['a summary'] })), null, 'only a summary');
  assert.equal(pagesFrom(found('t1', { results: [{ content: [{ title: 'No address' }] }] })), null);
  assert.deepEqual(pagesFrom(found('t1', { results: [{ content: [] }] })), [], 'shown, and there were none');
  const second = line({
    type: 'assistant',
    message: { content: [{ type: 'tool_use', id: 't2', name: 'WebSearch', input: { query: 'again' } }] },
  });
  assert.equal(pagesFrom(CLAUDE[2], second, found('t2')), null, 'half shown cannot prove a page was missing');
  const failed = line({
    type: 'user',
    message: { content: [{ type: 'tool_result', tool_use_id: 't2', is_error: true, content: 'no' }] },
  });
  assert.deepEqual(pagesFrom(CLAUDE[2], second, failed), ['rival.example/a'], 'a failed search found nothing to show');
});
