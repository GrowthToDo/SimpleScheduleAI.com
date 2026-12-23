// Builds the data for one downloadable sample pack with the scheduling app's own code, on a scratch database.
//
// Run by run-app.sh, never by hand against a real database: cwd is a checkout of cah-scheduler
// (release 1.32.0), DATABASE_PATH is a fresh schema-only scratch file, and the script is run with
// `npx tsx` so it can import the app's TypeScript. Env: APP (app checkout), OUT (output folder),
// SET (full-coverage | open-shift).
//
// What it does, all through the app's own routes and functions:
//   1. imports the app's customer sample workbook (public/sample-hospital-data.xlsx), with the clock
//      pinned to 2026-06-20 9:00 AM Central;
//   2. adds the set's approved leave (and, for open-shift, takes the agency nurses off the roster);
//   3. creates "July 2026 ICU" (Jun 29 to Aug 9) and runs the generation job with seed 2;
//   4. exports the schedule with the app's Excel export route (the workbook as posted) and adds an
//      "About this sample" sheet in front; the app's three sheets are left as they are;
//   5. full-coverage only: a callout on Jul 8 and a swap for Jul 10 and 11, through the app's routes,
//      each with the clock pinned to a time in July, so the change log has entries after posting;
//   6. writes data.json: the grid, leave, overtime, Cost option, open shifts with the app's own
//      reasons, and the change log rows.
// Rows the database stamps with its own clock are given the pinned time of the step that made them.
import fs from 'node:fs';
import path from 'node:path';

const APP = process.env.APP;
const OUT = process.env.OUT;
const SET = process.env.SET;
if (!APP || !OUT || !['full-coverage', 'open-shift'].includes(SET)) throw new Error('APP, OUT and SET are required');
const DB = process.env.DATABASE_PATH ?? '';
if (!DB || path.basename(DB) === 'cah-scheduler.db' || path.resolve(DB).startsWith(path.resolve(APP))) {
  throw new Error('DATABASE_PATH must be a scratch file outside the app checkout');
}

const SEED = 2;
const LEAVE = {
  'full-coverage': [
    ['Vincent Alvarez', '2026-07-13', '2026-07-26', 'vacation'],
    ['Owen Gallagher', '2026-07-06', '2026-07-19', 'vacation'],
  ],
  'open-shift': [
    ['Vincent Alvarez', '2026-07-13', '2026-07-26', 'vacation'],
    ['Owen Gallagher', '2026-07-06', '2026-07-19', 'vacation'],
    ['Megan Foley', '2026-07-13', '2026-07-26', 'medical'],
    ['Teresa Holloway', '2026-07-16', '2026-07-19', 'bereavement'],
    ['Andre Castillo', '2026-07-17', '2026-07-19', 'personal'],
  ],
}[SET];
// open-shift: this sample hospital has no agency nurses on its roster.
const OFF_ROSTER =
  SET === 'open-shift' ? ['Abigail Owens', 'Yvonne Marsh', 'Zachary Nolan', 'Gregory Foster', 'Whitney Sullivan'] : [];

// ── Pinned clock (Date only), as the app's own integration tests do ──────────
let NOW = Date.parse('2026-06-20T14:00:00Z');
const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...a) {
    if (a.length) super(...a);
    else super(NOW);
  }
  static now() {
    return NOW;
  }
};

const log = console.log;
console.log = () => {};
const src = (p) => path.join(APP, 'src', p);

