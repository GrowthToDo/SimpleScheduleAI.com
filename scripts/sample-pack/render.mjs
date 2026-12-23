// Renders the downloadable sample packs into public/samples/ from scripts/sample-pack/data/<set>/,
// which run-app.sh fills with the scheduling app's own output (see app-build.mjs).
//
//   node scripts/sample-pack/render.mjs
//
// Per set: the schedule PDF, the workbook (the app's Excel export plus an "About this sample" sheet,
// copied as app-build made it), the manager summary PDF, the change log as PDF and CSV, and a zip of
// all five. Every sentence that states a fact is built from data.json, and the facts the wording
// depends on are checked first, so a rebuild that changes them stops here instead of shipping
// a summary that no longer matches its schedule.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const PUBLIC = path.join(ROOT, 'public/samples');
const SETS = ['full-coverage', 'open-shift'];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const iso = (d) => new Date(`${d}T12:00:00Z`);
const md = (d) => `${MONTHS[iso(d).getUTCMonth()]} ${iso(d).getUTCDate()}`;
const dow = (d) => DAYS[iso(d).getUTCDay()];
const dow3 = (d) => dow(d).slice(0, 3);
const addDays = (d, n) => new Date(iso(d).getTime() + n * 864e5).toISOString().slice(0, 10);
const weekStart = (d) => addDays(d, -((iso(d).getUTCDay() + 6) % 7)); // Monday
const range = (a, b) =>
  a.slice(0, 7) === b.slice(0, 7) ? `${md(a)} to ${iso(b).getUTCDate()}` : `${md(a)} to ${md(b)}`;
