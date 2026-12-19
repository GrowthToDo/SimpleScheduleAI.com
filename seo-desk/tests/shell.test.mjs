// The page shell: the route table, old addresses, the sidebar and its counts, the theme choice.
// Pure functions only; the shell modules start nothing under node.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const app = await import('../static/app.js');
const nav = await import('../static/views/nav.js');
const dataTabs = await import('../static/views/data-tabs.js');
const questions = await import('../static/views/questions.js');
const theme = await import('../static/theme.js');

// A stand-in for h, so the strip can be built and read under node.
const fake = (tag, attrs, ...kids) => ({ tag, attrs: attrs ?? {}, kids: kids.flat(Infinity).filter((k) => k != null) });
const find = (node, test, out = []) => {
  if (node && typeof node === 'object') {
    if (test(node)) out.push(node);
    for (const k of node.kids ?? []) find(k, test, out);
  }
  return out;
};
const textOf = (node) => (typeof node === 'object' ? node.kids.map(textOf).join('') : String(node));

const EVERY_ROUTE = [
  'week',
  'month',
  'newsroom',
  'performance',
  'queries',
  'pages',
  'keyword-map',
  'cannibalization',
  'runner-up',
  'secondary-keywords',
  'content-gaps',
  'decay',
  'links',
  'opportunities',
  'audit',
  'ai',
  'visitors',
  'spend',
  'results',
  'closed',
  'keywords',
  'competitors',
  'settings',
];

// Every page a Data tab holds.
const DATA_ROUTES = ['performance', 'queries', 'pages', 'keywords', 'competitors', 'audit', 'ai', 'visitors', 'spend'];

// Routes with no question of their own: the week's plan as a page to print.
const OFF_SIDEBAR = ['print/week'];
// The Ask page is the fifth question (views/questions.js), with no tabs.
const ABOVE_GROUPS = ['ask'];

test('the route table holds every page, and nothing else', () => {
  assert.deepEqual(Object.keys(app.ROUTES).sort(), [...EVERY_ROUTE, ...OFF_SIDEBAR, ...ABOVE_GROUPS].sort());
  assert.equal(nav.entryFor('ask').label, 'Ask a question');
});

test('every route has a view module on disk that exports render', async () => {
  const files = new Set(await readdir(new URL('../static/views/', import.meta.url)));
  for (const [route, mod] of Object.entries(app.ROUTES)) {
    assert.ok(files.has(`${mod}.js`), `${route} -> views/${mod}.js is missing`);
    const text = await readFile(new URL(`../static/views/${mod}.js`, import.meta.url), 'utf8');
    assert.match(text, /export (async )?(function render|const render)/, `views/${mod}.js has no render`);
  }
});

test('the existing pages keep their modules', () => {
  assert.equal(app.ROUTES.performance, 'overview');
  assert.equal(app.ROUTES.queries, 'search');
  assert.equal(app.ROUTES.pages, 'pages');
  assert.equal(app.ROUTES.audit, 'health');
  assert.equal(app.ROUTES.week, 'week');
});

test('the sidebar is five questions and Settings', () => {
  assert.deepEqual(
    nav.NAV.filter((e) => e.key).map((e) => e.key),
    ['do', 'site', 'improve', 'changes', 'ask']
  );
  assert.deepEqual(
    nav.NAV.filter((e) => e.key).map((e) => e.label),
    [
      'What should I do this week?',
      'How is the site doing?',
      'What could I improve?',
      'Did my changes work?',
      'Ask a question',
    ]
  );
  assert.equal(nav.NAV.at(-1).route, 'settings');
  assert.equal(nav.NAV.at(-1).label, 'Settings');
  assert.equal(nav.NAV.length, 6);
});

