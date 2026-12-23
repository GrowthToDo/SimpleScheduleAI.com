<script>
  // /how-it-works: one week of the service, told once. SERVICE mode: the AI builds, our
  // scheduling team checks, the manager approves. Sample ICU, sample names.
  import { onMount } from 'svelte';
  import { createStepPlayer } from './tour/stepPlayer.svelte.js';
  import SampleMonth from './tour/SampleMonth.svelte';
  import RuleChecks from './tour/RuleChecks.svelte';
  import CalloutList from './tour/CalloutList.svelte';

  const STEPS = [
    {
      title: 'You send what changed',
      text: 'It takes 10 to 15 minutes: leave, per diem days, anything unusual. Excel is fine, and your staff install nothing.',
    },
    {
      title: 'Our AI builds it',
      text: "It fills your 12-hour day and night shifts. Weekends, holidays and extra shifts are shared across your whole team, not loaded onto the same few nurses.",
    },
    {
      title: 'Our team checks it',
      text: 'Your rules are set once, at setup. Every draft is checked against all 23, then read by a person.',
    },
    {
      title: 'You approve it',
      text: 'It reaches you on Thursday at 3pm, ready to post. Nothing is final until you sign off.',
    },
    {
      title: 'A callout gets covered',
      text: 'Log it with us. You get up to 3 eligible nurses with reasons, and you choose who to call.',
    },
  ];
  const SETUP = [
    'Your Excel roster: roles, skill levels, home units',
    'RN, LVN and CNA numbers for each census level',
    'Charge nurse needs and weekend limits',
  ];
  const FILES = [
    ['Schedule PDF', 'for the unit board'],
    ['Manager summary', 'with anything flagged for you'],
    ['Excel file', 'for your records'],
  ];
  const player = createStepPlayer(STEPS.length, 11);
  let root;
  onMount(() => player.mount(root));
  let t = $derived(player.t);
  const fade = (from) => `transition-opacity duration-500 ${t >= from ? 'opacity-100' : 'opacity-0'}`;
</script>

