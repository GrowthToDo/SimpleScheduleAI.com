<script>
  import { onMount } from 'svelte';

  let phase = $state('scanning'); // 'scanning' | 'checking' | 'done'
  let checkedCount = $state(0);

  const complianceRules = [
    'Required RN, LVN, CNA numbers per shift',
    'Charge nurse where the shift needs one',
    'Patient to RN ratio (default 2:1)',
    'Minimum rest between shifts (default 10h)',
    'No more than 5 days in a row',
    'ICU and ER need Level 2 or higher',
    'Level 1 outside ICU/ER needs a Level 5',
    'ICU and ER shifts have a Level 4+ RN',
    'No overlapping shifts',
    'Home unit or cross trained only',
    'Per diem only on offered dates',
    'No shift starting on approved leave',
    'On-call limits (1 a week, 1 weekend a month)',
    'No more than 60 hours in any 7 days',
  ];

  const fairnessGoals = [
    'Overtime and extra hours flagged',
    'Staff preferences checked',
    'Weekend limit (default 3 in 6 weeks)',
    'Weekends in a row (more than 2 flagged)',
    'Holidays above the average flagged',
    'Skill mix on each shift',
    'Floating kept low',
    'Charge qualified nurses spread out',
    'Weekend exempt staff as a last resort',
  ];

  const allRules = [...complianceRules, ...fairnessGoals];

  onMount(() => {
    const timers = [];

    function schedule(fn, delay) {
      const id = setTimeout(fn, delay);
      timers.push(id);
      return id;
    }

    function runLoop() {
      phase = 'scanning';
      checkedCount = 0;

      schedule(() => {
        phase = 'checking';
        for (let i = 0; i < allRules.length; i++) {
          const idx = i;
          schedule(() => {
            checkedCount = idx + 1;
          }, idx * 450);
        }
      }, 1500);

      schedule(() => {
        phase = 'done';
      }, 1500 + allRules.length * 450 + 300);

      schedule(runLoop, 1500 + allRules.length * 450 + 3300);
    }

    runLoop();

    return () => timers.forEach(clearTimeout);
  });
</script>

<div
  class="rounded-xl border border-gray-700 bg-slate-900 shadow-lg overflow-hidden font-mono text-sm min-h-[690px]"
  class:ring-2={phase === 'done'}
  class:ring-green-400={phase === 'done'}
>
  <!-- Top bar -->
  <div class="flex items-center justify-between border-b border-gray-700 px-4 py-3 bg-slate-800/60">
    <span class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
      Rule Check · 09:47:22 PM
    </span>
    <span class="text-[11px] font-bold {checkedCount === allRules.length ? 'text-green-400' : 'text-gray-400'}">
      {checkedCount} / {allRules.length}
    </span>
  </div>

  <div class="p-5">

    <!-- Scanning phase -->
    {#if phase === 'scanning'}
      <div class="flex items-center gap-3 py-6 justify-center">
        <span class="h-2 w-2 rounded-full bg-gray-500 animate-pulse"></span>
        <span class="text-gray-400 text-sm">Checking the rules...</span>
      </div>

    <!-- Checking / Done phase -->
    {:else}
      <!-- Compliance rules divider -->
      <p class="mb-2 text-[10px] font-semibold uppercase tracking-widest text-red-400">14 Safety Rules</p>

      <ul class="space-y-1 mb-4">
        {#each complianceRules as rule, i}
          {#if checkedCount > i}
            <li class="flex items-center gap-2 text-green-400 text-[11px]">
              <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-green-400"></span>
              <span>{rule}</span>
            </li>
          {/if}
        {/each}
      </ul>

      <!-- Fairness goals divider — only show once we reach them -->
      {#if checkedCount > complianceRules.length}
        <p class="mb-2 text-[10px] font-semibold uppercase tracking-widest text-blue-400">9 Fairness Rules</p>
        <ul class="space-y-1 mb-4">
          {#each fairnessGoals as goal, i}
            {#if checkedCount > complianceRules.length + i}
              <li class="flex items-center gap-2 text-green-400 text-[11px]">
                <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-green-400"></span>
                <span>{goal}</span>
              </li>
            {/if}
          {/each}
        </ul>
      {/if}

      <!-- Done banner -->
      {#if phase === 'done'}
        <div class="mt-2 rounded-lg bg-green-900/30 border border-green-700 px-4 py-3 text-center">
          <span class="text-green-400 font-semibold text-sm">23 / 23 rules checked. Ready for your review.</span>
        </div>
      {/if}
    {/if}

  </div>
</div>