test('every route is under exactly one question, or is Settings or a print view', () => {
  const owners = new Map();
  for (const q of questions.QUESTIONS)
    for (const t of q.tabs) for (const i of t.items) owners.set(i.route, [...(owners.get(i.route) ?? []), q.key]);
  for (const [route, keys] of owners) assert.equal(keys.length, 1, `${route} is in ${keys.join(' and ')}`);
  for (const route of Object.keys(app.ROUTES)) {
    if (route === 'settings' || route === 'print/week') {
      assert.equal(questions.questionFor(route), undefined, route);
      continue;
    }
    assert.ok(questions.questionFor(route), `${route} is under no question`);
  }
  // Every question page is a real route.
  for (const route of owners.keys()) assert.ok(Object.hasOwn(app.ROUTES, route), route);
  assert.equal(questions.questionFor('week').key, 'do');
  assert.equal(questions.questionFor('queries').key, 'site');
  assert.equal(questions.questionFor('decay').key, 'improve');
  assert.equal(questions.questionFor('closed').key, 'changes');
  assert.equal(questions.questionFor('ask').key, 'ask');
  assert.deepEqual(questions.QUESTIONS.find((q) => q.key === 'ask').tabs, []);
  assert.deepEqual(
    questions.QUESTION_ENTRIES.map((e) => e.route).sort(),
    Object.keys(app.ROUTES)
      .filter((r) => !['settings', 'print/week', 'ask'].includes(r))
      .sort()
  );
});

test('the questions come in the order of the design, with the tabs of each', () => {
  const shape = (key) =>
    questions.QUESTIONS.find((q) => q.key === key).tabs.map((t) => [t.label, t.items.map((i) => i.route)]);
  assert.deepEqual(shape('do'), [
    ['This week', ['week']],
    ['Newsroom', ['newsroom']],
    ['Monthly report', ['month']],
  ]);
  assert.deepEqual(
    shape('site').map(([label]) => label),
    ['Search', 'Keywords', 'Competitors', 'Site health', 'AI visibility', 'Visitors', 'Spend']
  );
  assert.deepEqual(shape('improve'), [
    ['All ideas, ranked', ['opportunities']],
    ['Pages losing views', ['decay']],
    ['Almost on page one', ['runner-up']],
    ['Two pages, one search', ['cannibalization']],
    ['Searches with no page', ['content-gaps']],
    ['Extra searches a page could win', ['secondary-keywords']],
    ['Pages that need links', ['links']],
    ['Every search and its page', ['keyword-map']],
  ]);
  assert.deepEqual(shape('changes'), [
    ['Verdicts', ['results']],
    ['Done and put away', ['closed']],
  ]);
  // The site question keeps the Data tabs as they were.
  assert.equal(questions.QUESTIONS.find((q) => q.key === 'site').tabs, dataTabs.DATA_TABS);
});

test('the sidebar links each question to its first page and counts what it counted before', () => {
  const by = (key) => nav.NAV.find((e) => e.key === key);
  assert.equal(by('do').count, 'worries');
  assert.equal(by('do').tone, 'danger');
  assert.deepEqual(by('do').unit, ['worry', 'worries']);
  assert.equal(by('site').count, 'auditToFix');
  assert.equal(by('improve').count, 'opportunities');
  assert.deepEqual(by('improve').unit, ['idea', 'ideas']);
  assert.equal(by('changes').count, undefined);
  assert.equal(by('ask').count, undefined);
  assert.equal(
    by('do').explain,
    'The few things worth doing this week, the news worth writing about, and the monthly report.'
  );
  assert.equal(
    by('ask').explain,
    "Ask a question about your search data. Claude is given the desk's numbers and changes nothing."
  );
  const side = { kids: nav.buildNav(fake, { worries: 3, opportunities: 12 }) };
  const links = find(side, (n) => n.tag === 'a' && n.attrs.class === 'nav-link');
  assert.deepEqual(
    links.map((a) => [a.attrs.dataset.route, a.attrs.href]),
    [
      ['do', '#/week'],
      ['site', '#/performance'],
      ['improve', '#/opportunities'],
      ['changes', '#/results'],
      ['ask', '#/ask'],
      ['settings', '#/settings'],
    ]
  );
  // A divider sits between Ask a question and Settings, and the ask field stays under Ask.
  assert.equal(find(side, (n) => n.tag === 'hr' && n.attrs.class === 'nav-divider').length, 1);
  assert.equal(find(side, (n) => n.tag === 'form').length, 1);
  assert.match(textOf(links[0]), /What should I do this week\?.*3 worries/);
  assert.match(textOf(links[2]), /12 ideas/);
});

