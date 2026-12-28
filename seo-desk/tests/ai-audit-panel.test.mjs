import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { installDocument, fakeH, textOf, walk, hasClass, clickAsync, fireNow } from './helpers/fake-dom.mjs';

// The monthly AI search check on the AI visibility page, drawn with the shared strict stand-in for the
// browser from the real view of invented runs.

const audit = await import('../lib/ai-audit.mjs');
const { auditFold } = await import('../static/views/ai-audit.js');
await import('../static/views/ai.js');
installDocument();

const run = (over = {}) => ({
  id: 'r1',
  assistant: 'claude',
  questionId: 'outsource',
  kind: 'neutral',
  status: 'ok',
  date: '2027-01-04',
  model: 'claude-invented',
  searches: ['nurse schedule service'],
  retrieved: ['simplescheduleai.com/pricing', 'rival.example/guide'],
  cited: ['rival.example/guide'],
  mentioned: ['UKG'],
  recommended: ['UKG'],
  claims: [],
  setAside: false,
  ...over,
});
const five = (over) => Array.from({ length: 5 }, (_, i) => run({ id: `c${i}`, ...over }));
const dataOf = (runs, over = {}, more = {}) => ({
  ...audit.auditView({ month: '2027-01', runs, live: new Set(['/pricing']), ...over }),
  monthLabel: 'January 2027',
  comparedWithLabel: null,
  due: '2027-01-04',
  dueText: '4 January 2027',
  today: '2027-01-04',
  run: { running: false, total: 0, done: 0, failed: 0, question: null, stopped: null },
  left: 50 - runs.length,
  claude: { available: true, reason: null },
  ...more,
});

const makeCtx = (over = {}) => {
  const calls = [];
  const toasts = [];
  return {
    calls,
    toasts,
    h: fakeH,
    fmt: { num: String, plural: (n, a, b) => `${n} ${n === 1 ? a : b}` },
    toast: (m, kind) => toasts.push([m, kind]),
    confirmBox: async (o) => (calls.push(['confirm', o.title, o.body]), true),
    copyText: async (t) => (calls.push(['copy', t]), true),
    api: {
      get: async (p) => (calls.push(['get', p]), over.next ?? dataOf([])),
      post: async (p, b) => {
        calls.push(['post', p, b]);
        if (over.fail) throw new Error(over.fail);
        return {
          id: 'x',
          kept: { searches: null, found: null, linked: 2, names: 1 },
          kind: 'neutral',
          setAside: false,
        };
      },
    },
  };
};
const draw = (data, ctx = makeCtx()) => {
  const el = auditFold(data, ctx);
  el.openFold();
  return el;
};
const button = (el, text) => walk(el).find((e) => e.tag === 'button' && textOf(e).startsWith(text));
const settle = () => new Promise((r) => setTimeout(r, 5));

test('it is one fold, closed at first, and draws nothing until it is opened', () => {
  const el = auditFold(dataOf([]), makeCtx());
  assert.equal(el.tag, 'details');
  assert.equal(el.open, false);
  assert.equal(textOf(el), 'Monthly AI search check');
  assert.equal(auditFold(null, makeCtx()), null, 'a failed read costs only this section');
});

test('before the first run it says when the check is due and what to press', () => {
  const text = textOf(draw(dataOf([], {}, { today: '2027-01-02' })));
  assert.match(text, /due on 4 January 2027/);
  assert.match(text, /0 of 50/);
  assert.equal((text.match(/Not asked yet/g) ?? []).length, 10, 'one quiet note a question');
  assert.equal(/[–—]/.test(text), false, 'no em or en dash');
});

test('the four results are separate columns with their own counts, for one assistant at a time', () => {
  const el = draw(dataOf([...five(), run({ id: 'g1', assistant: 'chatgpt', retrieved: null, cited: null })]));
  const row = () => textOf(walk(el).find((e) => hasClass(e, 'aa-q')));
  assert.match(row(), /Found5 of 5/);
  assert.match(row(), /Linked0 of 5/);
  assert.match(row(), /Named0 of 5/);
  assert.match(row(), /Recommended0 of 5/);
  fireNow(button(el, 'ChatGPT'), 'click', {});
  assert.match(row(), /Foundnot shown/, 'not available is not zero');
  assert.match(row(), /Named0 of 1/);
  assert.equal(/average|score/i.test(textOf(el)), false);
});

