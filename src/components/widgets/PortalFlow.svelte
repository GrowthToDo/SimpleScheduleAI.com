<script>
  // Nurse portal and manager screen, side by side: a leave request turns into an
  // open shift that another nurse picks up. Illustration with sample names; the
  // flow follows app 1.32.0 (leave approval cancels the shifts and opens them,
  // eligible nurses are told inside the app, the manager fills the open shift, and
  // since 1.31.0 the nurse picked is told "You were picked for an open shift").
  import { onMount } from 'svelte';

  const STEPS = [
    'Rosa asks for two days off from her phone.',
    'The request lands in the manager’s leave requests.',
    'The manager approves. Rosa’s two shifts open up on their own.',
    'Kim is eligible for the open shift. She sees it in her portal and puts her name forward.',
    'The manager picks Kim. Kim is told in her portal, and the schedule and the change log update.',
  ];
  const STEP_MS = 7000;

  let step = $state(0);
  let playing = $state(false);
  let reduced = $state(false);
  let root;
  let timer = null;

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    playing = false;
  }
  function play(from = 0) {
    stop();
    step = from;
    playing = true;
    timer = setInterval(() => {
      if (step >= STEPS.length - 1) stop();
      else step += 1;
    }, STEP_MS);
  }
  function goTo(i) {
    stop();
    step = i;
  }

  onMount(() => {
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    let started = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!started && entries.some((e) => e.isIntersecting)) {
          started = true;
          play(0);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(root);
    return () => {
      io.disconnect();
      stop();
    };
  });

  // Which nurse holds the phone: Rosa for her request, Kim once the shift opens.
  let phoneOwner = $derived(step >= 3 ? 'Kim T., RN' : 'Rosa P., RN');
</script>

