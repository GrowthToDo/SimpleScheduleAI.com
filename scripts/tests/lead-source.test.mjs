import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import vm from 'node:vm';

const load = () => import(`../../src/utils/lead-source.ts?run=${Math.random()}`);

function browser({ href, referrer = '', store = {}, blocked = false }) {
  globalThis.location = new URL(href);
  globalThis.document = { referrer };
  const deny = () => {
    throw new Error('blocked');
  };
  globalThis.sessionStorage = {
    getItem: blocked ? deny : (k) => store[k] ?? null,
    setItem: blocked ? deny : (k, v) => (store[k] = v),
  };
  return store;
}
beforeEach(() => {
  for (const k of ['location', 'document', 'sessionStorage', 'window']) delete globalThis[k];
});

test('an AI visit is recognised, and only the host of the sending site is kept', async () => {
  const { readVisit } = await load();
  assert.deepEqual(
    readVisit(
      'https://simplescheduleai.com/blog/x?utm_source=chatgpt.com',
      'https://chatgpt.com/c/private-chat?q=secret'
    ),
    { firstPage: '/blog/x', cameFrom: 'chatgpt.com', campaign: 'chatgpt.com' }
  );
});

test('later pages in the same visit do not overwrite the first', async () => {
  const store = browser({ href: 'https://simplescheduleai.com/blog/x', referrer: 'https://www.bing.com/' });
  (await load()).rememberVisit();
  browser({ href: 'https://simplescheduleai.com/contact', referrer: 'https://simplescheduleai.com/blog/x', store });
  const s = (await load()).leadSource('Something else');
  assert.deepEqual(s, { heard: 'Something else', firstPage: '/blog/x', cameFrom: 'bing.com', campaign: '' });
});

test('a new tab opened from our own page says so', async () => {
  const { readVisit } = await load();
  assert.equal(
    readVisit('https://simplescheduleai.com/contact', 'https://simplescheduleai.com/pricing').cameFrom,
    'another page on our site'
  );
});

test('blocked storage still gives this page', async () => {
  browser({ href: 'https://simplescheduleai.com/roi', referrer: 'https://copilot.microsoft.com/', blocked: true });
  const s = (await load()).leadSource();
  assert.equal(s.firstPage, '/roi');
  assert.equal(s.cameFrom, 'copilot.microsoft.com');
});

test('a lead still arrives when nothing about the visit can be read', async () => {
  const { withSource, leadSource } = await load();
  assert.equal(withSource('Hello'), 'Hello');
  assert.deepEqual(leadSource(), { heard: '', firstPage: '', cameFrom: '', campaign: '' });
});

test('a bad referrer, damaged storage and a tag with line breaks do no harm', async () => {
  const { readVisit } = await load();
  assert.equal(readVisit('https://simplescheduleai.com/', 'not a url').cameFrom, '');
  assert.equal(readVisit('https://simplescheduleai.com/?utm_source=a%0ACame+from:+x', '').campaign, 'a Came from: x');
  browser({ href: 'https://simplescheduleai.com/roi', store: { 'ssai-visit': '{broken' } });
  assert.equal((await load()).leadSource().firstPage, '/roi');
});

test('the message keeps the visitor text and adds one labelled line per known fact', async () => {
  browser({ href: 'https://simplescheduleai.com/contact?utm_source=email&utm_medium=cold&utm_campaign=lynn' });
  assert.equal(
    (await load()).withSource('Line one\nLine two', 'A colleague or another hospital'),
    'Line one\nLine two\n\nHeard about us: A colleague or another hospital\nFirst page: /contact\nCampaign: email / cold / lynn'
  );
});

test('a booking link carries the source, keeps its own tags, and survives a bad link', async () => {
  browser({ href: 'https://simplescheduleai.com/blog/x?utm_source=chatgpt.com', referrer: 'https://chatgpt.com/' });
  const { bookingUrl } = await load();
  const q = new URL(bookingUrl('https://cal.com/someone/30min')).searchParams;
  assert.deepEqual(Object.fromEntries(q), {
    utm_source: 'chatgpt.com',
    utm_medium: 'website',
    utm_campaign: 'chatgpt.com',
    utm_term: '/blog/x',
    utm_content: '/blog/x',
  });
  assert.equal(new URL(bookingUrl('https://cal.com/a?utm_source=pdf')).searchParams.get('utm_source'), 'pdf');
  assert.equal(bookingUrl(bookingUrl('https://cal.com/a')), bookingUrl('https://cal.com/a'));
  assert.equal(bookingUrl('not a link'), 'not a link');

  browser({ href: 'https://simplescheduleai.com/?utm_source=email&utm_medium=cold&utm_campaign=lynn-county' });
  const cold = new URL((await load()).bookingUrl('https://cal.com/a')).searchParams;
  assert.equal(cold.get('utm_source'), 'email');
  assert.equal(cold.get('utm_campaign'), 'email / cold / lynn-county');
});

