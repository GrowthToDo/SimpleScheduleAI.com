// The monthly AI search check: one folded section on the AI visibility page. Ten fixed questions go to
// Claude, six of them to ChatGPT and Gemini. The desk asks them all; an answer can also be pasted by hand.
//
// From the top: where this month stands, the one suggestion, wrong claims to correct, then one
// assistant at a time with four separate counts for each question. Assistants are never added up.
// GET /api/ai-audit sends everything; the rules live in lib/ai-audit.mjs.

import { segmented } from './panel.js';
import { fold, showFirst } from './show-more.js';

const CSS = `
.aa { display: grid; gap: 22px; padding-top: 8px; }
.aa h3 { font-size: 15px; font-weight: 650; margin: 0 0 6px; }
.aa p { margin: 0 0 6px; max-width: 76ch; overflow-wrap: anywhere; }
.aa-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
.aa-pick { padding: 14px 16px; border: 1px solid var(--accent-line); border-radius: var(--radius); background: var(--accent-wash); }
.aa-pick .aa-row, .aa-list .aa-row { margin-top: 8px; }
.aa-list { list-style: none; margin: 0; padding: 0; }
.aa-list > li { padding: 10px 0; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; }
.aa-qs { border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; }
.aa-q + .aa-q { border-top: 1px solid var(--line); }
.aa-q > summary, .aa-head { display: grid; grid-template-columns: minmax(0, 1fr) repeat(3, 72px) 106px; gap: 4px 12px; align-items: baseline; padding: 11px 14px; }
.aa-q > summary { cursor: pointer; list-style: none; }
.aa-none { grid-column: 2 / -1; font-size: 14px; }
.aa-head { font-size: 12.5px; color: var(--muted); background: var(--wash); border-bottom: 1px solid var(--line); }
.aa-q > summary::-webkit-details-marker { display: none; }
.aa-q > summary:hover, .aa-q[open] > summary { background: var(--wash); }
.aa-q-text { font-weight: 550; overflow-wrap: anywhere; }
.aa-m { position: relative; display: grid; font-variant-numeric: tabular-nums; }
.aa-m-name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.aa-m.is-some .aa-m-n { color: var(--accent-text); font-weight: 650; }
.aa-m.is-none .aa-m-n { color: var(--muted); }
.aa-in { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 28px; padding: 6px 14px 16px; }
.aa-in h4 { font-size: 13.5px; font-weight: 650; margin: 0 0 4px; }
.aa-rows { list-style: none; margin: 0; padding: 0; font-size: 14px; }
.aa-rows li { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 5px 0; border-bottom: 1px solid var(--line); }
.aa-rows .aa-t { min-width: min(100%, 140px); overflow-wrap: anywhere; }
.aa-rows .aa-n { white-space: nowrap; color: var(--muted); font-variant-numeric: tabular-nums; }
.aa-form { display: grid; gap: 12px; padding: 14px 16px; border: 1px solid var(--line); border-radius: var(--radius); }
.aa-form label { display: grid; gap: 5px; font-weight: 550; font-size: 14px; }
.aa-form .select { width: 100%; max-width: 100%; font-weight: 400; }
.aa-form .input { font-weight: 400; }
.aa-form ol { margin: 6px 0 0; padding-left: 20px; font-size: 14px; }
.aa-more { margin-top: 10px; }
.aa-more > summary { cursor: pointer; font-size: 14px; color: var(--muted); }
.aa-more > .aa-form { margin-top: 10px; }
@media (max-width: 760px) {
  .aa-q > summary { grid-template-columns: repeat(3, minmax(0, 1fr)) auto; gap: 8px; }
  .aa-head { display: none; }
  .aa-q-text, .aa-none { grid-column: 1 / -1; }
  .aa-m-name { position: static; width: auto; height: auto; clip-path: none; white-space: normal; font-size: 11.5px; color: var(--muted); }
  .aa-in { grid-template-columns: minmax(0, 1fr); }
  .aa-rows li { flex-wrap: wrap; gap: 2px 12px; }
}
`;

const MEASURES = [
  { key: 'found', label: 'Found' },
  { key: 'linked', label: 'Linked' },
  { key: 'named', label: 'Named' },
  { key: 'recommended', label: 'Recommended' },
];
const STATE = { new: 'New', again: 'Also last month', gone: 'Gone' };
const muted = (h, text) => h('p', { class: 'muted small' }, text);