test('the sidebar draws with counts not loaded and with counts missing', () => {
  for (const counts of [null, {}]) {
    const side = { kids: nav.buildNav(fake, counts) };
    assert.equal(find(side, (n) => n.tag === 'a' && n.attrs.class === 'nav-link').length, 6);
  }
  const blank = { kids: nav.buildNav(fake, null) };
  assert.equal(textOf(find(blank, (n) => n.attrs?.dataset?.count === 'worries')[0]), '');
});

test('plain names replace the SEO words', () => {
  const want = {
    decay: ['Pages losing views', 'Decay'],
    'runner-up': ['Almost on page one', 'Runner-up keywords'],
    cannibalization: ['Two pages, one search', 'Cannibalization'],
    'content-gaps': ['Searches with no page', 'Content gaps'],
    'secondary-keywords': ['Extra searches a page could win', 'Secondary keywords'],
    links: ['Pages that need links', 'Internal links'],
    'keyword-map': ['Every search and its page', 'Keyword map'],
  };
  for (const [route, [label, also]] of Object.entries(want)) {
    assert.equal(nav.entryFor(route).label, label, route);
    assert.equal(nav.entryFor(route).also, also, route);
  }
  assert.equal(nav.entryFor('opportunities').label, 'All ideas, ranked');
  assert.equal(nav.entryFor('settings').label, 'Settings');
  // The search words only appear as the "also called" name, never as the label.
  for (const e of questions.QUESTION_ENTRIES) if (e.also) assert.notEqual(e.also, e.label);
});

test('question text has no dashes', () => {
  const dash = /[\u2013\u2014]/;
  for (const q of questions.QUESTIONS) {
    assert.doesNotMatch(`${q.label} ${q.explain}`, dash, q.key);
    for (const t of q.tabs) assert.doesNotMatch(t.label, dash);
  }
  for (const e of [...questions.QUESTION_ENTRIES, ...nav.NAV_ENTRIES])
    assert.doesNotMatch(`${e.label} ${e.explain} ${e.also ?? ''}`, dash, e.route);
  for (const e of nav.NAV_ENTRIES) assert.ok(e.explain, e.route);
});

test('Newsroom is a tab of the first question, counting fresh stories', () => {
  const tabs = questions.QUESTIONS.find((q) => q.key === 'do').tabs;
  assert.deepEqual(
    tabs.map((t) => t.label),
    ['This week', 'Newsroom', 'Monthly report']
  );
  const e = nav.entryFor('newsroom');
  assert.equal(e.count, 'newsroom');
  assert.equal(nav.countTitle(e, 3), '3 suggested stories');
  assert.equal(nav.countTitle(e, null), 'Not counted yet: the news feed source has not been pulled on this Mac.');
  assert.equal(app.SOURCE_NAMES.news, 'News feeds');
});

test('every count key from /api/nav has a question or a tab item', () => {
  const keys = [
    'keywordMap',
    'cannibalization',
    'runnerUp',
    'secondaryKeywords',
    'contentGaps',
    'decay',
    'internalLinks',
    'opportunities',
    'auditToFix',
    'worries',
    'newsroom',
  ];
  assert.deepEqual(
    [
      ...new Set([...questions.QUESTIONS, ...questions.QUESTION_ENTRIES].filter((e) => e.count).map((e) => e.count)),
    ].sort(),
    [...keys].sort()
  );
});