<div bind:this={root}>
  <ol class="grid grid-cols-5 gap-2 lg:gap-5">
    {#each STEPS as s, i (s.title)}
      {@const on = player.step === i}
      <li>
        <button
          type="button"
          aria-current={on ? 'step' : undefined}
          aria-label={`Step ${i + 1}: ${s.title}`}
          onclick={() => player.pick(i)}
          class="group flex h-full w-full flex-col items-stretch justify-start rounded text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <span class="block h-1 overflow-hidden rounded-full bg-ink/10">
            <span
              class="block h-full origin-left bg-primary"
              style={`transform: scaleX(${i < player.step ? 1 : on ? (player.playing ? Math.min(1, t / player.seconds) : 1) : 0})`}
            ></span>
          </span>
          <span
            class={`mt-3 block font-heading text-lg font-semibold leading-snug ${on ? 'text-primary' : 'group-hover:text-primary'}`}
            ><span class="tabular-nums">{i + 1}</span><span class="hidden lg:inline">. {s.title}</span></span
          >
          <span class="mt-2 hidden text-sm leading-relaxed text-muted lg:block">{s.text}</span>
        </button>
      </li>
    {/each}
  </ol>
  <div class="mt-3 min-h-[8.5rem] sm:min-h-[6rem] lg:hidden">
    <p class="font-heading text-xl font-semibold">{STEPS[player.step].title}</p>
    <p class="mt-1 text-muted">{STEPS[player.step].text}</p>
  </div>

  <div
    class="mx-auto mt-4 max-w-5xl overflow-hidden rounded-2xl border border-hairline bg-white shadow-[0_14px_40px_-28px_rgb(26_35_50/0.35)] lg:mt-8 lg:flex lg:min-h-[34rem] lg:flex-col lg:justify-center"
  >
    {#if player.step === 0}
      <div class="grid gap-8 p-5 sm:p-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <div class="rounded-xl border border-hairline p-5">
          <p class="text-sm text-muted">To: your SimpleScheduleAI scheduling team</p>
          <p class="mt-1 border-b border-hairline pb-3 font-semibold">ICU changes for next month</p>
          <div class="mt-4 space-y-3">
            <p class={fade(0.8)}>Two leaves approved:</p>
            <p class={`rounded-lg bg-ink/5 px-4 py-2.5 ${fade(1.8)}`}><strong>Owen Gallagher</strong>, Jul 6 to 19</p>
            <p class={`rounded-lg bg-ink/5 px-4 py-2.5 ${fade(2.8)}`}><strong>Vincent Alvarez</strong>, Jul 13 to 26</p>
            <p class={fade(4)}>Per diem days are in the attached sheet. Nothing else changed.</p>
            <p class={`inline-block rounded-lg border border-hairline px-4 py-2 text-sm font-semibold text-primary ${fade(5)}`}>
              per-diem-days.xlsx
            </p>
          </div>
        </div>
        <div>
          <p class="font-heading text-xl font-semibold">Sent once, at setup</p>
          <ul class="mt-4 divide-y divide-[rgb(26_35_50/0.12)] border-y border-hairline">
            {#each SETUP as s (s)}<li class="py-3">{s}</li>{/each}
          </ul>
          <p class="mt-4 text-muted">After that, you only tell us what changed.</p>
        </div>
      </div>
    {:else if player.step === 1}
      <SampleMonth {t} title="Next month, ICU" />
    {:else if player.step === 2}
      <div class="p-5 sm:p-8">
        <RuleChecks {t} />
        <div class={`mt-7 rounded-xl border-2 border-primary px-5 py-4 ${fade(6)}`}>
          <p class="font-semibold text-primary">Read by our scheduling team</p>
          <p class="mt-1">
            Both leaves are respected and no shift is open. Float and agency nurses fill four shifts, on Jul 10
            and 17. Three nurses work a weekend day they asked to have off.
          </p>
        </div>
      </div>
    {:else if player.step === 3}
      <div class="mx-auto w-full max-w-3xl p-5 sm:p-8">
        <div class="rounded-xl border border-hairline p-5">
          <p class="flex flex-wrap justify-between gap-2 text-sm text-muted">
            <span>From: your SimpleScheduleAI scheduling team</span><span class="font-semibold text-default"
              >Thursday, 3:00 PM</span
            >
          </p>
          <p class="mt-1 border-b border-hairline pb-3 font-semibold">Your ICU schedule is ready to review</p>
          <ul class="mt-4 grid gap-3 sm:grid-cols-3">
            {#each FILES as [name, what], i (name)}
              <li class={`rounded-lg bg-ink/5 px-4 py-3 ${fade(0.8 + i * 0.8)}`}>
                <span class="block font-semibold">{name}</span><span class="text-sm text-muted">{what}</span>
              </li>
            {/each}
          </ul>
          <p class={`mt-4 ${fade(3.6)}`}>
            This is the fair schedule. When a cheaper one saves at least $50 and covers just as much, we include it so
            you can choose.
          </p>
        </div>
        <div class={`ml-auto mt-5 w-fit rounded-xl bg-primary px-5 py-3 text-white ${fade(6)}`}>
          <p class="text-sm text-white/80">You reply</p>
          <p class="font-semibold">Approved, please go ahead.</p>
        </div>
        <p class={`mt-5 text-muted ${fade(7.5)}`}>Want something moved? Tell us, and we send a corrected copy.</p>
      </div>
    {:else}
      <div class="mx-auto w-full max-w-3xl p-5 sm:p-8">
        <CalloutList {t} action={['Choose', 'Your pick']} />
        <p class={`mt-4 ${fade(7.4)}`}>
          <strong class="text-primary">Priya says yes.</strong> We update the schedule, send you the corrected copy and
          record it in the change log.
        </p>
      </div>
    {/if}
  </div>

  <div class="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
    <button
      type="button"
      onclick={player.toggle}
      class="rounded-full border border-hairline bg-white/60 px-4 py-2 text-sm font-medium hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >{player.playing ? 'Pause' : player.atEnd ? 'Play again' : 'Play the week'}</button
    >
    <p class="text-sm text-muted">Sample unit, names and hours. The app never calls or texts your nurses.</p>
  </div>
</div>
