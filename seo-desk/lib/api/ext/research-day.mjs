// The monthly SEO Research Day (docs/seo/research-day.md; founder 2026-12-04 merged it with the monthly
// SEO audit). The desk does not run it: it says when it is due and whether this month's report exists,
// keeps the founder's notes for the month, and builds the prompt to paste into Claude Code with the
// desk's own numbers added, so the research starts from the numbers the desk shows.
//
//   firstWorkingDay(month)              the first Monday to Friday of the month (1 January skipped)
//   extractPrompt(md)                   the prompt between the two markers, or null
//   reportSections(md)                  {summary, decisions, aware: [lines]} from a saved report
//   researchStatus({today, months})     {month, due, state: 'not-yet' | 'due' | 'done'}
//   buildPrompt({prompt, month, notes, desk, today})   the text the Copy button copies
//   GET  /api/research-day              status, notes, prompt, past reports
//   POST /api/research-day/notes        {month, text}: saves the notes for that month

import fs from 'node:fs';
import path from 'node:path';
import { buildModel, envelope, repoRoot, deskToday, sourcesOf } from '../model.mjs';
import { leaveAloneList } from '../work.mjs';
import { lastMonthBrief } from './month.mjs';
import { monthName, monthOf, monthBefore, MONTH_RE } from '../../month.mjs';
import { readJson, writeJson } from '../../store.mjs';
import { longDate } from '../../text.mjs';
import { get, post, bodyOf, bad } from '../kit.mjs';

export const PROMPT_FILE = 'docs/seo/research-day.md';
export const REPORT_DIR = 'docs/seo/research-days';
export const OLD_AUDIT_DIR = 'docs/seo/monthly-audits';
const NOTES_FILE = 'state/research-notes.json';
const START = '<!-- PROMPT STARTS -->';
const END = '<!-- PROMPT ENDS -->';
const NOTES_MAX = 4000;

const SOURCE_LABEL = {
  local: 'Repo files',
  gsc: 'Search Console',
  bing: 'Bing Webmaster Tools',
  ga4: 'Google Analytics',
  clarity: 'Clarity',
  index: 'Is each page on Google? check',
  news: 'News feeds',
  dfs: 'DataForSEO',
};

export function firstWorkingDay(month) {
  for (let d = 1; d <= 7; d += 1) {
    const iso = `${month}-${String(d).padStart(2, '0')}`;
    const wd = new Date(`${iso}T12:00:00Z`).getUTCDay();
    if (wd === 0 || wd === 6) continue;
    if (month.endsWith('-01') && d === 1) continue; // New Year's Day
    return iso;
  }
  return `${month}-01`;
}

export function extractPrompt(md) {
  const s = String(md ?? '');
  const a = s.indexOf(START);
  const b = s.indexOf(END);
  if (a < 0 || b < 0 || b < a) return null;
  const text = s.slice(a + START.length, b).trim();
  return text || null;
}

