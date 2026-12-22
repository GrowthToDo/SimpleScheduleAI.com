<script>
  // The printed schedule for the unit board: week one of the sample ICU. The names and charge
  // marks are the app's own export (sample-files.json); our team lays out the PDF.
  import files from './sample-files.json';

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const date = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8))}`;
</script>

<div class="p-4 sm:p-6">
  <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b-2 border-ink pb-3">
    <p class="font-heading text-xl font-semibold">ICU nurse schedule</p>
    <p class="text-sm text-muted">Week 1 of 6: Jun 29 to Jul 5, 2026</p>
  </div>
  <table class="w-full text-left text-sm">
    <thead>
      <tr class="border-b border-[rgb(26_35_50/0.2)]">
        <th class="w-16 py-2 pr-2 font-semibold sm:w-24">Date</th>
        <th class="py-2 pr-2 font-semibold">Day<span class="hidden font-normal text-muted sm:inline">, 7 AM to 7 PM</span></th>
        <th class="py-2 font-semibold">Night<span class="hidden font-normal text-muted sm:inline">, 7 PM to 7 AM</span></th>
      </tr>
    </thead>
    <tbody>
      {#each files.grid as row (row.date)}
        <tr class="border-b border-hairline align-top">
          <td class="py-2 pr-2 font-semibold">{row.dow}<br /><span class="font-normal text-muted">{date(row.date)}</span></td>
          {#each [row.day, row.night] as shift, i (i)}
            <td class="py-2 pr-2">
              {#each shift.names as n (n.name)}
                <span class="block"
                  >{n.name}{#if n.charge}<span class="ml-1.5 font-semibold text-primary">Charge</span>{/if}</span
                >
              {/each}
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
  <p class="mt-3 text-sm text-muted">2 RNs needed on every shift, 2 RNs on.</p>
</div>
