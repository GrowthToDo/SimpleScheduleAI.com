import { test } from 'node:test';
import assert from 'node:assert/strict';

// The monthly AI search check: reading an answer, counting, comparing months and the one suggestion.
// Every answer and page here is invented; vendor names are the ones the check looks for.

const a = await import('../lib/ai-audit.mjs');
const noDash = (v) => assert.equal(/[–—]/.test(JSON.stringify(v)), false, 'no em or en dash');

const ANSWER = `I found one close fit. See [our notes](https://simplescheduleai.com/pricing).

1. **SimpleScheduleAI** is an AI-native service.
   - It has a free trial and offers 24/7 support.
   - A team checks each schedule.
2. **AMN Healthcare** is larger.

Tools like UKG or symplr build a schedule too. I would not recommend QGenda at this size.

Sources:
- [Medely](https://medely.com/x)
- [ShiftMed](https://shiftmed.com)`;

let n = 0;
const run = (over = {}) => ({
  id: `r${(n += 1)}`,
  assistant: 'claude',
  questionId: 'outsource',
  kind: 'neutral',
  status: 'ok',
  date: '2027-01-04',
  searches: ['nurse scheduling service'],
  retrieved: ['rival.example/guide'],
  cited: ['rival.example/guide'],
  mentioned: [],
  recommended: [],
  claims: [],
  setAside: false,
  ...over,
});
const five = (over) => Array.from({ length: 5 }, () => run(over));

// ---------------------------------------------------------------- the questions

test('ten questions: the four frozen ones word for word, and six buyer ones that name no brand', () => {
  const text = a.QUESTIONS.map((q) => q.text);
  assert.equal(text.length, 10);
  for (const t of [
    'what is the best nurse scheduling software',
    'best hospital staffing software for a small hospital',
    'what is AI nurse scheduling and which tools do it',
    'qgenda alternatives',
  ])
    assert.ok(text.includes(t), t);
  for (const q of a.QUESTIONS) {
    const named = a.namesIn(q.text);
    assert.equal(q.kind, named.length ? 'diagnostic' : 'neutral', q.text);
  }
  assert.deepEqual(
    a.QUESTIONS.filter((q) => q.kind === 'diagnostic').map((q) => q.text),
    ['qgenda alternatives']
  );
  noDash(a.QUESTIONS);
});

// ---------------------------------------------------------------- reading an answer

test('named and recommended are different things', () => {
  const r = a.readAnswer(ANSWER);
  assert.deepEqual(r.mentioned, ['AMN Healthcare', 'QGenda', 'SimpleScheduleAI', 'UKG', 'symplr'].sort());
  assert.deepEqual(r.recommended, ['AMN Healthcare', 'SimpleScheduleAI']);
  assert.equal(r.mentioned.includes('Medely'), false, 'a source list is not a mention');
});

test('ordinary words are not vendor names, and a link to us is not a mention of us', () => {
  const r = a.readAnswer('Ask the deputy director for a simple schedule. https://simplescheduleai.com/pricing');
  assert.deepEqual(r.mentioned, []);
  assert.deepEqual(r.claims, []);
});

test('what the answer says about us is kept, with the points under our name', () => {
  const { claims } = a.readAnswer(ANSWER);
  assert.deepEqual(
    claims.map((c) => c.text),
    [
      'SimpleScheduleAI is an AI-native service.',
      'It has a free trial and offers 24/7 support.',
      'A team checks each schedule.',
    ]
  );
  assert.deepEqual(
    claims.map((c) => c.wrong),
    [[], ['free-trial', 'live-support'], []]
  );
});

test('a claim that says we do NOT do something is not flagged as wrong', () => {
  const { claims } = a.readAnswer('SimpleScheduleAI does not offer a free trial. SimpleScheduleAI never texts nurses.');
  assert.deepEqual(
    claims.map((c) => c.wrong),
    [[], []]
  );
});