test('events go through gtag, and a page without Analytics does not break', async () => {
  const { sendEvent } = await load();
  const calls = [];
  globalThis.window = {};
  sendEvent('book_call_click');
  globalThis.window.gtag = (...args) => calls.push(args);
  sendEvent('book_call_click', { page: '/pricing' });
  assert.deepEqual(calls, [['event', 'book_call_click', { page: '/pricing' }]]);
});

test('Partytown forwards gtag, and no form pushes to dataLayer itself (Google ignores that)', () => {
  const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
  assert.match(read('astro.config.ts'), /forward: \[[^\]]*'gtag'/);
  for (const p of [
    'src/components/ui/forms/ContactForm.astro',
    'src/components/ui/forms/TemplateRequestForm.astro',
    'src/components/widgets/ROICalculatorWidget.svelte',
    'src/components/demo-scheduler/DemoScheduler.svelte',
  ]) {
    assert.match(read(p), /generate_lead/);
    assert.doesNotMatch(read(p), /dataLayer/, p);
  }
});

// The Apps Script lives in a doc and is pasted into Google by hand, so run that exact code here.
test('the leads Apps Script logs and alerts the source, and works without one', () => {
  const doc = readFileSync(new URL('../../docs/ops/leads-apps-script.md', import.meta.url), 'utf8');
  const code = doc.match(/```javascript\n([\s\S]*?)```/)[1];
  const tabs = {};
  const mail = [];
  const tab = (rows) => ({
    getLastRow: () => rows.length,
    appendRow: (r) => rows.push(r),
    getDataRange: () => ({ getValues: () => rows }),
  });
  const ctx = vm.createContext({
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (n) => tabs[n] && tab(tabs[n]),
        insertSheet: (n) => tab((tabs[n] = [])),
      }),
    },
    MailApp: { sendEmail: (m) => mail.push(m) },
    DriveApp: { getFileById: () => ({ getBlob: () => ({ setName: () => 'file' }) }) },
    Utilities: {
      newBlob: () => ({ getAs: () => ({ setName: () => 'pdf' }) }),
      formatDate: () => 'December 24, 2026',
    },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (t) => ({ setMimeType: () => t }),
    },
  });
  vm.runInContext(
    code
      .replace("const TEMPLATE_FILE_ID = '';", "const TEMPLATE_FILE_ID = 'x';")
      .replace('const NOTIFY_EMAILS = [];', "const NOTIFY_EMAILS = ['team@example.org'];"),
    ctx
  );
  const post = (d) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(d) } })).status;
  const lead = { hospital: 'Example Hospital', role: 'Other', page: '/roi' };
  const source = {
    heard: 'AI assistant (ChatGPT, Copilot, Gemini, Claude)',
    firstPage: '/blog/x',
    cameFrom: 'chatgpt.com',
    campaign: '=HYPERLINK("x")',
  };

  assert.equal(post({ ...lead, ...source, email: 'a@example.org' }), 'sent');
  assert.equal(post({ ...lead, email: 'b@example.org' }), 'sent');
  assert.equal(
    post({ ...lead, ...source, kind: 'roi_breakdown', email: 'c@example.org', inputs: {}, rates: {} }),
    'sent'
  );
  assert.equal(post({ ...lead, ...source, email: 'a@example.org' }), 'skipped: already sent in last 24h');

  for (const name of ['Template leads', 'Calculator breakdowns']) {
    const [head, row] = tabs[name];
    assert.equal(row.length, head.length, `${name}: one value per header`);
    assert.equal(row[head.indexOf('Came from')], 'chatgpt.com');
    assert.equal(row[head.indexOf('Campaign')], '\'=HYPERLINK("x")');
  }
  const alerts = mail.filter((m) => m.to === 'team@example.org').map((m) => m.body);
  assert.match(alerts[0], /\nHeard about us: AI assistant .*\nFirst page: \/blog\/x\nCame from: chatgpt\.com\n/);
  assert.doesNotMatch(alerts[1], /Heard about us|Came from/);
  assert.match(alerts[2], /Total: \$[\s\S]*Came from: chatgpt\.com/);
});
