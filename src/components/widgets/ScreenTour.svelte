<script>
  // /product: the rules, set once, then the three screens a manager uses for every schedule.
  // PRODUCT mode: the manager does the clicking.
  import { onMount } from 'svelte';
  import { createStepPlayer } from './tour/stepPlayer.svelte.js';
  import SampleMonth from './tour/SampleMonth.svelte';
  import RuleSetup from './tour/RuleSetup.svelte';
  import CalloutList from './tour/CalloutList.svelte';

  const SCREENS = [
    { title: 'Set your rules', text: 'Your limits, your staffing numbers and what matters most. We map them with you in a guided setup session. Come back only when a rule changes.' },
    { title: 'Build the draft', text: 'The app fills next month and checks it against your rules. The fair schedule is your draft.' },
    { title: 'Fill a callout', text: 'Up to 3 eligible nurses, ranked, with reasons. Nurses without overtime come first, agency last. You make the call.' },
    { title: 'Approve a swap', text: 'Two nurses agree on a swap from their phones. The app checks the safety rules, then you approve or deny it.' },
  ];
  const GROUPS = [
    { label: 'Once, at setup', from: 0, to: 1 },
    { label: 'For every schedule', from: 1, to: SCREENS.length },
  ];
  const player = createStepPlayer(SCREENS.length, 11);
  let root;
  onMount(() => player.mount(root));

  const SWAP_CHECKS = ['10 hours of rest, for both nurses', '60-hour limit, for both nurses', 'Charge and skill needs still met', 'Nobody on approved leave'];
  let t = $derived(player.t);
</script>

<div bind:this={root} class="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10">
  <div>
    {#each GROUPS as g (g.label)}
      <p class="mb-1 px-1 text-sm font-semibold text-muted lg:px-4 [&:not(:first-child)]:mt-5">{g.label}</p>
      <ul class="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-1">
        {#each SCREENS.slice(g.from, g.to) as s, k (s.title)}
          {@const i = g.from + k}
          {@const on = player.step === i}
          <li>
            <button
              type="button"
              aria-current={on ? 'step' : undefined}
              onclick={() => player.pick(i)}
              class={`relative flex h-full w-full flex-col items-stretch justify-start overflow-hidden rounded-xl border px-4 py-3 text-left transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${on ? 'border-hairline bg-white' : 'border-transparent hover:bg-white/60'}`}
            >
              <span class={`block font-heading text-lg font-semibold ${on ? 'text-primary' : ''}`}>{s.title}</span>
              <span class="mt-1 hidden text-sm leading-relaxed text-muted lg:block">{s.text}</span>
              {#if on && player.playing}
                <span class="time" style={`transform: scaleX(${Math.min(1, t / player.seconds)})`}></span>
              {/if}
            </button>
          </li>
        {/each}
      </ul>
    {/each}
    <p class="mt-4 text-muted lg:hidden">{SCREENS[player.step].text}</p>
    <button
      type="button"
      onclick={player.toggle}
      class="mt-4 rounded-full border border-hairline bg-white/60 px-4 py-2 text-sm font-medium hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >{player.playing ? 'Pause' : player.atEnd ? 'Play again' : 'Play all four'}</button
    >
  </div>

  <div
    class="min-w-0 overflow-hidden rounded-2xl border border-hairline bg-white shadow-[0_14px_40px_-28px_rgb(26_35_50/0.35)] lg:flex lg:min-h-[36rem] lg:flex-col lg:justify-center"
  >
    {#if player.step === 0}
      <div class="p-4 sm:p-8 lg:p-10"><RuleSetup {t} /></div>
    {:else if player.step === 1}
      <SampleMonth {t} />
      <div class="mx-4 mb-4 grid gap-3 text-sm sm:mx-6 sm:mb-6 sm:grid-cols-2">
        <p class={`rounded-lg bg-ink/5 px-4 py-3 transition-opacity duration-500 ${t >= 5.6 ? 'opacity-100' : 'opacity-0'}`}>
          <strong>Checked against your rules.</strong> No safety rule broken. 16 fairness notes to read, such as a weekend
          day off that could not be kept.
        </p>
        <p class={`rounded-lg bg-ink/5 px-4 py-3 transition-opacity duration-500 ${t >= 7.4 ? 'opacity-100' : 'opacity-0'}`}>
          <strong>Also available: Cost option.</strong> $570 less over six weeks, every shift still covered. Shannon Pruitt
          would get 132 hours, not 144.
        </p>
      </div>
    {:else if player.step === 2}
      <div class="p-4 sm:p-8 lg:p-10"><CalloutList {t} /></div>
    {:else}
      <div class="p-4 sm:p-8 lg:p-10">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <p class="font-heading text-xl font-semibold">Swap request</p>
          <span
            class={`rounded-full px-3 py-1 text-sm font-semibold ${t >= 7.5 ? 'approved text-primary' : 'bg-amber-50 text-amber-800'}`}
            >{t >= 7.5 ? 'Approved' : 'Waiting for you'}</span
          >
        </div>
        <div class="mt-5 grid gap-4 sm:grid-cols-2">
          <div class={`rounded-xl border border-hairline p-4 transition-opacity duration-500 ${t >= 0.6 ? '' : 'opacity-0'}`}>
            <p class="font-semibold">Leah Hartman, RN</p>
            <p class="mt-1 text-muted">Gives up Fri, Jul 10, day</p>
            <p class="text-muted">Takes Sat, Jul 11, day</p>
            <p class="mt-3 text-sm font-semibold text-primary">Asked from a phone</p>
          </div>
          <div class={`rounded-xl border border-hairline p-4 transition-opacity duration-500 ${t >= 2 ? '' : 'opacity-0'}`}>
            <p class="font-semibold">Shannon Pruitt, RN</p>
            <p class="mt-1 text-muted">Gives up Sat, Jul 11, day</p>
            <p class="text-muted">Takes Fri, Jul 10, day</p>
            <p class="mt-3 text-sm font-semibold text-primary">Said yes</p>
          </div>
        </div>
        <ul class="mt-6 grid gap-2.5 sm:grid-cols-2">
          {#each SWAP_CHECKS as c, i (c)}
            {@const on = t >= 3.4 + i * 0.6}
            <li class={`flex items-center gap-3 transition-opacity duration-300 ${on ? '' : 'opacity-0'}`}>
              <span class="h-2 w-2 shrink-0 rounded-full bg-primary"></span>{c}
            </li>
          {/each}
        </ul>
        <div class="mt-7 flex gap-3" aria-hidden="true">
          <span class={`rounded-md px-5 py-2 font-semibold text-white ${t >= 7.5 ? 'bg-primary' : 'bg-ink'}`}
            >{t >= 7.5 ? 'Approved' : 'Approve'}</span
          >
          {#if t < 7.5}<span class="rounded-md border border-hairline px-5 py-2 font-semibold text-muted">Deny</span>{/if}
        </div>
        <p class={`mt-5 text-muted transition-opacity duration-500 ${t >= 8.2 ? '' : 'opacity-0'}`}>
          Both shifts moved on the schedule, and the swap is in the change log.
        </p>
      </div>
    {/if}
  </div>
</div>

<style>
  .time {
    position: absolute;
    inset: auto 0 0 0;
    height: 3px;
    background: var(--aw-color-primary);
    transform-origin: left;
    transition: transform 0.2s linear;
  }
  .approved {
    background: rgb(45 90 74 / 0.12);
  }
</style>
