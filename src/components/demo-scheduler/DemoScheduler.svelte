<script lang="ts">
  import { tick } from 'svelte';
  import { HEARD_LABEL, HEARD_OPTIONS, sendEvent, withSource } from '~/utils/lead-source';
  import { workEmailError } from '~/utils/work-email';
  /*
   * /simulator: one sample week the visitor builds, then tests. All scheduling logic lives in
   * ./engine (pure, tested in scripts/tests/demo-scheduler.test.mjs). Rules for this page
   * (founder 2026-12-22): the week changes only when the visitor does something, every change
   * is marked in the week itself, the panel says what was checked and why, and a pulsing red
   * dot always sits on the next thing to click.
   */
  import {
    DAY_NAMES,
    NURSES,
    OVERTIME_AFTER,
    SHIFTS,
    calloutReport,
    examples,
    extraNurseReport,
    generateSchedule,
    nurseHoursInWeek,
    ruleAttempts,
    type Assignment,
    type CoverOption,
    type CoverReport,
    type DayIndex,
    type Nurse,
    type RuleAttempt,
    type ShiftType,
    type SwapReport,
  } from './engine';

  const CONFIG = {
    calUrl: 'https://cal.com/gautham-8bdvdx/30min',
    captureUrl:
      'https://script.google.com/macros/s/AKfycbx5BZhSHWIljxWLWBPngX1CuHyIO4jvd3vQH-HYuPbgfPjj7kA8O4rhQoIHaK10RSJJ/exec',
  };

  const CHECKS = [
    'A charge nurse on every shift',
    'The right number of RNs and aides',
    'At least 10 hours of rest between shifts',
    'No more than 3 days in a row',
    'Approved leave kept',
    'Nobody over 40 hours, so no overtime',
  ];
  const AGENCY: Nurse = {
    id: 'agency',
    name: 'Agency nurse',
    role: 'RN',
    level: 4,
    chargeQualified: false,
    employment: 'PRN',
  };

  type Scene =
    | { kind: 'cover'; why: 'callout' | 'dayOff' | 'patients'; report: CoverReport; shown: number; picked: CoverOption | null }
    | { kind: 'dayOff'; ask: Assignment; denied: boolean }
    | { kind: 'swap'; swap: SwapReport; shown: number; decision: 'approved' | 'denied' | null }
    | { kind: 'rules' }
    | { kind: 'attempt'; attempt: RuleAttempt };

  const week = generateSchedule(); // always the same week
  const attempts = ruleAttempts(week);
  const example = examples(week);

  type Try = 'callout' | 'dayOff' | 'swap' | 'patients' | 'rules';
  const TRIES: { id: Try; label: string; go: () => void }[] = [
    { id: 'callout', label: 'A nurse calls out', go: () => callOut(example.callout) },
    { id: 'dayOff', label: 'A nurse asks for a day off', go: () => start({ kind: 'dayOff', ask: example.dayOff, denied: false }) },
    { id: 'swap', label: 'Two nurses want to swap', go: () => askSwap(example.swap) },
    { id: 'patients', label: 'More patients come in', go: () => cover('patients', extraNurseReport(week, example.morePatients)) },
    { id: 'rules', label: 'Try to break a rule', go: () => start({ kind: 'rules' }) },
  ];
  let tried = $state<Try[]>([]);
  let sawBadSwap = $state(false);

  let phase = $state<'intro' | 'building' | 'ready'>('intro');
  let filled = $state(0);
  let ticked = $state(0);
  let scene = $state<Scene | null>(null);
  let panel: HTMLElement;
  let ask = $state<HTMLElement>();
  let run = 0; // cancels timers from an earlier step

  let email = $state('');
  let emailError = $state('');
  let role = $state('');
  let heard = $state('');
  let sending = $state(false);
  let sent = $state(false);

  const nurseById = (id: string): Nurse => (id === 'agency' ? AGENCY : NURSES.find((n) => n.id === id)!);
  const first = (n: Nurse) => (n.id === 'agency' ? 'Agency' : n.name.split(' ')[0]);
  const shiftName = (s: { day: DayIndex; type: ShiftType }) => `${DAY_NAMES[s.day]} ${s.type}`;
  const isAt = (a: { day: number; type: string } | undefined, day: number, type: string) =>
    !!a && a.day === day && a.type === type;

  const open = $derived(scene?.kind === 'cover' ? scene : null);
  const dayOff = $derived(scene?.kind === 'dayOff' ? scene : null);
  const swap = $derived(scene?.kind === 'swap' ? scene : null);
  const attempt = $derived(scene?.kind === 'attempt' ? scene.attempt : null);
  const pickedId = $derived(open?.picked ? (open.picked.nurse?.id ?? 'agency') : null);
  /** The week as it stands now, with the visitor's change if there is one. */
  const now = $derived.by<Assignment[]>(() => {
    if (phase === 'intro') return [];
    if (phase === 'building') return week.slice(0, filled);
    if (open) return pickedId ? [...open.report.open, { nurseId: pickedId, ...open.report.slot }] : open.report.open;
    return swap?.decision === 'approved' ? swap.swap.after : week;
  });
  const listReady = $derived(!!open && open.shown > open.report.ruledOut.length);
  const swapChecked = $derived(!!swap && swap.shown >= swap.swap.checks.length);

  /** What to mark in the week: outlined shifts, labelled names, and names that are not on the shift. */
  type Mark = { cls: string; label: string };
  const at = (x: { day: number; type: string }) => `${x.day}-${x.type}`;
  const marks = $derived.by(() => {
    const cells: Record<string, string> = {};
    const names: Record<string, Mark> = {};
    const extra: Record<string, Mark & { nurse: Nurse }> = {};
    const name = (a: Assignment, cls: string, label: string) => (names[`${a.nurseId}-${at(a)}`] = { cls, label });
    if (open) {
      const { slot, gone } = open.report;
      cells[at(slot)] = pickedId ? 'done' : 'gap';
      if (pickedId) name({ nurseId: pickedId, ...slot }, 'new', 'new');
      if (gone) extra[at(slot)] = { nurse: gone, cls: 'out', label: open.why === 'dayOff' ? 'day off' : 'called out' };
    } else if (dayOff && !dayOff.denied) {
      cells[at(dayOff.ask)] = 'ask';
      name(dayOff.ask, 'ask', 'wants this day off');
    } else if (swap && swap.decision !== 'denied') {
      const { a, b, ok } = swap.swap;
      const approved = swap.decision === 'approved';
      cells[at(a)] = cells[at(b)] = approved ? 'done' : swapChecked && !ok ? 'no' : 'ask';
      if (approved) {
        name({ ...a, nurseId: b.nurseId }, 'new', 'new');
        name({ ...b, nurseId: a.nurseId }, 'new', 'new');
      } else {
        name(a, 'ask', 'wants to swap');
        name(b, 'ask', 'wants to swap');
      }
    } else if (attempt) {
      cells[at(attempt.slot)] = 'no';
      extra[at(attempt.slot)] = { nurse: attempt.nurse, cls: 'no', label: 'not allowed' };
      if (attempt.because) name(attempt.because, 'cause', '');
    }
    return { cells, names, extra };
  });

  /** The one button that carries the red dot. */
  const menuOrder = $derived([...TRIES].sort((x, y) => Number(tried.includes(x.id)) - Number(tried.includes(y.id))));
  const nextTry = $derived(TRIES.find((t) => !tried.includes(t.id))?.id ?? null);
  const guide = $derived.by(() => {
    if (phase === 'intro') return 'fill';
    if (phase === 'building') return null;
    if (open && !open.picked) return listReady ? 'choose' : null;
    if (dayOff && !dayOff.denied) return 'approve';
    if (swap && !swapChecked) return null;
    if (swap && swap.swap.ok && !swap.decision) return 'approve';
    if (swap?.decision && !sawBadSwap) return 'badSwap';
    if (scene?.kind === 'rules') return 'rule';
    return nextTry ?? (sent ? null : 'form');
  });

  const team = $derived(NURSES.map((nurse) => ({ nurse, hours: nurseHoursInWeek(now, nurse.id) })));
  const inOvertime = $derived(team.filter((r) => r.hours > OVERTIME_AFTER));
  const seatName = (k: string) => (k === 'charge' ? 'charge nurse' : k === 'rn' ? 'RN' : 'aide');
  const status = $derived.by(() => {
    if (phase === 'intro') return 'The week is empty: 14 shifts to fill.';
    if (phase === 'building') return 'Filling the week...';
    if (open && !open.picked)
      return `13 of 14 shifts full. ${shiftName(open.report.slot)} needs 1 ${open.why === 'patients' ? 'more ' : ''}${seatName(open.report.seat)}.`;
    const waiting = (dayOff && !dayOff.denied) || (swap?.swap.ok && !swap.decision) ? ' 1 request waiting for you.' : '';
    return `All 14 shifts full. ${inOvertime.length ? `${inOvertime.map((r) => r.nurse.name).join(', ')} in overtime.` : 'Nobody in overtime.'}${waiting}`;
  });

  function track(event: string, extra: Record<string, unknown> = {}) {
    if (typeof window === 'undefined') return;
    const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event, demo: 'nurse-scheduler', ...extra });
  }

  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Calls `step` every `ms` until it returns false, or until the visitor starts something else. */
  function play(ms: number, step: () => boolean) {
    const mine = ++run;
    if (still()) {
      while (step());
      return;
    }
    const next = () => {
      if (mine === run && step()) window.setTimeout(next, ms);
    };
    window.setTimeout(next, ms);
  }

  /** On a phone the panel sits above the week, so bring it back into view. */
  function showPanel() {
    panel.scrollTop = 0;
    if (window.matchMedia('(min-width: 1000px)').matches) return;
    window.scrollTo({
      top: panel.getBoundingClientRect().top + window.scrollY - 80,
      behavior: still() ? 'auto' : 'smooth',
    });
  }

  // On a short screen the panel scrolls, so keep the button with the red dot in view.
  $effect(() => {
    if (!guide) return;
    void scene;
    void tick().then(() => {
      const button = panel.querySelector('.dot')?.closest('button');
      const hidden = button ? button.getBoundingClientRect().bottom + 16 - panel.getBoundingClientRect().bottom : 0;
      if (hidden > 0) panel.scrollTop += hidden;
    });
  });

  /** From the panel to the work email form under the week. */
  function goToForm() {
    track('demo_form_open', { tried: tried.length });
    if (!ask) return;
    window.scrollTo({
      top: ask.getBoundingClientRect().top + window.scrollY - 100,
      behavior: still() ? 'auto' : 'smooth',
    });
    ask.querySelector<HTMLInputElement>('input[type="email"]')?.focus({ preventScroll: true });
  }

  function build() {
    track('demo_generate');
    phase = 'building';
    filled = 0;
    ticked = 0;
    let n = 0;
    play(90, () => {
      n += 1;
      filled = Math.min(n, week.length);
      ticked = Math.min(CHECKS.length, Math.floor((n / week.length) * CHECKS.length));
      if (n < week.length + 6) return true;
      phase = 'ready';
      return false;
    });
  }

  function start(next: Scene | null) {
    run += 1;
    scene = next;
    showPanel();
  }

  /** An open seat: show who was checked, one reason at a time, then the short list. */
  function cover(why: 'callout' | 'dayOff' | 'patients', report: CoverReport) {
    start({ kind: 'cover', why, report, shown: 0, picked: null });
    play(900, () => {
      if (scene?.kind !== 'cover') return false;
      scene.shown += 1;
      return scene.shown <= report.ruledOut.length;
    });
  }

  function callOut(a: Assignment) {
    const nurse = nurseById(a.nurseId);
    track('demo_callout', { nurse: nurse.name, role: tone(nurse) });
    if (!tried.includes('callout')) tried.push('callout');
    cover('callout', calloutReport(week, a));
  }

  function askSwap(swapped: SwapReport) {
    if (!swapped.ok) sawBadSwap = true;
    start({ kind: 'swap', swap: swapped, shown: 0, decision: null });
    play(700, () => {
      if (scene?.kind !== 'swap') return false;
      scene.shown += 1;
      return scene.shown < swapped.checks.length;
    });
  }

  function goTry(t: (typeof TRIES)[number]) {
    track('demo_try', { feature: t.id });
    if (!tried.includes(t.id)) tried.push(t.id);
    t.go();
  }

  function decide(approve: boolean) {
    if (scene?.kind === 'dayOff') {
      if (approve) return cover('dayOff', calloutReport(week, scene.ask));
      scene.denied = true;
    } else if (scene?.kind === 'swap') scene.decision = approve ? 'approved' : 'denied';
    showPanel();
  }

  function pick(option: CoverOption) {
    if (scene?.kind !== 'cover') return;
    scene.picked = option;
    track('demo_callout_resolved', { nurse: option.nurse?.name ?? 'agency' });
    showPanel();
  }

  function tryRule(a: RuleAttempt) {
    track('demo_break_attempt', { nurse: a.nurse.name, rule_target: a.rule });
    start({ kind: 'attempt', attempt: a });
  }

  const askFor = (a: RuleAttempt) =>
    a.rule === 'rest10h'
      ? `Give ${first(a.nurse)} ${shiftName(a.slot)}, right after a day shift`
      : a.rule === 'approvedLeave'
        ? `Give ${first(a.nurse)} ${shiftName(a.slot)}, during approved leave`
        : `Put ${first(a.nurse)} in charge on ${shiftName(a.slot)}`;
  const whyNot = (a: RuleAttempt) =>
    a.rule === 'rest10h'
      ? `${first(a.nurse)}'s ${DAY_NAMES[a.slot.day]} day shift ends at 7 PM, and this one starts at 7 PM. That is 0 hours of rest. The rule is at least 10.`
      : a.rule === 'approvedLeave'
        ? `${first(a.nurse)} has approved leave on ${(a.nurse.leaveDays ?? []).map((d) => DAY_NAMES[d]).join(' and ')}. Nobody is scheduled on approved leave.`
        : `${first(a.nurse)} is not charge qualified. Every shift needs an RN who is.`;
  const note = (n: Nurse) =>
    n.leaveDays
      ? `Leave ${n.leaveDays.map((d) => DAY_NAMES[d].slice(0, 3)).join(', ')}`
      : n.prnAvailableDays
        ? `Per diem: ${n.prnAvailableDays.map((d) => DAY_NAMES[d].slice(0, 3)).join(', ')}`
        : n.chargeQualified
          ? 'Charge'
          : '';
  const tone = (n: Nurse) => (n.id !== 'agency' && n.chargeQualified ? 'charge' : n.role === 'RN' ? 'rn' : 'aide');

  async function submitEmail(e: SubmitEvent) {
    e.preventDefault();
    if (!email || sending) return;
    emailError = workEmailError(email);
    if (emailError) return;
    sending = true;
    // Read the script's reply: "thanks" and the lead event only when it says the row was saved.
    let saved = false;
    try {
      const res = await fetch(CONFIG.captureUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        // The contact script stores only name, email and message, so the role and the
        // source go into the message (and the name column) or they would be dropped.
        body: JSON.stringify({
          source: 'simulator-demo',
          name: role.trim() ? `${role.trim()} (from the demo)` : 'Demo visitor',
          email,
          role,
          message: withSource(
            `Role: ${role.trim() || 'not given'}. Wants a walkthrough for their hospital (from the /simulator demo).`,
            heard,
          ),
        }),
      });
      saved = res.ok && (await res.json()).result === 'success';
    } catch {
      saved = false;
    }
    sending = false;
    if (!saved) {
      emailError = "That didn't go through. Please try again, or write to support@simplescheduleai.com.";
      return;
    }
    sent = true;
    track('demo_email_submit');
    sendEvent('generate_lead', { lead_source: 'simulator' });
  }
