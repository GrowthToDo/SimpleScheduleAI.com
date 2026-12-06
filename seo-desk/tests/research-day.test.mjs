import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.SEO_DESK_TODAY = '2026-12-04';
const rd = await import('../lib/api/ext/research-day.mjs');
const week = await import('../lib/week.mjs');

test('the first working day skips weekends and New Year', () => {
  assert.equal(rd.firstWorkingDay('2026-12'), '2026-12-01');
  assert.equal(rd.firstWorkingDay('2026-11'), '2026-11-02');
  assert.equal(rd.firstWorkingDay('2027-01'), '2027-01-04');
  assert.equal(rd.firstWorkingDay('2026-08'), '2026-08-03');
});

test('the prompt is read from between its markers', () => {
  assert.equal(rd.extractPrompt('intro\n<!-- PROMPT STARTS -->\n\nDo it.\n\n<!-- PROMPT ENDS -->\nafter'), 'Do it.');
  assert.equal(rd.extractPrompt('no markers'), null);
  assert.equal(rd.extractPrompt('<!-- PROMPT STARTS -->\n<!-- PROMPT ENDS -->'), null);
  // The real file has a prompt with both report headings the desk reads.
  const real = rd.extractPrompt(fs.readFileSync(new URL('../../docs/seo/research-day.md', import.meta.url), 'utf8'));
  assert.ok(real && real.includes('`## Summary`') && real.includes('`## Three decisions for Pradeep`'));
  assert.ok(!/[–—]/.test(real), 'no em or en dashes in the prompt');
  assert.match(real, /one big and one small live-page change a week/);
});

test('status: not yet before the first working day, due after, done once the report exists', () => {
  assert.deepEqual(rd.researchStatus({ today: '2026-11-01', months: [] }), {
    month: '2026-11',
    due: '2026-11-02',
    state: 'not-yet',
  });
  assert.equal(rd.researchStatus({ today: '2026-12-04', months: ['2026-11'] }).state, 'due');
  assert.equal(rd.researchStatus({ today: '2026-12-04', months: ['2026-12'] }).state, 'done');
});

test('a saved report gives its summary and three decisions', () => {
  const md =
    '# Research day\n\n## Summary\n\n1. Little moved.\n2. Clicks 40.\n\n## Three decisions for Pradeep\n\n1. Fix A.\n2. Fix B.\n3. Fix C.\n\n## The next 4 weeks\nx';
  assert.deepEqual(rd.reportSections(md), {
    summary: ['1. Little moved.', '2. Clicks 40.'],
    decisions: ['1. Fix A.', '2. Fix B.', '3. Fix C.'],
    aware: [],
  });
  assert.deepEqual(rd.reportSections('nothing'), { summary: [], decisions: [], aware: [] });
});

test('a report keeps its things to be aware of, and the next prompt carries them', () => {
  const md =
    '## Summary\n\n1. A.\n\n## Three decisions for Pradeep\n\n1. B.\n\n## Things to be aware of\n\n1. Page X lost places.\n2. Page Y is not indexed.\n\n## The next 4 weeks\nx';
  assert.deepEqual(rd.reportSections(md).aware, ['1. Page X lost places.', '2. Page Y is not indexed.']);
  const reports = [
    { kind: 'research', month: '2027-01', aware: ['1. Too new.'] },
    { kind: 'research', month: '2026-12', aware: ['1. Page X lost places.'] },
    { kind: 'research', month: '2026-11', aware: [] },
  ];
  assert.deepEqual(rd.carryOver(reports, '2027-01'), { month: '2026-12', lines: ['1. Page X lost places.'] });
  assert.equal(rd.carryOver(reports, '2026-12'), null);
  const text = rd.buildPrompt({
    prompt: 'P',
    month: '2027-01',
    notes: '',
    today: '2027-01-04',
    desk: { carryOver: { month: '2026-12', lines: ['1. Page X lost places.', 'Loose line'] } },
  });
  assert.match(text, /Things to be aware of, from the December 2026 research day: check each one again/);
  assert.match(text, /\n1\. Page X lost places\.\n- Loose line\n/);
  assert.doesNotMatch(
    rd.buildPrompt({ prompt: 'P', month: '2027-01', notes: '', today: '2027-01-04', desk: {} }),
    /aware of/
  );
});