test('old addresses go to their new page and keep their parameters', () => {
  assert.deepEqual(app.resolveRoute('search', ''), { name: 'performance', query: '', moved: true });
  assert.deepEqual(app.resolveRoute('health', ''), { name: 'audit', query: '', moved: true });
  assert.deepEqual(app.resolveRoute('data', ''), { name: 'performance', query: '', moved: true });
  assert.deepEqual(app.resolveRoute('health', 'x=1'), { name: 'audit', query: 'x=1', moved: true });
  assert.deepEqual(app.resolveRoute('search', 'range=90'), { name: 'performance', query: 'range=90', moved: true });
  // The Search page's lists now live under Queries, so a link to one of them lands there.
  assert.deepEqual(app.resolveRoute('search', 'tab=queries&range=90'), {
    name: 'queries',
    query: 'tab=queries&range=90',
    moved: true,
  });
  assert.deepEqual(app.resolveRoute('search', 'tab=targets'), { name: 'queries', query: 'tab=targets', moved: true });
  assert.deepEqual(app.resolveRoute('search', 'q=nurse&qmode=exact'), {
    name: 'queries',
    query: 'q=nurse&qmode=exact',
    moved: true,
  });
  // The Pages list lives only on Pages: an old link to the Search page's Pages tab lands there.
  assert.deepEqual(app.resolveRoute('search', 'tab=pages&pagefilter=blog'), {
    name: 'pages',
    query: 'tab=pages&pagefilter=blog',
    moved: true,
  });
  assert.deepEqual(app.resolveRoute('queries', 'tab=pages'), { name: 'pages', query: 'tab=pages', moved: true });
  assert.equal(app.OLD_ROUTES.search, 'performance');
  assert.equal(app.OLD_ROUTES.health, 'audit');
});

test('short addresses land on the first tab', () => {
  assert.deepEqual(app.resolveRoute('do'), { name: 'week', query: '', moved: true });
  assert.deepEqual(app.resolveRoute('improve'), { name: 'opportunities', query: '', moved: true });
  assert.deepEqual(app.resolveRoute('site'), { name: 'performance', query: '', moved: true });
  assert.equal(Object.hasOwn(app.ROUTES, 'do'), false);
  assert.equal(Object.hasOwn(app.ROUTES, 'improve'), false);
  assert.equal(Object.hasOwn(app.ROUTES, 'site'), false);
});

test('#/data lands on Performance', () => {
  assert.deepEqual(app.resolveRoute('data'), { name: 'performance', query: '', moved: true });
  assert.equal(app.OLD_ROUTES.data, 'performance');
  assert.equal(Object.hasOwn(app.ROUTES, 'data'), false);
});

test('the skip link target is not a route: the router leaves an in-page anchor alone', () => {
  assert.equal(Object.hasOwn(app.ROUTES, 'view'), false);
  assert.equal(app.isRouteHash('#view'), false);
  assert.equal(app.isRouteHash('#/week'), true);
  assert.equal(app.isRouteHash('#/'), true);
  assert.equal(app.isRouteHash(''), true);
});

test('current addresses resolve to themselves; unknown ones go to This week', () => {
  assert.deepEqual(app.resolveRoute('pages', 'page=%2Fblog%2Fx'), {
    name: 'pages',
    query: 'page=%2Fblog%2Fx',
    moved: false,
  });
  assert.deepEqual(app.resolveRoute('queries', ''), { name: 'queries', query: '', moved: false });
  assert.deepEqual(app.resolveRoute('nope', 'a=1'), { name: 'week', query: '', moved: true });
  assert.deepEqual(app.resolveRoute('', ''), { name: 'week', query: '', moved: false });
});

test('parseHashText splits a hash into a route and its query', () => {
  assert.deepEqual(app.parseHashText('#/search?tab=queries'), { name: 'search', query: 'tab=queries' });
  assert.deepEqual(app.parseHashText('#/pages'), { name: 'pages', query: '' });
  assert.deepEqual(app.parseHashText(''), { name: '', query: '' });
});

