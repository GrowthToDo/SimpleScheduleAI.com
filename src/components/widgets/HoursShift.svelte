<script>
  // Hours per nurse, last week and next week: the same total, first carried by a
  // few nurses, then shared. Sample names and hours, labeled as such.
  // Runs once when it scrolls into view; the two buttons replay either week.
  // Without JavaScript, or with reduced motion, it shows next week and stays still.
  import { onMount } from 'svelte';
  import { Tween } from 'svelte/motion';
  import { cubicInOut } from 'svelte/easing';

  const NURSES = [
    { name: 'Alicia R.', last: 60, next: 36 },
    { name: 'Grace O.', last: 48, next: 36 },
    { name: 'James C.', last: 36, next: 36 },
    { name: 'Maria S.', last: 24, next: 36 },
    { name: 'Sarah M.', last: 60, next: 36 },
    { name: 'Tom B.', last: 24, next: 36 },
    { name: 'Sofia L.', last: 12, next: 36 },
    { name: 'Olivia P.', last: 12, next: 24 },
  ];
  const TOTAL = NURSES.reduce((sum, n) => sum + n.next, 0);
  const MAX = 60;
  const OVERTIME = 40;
  const HOLD_MS = 2600;
  const MOVE_MS = 1800;

  const shared = new Tween(1, { duration: MOVE_MS, easing: cubicInOut });
  let week = $state('next');
  let reduced = false;
  let timer;
  let root;

  const hours = (n) => n.last + (n.next - n.last) * shared.current;

  function show(which) {
    clearTimeout(timer);
    week = which;
    shared.set(which === 'next' ? 1 : 0, { duration: reduced ? 0 : MOVE_MS });
  }

  onMount(() => {
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        week = 'last';
        shared.set(0, { duration: 0 });
        timer = setTimeout(() => show('next'), HOLD_MS);
      },
      { threshold: 0.5 }
    );
    io.observe(root);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  });
</script>

<figure
  bind:this={root}
  class="rounded-2xl border border-hairline bg-white p-5 shadow-[0_14px_40px_-28px_rgb(26_35_50/0.35)] sm:p-6"
>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h3 class="font-heading text-xl font-semibold">Hours per nurse</h3>
    <div class="flex rounded-lg border border-hairline p-1 text-sm" role="group" aria-label="Choose a week">
      {#each [['last', 'Last week'], ['next', 'Next week']] as [key, label] (key)}
        <button
          type="button"
          class={`rounded-md px-3 py-1.5 font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${week === key ? 'bg-ink text-ivory' : 'text-muted hover:text-default'}`}
          aria-pressed={week === key}
          onclick={() => show(key)}>{label}</button
        >
      {/each}
    </div>
  </div>

  <ul class="mt-5 space-y-3">
    {#each NURSES as n (n.name)}
      {@const h = hours(n)}
      <li class="grid grid-cols-[5.25rem_1fr_2rem] items-center gap-3 text-sm sm:text-base">
        <span class="font-medium">{n.name}</span>
        <span class="relative h-4 overflow-hidden rounded bg-ink/5" aria-hidden="true">
          <span
            class={`block h-full origin-left rounded transition-colors duration-300 ${h > OVERTIME ? 'bg-amber-700' : 'bg-primary'}`}
            style={`transform: scaleX(${h / MAX})`}
          ></span>
          <span class="absolute inset-y-0 w-0.5 bg-ink/50" style={`left: ${(OVERTIME / MAX) * 100}%`}></span>
        </span>
        <span class={`text-right font-semibold tabular-nums ${h > OVERTIME ? 'text-amber-700' : ''}`}>{Math.round(h)}</span>
      </li>
    {/each}
  </ul>

  <p class="mt-5 min-h-[3rem] font-medium sm:min-h-0" aria-live="polite">
    {week === 'last' ? 'Three nurses are in overtime, past 40 hours.' : 'Nobody is in overtime.'}
  </p>
  <figcaption class="mt-1 text-sm text-muted">
    The line marks 40 hours, where overtime starts. The same {TOTAL} hours both weeks, shared differently. Sample names
    and hours.
  </figcaption>
</figure>
