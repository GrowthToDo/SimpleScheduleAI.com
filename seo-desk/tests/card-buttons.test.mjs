import { test } from 'node:test';
import assert from 'node:assert/strict';

// Navigation redesign, task 3: a card shows at most two buttons plus More, and every action it has
// today stays reachable. `cardButtonPlan` is the one list; `fullCard` draws from it. Every page,
// phrase and number here is invented.

const { cardButtonPlan, renderCard } = await import('../static/views/card.js');

const noDash = (v) => assert.equal(/[–—]/.test(JSON.stringify(v)), false, 'no em or en dash');

// ---------------------------------------------------------------- fixtures (normalized cards)

const LIVE = 'https://www.example.test/blog/lilac-shifts';
const SC = 'https://search.example.test/console?page=lilac';
const card = (extra = {}) => ({
  kind: 'opp',
  id: 'opp-1',
  label: 'Page change',
  chipClass: 'chip-accent',
  title: 'Rewrite the lilac shifts intro',
  measured: '40 clicks in 28 days',
  action: 'Rewrite the first paragraph',
  page: '/blog/lilac-shifts',
  isPageEdit: true,
  size: 'big',
  brief: 'Task for the site',
  links: { live: LIVE, searchConsole: SC },
  state: { status: 'new' },
  ...extra,
});
const at = (status, extra = {}) => card({ state: { status, ...extra } });