test('a count the server could not make yet shows as a dash, a number with commas otherwise', () => {
  assert.equal(nav.countText(null), '-');
  assert.equal(nav.countText(undefined), '-');
  assert.equal(nav.countText(0), '0');
  assert.equal(nav.countText(1234), '1,234');
});

test('a count slot: nothing before /api/nav answers, a dash with a reason after', () => {
  const e = nav.entryFor('secondary-keywords');
  // Not loaded yet: the slot is empty, not a dash.
  assert.deepEqual(nav.countView(e, null), { text: '', title: '', tone: '', label: '' });
  // The server does not send the key at all.
  assert.deepEqual(nav.countView(e, { runnerUp: 4 }), {
    text: '-',
    title: 'Not available yet.',
    tone: '',
    label: 'Not available yet.',
  });
  // The key is there but its source was never pulled.
  const never = nav.countView(nav.entryFor('decay'), { decay: null });
  assert.equal(never.text, '-');
  assert.match(never.label, /Search Console has not been pulled/);
  // A number: the words for screen readers say what it counts.
  const some = nav.countView(nav.entryFor('decay'), { decay: 16 });
  assert.deepEqual(some, { text: '16', title: '16 pages', tone: 'warn', label: '16 pages' });
});

test('the Technical audit entry shows the open critical and high issues, a tick when none, never the score', () => {
  const audit = nav.entryFor('audit');
  assert.equal(audit.count, 'auditToFix');
  const two = nav.countView(audit, { auditToFix: 2, auditOpen: 2, auditScore: 71 });
  assert.equal(two.text, '2 to fix');
  assert.equal(two.tone, 'danger');
  assert.equal(two.label, '2 critical or high issues to fix.');
  const none = nav.countView(audit, { auditToFix: 0, auditOpen: 4, auditScore: 93 });
  assert.equal(none.text, nav.TICK);
  assert.equal(none.tone, '');
  assert.equal(none.label, 'Nothing critical or high to fix. 4 lower priority issues are on the page.');
  assert.equal(nav.countView(audit, { auditToFix: null }).text, '-');
  for (const v of [two, none]) assert.doesNotMatch(v.text + v.label, /93|71|score/i);
});

test('the insight quick links row is gone: the question tabs replace it', () => {
  assert.equal(nav.insightLinks, undefined);
  assert.equal(nav.INSIGHT_LINKS, undefined);
});

test('warning and danger tints only above zero, only on the counts that carry one', () => {
  const cannib = nav.entryFor('cannibalization');
  const decay = nav.entryFor('decay');
  const week = nav.entryFor('week');
  const runner = nav.entryFor('runner-up');
  assert.equal(nav.countTone(cannib, 3), 'warn');
  assert.equal(nav.countTone(decay, 1), 'warn');
  assert.equal(nav.countTone(week, 2), 'danger');
  assert.equal(nav.countTone(cannib, 0), '');
  assert.equal(nav.countTone(week, null), '');
  assert.equal(nav.countTone(runner, 40), '');
});

test('the hover text of a count says why it is a dash', () => {
  assert.match(nav.countTitle(nav.entryFor('decay'), null), /Search Console has not been pulled/);
  assert.match(nav.countTitle(nav.entryFor('audit'), null), /No technical audit/);
  assert.equal(
    nav.countTitle(nav.entryFor('audit'), 2, { auditToFix: 2, auditOpen: 5 }),
    '2 critical or high issues to fix. 3 lower priority issues are on the page.'
  );
  assert.equal(nav.countTitle(nav.entryFor('cannibalization'), 1), '1 search');
  assert.equal(nav.countTitle(nav.entryFor('performance'), 5), '');
});

