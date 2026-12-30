# Leads Apps Script: template gate + calculator breakdown

One Google Apps Script web app serves both work-email gates, so there is one
deployment and one URL:

- `kind: "template"` (or no `kind`): emails the nurse schedule template .xlsx.
  Form: `src/components/ui/forms/TemplateRequestForm.astro` (branch `template-gate`).
- `kind: "roi_breakdown"`: emails a one-page PDF of the visitor's numbers from the
  scheduling cost calculator. Form: `src/components/widgets/ROICalculatorWidget.svelte`.

**Live deployment (2026-10-08): "Leads v4", an interim deployment that executes as
pradeep.pandey99@gmail.com.** Leads v3 ran as simplescheduleai@gmail.com and stopped
working on 2026-10-08, when that Gmail account was converted into the Google Workspace
account pradeep@simplescheduleai.com. The converted account is an Editor on the project
but gets "You do not have permission" on Manage deployments, a Workspace-side setting
still to fix. Once fixed, redeploy as pradeep@simplescheduleai.com so lead emails come
from the company domain, and set `TEMPLATE_FILE_ID` back to that account's copy
(1zde-lJHq_V07sxszkL42Mv255hRvOesA). Replies go to support@simplescheduleai.com, which
is a free Google Group since December 2026 (the paid mailbox was deleted to save cost). Its members are
pradeep@ and gautham@, and anyone can write to it. Manage it in Google Admin under Directory > Groups.
Web app URL:
`https://script.google.com/macros/s/AKfycbz4p0y635-FzHVZM_Euo-D7PfMaFyuRg6GYhuG-0bA9AB8sKevRBCQTuX8sRm2wzNsW/exec`
Both forms use it: the calculator (`ROICalculatorWidget.svelte`) and the template gate
(`TemplateRequestForm.astro`). In the live copy, `TEMPLATE_FILE_ID` points to the .xlsx in
pradeep.pandey99@gmail.com's Drive (1CgBPxdDcZYvlC9ARmC086d90pBwVSCuN), which must be the deploying account's own file (or shared with it).
The live copy holds the team-alert addresses in `NOTIFY_EMAILS`; this doc keeps
that list empty because the repo is public.

**This code supersedes the code block in `template-gate-apps-script.md`.** The setup
steps there still apply (Drive file, deployment). If the template script is already
deployed, replace its code with the code below and use Deploy > Manage deployments >
Edit > New version, so the URL stays the same.

Founder decisions: work addresses only (no Gmail, Yahoo or other personal accounts),
fields = email + hospital + role (template 2026-10-02; breakdown 2026-10-02).

## Update of 2026-12-24: where each lead came from

**Done on 2026-12-24** in the founder's Chrome: code updated with the live settings kept,
deployed as Leads v4 version 12 (same URL), headers added in H1:K1 of "Template leads" and AD1:AG1 of "Calculator
Breakdowns". Tested through the live URL with an invalid address, which writes a row but sends no email: both tabs
saved all four values. The old version kept answering some requests for about a minute after deploying. Test rows deleted.