export function auditFold(data, ctx) {
  if (!data) return null;
  const { h, api } = ctx;
  const box = h('div', {});
  // What the founder has picked stays picked when the numbers are read again.
  const pick = { assistant: 'claude', question: null, chat: 'temporary' };
  let now = data;
  const redraw = () => box.replaceChildren(h('style', {}, CSS), body(now, ctx, pick, again));
  const again = async () => {
    try {
      now = await api.get('/api/ai-audit');
    } catch (e) {
      ctx.toast(e.message, 'error');
    }
    redraw();
  };
  return fold(h, {
    title: 'Monthly AI search check',
    id: 'ai-audit',
    body: () => {
      redraw();
      return box;
    },
  });
}

// Send one change, then read everything again. A refusal is shown in the server's own words.
async function send(ctx, path, payload, done, again) {
  try {
    await ctx.api.post(path, payload);
    if (done) ctx.toast(done, 'success');
  } catch (e) {
    ctx.toast(e.message, 'error');
  }
  await again();
}

function body(data, ctx, pick, again) {
  const { h } = ctx;
  const results = h('div', {});
  const drawResults = () => results.replaceChildren(assistantPart(data, ctx, pick, again));
  drawResults();
  return h(
    'div',
    { class: 'aa' },
    statusPart(data, ctx),
    suggestionPart(data, ctx, again),
    gapsPart(data, ctx),
    unclearPart(data, ctx, again),
    correctionsPart(data, ctx, again),
    h(
      'div',
      {},
      segmented(h, {
        label: 'Show one assistant',
        options: data.assistants.map((a) => ({
          key: a.key,
          label: a.label,
          count: `${a.answers.finished} of ${a.answers.target}`,
        })),
        current: pick.assistant,
        onPick: (key) => {
          pick.assistant = key;
          drawResults();
        },
      })
    ),
    results,
    saidPart(data, ctx, again)
  );
}

function statusPart(data, ctx) {
  const { h } = ctx;
  const started = data.assistants.some((a) => a.answers.finished);
  const when =
    started || data.today >= data.due
      ? `${data.monthLabel}.`
      : `The ${data.monthLabel} check is due on ${data.dueText}. You can start earlier.`;
  return h(
    'div',
    {},
    h(
      'p',
      {},
      `${when} Claude gets ten fixed questions every month, and ChatGPT and Gemini get the six buyer ones, to see what it looks up, which pages it uses and what it says about us.`
    ),
    muted(
      h,
      'Found: our site came up in its searches. Linked: the answer links to us. Named: the answer says our name. Recommended: the answer lists us as a choice.'
    )
  );
}

function suggestionPart(data, ctx, again) {
  const { h } = ctx;
  const s = data.suggestion;
  if (!s.page) return h('div', {}, h('h3', {}, 'One thing to do this month'), h('p', { class: 'muted' }, s.why));
  const decide = (action, done) => () => send(ctx, '/api/ai-audit/suggestion', { action, page: s.page }, done, again);
  return h(
    'div',
    { class: 'aa-pick' },
    h('h3', {}, 'One thing to do this month'),
    h('p', {}, h('strong', {}, `${s.page}: `), s.todo),
    h('p', {}, s.finding),
    s.rival
      ? h(
          'p',
          {},
          h('a', { href: `https://${s.rival}`, target: '_blank', rel: 'noopener noreferrer' }, 'Open their page')
        )
      : null,
    h('p', { class: 'muted small' }, s.hypothesis),
    h('p', { class: 'muted small' }, s.test),
    s.state
      ? h(
          'p',
          { class: 'small' },
          s.state === 'added'
            ? 'Added to your plan. It waits behind the changes already there. Your week page says how many.'
            : 'Skipped for this month.'
        )
      : h(
          'div',
          { class: 'aa-row' },
          h(
            'button',
            { type: 'button', class: 'btn btn-primary btn-small', onclick: decide('add', 'Added to your plan.') },
            'Add to my plan'
          ),
          h(
            'button',
            { type: 'button', class: 'btn btn-small', onclick: decide('skip', 'Skipped for this month.') },
            'Skip this month'
          )
        )
  );
}

// One assistant recommends us and another does not. Told, with no button: the cause is not known.
function gapsPart(data, { h }) {
  if (!data.gaps?.length) return null;
  return h(
    'div',
    {},
    h('h3', {}, 'Where the assistants disagree'),
    data.gaps.map((g) => h('p', {}, g.text))
  );
}

