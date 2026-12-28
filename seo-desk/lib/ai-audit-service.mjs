// The ChatGPT and Gemini half of the monthly AI check, asked through DataForSEO's LLM Scraper. It returns
// what the two apps show a visitor in the United States: the answer, the pages it linked to and, for
// ChatGPT, what it searched for and every page it found. The founder's own accounts are not used: their
// terms do not allow a program to do the asking there.
//
// It costs money (about half a cent an answer), so it only runs on a press, after the desk's money guard
// has agreed. Nothing is asked twice by itself: what failed waits for the next press. Every answer is
// cleaned and saved as it comes, and the reply is then forgotten.

import { openServer, SERVER_KEYS } from './mcp-client.mjs';
import { guard, record } from './spend.mjs';
import { readService } from './ai-audit-clean.mjs';
import { ASSISTANTS, failedRun, makeRun, questionsFor, tally } from './ai-audit.mjs';
import { loadRuns, saveRuns } from './ai-audit-store.mjs';
import { newId } from './ai-audit-run.mjs';

export const PRICE = 0.004; // one live answer, dataforseo.com/pricing/ai-optimization/llm-scraper, 2026-12-28
const MOST_A_RUN = 0.5; // dollars; a changed price stops the run here
const AT_ONCE = 4;
const FAILS_IN_A_ROW = 3;
const UNITED_STATES = 2840;
const OPEN_MS = 20000;
const ANSWER_MS = 170000; // the service takes up to 120 seconds

const PATHS = { chatgpt: 'chat_gpt', gemini: 'gemini' };
const ASKED = ASSISTANTS.filter((a) => PATHS[a.key]);
export const TOTAL = ASKED.reduce((n, a) => n + a.runs * questionsFor(a).length, 0);
export const priceOf = (answers) => Math.round(answers * PRICE * 1000) / 1000;

const UNREADABLE = 'DataForSEO did not send a finished answer.';
const SIGN_IN = 'DataForSEO needs sign in on this Mac.';
const NO_MONEY = 'Your DataForSEO balance is empty.';
const NOT_OPENED = 'DataForSEO could not be opened, so nothing was asked. Try again later.';

const isAsked = (r) => Object.hasOwn(PATHS, r.assistant);
const fail = (status, message) => Object.assign(new Error(message), { status });

// What is still missing this month: a full round of every question before the next one.
export function leftToAskService(runs) {
  const out = [];
  for (let round = 1; round <= Math.max(...ASKED.map((a) => a.runs)); round += 1)
    for (const a of ASKED)
      for (const q of questionsFor(a))
        if (round <= a.runs - tally(runs, { assistant: a.key, questionId: q.key }).finished)
          out.push({ assistant: a.key, q });
  return out;
}

async function openDefault() {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), OPEN_MS);
  try {
    return await openServer(SERVER_KEYS.dfs, { timeoutMs: ANSWER_MS, signal: stop.signal });
  } finally {
    clearTimeout(timer);
  }
}

// Why the service turned everything down, or null when only this answer went wrong.
function refusalOf(reply) {
  const code = [reply?.status_code, reply?.tasks?.[0]?.status_code].find((c) => c && c !== 20000);
  if (code === 40100 || code === 40104) return SIGN_IN;
  return code === 40200 || code === 40210 ? NO_MONEY : null;
}

// open is injected by the tests: no real service, no money.
export function makeAsker({ open = openDefault } = {}) {
  const idle = { running: false, total: 0, done: 0, failed: 0, stopped: null };
  let state = { ...idle };
  let stopped = null;

  async function work(client, month, today, list) {
    let spent = 0;
    let asked = 0;
    let inARow = 0;
    const one = async ({ assistant, q }) => {
      asked += 1;
      let kept = null;
      let cost = PRICE; // a reply that got lost may still have been charged
      try {
        const reply = await client.call('api_request', {
          method: 'POST',
          path: `/v3/ai_optimization/${PATHS[assistant]}/llm_scraper/live/advanced`,
          data: [{ keyword: q.text, location_code: UNITED_STATES, language_code: 'en' }],
          noAiMode: true,
        });
        if (typeof reply?.cost === 'number') cost = reply.cost;
        stopped ??= refusalOf(reply);
        kept = readService(reply, assistant);
      } catch (e) {
        if (e?.kind === 'needs-sign-in') stopped ??= SIGN_IN;
      }
      spent += cost;
      const base = { questionId: q.key, assistant, today, id: newId() };
      saveRuns(month, [
        ...loadRuns(month),
        kept ? makeRun({ ...base, kept, service: true }) : failedRun({ ...base, reason: UNREADABLE }),
      ]);
      state[kept ? 'done' : 'failed'] += 1;
      inARow = kept ? 0 : inARow + 1;
      if (inARow >= FAILS_IN_A_ROW)
        stopped ??= `It failed three times in a row, so it stopped. The last reason: ${UNREADABLE}`;
      if (spent + AT_ONCE * PRICE > MOST_A_RUN)
        stopped ??= 'It cost more than expected, so it stopped at about 50 cents. Look at Data, then Spend.';
    };
    const next = list.values();
    const worker = async () => {
      for (const x of next) {
        if (stopped) return;
        await one(x);
      }
    };
    try {
      // Each worker ends in its own time, so an answer already paid for is always saved.
      const ends = await Promise.allSettled(Array.from({ length: AT_ONCE }, worker));
      if (ends.some((e) => e.status === 'rejected')) stopped ??= 'The desk could not save an answer, so it stopped.';
    } finally {
      client.close?.();
      if (asked)
        record({
          what: 'Monthly AI search check: ChatGPT and Gemini',
          page: 'ai',
          quoted: priceOf(asked),
          actual: Math.round(spent * 1e6) / 1e6,
        });
    }
  }

  return {
    status: () => ({ ...state }),
    // Settles once the money guard has agreed and the asking has begun, or throws with the reason.
    async start(month, today) {
      if (state.running) throw fail(409, 'The desk is already asking ChatGPT and Gemini.');
      const list = leftToAskService(loadRuns(month));
      if (!list.length) return;
      state = { ...idle, running: true, total: list.length };
      stopped = null;
      let client = null;
      try {
        client = await open();
        await guard({ quoted: priceOf(list.length), client, month, today });
        // What failed last time is asked again now, so its old marks go.
        saveRuns(
          month,
          loadRuns(month).filter((r) => !(isAsked(r) && r.status === 'failed'))
        );
      } catch (e) {
        client?.close?.();
        state = { ...idle };
        if (e?.status) throw e;
        throw fail(502, e?.kind === 'needs-sign-in' ? `${SIGN_IN} Nothing was asked.` : NOT_OPENED);
      }
      work(client, month, today, list)
        .catch(() => (stopped ??= 'The desk could not write its spend log.'))
        .then(() => (state = { ...state, running: false, stopped }));
    },
    stop() {
      if (state.running) stopped ??= 'You stopped it.';
    },
  };
}
