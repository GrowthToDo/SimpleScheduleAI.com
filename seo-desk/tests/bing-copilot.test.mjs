import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Bing and Copilot citations: Clarity's citation tools read on each refresh, normalised, put into the
// AI visibility reply and drawn as one section. Every number and question here is invented, in the
// shapes the Clarity tools answer with.

process.env.SEO_DESK_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-bing-copilot-'));

const { normCitations, bingCopilotOf, pullClarity, QUESTIONS } = await import('../lib/sources/clarity.mjs');
const { McpError } = await import('../lib/mcp-client.mjs');
const { readJson, writeJson } = await import('../lib/store.mjs');
const aiView = await import('../static/views/ai.js');

const OVERVIEW = {
  pageCitationsCount: 294,
  shareOfAuthority: { own: 294, others: 1505, total: 1799, percentage: 16.34 },
  brandedSplit: { brandedOwnCitationCount: 0, brandedSharePercent: 0 },
  hasTopics: false,
  latestUpdateTimestamp: '2026-12-17T00:00:00Z',
  aiReferredTraffic: 0.146,
};
const QUERIES = [
  {
    query: 'invented rota question',
    queryTopic: '',
    totalCitationCount: 170,
    shareOfAuthority: 20.86,
    isBranded: false,
  },
  {
    query: 'invented second question',
    queryTopic: '',
    totalCitationCount: 38,
    shareOfAuthority: 19.1,
    isBranded: false,
  },
];
const PAGES = [
  { pageUrl: 'https://simplescheduleai.com/blog/invented-one/', totalCitationCount: 176 },
  { pageUrl: 'https://simplescheduleai.com/blog/invented-two', totalCitationCount: 38 },
];

// ---------------------------------------------------------------- normCitations

test('normCitations reads the three real shapes', () => {
  assert.deepEqual(normCitations(OVERVIEW, QUERIES, PAGES), {
    citations: 294,
    share: 16.34,
    sourcesTotal: 1799,
    updated: '2026-12-17',
    queries: [
      { query: 'invented rota question', citations: 170, share: 20.86 },
      { query: 'invented second question', citations: 38, share: 19.1 },
    ],
    pages: [
      { page: '/blog/invented-one', citations: 176 },
      { page: '/blog/invented-two', citations: 38 },
    ],
  });
});

test('normCitations reads answers that arrive as JSON text', () => {
  const out = normCitations(JSON.stringify(OVERVIEW), JSON.stringify(QUERIES), JSON.stringify(PAGES));
  assert.equal(out.citations, 294);
  assert.equal(out.queries.length, 2);
  assert.equal(out.pages[0].page, '/blog/invented-one');
});

test('normCitations keeps an empty list and sorts highest first', () => {
  const out = normCitations(OVERVIEW, [], [PAGES[1], PAGES[0]]);
  assert.deepEqual(out.queries, []);
  assert.deepEqual(
    out.pages.map((p) => p.citations),
    [176, 38]
  );
});

test('normCitations gives null for a shape it does not recognise', () => {
  assert.equal(normCitations(null, QUERIES, PAGES), null);
  assert.equal(normCitations('rate limited', QUERIES, PAGES), null);
  assert.equal(normCitations({ message: 'nope' }, QUERIES, PAGES), null);
  assert.equal(normCitations(OVERVIEW, 'junk', PAGES), null);
  assert.equal(normCitations(OVERVIEW, QUERIES, { error: 'x' }), null);
  assert.equal(normCitations(OVERVIEW, QUERIES, undefined), null);
});

test('normCitations drops rows it cannot read and tolerates a missing share or date', () => {
  const out = normCitations(
    { pageCitationsCount: 5 },
    [
      { query: '', totalCitationCount: 3 },
      { query: 'ok', totalCitationCount: 'x' },
      { query: 'fine', totalCitationCount: 2 },
    ],
    [{ pageUrl: '', totalCitationCount: 1 }]
  );
  assert.equal(out.citations, 5);
  assert.equal(out.share, null);
  assert.equal(out.sourcesTotal, null);
  assert.equal(out.updated, null);
  assert.deepEqual(out.queries, [{ query: 'fine', citations: 2, share: null }]);
  assert.deepEqual(out.pages, []);
});

// ---------------------------------------------------------------- the pull

