// AI visibility: are AI assistants naming and citing us?
//
// One plain sentence from the data, four big numbers, the split by kind of question and by
// assistant (GET /api/ai-visibility: counts only, never a share), the monthly AI search check (one
// fold, ai-audit.js), the answers-over-time line, the money
// keyword table, Google's own AI Overviews and AI Mode numbers from Search Console, visits that came
// from AI assistants, the Search Console CSV import and the
// paid citation check (confirm first, then poll the job and show its output).

import { lineChart } from '../chart.js';
import { dataTable } from './table.js';
import { filterChips, panelHead } from './panel.js';
import { showFirst } from './show-more.js';
import { jobBlock, tile, daysText } from './jobs.js';
import { withSpendLine } from './spend.js';
import { auditFold } from './ai-audit.js';

const CSS = `
.ai-chart { margin-top: 12px; }
.ai-import { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 12px; }
.ai-import input[type='file'] { max-width: 100%; font-size: 14px; }
.ai-snapshots { margin-top: 16px; }
.bc-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 32px; margin-top: 14px; }
.bc-cols h3 { font-size: 14px; font-weight: 650; margin: 0 0 6px; }
.bc-rows { list-style: none; margin: 0; padding: 0; }
.bc-rows li { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 5px 0; border-bottom: 1px solid var(--line); }
.bc-text { min-width: 0; overflow-wrap: anywhere; }
.bc-count { white-space: nowrap; color: var(--muted); font-variant-numeric: tabular-nums; }
@media (max-width: 700px) { .bc-cols { grid-template-columns: minmax(0, 1fr); } }
`;

const cleanDomain = (d) => String(d).replace(/^www\./, '');

// The keyword checks of one kind or assistant as "among the sources cited in N of M keyword
// checks", only when there are enough of them (keywordEnough, 3 or more); else not enough data yet.
// A keyword check never tests whether an answer names us. The listed answers are a count on their
// own and are never put over a total.
export function keywordShare(row) {
  if (!row?.keywordEnough || typeof row.keywordCited !== 'number') return 'not enough data yet';
  return `among the sources cited in ${row.keywordCited} of ${row.keywordChecked} keyword checks`;
}

