// The page shell: the route table, old addresses, the sidebar and its counts, the theme choice.
// Pure functions only; the shell modules start nothing under node.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const app = await import('../static/app.js');
const nav = await import('../static/views/nav.js');
const dataTabs = await import('../static/views/data-tabs.js');
const questions = await import('../static/views/questions.js');
const counts = await import('../static/views/counts.js');
const sourcesLine = await import('../static/views/sources-line.js');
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
// The Ask page is the fifth question (views/questions.js), with no tab pages of its own.
const QUESTION_WITH_NO_TABS = ['ask'];

test('the route table holds every page, and nothing else', () => {
  assert.deepEqual(Object.keys(app.ROUTES).sort(), [...EVERY_ROUTE, ...OFF_SIDEBAR, ...QUESTION_WITH_NO_TABS].sort());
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

test('no view names a page by an old name the sidebar no longer uses', async () => {
  // Text the founder reads must use the names the tabs show (questions.js), not the names of the old
  // sidebar. Server-sent labels and code comments are not covered here.
  const OLD_NAMES = [
    /on the Did it work page|Did it work page/,
    /Ready to judge on Did it work/,
    /on All opportunities|See all opportunities/,
    /on the Cannibalization page/,
    /The Keyword map page/,
  ];
  const files = (await readdir(new URL('../static/views/', import.meta.url))).filter((f) => f.endsWith('.js'));
  for (const f of files) {
    const raw = await readFile(new URL(`../static/views/${f}`, import.meta.url), 'utf8');
    const text = raw
      .split('\n')
      .filter((line) => !/^\s*\/\//.test(line))
      .join('\n');
    for (const re of OLD_NAMES) assert.doesNotMatch(text, re, `${f} still uses an old page name: ${re}`);
  }
  // The headings of the pages that used to say "Closed" and "Did it work?" come from the entry.
  assert.equal(nav.entryFor('closed').label, 'Done and put away');
  assert.equal(nav.entryFor('results').label, 'Verdicts');
});

test('one breakpoint: the sidebar panel, the list pages and the stylesheet all call under 900 narrow', async () => {
  const app = await readFile(new URL('../static/app.js', import.meta.url), 'utf8');
  const list = await readFile(new URL('../static/views/list-detail.js', import.meta.url), 'utf8');
  const css = await readFile(new URL('../static/app.css', import.meta.url), 'utf8');
  const query = /const NARROW = '(\(max-width: \d+px\))'/;
  assert.equal(app.match(query)?.[1], '(max-width: 899px)');
  assert.equal(list.match(query)?.[1], '(max-width: 899px)');
  assert.doesNotMatch(app, /matchMedia\('/, 'app.js asks the one constant, not a second literal');
  // The sidebar becomes a panel in the same media query.
  const at = css.indexOf('.side-open .side {');
  const before = css.lastIndexOf('@media', at);
  assert.match(css.slice(before, before + 40), /max-width: 899px/);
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

test('every sidebar entry has a small line icon, drawn from a hand-written SVG string', () => {
  assert.deepEqual(Object.keys(nav.NAV_ICONS).sort(), ['ask', 'changes', 'do', 'improve', 'settings', 'site']);
  for (const [key, svg] of Object.entries(nav.NAV_ICONS)) {
    assert.match(svg, /^<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, key);
    assert.match(svg, /\baria-hidden="true"/, key);
    assert.match(svg, /\bfocusable="false"/, key);
    assert.match(svg, /\bwidth="16"/, key);
    assert.match(svg, /\bheight="16"/, key);
    assert.match(svg, /\bviewBox="0 0 16 16"/, key);
    assert.match(svg, /\bstroke="currentColor"/, key);
    assert.match(svg, /\bstroke-width="1\.5"/, key);
    assert.match(svg, /\bfill="none"/, key);
    assert.doesNotMatch(svg, /#[0-9a-fA-F]{3,8}\b|rgba?\(|<script|\bon\w+=|href=/, key);
  }
  // Every link in the sidebar, Settings included, carries one icon before its words.
  const side = { kids: nav.buildNav(fake, { worries: 3 }) };
  const links = find(side, (n) => n.tag === 'a' && n.attrs.class === 'nav-link');
  assert.equal(links.length, 6);
  for (const a of links) {
    const icons = find(a, (n) => n.attrs?.class === 'nav-icon');
    assert.equal(icons.length, 1, a.attrs.dataset.route);
    assert.equal(icons[0].attrs['aria-hidden'], 'true');
    assert.equal(icons[0].attrs.dataset.icon, a.attrs.dataset.route);
    assert.ok(nav.NAV_ICONS[icons[0].attrs.dataset.icon], 'the icon exists');
    assert.equal(a.kids[0], icons[0], 'the icon comes first');
  }
});

test('the sidebar highlights the current page as a filled rounded row with no side bar', async () => {
  const css = await readFile(new URL('../static/app.css', import.meta.url), 'utf8');
  const rule = /\.nav-link\[aria-current='page'\]\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
  assert.match(rule, /background:\s*var\(--raised\)/);
  assert.doesNotMatch(rule, /box-shadow|border-left/, 'no inset accent bar');
  const base = /\n\.nav-link\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
  assert.match(base, /border-radius:\s*var\(--radius-sm\)/);
  assert.match(css, /\.nav-link:hover\s*\{[^}]*background:\s*var\(--wash\)/);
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
  assert.equal(sourcesLine.SOURCE_NAMES, app.SOURCE_NAMES);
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
  // The fourth question too, and every question key opens the first page of its first tab.
  assert.deepEqual(app.resolveRoute('changes'), { name: 'results', query: '', moved: true });
  assert.equal(Object.hasOwn(app.ROUTES, 'changes'), false);
  for (const q of questions.QUESTIONS.filter((x) => x.tabs.length)) {
    assert.equal(app.resolveRoute(q.key).name, q.tabs[0].items[0].route, q.key);
  }
});

test('the top bar tells the sources line when a refresh is running', async () => {
  const src = await readFile(new URL('../static/app.js', import.meta.url), 'utf8');
  assert.match(src, /sourcesLine\(sources \?\? \[\], SOURCE_NAMES, \{ refreshing \}\)/);
  assert.match(src, /refreshing = Boolean\(p\.running\)/);
  assert.match(src, /refreshing = false;\n\s+await loadSources\(\)/, 'the end of a refresh clears it');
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

test('a count slot: nothing before /api/nav answers, no badge and a reason after, never a bare dash', () => {
  const e = nav.entryFor('secondary-keywords');
  // Not loaded yet: the slot is empty.
  assert.deepEqual(nav.countView(e, null), { text: '', title: '', tone: '', label: '' });
  // The server does not send the key at all: no badge, the reason in the title.
  assert.deepEqual(nav.countView(e, { runnerUp: 4 }), {
    text: '',
    title: 'Not available yet.',
    tone: '',
    label: 'Not available yet.',
  });
  // The key is there but its source was never pulled: no badge either.
  const never = nav.countView(nav.entryFor('decay'), { decay: null });
  assert.equal(never.text, '');
  assert.match(never.title, /Search Console has not been pulled/);
  assert.match(never.label, /Search Console has not been pulled/);
  // A number: the words for screen readers say what it counts.
  const some = nav.countView(nav.entryFor('decay'), { decay: 16 });
  assert.deepEqual(some, { text: '16', title: '16 pages', tone: 'warn', label: '16 pages' });
});

test('countView never returns a bare dash for any entry or any counts', () => {
  for (const e of nav.NAV_ENTRIES.filter((x) => x.count)) {
    for (const c of [null, {}, { [e.count]: null }, { [e.count]: 0 }, { [e.count]: 3, auditOld: true }]) {
      assert.notEqual(nav.countView(e, c).text, '-', `${e.route} ${JSON.stringify(c)}`);
    }
  }
});

test('the count helpers live in counts.js, and nav.js re-exports them unchanged', () => {
  for (const k of [
    'countText',
    'countTone',
    'countTitle',
    'auditDoubt',
    'countView',
    'linkTitle',
    'countSlot',
    'NOT_AVAILABLE',
    'DASH',
    'TICK',
  ]) {
    assert.equal(typeof nav[k], typeof counts[k], k);
    assert.equal(nav[k], counts[k], k);
  }
});

test('questions.js loads on its own, without nav.js first', () => {
  const url = new URL('../static/views/questions.js', import.meta.url).href;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(url)})`], {
    encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stderr);
});

test('linkTitle: the sentence, then the reason when no number shows', () => {
  const decay = nav.entryFor('decay');
  assert.equal(nav.linkTitle(decay, null), decay.explain);
  assert.equal(nav.linkTitle(decay, { decay: 16 }), decay.explain);
  assert.equal(
    nav.linkTitle(decay, { decay: null }),
    `${decay.explain} Not counted yet: Search Console has not been pulled on this Mac.`
  );
  assert.equal(
    nav.linkTitle(nav.entryFor('secondary-keywords'), {}),
    `${nav.entryFor('secondary-keywords').explain} Not available yet.`
  );
  // The audit with nothing to fix but an old audit: no badge, so the reason joins the sentence.
  const audit = nav.entryFor('audit');
  const old = nav.countView(audit, { auditToFix: 0, auditOld: true });
  assert.equal(old.text, '');
  assert.match(old.title, /more than two weeks old/);
  assert.equal(nav.linkTitle(audit, { auditToFix: 0, auditOld: true }), `${audit.explain} ${old.title}`);
  // A tick shows, so the sentence stands alone.
  assert.equal(nav.linkTitle(audit, { auditToFix: 0 }), audit.explain);
  // An entry with no count has only its sentence.
  assert.equal(nav.linkTitle(nav.entryFor('month'), { worries: 1 }), nav.entryFor('month').explain);
});

test('the sidebar links and the strip tabs carry linkTitle as their title', () => {
  const loaded = { worries: null, auditToFix: 0, auditOld: true };
  const side = find({ kids: nav.buildNav(fake, loaded) }, (n) => n.tag === 'a');
  const doLink = side.find((a) => a.attrs.href === '#/week');
  assert.equal(doLink.attrs.title, nav.linkTitle(nav.NAV[0], loaded));
  assert.match(doLink.attrs.title, /any search source/);
  const strip = questions.questionStrip(fake, 'audit', loaded);
  const tab = find(strip, (n) => n.tag === 'a' && n.attrs.href === '#/audit')[0];
  assert.match(tab.attrs.title, /more than two weeks old/);
  // Before the counts load the tab says only its sentence.
  const bare = find(
    questions.questionStrip(fake, 'audit', null),
    (n) => n.tag === 'a' && n.attrs.href === '#/audit'
  )[0];
  assert.equal(bare.attrs.title, nav.entryFor('audit').explain);
});

test('the site question shows no tick at zero; the Site health tab keeps its tick', () => {
  const site = nav.NAV.find((e) => e.key === 'site');
  const audit = nav.entryFor('audit');
  const zero = { auditToFix: 0, auditOpen: 0, auditScore: 95 };
  assert.equal(nav.countView(site, zero).text, '', 'no tick on the question link');
  assert.equal(nav.countView(audit, zero).text, nav.TICK, 'the tick stays on the Site health tab');
  // The count still shows when there is something to fix, and the reason for no badge is in the title.
  assert.equal(nav.countView(site, { auditToFix: 3, auditOpen: 3 }).text, '3 to fix');
  assert.match(nav.linkTitle(site, zero), /Nothing critical or high to fix/);
  // The built sidebar draws an empty (hidden) badge for the site question and a tick on the tab strip.
  const side = find({ kids: nav.buildNav(fake, zero) }, (n) => n.attrs?.dataset?.for === 'site')[0];
  assert.equal(textOf(side.kids[0]), '');
  const strip = find(questions.questionStrip(fake, 'audit', zero), (n) => n.attrs?.dataset?.count === 'auditToFix')[0];
  assert.equal(textOf(strip.kids[0]), nav.TICK);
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
  assert.equal(nav.countView(audit, { auditToFix: null }).text, '');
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
  // The sentence in the bar says the same: a fresh pull with an error is a problem, not up to date.
  const line = sourcesLine.sourcesLine(
    [
      { source: 'gsc', status: 'fresh', error: null },
      { source: 'index', status: 'fresh', error: 'The index run stopped early.' },
    ],
    sourcesLine.SOURCE_NAMES
  );
  assert.equal(line.text, '1 of 2 data sources are up to date. Index checks was pulled with a problem.');
  assert.equal(line.problem, true);
});

const EIGHT = Object.keys(sourcesLine.SOURCE_NAMES).map((source) => ({
  source,
  status: 'fresh',
  error: null,
  ageHours: 3,
}));
const withSource = (list, source, patch) => list.map((s) => (s.source === source ? { ...s, ...patch } : s));

test('the top bar sentence: all fresh', () => {
  assert.deepEqual(sourcesLine.sourcesLine(EIGHT, sourcesLine.SOURCE_NAMES), {
    text: 'All 8 data sources are up to date.',
    problem: false,
  });
});

test('the top bar sentence: a stale source names its age in days, or hours under a day, never "1 day" for today', () => {
  const stale = (patch) =>
    sourcesLine.sourcesLine(withSource(EIGHT, 'index', { status: 'stale', ...patch }), sourcesLine.SOURCE_NAMES);
  assert.deepEqual(stale({ ageHours: 50 }), {
    text: '7 of 8 data sources are up to date. Index checks has not refreshed for 2 days.',
    problem: true,
  });
  assert.match(stale({ ageHours: 20 }).text, /Index checks has not refreshed for 20 hours\.$/);
  assert.match(stale({ ageHours: 1 }).text, /for 1 hour\.$/);
  assert.match(stale({ ageHours: 0.2 }).text, /for 1 hour\.$/);
  assert.match(stale({ ageHours: 24 }).text, /for 1 day\.$/);
  const none = stale({ ageHours: null }).text;
  assert.match(none, /Index checks has not refreshed for a while\.$/);
  assert.doesNotMatch(none, /NaN|1 day/);
});

test('the top bar sentence: the AI citation check is never a refresh problem, only a note', () => {
  const old = sourcesLine.sourcesLine(
    withSource(EIGHT, 'dfs', { status: 'stale', ageHours: 72 }),
    sourcesLine.SOURCE_NAMES
  );
  assert.deepEqual(old, {
    text: 'All 8 data sources are up to date. AI citation check was last run 3 days ago. It runs only when you press Run citation check.',
    problem: false,
  });
  assert.doesNotMatch(old.text, /refresh/i);
  // Under a day it says hours, not "1 day".
  const hours = sourcesLine.sourcesLine(
    withSource(EIGHT, 'dfs', { status: 'stale', ageHours: 5 }),
    sourcesLine.SOURCE_NAMES
  );
  assert.match(hours.text, /AI citation check was last run 5 hours ago\./);
  // Beside a real problem, the real problem still sets `problem` and the note follows it.
  const both = sourcesLine.sourcesLine(
    withSource(withSource(EIGHT, 'dfs', { status: 'stale', ageHours: 72 }), 'index', { status: 'failed' }),
    sourcesLine.SOURCE_NAMES
  );
  assert.equal(both.problem, true);
  assert.match(both.text, /Index checks failed on its last pull\. AI citation check was last run 3 days ago\./);
  // A failed run of the check is still a problem.
  assert.equal(
    sourcesLine.sourcesLine(withSource(EIGHT, 'dfs', { status: 'failed' }), sourcesLine.SOURCE_NAMES).problem,
    true
  );
});

test('the top bar sentence: while a refresh runs it says the data is updating, and is not a problem', () => {
  const stale = withSource(EIGHT, 'index', { status: 'stale', ageHours: 50 });
  assert.deepEqual(sourcesLine.sourcesLine(stale, sourcesLine.SOURCE_NAMES, { refreshing: true }), {
    text: 'Updating the data now.',
    problem: false,
  });
  assert.equal(
    sourcesLine.sourcesLine([], sourcesLine.SOURCE_NAMES, { refreshing: true }).text,
    'Updating the data now.'
  );
  // Not refreshing: the same list is told as before.
  assert.match(sourcesLine.sourcesLine(stale, sourcesLine.SOURCE_NAMES, { refreshing: false }).text, /2 days/);
});

test('the top bar sentence: problems are listed in source order, joined with a semicolon', () => {
  let list = withSource(EIGHT, 'gsc', { status: 'failed' });
  list = withSource(list, 'ga4', { status: 'stale', ageHours: 100 });
  list = withSource(list, 'local', { error: 'x' });
  assert.equal(
    sourcesLine.sourcesLine(list, sourcesLine.SOURCE_NAMES).text,
    '5 of 8 data sources are up to date. Search Console failed on its last pull; Google Analytics has not refreshed for 4 days; Repo files was pulled with a problem.'
  );
});

test('the top bar sentence: a never-pulled source is not counted', () => {
  const seven = withSource(EIGHT, 'dfs', { status: 'never', ageHours: null });
  assert.equal(sourcesLine.sourcesLine(seven, sourcesLine.SOURCE_NAMES).text, 'All 7 data sources are up to date.');
});

test('the top bar sentence: a source that needs signing in again is counted and is a problem', () => {
  const signIn = withSource(EIGHT, 'gsc', { status: 'needs-sign-in' });
  assert.deepEqual(sourcesLine.sourcesLine(signIn, sourcesLine.SOURCE_NAMES), {
    text: '7 of 8 data sources are up to date. Search Console needs you to sign in again.',
    problem: true,
  });
});

test('the top bar sentence: an unknown status is a problem, not silently dropped', () => {
  const odd = withSource(EIGHT, 'news', { status: 'mystery' });
  assert.deepEqual(sourcesLine.sourcesLine(odd, sourcesLine.SOURCE_NAMES), {
    text: '7 of 8 data sources are up to date. News feeds is in an unknown state.',
    problem: true,
  });
});

test('the top bar sentence: a paused desk still counts its sources and says so first', () => {
  const paused = (list) => list.map((s) => ({ ...s, paused: true }));
  assert.deepEqual(sourcesLine.sourcesLine(paused(EIGHT), sourcesLine.SOURCE_NAMES), {
    text: 'Updates are paused. All 8 data sources are up to date.',
    problem: false,
  });
  const stale = paused(withSource(EIGHT, 'index', { status: 'stale', ageHours: 50 }));
  assert.deepEqual(sourcesLine.sourcesLine(stale, sourcesLine.SOURCE_NAMES), {
    text: 'Updates are paused. 7 of 8 data sources are up to date. Index checks has not refreshed for 2 days.',
    problem: true,
  });
  assert.equal(sourcesLine.sourcesLine(paused([]), sourcesLine.SOURCE_NAMES).text, 'No data has been pulled yet.');
});

test('the top bar sentence: one counted source is singular when fine', () => {
  const [gsc] = EIGHT;
  assert.equal(sourcesLine.sourcesLine([gsc], sourcesLine.SOURCE_NAMES).text, 'The 1 data source is up to date.');
  assert.equal(
    sourcesLine.sourcesLine([{ ...gsc, status: 'failed' }], sourcesLine.SOURCE_NAMES).text,
    '0 of 1 data sources are up to date. Search Console failed on its last pull.'
  );
});

test('the top bar sentence: nothing pulled yet', () => {
  assert.deepEqual(sourcesLine.sourcesLine([], sourcesLine.SOURCE_NAMES), {
    text: 'No data has been pulled yet.',
    problem: true,
  });
  const allNever = EIGHT.map((s) => ({ ...s, status: 'never' }));
  assert.equal(sourcesLine.sourcesLine(allNever, sourcesLine.SOURCE_NAMES).problem, true);
});

test('the top bar sentence has no dash of any kind', () => {
  const list = withSource(withSource(EIGHT, 'gsc', { status: 'failed' }), 'index', { status: 'stale', ageHours: 70 });
  assert.doesNotMatch(sourcesLine.sourcesLine(list, sourcesLine.SOURCE_NAMES).text, /[-\u2013\u2014]/);
});

test('the top bar links the sentence to the sources list in Settings', async () => {
  const html = await readFile(new URL('../static/index.html', import.meta.url), 'utf8');
  assert.match(html, /id="sources-line"[^>]*\shidden/);
  const shell = await readFile(new URL('../static/app.js', import.meta.url), 'utf8');
  assert.match(shell, /line\.hidden = !text/);
  assert.match(html, /href="#\/settings\?show=sources"/);
  assert.doesNotMatch(html, /id="dots"/);
  const settings = await readFile(new URL('../static/views/settings.js', import.meta.url), 'utf8');
  assert.match(settings, /id: 'data-sources'/);
  assert.match(settings, /get\?\.\('show'\) === 'sources'/);
});

// ------------------------------------------------------------------ the Data tabs

test('every old data page is a Data tab item and keeps its view', async () => {
  const files = new Set(await readdir(new URL('../static/views/', import.meta.url)));
  for (const r of DATA_ROUTES) {
    assert.equal(questions.questionFor(r)?.key, 'site', `${r} is not on a tab of the site question`);
    assert.ok(questions.tabFor(r), `${r} is not on a Data tab`);
    assert.ok(files.has(`${app.ROUTES[r]}.js`), `${r} has no view module`);
  }
  assert.equal(app.ROUTES.performance, 'overview');
  assert.equal(app.ROUTES.audit, 'health');
  assert.equal(app.ROUTES.spend, 'spend');
  assert.notEqual(questions.questionFor('week')?.key, 'site');
  assert.notEqual(questions.questionFor('decay')?.key, 'site');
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
  assert.equal(questions.tabFor('queries'), questions.tabFor('performance'));
  // Only the question strip finds a page's tab: the old helper in data-tabs.js was never used.
  assert.equal(dataTabs.dataTabFor, undefined);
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
  // A key the server does not send shows no badge (never a dash), only the reason for screen readers.
  const missing = find(loaded, (n) => n.attrs?.dataset?.count === 'runnerUp')[0];
  assert.match(textOf(missing), /Not available yet/);
  assert.equal(find(missing, (n) => n.attrs?.class === 'nav-count')[0].kids.join(''), '');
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

// ------------------------------------------------------------------ the line that opens every page

const HELP_ROUTES = [...questions.QUESTION_ENTRIES.map((e) => e.route), 'settings', 'ask'];

test('every question page, Settings and Ask has a help sentence in the desk voice', () => {
  for (const route of HELP_ROUTES) {
    const help = questions.helpFor(route);
    assert.ok(help, `${route} has no help`);
    assert.match(help, /^Use this page to /, route);
    assert.ok(help.length < 220, `${route} help is ${help.length} characters`);
    assert.doesNotMatch(help, /[-\u2013\u2014]/, `${route} help has a dash`);
  }
  // Every page the sidebar leads to is covered, and the hidden ones are not invented.
  for (const route of Object.keys(app.ROUTES)) {
    assert.equal(Boolean(questions.helpFor(route)), route !== 'print/week', route);
  }
  assert.equal(questions.helpFor('week')?.length > 0, true);
});

test('the help names a button only where the page always has it', () => {
  // Week and All ideas can lead with a started or watched card, so they say "first button, usually".
  const usually =
    'Start with the top one: press its first button, usually Copy brief for Claude, and paste the brief into Claude Code.';
  // Decay, Two pages one search and Searches with no page offer no Start, so the first button there
  // is Done and Copy brief for Claude is the second (cardButtonPlan with `only`): the help names it.
  const named =
    'Start with the top one: press Copy brief for Claude, paste the brief into Claude Code, and press Done only once the change is live.';
  assert.ok(questions.helpFor('opportunities').endsWith(usually), 'opportunities');
  assert.equal(
    questions.helpFor('decay'),
    `Use this page to find pages that are being shown less than before. ${named}`
  );
  for (const route of ['decay', 'cannibalization', 'content-gaps']) {
    assert.ok(questions.helpFor(route).endsWith(named), route);
    assert.doesNotMatch(questions.helpFor(route), /first button/, route);
  }
  // Visitors has links, sortable tables and an Open recordings in Clarity button, so it never says there is nothing to press.
  assert.doesNotMatch(questions.helpFor('visitors'), /nothing to press/i);
  assert.equal(
    questions.helpFor('visitors'),
    'Use this page to see who came to the site and what they did. Start with where the visits came from.'
  );
  // Save as PDF only shows when the month has numbers.
  assert.match(questions.helpFor('month'), /once the month has numbers\.$/);
});

test('the sentence the founder approved for Spend is used word for word', () => {
  assert.equal(
    questions.helpFor('spend'),
    'Use this page to see what the paid checks cost this month. Change the limit here if you need more room.'
  );
});

test('placeHelp puts the line after the first heading, or before the element marked data-help-before', () => {
  const log = [];
  const el = (name, extra = {}) => ({ name, ...extra });
  const line = el('line');
  // A heading with no marked ancestor: the line goes right after it.
  const h1 = el('h1', { after: (n) => log.push(['after', n.name]), closest: () => null });
  questions.placeHelp({ querySelector: (q) => (q === 'h1' ? h1 : null) }, line);
  assert.deepEqual(log.splice(0), [['after', 'line']]);
  // A heading inside the marked element: the line goes before that element.
  const sheet = el('sheet', { before: (n) => log.push(['before', n.name]) });
  const inner = el('h1', {
    after: () => log.push(['wrong']),
    closest: (sel) => (sel === '[data-help-before]' ? sheet : null),
  });
  questions.placeHelp({ querySelector: () => inner }, line);
  assert.deepEqual(log.splice(0), [['before', 'line']]);
  // No heading, or no line: nothing happens.
  questions.placeHelp({ querySelector: () => null }, line);
  questions.placeHelp({ querySelector: () => h1 }, null);
  assert.deepEqual(log, []);
});

test('helpLine draws the sentence, then the search word the plain name replaces', () => {
  const decay = questions.helpLine(fake, 'decay');
  assert.equal(decay.tag, 'p');
  assert.match(decay.attrs.class, /\bhelp-line\b/);
  const text = textOf(decay);
  assert.ok(text.startsWith(questions.helpFor('decay')));
  assert.match(text, /Also called Decay\.$/);
  assert.equal(find(decay, (n) => /help-also/.test(n.attrs?.class ?? '')).length, 1);
});

test('helpLine has no also line for a page that has no other name', () => {
  for (const route of ['week', 'settings', 'ask']) {
    const line = questions.helpLine(fake, route);
    assert.equal(textOf(line), questions.helpFor(route), route);
    assert.equal(find(line, (n) => /help-also/.test(n.attrs?.class ?? '')).length, 0, route);
  }
});

test('helpLine says Also called for every item that carries an also word', () => {
  const withAlso = questions.QUESTION_ENTRIES.filter((e) => e.also);
  assert.ok(withAlso.length >= 7);
  for (const e of withAlso)
    assert.match(textOf(questions.helpLine(fake, e.route)), new RegExp(`Also called ${e.also}\\.$`));
});

test('helpLine gives nothing for a page that is not in the sidebar', () => {
  assert.equal(questions.helpLine(fake, 'print/week'), null);
  assert.equal(questions.helpLine(fake, 'nowhere'), null);
});

test('the shell puts the help line right after the first heading, and prints without it', async () => {
  const shell = await readFile(new URL('../static/app.js', import.meta.url), 'utf8');
  assert.match(shell, /import \{[^}]*helpLine[^}]*\} from '\.\/views\/questions\.js'/);
  assert.match(shell, /placeHelp\(box, helpLine\(h, name\)\)/);
  // The monthly report's printed sheet is marked, so the line goes above it and never prints inside it.
  const month = await readFile(new URL('../static/views/month.js', import.meta.url), 'utf8');
  assert.match(month, /'data-help-before': true/);
  const css = await readFile(new URL('../static/app.css', import.meta.url), 'utf8');
  assert.match(css, /\.help-line\s*\{[^}]*max-width:\s*70ch/);
  assert.match(css, /\.help-also\s*\{/);
  // The monthly report prints its own heading, so its help line must not print.
  assert.match(css, /@media print[\s\S]*\.help-line/);
});

test('the Ask page names itself from its question, and ASK_ENTRY is that question', async () => {
  const ask = questions.QUESTIONS.find((q) => q.key === 'ask');
  assert.deepEqual(nav.ASK_ENTRY, { route: 'ask', label: ask.label, explain: ask.explain });
  const view = await readFile(new URL('../static/views/ask.js', import.meta.url), 'utf8');
  assert.match(view, /h\('h1', \{ class: 'page-title' \}, entryFor\('ask'\)\.label\)/);
});

test('the notes in the code describe the sidebar as it is now', async () => {
  const readme = await readFile(new URL('../static/README-views.md', import.meta.url), 'utf8');
  for (const gone of ['insightLinks', 'dataStrip', 'source dots', 'Workspace:', 'Insights:'])
    assert.doesNotMatch(readme, new RegExp(gone), gone);
  for (const here of ['questions.js', 'counts.js', 'sources-line.js', 'show-more.js', 'help-line'])
    assert.match(readme, new RegExp(here), here);
  const shell = await readFile(new URL('../static/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(shell.slice(0, 600), /source dots/);
  const css = await readFile(new URL('../static/app.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /\.nav-label\b/);
});