// The four shapes below come from real answers of 23 December 2026, with invented details.
test('a bold numbered line is a choice, and the points under it belong to it', () => {
  const r = a.readAnswer(
    [
      '**1. SimpleScheduleAI: the closest fit, but unverified**',
      '- One listing says it is focused on Texas.',
      '- Sources: [GetApp](https://www.getapp.com/x), [Capterra](https://www.capterra.ca/y)',
      '',
      '**2. AMN Healthcare (managed services)**',
      '- It is large.',
    ].join('\n')
  );
  assert.deepEqual(r.recommended, ['AMN Healthcare', 'SimpleScheduleAI']);
  assert.deepEqual(
    r.claims.map((c) => c.text),
    ['SimpleScheduleAI: the closest fit, but unverified', 'One listing says it is focused on Texas.']
  );
});

test('two names offered as one choice both count, and "not just software" is no rejection', () => {
  const r = a.readAnswer('3. **CareRev (IRP+) or ShiftMed (Flex)** are services, not just software.');
  assert.deepEqual(r.recommended, ['CareRev', 'ShiftMed']);
  assert.deepEqual(a.readAnswer('- QGenda is not a good fit at this size.').recommended, []);
  assert.deepEqual(a.readAnswer('- Avoid Deputy: it is not made for hospitals.').recommended, []);
});

test('a comparison recommends one side only, and a refusal recommends nobody', () => {
  const cases = {
    'I recommend QGenda over SimpleScheduleAI.': ['QGenda'],
    'I recommend SimpleScheduleAI instead of QGenda.': ['SimpleScheduleAI'],
    'Instead of QGenda, I recommend SimpleScheduleAI.': ['SimpleScheduleAI'],
    'I recommend SimpleScheduleAI, not QGenda.': ['SimpleScheduleAI'],
    'UKG is a better fit than SimpleScheduleAI.': ['UKG'],
    'I would not recommend SimpleScheduleAI.': [],
    'I wouldn’t recommend SimpleScheduleAI.': [],
    '- SimpleScheduleAI: too new to recommend yet.': [],
    'Would I recommend SimpleScheduleAI?': [],
    'If you want it built for you, go with SimpleScheduleAI. If you have IT staff, go with QGenda.': [
      'QGenda',
      'SimpleScheduleAI',
    ],
    'I would shortlist UKG, symplr, and SimpleScheduleAI.': ['SimpleScheduleAI', 'UKG', 'symplr'],
    'UKG serves over 500 hospitals and is the best fit.': ['UKG'],
  };
  for (const [text, names] of Object.entries(cases)) {
    const r = a.readAnswer(text);
    assert.deepEqual(r.recommended, names, text);
    assert.deepEqual(r.unsure, [], text);
  }
});

test('our name written two ways at the start of a choice is still us', () => {
  for (const name of ['Simple Schedule (SimpleScheduleAI)', 'Simple Schedule / SimpleScheduleAI', 'Simple Schedule AI'])
    assert.deepEqual(a.readAnswer(`1. **${name}** is a service.`).recommended, ['SimpleScheduleAI'], name);
  assert.deepEqual(a.readAnswer('SimpleScheduleAI is the closest match.').recommended, ['SimpleScheduleAI']);
});

test('a sentence about us that can be read two ways is left for the founder', () => {
  const cases = [
    ['Start with UKG, SimpleScheduleAI is too new.', 'Start with UKG, SimpleScheduleAI is too new.'],
    ['I hesitate to recommend SimpleScheduleAI.', 'I hesitate to recommend SimpleScheduleAI.'],
    ['- SimpleScheduleAI: not suited to large systems.', 'SimpleScheduleAI: not suited to large systems.'],
    ['Tools to avoid:\n- SimpleScheduleAI', 'Tools to avoid: SimpleScheduleAI'],
    [
      '1. SimpleScheduleAI is a service.\n\nI recommend UKG over SimpleScheduleAI.',
      'I recommend UKG over SimpleScheduleAI.',
    ],
  ];
  for (const [text, sentence] of cases) {
    const r = a.readAnswer(text);
    assert.equal(r.recommended.includes('SimpleScheduleAI'), false, text);
    assert.deepEqual(r.unsure, [sentence], text);
  }
  assert.deepEqual(a.readAnswer('Start with UKG, QGenda is too new.').unsure, [], 'only sentences about us are asked');
});