const list = (xs) => (xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
// Items that hold commas themselves: "A, Jul 6 to 19, and B, Jul 13 to 26" or "A; B; and C".
const listC = (xs) => (xs.length < 3 ? xs.join(', and ') : `${xs.slice(0, -1).join('; ')}; and ${xs.at(-1)}`);
// Dates in one list, the month said once while it stays the same: "Jul 10 and 17".
const mdList = (ds) =>
  list(ds.map((d, i) => (i && d.slice(0, 7) === ds[i - 1].slice(0, 7) ? String(iso(d).getUTCDate()) : md(d))));
const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const central = (ts) => {
  const t = new Date(ts);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(t);
  return parts;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const check = (ok, what) => {
  if (!ok) throw new Error(`sample pack: ${what}`);
};

const NOTICE = 'Sample file. The hospital, the unit and every nurse in it are made up.';

// ── Facts from data.json ─────────────────────────────────────────────────────
function facts(data) {
  const { grid } = data.posted;
  const isOff = (n) => n.unit !== 'ICU' && n.employment !== 'agency';
  const agency = grid.flatMap((g) => g.nurses.filter((n) => n.employment === 'agency').map(() => g.date));
  const floats = grid.flatMap((g) => g.nurses.filter(isOff).map((n) => ({ ...n, date: g.date, type: g.type })));
  const noCharge = grid.filter((g) => !g.nurses.some((n) => n.charge));
  const short = grid.filter((g) => g.nurses.length < 2);
  const gen = data.posted.generationSummary;
  const fair = gen.find((s) => s.startsWith('Fairness Optimized'));
  const costLine = gen.find((s) => s.startsWith('Cost Optimized'));
  const weekend = fair.match(/(\d+) nurses worked a preferred Saturday or Sunday off \((\d+) shifts\)/);
  const cuts = [...(costLine ?? '').matchAll(/([A-Z][a-z]+ [A-Z][a-z]+): (\d+) hours here, (\d+) in Fairness/g)].map(
    (m) => ({
      name: m[1],
      cost: Number(m[2]),
      fair: Number(m[3]),
    })
  );
  const cost = data.posted.scenarios.find((s) => s.name === 'Cost Optimized');
  const hoursInWeek = (name, date) => {
    const from = weekStart(date);
    const to = addDays(from, 6);
    return grid.filter((g) => g.date >= from && g.date <= to && g.nurses.some((n) => n.name === name)).length * 12;
  };
  return { grid, agency, floats, noCharge, short, weekend, cuts, cost, hoursInWeek };
}

// ── Manager summary ──────────────────────────────────────────────────────────
function summary(data, f) {
  const leaves = listC(data.leave.map((l) => `${l.name}, ${range(l.start, l.end)}`));
  const saves = f.cost?.offered ? -f.cost.costDifferenceFromFairness : null;
  check(saves && saves >= 50, 'the Cost option should be offered and save at least $50');
  const sameCuts = f.cuts.every((c) => c.cost === f.cuts[0].cost && c.fair === f.cuts[0].fair);
  check(f.cuts.length > 0 && sameCuts, 'the Cost option should name the nurses who lose hours');
  const cutLine =
    f.cuts.length === 1
      ? `${f.cuts[0].name} would get ${f.cuts[0].cost} hours, not ${f.cuts[0].fair}.`
      : `${list(f.cuts.map((c) => c.name))} would each get ${f.cuts[0].cost} hours, not ${f.cuts[0].fair}.`;
  const weekendLine = `${f.weekend[1]} nurses work a Saturday or Sunday they asked to have off, ${f.weekend[2]} shifts in all. Keeping those days off would have pushed extra weekend work onto another nurse.`;
  check(f.short.length === 0, 'every shift should have its 2 RNs');

  if (data.set === 'full-coverage') {
    check(f.noCharge.length === 0 && data.posted.hardViolations.length === 0, 'full coverage: no rule broken');
    check(data.posted.overtime.length === 0, 'full coverage: nobody in overtime');
    check((data.posted.nightBeforeLeave ?? []).length === 0, 'full coverage: no night ends on a leave day');
    const floatDays = [...new Set([...f.floats.map((x) => x.date), ...f.agency])].sort();
    return [
      {
        title: 'What we did',
        lines: [
          `Filled all ${f.grid.length} shifts. Every shift has a charge nurse.`,
          `Kept ${data.leave.length} approved leaves: ${leaves}.`,
          `Used float nurses for ${f.floats.length} shifts and agency for ${f.agency.length}, on ${mdList(floatDays)}.`,
        ],
      },
      { title: 'Good to know', lines: ['No safety rule is broken and nobody is in overtime.', weekendLine] },
      {
        title: 'For you to decide',
        lines: [`A cheaper option saves ${money(saves)} with the same coverage. ${cutLine}`],
      },
    ];
  }

  // open-shift
  check(
    f.noCharge.length === 1 && data.posted.openShifts.length === 1,
    'open shift: exactly one shift without a charge nurse'
  );
  const open = f.noCharge[0];
  const warn = data.posted.openShifts[0];
  check(warn.date === open.date && warn.type === open.type, 'open shift: the app warning names the same shift');
  check(
    open.nurses.every((n) => !n.charge && n.level < 4),
    'open shift: nobody on it can be charge or supervise'
  );
  const onLeave = warn.chargeNurses.filter((c) => c.reasons.includes('on approved leave')).map((c) => c.name);
  const left = warn.chargeNurses.filter((c) => !c.reasons.includes('on approved leave'));
  check(left.length === 2, 'open shift: two charge nurses left');
  for (const c of left) {
    check(
      c.reasons.some((r) => /rest|too soon/.test(r)),
      `${c.name}: rest reason`
    );
    check(
      c.reasons.some((r) => /60h in 7 days/.test(r)),
      `${c.name}: 60-hour reason`
    );
  }
  // The other charge shifts that weekend (Friday to Sunday) are all covered by the two left.
  const others = f.grid.filter((g) => g.date >= open.date && g.date <= addDays(open.date, 2) && g !== open);
  const leftNames = left.map((c) => c.name);
  check(
    others.every((g) => g.nurses.some((n) => n.charge && leftNames.includes(n.name))),
    'open shift: the two left take charge on the other weekend shifts'
  );
  const typeName = open.type === 'night' ? 'night shift, 7 PM to 7 AM' : 'day shift, 7 AM to 7 PM';
  const ot = data.posted.overtime;
  const otBy = [...new Set(ot.map((o) => o.name))].map((name) => {
    const days = ot.filter((o) => o.name === name).map((o) => o.date);
    return `${name} on ${list(days.map((d) => `${dow(d)}, ${md(d)}`))} (${f.hoursInWeek(name, days[0])} hours that week)`;
  });
  const premium = data.posted.overtimePremium;
  const floatNames = [...new Set(f.floats.map((x) => x.name))];
  const floatLine = floatNames
    .map((n) => {
      const mine = f.floats.filter((x) => x.name === n);
      return `${n} on ${mdList(mine.map((x) => x.date))}`;
    })
    .join(', and ');
  check(f.agency.length === 0 && data.offRoster.length > 0, 'open shift: no agency on the roster');
  const andre = data.leave.find((l) => l.name === 'Andre Castillo' && l.start <= open.date && l.end >= open.date);
  check(andre, 'open shift: Andre Castillo is on personal leave that night');
  const andreHours = f.hoursInWeek('Andre Castillo', open.date) + 12;
  check(andreHours > 40, 'open shift: Andre Castillo would be in overtime');
  const hard = data.posted.activeRules.find((r) => r.type === 'hard').n;
  check(data.posted.hardViolations.length === 2, 'open shift: two safety rules missed on that shift');
  // App 1.32.0: a night that ends at 7 a.m. on the first day of approved leave, flagged when it stays.
  const nights = data.posted.nightBeforeLeave ?? [];
  check(
    nights.every((n) => /ends at 7 a\.m\. on the first day of approved leave/.test(n.description)),
    'night flags'
  );
  check(andre.start === open.date, 'open shift: Andre Castillo leave starts that day');
  const nightLine = nights.length
    ? `${nights.length === 1 ? '1 night shift ends' : `${nights.length} night shifts end`} at 7 a.m. on the first day of a nurse's leave. The app moves such a night only when nobody else loses out, so here it flags ${nights.length === 1 ? 'it' : 'both'}: ${list(nights.map((n) => `"${n.description}"`))}.`
    : null;
  return [
    {
      title: 'What we did',
      lines: [
        `Filled all ${f.grid.length} shifts with the 2 RNs each one needs. ${f.grid.length - 1} of them have a charge nurse. ${dow(open.date)} night, ${md(open.date)} does not. See below.`,
        `Kept ${data.leave.length} approved leaves: ${leaves}.`,
        `Used 2 Med-Surg nurses who are trained for the ICU for ${f.floats.length} shifts: ${floatLine}. This sample hospital has no agency nurses on its roster.`,
      ],
    },
    {
      title: 'One shift we could not fill',
      lines: [
        `${dow(open.date)}, ${md(open.date)}, ${typeName}. ${list(open.nurses.map((n) => n.name))} are on, so the shift has its 2 RNs. Neither one is a charge nurse or a Level 4 or 5 RN, so the shift has no charge nurse and nobody who can supervise.`,
        `Why: ${onLeave.length} of the ${warn.chargeNurses.length} ICU charge nurses are on approved leave that weekend: ${list(onLeave)}. The other 2, ${list(leftNames)}, already take charge on the other ${others.length} shifts from ${dow(open.date)} to ${dow(addDays(open.date, 2))}. Either one on ${dow(open.date)} night would get no rest before their next shift and go over 60 hours in 7 days.`,
      ],
    },
    {
      title: 'Good to know',
      lines: [
        `Every other shift meets all ${hard} safety rules. ${dow(open.date)} night misses 2 of them: a charge nurse on every shift, and a Level 4 or 5 RN on every ICU shift.`,
        `${ot.length} shifts are overtime on the 40-hour week: ${otBy.join(', and ')}. The overtime costs about ${money(premium)} more than straight time.`,
        weekendLine,
        ...(nightLine ? [nightLine] : []),
      ],
    },
    {
      title: 'For you to decide',
      lines: [
        `Who takes charge on ${dow(open.date)} night, ${md(open.date)}. You could ask Andre Castillo to work that one night, which falls in Andre's personal days off. It would be Andre's 4th shift that week, ${andreHours} hours, so ${andreHours - 40} hours of overtime. Andre's leave would then start on ${md(addDays(open.date, 1))}, so the app would flag that night too. Or you could book a charge nurse with ICU experience from an agency for that night. Your hospital contacts the nurse. Tell us who agrees, and we add them and check every rule again.`,
        `A cheaper option saves ${money(saves)} with the same coverage. It does not fix ${dow(open.date)} night. ${cutLine}`,
      ],
    },
  ];
}

// ── Change log ───────────────────────────────────────────────────────────────
function changeLog(data) {
  const period = range(data.schedule.start, data.schedule.end);
  const rows = data.changeLog.map((e, i) => {
    const d = e.description;
    const at = central(e.at);
    let m;
    if (e.action === 'created') return [at, period, 'Schedule created', `${data.schedule.unit}, ${period}, 2026`];
    if (e.action === 'schedule_auto_generated' && d.startsWith('Fairness')) {
      m = d.match(/(\d+) assignments, (\d+) shifts short of a required role, (\d+) shifts without a charge nurse/);
      check(m, 'change log: generation line');
      const noCharge = Number(m[3]);
      const open = data.posted.openShifts[0];
      return [
        at,
        period,
        'Schedule built',
        `${m[1]} nurse shifts, ${Number(m[2]) === 0 && noCharge === 0 ? 'no open shift' : `no shift short of a nurse. ${dow3(open.date)}, ${md(open.date)}, ${open.type} has no charge nurse`}`,
      ];
    }
    if (e.action === 'schedule_auto_generated' && d.startsWith('Cost')) {
      const cuts = [...d.matchAll(/([A-Z][a-z]+ [A-Z][a-z]+): (\d+) hours here, (\d+) in Fairness/g)];
      return [at, period, 'Cost option offered', cuts.map((c) => `${c[1]}: ${c[2]} hours, not ${c[3]}`).join('; ')];
    }
    if (e.action === 'callout_logged') {
      m = d.match(/Callout logged for (.+) \((.+)\)/);
      const next = data.changeLog.slice(i).find((x) => x.action === 'manual_assignment');
      const date = next.description.match(/on (\d{4}-\d{2}-\d{2})/)[1];
      return [at, md(date), 'Callout logged', `${m[1]}, ${m[2]}`];
    }
    if (e.action === 'manual_assignment') {
      m = d.match(/: (.+) assigned to shift on (\d{4}-\d{2}-\d{2})/);
      return [at, md(m[2]), 'Replacement added', `${m[1]} takes the shift`];
    }
    if (e.action === 'callout_filled') {
      m = d.match(/(?:—|-) (.+) assigned/);
      const prev = [...data.changeLog.slice(0, i)].reverse().find((x) => x.action === 'manual_assignment');
      return [at, md(prev.description.match(/on (\d{4}-\d{2}-\d{2})/)[1]), 'Callout filled', `${m[1]} assigned`];
    }
    if (e.action === 'swap_requested') {
      m = d.match(/by (.+?) \((\d{4}-\d{2}-\d{2})\) \S+ (.+?) \((\d{4}-\d{2}-\d{2})\)/);
      return [
        at,
        `${md(m[2])} and ${iso(m[4]).getUTCDate()}`,
        'Swap requested',
        `${m[1]} (${md(m[2])}) and ${m[3]} (${md(m[4])})`,
      ];
    }
    if (e.action === 'updated' && /Swap accepted/.test(d)) {
      m = d.match(/target nurse (.+?) —/);
      return [at, '', 'Swap agreed', `${m[1]} agreed. Waiting for the manager.`];
    }
    if (e.action === 'swap_approved') {
      m = d.match(/between (.+) and (.+)$/);
      return [at, '', 'Swap approved', `${m[1]} and ${m[2]}`];
    }
    throw new Error(`change log: no wording for ${e.action}`);
  });
  // Swap rows carry the swap's dates.
  const swapDates = rows.find((r) => r[2] === 'Swap requested')?.[1];
  for (const r of rows) if (!r[1] && swapDates) r[1] = swapDates;
  const last = data.changeLog.at(-1).at;
  return { rows, through: central(last).replace(/,? \d+:\d+.*$/, '') };
}

// ── HTML ─────────────────────────────────────────────────────────────────────
// Fixed-weight copies of the site's variable fonts (see fonts/README.md). Chromium embeds only the
// letters a PDF uses from these, where it embedded each variable font whole (about 100 KB per PDF).
const fontUrl = (file) => pathToFileURL(path.join(ROOT, 'scripts/sample-pack/fonts', file)).href;
const CSS = `
${[400, 500, 600, 700].map((w) => `@font-face{font-family:Inter;font-weight:${w};src:url(${fontUrl(`inter-${w}.ttf`)}) format('truetype')}`).join('\n')}
@font-face{font-family:Fraunces;font-weight:600;src:url(${fontUrl('fraunces-600.ttf')}) format('truetype')}
@page{size:Letter;margin:0.55in 0.6in 0.7in}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,system-ui,sans-serif;color:#1a2332;font-size:10.5pt;line-height:1.45;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.band{background:#f3efe7;border:1px solid rgba(26,35,50,.14);border-radius:6px;padding:6px 10px;font-size:8.5pt;color:rgba(26,35,50,.75);margin-bottom:14px}
.band b{color:#2d5a4a}
.head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:2px solid #1a2332;padding-bottom:8px}
h1{font-family:Fraunces,Georgia,serif;font-weight:600;font-size:19pt;line-height:1.15}
.sub{color:rgba(26,35,50,.64);font-size:10pt}
h2{font-family:Fraunces,Georgia,serif;font-weight:600;font-size:12.5pt;margin:12px 0 2px}
table{width:100%;border-collapse:collapse;font-size:9.5pt;table-layout:fixed}
th{text-align:left;font-weight:600;padding:6px 8px 6px 0;border-bottom:1px solid rgba(26,35,50,.25)}
td{padding:4px 8px 4px 0;border-bottom:1px solid rgba(26,35,50,.12);vertical-align:top}
.muted{color:rgba(26,35,50,.64)}
.tag{font-size:8pt;font-weight:600;margin-left:5px}
.charge{color:#2d5a4a}
.from{color:rgba(26,35,50,.6);font-weight:500}
.open{background:#fbecd9;box-shadow:inset 3px 0 0 #b45309;padding-left:9px}
.openlabel{display:block;color:#8a3c06;font-weight:600;font-size:8.5pt;margin-top:2px}
.tag.flag{color:#8a3c06}
.week{break-inside:avoid;margin-top:10px}
.page{break-after:page}
.page:last-child{break-after:auto}
.note{margin-top:8px;font-size:9pt;color:rgba(26,35,50,.75)}
.sec{color:#2d5a4a;font-weight:600;font-size:11pt;margin:18px 0 4px}
.tight .sec{margin:11px 0 2px}
.sec.alert{color:#8a3c06}
ul{padding-left:18px}
li{margin:5px 0;max-width:6.6in}
.tight li{margin:3px 0}
li::marker{color:#2d5a4a}
.alertbox{border:1px solid rgba(180,83,9,.35);background:#fdf5ea;border-radius:6px;padding:4px 12px 8px;margin-top:10px}
.foot{margin-top:22px;padding-top:8px;border-top:1px solid rgba(26,35,50,.15);font-size:9pt;color:rgba(26,35,50,.7)}
.tight .foot{margin-top:10px;padding-top:6px}
`;
const doc = (title, body) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head><body>${body}</body></html>`;
const band = () => `<p class="band"><b>Sample file.</b> ${esc(NOTICE.replace(/^Sample file\. /, ''))}</p>`;
const header = (title, sub) => `<div class="head"><h1>${esc(title)}</h1><p class="sub">${esc(sub)}</p></div>`;

function scheduleHtml(data, f) {
  const days = [...new Set(f.grid.map((g) => g.date))];
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const open = f.noCharge[0];
  const nurse = (n) =>
    `<span style="display:block">${esc(n.name)}${n.charge ? '<span class="tag charge">Charge</span>' : ''}${n.employment === 'agency' ? '<span class="tag from">Agency</span>' : n.unit !== 'ICU' ? `<span class="tag from">from ${esc(n.unit)}</span>` : ''}</span>`;
  const cell = (date, type) => {
    const g = f.grid.find((x) => x.date === date && x.type === type);
    const isOpen = open && g === open;
    const ordered = [...g.nurses].sort((a, b) => Number(b.charge) - Number(a.charge));
    // App 1.32.0 flags a night that ends at 7 a.m. on the first day of the nurse's approved leave, on the shift itself.
    const flagged = (n) =>
      (data.posted.nightBeforeLeave ?? []).some((v) => v.description.startsWith(`${n.name}'s night shift on ${date} `));
    const row = (n) =>
      nurse(n).replace(
        /<\/span>$/,
        flagged(n) ? '<span class="tag flag">Flag: ends on a leave day</span></span>' : '</span>'
      );
    return `<td class="${isOpen ? 'open' : ''}">${ordered.map(row).join('')}${isOpen ? '<span class="openlabel">Open: no charge nurse. See the manager summary.</span>' : ''}</td>`;
  };
  const weekTable = (w, k) => `<div class="week"><h2>Week ${k + 1} of ${weeks.length}: ${range(w[0], w.at(-1))}</h2>
    <table><thead><tr><th style="width:16%">Date</th><th style="width:42%">Day, 7 AM to 7 PM</th><th style="width:42%">Night, 7 PM to 7 AM</th></tr></thead><tbody>
    ${w.map((d) => `<tr><td><b>${dow3(d)}</b> <span class="muted">${md(d)}</span></td>${cell(d, 'day')}${cell(d, 'night')}</tr>`).join('')}
    </tbody></table></div>`;
  const pages = [];
  for (let i = 0; i < weeks.length; i += 2) pages.push(weeks.slice(i, i + 2));
  const leave = `Approved leave: ${listC(data.leave.map((l) => `${l.name}, ${range(l.start, l.end)}`))}.`;
  const cover =
    data.set === 'full-coverage'
      ? '2 RNs needed on every shift. Every shift has 2 RNs and a charge nurse.'
      : `2 RNs needed on every shift. Every shift has 2 RNs. ${dow(open.date)} night, ${md(open.date)} has no charge nurse yet.`;
  const body = pages
    .map(
      (
        p,
        i
      ) => `<section class="page">${band()}${header(`${data.schedule.unit} nurse schedule`, `${range(data.schedule.start, data.schedule.end)}, 2026, as posted`)}
      ${i === 0 ? `<p class="note">${esc(cover)} ${esc(leave)}</p>` : ''}
      ${p.map((w) => weekTable(w, weeks.indexOf(w))).join('')}</section>`
    )
    .join('');
  return doc(`Sample ${data.schedule.unit} nurse schedule`, body);
}