test('the theme is dark unless light was saved; a broken storage still gives dark', () => {
  const store = (v) => ({ getItem: () => v, setItem: () => {} });
  assert.equal(theme.readTheme(store(null)), 'dark');
  assert.equal(theme.readTheme(store('light')), 'light');
  assert.equal(theme.readTheme(store('purple')), 'dark');
  const broken = {
    getItem: () => {
      throw new Error('blocked');
    },
    setItem: () => {
      throw new Error('blocked');
    },
  };
  assert.equal(theme.readTheme(broken), 'dark');
  assert.equal(theme.saveTheme(broken, 'light'), false);
  let saved = null;
  assert.equal(theme.saveTheme({ setItem: (k, v) => (saved = [k, v]) }, 'light'), true);
  assert.deepEqual(saved, [theme.THEME_KEY, 'light']);
});

test('no colour literal in any view or component style outside the two theme blocks', async () => {
  const dir = new URL('../static/', import.meta.url);
  const views = (await readdir(new URL('views/', dir))).filter((f) => f.endsWith('.js')).map((f) => `views/${f}`);
  const literal = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
  for (const f of [...views, 'chart.js', 'app.js', 'theme.js']) {
    const lines = (await readFile(new URL(f, dir), 'utf8')).split('\n');
    lines.forEach((line, i) => {
      if (/^\s*\/\//.test(line)) return;
      assert.ok(!literal.test(line), `${f}:${i + 1} has a colour literal: ${line.trim()}`);
    });
  }
  const css = await readFile(new URL('app.css', dir), 'utf8');
  const outside = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/:root\s*\{[^}]*\}/, '')
    .replace(/:root\[data-theme='light'\]\s*\{[^}]*\}/, '');
  assert.ok(!literal.test(outside), `app.css has a colour literal outside the theme blocks: ${literal.exec(outside)}`);
});

// ------------------------------------------------------------------ the Performance page

const overview = await import('../static/views/overview.js');

test('Performance tiles say their change in the right unit, or not enough data yet', () => {
  const { changeLine } = overview;
  assert.equal(changeLine({ change: 105.8, changeKind: 'percent' }, 28), '+105.8% on the 28 days before');
  assert.equal(changeLine({ change: -3, changeKind: 'percent' }, 7), '-3% on the 7 days before');
  assert.equal(changeLine({ change: 0.1, changeKind: 'points' }, 28), '+0.1 points on the 28 days before');
  assert.equal(changeLine({ change: -1, changeKind: 'points' }, 90), '-1 point on the 90 days before');
  assert.equal(changeLine({ change: 1.7, changeKind: 'positions' }, 28), '1.7 places better');
  assert.equal(changeLine({ change: null, changeKind: 'percent' }, 480), 'not enough data yet');
});

test('the chart keeps only edit and Google update markers, one per day and kind', () => {
  const marks = overview.chartMarkers([
    { date: '2026-10-15', kind: 'edit', label: 'a' },
    { date: '2026-10-15', kind: 'edit', label: 'b' },
    { date: '2026-10-15', kind: 'publish', label: 'Published /x' },
    { date: '2026-10-20', kind: 'google-update', label: 'November core update' },
    { date: '2026-10-21', kind: 'note', label: 'n' },
  ]);
  assert.deepEqual(
    marks.map((m) => [m.date, m.kind]),
    [
      ['2026-10-15', 'edit'],
      ['2026-10-20', 'google-update'],
    ]
  );
  assert.equal(marks[0].label, '2 page edits: a; b');
  assert.equal(marks[1].label, 'Google update: November core update');
});

// The range a series covers is the server's now (/api/overview sends range, short, coverageNote and
// pagesRange); the page no longer works it out. See tests/insights.test.mjs.
test('the Performance page takes its covered range from the server', () => {
  assert.equal(overview.seriesCoverage, undefined);
});