<div bind:this={root} class="mx-auto max-w-5xl">
  <div class="grid items-start gap-6 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)] md:gap-10">
    <!-- Phone: the nurse portal, in the browser -->
    <div class="mx-auto w-full max-w-[280px]">
      <p class="mb-2 text-center text-sm font-semibold text-muted">Nurse's phone</p>
      <div class="rounded-[2rem] border-[6px] border-slate-800 bg-white shadow-[0_14px_40px_-24px_rgb(26_35_50/0.35)]">
        <div class="flex items-center justify-between rounded-t-[1.5rem] bg-primary px-4 py-3">
          <span class="text-sm font-bold text-white">My schedule</span>
          <span class="text-xs text-white/80">{phoneOwner}</span>
        </div>
        <div class="min-h-[300px] space-y-3 p-4 text-sm">
          {#if step <= 2}
            <div class="rounded-lg border border-hairline p-3">
              <p class="text-xs font-semibold text-muted">Time off request</p>
              <p class="mt-1 font-semibold text-slate-900">Jan 14 to 15</p>
              <p class="text-xs text-muted">Reason: family event</p>
              {#if step === 0}
                <div class="mt-3 rounded-md bg-primary px-3 py-2 text-center text-xs font-bold text-white pf-pulse">
                  Send request
                </div>
              {:else if step === 1}
                <p class="mt-3 rounded-md bg-amber-50 px-3 py-2 text-center text-xs font-semibold text-amber-800">
                  Sent · waiting for the manager
                </p>
              {:else}
                <p class="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-center text-xs font-semibold text-emerald-800">
                  Approved
                </p>
              {/if}
            </div>
            <div class="rounded-lg bg-page p-3 text-xs text-muted">
              Next shifts: Jan 12 day · Jan 14 day · Jan 15 day
              {#if step === 2}<span class="block pt-1 text-emerald-700">Jan 14 and 15 removed</span>{/if}
            </div>
          {:else}
            <div class="rounded-lg border border-[rgb(45_90_74/0.4)] bg-[rgb(45_90_74/0.05)] p-3 {step === 3 ? 'pf-pop' : ''}">
              <p class="text-xs font-semibold text-primary">New in your portal</p>
              <p class="mt-1 font-semibold text-slate-900">Open shift: Jan 14, day, Med-Surg</p>
              <p class="text-xs text-muted">You can work this shift.</p>
              {#if step === 3}
                <div class="mt-3 rounded-md bg-primary px-3 py-2 text-center text-xs font-bold text-white pf-pulse">
                  I'm interested
                </div>
              {:else}
                <p class="mt-3 rounded-md bg-emerald-50 px-3 py-2 text-center text-xs font-semibold text-emerald-800">
                  You're on Jan 14, day
                </p>
              {/if}
            </div>
            <div class="rounded-lg bg-page p-3 text-xs text-muted">
              Next shifts: Jan 11 day
              {#if step === 4}<span class="block pt-1 text-emerald-700">+ Jan 14 day</span>{/if}
            </div>
          {/if}
        </div>
      </div>
    </div>

    <!-- Manager screen -->
    <div class="w-full">
      <p class="mb-2 text-sm font-semibold text-muted md:text-left text-center">
        Manager's screen
      </p>
      <div
        class="overflow-hidden rounded-xl border border-hairline bg-white shadow-[0_14px_40px_-28px_rgb(26_35_50/0.22)]"
      >
        <div class="flex items-center gap-2 border-b border-hairline bg-page px-4 py-2">
          <span class="h-2.5 w-2.5 rounded-full bg-slate-300"></span>
          <span class="h-2.5 w-2.5 rounded-full bg-slate-300"></span>
          <span class="h-2.5 w-2.5 rounded-full bg-slate-300"></span>
          <span class="ml-2 text-xs text-muted">{step <= 2 ? 'Leave requests' : 'Open shifts'}</span>
        </div>
        <div class="min-h-[300px] space-y-3 p-5 text-sm">
          {#if step === 0}
            <p class="text-muted">No requests waiting.</p>
          {:else if step <= 2}
            <div class="rounded-lg border border-hairline p-4 {step === 1 ? 'pf-pop' : ''}">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="font-semibold text-slate-900">Rosa P., RN · Jan 14 to 15</p>
                {#if step === 1}
                  <span class="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">Pending</span>
                {:else}
                  <span class="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800"
                    >Approved</span
                  >
                {/if}
              </div>
              <p class="mt-1 text-xs text-muted">Family event · affects 2 scheduled shifts</p>
              {#if step === 1}
                <div class="mt-3 flex gap-2">
                  <span class="rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-white pf-pulse">Approve</span>
                  <span class="rounded-md border border-hairline px-3 py-1.5 text-xs font-semibold text-muted">Deny</span>
                </div>
              {/if}
            </div>
            {#if step === 2}
              <div class="rounded-lg bg-page p-4 text-xs pf-pop">
                <p class="font-semibold text-slate-900">Done for you when you approve</p>
                <ul class="mt-2 space-y-1 text-muted">
                  <li>Rosa's Jan 14 and Jan 15 day shifts cancelled</li>
                  <li>2 open shifts created, Med-Surg</li>
                  <li>Eligible nurses told in their portal</li>
                </ul>
              </div>
            {/if}
          {:else}
            <div class="rounded-lg border border-hairline p-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="font-semibold text-slate-900">Jan 14, day, Med-Surg · 1 RN needed</p>
                {#if step === 4}
                  <span class="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">Filled</span>
                {:else}
                  <span class="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">Open</span>
                {/if}
              </div>
              <p class="mt-3 text-xs font-semibold text-muted">Nurses who are interested</p>
              <ul class="mt-2 space-y-2">
                <li class="flex items-center justify-between gap-2 rounded-md bg-page px-3 py-2 {step === 3 ? 'pf-pop' : ''}">
                  <span class="text-slate-900">Kim T., RN</span>
                  {#if step === 3}
                    <span class="rounded-md bg-primary px-3 py-1 text-xs font-bold text-white pf-pulse">Assign</span>
                  {:else}
                    <span class="text-xs font-semibold text-emerald-700">Assigned</span>
                  {/if}
                </li>
              </ul>
            </div>
            {#if step === 4}
              <div class="rounded-lg bg-page p-4 text-xs pf-pop">
                <p class="font-semibold text-slate-900">Change log</p>
                <p class="mt-1 text-muted">Open shift Jan 14 day filled: Kim T., RN. Leave approved: Rosa P., RN.</p>
              </div>
            {/if}
          {/if}
        </div>
      </div>
    </div>
  </div>

  <!-- Step caption and controls -->
  <div class="mt-6 flex flex-col items-center gap-3">
    <p class="min-h-[3rem] max-w-xl text-center text-base text-slate-800" aria-live="polite">
      <span class="font-semibold text-primary">Step {step + 1} of {STEPS.length}.</span>
      {STEPS[step]}
    </p>
    <div class="flex items-center gap-3">
      {#each STEPS as _, i}
        <button
          type="button"
          class="h-2.5 w-2.5 rounded-full transition-colors {i === step ? 'bg-primary' : 'bg-slate-300 hover:bg-slate-400'}"
          aria-label="Show step {i + 1}"
          aria-current={i === step ? 'step' : undefined}
          onclick={() => goTo(i)}
        ></button>
      {/each}
      <button
        type="button"
        class="ml-2 rounded-full border border-hairline px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/5"
        onclick={() => (playing ? stop() : play(step >= STEPS.length - 1 ? 0 : step))}
      >
        {playing ? 'Pause' : step >= STEPS.length - 1 ? 'Play again' : 'Play'}
      </button>
    </div>
  </div>
</div>

<style>
  @keyframes pf-pop-in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
  @keyframes pf-pulse-ring {
    0%,
    100% {
      box-shadow: 0 0 0 0 rgb(31 69 56 / 0);
    }
    50% {
      box-shadow: 0 0 0 5px rgb(31 69 56 / 0.18);
    }
  }
  .pf-pop {
    animation: pf-pop-in 0.45s ease-out both;
  }
  .pf-pulse {
    animation: pf-pulse-ring 1.6s ease-in-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    .pf-pop,
    .pf-pulse {
      animation: none;
    }
  }
</style>