test('the suggestion shows its evidence, says it is a hypothesis, and adds only on a press', async () => {
  const ctx = makeCtx();
  const el = draw(dataOf(five()), ctx);
  assert.match(textOf(el), /Claude found \/pricing in 5 of 5 answers and linked to it in none/);
  assert.match(textOf(el), /Hypothesis:/);
  assert.equal(ctx.calls.length, 0);
  await clickAsync(button(el, 'Add to the week'));
  await settle();
  assert.deepEqual(ctx.calls[0], ['post', '/api/ai-audit/suggestion', { action: 'add', page: '/pricing' }]);
});

test('a decided suggestion has no buttons', () => {
  const choice = {
    page: '/pricing',
    finding: 'Seen.',
    hypothesis: 'Hypothesis: x',
    todo: 'Do.',
    test: 'T.',
    state: 'added',
  };
  const el = draw(dataOf(five(), { choice }));
  assert.match(textOf(el), /Added to the week/);
  assert.equal(button(el, 'Add to the week'), undefined);
});

test('asking Claude is confirmed first and says it uses the plan, not money', async () => {
  const ctx = makeCtx();
  const el = draw(dataOf([]), ctx);
  await clickAsync(button(el, 'Ask Claude'));
  await settle();
  assert.match(ctx.calls[0][2], /50 answers/);
  assert.match(ctx.calls[0][2], /Claude plan/);
  assert.deepEqual(ctx.calls[1], ['post', '/api/ai-audit/run', { confirm: true }]);
});

test('while Claude is working the panel shows how far it is and offers Stop', () => {
  const el = draw(
    dataOf(
      [],
      {},
      { run: { running: true, total: 50, done: 12, failed: 1, question: 'An invented question?', stopped: null } }
    )
  );
  assert.match(textOf(el), /12 of 50/);
  assert.match(textOf(el), /1 did not finish/);
  assert.ok(button(el, 'Stop'));
  assert.equal(button(el, 'Ask Claude'), undefined);
});

const service = (over = {}) => ({
  service: {
    run: { running: false, total: 0, done: 0, failed: 0, stopped: null },
    left: 24,
    total: 24,
    cost: '$0.10',
    ...over,
  },
});

test('one button asks ChatGPT and Gemini, and says what it costs before it asks', async () => {
  for (const name of ['ChatGPT', 'Gemini']) {
    const ctx = makeCtx();
    const el = draw(dataOf([], {}, service()), ctx);
    fireNow(button(el, name), 'click', {});
    assert.match(textOf(el), /24 of 24 answers still to ask/);
    await clickAsync(button(el, 'Ask ChatGPT and Gemini'));
    await settle();
    assert.match(ctx.calls[0][2], /about \$0\.10/);
    assert.match(ctx.calls[0][2], /DataForSEO/);
    assert.deepEqual(ctx.calls[1], ['post', '/api/ai-audit/ask', { confirm: true }]);
  }
});

test('while ChatGPT and Gemini are being asked it shows how far it is; when all are in there is no button', () => {
  const run = { running: true, total: 24, done: 7, failed: 1, stopped: null };
  let el = draw(dataOf([], {}, service({ run })));
  fireNow(button(el, 'ChatGPT'), 'click', {});
  assert.match(textOf(el), /7 of 24 answers saved/);
  assert.match(textOf(el), /1 did not finish/);
  assert.ok(button(el, 'Stop'));
  assert.equal(button(el, 'Ask ChatGPT and Gemini'), undefined);
  el = draw(dataOf([], {}, service({ left: 0 })));
  fireNow(button(el, 'Gemini'), 'click', {});
  assert.match(textOf(el), /All 24 answers are in/);
  assert.equal(button(el, 'Ask ChatGPT and Gemini'), undefined);
});

test('a run that stopped says why and can be carried on', () => {
  const run = {
    running: false,
    total: 24,
    done: 3,
    failed: 3,
    stopped: 'It failed three times in a row, so it stopped.',
  };
  const el = draw(dataOf([], {}, service({ run, left: 21 })));
  fireNow(button(el, 'ChatGPT'), 'click', {});
  assert.match(textOf(el), /stopped after 3 of 24.*three times in a row/);
  assert.ok(button(el, 'Ask ChatGPT and Gemini'));
});

