// The monthly AI search check on the AI visibility page. The questions, the counting and the rules are
// in lib/ai-audit.mjs, the cleaner in lib/ai-audit-clean.mjs, the Claude runs in lib/ai-audit-run.mjs,
// ChatGPT and Gemini through DataForSEO in lib/ai-audit-service.mjs.
//
//   GET  /api/ai-audit              this month's view
//   GET  /api/ai-audit/status       how far the Claude run is
//   POST /api/ai-audit/run          {confirm: true}: ask Claude what is still missing this month
//   POST /api/ai-audit/stop
//   GET  /api/ai-audit/asked        how far the ChatGPT and Gemini run is
//   POST /api/ai-audit/ask          {confirm: true}: ask ChatGPT and Gemini what is missing; costs money
//   POST /api/ai-audit/ask-stop
//   POST /api/ai-audit/paste?question=&assistant=&chat=   one answer as plain text; cleaned, then forgotten
//   POST /api/ai-audit/remove       {id}: take one saved answer out
//   POST /api/ai-audit/claim        {key, status}: 'wrong', 'not-wrong' or 'fixed'
//   POST /api/ai-audit/pick         {key, answer}: does an unclear sentence recommend us, 'yes' or 'no'
//   POST /api/ai-audit/suggestion   {action: 'add' | 'skip', page}

import crypto from 'node:crypto';
import { get, post, q, bad, bodyOf } from '../kit.mjs';
import { buildModel, invalidate, deskToday } from '../model.mjs';
import { leaveAloneList } from '../work.mjs';
import { firstWorkingDay } from './research-day.mjs';
import { monthName, monthOf } from '../../month.mjs';
import { longDate } from '../../text.mjs';
import { findClaude, NOT_FOUND } from '../../ask.mjs';
import { cleanPaste } from '../../ai-audit-clean.mjs';
import { assistantOf, auditView, claimKey, makeRun, questionOf } from '../../ai-audit.mjs';
import { auditMonths, loadChoices, loadRuns, saveChoices, saveRuns } from '../../ai-audit-store.mjs';
import { leftToAsk, makeRunner, newId } from '../../ai-audit-run.mjs';
import { leftToAskService, makeAsker, priceOf, TOTAL } from '../../ai-audit-service.mjs';
import { dollars } from '../../spend.mjs';

const PASTE_MAX = 6 * 1024 * 1024; // a chat with its search results can be large
const fail = (status, message) => Object.assign(new Error(message), { status });

export function view(model, { runner, asker, find }) {
  const month = monthOf(model.today);
  const months = auditMonths();
  const earlier = months
    .filter((m) => m < month)
    .slice(0, 2)
    .map((m) => ({ month: m, runs: loadRuns(m) }));
  const state = loadChoices();
  const runs = loadRuns(month);
  const due = firstWorkingDay(month);
  const toAsk = leftToAskService(runs).length;
  const v = auditView({
    month,
    runs,
    earlier,
    allRuns: months.flatMap(loadRuns),
    statuses: state.claims,
    picks: state.picks,
    live: new Set((model.data.local?.livePages ?? []).map((p) => p.page)),
    holds: new Map(leaveAloneList(model).map((x) => [x.page, x.until])),
    choice: state.choices[month] ?? null,
  });
  return {
    ...v,
    monthLabel: monthName(month),
    comparedWithLabel: v.comparedWith ? monthName(v.comparedWith) : null,
    due,
    dueText: longDate(due),
    today: model.today,
    run: runner.status(),
    left: leftToAsk(runs).length,
    service: { run: asker.status(), left: toAsk, total: TOTAL, cost: dollars(priceOf(toAsk)) },
    claude: { available: Boolean(find()), reason: find() ? null : NOT_FOUND },
  };
}

