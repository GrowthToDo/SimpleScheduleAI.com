import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkVideoScript, parseScript } from '../check-video-script.mjs';

const FM = {
  id: 'O02',
  format: 'motion',
  length: '30',
  audience: 'nurse-manager',
  content_type: 'Teaching',
  offer: 'none',
  voice: 'kokoro',
  ai_disclosure: 'not-needed',
  status: 'scripted',
};

const BEATS = [
  ['0-2', '5:10 a.m. Night shift texts sick. You are charge.', '5:10 a.m. Night shift texts "sick".', 'phone-text'],
  ['2-6', 'You have four hours to find a nurse before day shift starts.', 'Four hours to fill it', 'clock'],
  [
    '6-20',
    'You call the nurse who always says yes. But she is already at thirty six hours this week, and tired, and the next name on the list is the agency.',
    'Reliable nurse: 36 hrs this week',
    'roster-list',
  ],
  [
    '20-26',
    'Write the callout order down before the next text: rested nurses first, overtime next, agency last.',
    'Rested, then overtime, then agency',
    'ranked-list',
  ],
  ['26-30', 'Send this to whoever builds your schedule.', 'Illustrative', 'end-card'],
];

const script = ({
  fm = {},
  hook = '5:10 a.m. Night shift texts "sick".',
  beats = BEATS,
  header = '| Time | Voice | On screen | Scene |',
  caption = 'Nurse callout at 5 a.m.: who to call first #nursescheduling #chargenurse',
  sources = '| Claim | Source | Type |\n| --- | --- | --- |\n| 36 hours, four hours | Illustrative | illustrative |',
  panel = '- DON: PASS\n- CEO: PASS\n- Nurse: PASS',
  video = '',
  extra = '',
} = {}) => {
  const f = { ...FM, ...fm };
  const front = Object.entries(f)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  const rows = beats.map((b) => `| ${b.join(' | ')} |`).join('\n');
  return `---\n${front}\n---\n\n## Hook\n\n${hook}\n\n## Script\n\n${header}\n| --- | --- | --- | --- |\n${rows}\n\n## Caption\n\n${caption}\n\n## Sources\n\n${sources}\n\n## Persona panel\n\n${panel}\n\n## Video check\n\n${video}\n${extra}`;
};
const run = (o, library = []) => checkVideoScript(script(o), { library });
const fails = (o, lib) => run(o, lib).fails;
const has = (arr, re) => arr.some((x) => re.test(x));

test('a clean 30 s script passes', () => {
  assert.deepEqual(fails({}), []);
});

test('frontmatter: missing or wrong values fail; key order does not matter; comments are ignored', () => {
  assert.ok(has(fails({ fm: { audience: 'cfo' } }), /audience/));
  assert.ok(has(fails({ fm: { ai_disclosure: undefined } }), /ai_disclosure/));
  const reordered = script({}).replace(
    /^---\n([\s\S]*?)\n---/,
    (m, body) => `---\n${body.split('\n').reverse().join('\n')}\n---`
  );
  assert.deepEqual(checkVideoScript(reordered).fails, []);
  assert.deepEqual(fails({ fm: { format: 'motion   # motion | text-only' } }), []);
});

test('the Script table works with columns in another order and <br> inside a cell', () => {
  const reBeats = BEATS.map(([t, v, o, s]) => [s, o, t, v.replace(' You are charge.', '<br>You are charge.')]);
  assert.deepEqual(fails({ header: '| Scene | On screen | Time | Voice |', beats: reBeats }), []);
  assert.equal(parseScript(script({})).beats.length, 5);
});