test('a paste goes out as plain text with its question, and the box is emptied at once', async () => {
  const ctx = makeCtx();
  const el = draw(dataOf([]), ctx);
  fireNow(button(el, 'ChatGPT'), 'click', {});
  const box = walk(el).find((e) => e.tag === 'textarea');
  box.value = 'An answer.';
  await clickAsync(button(el, 'Save this answer'));
  await settle();
  assert.deepEqual(ctx.calls[0], [
    'post',
    '/api/ai-audit/paste?question=outsource&assistant=chatgpt&chat=temporary',
    'An answer.',
  ]);
  assert.equal(box.value, '');
  assert.match(ctx.toasts[0][0], /Kept: 2 pages it linked to, 1 name/);
});

test('a refused paste says why, and the box is emptied too', async () => {
  const ctx = makeCtx({ fail: 'That chat is about a different question, so nothing was kept.' });
  const el = draw(dataOf([]), ctx);
  fireNow(button(el, 'Gemini'), 'click', {});
  const box = walk(el).find((e) => e.tag === 'textarea');
  box.value = 'Something private';
  await clickAsync(button(el, 'Save this answer'));
  await settle();
  assert.equal(box.value, '');
  assert.deepEqual(ctx.toasts[0], ['That chat is about a different question, so nothing was kept.', 'error']);
});

test('a wrong claim is listed as a correction with where it may come from', async () => {
  const ctx = makeCtx();
  const el = draw(
    dataOf([
      run({
        claims: [{ text: 'It has a free trial.', wrong: ['free-trial'] }],
        cited: ['listing.example/simple-schedule'],
      }),
    ]),
    ctx
  );
  assert.match(textOf(el), /It has a free trial\./);
  assert.match(textOf(el), /There is no free trial\./);
  assert.match(textOf(el), /listing\.example\/simple-schedule/);
  await clickAsync(button(el, 'Mark fixed'));
  await settle();
  assert.deepEqual(ctx.calls[0], ['post', '/api/ai-audit/claim', { key: 'free-trial', status: 'fixed' }]);
});

test('an unclear sentence is asked about with a plain yes and no', async () => {
  const ctx = makeCtx();
  const said = 'Start with UKG, SimpleScheduleAI is too new.';
  const el = draw(dataOf([run({ unsure: [said] })]), ctx);
  assert.match(textOf(el), /Does this recommend us\?/);
  assert.match(textOf(el), /Recommendedunclear/, 'not a miss while it waits');
  await clickAsync(button(el, 'No, it does not'));
  await settle();
  assert.deepEqual(ctx.calls[0], ['post', '/api/ai-audit/pick', { key: audit.claimKey(said), answer: 'no' }]);
});

test('assistants that disagree are shown without a button to change a page', () => {
  const of = (assistant, n, names) =>
    Array.from({ length: n }, () => run({ assistant, questionId: 'outsource', recommended: names }));
  const el = draw(dataOf([...of('claude', 5, ['SimpleScheduleAI']), ...of('chatgpt', 3, [])]));
  assert.match(textOf(el), /Where the assistants disagree/);
  assert.match(textOf(el), /ChatGPT in 0 of 3/);
  assert.doesNotMatch(textOf(el), /Add to the week/);
});

test('data from before the desk restarts still draws', () => {
  const old = dataOf(five());
  delete old.gaps;
  assert.doesNotMatch(textOf(draw(old)), /disagree/);
});

test('a rival page in the suggestion can be opened', () => {
  const el = draw(dataOf(five()));
  const link = walk(el).find((e) => e.tag === 'a' && /Open their page/.test(textOf(e)));
  assert.equal(link.getAttribute?.('href') ?? link.href, 'https://rival.example/guide');
});

test('answers kept apart are said, never counted', () => {
  const el = draw(dataOf([run({ kind: 'personalized' }), run({ id: 'f', status: 'failed' })]));
  assert.match(textOf(el), /1 from your normal account/);
  assert.match(textOf(el), /1 did not finish/);
});

test('the page draws it after the split, with no colour literal and no dash', () => {
  const page = fs.readFileSync(new URL('../static/views/ai.js', import.meta.url), 'utf8');
  assert.ok(page.indexOf('splitSection(split, ctx),') < page.indexOf('auditFold(audit, ctx),'));
  const src = fs.readFileSync(new URL('../static/views/ai-audit.js', import.meta.url), 'utf8');
  assert.equal(/#[0-9a-f]{3,8}\b|rgba?\(/i.test(src), false);
  assert.equal(/[–—]/.test(src), false);
});