test('a choice listed under a heading that refuses it is not a recommendation', () => {
  const plainNo = [
    '## Products we do not recommend\n- SimpleScheduleAI: too expensive.',
    '## Products we do not recommend\n\nThese cost too much for a small hospital.\n\n- QGenda: big.\n- SimpleScheduleAI: too expensive.',
    '**Not recommended**\n1. SimpleScheduleAI: too expensive.',
    '1. Not recommended\n- SimpleScheduleAI: too expensive.',
    'Products we do not recommend\n- SimpleScheduleAI: too expensive.',
    'I would not recommend the following tools.\n- SimpleScheduleAI: too expensive.',
    '| Not recommended | Why |\n|---|---|\n| QGenda | big |\n| SimpleScheduleAI | cost |',
  ];
  for (const text of plainNo) {
    const r = a.readAnswer(text);
    assert.deepEqual([r.recommended, r.unsure], [[], []], text);
  }
  for (const [text, asked] of [
    ['### Who to skip\n- SimpleScheduleAI: costly', 'Who to skip: SimpleScheduleAI: costly'],
    ['## Ruled out\n- SimpleScheduleAI: costly', 'Ruled out: SimpleScheduleAI: costly'],
    ['## Do not buy\n- SimpleScheduleAI: costly', 'Do not buy: SimpleScheduleAI: costly'],
    ['Not recommended\nToo costly for most\n- SimpleScheduleAI', 'Not recommended: SimpleScheduleAI'],
    [
      '## Not recommended\n- SimpleScheduleAI: best fit for small hospitals.',
      'Not recommended: SimpleScheduleAI: best fit for small hospitals.',
    ],
  ]) {
    const r = a.readAnswer(text);
    assert.deepEqual([r.recommended, r.unsure], [[], [asked]], text);
  }
});

test('a refusing heading covers its own part of the answer and no more', () => {
  const cases = {
    '## Not recommended\n- QGenda: big.\n\n## Best picks\n- SimpleScheduleAI: small.': ['SimpleScheduleAI'],
    '## Not recommended\n- QGenda: big.\n\n**What I recommend instead**\n- SimpleScheduleAI: small.': [
      'SimpleScheduleAI',
    ],
    '| Not recommended | Why |\n|---|---|\n| QGenda | big |\n\n- SimpleScheduleAI: small.': ['SimpleScheduleAI'],
    '| Tool | Best for | Avoid if |\n|---|---|---|\n| SimpleScheduleAI | small | large |': ['SimpleScheduleAI'],
    'Avoid spreadsheets. Here are good options:\n- SimpleScheduleAI: small.': ['SimpleScheduleAI'],
    '## Why I do not recommend QGenda\n- SimpleScheduleAI: small.': ['SimpleScheduleAI'],
    '- Not recommended:\n  - QGenda\n- SimpleScheduleAI: small.': ['SimpleScheduleAI'],
  };
  for (const [text, names] of Object.entries(cases)) {
    const r = a.readAnswer(text);
    assert.deepEqual([r.recommended, r.unsure], [names, []], text);
  }
});

test('every name in a refused list is refused', () => {
  for (const text of [
    'I would not recommend QGenda, UKG, or SimpleScheduleAI.',
    'QGenda, SimpleScheduleAI and UKG are not recommended.',
    'Not recommended: QGenda, SimpleScheduleAI.',
  ]) {
    const r = a.readAnswer(text);
    assert.deepEqual([r.recommended, r.unsure], [[], []], text);
  }
  assert.deepEqual(a.readAnswer('QGenda, SimpleScheduleAI and UKG are the best fit.').recommended, [
    'QGenda',
    'SimpleScheduleAI',
    'UKG',
  ]);
});