// Sentences the desk will not guess about.
function unclearPart(data, ctx, again) {
  const { h, fmt } = ctx;
  if (!data.unclear?.length) return null;
  const say = (key, answer) => () => send(ctx, '/api/ai-audit/pick', { key, answer }, 'Saved.', again);
  return h(
    'div',
    {},
    h('h3', {}, `Does this recommend us? (${data.unclear.length})`),
    muted(h, 'These can be read two ways, so they are not counted until you say.'),
    h(
      'ul',
      { class: 'aa-list' },
      data.unclear.map((u) =>
        h(
          'li',
          {},
          h('div', {}, `"${u.text}"`),
          h(
            'div',
            { class: 'muted small' },
            `Said by ${u.assistants.join(' and ')} in ${fmt.plural(u.answers, 'answer', 'answers')} to "${u.question}"`
          ),
          h(
            'div',
            { class: 'aa-row' },
            h('button', { type: 'button', class: 'btn btn-small', onclick: say(u.key, 'yes') }, 'Yes, it does'),
            h('button', { type: 'button', class: 'btn btn-small', onclick: say(u.key, 'no') }, 'No, it does not')
          )
        )
      )
    )
  );
}

function correctionsPart(data, ctx, again) {
  const { h, fmt } = ctx;
  if (!data.corrections.length) return null;
  const mark = (key, status, done) => () => send(ctx, '/api/ai-audit/claim', { key, status }, done, again);
  return h(
    'div',
    {},
    h('h3', {}, `Wrong about us (${data.corrections.length})`),
    muted(h, 'Correct the page the claim comes from, not the assistant. The pages are the ones the answer linked to.'),
    h(
      'ul',
      { class: 'aa-list' },
      data.corrections.map((c) =>
        h(
          'li',
          {},
          h('div', {}, `"${c.text}"`),
          h('div', {}, c.why),
          h(
            'div',
            { class: 'muted small' },
            `Said by ${c.assistants.join(' and ')} in ${fmt.plural(c.answers, 'answer', 'answers')}.${
              c.pages.length
                ? ` It may come from: ${c.pages.join(', ')}.`
                : ' The answer did not show where it came from.'
            }`
          ),
          h(
            'div',
            { class: 'aa-row' },
            h(
              'button',
              { type: 'button', class: 'btn btn-small', onclick: mark(c.key, 'fixed', 'Marked fixed.') },
              'Mark fixed'
            ),
            h(
              'button',
              { type: 'button', class: 'btn btn-small btn-quiet', onclick: mark(c.key, 'not-wrong', 'Left out.') },
              'It is not wrong'
            )
          )
        )
      )
    )
  );
}

// ------------------------------------------------------------------ one assistant

function assistantPart(data, ctx, pick, again) {
  const { h } = ctx;
  const a = data.assistants.find((x) => x.key === pick.assistant);
  const apart = [
    a.answers.failed ? `${a.answers.failed} did not finish` : null,
    a.answers.personal ? `${a.answers.personal} from your normal account` : null,
    a.answers.setAside ? `${a.answers.setAside} that searched our name first, so it may know you` : null,
  ].filter(Boolean);
  return h(
    'div',
    { class: 'aa' },
    a.byHand ? askedPart(a, data, ctx, pick, again) : claudeRun(data, ctx, again),
    h(
      'div',
      {},
      h('h3', {}, `What ${a.label} did, question by question`),
      apart.length ? muted(h, `Kept apart and not counted: ${apart.join('; ')}.`) : null,
      h(
        'div',
        { class: 'aa-qs' },
        // The column names once on a wide screen; on a phone each number carries its own.
        h(
          'div',
          { class: 'aa-head', 'aria-hidden': 'true' },
          h('span', {}, 'Question'),
          MEASURES.map((m) => h('span', {}, m.label))
        ),
        a.questions.map((q) => questionRow(q, a, ctx, again))
      )
    ),
    searchesPart(a, data, ctx)
  );
}