export async function render(el, ctx) {
  const { api, h, fmt } = ctx;
  const [data, jobs, split, audit] = await Promise.all([
    api.get('/api/ai'),
    api.get('/api/jobs'),
    // A failing split costs only its own section, never the whole page.
    api.get('/api/ai-visibility').catch(() => null),
    api.get('/api/ai-audit').catch(() => null),
  ]);
  ctx.envelope(data);

  const check = jobBlock(ctx, jobs, 'citations', {
    label: 'Run citation check',
    primary: true,
    confirm: {
      title: 'Run the AI citation check?',
      // Built at the click, so the month line is current; if /api/spend fails the text is unchanged.
      body: async () =>
        withSpendLine(
          `This reads a stored set of AI answers (each with its own date) for our name and the money keywords, and costs ${data.check.cost}.\n\n` +
            `It adds one line to ${data.check.writes.join(', ')}, a file tracked in git, so it will show up as a change to commit.\n\n` +
            'Nothing else changes.',
          await api.get('/api/spend').catch(() => null)
        ),
      confirmLabel: `Run it (${data.check.cost})`,
    },
  });

  const last = data.latestCheck;
  // The one "N of M" for money keywords is the server's, gated at its minimum number of checks.
  const money = data.moneyCitations ?? { checked: 0, cited: null, enough: false, text: '' };
  const visits = data.visitsFromAi;

  ctx.mount(
    el,
    h('style', {}, CSS),
    h(
      'div',
      { class: 'page-head' },
      h(
        'div',
        {},
        h('h1', { class: 'page-title' }, 'AI visibility'),
        h('p', { class: 'page-sub' }, headline(data)),
        money.checked ? h('p', { class: 'page-sub', style: { marginTop: '2px' } }, money.text) : null,
        last?.answersText ? h('p', { class: 'page-sub', style: { marginTop: '2px' } }, last.answersText) : null
      ),
      h('div', { class: 'row' }, check.button)
    ),
    check.panel,
    data.empty
      ? h(
          'p',
          { class: 'banner banner-warn' },
          'No data has been pulled yet. Press Refresh now at the top of the page.'
        )
      : null,
    h(
      'section',
      { class: 'section', style: { marginTop: '24px' }, 'aria-label': 'AI answers in numbers' },
      h(
        'div',
        { class: 'tiles' },
        ...assistants(data).map((p) =>
          p.checked
            ? tile(h, `${p.label} named us in at least`, fmt.num(p.n), last ? `at the check on ${last.dateText}` : '')
            : tile(
                h,
                `${p.label} named us in at least`,
                'not checked this time',
                last ? `at the check on ${last.dateText}` : '',
                {
                  text: true,
                }
              )
        ),
        tile(
          h,
          'Money keywords that cite us',
          // The server's gated pair: "N of M" only when there are enough keyword checks.
          money.enough ? `${money.cited} of ${money.checked}` : money.checked ? fmt.NOT_ENOUGH : 'none checked',
          last ? `at the check on ${last.dateText}` : 'run the citation check first',
          { text: !money.enough }
        ),
        tile(
          h,
          'Visits from AI assistants',
          visits.total === null ? fmt.NOT_ENOUGH : fmt.num(visits.total),
          visits.total === null
            ? ''
            : `${fmt.range(visits.range)}; ${fmt.num(visits.prevTotal)} in the 28 days before${visits.prevRange ? `, ${fmt.range(visits.prevRange)}` : ''}`,
          { text: visits.total === null }
        ),
        tile(
          h,
          'Last citation check',
          last ? last.dateText : 'never',
          last ? daysText(last.daysAgo) : 'press Run citation check',
          { text: true }
        )
      )
    ),
    googleAiSection(data.googleAi, ctx),
    splitSection(split, ctx),
    auditFold(audit, ctx),
    trendSection(data, ctx),
    keywordSection(data, ctx),
    bingCopilotSection(data.bingCopilot, ctx),
    visitsSection(data, ctx),
    importSection(data, ctx)
  );

  check.resume();
}

// By kind of question and by assistant, from the newest saved check. Counts only.
function splitSection(split, ctx) {
  const { h, fmt } = ctx;
  if (!split || split.empty || !split.byKind) return null;
  const table = (title, rows, nameOf) =>
    h(
      'div',
      { class: 'panel' },
      h('div', { class: 'section-head' }, h('h3', { class: 'section-title' }, title)),
      h(
        'div',
        { class: 'table-wrap' },
        h(
          'table',
          { class: 'table table-flush table-compact', 'aria-label': title },
          h(
            'thead',
            {},
            h(
              'tr',
              {},
              h('th', { scope: 'col' }, title === 'By assistant' ? 'Assistant' : 'Kind of question'),
              h('th', { scope: 'col', class: 'num', title: 'Answers the check listed that named us' }, 'Named us in'),
              h('th', { scope: 'col', class: 'num', title: 'How many of those listed a page of ours' }, 'Linked to us'),
              h('th', { scope: 'col', title: 'Only the money keyword checks can miss' }, 'Keyword checks')
            )
          ),
          h(
            'tbody',
            {},
            rows.map((r) =>
              h(
                'tr',
                { title: r.text },
                h('td', { class: 'cell-wrap' }, nameOf(r)),
                h('td', { class: 'num' }, fmt.plural(r.listed, 'answer', 'answers')),
                h('td', { class: 'num' }, fmt.num(r.listedLinked)),
                h('td', { class: 'muted' }, keywordShare(r))
              )
            )
          )
        )
      )
    );
  return h(
    'section',
    { class: 'section' },
    h(
      'div',
      { class: 'section-head' },
      h('h2', { class: 'section-title' }, 'Where we are named'),
      split.lastCheck ? h('span', { class: 'section-note' }, `From the check on ${split.lastCheck.dateText}.`) : null
    ),
    h(
      'div',
      { class: 'cols-even section-first' },
      table('By kind of question', split.byKind, (r) => r.label),
      table('By assistant', split.byAssistant ?? [], (r) => r.assistant)
    ),
    split.note ? h('p', { class: 'tiles-note' }, split.note) : null
  );
}

