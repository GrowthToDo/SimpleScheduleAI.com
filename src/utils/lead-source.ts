// Where a lead came from. Shared by every lead form: contact page, template request,
// calculator breakdown and the simulator (founder-approved 2026-12-24).
//
// The layout calls rememberVisit() on every page. It keeps four short facts about THIS visit in
// sessionStorage, which the browser clears when the tab closes. There are no cookies and no
// visitor id, and nothing leaves the browser unless the visitor submits a form.
//
// The label words below ("Heard about us", "First page", "Came from", "Campaign") are read back
// by the lead tracker (intake.py) and written by the leads Apps Script
// (docs/ops/leads-apps-script.md). Change them in all three places or in none.

export const HEARD_LABEL = 'How did you hear about us? (optional)';

export const HEARD_OPTIONS = [
  'Search engine (Google, Bing)',
  'AI assistant (ChatGPT, Copilot, Gemini, Claude)',
  'A colleague or another hospital',
  'An email, call or message from us',
  'Something else',
];

export interface Visit {
  firstPage: string;
  cameFrom: string;
  campaign: string;
}

const KEY = 'ssai-visit';
const OWN_PAGE = 'another page on our site';
const OWN_HOST = /(^|\.)simplescheduleai\.com$/;

/** One line of plain text, short, with no control characters. */
const clean = (value: unknown, max = 120) =>
  String(value ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .trim()
    .slice(0, max);

/** Read one page view. Only the host of the referring site is kept, never its full address. */
export function readVisit(href: string, referrer: string): Visit {
  const url = new URL(href);
  let cameFrom = '';
  try {
    const host = referrer ? new URL(referrer).hostname.replace(/^www\./, '') : '';
    cameFrom = host && (host === url.hostname.replace(/^www\./, '') || OWN_HOST.test(host)) ? OWN_PAGE : host;
  } catch {
    // An unreadable referrer counts as none.
  }
  const campaign = ['utm_source', 'utm_medium', 'utm_campaign']
    .map((k) => clean(url.searchParams.get(k), 60))
    .filter(Boolean)
    .join(' / ');
  return { firstPage: clean(url.pathname), cameFrom: clean(cameFrom), campaign };
}

let inMemory: Visit | null = null; // used when the browser blocks storage

/** The first page view of this visit. Later pages in the same tab do not overwrite it. */
export function rememberVisit(): Visit {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (saved && typeof saved.firstPage === 'string') {
      return {
        firstPage: clean(saved.firstPage),
        cameFrom: clean(saved.cameFrom),
        campaign: clean(saved.campaign, 190),
      };
    }
  } catch {
    // Storage blocked or unreadable: fall through.
  }
  inMemory ??= readVisit(location.href, document.referrer);
  try {
    sessionStorage.setItem(KEY, JSON.stringify(inMemory));
  } catch {
    // Storage blocked: this page's own view is still used.
  }
  return inMemory;
}

/** What a form sends along. Never throws: a lead must arrive even when its source cannot be read. */
export function leadSource(heard: unknown = ''): Visit & { heard: string } {
  let visit: Visit = { firstPage: '', cameFrom: '', campaign: '' };
  try {
    visit = rememberVisit();
  } catch {
    // Keep the empty values.
  }
  return { heard: clean(heard), ...visit };
}

/** The same facts as text lines, for the contact script, which stores only name, email and message. */
export function withSource(message: string, heard: unknown = ''): string {
  const s = leadSource(heard);
  const lines = [
    s.heard && `Heard about us: ${s.heard}`,
    s.firstPage && `First page: ${s.firstPage}`,
    s.cameFrom && `Came from: ${s.cameFrom}`,
    s.campaign && `Campaign: ${s.campaign}`,
  ].filter(Boolean);
  return lines.length ? `${message}\n\n${lines.join('\n')}` : message;
}

/**
 * The booking link with this visit's source on it. Cal.com stores the standard utm_ tags with the
 * booking and shows them to the host. Tags already on the link are kept.
 * Read them as: source = who sent them, campaign = tag in the link they followed, term = first page,
 * content = the page they clicked on.
 */
/**
 * Which offer a booking click is about: a `data-offer` on the link or a parent
 * wins, then the page (/product is the software page; the service pages are the
 * rest of the funnel). Empty when the page speaks for both offers.
 */
export function bookingOffer(link: Element): string {
  const tagged = link.closest('[data-offer]')?.getAttribute('data-offer');
  if (tagged) return tagged;
  const path = location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/product') return 'software';
  const service = [
    '/',
    '/how-it-works',
    '/pricing',
    '/about',
    '/ai-nurse-scheduling',
    '/critical-access-hospital-scheduling',
  ];
  return service.includes(path) ? 'service' : '';
}

export function bookingUrl(href: string, offer = ''): string {
  try {
    const url = new URL(href);
    // Cal.com documents booking metadata for its embed and API; on a plain link
    // this may be ignored, which is harmless. GA4 gets the offer either way.
    if (offer && !url.searchParams.has('metadata[offer]')) url.searchParams.set('metadata[offer]', offer);
    const s = leadSource();
    const from = s.cameFrom === OWN_PAGE ? 'simplescheduleai.com' : s.cameFrom;
    const tags = {
      utm_source: s.campaign.split(' / ')[0] || from || 'unknown',
      utm_medium: 'website',
      utm_campaign: s.campaign, // the whole tag, so a cold email keeps its hospital's name
      utm_term: s.firstPage,
      utm_content: clean(location.pathname),
    };
    for (const [k, v] of Object.entries(tags)) if (v && !url.searchParams.has(k)) url.searchParams.set(k, v);
    return url.href;
  } catch {
    return href; // the link must work even when its source cannot be read
  }
}

/** Send one Google Analytics event. gtag is set up in src/components/common/Analytics.astro. */
export function sendEvent(name: string, params: Record<string, unknown> = {}) {
  (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.('event', name, params);
}
