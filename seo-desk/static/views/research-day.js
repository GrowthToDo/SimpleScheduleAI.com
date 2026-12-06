// The Research day panel on the Monthly report page (data: GET /api/research-day, lib/api/ext/research-day.mjs).
// It says whether this month's research day is due or done, keeps the month's notes, copies the prompt
// (docs/seo/research-day.md plus the desk's numbers and the notes) for Claude Code, and lists past
// reports with their summary, three decisions and things to be aware of. It is not printed with the report.
//
// Pure part, tested in tests/research-day.test.mjs:
//   statusLine(d, fmt)   the one line under the panel title

// Report lines are markdown; the panel shows them as plain text, without the bold markers.
const plain = (l) => String(l).replace(/\*\*/g, '');

export function statusLine(d, fmt) {
  if (d.state === 'done') return `The ${d.monthLabel} research day is done. Its report is ${d.report.path}.`;
  if (d.state === 'due')
    return `The ${d.monthLabel} research day is due (from ${fmt.date(d.due)}). No report is saved yet.`;
  if (d.state === 'not-yet') return `The ${d.monthLabel} research day is due on ${fmt.date(d.due)}.`;
  return 'The research day is not set up: docs/seo/research-day.md is missing.';
}

export function researchPanel(ctx, d) {
  const { h, fmt, api } = ctx;
  const notes = h('textarea', {
    class: 'input',
    rows: 3,
    maxLength: 4000,
    placeholder: 'Anything to check this month, for example a byline check on one page.',
    'aria-label': `Notes for the ${d.monthLabel} research day`,
  });
  notes.value = d.notes ?? '';

  async function saveNotes({ quiet = false } = {}) {
    await api.post('/api/research-day/notes', { month: d.month, text: notes.value });
    if (!quiet) ctx.toast('Notes saved.', 'success');
  }

  async function copyPrompt() {
    // The notes in the box go into the prompt, so they are saved first and the prompt is built again.
    await saveNotes({ quiet: true });
    const fresh = await api.get('/api/research-day');
    if (!fresh.prompt) {
      ctx.toast(fresh.promptError ?? 'The prompt could not be built.', 'error');
      return;
    }
    const ok = await ctx.copyText(fresh.prompt);
    ctx.toast(
      ok
        ? 'Copied. Paste it into Claude Code opened in the SSAI website folder.'
        : 'Could not copy. Try again, or open docs/seo/research-day.md.',
      ok ? 'success' : 'error'
    );
  }

  const past = (d.reports ?? []).map((r) =>
    h(
      'li',
      {},
      h(
        'div',
        { style: { fontWeight: 600 } },
        r.kind === 'research' ? `${r.label} research day` : `${r.label} monthly audit (the older ritual)`
      ),
      h('p', { class: 'item-row-line small muted' }, r.path),
      r.summary?.length
        ? h(
            'details',
            {},
            h(
              'summary',
              {},
              r.aware?.length ? 'Summary, decisions and things to be aware of' : 'Summary and three decisions'
            ),
            h(
              'div',
              { class: 'stack', style: { marginTop: '6px' } },
              ...r.summary.map((l) => h('p', { class: 'item-row-line' }, plain(l))),
              r.decisions?.length ? h('p', { class: 'item-row-line' }, h('strong', {}, 'Decisions:')) : null,
              ...(r.decisions ?? []).map((l) => h('p', { class: 'item-row-line' }, plain(l))),
              r.aware?.length ? h('p', { class: 'item-row-line' }, h('strong', {}, 'Things to be aware of:')) : null,
              ...(r.aware ?? []).map((l) => h('p', { class: 'item-row-line' }, plain(l)))
            )
          )
        : null
    )
  );

  return h(
    'section',
    { class: 'section panel rd-panel' },
    h('h2', { class: 'section-title' }, 'Research day'),
    h('p', { class: 'section-note' }, statusLine(d, fmt)),
    h(
      'p',
      { class: 'small muted' },
      'Once a month: data health, last month, who ranks, AI answers, competitors, our own pages, past changes and the next 30 days. It runs in Claude Code and asks before anything that costs money. The prompt lives in ',
      d.promptFile,
      '.'
    ),
    d.promptError ? h('p', { class: 'banner banner-warn' }, d.promptError) : null,
    h(
      'label',
      { class: 'stack', style: { marginTop: '8px' } },
      h('span', { class: 'small' }, `Notes for ${d.monthLabel}`),
      notes
    ),
    h(
      'div',
      { class: 'row', style: { marginTop: '8px' } },
      h(
        'button',
        { type: 'button', class: 'btn btn-primary', disabled: !d.prompt, onclick: copyPrompt },
        'Copy prompt for Claude'
      ),
      h('button', { type: 'button', class: 'btn btn-quiet', onclick: () => saveNotes() }, 'Save notes')
    ),
    past.length
      ? h(
          'details',
          { style: { marginTop: '12px' } },
          h('summary', {}, `Past reports (${past.length})`),
          h('ul', { class: 'side-list', style: { marginTop: '8px' } }, past)
        )
      : null
  );
}