function headline(data) {
  const last = data.latestCheck;
  const latest = data.trend.at(-1);
  if (!last || !latest) {
    return 'No citation check has been recorded yet. Press Run citation check to read the stored AI answers for the money keywords.';
  }
  const when = `at the last check on ${last.dateText} (${daysText(last.daysAgo)})`;
  return assistants(data)
    .map((p, i) => {
      const tail = i === 0 ? ` ${when}` : '';
      if (!p.checked) return `${p.label}: not checked this time${tail}.`;
      return p.n > 0
        ? `${p.label} named us in at least ${p.n} ${p.n === 1 ? 'answer' : 'answers'}${tail}.`
        : `${p.label} was not named in the answers listed${tail}.`;
    })
    .join(' ');
}

// Each assistant at the latest check. The check says which assistants it asked (engines); an older
// line that does not say counts one as asked when it named us or was asked about a money keyword.
export function assistants(data) {
  const latest = data.trend.at(-1);
  const engines = data.latestCheck?.engines;
  const asked = new Set(
    Array.isArray(engines) ? engines : (data.moneyKeywords ?? []).flatMap((k) => k.platforms.map((p) => p.platform))
  );
  return data.platforms
    .map((p) => {
      const n = latest?.byPlatform?.[p.platform] ?? 0;
      return { label: p.label, n, checked: n > 0 || asked.has(p.platform) };
    })
    .sort((a, b) => Number(b.checked) - Number(a.checked) || b.n - a.n);
}

// ------------------------------------------------------------------ answers over time

function trendSection(data, ctx) {
  const { h } = ctx;
  const box = h('div', { class: 'ai-chart' });
  const seriesFor = (key) =>
    data.trend.map((t) => ({ date: t.date, value: key === 'all' ? t.total : (t.byPlatform[key] ?? 0) }));
  const labelFor = (key) =>
    key === 'all'
      ? 'Answers that name us, all assistants together, at least'
      : `Answers that name us on ${data.platforms.find((p) => p.platform === key)?.label}, at least`;
  const chart = lineChart(box, { series: seriesFor('all'), label: labelFor('all') });

  const choices = [
    { key: 'all', label: 'All assistants' },
    ...data.platforms.map((p) => ({ key: p.platform, label: p.label })),
  ];
  const chips = h('div', {});
  const draw = (current) => {
    chips.replaceChildren(
      filterChips(h, {
        label: 'Show one assistant',
        options: choices,
        current,
        onPick: (key) => {
          chart.update({ series: seriesFor(key), label: labelFor(key) });
          draw(key);
        },
      })
    );
  };
  draw('all');

  return h(
    'section',
    { class: 'section' },
    h(
      'div',
      { class: 'section-head' },
      h('h2', { class: 'section-title' }, 'Answers that name us, over time'),
      h('span', { class: 'section-note' }, data.atLeastNote)
    ),
    data.platforms.length > 1 ? chips : null,
    data.trend.length
      ? box
      : h('p', { class: 'empty' }, 'No check has been recorded yet. Run the citation check to start this line.')
  );
}

// ------------------------------------------------------------------ money keywords

