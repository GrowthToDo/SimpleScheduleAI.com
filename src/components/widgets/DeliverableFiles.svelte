<script>
  // /how-it-works: the files a hospital gets each cycle, opened one at a time. SERVICE mode.
  // The workbook is the app's real export; the summary and change log use the same schedule.
  import files from './tour/sample-files.json';
  import BoardSheet from './tour/BoardSheet.svelte';

  const FILES = [
    { name: 'Schedule PDF', use: 'Print it for the unit board.' },
    { name: 'Excel workbook', use: 'Three tabs: the grid, leave and callouts, and a list for each nurse.' },
    { name: 'Manager summary', use: 'What we did, what to know, and what you decide.' },
    { name: 'Change log', use: 'What changed and when, ready if a surveyor asks.' },
  ];
  const SHEETS = ['Schedule Grid', 'Leave & Callouts', 'Per-Staff List'];
  const SUMMARY = [
    {
      title: 'What we did',
      lines: [
        'Filled all 84 shifts. Every shift has a charge nurse.',
        'Kept 2 approved leaves: Owen Gallagher, Jul 6 to 19, and Vincent Alvarez, Jul 13 to 26.',
        'Used float nurses for 3 shifts and agency for 1, on Jul 10 and 17.',
      ],
    },
    {
      title: 'Good to know',
      lines: [
        'No safety rule is broken and nobody is in overtime.',
        '3 nurses work a Saturday or Sunday they asked to have off, 6 shifts in all. Keeping those days off would have pushed extra weekend work onto another nurse.',
      ],
    },
    {
      title: 'For you to decide',
      lines: ['A cheaper option saves $570 with the same coverage. Shannon Pruitt would get 132 hours, not 144.'],
    },
  ];
  const LOG = [
    ['Jun 29 to Aug 9', 'Schedule built', '168 nurse shifts, no open shift'],
    ['Jun 29 to Aug 9', 'Cost option offered', 'Shannon Pruitt: 132 hours, not 144'],
    ['Jul 8', 'Callout logged', 'Vincent Alvarez, sick'],
    ['Jul 8', 'Callout filled', 'Priya Nair assigned'],
    ['Jul 10 and 11', 'Swap approved', 'Leah Hartman and Shannon Pruitt'],
  ];
  let open = $state(0);
  let sheet = $state(0);
  let rows = $derived(sheet === 1 ? files.leave : files.staff);
  const focus =
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
</script>