// Where a run stands, with Stop while it is working and `start` (a button, or null) when it is not.
function runPart({ run, who, idle, status, stop, start }, ctx, again) {
  const { h, api } = ctx;
  const line = h('p', { class: 'muted' });
  const say = (r) => {
    const failed = r.failed ? ` ${r.failed} did not finish.` : '';
    line.replaceChildren(
      r.running
        ? `${who}: ${r.done} of ${r.total} answers saved.${failed}${r.question ? ` Now asking: "${r.question}"` : ''}`
        : r.stopped
          ? `It stopped after ${r.done} of ${r.total}. ${r.stopped}`
          : idle
    );
  };
  const follow = async () => {
    // The page draws in the background first; a panel no longer on screen stops asking.
    if (!line.isConnected) return;
    try {
      const r = await api.get(status);
      if (!r.running) return void (await again());
      say(r);
    } catch {
      // the next look will tell
    }
    setTimeout(follow, 4000);
  };
  say(run);
  if (!run.running) return h('div', {}, line, start);
  const t = setTimeout(follow, 3000);
  t?.unref?.(); // under node (the tests) a waiting timer must not hold the process open
  return h(
    'div',
    {},
    line,
    h(
      'button',
      { type: 'button', class: 'btn btn-small', onclick: () => send(ctx, stop, {}, null, async () => {}) },
      'Stop'
    )
  );
}

const startButton = (h, label, onclick) =>
  h('button', { type: 'button', class: 'btn btn-primary btn-small', onclick }, label);

function claudeRun(data, ctx, again) {
  const { h } = ctx;
  if (!data.run.running && !data.claude.available) return h('div', {}, muted(h, data.claude.reason));
  const start = async () => {
    const yes = await ctx.confirmBox({
      title: 'Ask Claude the ten questions?',
      body:
        `The desk will ask for ${data.left} answers, one at a time, with web search on and memory off. Each takes about half a minute.\n\n` +
        'It uses your Claude plan, so it counts towards your plan’s limit. There is no extra bill. You can stop it at any time and carry on later, but keep this Mac awake.',
      confirmLabel: 'Ask Claude',
    });
    if (yes) await send(ctx, '/api/ai-audit/run', { confirm: true }, 'Claude has started.', again);
  };
  return runPart(
    {
      run: data.run,
      who: 'Claude is working',
      idle: data.left ? `${data.left} of 50 answers still to ask this month.` : 'All 50 answers are in for this month.',
      status: '/api/ai-audit/status',
      stop: '/api/ai-audit/stop',
      start: data.left ? startButton(h, 'Ask Claude', start) : null,
    },
    ctx,
    again
  );
}

// ChatGPT and Gemini: one button for both, with pasting by hand folded under it.
function askedPart(a, data, ctx, pick, again) {
  const { h } = ctx;
  const s = data.service;
  const form = pasteForm(a, ctx, pick, again);
  if (!s) return form; // the desk has not been restarted yet
  const start = async () => {
    const yes = await ctx.confirmBox({
      title: 'Ask ChatGPT and Gemini?',
      body:
        `The desk will ask for ${s.left} answers through DataForSEO, as a visitor in the United States who is not signed in. Your own accounts are not used. It takes a few minutes.\n\n` +
        `It costs about ${s.cost} from your DataForSEO balance. You can stop it at any time: answers already being asked are still paid for and saved.`,
      confirmLabel: 'Ask them',
    });
    if (yes) await send(ctx, '/api/ai-audit/ask', { confirm: true }, 'ChatGPT and Gemini are being asked.', again);
  };
  return h(
    'div',
    {},
    runPart(
      {
        run: s.run,
        who: 'Asking ChatGPT and Gemini',
        idle: s.left
          ? `${s.left} of ${s.total} answers still to ask this month, about ${s.cost}.`
          : `All ${s.total} answers are in for this month.`,
        status: '/api/ai-audit/asked',
        stop: '/api/ai-audit/ask-stop',
        start: s.left ? startButton(h, 'Ask ChatGPT and Gemini', start) : null,
      },
      ctx,
      again
    ),
    s.left && !s.run.running
      ? h('details', { class: 'aa-more' }, h('summary', {}, 'Or paste an answer you asked for yourself'), form)
      : null
  );
}

function questionRow(q, a, ctx, again) {
  const { h } = ctx;
  const cell = (m) => {
    const c = q[m.key];
    const waiting = m.key === 'recommended' && q.unclear;
    const text = c.of ? `${c.yes} of ${c.of}` : waiting ? 'unclear' : 'not shown';
    const change = q.change[m.key];
    return h(
      'span',
      { class: `aa-m${c.yes ? ' is-some' : c.of ? '' : ' is-none'}` },
      h('span', { class: 'aa-m-name' }, m.label),
      h('span', { class: 'aa-m-n' }, text),
      change ? h('span', { class: 'small' }, change === 'up' ? 'up on before' : 'down on before') : null
    );
  };
  const inside = h('div', {});
  // One quiet note instead of four empty cells.
  const cells = q.finished
    ? MEASURES.map(cell)
    : h('span', { class: 'aa-none muted' }, q.failed ? 'No finished answer yet' : 'Not asked yet');
  const el = h(
    'details',
    { class: 'aa-q' },
    h(
      'summary',
      {},
      h(
        'span',
        { class: 'aa-q-text' },
        q.text,
        q.kind === 'diagnostic' ? h('span', { class: 'muted small' }, ' (names a vendor, so it is kept apart)') : null
      ),
      cells
    ),
    inside
  );
  el.addEventListener('toggle', () => {
    if (el.open) inside.replaceChildren(questionDetail(q, a, ctx, again));
  });
  return el;
}

