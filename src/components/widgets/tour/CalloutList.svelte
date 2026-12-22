<script>
  // One callout on the sample roster, ranked by the app (release 1.28.0). `action` is the
  // button's word before and after the pick, because who presses it differs by page.
  // `compact` drops the heading and the "can't work" list, for use as a small picture.
  let { t = 99, action = ['Assign', 'Assigned'], doneAt = 6.5, compact = false } = $props();

  const CAN = [
    { name: 'Priya Nair', why: 'Charge qualified, 24 h this week', tag: 'No overtime', tone: 'good' },
    { name: 'Andre Castillo', why: 'Charge qualified, 36 h this week', tag: 'Would be overtime', tone: 'warn' },
    { name: 'Yvonne Marsh', why: 'Agency, charge qualified', tag: 'Last resort', tone: 'quiet' },
  ];
  const CANNOT = [
    ['Tiffany Ross', 'Not charge qualified'],
    ['Owen Gallagher', 'On approved leave'],
    ['Naomi Whitaker', 'Not charge qualified'],
  ];
  let done = $derived(t >= doneAt);
</script>

{#if !compact}
  <div>
    <p class="font-heading text-xl font-semibold">Who to call first</p>
    <p class="mt-1 text-sm text-muted">Vincent Alvarez called out of Wed, Jul 8, day shift. That shift needs a charge nurse.</p>
  </div>
{/if}
<ol class="divide-y divide-[rgb(26_35_50/0.12)] border-y border-hairline" class:mt-4={!compact}>
  {#each CAN as n, i (n.name)}
    {@const picked = i === 0 && done}
    <li
      class={`flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-3 transition duration-500 ${t >= 0.8 + i * 1 ? 'opacity-100' : 'opacity-0'} ${picked ? 'picked' : ''}`}
    >
      <span
        class={`grid h-7 w-7 shrink-0 place-items-center rounded-md text-sm font-bold ${i === 0 ? 'bg-primary text-white' : 'bg-ink/10'}`}
        >{i + 1}</span
      >
      <span class="min-w-[9rem] flex-1">
        <span class="block font-semibold">{n.name}</span>
        <span class="block text-sm text-muted">{n.why}</span>
      </span>
      <span class={`tag ${n.tone}`}>{n.tag}</span>
      <span
        class={`w-24 rounded-md py-1.5 text-center text-sm font-semibold text-white transition-colors duration-300 ${picked ? 'bg-primary' : 'bg-ink'}`}
        >{picked ? action[1] : action[0]}</span
      >
    </li>
  {/each}
</ol>
{#if !compact}
<div class={`mt-4 rounded-lg bg-ink/5 px-4 py-3 transition-opacity duration-500 ${t >= 4.2 ? 'opacity-100' : 'opacity-0'}`}>
  <p class="text-sm font-semibold">Can't work this shift</p>
  <ul class="mt-1.5 grid gap-1 text-sm">
    {#each CANNOT as [name, why] (name)}
      <li class="flex flex-wrap gap-x-3"><span class="w-32 text-muted">{name}</span><span class="text-red-700">{why}</span></li>
    {/each}
  </ul>
</div>
{/if}

<style>
  .picked {
    background: rgb(45 90 74 / 0.1);
  }
  .tag {
    border-radius: 9999px;
    padding: 0.2rem 0.7rem;
    font-size: 0.875rem;
    font-weight: 600;
  }
  .good {
    background: rgb(45 90 74 / 0.12);
    color: var(--aw-color-primary);
  }
  .warn {
    background: rgb(180 83 9 / 0.12);
    color: rgb(146 64 14);
  }
  .quiet {
    background: rgb(26 35 50 / 0.07);
    color: var(--aw-color-text-muted);
  }
</style>