test('the copied prompt carries the desk numbers and the month notes', () => {
  const text = rd.buildPrompt({
    prompt: 'PROMPT BODY',
    month: '2026-12',
    notes: 'Check the byline on /nurse-scheduling-software.',
    today: '2026-12-04',
    desk: {
      sources: [
        { source: 'gsc', status: 'fresh', through: '2026-12-01' },
        { source: 'ga4', status: 'failed', through: '2026-11-30', error: 'timed out' },
      ],
      lastMonth: {
        month: 'November 2026',
        dates: '1 to 30 November',
        compareText: 'Against October.',
        tiles: [{ label: 'Clicks', value: 40, change: 10, note: '40 in 30 days.' }],
        summary: [],
      },
      leaveAlone: [{ page: '/blog/eight', reason: 'Edited on 26 November, being measured until 24 December.' }],
    },
  });
  assert.ok(text.startsWith('PROMPT BODY'));
  assert.match(text, /Search Console: fresh, data through 1 December/);
  assert.match(text, /Google Analytics: failed, data through 30 November \(timed out\)/);
  assert.match(text, /Clicks: 40\. 40 in 30 days\./);
  assert.doesNotMatch(text, /does not hold all of/, 'November is the month before December');
  assert.match(text, /\/blog\/eight: Edited on 26 November/);
  assert.match(text, /## Month-specific notes for December 2026\n\nCheck the byline/);
  const bare = rd.buildPrompt({ prompt: 'P', month: '2026-12', today: '2026-12-04' });
  assert.match(bare, /\(none\)$/);
  assert.match(bare, /does not hold all of November 2026 yet/);
});

test('the research day reads saved reports and old audits from the repo, newest first', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rd-'));
  fs.mkdirSync(path.join(root, 'docs/seo/research-days'), { recursive: true });
  fs.mkdirSync(path.join(root, 'docs/seo/monthly-audits'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'docs/seo/research-days/2026-12-research-day.md'),
    '## Summary\nA.\n## Three decisions for Pradeep\n1. B.\n'
  );
  fs.writeFileSync(path.join(root, 'docs/seo/monthly-audits/2026-11.md'), 'old');
  fs.writeFileSync(path.join(root, 'docs/seo/monthly-audits/notes.md'), 'not a month');
  assert.equal(rd.researchDayNow(null, { root, today: '2026-12-04' }).state, 'not-set-up', 'no prompt file, no card');
  fs.writeFileSync(path.join(root, 'docs/seo/research-day.md'), '<!-- PROMPT STARTS -->\nP\n<!-- PROMPT ENDS -->');
  assert.deepEqual(rd.researchDayNow(null, { root, today: '2026-12-04' }), {
    month: '2026-12',
    due: '2026-12-01',
    state: 'done',
  });
  assert.equal(rd.researchDayNow(null, { root, today: '2027-01-05' }).state, 'due');
});

test('the week shows a research day card only while it is due, and it never takes a page change slot', () => {
  assert.equal(week.researchDayCard({ month: '2026-12', due: '2026-12-01', state: 'not-yet' }), null);
  assert.equal(week.researchDayCard({ month: '2026-12', due: '2026-12-01', state: 'done' }), null);
  const card = week.researchDayCard({ month: '2026-12', due: '2026-12-01', state: 'due' });
  assert.equal(card.id, 'research-day:2026-12');
  assert.equal(card.title, 'Run the December 2026 SEO research day');
  assert.equal(card.isPageEdit, false);
  assert.match(card.action, /Copy prompt for Claude/);
  const ranked = [
    { id: 'big1', type: 'near-page-one', size: 'big', isPageEdit: true, page: '/blog/big-one', score: 80 },
    { id: 'small1', type: 'low-click-rate', isPageEdit: true, page: '/blog/small-one', score: 60 },
  ];
  const plan = { posts: [{ n: 1, done: false, title: 'An invented post', keyword: 'invented' }], improve: [] };
  const top = week.proposeTop5({ plan, ranked, today: '2026-12-04', researchDay: card });
  assert.deepEqual(
    top.map((c) => c.slot),
    ['new-post', 'page-edit', 'page-edit', 'research']
  );
  // Snoozed or marked done by hand: it goes.
  const items = { 'research-day:2026-12': { status: 'snoozed', snoozeUntil: '2026-12-10' } };
  assert.ok(
    !week
      .proposeTop5({ plan, ranked, today: '2026-12-04', researchDay: card, items })
      .some((c) => c.slot === 'research')
  );
});

test('the panel status line reads plainly, with no dashes', async () => {
  const { statusLine } = await import('../static/views/research-day.js');
  const fmt = { date: (d) => `D(${d})` };
  const base = { monthLabel: 'December 2026', due: '2026-12-01' };
  assert.equal(
    statusLine({ ...base, state: 'due' }, fmt),
    'The December 2026 research day is due (from D(2026-12-01)). No report is saved yet.'
  );
  assert.equal(
    statusLine({ ...base, state: 'not-yet' }, fmt),
    'The December 2026 research day is due on D(2026-12-01).'
  );
  assert.match(
    statusLine({ ...base, state: 'done', report: { path: 'docs/seo/research-days/2026-12-research-day.md' } }, fmt),
    /is done\. Its report is docs/
  );
  assert.match(statusLine({ state: 'not-set-up' }, fmt), /not set up/);
});
