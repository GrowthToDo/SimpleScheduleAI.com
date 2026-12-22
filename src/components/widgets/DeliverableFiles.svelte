<script>
  // /how-it-works: the files a hospital gets each cycle, opened one at a time. SERVICE mode.
  // The workbook is the app's real export; the summary and change log use the same schedule.
  import FilePanel from './tour/FilePanel.svelte';

  const FILES = [
    { name: 'Schedule PDF', use: 'Print it for the unit board.' },
    { name: 'Excel workbook', use: 'Three tabs: the grid, leave and callouts, and a list for each nurse.' },
    { name: 'Manager summary', use: 'What we did, what to know, and what you decide.' },
    { name: 'Change log', use: 'What changed and when, ready if a surveyor asks.' },
  ];
  let open = $state(0);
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
    <FilePanel {open} />
  </div>
</div>
<p class="mt-4 text-muted lg:hidden">{FILES[open].use}</p>
