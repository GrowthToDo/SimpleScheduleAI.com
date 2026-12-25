// The Claude half of the monthly AI check: each question put to Claude five times, one at a time,
// saved as it goes. It runs on the founder's own Claude sign-in, like the Ask box, and shares its lock.
//
// What makes a run neutral: no memory, no instructions, no files, a plain system line, and an empty
// folder with a name that says nothing. The folder matters: Claude is told where it is running, and the
// desk's own folder name holds our name (found 2026-12-24). The one thing that cannot be turned off is
// the email address of the account, so Claude gets a search tool and nothing that opens an address: a
// hostile page has no way to send it anywhere.
//
// One switch the Ask box uses is left out here. With CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC on, Claude
// searches an older way that returned almost only our own pages: 55 of 59 pages found were ours, against
// 0 of 99 without it (six runs side by side, 2026-12-24). Ordinary users have it off.

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runClaude, askEnv, ASK_MODEL, LIMIT, SIGNED_OUT, NOT_STARTED } from './ask.mjs';
import { readClaudeStream } from './ai-audit-clean.mjs';
import { QUESTIONS, assistantOf, makeRun, failedRun } from './ai-audit.mjs';
import { loadRuns, saveRuns } from './ai-audit-store.mjs';
import { takeClaude, releaseClaude } from './claude-lock.mjs';

// "Before you answer": told to search only when it helps, Claude often answered from memory.
const SYSTEM = 'You are a helpful assistant. Search the web before you answer, and link to the pages you used.';
const TIMEOUT_MS = 180000;
const FAILS_IN_A_ROW = 3;
const UNREADABLE = 'Claude did not finish the answer, or did not search the web.';

const ARGS = [
  '-p',
  '--output-format',
  'stream-json',
  '--verbose',
  '--model',
  ASK_MODEL,
  '--tools',
  'WebSearch',
  '--allowedTools',
  'WebSearch',
  '--strict-mcp-config',
  '--mcp-config',
  '{"mcpServers":{}}',
  '--safe-mode',
  '--setting-sources',
  '',
  '--disable-slash-commands',
  '--no-session-persistence',
  '--permission-mode',
  'dontAsk',
  '--system-prompt',
  SYSTEM,
];

function auditEnv() {
  const env = askEnv();
  delete env.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC;
  return env;
}

const resultLine = (out) => {
  for (const row of String(out).split('\n').reverse()) {
    if (!row.includes('"result"')) continue;
    try {
      const e = JSON.parse(row);
      if (e?.type === 'result') return e;
    } catch {
      // not this line
    }
  }
  return null;
};

// One question to Claude -> the cleaned fields, or null when the answer cannot be used.
export async function askClaude(question, { signal = null, ...opts } = {}) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'q-'));
  try {
    const { out } = await runClaude(
      { system: SYSTEM, user: question },
      {
        cwd,
        env: auditEnv(),
        args: ARGS,
        resultOf: resultLine,
        keepOutput: true,
        timeoutMs: TIMEOUT_MS,
        signal,
        ...opts,
      }
    );
    return readClaudeStream(out);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

export const newId = () => crypto.randomBytes(6).toString('hex');

const isClaude = (r) => r.assistant === 'claude';
const finishedOf = (runs, key) => runs.filter((r) => isClaude(r) && r.questionId === key && r.status === 'ok').length;

// The questions still to ask this month: a full round of all ten before the second round, so a run
// that is stopped half way leaves every question with about the same number of answers.
export function leftToAsk(runs) {
  const per = assistantOf('claude').runs;
  const out = [];
  for (let round = 1; round <= per; round += 1)
    for (const q of QUESTIONS) if (finishedOf(runs, q.key) < round) out.push(q);
  return out;
}

const PAUSE = () => new Promise((r) => setTimeout(r, 1500));

// One run at a time. ask and wait are injected by the tests (no real Claude there).
export function makeRunner({ ask = askClaude, wait = PAUSE } = {}) {
  const idle = { running: false, month: null, total: 0, done: 0, failed: 0, question: null, stopped: null };
  let state = { ...idle };
  let abort = null;

  async function work(month, today, list) {
    let inARow = 0;
    for (const q of list) {
      // Between two answers the lock is free for a moment, so a question typed in the Ask box gets in.
      while (!abort.signal.aborted && !takeClaude()) await wait();
      if (abort.signal.aborted) break;
      state.question = q.text;
      let kept = null;
      let reason = UNREADABLE;
      try {
        kept = await ask(q.text, { signal: abort.signal });
      } catch (e) {
        reason = e?.askError ? e.message : UNREADABLE;
      } finally {
        releaseClaude();
      }
      if (abort.signal.aborted) break;
      // Not this answer's fault: nothing more will work until it is put right.
      if (!kept && [LIMIT, SIGNED_OUT, NOT_STARTED].includes(reason)) return reason;
      const base = { questionId: q.key, assistant: 'claude', today, id: newId() };
      const runs = loadRuns(month);
      if (kept) {
        runs.push(makeRun({ ...base, kept }));
        state.done += 1;
        inARow = 0;
      } else {
        runs.push(failedRun({ ...base, reason }));
        state.failed += 1;
        inARow += 1;
      }
      saveRuns(month, runs);
      if (inARow >= FAILS_IN_A_ROW) return `It failed three times in a row, so it stopped. The last reason: ${reason}`;
      await wait();
    }
    return abort.signal.aborted ? 'You stopped it.' : null;
  }

  return {
    status: () => ({ ...state }),
    start(month, today) {
      if (state.running) return false;
      // What failed last time is asked again now, so its old marks go.
      const runs = loadRuns(month).filter((r) => !(isClaude(r) && r.status === 'failed'));
      const list = leftToAsk(runs);
      if (list.length) saveRuns(month, runs);
      abort = new AbortController();
      state = { ...idle, running: true, month, total: list.length };
      work(month, today, list)
        .catch(() => 'The desk could not save an answer, so it stopped.')
        .then((stopped) => {
          state = { ...state, running: false, question: null, stopped };
        });
      return true;
    },
    stop() {
      if (state.running) abort.abort();
    },
  };
}