const listBlock = (h, title, rows, empty) =>
  h(
    'div',
    {},
    h('h4', {}, title),
    rows.length
      ? showFirst(h, rows, {
          first: 6,
          noun: ['line', 'lines'],
          tag: 'ul',
          listClass: 'aa-rows',
          render: (r) => h('li', {}, h('span', { class: 'aa-t' }, r[0]), h('span', { class: 'aa-n' }, r[1])),
        })
      : muted(h, empty)
  );

function questionDetail(q, a, ctx, again) {
  const { h, fmt } = ctx;
  if (!q.finished && !q.runs.length)
    return h('div', { class: 'aa-in' }, muted(h, `${a.label} has not been asked yet.`));
  const used = (p) =>
    [p.found ? `found ${p.found}` : null, p.linked ? `linked ${p.linked}` : null].filter(Boolean).join(', ');
  return h(
    'div',
    { class: 'aa-in' },
    listBlock(
      h,
      'What it searched for',
      q.searches.map((s) => [s.label, fmt.plural(s.runs, 'answer', 'answers')]),
      `${a.label} did not show its searches.`
    ),
    listBlock(
      h,
      'Pages it used',
      q.pages.map((p) => [p.page ? `${p.page} (ours)` : p.url, used(p)]),
      'No pages were shown.'
    ),
    listBlock(
      h,
      'Names in the answers',
      q.names.map((n) => [n.name, `named ${n.named}, recommended ${n.recommended}`]),
      'No name on the desk’s list was mentioned.'
    ),
    a.byHand
      ? h(
          'div',
          {},
          h('h4', {}, 'Saved answers'),
          h(
            'ul',
            { class: 'aa-rows' },
            q.runs.map((r, i) =>
              h(
                'li',
                {},
                h('span', { class: 'aa-t' }, `Answer ${i + 1}${r.kind === 'personalized' ? ', normal account' : ''}`),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'btn btn-small btn-quiet',
                    onclick: () => send(ctx, '/api/ai-audit/remove', { id: r.id }, 'Removed.', again),
                  },
                  'Remove'
                )
              )
            )
          )
        )
      : null
  );
}

function searchesPart(a, data, ctx) {
  const { h, fmt } = ctx;
  const groups = a.searches;
  const pages = a.foundNotLinked;
  if (!groups.length && !pages.length) return null;
  return h(
    'div',
    { class: 'aa-in', style: { padding: '0' } },
    listBlock(
      h,
      data.comparedWithLabel ? `Searches, against ${data.comparedWithLabel}` : 'Searches',
      groups.map((g) => [
        g.label,
        [g.runs ? fmt.plural(g.runs, 'answer', 'answers') : null, STATE[g.state]].filter(Boolean).join(', '),
      ]),
      `${a.label} did not show its searches.`
    ),
    listBlock(
      h,
      'Our pages it found but never linked to',
      pages.map((p) => [p.page, fmt.plural(p.found, 'answer', 'answers')]),
      'None this month.'
    )
  );
}

// ------------------------------------------------------------------ an answer asked by hand