function keywordSection(data, ctx) {
  const { h } = ctx;
  const keywords = data.moneyKeywords ?? [];
  const platforms = [...new Map(keywords.flatMap((k) => k.platforms).map((p) => [p.platform, p.label])).entries()].map(
    ([platform, label]) => ({ platform, label })
  );

  const domains = (k, field) => [
    ...new Set(k.platforms.flatMap((p) => p[field].map((d) => cleanDomain(d.domain))).filter(Boolean)),
  ];
  const rows = keywords.map((k) => {
    const row = {
      keyword: k.keyword,
      competitors: domains(k, 'competitors').slice(0, 5).join(', '),
      sources: domains(k, 'sources').slice(0, 5).join(', '),
    };
    for (const p of platforms) {
      const hit = k.platforms.find((x) => x.platform === p.platform);
      row[`p_${p.platform}`] = !hit
        ? 'Not checked'
        : hit.cited
          ? hit.rank
            ? `Among cited sources, place ${hit.rank}`
            : 'Among cited sources'
          : 'Not among cited sources';
    }
    return row;
  });

  const columns = [
    { key: 'keyword', label: 'Money keyword', wrap: true },
    ...platforms.map((p) => ({
      key: `p_${p.platform}`,
      label: p.label,
      format: (v) => h('span', { class: `chip${v.startsWith('Among') ? ' chip-accent' : ''}` }, v),
    })),
    {
      key: 'competitors',
      label: 'Competitors named instead',
      wrap: true,
      format: (v) => (v ? v : h('span', { class: 'muted' }, 'none listed')),
    },
    {
      key: 'sources',
      label: 'Top sources the answers cite',
      wrap: true,
      format: (v) => (v ? v : h('span', { class: 'muted' }, 'none listed')),
    },
  ];

  const box = h('div', {});
  dataTable(box, {
    columns,
    rows,
    label: 'Money keywords in AI answers',
    emptyText: 'No money keywords have been checked yet.',
  });
  return h(
    'section',
    { class: 'section' },
    h(
      'div',
      { class: 'section-head' },
      h('h2', { class: 'section-title' }, 'Are we cited for the money keywords?'),
      h(
        'span',
        { class: 'section-note' },
        data.keywordCheck
          ? (data.keywordCheck.note ?? `From the check on ${data.keywordCheck.dateText}.`)
          : data.latestCheck
            ? `From the check on ${data.latestCheck.dateText}.`
            : ''
      )
    ),
    box
  );
}

// ------------------------------------------------------------------ Google AI Overviews and AI Mode

// One plain sentence for the latest 28 days.
export function googleAiSentence(g) {
  const c = g.cur;
  const shown = `${c.impressions.toLocaleString('en-US')} ${c.impressions === 1 ? 'time' : 'times'}`;
  const clicks = `${c.clicks.toLocaleString('en-US')} ${c.clicks === 1 ? 'click' : 'clicks'}`;
  const share =
    typeof c.share === 'number'
      ? ` That is ${(c.share * 100).toFixed(c.share > 0 && c.share < 0.1 ? 1 : 0)}% of all the times Google showed us in that time.`
      : '';
  return `From ${c.range.text}, Google showed our pages in its AI features ${shown} and they brought ${clicks}.${share}`;
}