test('K6: a source pulled with a problem is not "up to date" in the top bar', () => {
  const text = app.sourceDotText({ source: 'index', status: 'fresh', error: 'The index run stopped early.' });
  assert.match(text, /: pulled, with a problem\. The index run stopped early\.$/);
  assert.ok(!/up to date/.test(text));
  assert.match(app.sourceDotText({ source: 'gsc', status: 'fresh' }), /: up to date\.$/);
});

// ------------------------------------------------------------------ the Data tabs

test('every old data page is a Data tab item and keeps its view', async () => {
  const files = new Set(await readdir(new URL('../static/views/', import.meta.url)));
  for (const r of DATA_ROUTES) {
    assert.ok(dataTabs.dataTabFor(r), `${r} is not on a Data tab`);
    assert.ok(files.has(`${app.ROUTES[r]}.js`), `${r} has no view module`);
  }
  assert.equal(app.ROUTES.performance, 'overview');
  assert.equal(app.ROUTES.audit, 'health');
  assert.equal(app.ROUTES.spend, 'spend');
  assert.equal(dataTabs.dataTabFor('week'), undefined);
  assert.equal(dataTabs.dataTabFor('decay'), undefined);
  assert.deepEqual(dataTabs.DATA_ENTRIES.map((e) => e.route).sort(), [...DATA_ROUTES].sort());
});

test('the Data tabs come in the order of the design', () => {
  assert.deepEqual(
    dataTabs.DATA_TABS.map((t) => [t.tab, t.label, t.items.map((i) => i.route)]),
    [
      ['search', 'Search', ['performance', 'queries', 'pages']],
      ['keywords', 'Keywords', ['keywords']],
      ['competitors', 'Competitors', ['competitors']],
      ['health', 'Site health', ['audit']],
      ['ai', 'AI visibility', ['ai']],
      ['visitors', 'Visitors', ['visitors']],
      ['spend', 'Spend', ['spend']],
    ]
  );
  const spend = dataTabs.DATA_ENTRIES.find((e) => e.route === 'spend');
  assert.equal(spend.explain, 'What the paid checks cost this month, against your limit.');
  const audit = dataTabs.DATA_ENTRIES.find((e) => e.route === 'audit');
  assert.equal(audit.count, 'auditToFix');
  assert.equal(audit.tone, 'danger');
  assert.deepEqual(audit.unit, ['issue to fix', 'issues to fix']);
  assert.equal(dataTabs.dataTabFor('queries'), dataTabs.dataTabFor('performance'));
});

test('the site question stands for every measuring page', () => {
  const site = nav.NAV.find((e) => e.key === 'site');
  assert.equal(site.label, 'How is the site doing?');
  assert.equal(
    site.explain,
    'Every number the desk measures: search, keywords, competitors, site health, AI, visitors and spend.'
  );
});

test('entryFor keeps labels for Data pages', () => {
  assert.equal(nav.entryFor('audit').label, 'Technical audit');
  assert.equal(nav.entryFor('performance').label, 'Performance');
  assert.equal(nav.entryFor('keywords').label, 'Keywords');
  assert.equal(nav.entryFor('spend').label, 'Spend');
  assert.equal(nav.entryFor('data'), undefined);
});

test('Data tab text has no dashes', () => {
  for (const t of dataTabs.DATA_TABS) {
    assert.doesNotMatch(t.label, /[\u2013\u2014]/);
    for (const i of t.items) assert.doesNotMatch(`${i.label} ${i.explain}`, /[\u2013\u2014]/, i.route);
  }
});