function pasteForm(a, ctx, pick, again) {
  const { h } = ctx;
  const wants = (q) => a.perQuestion - q.finished;
  const first = a.questions.find((q) => wants(q) > 0) ?? a.questions[0];
  if (!a.questions.some((q) => q.key === pick.question && wants(q) > 0)) pick.question = first.key;
  const select = h(
    'select',
    { class: 'select', onchange: () => (pick.question = select.value) },
    a.questions.map((q) =>
      h('option', { value: q.key, selected: q.key === pick.question }, `${q.text} (${q.finished} of ${a.perQuestion})`)
    )
  );
  const text = h('textarea', {
    class: 'input',
    placeholder: 'Paste the answer here',
    autocomplete: 'off',
    spellcheck: 'false',
  });
  const copy = async () => {
    const ok = await ctx.copyText(a.questions.find((q) => q.key === pick.question).text);
    ctx.toast(ok ? 'Question copied.' : 'The question could not be copied.', ok ? 'success' : 'error');
  };
  const save = h('button', { type: 'button', class: 'btn btn-primary btn-small' }, 'Save this answer');
  save.addEventListener('click', async () => {
    const pasted = text.value;
    if (!pasted.trim()) return ctx.toast('Paste the answer first.', 'error');
    text.value = ''; // it may hold sign-in details, so it does not stay on the screen
    save.disabled = true;
    try {
      const query = `question=${pick.question}&assistant=${a.key}&chat=${pick.chat}`;
      const r = await ctx.api.post(`/api/ai-audit/paste?${query}`, pasted);
      ctx.toast(keptText(r, ctx), 'success');
      await again();
    } catch (e) {
      ctx.toast(e.message, 'error');
      save.disabled = false;
    }
  });
  return h(
    'div',
    { class: 'aa-form' },
    h(
      'p',
      {},
      `Ask ${a.label} each question ${a.perQuestion === 1 ? 'once' : `${a.perQuestion} times`}, in a new Temporary Chat every time. Then press the copy button under the answer and paste it here.`
    ),
    h('label', {}, 'Question', select),
    h(
      'div',
      { class: 'aa-row' },
      h('button', { type: 'button', class: 'btn btn-small', onclick: copy }, 'Copy the question'),
      segmented(h, {
        label: 'Kind of chat',
        options: [
          { key: 'temporary', label: 'Temporary Chat' },
          { key: 'normal', label: 'My normal chat' },
        ],
        current: pick.chat,
        onPick: (key) => (pick.chat = key),
      })
    ),
    h('label', {}, 'Answer', text),
    h('div', { class: 'aa-row' }, save),
    muted(
      h,
      'The desk keeps the pages, searches, names and what is said about us. The answer itself, sign-in details and other chats are not saved.'
    ),
    a.key === 'chatgpt'
      ? h(
          'details',
          { class: 'aa-more' },
          h('summary', {}, 'Also keep what ChatGPT searched for (optional)'),
          h(
            'ol',
            {},
            h('li', {}, 'In Chrome, before you ask, press Option, Command and I together, then choose Network.'),
            h('li', {}, 'Ask the question and wait for the answer to finish.'),
            h('li', {}, 'In the list, click the row named conversation, then the Response tab.'),
            h('li', {}, 'Click inside the text, press Command and A, then Command and C, and paste it above.'),
            h('li', {}, 'Never use Copy as cURL or Save as HAR. Those hold your sign-in, and the desk refuses them.')
          )
        )
      : null
  );
}

function keptText(r, ctx) {
  const { fmt } = ctx;
  const k = r.kept;
  const parts = [
    k.searches === null ? null : fmt.plural(k.searches, 'search', 'searches'),
    k.found === null ? null : `${fmt.plural(k.found, 'page', 'pages')} it found`,
    k.linked === null ? null : `${fmt.plural(k.linked, 'page', 'pages')} it linked to`,
    fmt.plural(k.names, 'name', 'names'),
  ].filter(Boolean);
  const apart = r.setAside
    ? ' It searched our name first, so it is kept apart.'
    : r.kind === 'personalized'
      ? ' It came from your normal account, so it is kept apart.'
      : '';
  return `Saved. Kept: ${parts.join(', ')}.${apart}`;
}

// ------------------------------------------------------------------ what was said about us

function saidPart(data, ctx, again) {
  const { h } = ctx;
  if (!data.saidAboutUs.length) return null;
  return h(
    'details',
    { class: 'aa-more' },
    h('summary', {}, `Everything else they said about us (${data.saidAboutUs.length})`),
    showFirst(h, data.saidAboutUs, {
      first: 8,
      noun: ['line', 'lines'],
      tag: 'ul',
      listClass: 'aa-rows',
      render: (c) =>
        h(
          'li',
          {},
          h('span', { class: 'aa-t' }, `${c.text} `, h('span', { class: 'muted small' }, c.assistant)),
          h(
            'button',
            {
              type: 'button',
              class: 'btn btn-small btn-quiet',
              onclick: () =>
                send(ctx, '/api/ai-audit/claim', { key: c.key, status: 'wrong' }, 'Added to Wrong about us.', again),
            },
            'This is wrong'
          )
        ),
    })
  );
}
