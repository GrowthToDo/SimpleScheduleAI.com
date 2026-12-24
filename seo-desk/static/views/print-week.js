import { orderedWeekItems } from './week.js';
// The week's plan as a clean page to print or save as a PDF (#/print/week). The line saying this
// week's big or small page change is used (when one is), the priorities with why each is there, the evidence, the
// recommendation and the test for each, the worries, the pages to leave alone
// this week and what is waiting. "Save as PDF" opens the browser's print dialog, where Save as PDF
// is one of the printers. The print styles in app.css hide the sidebar, the top bar and the
// buttons, and print black on white from either theme.
//
// cardLines(card) and planHeading(week) import nothing from the browser, so node tests run them.
// Every title and sentence from the server is data and goes in as text.

const STANDING = 'Search numbers show findability and credibility. They are not sales.';

// The lines of a week card, a worry or an opportunity, whatever its shape: why it is in this week's
// list (week cards only), the evidence, the recommendation and the test.
export function cardLines(card) {
  return {
    why: card?.why ?? null,
    evidence: card?.measured ?? null,
    recommendation: card?.action ?? card?.fix ?? null,
    test: card?.test ?? null,
  };
}

// A recommendation is a hypothesis unless the card says it is not (a competitor change is only
// something to read).
export const isHypothesis = (card) => card?.hypothesis !== false && !card?.competitor;

// The browser tab's title for this page (app.js reads it; the page is not in the sidebar).
export const PRINT_TITLE = "This week's plan";

// The heading lines. The range is built the way This week builds it: the server's text, else the
// start and end dates (rangeText is fmt.range in the page; a plain fallback in node).
const plainRange = (r) => r?.text ?? (r?.start && r?.end ? `${r.start} to ${r.end}` : null);

export function planHeading(week, { rangeText = plainRange } = {}) {
  const text = week.range ? rangeText(week.range) : null;
  return {
    title: `SEO plan: ${week.weekLabel}`,
    range: text ? `Numbers cover ${text}.` : null,
    through: week.through ?? null,
  };
}

const STATUS_WORD = {
  'in-progress': 'In progress',
  done: 'Done',
  snoozed: 'Snoozed',
  ignored: 'Ignored',
  'came-back': 'Came back',
};

export async function render(el, ctx) {
  const { api, h, fmt } = ctx;
  const week = await api.get('/api/week');
  ctx.envelope(week);
  const head = planHeading(week, { rangeText: fmt.range });

  const lines = (card) => {
    const l = cardLines(card);
    return h(
      'dl',
      { class: 'pw-facts' },
      l.why ? [h('dt', {}, 'Why this week'), h('dd', {}, l.why)] : null,
      l.evidence ? [h('dt', {}, 'Evidence'), h('dd', {}, l.evidence)] : null,
      l.recommendation
        ? [
            h('dt', {}, 'Recommendation'),
            h(
              'dd',
              {},
              l.recommendation,
              isHypothesis(card) ? h('span', { class: 'pw-hyp' }, ' (a hypothesis)') : null
            ),
          ]
        : null,
      l.test ? [h('dt', {}, 'How we will know'), h('dd', {}, l.test)] : null
    );
  };

  const priorities = h(
    'ol',
    { class: 'pw-list' },
    orderedWeekItems(week).map(({ card: c, change }) =>
      change
        ? h(
            'li',
            { class: 'pw-item' },
            h(
              'p',
              { class: 'pw-meta' },
              `${change.size === 'big' ? 'Big' : 'Small'} page change, Done on ${fmt.date(change.doneAt)}`
            ),
            h('h3', { class: 'pw-title' }, change.page),
            change.note ? h('p', {}, change.note) : null,
            h(
              'p',
              { class: 'pw-note' },
              `Leave alone until ${fmt.date(change.holdUntil)}. Verdict from ${fmt.date(change.judgeFrom)}.`
            )
          )
        : h(
            'li',
            { class: 'pw-item' },
            h(
              'p',
              { class: 'pw-meta' },
              [c.typeLabel ?? c.term, c.page, STATUS_WORD[c.state?.status]].filter(Boolean).join(', ')
            ),
            h('h3', { class: 'pw-title' }, c.title),
            lines(c)
          )
    )
  );

  const section = (title, body, note = null) =>
    h(
      'section',
      { class: 'pw-section' },
      h('h2', { class: 'pw-h2' }, title),
      note ? h('p', { class: 'pw-note' }, note) : null,
      body
    );

  ctx.mount(
    el,
    h(
      'div',
      { class: 'pw-tools' },
      h('a', { class: 'btn', href: '#/week' }, 'Back to This week'),
      h('button', { type: 'button', class: 'btn btn-primary', onclick: () => window.print() }, 'Save as PDF'),
      h(
        'span',
        { class: 'small muted' },
        'In the print box, pick Save as PDF as the printer. It prints black on white whichever theme you use.'
      )
    ),
    h(
      'article',
      { class: 'pw-sheet' },
      h(
        'header',
        { class: 'pw-head' },
        h('h1', { class: 'pw-h1' }, head.title),
        h(
          'p',
          { class: 'pw-sub' },
          [head.range, head.through ? `Data through ${fmt.date(head.through)}.` : 'No data pulled yet.']
            .filter(Boolean)
            .join(' ')
        ),
        h('p', { class: 'pw-sub' }, STANDING)
      ),
      section(
        `This week's priorities (${week.top5.length + (week.completedPageChanges?.length ?? 0)})`,
        h(
          'div',
          {},
          week.editStatus ? h('p', { class: 'pw-note' }, week.editStatus) : null,
          ...(week.statusLines ?? []).map((line) => h('p', { class: 'pw-note' }, line)),
          orderedWeekItems(week).length ? priorities : h('p', {}, 'Nothing needs doing this week.')
        ),
        week.locked ? 'The plan is locked.' : 'The desk proposed these. The plan is not locked yet.'
      ),
      section(
        'Worries',
        week.worries.length
          ? h(
              'ul',
              { class: 'pw-list pw-plain' },
              week.worries.map((w) => h('li', { class: 'pw-item' }, h('h3', { class: 'pw-title' }, w.title), lines(w)))
            )
          : h('p', {}, 'Nothing needs you this week.')
      ),
      (week.watching ?? []).length
        ? section(
            'Watching, nothing to do yet',
            h(
              'ul',
              { class: 'pw-list pw-plain' },
              week.watching.map((w) =>
                h('li', { class: 'pw-item' }, h('h3', { class: 'pw-title' }, w.title), h('p', {}, w.watch))
              )
            )
          )
        : null,
      section(
        `${week.leaveAloneSummary?.name ?? 'Pages to leave alone'} (${week.leaveAlone?.length ?? 0})`,
        week.leaveAlone?.length
          ? h(
              'ul',
              { class: 'pw-list pw-plain pw-compact' },
              week.leaveAlone.map((x) =>
                h('li', { class: 'pw-item' }, h('strong', {}, x.page), h('span', {}, ` ${x.reason}`))
              )
            )
          : h('p', {}, 'No page needs leaving alone.')
      ),
      section(
        'Waiting',
        week.waiting.length
          ? h(
              'ul',
              { class: 'pw-list pw-plain pw-compact' },
              week.waiting.map((w) => h('li', { class: 'pw-item' }, h('strong', {}, `${w.dateText}: `), w.title))
            )
          : h('p', {}, 'No verdicts or frozen pages are waiting.'),
        'Nothing to do here. Shown so you know it is handled.'
      )
    )
  );
}