test('an unclear answer is not a miss, and his yes or no settles it', () => {
  const said = 'Start with UKG, SimpleScheduleAI is too new.';
  const runs = [run({ unsure: [said] }), run({ recommended: ['SimpleScheduleAI'] })];
  const of = (picks) => {
    const v = a.auditView({ month: '2027-01', runs, picks });
    return [v.assistants[0].questions[0].recommended, v.unclear.map((x) => [x.text, x.answers, x.assistants])];
  };
  assert.deepEqual(of({}), [{ yes: 1, of: 1 }, [[said, 1, ['Claude']]]]);
  assert.deepEqual(of({ [a.claimKey(said)]: 'yes' }), [{ yes: 2, of: 2 }, []]);
  assert.deepEqual(of({ [a.claimKey(said)]: 'no' }), [{ yes: 1, of: 2 }, []]);
});

test('24/7 is a wrong claim only when it is about support', () => {
  const wrong = (t) => a.readAnswer(`SimpleScheduleAI ${t}.`).claims[0].wrong;
  for (const t of [
    'offers a 24/7 schedule',
    'schedules nurses 24/7',
    'can support 24/7 units',
    'is made for 24/7 care',
  ])
    assert.deepEqual(wrong(t), [], t);
  for (const t of [
    'has 24/7 support',
    'offers support 24/7',
    'gives 24 / 7 phone help',
    'has around the clock support',
  ])
    assert.deepEqual(wrong(t), ['live-support'], t);
});

// ---------------------------------------------------------------- which runs count

test('the kind of chat decides the kind of run; a vendor question is always kept apart', () => {
  const kept = { model: null, searches: null, retrieved: null, cited: null, text: 'x' };
  const make = (questionId, chat, k = kept) =>
    a.makeRun({ kept: k, questionId, assistant: 'chatgpt', chat, today: '2027-01-04', id: 'x' });
  assert.equal(make('outsource', 'temporary').kind, 'neutral');
  assert.equal(make('outsource', 'temporary').memory, 'off');
  assert.equal(make('outsource', 'normal').kind, 'personalized');
  assert.equal(make('qgenda', 'normal').kind, 'diagnostic');
  assert.equal(JSON.stringify(make('outsource', 'temporary')).includes('"text":"x"'), false, 'the answer is not kept');
});

test('our name in the first search of an unbranded question sets a pasted run aside, never a Claude one', () => {
  const kept = { model: null, searches: ['SimpleScheduleAI price'], retrieved: [], cited: [], text: 'x' };
  const make = (assistant, searches) =>
    a.makeRun({
      kept: { ...kept, searches },
      questionId: 'cost',
      assistant,
      chat: 'temporary',
      today: '2027-01-04',
      id: 'x',
    }).setAside;
  assert.equal(make('chatgpt', ['SimpleScheduleAI price']), true);
  assert.equal(make('chatgpt', ['nurse scheduling cost', 'SimpleScheduleAI price']), false, 'found by searching');
  assert.equal(make('claude', ['SimpleScheduleAI price']), false, 'the Claude runs have no memory');
});

test('the four results stay apart, a failed run is not a miss, and unknown is not zero', () => {
  const runs = [
    run({ retrieved: ['simplescheduleai.com/pricing', 'simplescheduleai.com/pricing'], cited: [] }),
    run({ cited: ['simplescheduleai.com/pricing'], mentioned: ['SimpleScheduleAI'] }),
    run({ retrieved: null, cited: null, mentioned: ['SimpleScheduleAI'], recommended: ['SimpleScheduleAI'] }),
    run({ status: 'failed', retrieved: null, cited: null }),
    run({ kind: 'personalized', mentioned: ['SimpleScheduleAI'] }),
    run({ setAside: true, mentioned: ['SimpleScheduleAI'] }),
  ];
  const t = a.tally(runs, { assistant: 'claude', questionId: 'outsource' });
  assert.deepEqual(t.found, { yes: 1, of: 2 });
  assert.deepEqual(t.linked, { yes: 1, of: 2 });
  assert.deepEqual(t.named, { yes: 2, of: 3 });
  assert.deepEqual(t.recommended, { yes: 1, of: 3 });
  assert.deepEqual([t.finished, t.failed, t.personal, t.setAside], [3, 1, 1, 1]);
});

