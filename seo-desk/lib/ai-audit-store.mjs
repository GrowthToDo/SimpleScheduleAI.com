// Where the monthly AI check is kept: one file per month with its runs, and one with the founder's
// choices. Both sit in the data folder's state/, which git ignores and the desk's backup includes.
//
//   state/ai-audit-<YYYY-MM>.json   {runs: [...]}   (lib/ai-audit.mjs makeRun: never the answer itself)
//   state/ai-audit.json             {claims: {key: {status, on}}, picks: {key: 'yes' | 'no'},
//                                choices: {month: suggestion}}

import fs from 'node:fs';
import path from 'node:path';
import { dataDir, readJson, writeJson } from './store.mjs';

const CHOICES = 'state/ai-audit.json';
const fileOf = (month) => `state/ai-audit-${month}.json`;
const NAME = /^ai-audit-(\d{4}-\d{2})\.json$/;

export function loadRuns(month) {
  const list = readJson(fileOf(month), null)?.runs;
  return Array.isArray(list) ? list : [];
}
export const saveRuns = (month, runs) => writeJson(fileOf(month), { runs });

// Months with a file, newest first.
export function auditMonths() {
  try {
    return fs
      .readdirSync(path.join(dataDir(), 'state'))
      .map((f) => f.match(NAME)?.[1])
      .filter(Boolean)
      .sort()
      .reverse();
  } catch {
    return [];
  }
}

export function loadChoices() {
  const s = readJson(CHOICES, null) ?? {};
  return { claims: s.claims ?? {}, picks: s.picks ?? {}, choices: s.choices ?? {} };
}
export const saveChoices = (state) => writeJson(CHOICES, state);

// The suggestions the founder added to the week, oldest first.
export const acceptedRows = () =>
  Object.entries(loadChoices().choices)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, c]) => c)
    .filter((c) => c?.state === 'added');