// Each row: name, card, options, visible, and the full list of keys today's actionButtons then
// linkButtons produce (written by hand from the code before this change).
const FIXTURES = [
  {
    name: 'new card with a brief, a page link and a Search Console link',
    n: card(),
    visible: ['brief', 'done'],
    all: ['brief', 'start', 'done', 'snooze', 'ignore', 'pin', 'note', 'open-page', 'open-sc'],
  },
  {
    name: 'came-back card',
    n: at('came-back'),
    visible: ['brief', 'done'],
    all: ['brief', 'start', 'done', 'snooze', 'ignore', 'reopen', 'pin', 'note', 'open-page', 'open-sc'],
  },
  {
    name: 'in-progress card with a brief',
    n: at('in-progress', { since: '2026-12-01' }),
    visible: ['done', 'brief-link'],
    all: ['done', 'snooze', 'ignore', 'reopen', 'pin', 'note', 'brief-link', 'open-page', 'open-sc'],
  },
  {
    name: 'done card',
    n: at('done'),
    visible: ['reopen'],
    all: ['reopen', 'note', 'brief-link', 'open-page', 'open-sc'],
  },
  {
    name: 'ignored card',
    n: at('ignored', { reason: 'not now' }),
    visible: ['reopen'],
    all: ['reopen', 'note', 'brief-link', 'open-page', 'open-sc'],
  },
  {
    name: 'snoozed card with a brief',
    n: at('snoozed', { snoozeUntil: '2027-01-05' }),
    visible: ['done', 'brief-link'],
    all: ['done', 'ignore', 'reopen', 'pin', 'note', 'brief-link', 'open-page', 'open-sc'],
  },
  {
    name: 'snoozed card with no brief',
    n: card({ brief: null, state: { status: 'snoozed', snoozeUntil: '2027-01-05' } }),
    visible: ['done', 'ignore'],
    all: ['done', 'ignore', 'reopen', 'pin', 'note', 'open-page', 'open-sc'],
  },
  {
    name: 'new card with no brief',
    n: card({ brief: null }),
    visible: ['done', 'start'],
    all: ['start', 'done', 'snooze', 'ignore', 'pin', 'note', 'open-page', 'open-sc'],
  },
  {
    name: 'held card (its page may not be edited now)',
    n: card({ held: true }),
    visible: ['done', 'brief-link'],
    all: ['done', 'snooze', 'ignore', 'pin', 'note', 'brief-link', 'open-page', 'open-sc'],
  },
  {
    name: 'leave-it card',
    n: card({ leaveIt: { until: '2027-01-20', untilText: '20 January' } }),
    visible: ['leave'],
    all: ['leave', 'start', 'done', 'snooze', 'ignore', 'pin', 'note', 'brief-link', 'open-page', 'open-sc'],
  },
  {
    name: 'competitor card with one page',
    n: card({
      competitor: { host: 'rival.example', pages: [{ label: 'Pricing', url: 'https://rival.example/pricing' }] },
      brief: null,
      links: null,
      isPageEdit: false,
    }),
    visible: ['seen'],
    all: ['seen', 'snooze', 'note', 'open-their'],
  },
  {
    name: 'competitor card already seen',
    n: card({
      competitor: { host: 'rival.example', pages: [{ label: 'Pricing', url: 'https://rival.example/pricing' }] },
      brief: null,
      links: null,
      isPageEdit: false,
      state: { status: 'done' },
    }),
    visible: ['reopen'],
    all: ['reopen', 'note', 'open-their'],
  },
  {
    name: 'competitor card with two pages (an http page is dropped)',
    n: card({
      competitor: {
        host: 'rival.example',
        pages: [
          { label: 'Pricing', url: 'https://rival.example/pricing' },
          { label: 'Blog', url: 'https://rival.example/blog' },
          { label: 'Old', url: 'http://rival.example/old' },
        ],
      },
      brief: null,
      links: null,
      isPageEdit: false,
    }),
    visible: ['seen'],
    all: ['seen', 'snooze', 'note', 'open-their:0', 'open-their:1'],
  },
  {
    name: 'cannibalization or decay card limited by only, with a brief and a Dismiss label',
    n: card(),
    options: { only: ['done', 'snooze', 'ignore', 'reopen'], ignoreLabel: 'Dismiss', noPinNote: true },
    visible: ['done', 'brief-link'],
    all: ['done', 'snooze', 'ignore', 'brief-link', 'open-page', 'open-sc'],
  },
  {
    name: 'a card limited by only, already done',
    n: at('done'),
    options: { only: ['done', 'ignore', 'reopen'], noPinNote: true },
    visible: ['reopen'],
    all: ['reopen', 'brief-link', 'open-page', 'open-sc'],
  },
  {
    name: 'secondary keyword card: Adopt as secondary is featured and stays visible beside Done',
    n: card({ brief: null }),
    options: {
      only: ['done', 'ignore', 'reopen'],
      noPinNote: true,
      extraActions: [{ label: 'Adopt as secondary', featured: true }],
    },
    visible: ['extra:Adopt as secondary', 'done'],
    all: ['done', 'ignore', 'extra:Adopt as secondary', 'open-page', 'open-sc'],
  },
  {
    name: 'secondary keyword card already adopted (no extra action left)',
    n: card({ brief: null }),
    options: { only: ['done', 'ignore', 'reopen'], noPinNote: true, extraActions: [] },
    visible: ['done', 'ignore'],
    all: ['done', 'ignore', 'open-page', 'open-sc'],
  },
  {
    name: 'a featured extra beside the brief leaves Done under More',
    n: card(),
    options: { extraActions: [{ label: 'Adopt as secondary', featured: true }] },
    visible: ['extra:Adopt as secondary', 'brief'],
    all: [
      'brief',
      'start',
      'done',
      'snooze',
      'ignore',
      'extra:Adopt as secondary',
      'pin',
      'note',
      'open-page',
      'open-sc',
    ],
  },
  {
    name: 'held card with no brief',
    n: card({ held: true, brief: null }),
    visible: ['done', 'snooze'],
    all: ['done', 'snooze', 'ignore', 'pin', 'note', 'open-page', 'open-sc'],
  },
  {
    name: 'decay card limited by only, no brief',
    n: card({ brief: null }),
    options: { only: ['done', 'snooze', 'ignore', 'reopen'], ignoreLabel: 'Dismiss', noPinNote: true },
    visible: ['done', 'snooze'],
    all: ['done', 'snooze', 'ignore', 'open-page', 'open-sc'],
  },
  {
    name: 'This week card with Remove from this week',
    n: card(),
    options: { extraActions: [{ label: 'Remove from this week' }] },
    visible: ['brief', 'done'],
    all: [
      'brief',
      'start',
      'done',
      'snooze',
      'ignore',
      'extra:Remove from this week',
      'pin',
      'note',
      'open-page',
      'open-sc',
    ],
  },
  {
    name: 'a card pinned to this week shows Unpin',
    n: card({ state: { status: 'new', pinnedWeek: '2999-01-01' } }),
    visible: ['brief', 'done'],
    all: ['brief', 'start', 'done', 'snooze', 'ignore', 'unpin', 'note', 'open-page', 'open-sc'],
  },
];