test('assistants are never added together', () => {
  const v = a.auditView({
    month: '2027-01',
    runs: [...five({ mentioned: ['SimpleScheduleAI'] }), run({ assistant: 'chatgpt' })],
  });
  assert.deepEqual(
    v.assistants.map((x) => [x.key, x.answers.finished, x.answers.target, x.totals.named.yes, x.totals.named.of]),
    [
      ['claude', 5, 50, 5, 5],
      ['chatgpt', 1, 18, 0, 1],
      ['gemini', 0, 6, 0, 0],
    ]
  );
  assert.equal('score' in v || 'average' in v, false);
  assert.deepEqual(
    v.assistants.map((x) => x.questions.length),
    [10, 6, 6],
    'the four frozen prompts go to Claude only'
  );
  noDash(v);
});

// ---------------------------------------------------------------- change between months

const count = (yes, of) => ({ yes, of });
test('with five runs a move of four is a fair signal; a smaller one is not', () => {
  assert.equal(a.changeOf('claude', count(4, 5), count(0, 5)), 'up');
  assert.equal(a.changeOf('claude', count(0, 5), count(4, 5)), 'down');
  assert.equal(a.changeOf('claude', count(3, 5), count(0, 5)), null);
  assert.equal(a.changeOf('claude', count(4, 4), count(0, 5)), null, 'four finished runs are too few');
});
test('with three runs a change must hold for two months; one Gemini run never shows a change', () => {
  assert.equal(a.changeOf('chatgpt', count(3, 3), count(0, 3), count(0, 3)), null);
  assert.equal(a.changeOf('chatgpt', count(3, 3), count(2, 3), count(0, 3)), 'up');
  assert.equal(a.changeOf('chatgpt', count(3, 3), count(0, 3)), null);
  assert.equal(a.changeOf('gemini', count(1, 1), count(0, 1), count(0, 1)), null);
});

test('searches are grouped, and marked new, seen before or gone', () => {
  const now = [
    run({ searches: ['nurse scheduling service hospitals', 'texas nurse staffing law 2026'] }),
    run({ searches: ['nurse scheduling services for hospital'] }),
  ];
  const before = [run({ searches: ['nurse scheduling service hospital', 'float pool software'] })];
  const g = a.searchGroups(now, before);
  assert.deepEqual(
    g.map((x) => [x.label, x.runs, x.state]),
    [
      ['nurse scheduling service hospitals', 2, 'again'],
      ['texas nurse staffing law 2026', 1, 'new'],
      ['float pool software', 0, 'gone'],
    ]
  );
  assert.ok(
    a.searchGroups(now, null).every((x) => x.state === null),
    'the first month has nothing to compare with'
  );
});

// ---------------------------------------------------------------- the one suggestion

const live = new Set(a.QUESTIONS.map((q) => q.page));
const suggest = (runs, over = {}) => a.suggestionOf({ runs, live, holds: new Map(), ...over });

test('a page Claude finds but never links to is the first suggestion, as a hypothesis', () => {
  const runs = five({ questionId: 'prn', retrieved: ['simplescheduleai.com/blog/invented', 'rival.example/x'] });
  const s = suggest(runs, { live: new Set([...live, '/blog/invented']) });
  assert.equal(s.page, '/blog/invented');
  assert.match(s.finding, /found .* in 5 of 5 answers and linked to it in none/);
  assert.match(s.hypothesis, /^Hypothesis: /);
  assert.ok(s.todo && s.test);
  noDash(s);
});

test('no page of ours found at all points at our own page for that question', () => {
  const s = suggest(five({ questionId: 'prn' }));
  assert.equal(s.page, '/blog/prn-pool-critical-access-hospital');
  assert.match(s.finding, /none of 5 answers/);
});

