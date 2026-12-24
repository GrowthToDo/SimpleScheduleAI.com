// Routes for the buyer view: every Google and Bing search grouped by what the person is trying to get
// done, with a label that says how sure the desk is that a person typed it, and the corrections.

import { get, post, bad, bodyOf } from '../kit.mjs';
import { buildModel, envelope, withCountsWarning, invalidate, readFixes, FIXES_FILE } from '../model.mjs';
import { writeJson } from '../../store.mjs';
import { LABELS, TASKS } from '../../buyer-questions.mjs';

const NOTE =
  'Google hides rare searches, so this list is only part of what people type. The label is a guess and always shows its reasons.';

function view(model) {
  const { groups = [], counts = null, windowDays = 28, seenKnown = false } = model.buyers ?? {};
  return {
    ...withCountsWarning(model, envelope(model, { need: ['gsc', 'bing'] })),
    note: NOTE,
    labels: LABELS,
    windowDays,
    seenKnown,
    counts: counts ?? { all: 0, human: 0, automated: 0, unknown: 0 },
    groups,
  };
}

// {query, task?, label?} saves a correction, only the parts that differ from the desk's own answer;
// {query, undo: true} removes it.
async function correct(ctx) {
  const b = await bodyOf(ctx);
  const key = String(b.query ?? '')
    .trim()
    .toLowerCase();
  const search = (buildModel().buyers?.searches ?? []).find((s) => s.key === key);
  if (!search) throw bad('The desk does not know that search.');
  if (b.label !== undefined && !Object.hasOwn(LABELS, String(b.label)))
    throw bad(`label must be one of: ${Object.keys(LABELS).join(', ')}.`);
  if (b.task !== undefined && !TASKS.some((t) => t.key === b.task))
    throw bad(`task must be one of: ${TASKS.map((t) => t.key).join(', ')}.`);
  if (b.undo !== true && b.label === undefined && b.task === undefined) throw bad('Send a label, a task or undo.');

  const label = b.undo ? search.deskLabel : (b.label ?? search.label);
  const task = b.undo ? search.deskTask : (b.task ?? search.task);
  const fix = {
    ...(label !== search.deskLabel ? { label } : {}),
    ...(task !== search.deskTask ? { task } : {}),
  };
  const all = new Map(Object.entries(readFixes()));
  if (Object.keys(fix).length) all.set(key, { ...fix, at: new Date().toISOString() });
  else all.delete(key);
  writeJson(FIXES_FILE, Object.fromEntries(all));
  invalidate();
  return { ok: true, query: search.query, label, task, corrected: Object.keys(fix).length > 0 };
}

export const routes = [get('/api/buyer-questions', () => view(buildModel())), post('/api/buyer-questions', correct)];