function summaryHtml(data, parts) {
  const body = `${band()}${header('Manager summary', `${data.schedule.unit}, ${range(data.schedule.start, data.schedule.end)}, 2026`)}
  ${parts
    .map((p) => {
      const alert = p.title.startsWith('One shift');
      const inner = `<p class="sec${alert ? ' alert' : ''}">${esc(p.title)}</p><ul>${p.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
      return alert ? `<div class="alertbox">${inner}</div>` : inner;
    })
    .join('')}
  <p class="foot">Our team checked this draft before it reached you. Nothing posts until you approve it.</p>`;
  // The open-shift summary is longer (app 1.32.0 adds the night-before-leave flags), so it is set a little tighter to stay on one page.
  return doc('Sample manager summary', data.set === 'open-shift' ? `<div class="tight">${body}</div>` : body);
}

function changeLogHtml(data, log) {
  const body = `${band()}${header('Change log', `${data.schedule.unit}, ${range(data.schedule.start, data.schedule.end)}, 2026`)}
  <table style="margin-top:10px"><thead><tr><th style="width:17%">Logged</th><th style="width:15%">Shift date</th><th style="width:22%">What changed</th><th>Details</th></tr></thead><tbody>
  ${log.rows.map((r) => `<tr><td class="muted">${esc(r[0])}</td><td class="muted">${esc(r[1])}</td><td><b>${esc(r[2])}</b></td><td>${esc(r[3])}</td></tr>`).join('')}
  </tbody></table>
  <p class="note">Each entry is logged with what changed and when. Times are Central. This log runs from the first build through ${esc(log.through)}, 2026${data.set === 'full-coverage' ? ', so it also shows a callout and a swap from after the schedule posted' : ''}.</p>`;
  return doc('Sample change log', body);
}

const csv = (rows) =>
  rows.map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\r\n') + '\r\n';

// ── Build ────────────────────────────────────────────────────────────────────
const executablePath = process.env.CHROMIUM_PATH || undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sample-pack-'));
const footer = `<div style="font-family:Helvetica,Arial,sans-serif;font-size:7.5pt;color:#555;width:100%;padding:0 0.6in;display:flex;justify-content:space-between"><span>${NOTICE}</span><span>SimpleScheduleAI sample pack &middot; page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`;
async function pdf(html, out) {
  const file = path.join(tmp, `${path.basename(out)}.html`);
  fs.writeFileSync(file, html);
  const page = await browser.newPage();
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: out,
    format: 'Letter',
    preferCSSPageSize: true,
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: footer,
  });
  await page.close();
}

try {
  for (const set of SETS) {
    const data = JSON.parse(fs.readFileSync(path.join(HERE, 'data', set, 'data.json'), 'utf8'));
    const f = facts(data);
    const dir = path.join(PUBLIC, set);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const name = (kind) => path.join(dir, `sample-${set}-${kind}`);
    const parts = summary(data, f);
    const log = changeLog(data);
    await pdf(scheduleHtml(data, f), name('schedule.pdf'));
    fs.copyFileSync(path.join(HERE, 'data', set, 'workbook.xlsx'), name('workbook.xlsx'));
    await pdf(summaryHtml(data, parts), name('manager-summary.pdf'));
    await pdf(changeLogHtml(data, log), name('change-log.pdf'));
    fs.writeFileSync(
      name('change-log.csv'),
      csv([[NOTICE], [], ['Logged (Central)', 'Shift date', 'What changed', 'Details'], ...log.rows])
    );
    const zip = path.join(PUBLIC, `sample-pack-${set}.zip`);
    fs.rmSync(zip, { force: true });
    const files = ['schedule.pdf', 'workbook.xlsx', 'manager-summary.pdf', 'change-log.pdf', 'change-log.csv'].map(
      name
    );
    execFileSync('zip', ['-X', '-j', '-q', zip, ...files]);
    for (const file of [...files, zip])
      console.log(`${(fs.statSync(file).size / 1024).toFixed(1).padStart(7)} KB  ${path.relative(ROOT, file)}`);
  }
} finally {
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
