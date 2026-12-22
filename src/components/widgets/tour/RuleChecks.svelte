<script>
  // The rules a nurse manager asks about first, from the app's 23, ticked off in order.
  let { t = 99 } = $props();

  const GROUPS = [
    {
      title: 'Safety',
      total: 14,
      from: 0.6,
      rules: [
        '10-hour rest between shifts',
        'No more than 60 hours in 7 days',
        'No 6th day in a row',
        'Enough RNs, LVNs and CNAs',
        'Charge nurse where one is needed',
        'Approved leave stays off',
        'Per diem only on offered days',
      ],
    },
    {
      title: 'Fairness',
      total: 9,
      from: 3.2,
      rules: [
        'Overtime flagged past 40 hours',
        'Weekends shared, with a limit',
        'Weekend runs kept short',
        'Holidays shared across the year',
        'Preferred days and shifts',
        'Mix of experience on each shift',
      ],
    },
  ];
</script>

<div class="grid gap-x-8 gap-y-6 sm:grid-cols-2">
  {#each GROUPS as g (g.title)}
    <div>
      <p class="flex items-baseline justify-between border-b border-hairline pb-2">
        <span class="font-heading text-lg font-semibold">{g.title}</span>
        <span class="text-sm font-semibold text-primary">{g.total} rules</span>
      </p>
      <ul class="mt-4 space-y-3">
        {#each g.rules as rule, i (rule)}
          {@const on = t >= g.from + i * 0.35}
          <li class={`flex items-center gap-3 transition-colors duration-300 ${on ? '' : 'text-muted'}`}>
            <span
              class={`grid h-5 w-5 shrink-0 place-items-center rounded transition-colors duration-300 ${on ? 'bg-primary text-white' : 'bg-ink/5 text-transparent'}`}
              aria-hidden="true"
              ><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2"
                ><path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"></path></svg
              ></span
            >{rule}
          </li>
        {/each}
        <li class="pl-8 text-muted">and {g.total - g.rules.length} more</li>
      </ul>
    </div>
  {/each}
</div>
