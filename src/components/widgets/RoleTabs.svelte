<script>
  // Home page: what changes for each person. SERVICE mode. The pictures use the app's own
  // output on the sample ICU (tour/sample-month.json); the hours chart carries its own label.
  import HoursShift from './HoursShift.svelte';
  import month from './tour/sample-month.json';

  const ROLES = [
    {
      tab: 'Nurse manager',
      title: 'You can answer "why me again?"',
      points: [
        'Weekends, nights and holidays are counted for every nurse.',
        'You see who is close to overtime before you approve.',
        'A callout gives you up to 3 names to call, not the whole roster.',
      ],
    },
    {
      tab: 'CEO or administrator',
      title: 'You see the cost before anyone works the shift',
      points: [
        'An estimated labor cost comes with the schedule.',
        'A cheaper option is included when it saves at least $50 and covers just as much.',
        'The change log is ready if a surveyor asks what changed.',
      ],
    },
    {
      tab: 'Your nurses',
      title: 'They can plan their lives around it',
      points: [
        'Approved leave stays off the schedule.',
        'Weekends have a limit: 3 in 6 weeks, unless your unit sets another.',
        'With the service, they have nothing to install and no login to remember.',
      ],
    },
  ];
  const nurse = month.rows.find((r) => r.name === 'Owen Gallagher');
  const WEEKS = ['Jun 29', 'Jul 6', 'Jul 13', 'Jul 20'];
  const LABEL = { D: 'Day', N: 'Night', L: 'Leave', '.': '' };
  let open = $state(0);
  let tabs = [];

  function onkeydown(e) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    open = (open + step + ROLES.length) % ROLES.length;
    tabs[open]?.focus();
  }
</script>

<div role="tablist" aria-label="Choose a role" class="flex flex-wrap gap-2">
  {#each ROLES as r, i (r.tab)}
    <button
      bind:this={tabs[i]}
      type="button"
      role="tab"
      id={`role-tab-${i}`}
      aria-selected={open === i}
      aria-controls={`role-panel-${i}`}
      tabindex={open === i ? 0 : -1}
      onclick={() => (open = i)}
      {onkeydown}
      class={`rounded-full border px-5 py-2.5 font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${open === i ? 'border-ink bg-ink text-ivory' : 'border-hairline bg-white/60 hover:bg-white'}`}
      >{r.tab}</button
    >
  {/each}
</div>

{#each ROLES as r, i (r.tab)}
  <div
    role="tabpanel"
    id={`role-panel-${i}`}
    aria-labelledby={`role-tab-${i}`}
    hidden={open !== i}
    class={open === i ? 'mt-8 grid gap-10 lg:min-h-[31rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-16' : ''}
  >
    <div>
      <h3 class="font-heading text-2xl font-semibold leading-snug">{r.title}</h3>
      <ul class="mt-5 divide-y divide-[rgb(26_35_50/0.12)] border-y border-[rgb(26_35_50/0.12)]">
        {#each r.points as p (p)}<li class="py-3.5 text-lg leading-relaxed">{p}</li>{/each}
      </ul>
    </div>

    {#if i === 0}
      <HoursShift />
    {:else if i === 1}
      <div class="card">
        <p class="font-heading text-xl font-semibold">Two ways to cover the same six weeks</p>
        <div class="mt-5 rounded-xl border-2 border-primary p-4">
          <p class="font-semibold text-primary">Your draft: the fair schedule</p>
          <p class="mt-1">All 84 shifts filled and nobody in overtime. Float nurses cover 3 shifts, agency covers 1.</p>
        </div>
        <div class="mt-3 rounded-xl border border-hairline p-4">
          <p class="flex flex-wrap items-baseline justify-between gap-2">
            <span class="font-semibold">Cost option</span><span class="font-heading text-2xl font-semibold">$570 less</span>
          </p>
          <p class="mt-1">All 84 shifts still filled. Shannon Pruitt would get 132 hours, not 144.</p>
        </div>
        <p class="mt-4 text-sm text-muted">You choose. Sample unit, names and costs.</p>
      </div>
    {:else}
      <div class="card">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <p class="font-heading text-xl font-semibold">{nurse.name}, RN</p>
          <p class="text-sm font-semibold text-primary">Two weeks of leave, kept</p>
        </div>
        <table class="mt-4 w-full table-fixed border-separate border-spacing-1 text-center text-[10px] sm:text-sm">
          <thead>
            <tr>
              <th class="w-9 text-left font-medium text-muted sm:w-16"><span class="hidden sm:inline">Week of</span></th>
              {#each ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as d (d)}<th class="font-medium text-muted">{d}</th>{/each}
            </tr>
          </thead>
          <tbody>
            {#each WEEKS as w, k (w)}
              <tr>
                <th class="whitespace-nowrap text-left font-medium">{w}</th>
                {#each nurse.days.slice(k * 7, k * 7 + 7) as d, j (j)}
                  <td class={`shift ${d === '.' ? '' : d}`}>{LABEL[d]}</td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
        <p class="mt-4 text-sm text-muted">Four weeks from the sample schedule. One weekend worked.</p>
      </div>
    {/if}
  </div>
{/each}

<style>
  .card {
    border: 1px solid rgb(26 35 50 / 0.12);
    border-radius: 1rem;
    background: #fff;
    padding: 1rem;
    box-shadow: 0 14px 40px -28px rgb(26 35 50 / 0.35);
  }
  @media (min-width: 640px) {
    .card {
      padding: 1.5rem;
    }
  }
  .shift {
    height: 2.75rem;
    border-radius: 6px;
    background: rgb(26 35 50 / 0.05);
    font-weight: 600;
  }
  .D {
    background: var(--aw-color-primary);
    color: #fff;
  }
  .N {
    background: rgb(var(--aw-rgb-ink));
    color: #fff;
  }
  .L {
    background: rgb(180 83 9 / 0.14);
    color: rgb(146 64 14);
  }
</style>