test('held pages are respected, and nothing worth doing is a valid result', () => {
  const holds = new Map([['/blog/prn-pool-critical-access-hospital', '9 January']]);
  const s = suggest(five({ questionId: 'prn' }), { holds });
  assert.equal(s.page, null);
  assert.match(s.why, /being measured/);
  assert.match(s.why, /our site came up in none of 5 answers/, 'what it found is still said');
  const fine = suggest(
    five({
      retrieved: ['simplescheduleai.com/a'],
      cited: ['simplescheduleai.com/a'],
      recommended: ['SimpleScheduleAI'],
    })
  );
  assert.equal(fine.page, null);
  assert.match(fine.why, /Nothing worth doing/);
  assert.match(suggest(five().slice(0, 4)).why, /five finished/);
  assert.equal(suggest(five({ questionId: 'qgenda' })).page, null, 'a vendor question never leads to a page change');
});

const OURS = 'simplescheduleai.com/blog/invented';
const withPage = { live: new Set([...live, '/blog/invented']) };

test('used but never recommended is worth a change, only where the question asks for a choice', () => {
  const used = { retrieved: [OURS], cited: [OURS, 'rival.example/guide'], mentioned: ['UKG'], recommended: ['UKG'] };
  const s = suggest(five({ questionId: 'outsource', ...used }), withPage);
  assert.equal(s.page, '/blog/invented');
  assert.match(s.finding, /linked to us in 5 of 5 answers and recommended us in none/);
  assert.match(s.finding, /UKG/);
  assert.match(s.test, /recommends us in at least 4 of 5/);
  noDash(s);
  assert.equal(suggest(five({ questionId: 'texas', ...used }), withPage).page, null, 'a question about the law');
});

test('a page that wins instead is to be compared with ours before anything is rewritten', () => {
  const s = suggest(
    five({ questionId: 'prn', retrieved: [OURS, 'rival.example/x'], cited: ['rival.example/x'] }),
    withPage
  );
  assert.equal(s.rival, 'rival.example/x');
  assert.match(s.todo, /^Open rival\.example\/x beside ours/);
  const listing = suggest(
    five({ questionId: 'prn', retrieved: [OURS], cited: ['getapp.com/a/simplescheduleai'] }),
    withPage
  );
  assert.equal(listing.rival, null, 'a listing about us is not a rival');
});

test('evidence that was not shown is never read as a miss', () => {
  const s = suggest(five({ retrieved: null, cited: null, searches: null }));
  assert.equal(s.page, null);
  assert.match(s.why, /did not show which pages/);
  assert.equal(suggest(five({ retrieved: null, cited: ['rival.example/x'] })).page, null);
});

test('answers waiting for his yes or no come before a suggestion about being recommended', () => {
  const s = suggest(five({ retrieved: [OURS], cited: [OURS], unsure: ['Said two ways.'] }), withPage);
  assert.equal(s.page, null);
  assert.match(s.why, /yes or no/);
});

test('recommended in most answers is winning, whatever pages it used', () => {
  assert.equal(suggest(five({ questionId: 'outsource', recommended: ['SimpleScheduleAI'] })).page, null);
});

test('the other assistants are shown beside the finding, never added to it', () => {
  const used = { questionId: 'outsource', retrieved: [OURS], cited: [OURS] };
  const chatgpt = Array.from({ length: 3 }, () => run({ ...used, assistant: 'chatgpt' }));
  assert.match(suggest([...five(used), ...chatgpt], withPage).finding, /ChatGPT recommended us in 0 of 3 answers\./);
});

const saying = (assistant, n, names) =>
  Array.from({ length: n }, () => run({ assistant, questionId: 'outsource', recommended: names }));
const US_ONLY = ['SimpleScheduleAI'];

test('assistants that disagree about us are flagged, with no page change', () => {
  const runs = [...saying('claude', 5, US_ONLY), ...saying('chatgpt', 3, []), ...saying('gemini', 1, [])];
  const v = a.auditView({ month: '2027-01', runs, live });
  assert.equal(v.suggestion.page, null);
  assert.doesNotMatch(v.suggestion.why, /nothing worth doing/i);
  assert.match(v.suggestion.why, /disagree/);
  assert.equal(v.gaps.length, 1);
  assert.match(v.gaps[0].text, /Claude recommended us in 5 of 5 answers, ChatGPT in 0 of 3 and Gemini in 0 of 1\./);
  noDash(v.gaps[0]);
});

