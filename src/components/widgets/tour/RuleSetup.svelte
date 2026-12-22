<script>
  // /product: the rules page a manager fills in once. Limits, census bands and weights are the
  // app's defaults (1.28.0) on the sample ICU.
  let { t = 99 } = $props();

  const LIMITS = [
    ['Rest between shifts', '10 hours'],
    ['Days in a row, at most', '5 days'],
    ['Hours in any 7 days, at most', '60 hours'],
  ];
  const CENSUS = [
    ['1 patient', '1 RN'],
    ['2 or 3 patients', '2 RNs'],
    ['4 patients', '3 RNs'],
  ];
  const WEIGHTS = [
    ['Avoid overtime', 8],
    ['Keep to the weekend limit', 7],
    ['Share holidays', 7],
    ['Match preferences', 5],
  ];
  const fade = (from) => `transition-opacity duration-500 ${t >= from ? 'opacity-100' : 'opacity-0'}`;
</script>

<p class="font-heading text-xl font-semibold">Your ICU rules</p>
<div class="mt-5 grid gap-x-10 gap-y-7 sm:grid-cols-2">
  {#each [['Your limits', LIMITS, 0.6], ['Nurses needed on a shift', CENSUS, 2.2]] as [title, rows, from] (title)}
    <div class={fade(from)}>
      <p class="border-b border-hairline pb-2 font-semibold text-primary">{title}</p>
      {#each rows as [name, value] (name)}
        <p class="flex justify-between gap-4 border-b border-hairline py-2.5">
          <span>{name}</span><span class="whitespace-nowrap font-semibold">{value}</span>
        </p>
      {/each}
    </div>
  {/each}
</div>
<div class={`mt-7 ${fade(3.8)}`}>
  <p class="border-b border-hairline pb-2 font-semibold text-primary">What matters most to you, from 0 to 10</p>
  <div class="mt-3 grid gap-x-10 gap-y-3 sm:grid-cols-2">
    {#each WEIGHTS as [name, weight] (name)}
      <p class="grid grid-cols-[1fr_6rem_1.25rem] items-center gap-3">
        <span>{name}</span>
        <span class="h-1.5 overflow-hidden rounded-full bg-ink/10" aria-hidden="true"
          ><span
            class="block h-full origin-left rounded-full bg-primary transition-transform duration-700"
            style={`transform: scaleX(${t >= 4.4 ? weight / 10 : 0})`}
          ></span></span
        ><span class="text-right font-semibold tabular-nums">{weight}</span>
      </p>
    {/each}
  </div>
</div>
<p class={`mt-7 rounded-lg bg-[rgb(45_90_74/0.1)] px-4 py-3 ${fade(6)}`}>
  <strong class="text-primary">Saved.</strong> The app now checks every draft against all 23 rules for you: 14 for safety,
  9 for fairness.
</p>