</script>

{#snippet person(n: Nurse, mark?: Mark)}
  <span class={`chip ${tone(n)} ${mark?.cls ?? ''}`}
    ><span class="nm">{first(n)} <small>{n.id === 'agency' ? '' : n.role}</small></span>{#if mark?.label}<em>{mark.label}</em
      >{/if}</span
  >
{/snippet}

{#snippet dot(id: string)}
  {#if guide === id}<span class="dot" aria-hidden="true"></span>{/if}
{/snippet}

{#snippet menu(title: string)}
  <h3>{nextTry ? title : 'You have tried all five'}</h3>
  {#if !nextTry && !sent}
    <button class="ssa-btn ssa-btn-primary big" onclick={goToForm}>Show me for my hospital{@render dot('form')}</button>
  {/if}
  <div class="next column">
    {#each menuOrder as t (t.id)}
      <button class="ssa-btn try" onclick={() => goTry(t)}
        >{t.label}{#if tried.includes(t.id)}<span class="tick">✓<span class="sr"> tried</span></span>{/if}{@render dot(t.id)}</button
      >
    {/each}
  </div>
  <p class="quiet">
    {scene ? 'Each try starts again from the original week.' : 'Or click any name in the week to have that person call out.'}
  </p>
  {#if nextTry && !sent}
    <button class="back" onclick={goToForm}>See this for your hospital</button>
  {/if}
{/snippet}

<div class="ssa-root">
  <p class="lead">
    One ICU, one week, {NURSES.length} made-up staff. This demo checks a few of the 23 rules the full scheduler uses.
  </p>

  <div class="stage">
    <!-- What is happening, in words -->
    <section class="panel" bind:this={panel} aria-live="polite" aria-label="What is happening">
      {#if phase === 'intro'}
        <h2>Fill this week</h2>
        <p>Each day shift needs a charge nurse, 2 more RNs and an aide. Each night needs a charge nurse, 1 more RN and an aide.</p>
        <button class="ssa-btn ssa-btn-primary big" onclick={build}>Fill the week{@render dot('fill')}</button>
      {:else if phase === 'building' || !scene}
        <h2>{phase === 'building' ? 'Filling the week' : 'The week is ready'}</h2>
        <ul class="checks">
          {#each CHECKS as c, i (c)}
            <li class:on={phase === 'ready' || i < ticked}><span aria-hidden="true">✓</span>{c}</li>
          {/each}
        </ul>
        {#if phase === 'ready'}
          {@render menu('Now see what it can do')}
        {/if}
      {:else if open}
        {@const r = open.report}
        {#if open.picked}
          {@const o = open.picked}
          <h2>{o.nurse?.name ?? 'An agency nurse'} {r.gone ? 'covers' : 'joins'} {shiftName(r.slot)}</h2>
          <ul class="result">
            {#if o.nurse}
              <li>
                {first(o.nurse)} goes from {o.hoursBefore} to {o.hoursAfter} hours. {o.overtimeHours
                  ? `${o.overtimeHours} of them are overtime.`
                  : 'No overtime.'}
              </li>
            {/if}
            <li>Nobody else's shifts change.</li>
            <li>Someone on your team asks {o.nurse ? first(o.nurse) : 'the agency'}. The app never calls or texts nurses.</li>
          </ul>
          {@render menu('Try next')}
        {:else}
          {#if open.why === 'patients'}
            <h2>More patients on {DAY_NAMES[r.slot.day]}</h2>
            <p>
              The count goes from 6 to 8. At 2 patients per RN, {shiftName(r.slot)} now needs 4 RNs and has 3. The open seat is
              marked in the week.
            </p>
          {:else if r.gone}
            <h2>{r.gone.name} {open.why === 'dayOff' ? `has ${DAY_NAMES[r.slot.day]} off` : 'called out'}</h2>
            <p>
              {open.why === 'dayOff' ? `You approved it, so ${first(r.gone)} comes off` : `${first(r.gone)} can't work`}
              {shiftName(r.slot)}. That leaves 1 open {seatName(r.seat)} seat, marked in the week.
            </p>
          {/if}
          <h3>Checking {r.gone ? 'the other' : 'all'} {r.checked} staff</h3>
          <ul class="why">
            {#each r.ruledOut.slice(0, open.shown) as g (g.why)}
              <li><strong>{g.names.length}</strong><span>{g.why} <small>{g.names.join(', ')}</small></span></li>
            {/each}
            {#if listReady}
              <li class="can"><strong>{r.canWork}</strong><span>can work this shift</span></li>
            {/if}
          </ul>
          {#if listReady}
            <h3>{r.gone ? 'Who should cover it?' : 'Who should you add?'}</h3>
            <ol class="options">
              {#each r.options as o, i (o.nurse?.id ?? 'agency')}
                <li>
                  <span class="who"
                    ><strong>{i + 1}. {o.nurse?.name ?? 'Agency nurse'}</strong>
                    {#if o.nurse}
                      <small
                        >{o.hoursBefore} hours this week. {o.overtimeHours
                          ? `Would be ${o.overtimeHours} hours of overtime.`
                          : 'No overtime.'}</small
                      >
                    {:else}
                      <small>Last resort. You would phone the agency.</small>
                    {/if}</span
                  >
                  <button class={`ssa-btn ${i === 0 ? 'ssa-btn-primary' : ''}`} onclick={() => pick(o)}
                    >Choose<span class="sr"> {o.nurse?.name ?? 'agency nurse'}</span>{#if i === 0}{@render dot('choose')}{/if}</button
                  >
                </li>
              {/each}
            </ol>
            <p class="quiet">Nurses who stay out of overtime come first. Agency is always last.</p>
          {/if}
        {/if}
      {:else if dayOff}
        {@const n = nurseById(dayOff.ask.nurseId)}
        {#if dayOff.denied}
          <h2>You said no</h2>
          <p>Nothing changed. {first(n)} still works {shiftName(dayOff.ask)}. The app asks you to give a reason when you deny a request.</p>
          {@render menu('Try next')}
        {:else}
          <h2>{n.name} asks for {DAY_NAMES[dayOff.ask.day]} off</h2>
          <p>{first(n)} is down for {shiftName(dayOff.ask)}, marked in the week. If you approve, that shift needs someone else, and the app looks for cover right away.</p>
          <div class="next">
            <button class="ssa-btn ssa-btn-primary" onclick={() => decide(true)}>Approve{@render dot('approve')}</button>
            <button class="ssa-btn" onclick={() => decide(false)}>Deny</button>
          </div>
        {/if}
      {:else if swap}
        {@const { a, b, checks, ok } = swap.swap}
        {@const na = nurseById(a.nurseId)}
        {@const nb = nurseById(b.nurseId)}
        {#if swap.decision}
          <h2>{swap.decision === 'approved' ? 'Swap approved' : 'You said no'}</h2>
          {#if swap.decision === 'approved'}
            <ul class="result">
              <li>{first(na)} now works {shiftName(b)}.</li>
              <li>{first(nb)} now works {shiftName(a)}.</li>
              <li>Their hours stay the same, and nobody else's shifts change.</li>
            </ul>
          {:else}
            <p>Nothing changed. {first(na)} and {first(nb)} keep their own shifts.</p>
          {/if}
          {#if !sawBadSwap}
            <div class="next">
              <button class="ssa-btn" onclick={() => askSwap(example.badSwap)}>Now try a swap that isn't allowed{@render dot('badSwap')}</button>
            </div>
          {/if}
          {@render menu('Try next')}
        {:else}
          <h2>{first(na)} and {first(nb)} want to swap</h2>
          <p>{first(na)} would work {shiftName(b)}, and {first(nb)} would work {shiftName(a)}. Nothing changes until you approve it.</p>
          <h3>Checking both nurses</h3>
          <ul class="checks">
            {#each checks as c, i (c.label)}
              <li class:on={i < swap.shown} class:bad={i < swap.shown && c.problem}>
                <span aria-hidden="true">{c.problem ? '✕' : '✓'}</span>{c.label}
              </li>
            {/each}
          </ul>
          {#if swapChecked && ok}
            <div class="next">
              <button class="ssa-btn ssa-btn-primary" onclick={() => decide(true)}>Approve{@render dot('approve')}</button>
              <button class="ssa-btn" onclick={() => decide(false)}>Deny</button>
            </div>
          {:else if swapChecked}
            <p class="reason">{checks.find((c) => c.problem)?.problem}</p>
            <p>So this swap can't be approved. Both nurses keep their own shifts.</p>
            {@render menu('Try next')}
          {/if}
        {/if}
      {:else if scene.kind === 'rules'}
        <h2>Pick a rule to break</h2>
        <p>Ask for a change that shouldn't be allowed. The week stays as it is until you choose.</p>
        <div class="next column">
          {#each attempts as a, i (a.rule)}
            <button class="ssa-btn try" onclick={() => tryRule(a)}>{askFor(a)}{#if i === 0}{@render dot('rule')}{/if}</button>
          {/each}
        </div>
      {:else if attempt}
        <h2>Not allowed</h2>
        <p class="asked">You asked: {askFor(attempt)}.</p>
        <p class="reason">{whyNot(attempt)}</p>
        <p>Nothing changed. {attempt.keeps.name} still has {attempt.rule === 'chargeCoverage' ? 'charge on ' : ''}{shiftName(attempt.slot)}.</p>
        <h3>Try another rule</h3>
        <div class="next column">
          {#each attempts.filter((a) => a.rule !== attempt.rule) as a (a.rule)}
            <button class="ssa-btn try" onclick={() => tryRule(a)}>{askFor(a)}</button>
          {/each}
        </div>
        {@render menu('Try next')}
      {/if}
      {#if phase === 'ready' && scene}
        <button
          class="back"
          onclick={() => {
            track('demo_reset');
            start(null);
          }}>Back to the original week</button
        >
      {/if}
    </section>

    <!-- The week -->
    <section class="week" aria-label="The week">
      <p class="status" class:gap={open && !open.picked}>{status}</p>
      <div class="grid">
        <div class="row head">
          <span></span><span>Day, 7 AM to 7 PM</span><span>Night, 7 PM to 7 AM</span>
        </div>
        {#each DAY_NAMES as name, d (name)}
          <div class="row">
            <strong class="day">{name.slice(0, 3)}</strong>
            {#each ['day', 'night'] as const as type (type)}
              {@const def = SHIFTS.find((s) => s.day === d && s.type === type)!}
              {@const here = now.filter((a) => isAt(a, d, type))}
              {@const extra = marks.extra[`${d}-${type}`]}
              {@const state = marks.cells[`${d}-${type}`] ?? ''}
              <div class={`cell ${state}`}>
                <span class="cell-name">{type === 'day' ? 'Day' : 'Night'}</span>
                {#each here as a (a.nurseId)}
                  {@const n = nurseById(a.nurseId)}
                  {@const mark = marks.names[`${a.nurseId}-${d}-${type}`]}
                  {#if phase === 'ready' && mark?.cls !== 'new'}
                    <button
                      class="name"
                      onclick={() => callOut({ nurseId: a.nurseId, day: a.day, type: a.type })}
                      aria-label={`${n.name}, ${n.role}, ${name} ${type}. Click to see what happens if they call out.`}
                      >{@render person(n, mark)}</button
                    >
                  {:else}
                    {@render person(n, mark)}
                  {/if}
                {/each}
                {#if extra}{@render person(extra.nurse, extra)}{/if}
                {#if state === 'gap'}
                  <span class="chip open">1 open seat</span>
                {:else if phase !== 'ready'}
                  {#each Array(def.required - here.length) as _, i (i)}<span class="chip open">open</span>{/each}
                {/if}
              </div>
            {/each}
          </div>
        {/each}
      </div>
      <p class="key">
        <span class="chip charge">Charge nurse</span> <span class="chip rn">RN</span> <span class="chip aide">Aide: LVN or CNA</span>
      </p>

      <details class="team">
        <summary>The team and their hours this week</summary>
        <ul>
          {#each team as r (r.nurse.id)}
            <li>
              <span>{r.nurse.name} <small>{r.nurse.role}</small></span>
              <small>{note(r.nurse)}</small>
              <strong class:over={r.hours > OVERTIME_AFTER}>{r.hours} h</strong>
            </li>
          {/each}
        </ul>
      </details>
    </section>
  </div>

  <div class="ssa-convert" bind:this={ask}>
      <h3>
        {phase === 'ready'
          ? "That was one unit and one week. Your hospital is harder, and that's the point."
          : 'Want to see this for your hospital?'}
      </h3>
        <p>
          Leave your work email and we'll walk you through what next week's schedule would look like at your
          hospital. Nothing needed from your side to start.
        </p>
        {#if !sent}
          <form class="ssa-form" onsubmit={submitEmail}>
            <input
              type="email"
              required
              bind:value={email}
              placeholder="you@hospital.org"
              aria-label="Work email"
            />
            <input type="text" bind:value={role} placeholder="Role (DON, Nurse Manager…)" aria-label="Your role" />
            <select bind:value={heard} aria-label={HEARD_LABEL}>
              <option value="">{HEARD_LABEL}</option>
              {#each HEARD_OPTIONS as o (o)}<option value={o}>{o}</option>{/each}
            </select>
            <button class="ssa-btn ssa-btn-primary" type="submit" disabled={sending}>
              {sending ? 'Sending…' : 'Show me for my hospital'}
            </button>
          </form>
          {#if emailError}
            <p class="ssa-email-error" role="alert">{emailError}</p>
          {/if}
          <a class="ssa-booklink" href={CONFIG.calUrl} target="_blank" rel="noopener" onclick={() => track('demo_book_click')}>
            …or book a 30-minute call →
          </a>
        {:else}
          <p class="ssa-sent" role="status">✓ Thanks. We'll email you to set up a time.</p>
          <a class="ssa-btn ssa-btn-primary" href={CONFIG.calUrl} target="_blank" rel="noopener" onclick={() => track('demo_book_click')}>
            Book a 30-minute call →
          </a>
        {/if}
      </div>
</div>

<style>
  .ssa-root {
    --green: var(--aw-color-primary, #2d5a4a);
    --green-2: var(--aw-color-secondary, #234739);
    --ink: #1a2332;
    --ivory: var(--aw-color-bg-page, #faf7f2);
    --line: rgb(26 35 50 / 12%);
    --amber: #b45309;
    --red: #b91c1c;
    font-family: var(--aw-font-sans, 'Inter Variable', Inter, system-ui, sans-serif);
    color: var(--ink);
  }
  .lead {
    max-width: 42rem;
    margin: 0 auto 1.75rem;
    text-align: center;
    color: rgb(26 35 50 / 70%);
  }
  .stage {
    display: grid;
    gap: 1.25rem;
  }
  .panel,
  .grid {
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 1rem;
  }
  .panel {
    padding: 1.25rem;
  }
  .panel h2 {
    font-family: var(--aw-font-heading, 'Fraunces Variable', Georgia, serif);
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1.2;
  }
  .panel h3 {
    margin-top: 1.25rem;
    font-size: 1.05rem;
    font-weight: 600;
  }
  .panel p {
    margin-top: 0.5rem;
    line-height: 1.55;
  }
  .panel .quiet {
    font-size: 0.875rem;
    color: rgb(26 35 50 / 65%);
  }
  .panel .reason {
    padding: 0.75rem 0.9rem;
    border-radius: 0.6rem;
    background: color-mix(in srgb, var(--red) 7%, #fff);
    color: var(--red);
    font-weight: 500;
  }
  .panel .big {
    margin-top: 1rem;
    padding: 0.8rem 1.4rem;
    font-size: 1rem;
  }
  .checks,
  .why,
  .result,
  .options {
    margin-top: 0.75rem;
    display: grid;
    gap: 0.55rem;
  }
  .checks li {
    display: flex;
    gap: 0.6rem;
    color: rgb(26 35 50 / 45%);
    transition: color 0.3s;
  }
  .checks span {
    opacity: 0;
    color: var(--green);
    font-weight: 700;
  }
  .checks .on {
    color: var(--ink);
  }
  .checks .on span {
    opacity: 1;
  }
  .checks .bad,
  .checks .bad span {
    color: var(--red);
  }
  .why li {
    display: grid;
    grid-template-columns: 1.6rem 1fr;
    font-size: 0.95rem;
    animation: appear 0.35s ease-out;
  }
  .why small {
    display: block;
    color: rgb(26 35 50 / 60%);
    font-size: 0.82rem;
  }
  .why .can {
    padding-top: 0.55rem;
    border-top: 1px solid var(--line);
    color: var(--green);
    font-weight: 600;
  }
  @keyframes appear {
    from {
      opacity: 0;
    }
  }
  .options li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding-bottom: 0.55rem;
    border-bottom: 1px solid var(--line);
  }
  .who strong,
  .who small {
    display: block;
  }
  .who small {
    margin-top: 0.1rem;
    font-size: 0.85rem;
    color: rgb(26 35 50 / 65%);
  }
  .result {
    list-style: disc;
    padding-left: 1.1rem;
  }
  .next {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }
  .next.column {
    flex-direction: column;
  }
  .try {
    display: flex;
    justify-content: space-between;
    gap: 0.75rem;
    text-align: left;
  }
  .tick {
    color: var(--green);
  }
  /* The red dot on the next thing to click */
  .dot {
    position: absolute;
    top: -0.35rem;
    right: -0.35rem;
    width: 0.8rem;
    height: 0.8rem;
    border: 2px solid #fff;
    border-radius: 50%;
    background: #dc2626;
    pointer-events: none;
    animation: pulse 1.2s ease-in-out infinite;
  }
  @keyframes pulse {
    0%,
    100% {
      transform: scale(1);
      box-shadow: 0 0 0 0 rgb(220 38 38 / 50%);
    }
    50% {
      transform: scale(1.35);
      box-shadow: 0 0 0 7px rgb(220 38 38 / 0%);
    }
  }
  @keyframes blink {
    50% {
      opacity: 0.3;
    }
  }
  .back {
    display: block;
    margin-top: 1rem;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--green);
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .status {
    margin-bottom: 0.75rem;
    font-weight: 600;
    color: var(--green);
  }
  .status.gap {
    color: var(--red);
  }
  .grid {
    overflow: hidden;
  }
  .row {
    display: grid;
    grid-template-columns: 3.75rem 1.15fr 1fr;
    border-top: 1px solid var(--line);
  }
  .row.head {
    border-top: 0;
    background: rgb(26 35 50 / 3%);
    font-size: 0.875rem;
    font-weight: 600;
  }
  .row.head span {
    padding: 0.6rem 0.75rem;
  }
  .day {
    padding: 0.8rem 0.75rem;
    font-weight: 600;
  }
  .cell {
    display: flex;
    flex-wrap: wrap;
    align-content: center;
    gap: 0.35rem;
    min-height: 3.6rem;
    padding: 0.6rem 0.75rem;
    border-left: 1px solid var(--line);
  }
  .cell-name {
    display: none;
  }
  .cell.gap,
  .cell.no {
    background: color-mix(in srgb, var(--red) 6%, #fff);
    box-shadow: inset 0 0 0 2px var(--red);
  }
  .cell.ask {
    background: rgb(26 35 50 / 4%);
    box-shadow: inset 0 0 0 2px var(--ink);
  }
  .cell.done {
    background: color-mix(in srgb, var(--green) 8%, #fff);
    box-shadow: inset 0 0 0 2px var(--green);
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    border: 1px solid transparent;
    border-radius: 0.45rem;
    padding: 0.2rem 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1.3;
    white-space: nowrap;
  }
  .chip small,
  .chip em {
    font-size: 0.75rem;
    font-style: normal;
    font-weight: 500;
    opacity: 0.8;
  }
  .charge {
    background: color-mix(in srgb, var(--green) 20%, #fff);
    color: var(--green-2);
  }
  .rn {
    background: rgb(26 35 50 / 7%);
  }
  .aide {
    background: rgb(180 83 9 / 11%);
    color: #7c3a06;
  }
  .chip.open {
    border: 1px dashed rgb(26 35 50 / 30%);
    font-weight: 500;
    color: rgb(26 35 50 / 60%);
  }
  .gap .chip.open {
    border-color: var(--red);
    color: var(--red);
    font-weight: 600;
  }
  .chip.out {
    background: transparent;
    border-color: var(--line);
    color: rgb(26 35 50 / 60%);
  }
  .chip.out .nm {
    text-decoration: line-through;
  }
  .chip.out em {
    color: var(--red);
    opacity: 1;
  }
  .chip.new {
    background: var(--green);
    color: #fff;
  }
  .chip.no {
    background: #fff;
    border: 1px dashed var(--red);
    color: var(--red);
  }
  .name {
    border-radius: 0.45rem;
    cursor: pointer;
  }
  .name:hover .chip {
    border-color: currentColor;
  }
  .name:focus-visible {
    outline: 2px solid var(--green);
    outline-offset: 2px;
  }
  .chip.cause {
    border-color: var(--red);
  }
  .chip.ask {
    background: var(--ink);
    color: #fff;
  }
  .key {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }
  .team {
    margin-top: 1rem;
    border-block: 1px solid var(--line);
  }
  .team summary {
    padding: 0.8rem 0;
    font-weight: 600;
    cursor: pointer;
  }
  .team ul {
    padding-bottom: 0.75rem;
    column-gap: 2.5rem;
  }
  .team li {
    display: grid;
    grid-template-columns: 1fr auto 3rem;
    gap: 0.75rem;
    align-items: baseline;
    padding: 0.35rem 0;
    break-inside: avoid;
  }
  .team small {
    color: rgb(26 35 50 / 60%);
  }
  .team li strong {
    text-align: right;
  }
  .team .over {
    color: var(--amber);
  }
  .ssa-btn {
    position: relative;
    appearance: none;
    border: 1px solid var(--line);
    background: #fff;
    color: var(--ink);
    border-radius: 0.6rem;
    padding: 0.55rem 0.9rem;
    font: inherit;
    font-weight: 600;
    font-size: 0.875rem;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s, transform 0.05s;
  }
  .ssa-btn:hover {
    background: rgb(26 35 50 / 4%);
  }
  .ssa-btn:focus-visible {
    outline: 2px solid var(--green);
    outline-offset: 2px;
  }
  .ssa-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .ssa-btn-primary {
    background: var(--green);
    border-color: var(--green);
    color: #fff;
  }
  .ssa-btn-primary:hover {
    background: var(--green-2);
  }
  .ssa-convert {
    margin-top: 1.5rem;
    text-align: center;
    background: var(--ivory);
    border: 1px solid var(--line);
    border-radius: 0.9rem;
    padding: 1.5rem;
  }
  .ssa-convert h3 {
    font-family: var(--aw-font-heading, 'Fraunces Variable', Fraunces, Georgia, serif);
    font-size: 1.25rem;
    margin: 0 0 0.4rem;
  }
  .ssa-convert p {
    color: rgb(26 35 50 / 70%);
    font-size: 0.92rem;
    margin: 0 auto 1rem;
    max-width: 34rem;
  }
  .ssa-form {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    justify-content: center;
    max-width: 32rem;
    margin: 0 auto;
  }
  .ssa-form input,
  .ssa-form select {
    flex: 1 1 12rem;
    border: 1px solid var(--line);
    border-radius: 0.6rem;
    padding: 0.6rem 0.8rem;
    font: inherit;
    font-size: 0.9rem;
    background: #fff;
  }
  .ssa-form select {
    flex-basis: 100%;
    min-width: 0;
    color: var(--ink);
  }
  .ssa-form input:focus-visible,
  .ssa-form select:focus-visible {
    outline: 2px solid var(--green);
    outline-offset: 1px;
  }
  .ssa-booklink {
    display: inline-block;
    margin-top: 0.8rem;
    color: var(--green);
    font-weight: 600;
    font-size: 0.88rem;
  }
  .ssa-sent {
    color: var(--green);
    font-weight: 600;
  }
  .ssa-convert .ssa-email-error {
    margin-top: 0.6rem;
    color: #b91c1c;
    font-size: 0.88rem;
    font-weight: 600;
  }
  .ssa-convert {
    margin-top: 2.5rem;
  }
  @media (min-width: 1000px) {
    .stage {
      grid-template-columns: minmax(0, 1fr) 24rem;
      align-items: start;
    }
    .panel {
      order: 2;
      position: sticky;
      top: 5.5rem;
      max-height: calc(100vh - 6.5rem);
      overflow-y: auto;
    }
    .team ul {
      columns: 2;
    }
  }
  @media (max-width: 640px) {
    .row {
      grid-template-columns: 1fr;
    }
    .row.head {
      display: none;
    }
    .day {
      padding-bottom: 0;
    }
    .cell {
      border-left: 0;
    }
    .cell-name {
      display: block;
      width: 100%;
      font-size: 0.875rem;
      color: rgb(26 35 50 / 65%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .why li {
      animation: none;
    }
    .checks li {
      transition: none;
    }
    .dot {
      animation: blink 1.4s ease-in-out infinite;
    }
  }
</style>
