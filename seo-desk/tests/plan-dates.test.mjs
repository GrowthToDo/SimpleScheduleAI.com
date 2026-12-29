// A plan row can say "Not before <date>" at the start of its "What to do". The week must wait for it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePlan, planNotBefore } from '../lib/sources/plan-parser.mjs';
import { proposeTop5, queuedAuditLines } from '../lib/week.mjs';

const table = (...todos) =>
  parsePlan(
    ['| Done | Live page | Search to win | What to do |', '| --- | --- | --- | --- |']
      .concat(todos.map(([page, todo, box = '[ ]']) => `| ${box} | \`${page}\` | "x" | ${todo} |`))
      .join('\n')
  );
const edits = (plan, today, more = {}) =>
  proposeTop5({ plan, today, ...more })
    .filter((c) => c.isPageEdit)
    .map((c) => c.page);
const idea = (page) => ({
  id: `ctr:${page}`,
  type: 'striking-distance',
  isPageEdit: true,
  page,
  title: page,
  measured: 'm',
  action: 'a',
  score: 1,
});

test('the date is read from the start of a row, with or without a size tag', () => {
  const { improve } = table(
    ['/blog/a', 'BIG: Not before 2027-01-11 (founder 2026-12-28). Open the page.'],
    ['/blog/b', 'Not before 2027-01-01 (28-day window). Check it.'],
    ['/blog/c', 'BIG: Add a section. The old note said not before 2026-12-01.'],
    ['/blog/d', 'SMALL: new title.']
  );
  assert.deepEqual(improve.map(planNotBefore), ['2027-01-11', '2027-01-01', null, null]);
});

test('a row waits until its date and goes in on that day', () => {
  const plan = table(['/blog/excel', 'BIG: Not before 2027-01-11. Compare the pages.']);
  assert.deepEqual(edits(plan, '2027-01-04'), []);
  assert.deepEqual(edits(plan, '2027-01-10'), []);
  assert.deepEqual(edits(plan, '2027-01-11'), ['/blog/excel']);
});

test('a later row that can go in now is picked instead', () => {
  const plan = table(['/blog/excel', 'BIG: Not before 2027-01-11. Compare.'], ['/blog/next', 'BIG: Add a section.']);
  assert.deepEqual(edits(plan, '2027-01-04'), ['/blog/next']);
});

test("the desk's own ideas leave a page alone until its plan date, unless it is pinned", () => {
  const plan = table(['/blog/excel', 'BIG: Not before 2027-01-11. Compare.']);
  const ranked = [idea('/blog/excel'), idea('/blog/other')];
  assert.deepEqual(edits(plan, '2027-01-04', { ranked }), ['/blog/other']);
  const items = { 'ctr:/blog/excel': { status: 'planned', pinnedWeek: '2027-01-04' } };
  assert.deepEqual(edits(plan, '2027-01-04', { ranked, items }), ['/blog/excel']);
});

test('a row already done does not hold its page', () => {
  const plan = table(['/blog/excel', 'BIG: Not before 2027-01-11. Compare.', '[x]']);
  assert.deepEqual(edits(plan, '2027-01-04', { ranked: [idea('/blog/excel')] }), ['/blog/excel']);
});

test('the waiting line gives the date, and counts only the changes that can go in by then', () => {
  const line = (today, ...rows) => {
    const plan = table(...rows);
    plan.improve.find((r) => r.page === '/blog/excel').added = true;
    return queuedAuditLines({ plan, today })[0];
  };
  const excel = ['/blog/excel', 'BIG: Not before 2027-01-11. Compare.'];
  const guide = ['/blog/guide', 'BIG: Not before 2027-01-26. Open with an answer.'];
  const free = ['/blog/free', 'BIG: Add a section.'];
  assert.match(line('2026-12-29', guide, excel), /Your plan says to wait until 11 January\.$/);
  assert.doesNotMatch(line('2026-12-29', guide, excel), /before it/);
  assert.match(line('2026-12-29', guide, free, excel), /wait until 11 January.*1 big page change comes before it/);
  assert.match(line('2027-01-12', guide, excel), /next in line/);
});

test('a row marked done or ignored in the desk does not hold its page', () => {
  const plan = table(['/blog/excel', 'BIG: Not before 2027-03-11. Compare.']);
  const ranked = [idea('/blog/excel')];
  for (const status of ['done', 'ignored']) {
    const items = { 'plan-improve-/blog/excel': { status, doneAt: '2026-12-01', since: '2026-12-01' } };
    assert.deepEqual(edits(plan, '2027-02-01', { ranked, items }), ['/blog/excel'], status);
  }
});

test('a date that does not exist is ignored', () => {
  for (const d of ['2027-13-45', '2027-02-30', '2027-00-10'])
    assert.equal(planNotBefore({ todo: `Not before ${d}. Check it.` }), null, d);
});

test('a small row waits for its date too', () => {
  const plan = table(['/blog/s', 'SMALL: Not before 2027-01-11. New title.']);
  assert.deepEqual(edits(plan, '2027-01-04'), []);
  assert.deepEqual(edits(plan, '2027-01-11'), ['/blog/s']);
});