// Search Console's numbers for Google's AI features (GET /api/ai `googleAi`): null before the first
// read, {error} when it could not be read, else the numbers. Clicks and times shown only: Google gives
// no positions and no searches here, and the section says so.
export function googleAiSection(g, ctx) {
  const { h, fmt } = ctx;
  const line = (text) => h('p', { class: 'muted small', style: { margin: '0 0 8px' } }, text);
  const head = (extra = {}) => panelHead(h, { title: 'Google AI Overviews and AI Mode', ...extra });
  if (!g) {
    return h(
      'section',
      { class: 'section' },
      head(),
      line("No numbers for Google's AI features read yet. They arrive with the next Search Console refresh.")
    );
  }
  if (g.error) return h('section', { class: 'section' }, head(), line(g.error));

  const before = (w) => (g.prev ? `${fmt.num(g.prev[w])} in the 28 days before, ${fmt.range(g.prev.range)}` : '');
  const box = h('div', { class: 'ai-chart' });
  const seriesFor = (key) => g.series.map((d) => ({ date: d.date, value: d[key] }));
  const labelFor = (key) =>
    key === 'clicks' ? "Clicks from Google's AI features per day" : "Times shown in Google's AI features per day";
  const chart = lineChart(box, { series: seriesFor('impressions'), label: labelFor('impressions') });
  const chips = h('div', {});
  const draw = (current) =>
    chips.replaceChildren(
      filterChips(h, {
        label: 'Show on the chart',
        options: [
          { key: 'impressions', label: 'Times shown' },
          { key: 'clicks', label: 'Clicks' },
        ],
        current,
        onPick: (key) => {
          chart.update({ series: seriesFor(key), label: labelFor(key) });
          draw(key);
        },
      })
    );
  draw('impressions');

  const pages = g.pages.length
    ? showFirst(h, g.pages, {
        first: 10,
        noun: ['page', 'pages'],
        tag: 'ul',
        listClass: 'bc-rows',
        render: (r) =>
          h(
            'li',
            {},
            h('a', { class: 'page-path bc-text', href: `#/pages?page=${encodeURIComponent(r.page)}` }, r.page),
            h(
              'span',
              { class: 'bc-count' },
              `${fmt.plural(r.impressions, 'time', 'times')} shown, ${fmt.plural(r.clicks, 'click', 'clicks')}`
            )
          ),
      })
    : line('No page was shown in AI features in these days.');

  return h(
    'section',
    { class: 'section' },
    head({ updated: g.pulledAt }),
    line(`From Search Console. ${g.about}`),
    g.note ? line(g.note) : null,
    h('p', { style: { margin: '0 0 12px' } }, googleAiSentence(g)),
    h(
      'div',
      { class: 'tiles' },
      tile(
        h,
        "Times shown in Google's AI features",
        fmt.num(g.cur.impressions),
        `${fmt.range(g.cur.range)}${before('impressions') ? `; ${before('impressions')}` : ''}`
      ),
      tile(
        h,
        "Clicks from Google's AI features",
        fmt.num(g.cur.clicks),
        `${fmt.range(g.cur.range)}${before('clicks') ? `; ${before('clicks')}` : ''}`
      ),
      tile(
        h,
        'Share of all Google times shown',
        typeof g.cur.share === 'number' ? fmt.share(g.cur.share) : fmt.NOT_ENOUGH,
        typeof g.cur.share === 'number'
          ? `${fmt.range(g.cur.range)}; out of ${fmt.num(g.cur.allImpressions)} times shown in all of Google search`
          : fmt.range(g.cur.range),
        { text: typeof g.cur.share !== 'number' }
      ),
      tile(
        h,
        'Since Google started counting',
        fmt.num(g.all.impressions),
        `times shown and ${fmt.plural(g.all.clicks, 'click', 'clicks')}, ${fmt.range(g.all.range)}`
      )
    ),
    h(
      'div',
      { class: 'section-head', style: { marginTop: '16px' } },
      h('h3', { class: 'section-title' }, 'Every day'),
      h(
        'span',
        { class: 'section-note' },
        `${fmt.range(g.all.range)}. Google has no AI numbers before 18 May 2026. A day Google left out counts as 0.`
      )
    ),
    chips,
    box,
    h(
      'div',
      { class: 'section-head', style: { marginTop: '16px' } },
      h('h3', { class: 'section-title' }, 'Pages Google showed in its AI features'),
      h('span', { class: 'section-note' }, `${fmt.range(g.pagesRange)}, most times shown first.`)
    ),
    line(g.pagesNote),
    pages
  );
}

// ------------------------------------------------------------------ Bing and Copilot (Clarity)