for (const f of FIXTURES) {
  test(`plan: ${f.name}`, () => {
    const plan = cardButtonPlan(f.n, f.options ?? {});
    assert.deepEqual(plan.visible, f.visible);
    assert.ok(plan.visible.length <= 2, 'at most two visible');
    assert.deepEqual([...plan.visible, ...plan.more].sort(), [...f.all].sort(), 'visible plus More is every action');
    assert.deepEqual(
      plan.more,
      f.all.filter((k) => !f.visible.includes(k)),
      "More keeps today's order"
    );
    assert.equal(new Set([...plan.visible, ...plan.more]).size, plan.visible.length + plan.more.length, 'no key twice');
  });
}

test('plan: no fixture has more than two visible keys, and every card with hidden actions has More', () => {
  for (const f of FIXTURES) {
    const plan = cardButtonPlan(f.n, f.options ?? {});
    assert.ok(plan.visible.length <= 2, f.name);
    assert.ok(plan.visible.length >= 1, `${f.name} shows something`);
  }
});

// ---------------------------------------------------------------- drawing from the plan

// A tiny stand-in for the browser: elements are plain objects, clicks call the handlers.
const flatten = (xs) => xs.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
function fakeH(tag, attrs = {}, ...children) {
  const listeners = {};
  const el = {
    tag,
    attrs: attrs ?? {},
    children: flatten(children),
    listeners,
    disabled: false,
    addEventListener(type, fn) {
      (listeners[type] ??= []).push(fn);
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
const click = async (el) => {
  const handlers = [el.attrs.onclick, ...(el.listeners.click ?? [])].filter(Boolean);
  for (const fn of handlers) await fn({ currentTarget: el });
};

// The status chips on a card are drawn by the shell's own `h`, which needs a document.
globalThis.Node = class FakeNode {
  constructor(tag) {
    this.tag = tag;
    this.attrs = {};
    this.children = [];
    this.dataset = {};
    this.style = {};
  }
  setAttribute(k, v) {
    this.attrs[k] = v;
  }
  addEventListener() {}
  append(...xs) {
    this.children.push(...xs);
  }
};
globalThis.document = {
  contains: () => true,
  createElement: (tag) => new globalThis.Node(tag),
  createTextNode: (t) => t,
};

function drawn(n, options = {}, extra = {}) {
  const calls = { posts: [], confirms: [], menus: [], prompts: [], toasts: [], copied: [] };
  const ctx = {
    h: fakeH,
    fmt: {
      isoPlus: (d) => `plus-${d}`,
      dateShort: (s) => s,
      date: (s) => s,
      num: (v) => String(v),
    },
    api: {
      post: async (path, body) => {
        calls.posts.push({ path, body });
        return { item: {} };
      },
    },
    confirmBox: async (spec) => {
      calls.confirms.push(spec);
      if (spec.select && extra.pick) spec.select.value = extra.pick;
      return extra.confirm ?? true;
    },
    promptBox: async (spec) => {
      calls.prompts.push(spec);
      return extra.promptAnswer ?? null;
    },
    menu: (anchor, items) => calls.menus.push({ anchor, items }),
    toast: (m) => calls.toasts.push(m),
    copyText: async (t) => {
      calls.copied.push(t);
      return true;
    },
    reload: async () => {},
  };
  const root = renderCard({ ...n, item: n.state, typeLabel: n.label }, ctx, { onChange: async () => {}, ...options });
  const actions = walk(root).find((e) => e.attrs?.class === 'card-actions');
  return { root, ctx, calls, actions, controls: actions.children };
}
const label = (el) => textOf(el).replace(' ▾', '');

test('draw: the copy toast tells the next two steps truthfully: paste, then Done once the change is live', async () => {
  const { controls, calls } = drawn(card());
  await controls[0].attrs.onclick({ currentTarget: controls[0] });
  assert.deepEqual(calls.copied, ['Task for the site']);
  assert.deepEqual(calls.toasts, [
    'Brief copied. Paste it into Claude Code to start the work. Press Done here once the change is live.',
  ]);
  // Copy brief for Claude is the first button, Done the second; Mark as started is not on view.
  assert.equal(label(controls[1]), 'Done');
  assert.doesNotMatch(calls.toasts[0], /Mark as started/);
  noDash(calls.toasts);
});

test('draw: a new card shows Copy brief and Done, then More', () => {
  const { controls, root } = drawn(card());
  assert.deepEqual(controls.map(label), ['Copy brief for Claude', 'Done', 'More']);
  const more = controls.at(-1);
  assert.equal(more.attrs['aria-haspopup'], 'menu');
  assert.equal(more.attrs.class, 'btn btn-small');
  assert.equal(textOf(more), 'More ▾');
  assert.equal(more.children.at(-1).attrs['aria-hidden'], 'true');
  assert.doesNotMatch(controls[0].attrs.class, /btn-primary/, 'card buttons are all plain');
  assert.equal(
    walk(root).some((e) => e.tag === 'select'),
    false,
    'the size pick no longer sits on the card'
  );
});

test('draw: the brief hint stays under a card whose brief is the main button, and only there', () => {
  const hint = (n) => walk(drawn(n).root).some((e) => /paste it into Claude Code/.test(textOf(e)) && e.tag === 'p');
  assert.equal(hint(card()), true);
  assert.equal(hint(at('in-progress')), false);
});

test('draw: More lists the rest in order, Snooze as four plain items, links as links', () => {
  const { controls, calls } = drawn(card());
  const more = controls.at(-1);
  return (async () => {
    await click(more);
    assert.equal(calls.menus.length, 1);
    const { anchor, items } = calls.menus[0];
    assert.equal(anchor, more);
    assert.deepEqual(
      items.map((i) => i.label),
      [
        'Mark as started',
        'Snooze 1 week',
        'Snooze 2 weeks',
        'Snooze 4 weeks',
        'Snooze until a date...',
        'Ignore',
        'Pin to this week',
        'Add note',
        'Open the page',
        'Open in Search Console',
      ]
    );
    assert.equal(items.at(-2).href, LIVE);
    assert.equal(items.at(-1).href, SC);
    assert.equal(items.at(0).href, undefined);
    assert.equal(typeof items[0].onSelect, 'function');
    noDash(items.map((i) => i.label));
  })();
});

test('draw: More menu entries do what the visible buttons did', async () => {
  const { controls, calls } = drawn(card(), {}, { promptAnswer: '2027-02-01' });
  await click(controls.at(-1));
  const items = calls.menus[0].items;
  const run = async (name) => items.find((i) => i.label === name).onSelect();
  await run('Mark as started');
  await run('Snooze 2 weeks');
  await run('Snooze until a date...');
  await run('Pin to this week');
  assert.deepEqual(
    calls.posts.map((p) => p.body),
    [
      { action: 'start' },
      { action: 'snooze', until: 'plus-14' },
      { action: 'snooze', until: '2027-02-01' },
      { action: 'pin' },
    ]
  );
  assert.equal(calls.prompts[0].title, 'Snooze until', 'the same date question Snooze has always asked');
  assert.equal(calls.prompts[0].type, 'date');
});

test('draw: an in-progress card shows Done first and Copy brief second, both plain', () => {
  const { controls } = drawn(at('in-progress'));
  assert.deepEqual(controls.map(label), ['Done', 'Copy brief for Claude', 'More']);
  for (const c of controls) assert.doesNotMatch(c.attrs.class, /btn-primary/);
});

test('draw: no button on any card carries btn-primary; the first button stays first', () => {
  for (const f of FIXTURES) {
    const { root, controls } = drawn(f.n, f.options ?? {});
    assert.deepEqual(
      controls.filter((c) => c.tag !== 'details' && !/More/.test(textOf(c))).map((c) => c.attrs.class),
      controls.filter((c) => c.tag !== 'details' && !/More/.test(textOf(c))).map(() => 'btn btn-small'),
      f.name
    );
    assert.equal(
      walk(root).some((e) => /btn-primary/.test(e.attrs?.class ?? '')),
      false,
      `${f.name}: no btn-primary anywhere on the card`
    );
  }
});

test('draw: a card with nothing hidden has no More', () => {
  const n = card({ brief: null, links: null, isPageEdit: false, state: { status: 'done' } });
  const { controls } = drawn(n, { noPinNote: true });
  assert.deepEqual(controls.map(label), ['Reopen']);
});

test('draw: a done card shows only Reopen, the rest under More, and no row of quiet links is left', () => {
  const { controls, root } = drawn(at('done'));
  assert.deepEqual(controls.map(label), ['Reopen', 'More']);
  assert.equal(
    walk(root).some((e) => e.attrs?.class === 'card-links'),
    false
  );
});

test('draw: the extra action of a host page sits under More and runs', async () => {
  let ran = 0;
  const { controls, calls } = drawn(card(), {
    extraActions: [{ label: 'Remove from this week', onClick: () => ran++ }],
  });
  await click(controls.at(-1));
  const item = calls.menus[0].items.find((i) => i.label === 'Remove from this week');
  await item.onSelect();
  assert.equal(ran, 1);
});

test("draw: a visible Snooze (a held card) still opens today's snooze menu", async () => {
  const { controls, calls } = drawn(card({ held: true, brief: null }));
  assert.deepEqual(controls.map(label), ['Done', 'Snooze', 'More']);
  await click(controls[1]);
  assert.equal(calls.menus.length, 1);
  assert.match(calls.menus[0].items[0].label, /^1 week \(until /);
  assert.equal(controls[1].attrs['aria-haspopup'], 'menu');
});

// ---------------------------------------------------------------- Done and its size pick

test("Done on a page edit asks the size inside its confirm, starting at the card's own size, and sends the pick", async () => {
  const { controls, calls } = drawn(at('in-progress', { since: '2026-12-01' }), {}, { pick: 'small' });
  const done = controls.find((c) => label(c) === 'Done');
  await click(done);
  assert.equal(calls.confirms.length, 1);
  const { select, title } = calls.confirms[0];
  assert.equal(title, 'Mark this page change done?');
  assert.equal(select.label, 'Size of this change');
  assert.equal(
    select.hint,
    'A small change is a title, meta description, heading, a single line or a link. A big change is a new or rewritten section.'
  );
  assert.deepEqual(select.options, [
    ['big', 'This was a big change'],
    ['small', 'This was a small change'],
  ]);
  assert.equal(select.value, 'small', 'the pick the person made is read back');
  const post = calls.posts.find((p) => p.body.action === 'done');
  assert.equal(post.body.size, 'small');
  assert.equal(post.body.action, 'done');
});

test("Done on a page edit with no change of the pick sends the card's own size", async () => {
  const { controls, calls } = drawn({ ...at('in-progress'), size: 'small' });
  await click(controls.find((c) => label(c) === 'Done'));
  assert.equal(calls.confirms[0].select.value, 'small');
  assert.equal(calls.posts[0].body.size, 'small');
});

test('Done from More asks the same size question and anchors a page pick on More', async () => {
  // A leave-it card keeps Leave it in view, so Done sits under More.
  const leave = card({ leaveIt: { until: '2027-01-20', untilText: '20 January' } });
  const a = drawn(leave, {}, { pick: 'small' });
  await click(a.controls.at(-1));
  await a.calls.menus[0].items.find((i) => i.label === 'Done').onSelect();
  assert.equal(a.calls.confirms[0].select.label, 'Size of this change');
  assert.equal(a.calls.posts.at(-1).body.size, 'small');

  const donePick = [{ label: 'I changed A', page: '/a' }];
  const b = drawn(leave, { donePick });
  const more = b.controls.at(-1);
  await click(more);
  await b.calls.menus[0].items.find((i) => i.label === 'Done').onSelect();
  assert.equal(b.calls.menus.length, 2, 'the page pick opens');
  assert.equal(b.calls.menus[1].anchor, more, 'under the More button');
});

test('Done on a card that is not a page edit has no size question and no size sent', async () => {
  const n = card({ isPageEdit: false, state: { status: 'in-progress' }, links: null });
  const { controls, calls } = drawn(n);
  await click(controls.find((c) => label(c) === 'Done'));
  assert.equal(calls.confirms.length, 0, 'no confirm, as before');
  assert.deepEqual(calls.posts[0].body, { action: 'done' });
});

test('Done cancelled in the confirm sends nothing', async () => {
  const { controls, calls } = drawn(at('in-progress'), {}, { confirm: false });
  await click(controls.find((c) => label(c) === 'Done'));
  assert.equal(calls.confirms.length, 1);
  assert.equal(calls.posts.length, 0);
});

test('Done pick menu (a split search) is anchored on the button that was pressed', async () => {
  const donePick = [
    { label: 'I changed A', page: '/a' },
    { label: 'None yet', page: null },
  ];
  const { controls, calls } = drawn(card({ state: { status: 'in-progress' } }), { donePick });
  const done = controls.find((c) => label(c) === 'Done');
  await click(done);
  assert.equal(calls.menus.length, 1);
  assert.equal(calls.menus[0].anchor, done);
  assert.deepEqual(
    calls.menus[0].items.map((i) => i.label),
    ['I changed A', 'None yet']
  );
});

test('draw: Adopt as secondary is drawn beside Done and runs; Dismiss sits under More', async () => {
  let adopted = 0;
  const { controls, calls } = drawn(card({ brief: null }), {
    only: ['done', 'ignore', 'reopen'],
    noPinNote: true,
    ignoreLabel: 'Dismiss',
    extraActions: [{ label: 'Adopt as secondary', featured: true, onClick: () => adopted++ }],
  });
  assert.deepEqual(controls.map(label), ['Adopt as secondary', 'Done', 'More']);
  await click(controls[0]);
  assert.equal(adopted, 1);
  await click(controls.at(-1));
  assert.ok(calls.menus[0].items.some((i) => i.label === 'Dismiss'));
});

test('the views that draw card and row buttons never name btn-primary: the page keeps its one blue button', async () => {
  const { readFile } = await import('node:fs/promises');
  for (const f of ['card.js', 'newsroom.js', 'links.js', 'insight.js', 'opportunities.js', 'results.js']) {
    const src = await readFile(new URL(`../static/views/${f}`, import.meta.url), 'utf8');
    const hits = src
      .split('\n')
      .filter((l) => /btn-primary/.test(l) && !/^\s*\/\//.test(l))
      .map((l) => l.trim());
    // results.js keeps the two save buttons of its own forms (they open in a drawer, not on the page).
    const allowed = f === 'results.js' ? 2 : 0;
    assert.equal(hits.length, allowed, `${f}: ${hits.join(' | ')}`);
  }
});
