// The /simulator demo week and everything a visitor can do to it. "Try to break a rule" once
// stopped working silently when the demo week changed, so every starting point is checked here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  NURSES,
  calloutReport,
  checkSchedule,
  examples,
  extraNurseReport,
  generateSchedule,
  longestConsecutiveRun,
  nurseHoursInWeek,
  placementViolations,
  ruleAttempts,
} from '../../src/components/demo-scheduler/engine.ts';

const week = generateSchedule();
const nurse = (id) => NURSES.find((n) => n.id === id);
const daysOf = (schedule, id) => schedule.filter((a) => a.nurseId === id).map((a) => a.day);

test('the demo week is full, breaks no rule, and has no overtime or fourth day in a row', () => {
  assert.deepEqual(checkSchedule(week), []);
  for (const n of NURSES) {
    assert.ok(nurseHoursInWeek(week, n.id) <= 40, n.name);
    assert.ok(longestConsecutiveRun(daysOf(week, n.id)) <= 3, n.name);
  }
});

test('any nurse in the week can call out, and the short list holds up', () => {
  for (const out of week) {
    const r = calloutReport(week, out);
    const label = `${nurse(out.nurseId).name}, day ${out.day} ${out.type}`;
    assert.equal(r.open.length, week.length - 1, label);
    assert.equal(
      r.ruledOut.reduce((n, g) => n + g.names.length, 0) + r.canWork,
      r.checked,
      `${label}: everyone counted once`
    );
    assert.equal(r.checked, NURSES.length - 1, label);
    assert.ok(r.canWork > 0 && r.options.length <= 3, label);
    r.options.forEach((o, i) => {
      if (!o.nurse) return assert.equal(i, r.options.length - 1, `${label}: agency is last`);
      assert.notEqual(o.nurse.id, out.nurseId, label);
      const covered = [...r.open, { nurseId: o.nurse.id, day: out.day, type: out.type }];
      assert.deepEqual(checkSchedule(covered), [], `${label}: ${o.nurse.name} breaks a rule`);
      if (i > 0) assert.ok(o.overtimeHours >= r.options[i - 1].overtimeHours, `${label}: no overtime comes first`);
    });
  }
});

test('the guided examples each have a cover without overtime', () => {
  const ex = examples(week);
  for (const report of [
    calloutReport(week, ex.callout),
    calloutReport(week, ex.dayOff),
    extraNurseReport(week, ex.morePatients),
  ]) {
    const best = report.options[0];
    assert.equal(best.overtimeHours, 0);
    assert.deepEqual(checkSchedule([...report.open, { nurseId: best.nurse.id, ...report.slot }]), []);
  }
});

test('one example swap passes every check, and the other is refused for rest', () => {
  const { swap, badSwap } = examples(week);
  assert.ok(swap.ok);
  assert.deepEqual(checkSchedule(swap.after), []);
  assert.equal(swap.after.length, week.length);
  for (const n of NURSES) assert.equal(nurseHoursInWeek(swap.after, n.id), nurseHoursInWeek(week, n.id), n.name);
  assert.equal(badSwap.ok, false);
  const problems = badSwap.checks.filter((c) => c.problem);
  assert.equal(problems.length, 1);
  assert.match(problems[0].problem, /Tom Becker would get only 0 hours of rest/);
});

test('"Try to break a rule" offers three changes, and each breaks the rule it names', () => {
  const attempts = ruleAttempts(week);
  assert.deepEqual(attempts.map((a) => a.rule).sort(), ['approvedLeave', 'chargeCoverage', 'rest10h']);
  for (const a of attempts) {
    const without = week.filter((x) => !(x.nurseId === a.keeps.id && x.day === a.slot.day && x.type === a.slot.type));
    assert.equal(without.length, week.length - 1, `${a.keeps.name} has that shift`);
    const change = { nurseId: a.nurse.id, ...a.slot };
    const broken =
      a.rule === 'chargeCoverage' ? checkSchedule([...without, change]) : placementViolations(without, change);
    assert.deepEqual([...new Set(broken.map((v) => v.rule))], [a.rule]);
  }
});
