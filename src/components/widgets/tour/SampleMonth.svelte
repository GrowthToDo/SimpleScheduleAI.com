<script>
  // Four weeks of a sample ICU schedule. The shifts, hours and staffing need come from the
  // app itself (release 1.28.0) run on its sample roster; see sample-month.json.
  import month from './sample-month.json';

  let { t = 99, title = 'Your draft: the fair schedule' } = $props();

  const DAYS = 28;
  const FILL_S = 3;
  const day = (i) => 'MTWTFSS'[i % 7];
  const columns = Array.from({ length: DAYS }, (_, i) => i);
  // Days fill left to right; each day's count appears once that day's nurses are in.
  const cellIn = (i, r) => t >= ((i + r * 0.5) / (DAYS + month.rows.length * 0.5)) * FILL_S;
  const dayIn = (i) => cellIn(i, month.rows.length);
  let filled = $derived(columns.filter(dayIn).length);
  let hoursIn = $derived(t >= FILL_S + 0.6);
  // Phones show the first two weeks.
  const weeks = [0, 7, 14, 21].map((from) => columns.slice(from, from + 7));
  const wide = (w) => (w > 1 ? 'hidden sm:grid' : 'grid');
</script>

<div class="p-4 sm:p-6">
  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
    <p class="font-heading text-xl font-semibold">{title}</p>
    <div class="flex flex-wrap gap-2 text-sm font-semibold text-primary">
      <span class="chip" class:in={filled === DAYS}>Every shift covered</span>
      <span class="chip" class:in={t >= FILL_S + 1.6}>Nobody in overtime</span>
    </div>
  </div>
  <div class="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted" aria-hidden="true">
    <span class="flex items-center gap-2"><i class="key D"></i>Day</span>
    <span class="flex items-center gap-2"><i class="key N"></i>Night</span>
    <span class="flex items-center gap-2"><i class="key L"></i>Approved leave</span>
  </div>

  <div class="mt-4" aria-hidden="true">
    <div class="row text-xs font-semibold text-muted">
      <span></span>
      <div class="days">
        {#each weeks as week, w (w)}<span class={`week ${wide(w)}`}
            >{#each week as i (i)}<span class={`text-center ${i % 7 > 4 ? 'text-primary' : ''}`}>{day(i)}</span
              >{/each}</span
          >{/each}
      </div>
      <span class="hours justify-between"><span>Busiest week</span><span class="text-amber-700">40 h line</span></span>
    </div>
    {#each month.rows as n, r (n.name)}
      <div class="row">
        <span class="truncate text-sm font-medium">{n.name}</span>
        <div class="days">
          {#each weeks as week, w (w)}<span class={`week ${wide(w)}`}
              >{#each week as i (i)}<span class={`cell ${n.days[i] !== '.' && cellIn(i, r) ? n.days[i] : ''}`}
                ></span>{/each}</span
            >{/each}
        </div>
        {#if n.busiest}
          <span class="hours">
            <span class="track"
              ><span class="bar" style={`transform: scaleX(${hoursIn ? n.busiest / 48 : 0})`}></span><span class="limit"
              ></span></span
            >
            <span class="w-10 text-right text-sm font-semibold tabular-nums" style={`opacity: ${hoursIn ? 1 : 0}`}
              >{n.busiest} h</span
            >
          </span>
        {/if}
      </div>
    {/each}

    <div class="mt-2 border-t border-hairline pt-2">
      {#each [['day', 'Day'], ['night', 'Night']] as [key, label] (key)}
        <div class="row">
          <span class="text-sm font-semibold">{label}: {month.need[key]} needed</span>
          <div class="days">
            {#each weeks as week, w (w)}<span class={`week ${wide(w)}`}
                >{#each week as i (i)}<span class={`cell count ${dayIn(i) ? 'met' : ''}`}
                    >{dayIn(i) ? month.filled[key][i] : ''}</span
                  >{/each}</span
              >{/each}
          </div>
          <span class="hours justify-end text-sm font-semibold text-primary">{filled} of {DAYS} {key}s filled</span>
        </div>
      {/each}
    </div>
  </div>
  <p class="mt-3 text-sm text-muted sm:hidden">First two of four weeks shown. All 28 days and nights are filled.</p>
  <p class="sr-only">
    A four-week sample schedule for 11 ICU nurses, with float and agency nurses filling four shifts. Every day and
    night shift has the 2 nurses it needs. No nurse goes past 36 hours in any week.
  </p>
</div>

<style>
  .row {
    display: grid;
    grid-template-columns: 7rem minmax(0, 1fr);
    align-items: center;
    column-gap: 0.75rem;
    min-height: 1.75rem;
  }
  .days {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 8px;
  }
  .week {
    grid-template-columns: repeat(7, minmax(0, 1fr));
    column-gap: 3px;
  }
  .hours {
    display: none;
  }
  .cell {
    height: 1.35rem;
    border-radius: 4px;
    background: rgb(26 35 50 / 0.05);
    transition: background-color 0.25s;
  }
  .key {
    width: 0.9rem;
    height: 0.9rem;
    border-radius: 4px;
  }
  .D {
    background: var(--aw-color-primary);
  }
  .N {
    background: rgb(var(--aw-rgb-ink));
  }
  .B {
    background: linear-gradient(180deg, var(--aw-color-primary) 50%, rgb(var(--aw-rgb-ink)) 50%);
  }
  .L {
    background: repeating-linear-gradient(135deg, rgb(180 83 9 / 0.35) 0 3px, rgb(180 83 9 / 0.12) 3px 6px);
  }
  .count {
    font-size: 0.75rem;
    font-weight: 700;
    line-height: 1.35rem;
    text-align: center;
    color: var(--aw-color-primary);
  }
  .met {
    background: rgb(45 90 74 / 0.16);
  }
  .chip {
    border-radius: 9999px;
    background: rgb(45 90 74 / 0.12);
    padding: 0.25rem 0.75rem;
    opacity: 0;
    transition: opacity 0.4s;
  }
  .chip.in {
    opacity: 1;
  }
  @media (min-width: 640px) {
    .days {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    .row {
      grid-template-columns: 8.5rem minmax(0, 1fr);
    }
  }
  @media (min-width: 1100px) {
    .row {
      grid-template-columns: 8.5rem minmax(0, 1fr) 12.5rem;
    }
    .hours {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
  }
  .track {
    position: relative;
    flex: 1;
    height: 0.8rem;
    border-radius: 4px;
    background: rgb(26 35 50 / 0.05);
  }
  .bar {
    display: block;
    height: 100%;
    border-radius: 4px;
    background: var(--aw-color-primary);
    transform-origin: left;
    transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .limit {
    position: absolute;
    inset: -0.4rem auto -0.4rem 83.33%;
    border-left: 2px dashed rgb(180 83 9);
  }
  @media (prefers-reduced-motion: reduce) {
    .cell,
    .chip,
    .bar {
      transition: none;
    }
  }
</style>