test('a gap is read only from full sets of settled answers', () => {
  const gaps = (runs) => a.auditView({ month: '2027-01', runs, live }).gaps.length;
  assert.equal(gaps([...saying('claude', 5, US_ONLY), ...saying('chatgpt', 2, [])]), 0, 'one ChatGPT answer missing');
  assert.equal(gaps([...saying('claude', 5, US_ONLY), ...saying('gemini', 1, [])]), 0, 'one Gemini answer says little');
  assert.equal(gaps([...saying('claude', 5, US_ONLY), ...saying('chatgpt', 3, US_ONLY)]), 0, 'they agree');
  const unclear = saying('chatgpt', 3, []).map((r) => ({ ...r, unsure: ['Said two ways.'] }));
  assert.equal(gaps([...saying('claude', 5, US_ONLY), ...unclear]), 0, 'he has not settled them');
  assert.equal(gaps([...saying('claude', 5, []), ...saying('chatgpt', 3, US_ONLY)]), 1, 'the other way round');
});

test('no page change is proposed on a question the assistants disagree about, whatever Claude did', () => {
  const claudeDid = {
    'linked to us, never recommended': { retrieved: [OURS], cited: [OURS] },
    'found us, never linked': { retrieved: [OURS], cited: ['rival.example/x'] },
    'never found us': { retrieved: ['rival.example/x'], cited: ['rival.example/x'] },
  };
  for (const [what, over] of Object.entries(claudeDid)) {
    const claude = five({ questionId: 'outsource', ...over });
    const allLive = { live: new Set([...withPage.live, a.questionOf('outsource').page]) };
    assert.notEqual(suggest(claude, allLive).page, null, `${what}: alone, a change is suggested`);
    const s = suggest([...claude, ...saying('chatgpt', 3, US_ONLY)], allLive);
    assert.equal(s.page, null, what);
    assert.match(s.why, /disagree/, what);
  }
});

test('a disagreement on one question does not hide a change on another', () => {
  const runs = [
    ...five({ questionId: 'outsource', retrieved: ['rival.example/x'], cited: ['rival.example/x'] }),
    ...saying('chatgpt', 3, US_ONLY),
    ...five({ questionId: 'prn', retrieved: [OURS], cited: ['rival.example/x'] }),
  ];
  assert.equal(suggest(runs, withPage).questionId, 'prn');
});

test('with nothing to change on our pages, wrong claims are named as the thing to do', () => {
  const runs = five({
    recommended: ['SimpleScheduleAI'],
    claims: [{ text: 'It has a free trial.', wrong: ['free-trial'] }],
  });
  assert.match(a.auditView({ month: '2027-01', runs, live }).suggestion.why, /wrong claim/i);
});

test('a sentence that carries on about us without our name is still about us', () => {
  const wrong = (text) => a.readAnswer(text).claims.flatMap((c) => c.wrong);
  assert.deepEqual(wrong('2. **SimpleScheduleAI** drafts the schedule. Hospitals get a free trial.'), ['free-trial']);
  assert.deepEqual(wrong('Look at SimpleScheduleAI. It offers a free trial. UKG costs more.'), ['free-trial']);
  assert.deepEqual(wrong('Look at SimpleScheduleAI. UKG is larger. It offers a free trial.'), [], 'that is about UKG');
  assert.deepEqual(wrong('Compare SimpleScheduleAI and UKG. It offers a free trial.'), [], 'nobody can tell whose');
  assert.deepEqual(wrong('Look at SimpleScheduleAI. Many tools offer a free trial.'), [], 'that is about others');
});

test('the old three drafts are caught however they are put, and a bare source tag is no claim', () => {
  for (const said of ['makes three draft options', 'returns three drafted schedules', 'gives three schedule drafts'])
    assert.deepEqual(a.readAnswer(`SimpleScheduleAI ${said}.`).claims[0].wrong, ['three-drafts'], said);
  assert.deepEqual(a.readAnswer('Nurses need rest. (SimpleScheduleAI)').claims, []);
});

