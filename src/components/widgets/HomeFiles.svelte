<script>
  // Home page: the four files that arrive each cycle, shown one after another (founder
  // 2026-12-22: 3 to 4 seconds each). It waits while the pointer or focus is on the file, and
  // stops when a visitor picks one or presses Pause. With reduced motion it holds still.
  import { onMount } from 'svelte';
  import FilePanel from './tour/FilePanel.svelte';
  import { createStepPlayer } from './tour/stepPlayer.svelte.js';

  let { title } = $props();

  const FILES = [
    { name: 'Schedule PDF', use: 'Print it for the unit board.' },
    { name: 'Excel workbook', use: "The grid, leave and callouts, and each nurse's shifts." },
    { name: 'Manager summary', use: 'What we did, what to know and what you decide.' },
    { name: 'Change log', use: 'What changed and when, if a surveyor asks.' },
  ];
  const player = createStepPlayer(FILES.length, 4, { loop: true });
  const focus =
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
  let panel;
  onMount(() => player.mount(panel));
</script>

<div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-center lg:gap-14">
  <div>
    <h2 class="font-heading text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{title}</h2>
    <ul class="mt-8 grid grid-cols-2 gap-2 lg:grid-cols-1">
      {#each FILES as f, i (f.name)}
        <li>
          <button
            type="button"
            aria-pressed={player.step === i}
            onclick={() => player.pick(i)}
            class={`h-full w-full rounded-xl border px-4 py-3 text-left transition-colors duration-200 lg:py-4 ${focus} ${player.step === i ? 'border-hairline bg-white' : 'border-transparent hover:bg-white/60'}`}
          >
            <span class={`block font-heading text-lg font-semibold ${player.step === i ? 'text-primary' : ''}`}>{f.name}</span>
            <span class="mt-1 hidden text-muted lg:block">{f.use}</span>
          </button>
        </li>
      {/each}
    </ul>
  </div>

  <div>
    <!-- All four sit in one grid cell, so the page never changes height as they swap. -->
    <div
      bind:this={panel}
      role="group"
      aria-label="Sample files"
      onpointerenter={(e) => e.pointerType === 'mouse' && player.hold(true)}
      onpointerleave={() => player.hold(false)}
      onfocusin={() => player.hold(true)}
      onfocusout={() => player.hold(false)}
      class="grid overflow-hidden rounded-lg border border-hairline bg-white shadow-[0_14px_40px_-28px_rgb(26_35_50/0.35)]"
    >
      {#each FILES as f, i (f.name)}
        <div
          class={`file min-w-0 ${player.step === i ? 'opacity-100' : 'invisible opacity-0'}`}
          aria-hidden={player.step !== i}
        >
          <FilePanel open={i} />
        </div>
      {/each}
    </div>
    <div class="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-sm text-muted">
      <p>
        {FILES[player.step].name} for a sample unit.
        <a href="/how-it-works#files" class="font-semibold text-primary underline underline-offset-4">Open all four files</a>
      </p>
      <button type="button" onclick={player.toggle} class={`rounded font-semibold text-primary underline underline-offset-4 ${focus}`}
        >{player.playing ? 'Pause' : 'Play'}</button
      >
    </div>
  </div>
</div>

<style>
  .file {
    grid-area: 1 / 1;
    transition:
      opacity 0.35s ease-out,
      visibility 0.35s;
  }
  @media (prefers-reduced-motion: reduce) {
    .file {
      transition: none;
    }
  }
</style>
