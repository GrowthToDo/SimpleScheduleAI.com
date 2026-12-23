/* global $state */
// Steps through a set of screens. `t` is the seconds spent on the current screen, so a
// screen can reveal its parts in order. It starts when the visitor reaches it, runs once,
// waits while it is off screen, and stops when a visitor picks a step. Without JavaScript,
// or with reduced motion, every screen simply shows its finished state.
// `loop` starts again after the last screen; `hold(true)` waits, e.g. while the pointer is on it.
// With reduced motion, Play still moves one finished screen at a time, every `seconds`; it used
// to skip a screen every tick, because a finished screen counts as done at once.
const TICK_MS = 200;
const DONE = 99;

export function createStepPlayer(count, seconds, { loop = false } = {}) {
  let step = $state(0);
  let t = $state(DONE);
  let playing = $state(false);
  let still = true;
  let visible = false;
  let started = false;
  let held = false;
  let waited = 0; // reduced motion only: seconds shown on the current finished screen

  const goTo = (i) => {
    step = i;
    t = still ? DONE : 0;
    waited = 0;
  };

  return {
    get step() {
      return step;
    },
    get t() {
      return t;
    },
    get playing() {
      return playing;
    },
    get atEnd() {
      return step === count - 1 && t >= seconds;
    },
    seconds,
    hold(on) {
      held = on;
    },
    pick(i) {
      playing = false;
      goTo(i);
    },
    toggle() {
      if (playing) {
        playing = false;
        return;
      }
      if (step === count - 1 && t >= seconds) goTo(0);
      else if (t >= seconds) goTo(step + 1);
      playing = true;
    },
    mount(node) {
      still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          if (visible && !started && !still) {
            started = true;
            goTo(0);
            playing = true;
          }
        },
        { threshold: 0.3 }
      );
      io.observe(node);
      const timer = setInterval(() => {
        if (!visible || held || (still && !playing)) return;
        if (still && waited < seconds) waited = Math.round((waited + TICK_MS / 1000) * 10) / 10;
        else if (t < seconds) t = Math.round((t + TICK_MS / 1000) * 10) / 10;
        else if (playing) {
          if (step < count - 1) goTo(step + 1);
          else if (loop) goTo(0);
          else playing = false;
        }
      }, TICK_MS);
      return () => {
        io.disconnect();
        clearInterval(timer);
      };
    },
  };
}