The template and calculator forms now also send `heard` (the optional "How did you hear about
us?"), `firstPage`, `cameFrom` and `campaign`. The code below adds them to the sheet and the team alert.
The steps below are kept for the next change.

1. Open the leads script (the web app URL ends `...wzNsW/exec`) as pradeep.pandey99@gmail.com. Replace the
   code with the block below, keeping the live values at the top (`TEMPLATE_FILE_ID`, `NOTIFY_EMAILS`, `SHEET_ID`).
2. In the sheet, type four headers in the next empty columns of both tabs, `Template leads` (after `Status`)
   and `Calculator breakdowns` (after `Net cash/yr`): `Heard about us`, `First page`, `Came from`, `Campaign`.
3. **Deploy > Manage deployments**, pencil, **Version: New version**, **Deploy**. Never "New deployment".
4. Test: request the template with your own work email and pick an answer to "How did you hear about us?".
   The new row and the team alert should both show it.

The contact page and simulator script needs no change: those two forms put the same four lines at the end of
the message. The label words are shared with `src/utils/lead-source.ts` and the lead tracker's `intake.py`.

## Update of 2026-12-30: service callout wording in the ROI email

**Done on 2026-12-30** in the founder's Chrome (as pradeep.pandey99@gmail.com), at his request: in the live
project ("Untitled project", owner Gautham) two lines of `breakdownHtml` changed, nothing else. "Agency" now
says "we send up to 3 ranked replacements within 1 hour in business hours and 3 hours after hours" (was "a
ranked list in under two minutes", a claim only /product may make), and the fee row says "Our service fee".
Saved, then Deploy > Manage deployments > Leads v4 > New version: version 13, same deployment and URL. Not
live-tested (a test sends a real email and adds a sheet row); the next real breakdown request will show it.

## Update of 2026-12-23: steps for Gautham

**Done on 2026-12-23** in the founder's Chrome: code updated with the live settings kept, deployed as Leads v4 version 11 (same URL), headers added in AA1:AC1 of "Calculator Breakdowns". Live test from /roi (21 to 40 nurses, sliders at 0) returned "sent" and wrote 21 to 40 nurses / 18000 / -18000; the test row was then deleted.

The /roi page now keeps manager time out of the cash result and subtracts our fee. The
emailed PDF must match it. Only the calculator part changes; the template gate is untouched.

1. Open the leads script at script.google.com, signed in as the account that owns it (the one
   whose web app URL ends `...wzNsW/exec`).
2. Select all the code in `Code.gs` and replace it with the whole code block below. Keep your own
   values for anything set at the top (sheet ID, notify emails, template file) if they differ.
3. Save (Cmd+S).
4. In the `Calculator breakdowns` tab of the sheet, type three headers in the next empty columns
   (right after `Page`): `Plan`, `Our fee/yr`, `Net cash/yr`. The script fills them from now on.
5. **Deploy > Manage deployments**, click the pencil on the existing web app, set **Version** to
   **New version**, then **Deploy**. Do NOT use "New deployment": that makes a new URL, and the
   site would keep calling the old one.
6. Test: on simplescheduleai.com/roi, pick "21 to 40 nurses", set the what-if sliders to 0, and
   request a breakdown with your own work email. The PDF should show our fee of $18,000, a net
   cash result of -$18,000/yr, the line "may not pay for itself in cash", and manager time in its
   own section. The new sheet row should say `21 to 40 nurses`, `18000`, `-18000`.

Until step 5 is done the site still works: the old script ignores the plan it is sent.

## What the breakdown script does

1. Re-checks the email domain and required fields (a browser check can be bypassed).
2. **Recomputes every number from the inputs and rates**, with clamps, so nothing the
   browser sends as a "cost" is trusted. The formulas mirror the calculator exactly.
3. Builds a one-page summary, sends it as the email body and as a PDF attachment.
4. Logs the request to the `Calculator breakdowns` tab, one column per input, rate and cost, (not the old `Calculator Leads` tab: Sheets treats tab names that differ only in case as the same name, and the old tab has different columns): who, the hospital, the total and the
   inputs, so a follow-up call can start from their own numbers.
5. Sends at most one breakdown per address per 10 minutes (stops double-clicks and abuse).

Only claims already approved appear in the PDF: the `hours-returned` line (1 to 2
hours of review) and the product lines from the calculator page. The what-if is
labelled as the visitor's own assumption. No savings percentages.

## Code

```javascript
// ---- Settings ----
// Drive file ID of the template .xlsx. Empty = template requests are logged but not sent yet.
const TEMPLATE_FILE_ID = '';
const FROM_NAME = 'SimpleScheduleAI';
const REPLY_TO = 'support@simplescheduleai.com';
const CALL_LINK = 'https://cal.com/gautham-8bdvdx/30min';
const NSI_LINK = 'https://www.nsinursingsolutions.com/documents/library/nsi_national_health_care_retention_report.pdf';
// Team alert on every lead. Paste the NOTIFY_EMAILS line from your old calculator script here.
// (Kept out of this doc on purpose: the repo is public.)
const NOTIFY_EMAILS = [];
// Only needed if the script is NOT bound to a sheet: paste the sheet ID from its URL.
const SHEET_ID = '';

// Keep in step with the two forms.
const FREE_EMAIL_DOMAINS = [
  'gmail.com', 'googlemail.com', 'yahoo.com', 'ymail.com', 'rocketmail.com',
  'hotmail.com', 'outlook.com', 'live.com', 'msn.com', 'aol.com', 'icloud.com',
  'me.com', 'mac.com', 'proton.me', 'protonmail.com', 'pm.me', 'gmx.com', 'gmx.net',
  'mail.com', 'yandex.com', 'zoho.com', 'zohomail.com', 'tutanota.com', 'fastmail.com',
  'hey.com', 'comcast.net', 'att.net', 'sbcglobal.net', 'verizon.net', 'cox.net',
  'charter.net', 'bellsouth.net', 'earthlink.net', 'juno.com', 'rediffmail.com',
  'qq.com', '163.com',
];

// ---- Where the lead came from (labels shared with src/utils/lead-source.ts and the lead tracker) ----
const SOURCE_HEADER = ['Heard about us', 'First page', 'Came from', 'Campaign'];
function sourceValues(data) {
  return [data.heard, data.firstPage, data.cameFrom, data.campaign].map((v) => {
    const text = String(v || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, 190);
    return /^[=+\-@]/.test(text) ? "'" + text : text; // never let a value run as a sheet formula
  });
}

// ---- Router ----
function doPost(e) {
  const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  const result = data.kind === 'roi_breakdown' ? handleBreakdown(data) : handleTemplate(data);
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function checkLead(data) {
  const email = String(data.email || '').trim().toLowerCase();
  const hospital = String(data.hospital || '').trim().slice(0, 200);
  const role = String(data.role || '').trim().slice(0, 100);
  const domain = email.split('@')[1] || '';
  let status = 'ok';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) status = 'rejected: invalid email';
  else if (FREE_EMAIL_DOMAINS.indexOf(domain) !== -1) status = 'rejected: personal email';
  else if (!hospital || !role) status = 'rejected: missing field';
  return { email, hospital, role, domain, status };
}

// ---- Template gate (unchanged behaviour) ----
function handleTemplate(data) {
  const lead = checkLead(data);
  const sheet = getSheet('Template leads', ['Timestamp', 'Email', 'Hospital', 'Role', 'Domain', 'Page', 'Status'].concat(SOURCE_HEADER));
  let status = lead.status === 'ok' ? 'sent' : lead.status;
  if (status === 'sent' && !TEMPLATE_FILE_ID) status = 'error: template file not set yet';
  if (status === 'sent' && sentRecently(sheet, lead.email, 24 * 60, 6)) status = 'skipped: already sent in last 24h';
  if (status === 'sent') {
    try {
      sendTemplate(lead.email);
    } catch (err) {
      status = 'error: ' + err;
    }
  }
  sheet.appendRow([new Date(), lead.email, lead.hospital, lead.role, lead.domain, data.page || '', status].concat(sourceValues(data)));
  if (status === 'sent') notifyTeam('Template request', lead, '', data);
  return { status: status };
}

function sendTemplate(email) {
  const file = DriveApp.getFileById(TEMPLATE_FILE_ID).getBlob().setName('SimpleScheduleAI-Nurse-Schedule-Template.xlsx');
  const body = [
    'Hello,',
    '',
    'Here is the nurse schedule template you requested. It is attached as an Excel file.',
    '',
    'Start with the Staff, Units and Rules tabs, then build a week on the Schedule tab.',
    'The page has the full instructions: https://simplescheduleai.com/resources/nurse-schedule-template',
    '',
    'Questions about the template, or about scheduling at a small hospital? Reply to this email.',
    '',
    'SimpleScheduleAI',
  ].join('\n');
  MailApp.sendEmail({ to: email, subject: 'Your nurse schedule template (Excel)', body: body, name: FROM_NAME, replyTo: REPLY_TO, attachments: [file] });
}

// ---- Calculator breakdown ----
const BREAKDOWN_HEADER = [
  'Timestamp', 'Email', 'Hospital', 'Role', 'Domain', 'Status', 'Total per year',
  'Manager hrs/week', 'Overtime hrs/week', 'Agency shifts/month', 'Nurse exits/year',
  'What-if: agency shifts covered', 'What-if: overtime hrs avoided',
  'Manager $/hr', 'Overtime premium $/hr', 'Agency premium $/hr', 'Hours per agency shift', 'RN replacement cost',
  'Manager cost/yr', 'Overtime cost/yr', 'Agency cost/yr', 'Turnover cost/yr',
  'Manager time back (low)', 'Manager time back (high)', 'What-if $/yr', 'Page',
  // Added 2026-12-23, at the end so the older columns keep their place.
  'Plan', 'Our fee/yr', 'Net cash/yr',
].concat(SOURCE_HEADER); // added 2026-12-24, also at the end
function handleBreakdown(data) {
  const lead = checkLead(data);
  const sheet = getSheet('Calculator breakdowns', BREAKDOWN_HEADER);
  const c = computeBreakdown(data.inputs || {}, data.rates || {}, data.plan);
  let status = lead.status === 'ok' ? 'sent' : lead.status;
  if (status === 'sent' && sentRecently(sheet, lead.email, 10, 5)) status = 'skipped: already sent in last 10 min';
  if (status === 'sent') {
    try {
      sendBreakdown(lead, c);
    } catch (err) {
      status = 'error: ' + err;
    }
  }
  const i = c.inputs, r = c.rates;
  // One column per value the visitor entered, so leads can be sorted and qualified later.
  sheet.appendRow([
    new Date(), lead.email, lead.hospital, lead.role, lead.domain, status, c.total,
    i.mgmtHours, i.otHours, i.agencyShifts, i.rnExits, i.coverShifts, i.avoidOt,
    r.mgrRate, r.otPremium, r.agencyPremium, r.agencyShiftHours, r.replaceCost,
    c.mgmt, c.ot, c.agency, c.turnover, c.backLow, c.backHigh, c.whatIf, data.page || '',
    c.plan.label, c.fee, c.net,
  ].concat(sourceValues(data)));
  if (status === 'sent') notifyTeam('Calculator breakdown', lead, 'Total: $' + c.total.toLocaleString('en-US') + ' a year. Plan: ' + c.plan.label + '. Net cash: $' + c.net.toLocaleString('en-US') + ' a year', data);
  return { status: status };
}

// Mirrors ROICalculatorWidget.svelte. Every value is clamped to the calculator's own ranges.
// Our fee comes from the plan id, never from a number the page sends (src/pages/pricing.astro).
const PLANS = {
  core: { label: 'Up to 20 nurses', monthly: 1000 },
  plus: { label: '21 to 40 nurses', monthly: 1500 },
};
function computeBreakdown(inputs, rates, planId) {
  const num = (v, lo, hi, dflt) => {
    const x = Number(v);
    return isFinite(x) ? Math.min(hi, Math.max(lo, x)) : dflt;
  };
  const i = {
    mgmtHours: num(inputs.mgmtHours, 2, 20, 10),
    otHours: num(inputs.otHours, 0, 120, 48),
    agencyShifts: num(inputs.agencyShifts, 0, 20, 3),
    rnExits: num(inputs.rnExits, 0, 6, 2),
  };
  i.coverShifts = num(inputs.coverShifts, 0, i.agencyShifts, 0);
  i.avoidOt = num(inputs.avoidOt, 0, i.otHours, 0);
  const r = {
    mgrRate: num(rates.mgrRate, 0, 500, 50),
    otPremium: num(rates.otPremium, 0, 200, 23.63),
    agencyPremium: num(rates.agencyPremium, 0, 500, 31.77),
    agencyShiftHours: num(rates.agencyShiftHours, 0, 24, 12),
    replaceCost: num(rates.replaceCost, 0, 500000, 60090),
  };
  const mgmt = Math.round(i.mgmtHours * 52 * r.mgrRate);
  const ot = Math.round(i.otHours * 52 * r.otPremium);
  const agency = Math.round(i.agencyShifts * r.agencyShiftHours * r.agencyPremium * 12);
  const turnover = Math.round(i.rnExits * r.replaceCost);
  const backLow = Math.max(0, Math.round((i.mgmtHours - 2) * 52 * r.mgrRate));
  const backHigh = Math.max(0, Math.round((i.mgmtHours - 1) * 52 * r.mgrRate));
  const whatIf = Math.round(i.coverShifts * r.agencyShiftHours * r.agencyPremium * 12 + i.avoidOt * 52 * r.otPremium);
  const plan = PLANS[planId] || PLANS.core;
  const fee = plan.monthly * 12;
  // Cash only: manager time is never added to the net.
  const net = whatIf - fee;
  return { inputs: i, rates: r, mgmt: mgmt, ot: ot, agency: agency, turnover: turnover, total: mgmt + ot + agency + turnover, backLow: backLow, backHigh: backHigh, whatIf: whatIf, plan: plan, fee: fee, net: net };
}

function sendBreakdown(lead, c) {
  const html = breakdownHtml(lead, c);
  const pdf = Utilities.newBlob(html, 'text/html', 'breakdown.html').getAs('application/pdf').setName('Scheduling-cost-breakdown.pdf');
  MailApp.sendEmail({
    to: lead.email,
    subject: 'Your scheduling cost breakdown' + (lead.hospital ? ' for ' + lead.hospital : ''),
    htmlBody: html,
    body: 'Your one-page scheduling cost breakdown is attached as a PDF. Questions? Reply to this email.',
    name: FROM_NAME,
    replyTo: REPLY_TO,
    attachments: [pdf],
  });
}

function breakdownHtml(lead, c) {
  const $ = (v) => '$' + Math.round(v).toLocaleString('en-US');
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const today = Utilities.formatDate(new Date(), 'America/Chicago', 'MMMM d, yyyy');
  const row = (label, detail, value) =>
    '<tr><td style="padding:8px 0;border-bottom:1px solid #e4ddd1"><b>' + label + '</b><br><span style="color:#5d6673;font-size:12px">' + detail + '</span></td>' +
    '<td style="padding:8px 0;border-bottom:1px solid #e4ddd1;text-align:right;white-space:nowrap"><b>' + $(value) + '/yr</b></td></tr>';
  const back = c.backHigh > 0
    ? (c.backLow > 0 && c.backLow !== c.backHigh ? 'About ' + $(c.backLow) + ' to ' + $(c.backHigh) : 'Up to ' + $(c.backHigh)) + ' a year'
    : '';
  const neg = (v) => (v < 0 ? '-' + $(-v) : $(v));
  const i = c.inputs, r = c.rates;
  return [
    '<div style="font-family:Arial,Helvetica,sans-serif;color:#1a2332;max-width:640px;margin:0 auto;font-size:14px;line-height:1.5">',
    '<p style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#2d5a4a;margin:0"><b>SimpleScheduleAI</b> · Scheduling cost breakdown</p>',
    '<h1 style="font-size:22px;margin:6px 0 2px">' + esc(lead.hospital) + '</h1>',
    '<p style="color:#5d6673;margin:0 0 14px">Prepared ' + today + ' from the numbers entered at simplescheduleai.com/roi</p>',
    '<p style="margin:0;color:#5d6673">What these four cost your hospital each year</p>',
    '<p style="font-size:32px;margin:0 0 8px"><b>' + $(c.total) + '</b></p>',
    '<table style="width:100%;border-collapse:collapse">',
    row('Nurse manager time on scheduling', i.mgmtHours + ' hrs a week × ' + $(r.mgrRate) + '/hr', c.mgmt),
    row('Overtime premium', i.otHours + ' hrs a week × ' + $(r.otPremium) + '/hr premium', c.ot),
    row('Agency premium over staff pay', i.agencyShifts + ' shifts a month × ' + r.agencyShiftHours + ' hrs × ' + $(r.agencyPremium) + '/hr', c.agency),
    row('Replacing nurses who left', i.rnExits + ' nurses × ' + $(r.replaceCost), c.turnover),
    '</table>',
    '<p style="color:#5d6673;font-size:12px">Not all of this comes from scheduling. It is what these four costs add up to with your numbers. Default rates come from the <a href="' + NSI_LINK + '">2026 NSI National Health Care Retention &amp; RN Staffing Report</a>; the manager rate is our estimate. Any rate you changed is shown above as you entered it.</p>',
    '<h2 style="font-size:16px;margin:18px 0 6px">Where SimpleScheduleAI helps</h2>',
    '<p style="margin:0 0 6px"><b>Manager time.</b> Most of those hours can go back to the floor. We estimate 1 to 2 hours of review a week remain.</p>',
    '<p style="margin:0 0 6px"><b>Overtime.</b> Overtime shows up on the draft, before anyone works it. When someone calls out, nurses who can cover without going into overtime are ranked first.</p>',
    '<p style="margin:0 0 6px"><b>Agency.</b> When someone calls out, we send up to 3 ranked replacements within 1 hour in business hours and 3 hours after hours. Your own nurses come first. Agency comes last.</p>',
    '<p style="margin:0 0 6px"><b>Turnover.</b> Weekends and holidays are shared evenly, so the same few nurses don\'t carry them.</p>',
    '<h2 style="font-size:16px;margin:18px 0 6px">Your what-if, in cash</h2>',
    '<p style="margin:0 0 6px">Your own assumption: ' + i.coverShifts + ' agency shifts a month covered by your own nurses, and ' + i.avoidOt + ' overtime hours a week avoided.</p>',
    '<table style="width:100%;border-collapse:collapse">',
    '<tr><td style="padding:6px 0">Agency and overtime you said you could avoid</td><td style="padding:6px 0;text-align:right"><b>' + $(c.whatIf) + '/yr</b></td></tr>',
    '<tr><td style="padding:6px 0;border-bottom:1px solid #e4ddd1">Our service fee (' + esc(c.plan.label) + ', ' + $(c.plan.monthly) + ' a month for 12 months)</td><td style="padding:6px 0;border-bottom:1px solid #e4ddd1;text-align:right"><b>-' + $(c.fee) + '/yr</b></td></tr>',
    '<tr><td style="padding:8px 0"><b>Net cash result</b></td><td style="padding:8px 0;text-align:right;font-size:18px"><b>' + neg(c.net) + '/yr</b></td></tr>',
    '</table>',
    (c.net < 0 ? '<p style="margin:4px 0 0">With these numbers, the service may not pay for itself in cash. Your manager\'s time is the other part of the case, shown below.</p>' : ''),
    '<h2 style="font-size:16px;margin:18px 0 6px">Manager time back: time, not cash</h2>',
    '<p style="margin:0">' + (back ? '<b>' + back + '</b> of your manager\'s hours, valued at their hourly cost. ' : '') + 'It is time for the floor, not money off your budget, so it is kept out of the cash result above.</p>',
    '<p style="color:#5d6673;font-size:12px;margin:4px 0 0">We don\'t quote savings percentages. These figures are yours.</p>',
    '<div style="margin-top:20px;padding:12px 16px;background:#e3ece7;border-radius:8px">Want to walk through these numbers for your hospital? <a href="' + CALL_LINK + '">Book a 30-minute call with our team</a>, or reply to this email.</div>',
    '</div>',
  ].join('');
}

// ---- Shared ----
function notifyTeam(kind, lead, extra, data) {
  if (!NOTIFY_EMAILS.length) return;
  try {
    MailApp.sendEmail({
      to: NOTIFY_EMAILS.join(','),
      subject: 'New lead: ' + kind + ' (' + lead.hospital + ')',
      body: [kind, 'Email: ' + lead.email, 'Hospital: ' + lead.hospital, 'Role: ' + lead.role, extra]
        .concat(sourceValues(data || {}).map((v, k) => v && SOURCE_HEADER[k] + ': ' + v)).filter(Boolean).join('\n'),
      name: FROM_NAME,
    });
  } catch (err) {
    // A failed alert must never block the visitor's email.
  }
}

function sentRecently(sheet, email, minutes, statusCol) {
  const rows = sheet.getDataRange().getValues();
  const cutoff = Date.now() - minutes * 60 * 1000;
  for (let k = rows.length - 1; k >= 1; k--) {
    const when = rows[k][0];
    if (when instanceof Date && when.getTime() < cutoff) break;
    if (rows[k][1] === email && rows[k][statusCol] === 'sent') return true;
  }
  return false;
}

function getSheet(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(header); // new or hand-made empty tab
  return sheet;
}
```

If the script is NOT bound to a sheet (a standalone project), replace
`SpreadsheetApp.getActiveSpreadsheet()` with `SpreadsheetApp.openById('<SHEET_ID>')`.

Permissions on first deploy: Sheets, Drive (template file), Gmail send. The PDF is
made with Apps Script's built-in HTML-to-PDF conversion; no extra service needed.

## Test after go-live

1. On `/roi`, request a breakdown with a Gmail address: the page refuses it.
2. Request one with a work address you own: a row appears in `Calculator breakdowns` with
   status `sent`, and the email arrives with the PDF attached. Check that the PDF
   total matches the page.
3. Request again within 10 minutes: the row says `skipped`, and no second email.
4. Repeat steps 1 and 2 for the template on `/resources/nurse-schedule-template`.