test('a missing Script table or section fails', () => {
  assert.ok(has(fails({ header: '| When | Said | Shown | Kind |' }), /Script" needs a table/));
  assert.ok(has(checkVideoScript(script({}).replace('## Caption', '## Notes')).fails, /Caption/));
});

test('hook over 10 words fails, even across a line break', () => {
  assert.ok(
    has(
      fails({ hook: 'It is five in the morning and\ntwo nurses just called out sick for tonight' }),
      /hook is \d+ words/
    )
  );
});

test('length over 60 s fails, and voice word count must fit the target', () => {
  assert.ok(has(fails({ fm: { length: '75' } }), /under 60 s/));
  const long = BEATS.map((b, i) =>
    i === 2 ? [b[0], b[1] + ' ' + 'and then more words here'.repeat(8), b[2], b[3]] : b
  );
  assert.ok(has(fails({ beats: long }), /voice is \d+ words/));
  const over = BEATS.map((b, i) => (i === 4 ? ['26-65', b[1], b[2], b[3]] : b));
  assert.ok(has(fails({ beats: over }), /runs to 65 s/));
});

test('stock openers, closers, fear bait and mocking managers fail', () => {
  const swap = (line) => BEATS.map((b, i) => (i === 4 ? [b[0], line, b[2], b[3]] : b));
  assert.ok(has(fails({ beats: swap('Like and subscribe for more.') }), /stock opener/));
  assert.ok(has(fails({ beats: swap('Follow   for more.') }), /stock opener/));
  assert.ok(has(fails({ hook: 'Your hospital is breaking the law' }), /fear bait/));
  assert.ok(has(fails({ beats: swap('Managers are like this every time.') }), /never at managers/));
  assert.ok(has(fails({ beats: swap('Clueless DONs make this worse.') }), /never at managers/));
});

test('off-limits topics fail, across line breaks and spellings; look-alike words pass', () => {
  const swap = (line) => BEATS.map((b, i) => (i === 4 ? [b[0], line, b[2], b[3]] : b));
  for (const line of [
    'The union would never allow this.',
    'Nurses are ready to UNIONIZE over it.',
    'Half the unit went on<br>strike last spring.',
    'This is political, whatever anyone says.',
    'Picketing outside the ER again.',
    'A walk-out over weekends.',
  ])
    assert.ok(has(fails({ beats: swap(line) }), /off-limits topic/), line);
  assert.ok(has(fails({ hook: 'After the election, who covers nights?' }), /off-limits topic/));
  for (const line of [
    'A class reunion weekend, and three requests for Saturday off.',
    'Striking a balance between weekends and nights.',
    'A conservative estimate: two shifts a month.',
  ])
    assert.ok(!has(fails({ beats: swap(line) }), /off-limits topic/), line);
});

test('voice must be the one AI voice or none; founder voice-over fails', () => {
  assert.ok(has(fails({ fm: { voice: 'founder' } }), /"voice:" must be one of: kokoro, none$/));
  assert.ok(!has(fails({ fm: { voice: 'kokoro' } }), /"voice:" must be one of/));
});

test('AI in a nurse-facing hook fails, spelled any way; "AI decides" fails for nurses and warns for buyers', () => {
  for (const hook of ['AI fixed my schedule', 'A.I. fixed my schedule', 'The algorithm picked me again'])
    assert.ok(has(fails({ fm: { audience: 'bedside-nurse' }, hook }), /nurse-facing/), hook);
  const line = BEATS.map((b, i) =>
    i === 3 ? [b[0], 'The software decides who comes in, rested nurses first and agency last.', b[2], b[3]] : b
  );
  assert.ok(has(fails({ fm: { audience: 'bedside-nurse' }, beats: line }), /manager makes the call/));
  const r = run({ beats: line });
  assert.ok(!has(r.fails, /manager makes the call/) && has(r.warns, /manager makes the call/));
});

test('numbers need a source row or an Illustrative label, spelled-out numbers too', () => {
  const noLabel = BEATS.map((b, i) => (i === 4 ? [b[0], b[1], 'Send it on', b[3]] : b));
  assert.ok(has(fails({ beats: noLabel, sources: '| Claim | Source | Type |\n| --- | --- | --- |' }), /numbers/));
  const spelled = [
    ['0-2', 'Two nurses called out.', 'Two callouts tonight', 'phone'],
    ...BEATS.slice(1).map((b) => [b[0], b[1].replace(/\d+/g, ''), 'Send it on', b[3]]),
  ];
  assert.ok(
    has(
      fails({
        beats: spelled,
        hook: 'Two callouts tonight',
        sources: '| Claim | Source | Type |\n| --- | --- | --- |',
      }),
      /numbers/
    )
  );
});

test('retired claims, dashes and "under two minutes" outside software fail', () => {
  const swap = (line) => BEATS.map((b, i) => (i === 3 ? [b[0], line, b[2], b[3]] : b));
  assert.ok(
    has(fails({ beats: swap('It builds three schedules for you to compare, rested nurses first.') }), /three drafts/)
  );
  assert.ok(has(fails({ beats: swap('Rested nurses first \u2014 then overtime, then agency last always.') }), /dash/));
  assert.ok(
    has(fails({ beats: swap('Filled in under two minutes, rested nurses first, then agency.') }), /software claim/)
  );
});

test('more than 5 hashtags fail', () => {
  assert.ok(has(fails({ caption: 'x #a #b #c #d #e #f' }), /hashtags/));
});

test('photoreal AI people with ai_disclosure not-needed fail', () => {
  assert.ok(has(fails({ extra: '\nScene note: a photorealistic nurse at the desk.\n' }), /ai_disclosure/));
  assert.deepEqual(fails({ fm: { ai_disclosure: 'required' }, extra: '\nScene note: a photorealistic nurse.\n' }), []);
});

test('sameness: a near-identical hook, opening line, scene sequence or body fails against the library', () => {
  const lib = [{ path: '_made/x.md', text: script({ fm: { id: 'X01' } }) }];
  const f = fails({ fm: { id: 'O99' } }, lib);
  assert.ok(has(f, /hook is \d+% the same/));
  assert.ok(has(f, /opening line is the same/));
  assert.ok(has(f, /scene sequence is the same/));
  assert.ok(has(f, /same words/));
});

test('sameness: a different story with the same closing line only warns', () => {
  const other = [
    ['0-2', 'Same three nurses. Every weekend.', 'Same three nurses. Every weekend.', 'calendar-grid'],
    ['2-6', 'Nobody can prove it either way, so the arguments keep coming back.', 'No count, no proof', 'question'],
    [
      '6-20',
      'Count the last twelve weekends for each nurse. But count them the same way for everyone, including the PRNs who only cover Saturdays.',
      'Weekend count per nurse',
      'bar-chart',
    ],
    [
      '20-26',
      'Post the count where everyone can see it before the next schedule goes out.',
      'Post the count',
      'checklist',
    ],
    ['26-30', 'Send this to whoever builds your schedule.', 'Illustrative', 'end-card'],
  ];
  const lib = [
    {
      path: '_made/o27.md',
      text: script({ fm: { id: 'O27' }, hook: 'Same three nurses. Every weekend.', beats: other }),
    },
  ];
  const r = run({}, lib);
  assert.deepEqual(r.fails, []);
  assert.ok(has(r.warns, /closing line is the same/));
});

test('the same ID in the library is skipped (a script is not compared with its own earlier copy)', () => {
  assert.deepEqual(fails({}, [{ path: 'old.md', text: script({}) }]), []);
});

test('status past Scripted needs the persona panel; Video checked needs a video check result', () => {
  assert.ok(
    has(
      fails({ fm: { status: 'copy checked' }, panel: '- DON: PASS\n- CEO: FIX "too long"\n- Nurse: PASS' }),
      /persona panel/
    )
  );
  assert.ok(has(run({ panel: '' }).warns, /persona panel/));
  assert.ok(has(fails({ fm: { status: 'video checked' } }), /Video check/));
  assert.deepEqual(
    fails({ fm: { status: 'video checked' }, video: 'Claude 2027-01-03: pass on phone, sound off' }),
    []
  );
});

test('carousels skip timing but check the slide count', () => {
  const r = run({ fm: { format: 'carousel', length: undefined }, beats: BEATS.slice(0, 3) });
  assert.deepEqual(r.fails, []);
  assert.ok(has(r.warns, /slides/));
});
