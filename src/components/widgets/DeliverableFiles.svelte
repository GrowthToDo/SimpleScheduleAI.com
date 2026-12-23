<script>
  // /how-it-works: the files a hospital gets each cycle, opened one at a time. SERVICE mode.
  // The workbook is the app's real export; the summary and change log use the same schedule.
  import FilePanel from './tour/FilePanel.svelte';
  import { FULL, OPEN } from './tour/sample-downloads.js';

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
<div class="mx-auto mt-8 max-w-3xl space-y-2 text-center text-muted">
  <p>
    <a href={FULL.zip} download class={`rounded font-semibold text-primary underline underline-offset-4 ${focus}`}
      >Download the sample pack</a
    >
    (zip), or one file:
    {#each FULL.files as f, i (f.href)}<a
        href={f.href}
        download
        class={`rounded text-primary underline underline-offset-4 ${focus}`}>{f.name}</a
      >{i < FULL.files.length - 1 ? ', ' : ''}
    {/each}
    (PDF, or <a href={FULL.csv} download class={`rounded text-primary underline underline-offset-4 ${focus}`}>CSV</a>).
  </p>
  <p>
    Not every month fills. In this sample, one night has no charge nurse, and the manager summary says which shift,
    why, and what you decide:
    <a href={OPEN.zip} download class={`rounded font-semibold text-primary underline underline-offset-4 ${focus}`}
      >download that pack</a
    >
    (zip), or read
    <a href={OPEN.files[2].href} class={`rounded text-primary underline underline-offset-4 ${focus}`}
      >its manager summary</a
    >.
  </p>
</div>