test('the strip marks the current tab and links each tab to its first page', () => {
  const strip = questions.questionStrip(fake, 'queries', null);
  const links = find(strip, (n) => n.tag === 'a');
  const tabs = links.filter((a) => a.attrs.class.split(' ').includes('tab'));
  assert.deepEqual(
    tabs.map((a) => a.attrs.href),
    ['#/performance', '#/keywords', '#/competitors', '#/audit', '#/ai', '#/visitors', '#/spend']
  );
  assert.deepEqual(
    tabs.filter((a) => a.attrs['aria-current'] === 'page').map((a) => a.attrs.href),
    ['#/performance']
  );
  // Search has three pages, so a second row of sub-tabs follows, with Queries marked.
  const subs = links.filter((a) => !tabs.includes(a));
  assert.deepEqual(
    subs.map((a) => a.attrs.href),
    ['#/performance', '#/queries', '#/pages']
  );
  assert.deepEqual(
    subs.filter((a) => a.attrs['aria-current'] === 'page').map((a) => a.attrs.href),
    ['#/queries']
  );
});

test("the strip marks the current question's tab and has a sub-row only for a tab with several pages", () => {
  const tabsOf = (strip) => find(strip, (n) => n.tag === 'a').filter((a) => a.attrs.class.split(' ').includes('tab'));
  const subsOf = (strip) => find(strip, (n) => n.attrs?.class?.includes('q-subtabs'));
  const search = questions.questionStrip(fake, 'queries', null);
  assert.equal(search.attrs.class, 'q-strip');
  assert.deepEqual(
    tabsOf(search)
      .filter((a) => a.attrs['aria-current'] === 'page')
      .map((a) => textOf(a)),
    ['Search']
  );
  assert.equal(subsOf(search).length, 1);
  const decay = questions.questionStrip(fake, 'decay', null);
  assert.equal(tabsOf(decay).length, 8);
  assert.equal(subsOf(decay).length, 0);
  assert.deepEqual(
    tabsOf(decay)
      .filter((a) => a.attrs['aria-current'] === 'page')
      .map((a) => a.attrs.href),
    ['#/decay']
  );
  assert.equal(tabsOf(questions.questionStrip(fake, 'week', null)).length, 3);
  assert.equal(tabsOf(questions.questionStrip(fake, 'results', null)).length, 2);
});

test("the strip draws with counts not loaded, and shows each tab's count once they are", () => {
  const strip = questions.questionStrip(fake, 'decay', null);
  const slots = find(strip, (n) => n.attrs?.dataset?.count);
  assert.equal(slots.length, 8);
  for (const slot of slots) assert.equal(textOf(slot), '');
  const loaded = questions.questionStrip(fake, 'decay', { decay: 16, opportunities: 40 });
  assert.match(textOf(find(loaded, (n) => n.attrs?.dataset?.count === 'decay')[0]), /16/);
  // A key the server does not send is a dash, not an error.
  assert.match(textOf(find(loaded, (n) => n.attrs?.dataset?.count === 'runnerUp')[0]), /-/);
});

test('tabFor names the tab a route sits on', () => {
  assert.equal(questions.tabFor('queries').label, 'Search');
  assert.equal(questions.tabFor('decay').label, 'Pages losing views');
  assert.equal(questions.tabFor('ask'), undefined);
  assert.equal(questions.tabFor('settings'), undefined);
});

test('a tab with one page has no second row', () => {
  const strip = questions.questionStrip(fake, 'ai', null);
  const links = find(strip, (n) => n.tag === 'a');
  assert.equal(links.length, 7);
  assert.deepEqual(
    links.filter((a) => a.attrs['aria-current'] === 'page').map((a) => a.attrs.href),
    ['#/ai']
  );
});

test('the Site health tab shows its count, and nothing before the counts load', () => {
  const none = questions.questionStrip(fake, 'audit', null);
  const slot = (strip) => find(strip, (n) => n.attrs?.dataset?.count === 'auditToFix');
  assert.equal(slot(none).length, 1);
  assert.equal(textOf(slot(none)[0]), '');
  const two = questions.questionStrip(fake, 'audit', { auditToFix: 2, auditOpen: 2 });
  assert.match(textOf(slot(two)[0]), /2 to fix/);
  // Only the Site health tab carries a count.
  assert.equal(find(two, (n) => n.attrs?.dataset?.count).length, 1);
});