// One plain sentence. A citation is one time an answer linked one of our pages, and one answer can cite
// a page more than once, so this says "cited our pages N times", never a number of answers.
export function bingSentence(b) {
  const times = `${b.citations.toLocaleString('en-US')} ${b.citations === 1 ? 'time' : 'times'}`;
  const share = typeof b.share === 'number' ? `, ${Math.round(b.share)}% of all the sources those answers cited` : '';
  const when = b.dateText ? ` to ${b.dateText}` : '';
  return `In the 28 days${when}, their answers cited our pages ${times}${share}.`;
}

// Citations from Microsoft Clarity for Copilot and Bing's AI answers (GET /api/ai `bingCopilot`): null
// before the first read, {error} when it could not be read, else the numbers. No buttons but Show more.
export function bingCopilotSection(b, ctx) {
  const { h } = ctx;
  const line = (text) => h('p', { class: 'muted small', style: { margin: '0 0 8px' } }, text);
  const head = (extra = {}) => panelHead(h, { title: 'Bing and Copilot', ...extra });
  if (!b) {
    return h(
      'section',
      { class: 'section' },
      head(),
      line('No Bing or Copilot citations read yet. They arrive with the next refresh.')
    );
  }
  if (b.error) return h('section', { class: 'section' }, head(), line(b.error));

  const list = (title, rows, noun, rowOf) =>
    h(
      'div',
      {},
      h('h3', {}, title),
      h(
        'div',
        { class: 'bc-list' },
        rows.length
          ? showFirst(h, rows, {
              first: 5,
              noun,
              tag: 'ul',
              listClass: 'bc-rows',
              render: (r) =>
                h(
                  'li',
                  {},
                  rowOf(r),
                  h(
                    'span',
                    { class: 'bc-count' },
                    `${r.citations.toLocaleString('en-US')} ${r.citations === 1 ? 'citation' : 'citations'}`
                  )
                ),
            })
          : line('None in this period.')
      )
    );

  return h(
    'section',
    { class: 'section' },
    head({ count: b.citations, updated: b.updated }),
    line(
      "From Microsoft Clarity: Copilot and Bing's AI answers, and partners that use Bing. It does not cover ChatGPT, Gemini or Perplexity."
    ),
    b.note ? line(`${b.note} These numbers are from the last read that worked.`) : null,
    h('p', { style: { margin: '0' } }, bingSentence(b)),
    h(
      'div',
      { class: 'bc-cols' },
      list('Questions that cited us', b.queries, ['question', 'questions'], (r) =>
        h('span', { class: 'bc-text' }, r.query)
      ),
      list('Pages they cited', b.pages, ['page', 'pages'], (r) =>
        h('a', { class: 'page-path bc-text', href: `#/pages?page=${encodeURIComponent(r.page)}` }, r.page)
      )
    )
  );
}

// ------------------------------------------------------------------ visits from AI assistants

function visitsSection(data, ctx) {
  const { h, fmt } = ctx;
  const v = data.visitsFromAi;
  const total = v.bySource.reduce((s, r) => s + r.sessions, 0);
  const box = h('div', { class: 'ai-chart' });
  lineChart(box, { series: v.series, label: 'Visits from AI assistants per day' });
  return h(
    'section',
    { class: 'section' },
    h(
      'div',
      { class: 'section-head' },
      h('h2', { class: 'section-title' }, 'Visits from AI assistants'),
      h(
        'span',
        { class: 'section-note' },
        `The sources below cover ${fmt.range(v.range)}. The line shows every day with a visit.`
      )
    ),
    h(
      'div',
      { class: 'cols' },
      h(
        'div',
        {},
        total
          ? h(
              'ul',
              { class: 'share-list', style: { marginTop: '0' } },
              v.bySource.map((r) =>
                h(
                  'li',
                  {},
                  h(
                    'div',
                    { class: 'share-head' },
                    h('span', { class: 'page-path' }, r.source),
                    h(
                      'span',
                      { class: 'num muted' },
                      h('strong', { style: { color: 'var(--ink)' } }, fmt.num(r.sessions)),
                      r.sessions === 1 ? ' visit' : ' visits'
                    )
                  ),
                  h(
                    'div',
                    { class: 'bar' },
                    h('span', { style: { width: `${Math.round((r.sessions / total) * 100)}%` } })
                  )
                )
              )
            )
          : h('p', { class: 'empty' }, `No visits from AI assistants were recorded from ${fmt.range(v.range)}.`)
      ),
      h('div', {}, box)
    )
  );
}

