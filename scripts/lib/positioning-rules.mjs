/**
 * Positioning-registry drift patterns (docs/seo/positioning-registry.md).
 * All WARN-severity by design: these are judgment-adjacent phrasing calls,
 * not deterministic factual errors. A unit of text violates when `trigger`
 * matches AND (`bad` matches OR `requires` fails), unless `unless` matches or
 * the line has `<!-- positioning-ok -->`. `requires` may be one regex or an
 * array of regexes that must all match. The unit is the whole line by
 * default; rules with `scope: 'sentence'` test each sentence of the line on
 * its own. Rules with `serviceOnly: true` are skipped when the caller says
 * the copy is the software's own (`{ offer: 'product' }`, i.e. /product).
 * Mirrors the shape of scripts/lib/facts-rules.mjs. Grow this table whenever
 * a new recurring positioning drift enters the registry's mapping table.
 *
 * Two offers (DECISIONS 2026-12-30): the service (flat $1,000 / $1,500 a
 * month, up to 40 nurses) and the software at /product ($10 per user). The
 * rules below flag copy that attaches one offer's terms to the other.
 */

// A sentence names the software when it says one of these. "$10 per user" and
// "self-serve" name the app themselves, so they are never a product-mode leak.
const NAMES_SOFTWARE = /\bsoftware\b|\bapp\b|self-serve|\/product\b|\bper[- ]user\b/i;
const NAMES_SERVICE = /\bservice\b/i;

export const POSITIONING_RULES = [
  {
    id: 'product-mode-leak',
    scope: 'sentence',
    serviceOnly: true,
    trigger: /guided setup session|facility license|runs in the browser, no installation/i,
    bad: /guided setup session|facility license|runs in the browser, no installation/i,
    requires: null,
    unless: NAMES_SOFTWARE,
    anchor: 'positioning-registry.md#mapping-table',
    message:
      'software-only phrase in a sentence that does not name the software; name the app or use the registry service column',
  },
  {
    id: 'stale-rule-count',
    trigger: /\b2[12] (automated )?rule checks\b/i,
    bad: /\b2[12] (automated )?rule checks\b/i,
    requires: null,
    anchor: 'positioning-registry.md#mapping-table',
    message: 'stale rule count; both offers run 23 automated rule checks (14 safety, 9 fairness)',
  },
  {
    id: 'mixed-offer-pricing',
    scope: 'sentence',
    trigger: /^(?=.*\bper[- ]user\b)(?=.*(\bflat\b|\$1,000|\$1,500|no per-nurse fees))/i,
    bad: null,
    requires: [NAMES_SERVICE, /\bsoftware\b|\bapp\b/i],
    anchor: 'positioning-registry.md#mapping-table',
    message:
      'per-user price and service price terms in one sentence without both offer labels ("service" and "software"/"app")',
  },
  {
    id: 'service-two-minutes',
    scope: 'sentence',
    trigger: /\b(two|2) minutes\b/i,
    bad: /\bservice\b|scheduling team|\bour team\b/i,
    requires: null,
    unless: NAMES_SOFTWARE,
    anchor: 'positioning-registry.md#mapping-table',
    message:
      '"under two minutes" is the software\'s callout shortlist only; the service is 1 hour in business hours, 3 hours after hours',
  },
  {
    id: 'texas-limit',
    scope: 'sentence',
    trigger:
      /outside (of )?Texas(?!['’]s)|\bTexas[- ]only\b|covers Texas only|not (a|the) (right |good )?fit[^.]{0,80}\bTexas\b/i,
    bad: /SimpleScheduleAI|\bwe\b|\bwe['’]re\b|\bour\b|\bthe (service|software|app)\b/i,
    requires: null,
    unless: /\bwelcome\b|\btalk to us\b/i,
    anchor: 'positioning-registry.md#mapping-table',
    message:
      'Texas is the focus, not a limit: "We focus on Texas Critical Access Hospitals; hospitals in other states are welcome."',
  },
  {
    id: 'nurse-cap-unscoped',
    scope: 'sentence',
    trigger:
      /\b21 ?(to|-|\u2013) ?40 nurses\b|\b(up to|over|above|more than|beyond|no more than|cap(ped)? at|maximum of) 40 nurses\b|\b40[- ]nurse (cap|limit|maximum)\b/i,
    bad: null,
    requires: NAMES_SERVICE,
    anchor: 'positioning-registry.md#mapping-table',
    message: 'the 40-nurse cap is the service\'s only; say "service" in the sentence (the software has no user cap)',
  },
  {
    id: 'triad-drift',
    trigger: /AI builds (your|the) schedule/i,
    bad: null,
    requires: /our scheduling team (checks|reviews)/i,
    anchor: 'positioning-registry.md#mapping-table',
    message: 'triad must use registry wording "AI builds your schedule, our scheduling team checks it, you approve"',
  },
  {
    id: 'novel-service-promise',
    trigger: /we (configure|handle|manage|take care of|deliver|run) [^.\n]{0,50}for you/i,
    bad: /we (configure|handle|manage|take care of|deliver|run) [^.\n]{0,50}for you/i,
    requires: null,
    anchor: 'positioning-registry.md#authoring-rules-for-new-service-mode-content-blogs-and-pages',
    message: 'novel we-do-X-for-you construction; use a registry service token or add one',
  },
  {
    id: 'retired-demo-wording',
    trigger: /live demo/i,
    bad: /live demo/i,
    requires: null,
    anchor: 'positioning-registry.md#mapping-table',
    message: 'founder rule; "interactive demo" only',
  },
];

// Split a line into sentences: after . ! or ? followed by space and a capital,
// quote, bracket, digit or markdown marker. Rough by design (WARN-only rules).
export function splitSentences(text) {
  return text.split(/(?<=[.!?])\s+(?=[A-Z0-9"'“(*[_$])/);
}

function violates(r, unit) {
  if (!r.trigger.test(unit)) return false;
  if (r.unless && r.unless.test(unit)) return false;
  const isBad = r.bad ? r.bad.test(unit) : false;
  const reqs = r.requires ? [].concat(r.requires) : [];
  const missing = reqs.some((re) => !re.test(unit));
  return isBad || missing;
}

export function checkPositioning(body, { offer = 'service' } = {}) {
  const violations = [];
  const lines = body.split(/\r?\n/);
  lines.forEach((text, i) => {
    if (text.includes('<!-- positioning-ok -->')) return;
    let sentences = null;
    for (const r of POSITIONING_RULES) {
      if (r.serviceOnly && offer === 'product') continue;
      let hit;
      if (r.scope === 'sentence') {
        sentences ??= splitSentences(text);
        hit = sentences.find((s) => violates(r, s));
      } else if (violates(r, text)) {
        hit = text;
      }
      if (hit !== undefined)
        violations.push({
          line: i + 1,
          id: r.id,
          text: hit.trim().slice(0, 120),
          anchor: r.anchor,
          message: r.message,
        });
    }
  });
  return violations;
}