// The lines under one "## " heading, up to the next "## " heading, without blank lines.
function sectionLines(md, heading) {
  const lines = String(md ?? '').split('\n');
  const i = lines.findIndex((l) => l.trim().toLowerCase().startsWith(`## ${heading.toLowerCase()}`));
  if (i < 0) return [];
  const out = [];
  for (const l of lines.slice(i + 1)) {
    if (/^##\s/.test(l)) break;
    if (l.trim()) out.push(l.trim());
  }
  return out;
}

// aware: the report's "Things to be aware of" list, kept for future reference (founder 2026-12-06). The
// next month's prompt carries it, so each item is checked again instead of forgotten.
export function reportSections(md) {
  return {
    summary: sectionLines(md, 'Summary').slice(0, 12),
    decisions: sectionLines(md, 'Three decisions'),
    aware: sectionLines(md, 'Things to be aware of'),
  };
}

// months: the YYYY-MM of every saved research day report.
export function researchStatus({ today, months = [] }) {
  const month = monthOf(today);
  const due = firstWorkingDay(month);
  const state = months.includes(month) ? 'done' : today >= due ? 'due' : 'not-yet';
  return { month, due, state };
}

// desk: {sources: [{source, status, through, error}], lastMonth: lastMonthBrief(model) or null,
// leaveAlone: [{page, reason}], carryOver: {month, lines} or null (the last report's things to be aware of)}.
export function buildPrompt({ prompt, month, notes, desk = {}, today }) {
  const out = [String(prompt).trim(), '', `## Desk numbers (from the SEO Desk on ${longDate(today)})`, ''];
  out.push(
    'These are the numbers the desk shows today. Start from them, check them where a step says so, and say so if one looks wrong.',
    ''
  );
  out.push('Data health:');
  for (const s of desk.sources ?? []) {
    const name = SOURCE_LABEL[s.source] ?? s.source;
    const through = s.through ? `, data through ${longDate(s.through)}` : '';
    const err = s.error && s.status !== 'fresh' ? ` (${String(s.error).slice(0, 160)})` : '';
    out.push(`- ${name}: ${s.status}${through}${err}`);
  }
  const m = desk.lastMonth;
  const prev = monthName(monthBefore(month));
  out.push('', 'Last complete month (Monthly report):');
  if (!m || m.month !== prev)
    out.push(
      `- The desk does not hold all of ${prev} yet (Search Console runs about two days behind, and a pull may have failed), so ${m ? `this is ${m.month}` : 'there is nothing here'}. Pull ${prev} fresh for step 2.`
    );
  if (m) {
    out.push(`- ${m.month}, ${m.dates}. ${m.compareText}`);
    for (const t of m.tiles ?? []) out.push(`- ${t.label}: ${t.value}.${t.note ? ` ${t.note}` : ''}`);
    for (const line of m.summary ?? []) out.push(`- ${line}`);
  } else out.push('- The desk does not hold a complete month yet.');
  const frozen = desk.leaveAlone ?? [];
  out.push(
    '',
    `Pages still being measured or left alone (${frozen.length}): do not propose a change to these before their date.`
  );
  for (const f of frozen) out.push(`- ${f.page}: ${f.reason}`);
  const carry = desk.carryOver;
  if (carry?.lines?.length) {
    out.push(
      '',
      `Things to be aware of, from the ${monthName(carry.month)} research day: check each one again and say what changed.`
    );
    for (const l of carry.lines) out.push(l.startsWith('- ') || /^\d+\.\s/.test(l) ? l : `- ${l}`);
  }
  out.push('', `## Month-specific notes for ${monthName(month)}`, '', String(notes ?? '').trim() || '(none)');
  return out.join('\n');
}

// Every saved report, newest first: research days, then the older monthly audits.
function listReports(root) {
  const read = (dir, re, kind) => {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) return [];
    return fs
      .readdirSync(abs)
      .map((f) => ({ f, m: f.match(re)?.[1] }))
      .filter((x) => x.m && MONTH_RE.test(x.m))
      .map(({ f, m }) => {
        const rel = `${dir}/${f}`;
        const base = { month: m, label: monthName(m), path: rel, kind };
        return kind === 'research'
          ? { ...base, ...reportSections(fs.readFileSync(path.join(root, rel), 'utf8')) }
          : base;
      });
  };
  return [
    ...read(REPORT_DIR, /^(\d{4}-\d{2})-research-day\.md$/, 'research'),
    ...read(OLD_AUDIT_DIR, /^(\d{4}-\d{2})\.md$/, 'audit'),
  ].sort((a, b) => b.month.localeCompare(a.month) || (a.kind === 'research' ? -1 : 1));
}

// The newest research day report before this month that has a "Things to be aware of" list.
export function carryOver(reports, month) {
  const r = reports.find((x) => x.kind === 'research' && x.month < month && x.aware?.length);
  return r ? { month: r.month, lines: r.aware } : null;
}

const readNotes = () => readJson(NOTES_FILE, {}) ?? {};

// The week card's input: {month, due, state} for this month (the card itself is week.mjs researchDayCard).
// A repo without the prompt file has no research day set up: no card.
export function researchDayNow(model, { root = repoRoot(), today = model?.today ?? deskToday() } = {}) {
  if (!fs.existsSync(path.join(root, PROMPT_FILE))) return { month: monthOf(today), due: null, state: 'not-set-up' };
  const months = listReports(root)
    .filter((r) => r.kind === 'research')
    .map((r) => r.month);
  return researchStatus({ today, months });
}

export function researchDayView(model, { root = repoRoot(), today = model.today ?? deskToday() } = {}) {
  const reports = listReports(root);
  const status = researchStatus({ today, months: reports.filter((r) => r.kind === 'research').map((r) => r.month) });
  const notes = readNotes()[status.month] ?? '';
  let prompt = null;
  let promptError = null;
  try {
    prompt = extractPrompt(fs.readFileSync(path.join(root, PROMPT_FILE), 'utf8'));
    if (!prompt) promptError = `${PROMPT_FILE} has no prompt between its two markers.`;
  } catch {
    promptError = `${PROMPT_FILE} could not be read.`;
  }
  const full = prompt
    ? buildPrompt({
        prompt,
        month: status.month,
        notes,
        today,
        desk: {
          sources: sourcesOf(model),
          lastMonth: lastMonthBrief(model),
          leaveAlone: leaveAloneList(model).map((f) => ({ page: f.page, reason: f.reason })),
          carryOver: carryOver(reports, status.month),
        },
      })
    : null;
  return {
    ...envelope(model),
    ...status,
    monthLabel: monthName(status.month),
    report: status.state === 'done' ? reports.find((r) => r.kind === 'research' && r.month === status.month) : null,
    notes,
    prompt: full,
    promptError,
    promptFile: PROMPT_FILE,
    reports,
  };
}

export function saveNotes(body) {
  const month = String(body?.month ?? '');
  if (!MONTH_RE.test(month)) throw bad('The month must look like 2026-12.');
  const text = String(body?.text ?? '').trim();
  if (text.length > NOTES_MAX) throw bad(`Notes can be ${NOTES_MAX} characters at most.`);
  const all = readNotes();
  if (text) all[month] = text;
  else delete all[month];
  writeJson(NOTES_FILE, all);
  return { month, notes: text };
}

export const routes = [
  get('/api/research-day', () => researchDayView(buildModel())),
  post('/api/research-day/notes', async (ctx) => saveNotes(await bodyOf(ctx))),
];