async function main() {
  // 1. Import the customer sample workbook through the real import route.
  const imp = await import(src('app/api/import/route.ts'));
  const form = new FormData();
  const wbBytes = fs.readFileSync(path.join(APP, 'public/sample-hospital-data.xlsx'));
  form.append('file', new File([new Uint8Array(wbBytes)], 'sample.xlsx'));
  const ir = await imp.POST(new Request('http://localhost/api/import', { method: 'POST', body: form }));
  const ib = await ir.json();
  if (!ib.success) throw new Error('import failed ' + JSON.stringify(ib).slice(0, 400));

  const { db, sqlite } = await import(src('db/index.ts'));
  const schema = await import(src('db/schema.ts'));
  const restamp = () =>
    sqlite
      .prepare("update exception_log set created_at=? where created_at not like '2026-0%'")
      .run(new RealDate(NOW).toISOString());

  // 2. Leave and roster.
  for (const [who, start, end, type] of LEAVE) {
    const st = sqlite.prepare("select id from staff where first_name||' '||last_name=?").get(who);
    if (!st) throw new Error('no staff ' + who);
    db.insert(schema.staffLeave)
      .values({ staffId: st.id, leaveType: type, startDate: start, endDate: end, status: 'approved' })
      .run();
  }
  for (const who of OFF_ROSTER) {
    const r = sqlite.prepare("update staff set is_active=0 where first_name||' '||last_name=?").run(who);
    if (!r.changes) throw new Error('no staff ' + who);
  }

  // 3. Create the schedule and generate it.
  const schedules = await import(src('app/api/schedules/route.ts'));
  const cr = await schedules.POST(
    new Request('http://localhost/api/schedules', {
      method: 'POST',
      body: JSON.stringify({ name: 'July 2026 ICU', startDate: '2026-06-29', endDate: '2026-08-09', unit: 'ICU' }),
    })
  );
  const sc = await cr.json();
  if (cr.status !== 201) throw new Error(JSON.stringify(sc));
  const job = db
    .insert(schema.generationJob)
    .values({ scheduleId: sc.id, status: 'pending', progress: 0, currentPhase: 'Queued' })
    .returning()
    .get();
  await (await import(src('lib/engine/scheduler/runner.ts'))).runGenerationJob(job.id, sc.id, { seed: SEED });
  const jobRow = sqlite.prepare('select status, error, warnings from generation_job where id=?').get(job.id);
  if (jobRow.status !== 'completed') throw new Error('generation ' + jobRow.status + ' ' + jobRow.error);
  restamp();

  // 4. The workbook as posted: the app's export route, then an "About this sample" sheet in front.
  const XLSX = await import(path.join(APP, 'node_modules/xlsx/xlsx.mjs'));
  const exportRoute = await import(src('app/api/schedules/[id]/export/route.ts'));
  const er = await exportRoute.GET(new Request('http://localhost'), { params: Promise.resolve({ id: sc.id }) });
  if (er.status !== 200) throw new Error('export ' + er.status);
  const exported = Buffer.from(await er.arrayBuffer());
  fs.writeFileSync(path.join(OUT, 'app-export.xlsx'), exported);
  const wb = XLSX.read(exported, { type: 'buffer' });
  const about = [
    ['Sample workbook'],
    [],
    ['This is a sample. The hospital, the unit and every nurse in it are made up.'],
    [
      'The three tabs after this one are the scheduling app’s own Excel export, unchanged, for a sample ICU, Jun 29 to Aug 9, 2026, as the schedule was posted.',
    ],
    ['Schedule Grid: every day and night shift. ★ marks the charge nurse. RN 2/2 means 2 RNs needed and 2 on.'],
    ['Leave & Callouts: approved leave, and callouts as they happen.'],
    ['Per-Staff List: one row for each shift a nurse works, with charge and overtime marked.'],
    ...(SET === 'open-shift'
      ? [
          [],
          [
            'One shift has no charge nurse: Friday, Jul 17, night. The manager summary in this pack says why and what you decide.',
          ],
        ]
      : []),
    [],
    ['SimpleScheduleAI sample pack. simplescheduleai.com'],
  ];
  const aboutSheet = XLSX.utils.aoa_to_sheet(about);
  aboutSheet['!cols'] = [{ wch: 120 }];
  wb.SheetNames.unshift('About this sample');
  wb.Sheets['About this sample'] = aboutSheet;
  wb.Props = { Title: 'Sample ICU schedule (made-up hospital and staff)', Author: 'SimpleScheduleAI sample' };
  fs.writeFileSync(
    path.join(OUT, 'workbook.xlsx'),
    XLSX.write(wb, { type: 'buffer', bookType: 'xlsx', compression: true })
  );

  // 6a. The posted schedule, measured with the app's own functions.
  const { buildSchedulerContext } = await import(src('lib/engine/scheduler/index.ts'));
  const { buildStateFrom } = await import(src('lib/engine/scheduler/understaffed.ts'));
  const { getRejectionReasons } = await import(src('lib/engine/scheduler/eligibility.ts'));
  const { isWorkingStatus } = await import(src('lib/staffing/load.ts'));
  const { scheduleCost } = await import(src('lib/cost/schedule-cost.ts'));
  const { evaluateSchedule } = await import(src('lib/engine/rule-engine.ts'));
  const staff = sqlite
    .prepare(
      "select id, first_name||' '||last_name name, employment_type et, home_unit unit, icu_competency_level lvl, is_charge_nurse_qualified ch from staff"
    )
    .all();
  const staffById = new Map(staff.map((x) => [x.id, x]));
  const shifts = sqlite
    .prepare(
      'select s.id, s.date, d.shift_type type, d.start_time start, d.end_time end from shift s join shift_definition d on d.id=s.shift_definition_id where s.schedule_id=? order by s.date, d.shift_type'
    )
    .all(sc.id);
  const rows = db
    .select()
    .from(schema.assignment)
    .all()
    .filter((a) => a.scheduleId === sc.id && isWorkingStatus(a.status));
  const grid = shifts.map((sh) => ({
    date: sh.date,
    type: sh.type,
    start: sh.start,
    end: sh.end,
    nurses: rows
      .filter((a) => a.shiftId === sh.id)
      .map((a) => {
        const p = staffById.get(a.staffId);
        return { name: p.name, charge: !!a.isChargeNurse, unit: p.unit, employment: p.et, level: p.lvl };
      }),
  }));
  const cost = scheduleCost(sc.id);
  const overtime = [];
  for (const [k, h] of cost.overtimeHoursByShift) {
    if (h <= 0) continue;
    const [sid, date] = k.split('|');
    overtime.push({ name: staffById.get(sid).name, date, hours: h });
  }
  overtime.sort((a, b) => a.date.localeCompare(b.date));
  const scenariosRoute = await import(src('app/api/scenarios/route.ts'));
  const scen = await (
    await scenariosRoute.GET(new Request('http://localhost/api/scenarios?scheduleId=' + sc.id))
  ).json();
  const ctx = buildSchedulerContext(sc.id);
  const drafts = rows.map((a) => {
    const sh = ctx.shiftMap.get(a.shiftId);
    return {
      shiftId: a.shiftId,
      staffId: a.staffId,
      date: sh.date,
      shiftType: sh.shiftType,
      startTime: sh.startTime,
      endTime: sh.endTime,
      durationHours: sh.durationHours,
      unit: sh.unit,
      isChargeNurse: a.isChargeNurse,
      isOvertime: a.isOvertime,
      isFloat: a.isFloat,
      floatFromUnit: a.floatFromUnit,
    };
  });
  const state = buildStateFrom(drafts, ctx.priorAssignments);
  const openShifts = JSON.parse(jobRow.warnings ?? '[]').map((w) => {
    const target = ctx.shifts.find((x) => x.id === w.shiftId);
    return {
      date: w.date,
      type: w.shiftType,
      required: w.required,
      assigned: w.assigned,
      reasons: w.reasons,
      chargeNurses: ctx.staffList
        .filter((x) => x.isActive && x.isChargeNurseQualified && x.homeUnit === 'ICU')
        .map((x) => ({ name: `${x.firstName} ${x.lastName}`, reasons: getRejectionReasons(x, target, state, ctx) })),
    };
  });
  const rules = evaluateSchedule(sc.id);
  const posted = {
    grid,
    overtime,
    overtimePremium: cost.overtimePremium ?? null,
    hardViolations: (rules.hardViolations ?? []).map((v) => ({ rule: v.ruleName, description: v.description })),
    // 1.32.0: a night that ends on the first day of approved leave and stays, as the app flags it.
    nightBeforeLeave: (rules.softViolations ?? [])
      .filter((v) => v.kind === 'night-before-leave')
      .map((v) => ({ rule: v.ruleName, description: v.description })),
    activeRules: sqlite.prepare('select rule_type type, count(*) n from rule where is_active=1 group by 1').all(),
    generationSummary: sqlite
      .prepare("select description from exception_log where action='schedule_auto_generated' order by rowid")
      .all()
      .map((r) => r.description),
    scenarios: scen.map((x) => ({
      name: x.name,
      offered: x.offered,
      costDifferenceFromFairness: x.costDifferenceFromFairness,
      estimatedCost: x.estimatedCost,
      overtimeShifts: x.facts?.overtimeShifts ?? null,
      agencyShifts: x.facts?.agencyShifts ?? null,
    })),
    openShifts,
  };

  // 5. After posting (full-coverage only): one callout and one swap, through the app's routes.
  if (SET === 'full-coverage') {
    const H = { 'x-user-role': 'manager', 'content-type': 'application/json' };
    const on = (date, last) =>
      sqlite
        .prepare(
          "select a.id aid, a.staff_id sid, s.id shift from assignment a join shift s on s.id=a.shift_id join staff st on st.id=a.staff_id where a.schedule_id=? and s.date=? and st.last_name=? and a.status='assigned'"
        )
        .get(sc.id, date, last);
    NOW = Date.parse('2026-07-08T10:10:00Z'); // Jul 8, 5:10 AM Central: Vincent Alvarez calls in sick
    const v = on('2026-07-08', 'Alvarez');
    const callouts = await import(src('app/api/callouts/route.ts'));
    const co = await (
      await callouts.POST(
        new Request('http://localhost/x', {
          method: 'POST',
          headers: H,
          body: JSON.stringify({ assignmentId: v.aid, staffId: v.sid, shiftId: v.shift, reason: 'sick' }),
        })
      )
    ).json();
    restamp();
    NOW = Date.parse('2026-07-08T10:24:00Z'); // 5:24 AM: the first nurse on the list agrees; the manager records it
    const best = co.escalationOptions[0];
    const calloutId = co.callout?.id ?? co.id;
    const calloutRoute = await import(src('app/api/callouts/[id]/route.ts'));
    const fr = await calloutRoute.PUT(
      new Request('http://localhost/x', {
        method: 'PUT',
        headers: H,
        body: JSON.stringify({ replacementStaffId: best.staffId, replacementSource: best.source, status: 'filled' }),
      }),
      { params: Promise.resolve({ id: calloutId }) }
    );
    if (fr.status !== 200) throw new Error('callout fill ' + fr.status);
    restamp();
    posted.calloutShortlist = co.escalationOptions
      .filter((o) => o.isEligible)
      .map((o) => ({ name: `${o.firstName} ${o.lastName}`, source: o.source, wouldBeOvertime: !!o.wouldBeOvertime }));
    NOW = Date.parse('2026-07-08T18:30:00Z'); // 1:30 PM: Leah Hartman (Jul 10) asks to swap with Shannon Pruitt (Jul 11)
    const x = on('2026-07-10', 'Hartman');
    const y = on('2026-07-11', 'Pruitt');
    const swaps = await import(src('app/api/swap-requests/route.ts'));
    const sw = await (
      await swaps.POST(
        new Request('http://localhost/x', {
          method: 'POST',
          headers: H,
          body: JSON.stringify({
            requestingStaffId: x.sid,
            requestingAssignmentId: x.aid,
            targetStaffId: y.sid,
            targetAssignmentId: y.aid,
          }),
        })
      )
    ).json();
    restamp();
    const swapRoute = await import(src('app/api/swap-requests/[id]/route.ts'));
    const p = { params: Promise.resolve({ id: sw.id }) };
    NOW = Date.parse('2026-07-08T23:45:00Z'); // 6:45 PM: Shannon Pruitt agrees
    const a1 = await swapRoute.PUT(
      new Request('http://localhost/x', {
        method: 'PUT',
        headers: { ...H, 'x-user-role': 'nurse', 'x-staff-id': y.sid },
        body: JSON.stringify({ action: 'accept' }),
      }),
      p
    );
    if (a1.status !== 200) throw new Error('swap accept ' + a1.status);
    restamp();
    NOW = Date.parse('2026-07-09T13:05:00Z'); // Jul 9, 8:05 AM: the manager approves
    const a2 = await swapRoute.PUT(
      new Request('http://localhost/x', { method: 'PUT', headers: H, body: JSON.stringify({ status: 'approved' }) }),
      p
    );
    if (a2.status !== 200) throw new Error('swap approve ' + a2.status);
    restamp();
  }

  // 6b. Leave as stored, and the change log rows.
  const leave = sqlite
    .prepare(
      "select st.first_name||' '||st.last_name name, l.leave_type type, l.start_date start, l.end_date end from staff_leave l join staff st on st.id=l.staff_id where l.status='approved' and l.start_date<=? and l.end_date>=? order by l.start_date, name"
    )
    .all('2026-08-09', '2026-06-29');
  const changeLog = sqlite
    .prepare(
      'select created_at at, entity_type entity, action, description from exception_log order by created_at, rowid'
    )
    .all();
  const data = {
    set: SET,
    source: `cah-scheduler ${JSON.parse(fs.readFileSync(path.join(APP, 'package.json'), 'utf8')).version}, its own routes on a scratch database: public/sample-hospital-data.xlsx, ICU, seed ${SEED}. Built by scripts/sample-pack/app-build.mjs.`,
    schedule: { unit: 'ICU', start: '2026-06-29', end: '2026-08-09' },
    leave,
    offRoster: OFF_ROSTER,
    posted,
    changeLog,
  };
  fs.writeFileSync(path.join(OUT, 'data.json'), JSON.stringify(data, null, 2) + '\n');
  log('done', SET, 'open shifts', openShifts.length, 'overtime shifts', overtime.length, 'log rows', changeLog.length);
}

main().catch((e) => {
  log('FAILED', e);
  process.exit(1);
});