export function makeAuditRoutes({ runner = makeRunner(), asker = makeAsker(), find = findClaude } = {}) {
  const now = () => view(buildModel(), { runner, asker, find });
  return [
    get('/api/ai-audit', now),
    get('/api/ai-audit/status', () => runner.status()),
    post('/api/ai-audit/run', async (ctx) => {
      if ((await bodyOf(ctx)).confirm !== true) throw bad('Say yes first: this uses your Claude plan.');
      if (!find()) throw bad(NOT_FOUND);
      const today = deskToday();
      if (!runner.start(monthOf(today), today)) throw fail(409, 'Claude is already working through the questions.');
      return runner.status();
    }),
    post('/api/ai-audit/stop', () => {
      runner.stop();
      return { ok: true };
    }),
    get('/api/ai-audit/asked', () => asker.status()),
    post('/api/ai-audit/ask', async (ctx) => {
      if ((await bodyOf(ctx)).confirm !== true) throw bad('Say yes first: this costs money.');
      const today = deskToday();
      await asker.start(monthOf(today), today);
      return asker.status();
    }),
    post('/api/ai-audit/ask-stop', () => {
      asker.stop();
      return { ok: true };
    }),
    post('/api/ai-audit/paste', async (ctx) => {
      if (asker.status().running) throw fail(409, 'The desk is asking right now. Paste after it has finished.');
      const question = questionOf(q(ctx, 'question'));
      const assistant = assistantOf(q(ctx, 'assistant'));
      const chat = q(ctx, 'chat');
      if (!question) throw bad('Pick one of the ten questions.');
      if (!assistant?.byHand) throw bad('Pick ChatGPT or Gemini.');
      if (question.claudeOnly) throw bad(`That question is for only Claude, so ${assistant.label} does not need it.`);
      if (chat !== 'temporary' && chat !== 'normal') throw bad('Say which kind of chat it was.');
      let kept;
      try {
        kept = cleanPaste(await ctx.rawBody(PASTE_MAX), { question: question.text });
      } catch (e) {
        // Fixed sentences only: any other error could hold a piece of the paste.
        if (e?.status === 413) throw e;
        throw bad(e?.pasteError ? e.message : 'The desk could not read that paste, so nothing was kept.');
      }
      const today = deskToday();
      const month = monthOf(today);
      const runs = loadRuns(month);
      const run = {
        ...makeRun({ kept, questionId: question.key, assistant: assistant.key, chat, today, id: newId() }),
        // Tells the same answer pasted twice, without keeping the answer.
        sum: crypto.createHash('sha256').update(kept.text).digest('hex').slice(0, 16),
      };
      const same = runs.filter((r) => r.assistant === run.assistant && r.questionId === run.questionId);
      if (same.some((r) => r.sum === run.sum)) throw bad('That answer is already saved.');
      if (same.filter((r) => r.kind === run.kind && !r.setAside).length >= assistant.runs)
        throw bad(
          assistant.runs === 1
            ? `The ${assistant.label} answer to this question is in. Remove it first to replace it.`
            : `All ${assistant.runs} ${assistant.label} answers to this question are in. Remove one first to replace it.`
        );
      saveRuns(month, [...runs, run]);
      const size = (list) => (list ? list.length : null);
      return {
        id: run.id,
        setAside: run.setAside,
        kind: run.kind,
        kept: {
          searches: size(run.searches),
          found: size(run.retrieved),
          linked: size(run.cited),
          names: run.mentioned.length,
        },
      };
    }),
    post('/api/ai-audit/remove', async (ctx) => {
      const { id } = await bodyOf(ctx);
      const month = monthOf(deskToday());
      const runs = loadRuns(month);
      const rest = runs.filter((r) => r.id !== id);
      if (rest.length === runs.length) throw fail(404, 'That answer is not saved.');
      saveRuns(month, rest);
      return { ok: true };
    }),
    post('/api/ai-audit/claim', async (ctx) => {
      const { key, status } = await bodyOf(ctx);
      if (!['wrong', 'not-wrong', 'fixed'].includes(status)) throw bad('Say wrong, not wrong or fixed.');
      const known = auditMonths()
        .flatMap(loadRuns)
        .some((r) => (r.claims ?? []).some((c) => c.wrong.includes(key) || claimKey(c.text) === key));
      if (!known) throw fail(404, 'No saved answer says that.');
      const state = loadChoices();
      state.claims[key] = { status, on: deskToday() };
      saveChoices(state);
      return { ok: true };
    }),
    post('/api/ai-audit/pick', async (ctx) => {
      const { key, answer } = await bodyOf(ctx);
      if (answer !== 'yes' && answer !== 'no') throw bad('Say yes or no.');
      const known = auditMonths()
        .flatMap(loadRuns)
        .some((r) => (r.unsure ?? []).some((text) => claimKey(text) === key));
      if (!known) throw fail(404, 'No saved answer says that.');
      const state = loadChoices();
      state.picks[key] = answer;
      saveChoices(state);
      return { ok: true };
    }),
    post('/api/ai-audit/suggestion', async (ctx) => {
      const { action, page } = await bodyOf(ctx);
      if (action !== 'add' && action !== 'skip') throw bad('Say add or skip.');
      const model = buildModel();
      const { month, suggestion: s } = view(model, { runner, asker, find });
      if (s.state) throw fail(409, 'You have already decided on this month’s suggestion.');
      if (!s.page || s.page !== page) throw fail(409, 'The suggestion has changed. Reload the page.');
      if (action === 'add' && model.items?.[`plan-improve-${page}`]?.status === 'done')
        throw fail(409, 'This page already has a plan change marked Done, so the week cannot take a second one.');
      const state = loadChoices();
      state.choices[month] = { ...s, state: action === 'add' ? 'added' : 'skipped', on: deskToday() };
      saveChoices(state);
      invalidate();
      return { ok: true };
    }),
  ];
}

export const routes = makeAuditRoutes();
