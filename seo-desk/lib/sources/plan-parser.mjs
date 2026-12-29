// Parses the monthly blog plan (docs/seo/next-<N>-blogs-<YYYY-MM>.md) into the Plan shape.
//
// Two tables matter: "The 15" (rows start with a number and a [ ]/[x] box) and the
// "Improve these live pages" table (rows start with a [ ]/[x] box and a backticked
// page path). Anything else in the file is ignored, and a file with neither table
// gives an error string instead of throwing.

import fs from 'node:fs';
import path from 'node:path';
import { addDays } from '../dates.mjs';

const PLAN_FILE_RE = /^next-(\d+)-blogs-(\d{4})-(\d{2})\.md$/;
const DATE_RE = '(\\d{4}-\\d{2}-\\d{2})';

// Cells of one markdown table row. An escaped pipe stays inside its cell.
function cellsOf(line) {
  const t = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return t.split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, '|').trim());
}

const isRow = (line) => line.trim().startsWith('|');
const boxOf = (cell) => /^\[\s*([xX ])\s*\]$/.exec(cell.trim());

// Plain text from a cell: markdown emphasis and backticks removed.
const plain = (s) => s.replace(/[*_`]/g, '').trim();

// Path inside the first backticks of a cell, without a query or trailing slash.
function pageFrom(cell) {
  const m = /`([^`]+)`/.exec(cell);
  if (!m || !m[1].startsWith('/')) return null;
  const p = m[1].split(/[?#]/)[0].replace(/\/$/, '');
  return p || '/';
}

// The size tag a row's "What to do" starts with: "BIG:" (a new or rewritten section) or "SMALL:" (a title,
// meta description, heading, a single line or link). An untagged row counts as big.
const SIZE_TAG = /^(BIG|SMALL)\s*:\s*/i;

// The size of a plan improve row: its own `size`, else the tag its text starts with, else 'big'. Reads an
// older snapshot's rows too (parsed before the tag was split off).
export function planRowSize(row) {
  if (row?.size === 'big' || row?.size === 'small') return row.size;
  const m = SIZE_TAG.exec(String(row?.todo ?? '').trim());
  return m && m[1].toLowerCase() === 'small' ? 'small' : 'big';
}

// The first day a plan improve row may go in ("Not before 2027-01-11" at the start of its text, after any
// size tag), or null. Only the start counts: later text can mention an old date. Read from the text, so an
// older snapshot's rows work too.
const NOT_BEFORE = new RegExp(`^Not before\\s+${DATE_RE}`, 'i');
export function planNotBefore(row) {
  const m = NOT_BEFORE.exec(
    String(row?.todo ?? '')
      .trim()
      .replace(SIZE_TAG, '')
  );
  if (!m) return null;
  // A date that does not exist (2027-02-30) is a typing slip, so it holds nothing.
  const d = new Date(`${m[1]}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === m[1] ? m[1] : null;
}

function parseImproveRow(cells) {
  const box = boxOf(cells[0] ?? '');
  const page = pageFrom(cells[1] ?? '');
  if (!box || !page) return null;
  const search = plain(cells[2] ?? '');
  const raw = plain(cells.slice(3).join(' | '));
  const size = planRowSize({ todo: raw });
  const todo = raw.replace(SIZE_TAG, '');
  const doneMatch = new RegExp(`^Done\\s+${DATE_RE}`, 'i').exec(todo);
  const alreadyLive = /^Already live/i.test(todo);
  const doneDate = doneMatch ? doneMatch[1] : null;
  const explicit = new RegExp(`Judge from\\s+${DATE_RE}`, 'i').exec(todo);
  const ticked = box[1].toLowerCase() === 'x';
  const done = ticked || Boolean(doneDate) || alreadyLive;
  const judgeFrom = explicit ? explicit[1] : doneDate ? addDays(doneDate, 30) : null;
  return { page, done, doneDate, judgeFrom, search, todo, size };
}

function parsePostRow(cells) {
  if (!/^\d+$/.test(cells[0] ?? '')) return null;
  const box = boxOf(cells[1] ?? '');
  if (!box) return null;
  // "Done YYYY-MM-DD" in a later cell is the day the post went live. The week keeps a post
  // ticked this week in its slot (week.mjs), so a Done click on a page loaded before the tick
  // still finds its card. Added only when present, so rows without it keep their shape.
  const dones = [
    ...cells
      .slice(4)
      .join(' ')
      .matchAll(new RegExp(`\\bDone\\s+${DATE_RE}`, 'gi')),
  ];
  const doneDate = dones.length ? dones[dones.length - 1][1] : null;
  return {
    n: Number(cells[0]),
    done: box[1].toLowerCase() === 'x',
    title: plain(cells[2] ?? ''),
    keyword: plain(cells[3] ?? ''),
    ...(doneDate ? { doneDate } : {}),
  };
}

// {file, error, posts, improve}. Never throws.
export function parsePlan(markdown, file = null) {
  const posts = [];
  const improve = [];
  for (const line of String(typeof markdown === 'string' ? markdown : '').split(/\r?\n/)) {
    if (!isRow(line)) continue;
    const cells = cellsOf(line);
    const post = parsePostRow(cells);
    if (post) {
      posts.push(post);
      continue;
    }
    const imp = parseImproveRow(cells);
    if (imp) improve.push(imp);
  }
  const error =
    posts.length || improve.length
      ? null
      : 'No plan tables found: expected "The 15" and "Improve these live pages" rows.';
  return { file, error, posts, improve };
}

// Absolute path of the latest docs/seo/next-<N>-blogs-<YYYY-MM>.md (latest month, then
// highest N), or null when there is none.
export function findPlanFile(repoRoot) {
  const dir = path.join(repoRoot, 'docs', 'seo');
  let names;
  try {
    names = fs.readdirSync(dir);
  } catch {
    return null;
  }
  const found = names
    .map((name) => ({ name, m: PLAN_FILE_RE.exec(name) }))
    .filter((x) => x.m)
    .map((x) => ({ name: x.name, ym: `${x.m[2]}-${x.m[3]}`, n: Number(x.m[1]) }))
    .sort((a, b) => b.ym.localeCompare(a.ym) || b.n - a.n);
  return found.length ? path.join(dir, found[0].name) : null;
}
