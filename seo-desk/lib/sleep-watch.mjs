// Notices when the Mac was asleep. A timer beats every BEAT_MS; timers do not run while the Mac
// sleeps, so on waking the next beat comes late. A gap longer than GAP_MS between two beats is
// recorded as a sleep.
//
// Why (5 December 2026): the Clarity pull and the index check failed on the same morning, each within
// seconds of the Mac waking from sleep (pmset log: index failed 10:40:45, woke 10:40:41; Clarity failed
// 13:52:58, woke 13:52:47). Both answered at once when asked again. The pull had started, the Mac slept
// mid-call, and the call ran out of time. The refresh engine asks sleptDuring() about a failed pull, so a
// pull the Mac's sleep cut short is tried again soon after waking instead of staying red for a day.
//
//   makeSleepWatch({now})   a watch with beat(), sleptDuring(fromMs, toMs) and sleeps()
//   startSleepWatch()       starts the desk's own watch (server start); returns a stop function
//   sleptDuring(from, to)   true when the desk's watch saw a sleep overlapping that time

export const BEAT_MS = 30 * 1000;
export const GAP_MS = 2 * 60 * 1000;
const KEEP = 50;
// The error a failed snapshot carries when the Mac's sleep cut its pull short (lib/refresh.mjs writes it,
// lib/week.mjs words the This Week line from it).
export const SLEEP_ERROR =
  'The Mac went to sleep during this pull, so it stopped. The desk tries again a few minutes after the Mac wakes.';

export function makeSleepWatch({ now = () => Date.now(), gapMs = GAP_MS } = {}) {
  let last = null;
  const gaps = [];
  return {
    beat() {
      const t = now();
      if (last !== null && t - last > gapMs) {
        gaps.push({ from: last, to: t });
        if (gaps.length > KEEP) gaps.shift();
      }
      last = t;
    },
    // A sleep that overlaps [fromMs, toMs]. A pull that began during a sleep counts too.
    sleptDuring(fromMs, toMs) {
      return gaps.some((g) => g.from < toMs && g.to > fromMs);
    },
    sleeps: () => gaps.map((g) => ({ ...g })),
  };
}

const desk = makeSleepWatch();

export function startSleepWatch({ beatMs = BEAT_MS } = {}) {
  desk.beat();
  const timer = setInterval(() => desk.beat(), beatMs);
  timer.unref();
  return () => clearInterval(timer);
}

export const sleptDuring = (fromMs, toMs) => desk.sleptDuring(fromMs, toMs);
