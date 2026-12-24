// Keywords, the By buyer tab: every search in one list, grouped by what the person is trying to get
// done, with the picked one open beside it: how sure the desk is that a person typed it, why, its
// numbers, and two boxes to correct the desk. Nothing is hidden; the chips only filter.

import { filterChips } from './panel.js';
import { listDetail, rowLine } from './list-detail.js';
import { openSearchDrawer } from './search-drawer.js';

const CHIP = { human: 'chip-accent', automated: 'chip-warn', unknown: '' };
const ROW_CHIP = { human: 'Human', automated: 'Automated' };

// The filters outlive a redraw, so saving a correction does not lose the place.
const kept = { label: 'all', task: 'all', text: '' };

// A search as shown on the page: the long dashes some of them carry become commas, like everywhere else.
const shown = (query) => query.replace(/\s*[\u2013\u2014]\s*/g, ', ');

export function buyersPanel(data, ctx) {
  const { h, fmt, api, toast } = ctx;
  const total = (s) => (s.google?.views ?? 0) + (s.bing?.views ?? 0);

  const save = async (s, body, control) => {
    control.disabled = true;
    try {
      await api.post('/api/buyer-questions', { query: s.query, ...body });
      toast(body.undo ? 'Your correction was removed.' : 'Saved. The desk uses your answer from now on.', 'success');
      await ctx.reload();
    } catch (e) {
      toast(e.message, 'error');
      if (control.isConnected) control.disabled = false;
    }
  };

  const pick = (s, name, current, options, key) =>
    h(
      'label',
      { class: 'bq-field' },
      h('span', { class: 'small muted' }, name),
      h(
        'select',
        { class: 'input', onchange: (e) => save(s, { [key]: e.target.value }, e.target) },
        options.map(([value, text]) => h('option', { value, selected: value === current }, text))
      )
    );

  const fact = (name, value) => h('div', { class: 'bq-fact' }, h('dt', {}, name), h('dd', {}, value));

  const detail = (s) =>
    h(
      'div',
      { class: 'card' },
      h('h3', { class: 'bq-query' }, shown(s.query)),
      h(
        'p',
        { class: 'row' },
        h('span', { class: `chip ${CHIP[s.label]}` }, data.labels[s.label]),
        s.corrected ? h('span', { class: 'small muted' }, 'You corrected this one.') : null
      ),
      h(
        'p',
        { class: 'small muted bq-why' },
        s.corrected && s.label !== s.deskLabel ? `The desk had said "${data.labels[s.deskLabel]}" because:` : 'Why:'
      ),
      h(
        'ul',
        { class: 'bq-reasons' },
        s.reasons.map((r) => h('li', {}, r))
      ),
      h(
        'dl',
        { class: 'bq-facts' },
        s.google
          ? fact(
              'Google',
              `shown ${fmt.plural(s.google.views, 'time', 'times')}, ${fmt.plural(s.google.clicks, 'click', 'clicks')}, average place ${fmt.position(s.google.position)}`
            )
          : null,
        s.bing
          ? fact(
              'Bing',
              `shown ${fmt.plural(s.bing.views, 'time', 'times')}, ${fmt.plural(s.bing.clicks, 'click', 'clicks')}`
            )
          : null,
        s.seen ? fact('Seen on', `${s.seen.days} of ${data.windowDays} days`) : null,
        s.seen
          ? fact('Devices', `computer ${fmt.num(s.seen.computer)}, phone or tablet ${fmt.num(s.seen.phone)}`)
          : null,
        s.pages.length
          ? fact(
              s.pages.length === 1 ? 'Page shown' : 'Pages shown',
              h(
                'ul',
                { class: 'plain-list' },
                s.pages.map((p) =>
                  h(
                    'li',
                    {},
                    h('a', { href: `#/pages?page=${encodeURIComponent(p.page)}` }, p.page),
                    ` (${fmt.num(p.views)})`
                  )
                )
              )
            )
          : null
      ),
      h(
        'div',
        { class: 'bq-fix' },
        pick(
          s,
          'What they are trying to do',
          s.task,
          data.groups.map((g) => [g.key, g.label]),
          'task'
        ),
        pick(s, 'Who typed it', s.label, Object.entries(data.labels), 'label')
      ),
      h(
        'div',
        { class: 'row' },
        s.google
          ? h(
              'button',
              { type: 'button', class: 'btn btn-small', onclick: () => openSearchDrawer(s.query, ctx) },
              'See its trend'
            )
          : null,
        s.corrected
          ? h(
              'button',
              {
                type: 'button',
                class: 'btn btn-small btn-quiet',
                onclick: (e) => save(s, { undo: true }, e.currentTarget),
              },
              'Undo my correction'
            )
          : null
      )
    );

  const row = (s) =>
    rowLine(h, {
      title: shown(s.query),
      note: [
        ROW_CHIP[s.label] ? h('span', { class: `chip bq-row-chip ${CHIP[s.label]}` }, ROW_CHIP[s.label]) : null,
        h('span', {}, fmt.num(total(s))),
      ],
      noteTitle: `Shown ${fmt.plural(total(s), 'time', 'times')}. ${data.labels[s.label]}.`,
    });

  const listBox = h('div', { class: 'bq-list' });
  const chipBox = h('div', {});
  const matches = (s) =>
    (kept.task === 'all' || s.task === kept.task) && (!kept.text || s.key.includes(kept.text.toLowerCase()));
  const draw = () => {
    const inView = data.groups.map((g) => ({ ...g, searches: g.searches.filter(matches) }));
    const all = inView.flatMap((g) => g.searches);
    const n = (label) => all.filter((s) => s.label === label).length;
    chipBox.replaceChildren(
      filterChips(h, {
        label: 'Who typed it',
        options: [
          { key: 'all', label: 'All', count: all.length },
          ...Object.entries(data.labels).map(([key, label]) => ({ key, label, count: n(key) })),
        ],
        current: kept.label,
        onPick: (key) => {
          kept.label = key;
          draw();
        },
      })
    );
    const groups = inView.map((g) => ({
      title: g.label,
      items: g.searches.filter((s) => kept.label === 'all' || s.label === kept.label),
    }));
    listBox.replaceChildren(
      groups.some((g) => g.items.length)
        ? listDetail(h, {
            groups,
            keyOf: (s) => s.key,
            rowOf: row,
            detailOf: detail,
            label: 'Searches',
            memoryKey: `buyers:${kept.task}:${kept.label}`,
            keepPlace: !kept.text,
            first: 5,
            step: 10,
            noun: ['search', 'searches'],
          })
        : h(
            'p',
            { class: 'empty' },
            data.counts.all ? 'Nothing matches. Clear the filters.' : 'No search has been pulled yet.'
          )
    );
  };

  const search = h('input', {
    class: 'input',
    type: 'search',
    placeholder: 'Search',
    value: kept.text,
    'aria-label': 'Search these searches',
    'data-search': true,
    oninput: (e) => {
      kept.text = e.target.value.trim();
      draw();
    },
  });
  const job = h(
    'select',
    {
      class: 'input bq-job',
      'aria-label': 'What they are trying to do',
      onchange: (e) => {
        kept.task = e.target.value;
        draw();
      },
    },
    h('option', { value: 'all', selected: kept.task === 'all' }, 'Everything they are trying to do'),
    data.groups.map((g) =>
      h('option', { value: g.key, selected: kept.task === g.key }, `${g.label} (${fmt.num(g.searches.length)})`)
    )
  );
  draw();

  return h(
    'div',
    {},
    h(
      'p',
      { class: 'section-note', style: { marginBottom: '10px' } },
      `What people were trying to do when Google or Bing showed the site, ${fmt.range(data.range)}. ${data.note}`
    ),
    data.seenKnown || !data.counts.all
      ? null
      : h(
          'p',
          { class: 'banner banner-warn' },
          'The days and devices of each search have not been pulled yet, so no search can be called automated. Press Refresh now at the top.'
        ),
    h('div', { class: 'toolbar bq-tools' }, h('div', { class: 'grow' }, search), job),
    chipBox,
    listBox
  );
}