const answers = JSON.parse(fs.readFileSync(new URL('./fixtures/clarity-answers.json', import.meta.url), 'utf8'));
const withTempData = async (fn) => {
  const prev = process.env.SEO_DESK_DATA;
  process.env.SEO_DESK_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'seo-desk-bing-pull-'));
  try {
    return await fn();
  } finally {
    process.env.SEO_DESK_DATA = prev;
  }
};
// A session that answers the six questions and the three citation tools; `fail` names tools that throw.
const fakeSession = (fail = {}) => {
  const calls = [];
  return {
    calls,
    call: async (tool, args) => {
      calls.push({ tool, args });
      if (fail[tool]) throw fail[tool];
      if (tool === 'query-analytics-dashboard') return answers[QUESTIONS.find(([, q]) => q === args.query)[0]];
      if (tool === 'get-citation-overview') return OVERVIEW;
      if (tool === 'list-citation-queries') return QUERIES;
      if (tool === 'list-top-cited-pages') return PAGES;
      throw new Error(`unexpected tool ${tool}`);
    },
  };
};

test('pullClarity reads the three citation tools once each, for the 28 days ending yesterday', () =>
  withTempData(async () => {
    const session = fakeSession();
    const snap = await pullClarity({ today: '2026-12-20', session });
    const cites = session.calls.filter((c) => c.tool !== 'query-analytics-dashboard');
    assert.deepEqual(
      cites.map((c) => c.tool),
      ['get-citation-overview', 'list-citation-queries', 'list-top-cited-pages']
    );
    for (const c of cites) {
      assert.equal(c.args.filters.date.start, '2026-11-22T00:00:00.000Z');
      assert.match(c.args.filters.date.end, /^2026-12-19T/);
    }
    assert.equal(cites[1].args.limit, 20);
    assert.equal(cites[2].args.limit, 20);
    assert.equal(snap.ok, true);
    assert.deepEqual(snap.data.citations.range, { start: '2026-11-22', end: '2026-12-19' });
    assert.equal(snap.data.citations.overview.pageCitationsCount, 294);
    assert.equal(snap.data.citations.queries.length, 2);
    assert.equal(snap.data.citations.pages.length, 2);
    assert.ok(snap.data.citations.pulledAt);
    assert.equal(snap.data.citationsError, undefined);
    // citations belong in the snapshot only, never in the stored history
    assert.equal(JSON.stringify(readJson('history/clarity.json')).includes('citations'), false);
  }));

test('pullClarity keeps the old citations and says why when a citation tool fails', () =>
  withTempData(async () => {
    const first = await pullClarity({ today: '2026-12-19', session: fakeSession() });
    writeJson('snap/clarity.json', first);
    const oldCitations = first.data.citations;

    const session = fakeSession({ 'list-top-cited-pages': new McpError('Too many requests') });
    const snap = await pullClarity({ today: '2026-12-20', session });
    assert.equal(snap.ok, true, 'a citations failure never fails the Clarity pull');
    assert.equal(snap.status, 'fresh');
    assert.equal(snap.through, '2026-12-19');
    assert.ok(snap.data.days['2026-12-19'].sessions !== undefined, 'the day questions still stored');
    assert.deepEqual(snap.data.citations, oldCitations);
    assert.equal(typeof snap.data.citationsError, 'string');
    assert.ok(snap.data.citationsError.length > 5 && snap.data.citationsError.length < 160);
    assert.equal(/[–—]/.test(snap.data.citationsError), false);
  }));

test('pullClarity with no old citations and a failure stores an error and no citations', () =>
  withTempData(async () => {
    const snap = await pullClarity({
      today: '2026-12-20',
      session: fakeSession({
        'get-citation-overview': new McpError(
          'Tool returned an error: AI Visibility data is not available for this project because its domain has not been verified.'
        ),
      }),
    });
    assert.equal(snap.ok, true);
    assert.equal(snap.data.citations, undefined);
    assert.match(snap.data.citationsError, /not verified/i);
  }));

test('pullClarity: the real 403 for an unverified domain is never read as a sign-in problem, even when it also says token', () =>
  withTempData(async () => {
    const message =
      'Tool returned an error: AI Visibility data is not available for this project because its domain has not been verified.';
    const e = new McpError(message, { kind: 'needs-sign-in' });
    const snap = await pullClarity({ today: '2026-12-20', session: fakeSession({ 'get-citation-overview': e }) });
    assert.equal(snap.ok, true, 'the pull goes on');
    assert.match(snap.data.citationsError, /domain is not verified/);
  }));

test('pullClarity: a sign-in error that only says verify is still a sign-in error', () =>
  withTempData(async () => {
    const e = new McpError('401 Unauthorized: please verify your sign-in and try again');
    assert.equal(e.kind, 'needs-sign-in');
    await assert.rejects(
      () => pullClarity({ today: '2026-12-20', session: fakeSession({ 'get-citation-overview': e }) }),
      /Unauthorized/
    );
  }));