// ------------------------------------------------------------------ the Search Console CSV

function importSection(data, ctx) {
  const { h, api, fmt } = ctx;
  const imp = data.imports;
  const file = h('input', {
    type: 'file',
    accept: '.csv,text/csv',
    'aria-label': 'Choose the CSV file from Search Console',
  });
  const button = h(
    'button',
    {
      type: 'button',
      class: 'btn',
      onclick: async () => {
        const f = file.files?.[0];
        if (!f) {
          ctx.toast('Choose the CSV file first.', 'error');
          return;
        }
        button.disabled = true;
        try {
          const res = await api.post('/api/ai/import', await f.text());
          ctx.toast(
            `Imported ${fmt.plural(res.rowCount, 'row', 'rows')} as the snapshot for ${fmt.date(res.date)}.`,
            'success'
          );
          await ctx.reload();
        } catch (e) {
          ctx.toast(e.message, 'error');
          button.disabled = false;
        }
      },
    },
    'Import this file'
  );

  const totalsText = (t) =>
    Object.entries(t ?? {})
      .map(([k, v]) => `${k} ${fmt.num(v)}`)
      .join(', ');

  let latest = null;
  if (imp.latest) {
    const numeric = new Set(Object.keys(imp.latest.totals ?? {}));
    const box = h('div', {});
    dataTable(box, {
      label: 'Latest imported Generative AI report',
      columns: imp.latest.columns.map((c) => ({
        key: c,
        label: c,
        wrap: !numeric.has(c),
        align: numeric.has(c) ? 'right' : undefined,
        format: numeric.has(c) ? (v) => (v === '' ? '' : String(v)) : undefined,
      })),
      rows: imp.latest.rows,
      pageSize: 10,
    });
    latest = h(
      'div',
      { class: 'ai-snapshots' },
      h(
        'h3',
        { style: { fontSize: '16px', marginBottom: '6px' } },
        `Latest file, imported ${fmt.date(imp.latest.date)}`
      ),
      h(
        'p',
        { class: 'muted small', style: { marginBottom: '8px' } },
        `${fmt.plural(imp.latest.rowCount, 'row', 'rows')}. The table shows the first 50.`
      ),
      box
    );
  }

  return h(
    'section',
    { class: 'section' },
    h(
      'div',
      { class: 'section-head' },
      h('h2', { class: 'section-title' }, "Google's Generative AI report"),
      h(
        'span',
        { class: 'section-note' },
        imp.count ? `${fmt.plural(imp.count, 'snapshot', 'snapshots')} kept so far.` : 'Nothing imported yet.'
      )
    ),
    h(
      'p',
      {},
      'The desk now reads these numbers from Search Console by itself (see Google AI Overviews and AI Mode above). You can still keep a copy of the report: in Search Console, open the Generative AI report, press Export and choose Download CSV, then pick that file here. Each file is kept as a dated snapshot.'
    ),
    h('div', { class: 'ai-import' }, file, button),
    imp.trend.length
      ? h(
          'ul',
          { class: 'side-list ai-snapshots' },
          [...imp.trend]
            .reverse()
            .map((t) =>
              h(
                'li',
                {},
                h('span', { class: 'side-date' }, t.dateText),
                h(
                  'div',
                  { class: 'small muted' },
                  `${fmt.plural(t.rowCount, 'row', 'rows')}${totalsText(t.totals) ? `. Totals: ${totalsText(t.totals)}` : ''}`
                )
              )
            )
        )
      : null,
    latest
  );
}