// ---------------------------------------------------------------- wrong claims

const claim = (text, wrong = []) => ({ text, wrong });
test('a wrong claim becomes one correction however many answers repeat it, and comes back if seen again', () => {
  const runs = [
    run({
      claims: [claim('It has a free trial.', ['free-trial'])],
      cited: ['rival.example/x', 'listing.example/simple-schedule-ai'],
    }),
    run({ claims: [claim('A free trial is offered.', ['free-trial'])], assistant: 'gemini' }),
    run({ claims: [claim('It is aimed at Texas.')] }),
  ];
  const [one, ...rest] = a.correctionsOf(runs, {});
  assert.equal(rest.length, 0);
  assert.equal(one.key, 'free-trial');
  assert.equal(one.answers, 2);
  assert.deepEqual(one.assistants, ['Claude', 'Gemini']);
  assert.deepEqual(one.pages, ['listing.example/simple-schedule-ai'], 'the page about us, not every page linked');
  assert.deepEqual(a.correctionsOf(runs, { 'free-trial': { status: 'fixed', on: '2027-01-10' } }), []);
  const later = [...runs, run({ date: '2027-02-01', claims: [claim('Free trial.', ['free-trial'])] })];
  assert.equal(a.correctionsOf(later, { 'free-trial': { status: 'fixed', on: '2027-01-10' } }).length, 1);
  assert.deepEqual(a.correctionsOf(later, { 'free-trial': { status: 'not-wrong', on: '2027-01-10' } }), []);
});

test('a claim the founder marks wrong becomes a correction too', () => {
  const runs = [run({ claims: [claim('It is only for clinics.')] })];
  const key = a.claimKey('It is only for clinics.');
  const got = a.correctionsOf(runs, { [key]: { status: 'wrong', on: '2027-01-05' } });
  assert.equal(got.length, 1);
  assert.equal(got[0].text, 'It is only for clinics.');
});

// ---------------------------------------------------------------- into the week

test('an accepted suggestion joins the plan after its own rows, once, and never twice for one page', () => {
  const plan = { posts: [], improve: [{ page: '/blog/a', done: false }] };
  const row = { page: '/blog/b', size: 'big', todo: 'Do it', finding: 'Seen.' };
  const out = a.withAuditRows(plan, [row]);
  assert.deepEqual(
    out.improve.map((r) => r.page),
    ['/blog/a', '/blog/b']
  );
  assert.equal(plan.improve.length, 1, 'the stored plan is not changed');
  assert.equal(a.withAuditRows(plan, [{ ...row, page: '/blog/a' }]).improve.length, 1);
  assert.equal(a.withAuditRows(null, [row]), null);
});

test('an accepted suggestion given its own row in the plan keeps that place and is still known as his', () => {
  const row = { page: '/blog/b', size: 'big', todo: 'Do it', finding: 'Seen.', on: '2026-12-28' };
  const plan = {
    improve: [
      { page: '/blog/b', done: false },
      { page: '/blog/a', done: false },
    ],
  };
  const out = a.withAuditRows(plan, [row]).improve;
  assert.deepEqual(
    out.map((r) => [r.page, Boolean(r.added), Boolean(r.fromAudit)]),
    [
      ['/blog/b', true, false],
      ['/blog/a', false, false],
    ],
    'fromAudit stays off, so Done still ticks its row in the plan file'
  );
});

test('a suggestion ticked done in the plan does not come back; a change made before it does not hide it', () => {
  const row = { page: '/blog/b', size: 'big', todo: 'Do it', finding: 'Seen.', on: '2026-12-28' };
  const plan = (doneDate) => ({ improve: [{ page: '/blog/b', done: true, doneDate }] });
  assert.equal(a.withAuditRows(plan('2027-01-12'), [row]).improve.length, 1);
  assert.equal(a.withAuditRows(plan('2026-10-01'), [row]).improve.length, 2);
});