test('pullClarity treats an unreadable citations answer as a failure', () =>
  withTempData(async () => {
    const session = fakeSession();
    const call = session.call;
    session.call = async (tool, args) => (tool === 'list-citation-queries' ? 'rate limited' : call(tool, args));
    const snap = await pullClarity({ today: '2026-12-20', session });
    assert.equal(snap.data.citations, undefined);
    assert.equal(typeof snap.data.citationsError, 'string');
  }));

test('pullClarity still stops on a sign-in error from a citation tool', () =>
  withTempData(async () => {
    const session = fakeSession({ 'get-citation-overview': new McpError('401 Unauthorized') });
    await assert.rejects(() => pullClarity({ today: '2026-12-20', session }), /Unauthorized/);
  }));

test('pullClarity reads citations even when yesterday is already stored, then skips once they are current', () =>
  withTempData(async () => {
    const first = await pullClarity({
      today: '2026-12-20',
      session: fakeSession({ 'get-citation-overview': new McpError('x') }),
    });
    writeJson('snap/clarity.json', first);
    assert.equal(first.data.citations, undefined);

    const session = fakeSession();
    const second = await pullClarity({ today: '2026-12-20', session });
    assert.deepEqual(
      session.calls.map((c) => c.tool),
      ['get-citation-overview', 'list-citation-queries', 'list-top-cited-pages'],
      'only the citations are asked; the six questions are already stored'
    );
    assert.equal(second.data.citations.overview.pageCitationsCount, 294);
    assert.equal(second.data.citationsError, undefined);
    writeJson('snap/clarity.json', second);

    const idle = fakeSession();
    const third = await pullClarity({ today: '2026-12-20', session: idle });
    assert.equal(idle.calls.length, 0, 'nothing to ask when both are current');
    assert.deepEqual(third.data.citations, second.data.citations);
  }));

// ---------------------------------------------------------------- the API model

test('bingCopilotOf: null with no data, the numbers with data, an error when the domain is not verified', () => {
  assert.equal(bingCopilotOf(null), null);
  assert.equal(bingCopilotOf({ days: {} }), null);
  const range = { start: '2026-11-22', end: '2026-12-19' };
  const good = bingCopilotOf({
    citations: { range, overview: OVERVIEW, queries: QUERIES, pages: PAGES, pulledAt: 'x' },
  });
  assert.equal(good.citations, 294);
  assert.equal(good.updated, '2026-12-17');
  assert.deepEqual(good.range, range);
  assert.equal(good.dateText, '17 December');
  assert.equal(good.error, undefined);

  assert.deepEqual(bingCopilotOf({ citationsError: 'Clarity says the domain is not verified.' }), {
    error: 'Clarity says the domain is not verified.',
  });
  const stale = bingCopilotOf({
    citations: { range, overview: OVERVIEW, queries: QUERIES, pages: PAGES },
    citationsError: 'Clarity could not be asked for citations this time.',
  });
  assert.equal(stale.citations, 294);
  assert.equal(stale.note, 'Clarity could not be asked for citations this time.');
  assert.equal(bingCopilotOf({ citations: { range, overview: 'junk', queries: [], pages: [] } }), null);
});

// ---------------------------------------------------------------- the view

const flatten = (xs) => xs.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
function fakeH(tag, attrs = {}, ...children) {
  const el = {
    tag,
    attrs: attrs ?? {},
    children: flatten(children),
    listeners: {},
    addEventListener() {},
    append(...xs) {
      el.children.push(...flatten(xs));
    },
    replaceChildren(...xs) {
      el.children = flatten(xs);
    },
    focus() {},
  };
  return el;
}
const textOf = (el) =>
  typeof el === 'string' || typeof el === 'number' ? String(el) : (el.children ?? []).map(textOf).join('');
const walk = (el, out = []) => {
  if (el && typeof el === 'object') {
    out.push(el);
    for (const c of el.children ?? []) walk(c, out);
  }
  return out;
};
const ctx = { h: fakeH, fmt: { num: (n) => String(n) } };
const MODEL = bingCopilotOf({
  citations: {
    range: { start: '2026-11-22', end: '2026-12-19' },
    overview: OVERVIEW,
    queries: [
      ...QUERIES,
      ...Array.from({ length: 5 }, (_, i) => ({ query: `extra question ${i}`, totalCitationCount: 10 - i })),
    ],
    pages: PAGES,
  },
});