<div class="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
  <ul class="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:content-start lg:gap-1">
    {#each FILES as f, i (f.name)}
      <li>
        <button
          type="button"
          aria-pressed={open === i}
          onclick={() => (open = i)}
          class={`flex h-full w-full flex-col items-stretch justify-start rounded-xl border px-4 py-3 text-left transition-colors duration-200 lg:py-4 ${focus} ${open === i ? 'border-hairline bg-white' : 'border-transparent hover:bg-white/60'}`}
        >
          <span class={`block font-heading text-lg font-semibold ${open === i ? 'text-primary' : ''}`}>{f.name}</span>
          <span class="mt-1 hidden text-sm leading-relaxed text-muted lg:block">{f.use}</span>
        </button>
      </li>
    {/each}
  </ul>

  <div
    class="min-w-0 overflow-hidden rounded-lg border border-hairline bg-white shadow-[0_14px_40px_-28px_rgb(26_35_50/0.35)] lg:min-h-[35rem]"
  >
    {#if open === 0}
      <BoardSheet />
    {:else if open === 1}
      <div class="flex h-full flex-col">
        <p class="border-b border-hairline px-4 py-3 text-sm font-semibold">July 2026 ICU-schedule.xlsx</p>
        <div class="flex-1 overflow-x-auto">
          <table class={`sheet w-full text-left text-sm ${sheet === 0 ? 'min-w-[38rem]' : 'min-w-[46rem]'}`}>
            <thead>
              <tr>
                <th></th>
                {#each sheet === 0 ? ['A', 'B', 'C', 'D'] : rows[0].map((_, i) => 'ABCDEFGHI'[i]) as c (c)}<th>{c}</th>{/each}
              </tr>
            </thead>
            <tbody>
              {#if sheet === 0}
                <tr class="font-semibold"><th>1</th><td>Date</td><td>Day</td><td>Day Shift</td><td>Night Shift</td></tr>
                {#each files.grid as r, i (r.date)}
                  <tr>
                    <th>{i + 2}</th><td class="whitespace-nowrap">{r.date}</td><td>{r.dow}</td>
                    {#each [r.day, r.night] as s, k (k)}
                      <td
                        >{s.names.map((n) => (n.charge ? '★ ' : '') + n.name).join(', ')}<span class="block text-muted"
                          >{s.coverage}</span
                        ></td
                      >
                    {/each}
                  </tr>
                {/each}
              {:else}
                {#each rows as r, i (i)}
                  <tr class={i === 0 ? 'font-semibold' : ''}>
                    <th>{i + 1}</th>{#each r as c, k (k)}<td class="whitespace-nowrap">{c}</td>{/each}
                  </tr>
                {/each}
              {/if}
            </tbody>
          </table>
        </div>
        <p class="px-4 py-3 text-sm text-muted">
          {['★ marks the charge nurse. RN 2/2 means 2 needed, 2 on. First week shown.', 'Callouts are added here as they happen.', 'First rows shown. Every nurse has a row for each shift.'][sheet]}
        </p>
        <div class="flex gap-1 overflow-x-auto border-t border-hairline bg-ink/5 px-2 pt-1.5">
          {#each SHEETS as s, i (s)}
            <button
              type="button"
              aria-pressed={sheet === i}
              onclick={() => (sheet = i)}
              class={`whitespace-nowrap rounded-t px-3 py-2 text-sm ${focus} ${sheet === i ? 'bg-white font-semibold text-primary' : 'text-muted hover:text-default'}`}
              >{s}</button
            >
          {/each}
        </div>
      </div>
    {:else if open === 2}
      <div class="p-5 sm:p-8">
        <div class="border-b-2 border-ink pb-3">
          <p class="font-heading text-xl font-semibold">Manager summary</p>
          <p class="mt-1 text-sm text-muted">ICU, Jun 29 to Aug 9, 2026</p>
        </div>
        {#each SUMMARY as part (part.title)}
          <p class="mt-6 font-semibold text-primary">{part.title}</p>
          <ul class="mt-2 max-w-2xl list-disc space-y-2 pl-5 marker:text-primary">
            {#each part.lines as line (line)}<li>{line}</li>{/each}
          </ul>
        {/each}
      </div>
    {:else}
      <div class="p-5 sm:p-8">
        <div class="border-b-2 border-ink pb-3">
          <p class="font-heading text-xl font-semibold">Change log</p>
          <p class="mt-1 text-sm text-muted">ICU, Jun 29 to Aug 9, 2026</p>
        </div>
        <table class="w-full text-left text-sm sm:text-base">
          <thead>
            <tr class="border-b border-[rgb(26_35_50/0.2)]">
              {#each ['Shift date', 'What changed', 'Details'] as h (h)}<th class="py-3 pr-3 font-semibold">{h}</th>{/each}
            </tr>
          </thead>
          <tbody>
            {#each LOG as r, i (i)}
              <tr class="border-b border-hairline align-top">
                <td class="py-3 pr-3 text-muted">{r[0]}</td><td class="py-3 pr-3 font-semibold">{r[1]}</td><td
                  class="py-3">{r[2]}</td
                >
              </tr>
            {/each}
          </tbody>
        </table>
        <p class="mt-4 text-sm text-muted">Each entry also records the date and time it was made.</p>
      </div>
    {/if}
  </div>
</div>
<p class="mt-4 text-muted lg:hidden">{FILES[open].use}</p>

<style>
  .sheet th,
  .sheet td {
    border: 1px solid rgb(26 35 50 / 0.12);
    padding: 0.5rem 0.75rem;
    vertical-align: top;
  }
  .sheet thead th,
  .sheet tbody th {
    background: rgb(26 35 50 / 0.04);
    padding: 0.35rem 0.5rem;
    text-align: center;
    font-weight: 400;
    color: var(--aw-color-text-muted);
  }
</style>