test('bingSentence says citations, never answers, with the share of all sources cited', () => {
  assert.equal(
    aiView.bingSentence(MODEL),
    'In the 28 days to 17 December, their answers cited our pages 294 times, 16% of all the sources those answers cited.'
  );
  assert.equal(aiView.bingSentence({ ...MODEL, citations: 1 }).includes('cited our pages 1 time,'), true);
  assert.equal(aiView.bingSentence({ ...MODEL, share: null }).endsWith('cited our pages 294 times.'), true);
  assert.equal(/answers named us/i.test(aiView.bingSentence(MODEL)), false);
});

test('the Bing and Copilot section: header, what it covers, the sentence and two lists of five', () => {
  const sec = aiView.bingCopilotSection(MODEL, ctx);
  const text = textOf(sec);
  const head = walk(sec).find((e) => e.attrs?.class === 'panel-head');
  assert.ok(head, 'the header is a panelHead');
  assert.equal(walk(head).find((e) => e.attrs?.class === 'section-title').tag, 'h2');
  assert.equal(textOf(walk(head).find((e) => e.attrs?.class === 'section-title')), 'Bing and Copilot');
  assert.equal(textOf(walk(head).find((e) => e.attrs?.class === 'panel-count')), '294');
  assert.match(textOf(walk(head).find((e) => e.attrs?.class === 'panel-updated')), /^Updated 17 Dec/);
  assert.ok(
    text.includes(
      "From Microsoft Clarity: Copilot and Bing's AI answers, and partners that use Bing. It does not cover ChatGPT, Gemini or Perplexity."
    )
  );
  assert.ok(text.includes('cited our pages 294 times, 16% of all the sources those answers cited.'));
  assert.ok(text.includes('Questions that cited us'));
  assert.ok(text.includes('Pages they cited'));
  const lists = walk(sec).filter((e) => e.attrs?.class === 'bc-list');
  assert.equal(lists.length, 2);
  const queryRows = walk(lists[0]).filter((e) => e.tag === 'li');
  assert.equal(queryRows.length, 5, 'first five of seven questions');
  assert.ok(textOf(walk(lists[0])[0]).includes('Show'), 'a Show more button for the rest');
  const pageLinks = walk(lists[1]).filter((e) => e.tag === 'a');
  assert.deepEqual(
    pageLinks.map((a) => a.attrs.href),
    ['#/pages?page=%2Fblog%2Finvented-one', '#/pages?page=%2Fblog%2Finvented-two']
  );
  assert.equal(textOf(pageLinks[0]), '/blog/invented-one');
  assert.equal(/[–—]/.test(text), false, 'no em or en dash');
});

test('the only buttons in the section are Show more', () => {
  const sec = aiView.bingCopilotSection(MODEL, ctx);
  const buttons = walk(sec).filter((e) => e.tag === 'button');
  assert.ok(buttons.length > 0);
  assert.ok(buttons.every((b) => /^Show /.test(textOf(b))));
});

test('with no data the section shows one muted line; with an error it names the error', () => {
  const none = aiView.bingCopilotSection(null, ctx);
  assert.ok(textOf(none).includes('No Bing or Copilot citations read yet. They arrive with the next refresh.'));
  assert.equal(walk(none).filter((e) => e.tag === 'li').length, 0);

  const err = aiView.bingCopilotSection({ error: 'Clarity says the domain is not verified.' }, ctx);
  assert.ok(textOf(err).includes('Clarity says the domain is not verified.'));
  assert.equal(textOf(err).includes('No Bing or Copilot citations read yet'), false);
  assert.equal(walk(err).filter((e) => e.tag === 'li').length, 0);
});

test('a failed read after good numbers shows the numbers and one muted line about the failure', () => {
  const sec = aiView.bingCopilotSection({ ...MODEL, note: 'Clarity could not be asked for citations this time.' }, ctx);
  const text = textOf(sec);
  assert.ok(text.includes('cited our pages 294 times'));
  assert.ok(text.includes('Clarity could not be asked for citations this time.'));
});

test('the section is mounted after the money keyword section and uses no colour literal', () => {
  const src = fs.readFileSync(new URL('../static/views/ai.js', import.meta.url), 'utf8');
  assert.ok(src.indexOf('keywordSection(data, ctx),') < src.indexOf('bingCopilotSection(data.bingCopilot, ctx)'));
  assert.ok(src.indexOf('bingCopilotSection(data.bingCopilot, ctx)') < src.indexOf('visitsSection(data, ctx),'));
  assert.equal(/#[0-9a-f]{3,8}\b|rgba?\(/i.test(src), false);
});
