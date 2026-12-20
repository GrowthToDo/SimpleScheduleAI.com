#!/usr/bin/env node
// Opens every SEO Desk page in a headless browser against the running desk and checks, for each:
// the page opens (no "This page could not load" banner, no timeout), the browser console shows no
// error and the page throws none, no stray "null", "undefined", "NaN" or "[object ...]" text is
// drawn, and there is exactly one h1. Then one behaviour check that no
// unit test can make: after a reload, focus that was in the detail beside a list goes to the
// picked row.
//
// The desk must already be running (launchd keeps it up at http://127.0.0.1:8766). Nothing is
// changed: the script only reads pages. Run: npm run smoke:seo-desk   (or pass another base URL)

import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { ROUTES } from './static/app.js';

const BASE = (process.argv[2] ?? process.env.SEO_DESK_URL ?? 'http://127.0.0.1:8766').replace(/\/$/, '');
const PAGE_TIMEOUT = 20_000;

// Every page the desk has. A new route in app.js is opened here without any change to this file.
export const routeNames = () => Object.keys(ROUTES);

// Waits until the page has been drawn: a heading inside #view, or the could-not-load banner.
async function drawn(page) {
  await page.waitForFunction(
    () => {
      const view = document.getElementById('view');
      return Boolean(view && (view.querySelector('h1') || view.querySelector('.banner-bad')));
    },
    null,
    { timeout: PAGE_TIMEOUT }
  );
  // Let a second, data-driven draw (and its console output) settle.
  await page.waitForLoadState('networkidle', { timeout: PAGE_TIMEOUT }).catch(() => {});
}

async function checkRoute(browser, name) {
  const problems = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console error: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`page threw: ${e.message}`));
  try {
    const res = await page.goto(`${BASE}/#/${name}`, { waitUntil: 'domcontentloaded', timeout: PAGE_TIMEOUT });
    if (!res || !res.ok()) problems.push(`desk answered ${res ? res.status() : 'nothing'}`);
    await drawn(page);
    const facts = await page.evaluate(() => ({
      broken: document.querySelector('#view .banner-bad')?.textContent.trim() ?? null,
      h1s: [...document.querySelectorAll('h1')].map((e) => e.textContent.trim()),
      // A null, undefined or array handed to the browser's own append prints as this text.
      junk: (
        document.getElementById('view')?.innerText.match(/.{0,30}(null|undefined|\[object \w+\]|NaN).{0,30}/g) ?? []
      ).slice(0, 3),
    }));
    if (facts.broken) problems.push(`could not load: ${facts.broken}`);
    for (const j of facts.junk) problems.push(`stray text on the page: "${j.trim()}"`);
    if (facts.h1s.length !== 1) problems.push(`${facts.h1s.length} h1 headings: ${JSON.stringify(facts.h1s)}`);
  } catch (e) {
    problems.push(`did not open: ${e.message.split('\n')[0]}`);
  } finally {
    await page.close();
  }
  return problems;
}

// After app.reload(), focus that sat on a button in .ld-detail lands on the picked .ld-row.
async function checkDetailFocus(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  try {
    await page.goto(`${BASE}/#/opportunities`, { waitUntil: 'domcontentloaded', timeout: PAGE_TIMEOUT });
    await drawn(page);
    return await page.evaluate(async () => {
      const button = document.querySelector('#view .ld-detail button');
      if (!button) return ['no button in the detail on All ideas (no ideas to show?)'];
      button.focus();
      const app = await import('/app.js');
      await app.reload();
      const now = document.activeElement;
      return now?.matches?.('.ld-row[tabindex="0"]')
        ? []
        : [`focus went to <${now?.tagName?.toLowerCase()} class="${now?.className ?? ''}">, not the picked row`];
    });
  } catch (e) {
    return [`did not run: ${e.message.split('\n')[0]}`];
  } finally {
    await page.close();
  }
}

async function main() {
  // Playwright's own browser if it has been downloaded, else the Google Chrome already on this Mac.
  const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  const failures = [];
  try {
    for (const name of routeNames()) {
      const problems = await checkRoute(browser, name);
      console.log(`${problems.length ? 'FAIL' : 'ok  '} #/${name}`);
      for (const p of problems) console.log(`       ${p}`);
      if (problems.length) failures.push(name);
    }
    const focus = await checkDetailFocus(browser);
    console.log(`${focus.length ? 'FAIL' : 'ok  '} focus returns to the picked row after a reload`);
    for (const p of focus) console.log(`       ${p}`);
    if (focus.length) failures.push('detail focus');
  } finally {
    await browser.close();
  }
  const total = routeNames().length;
  console.log(
    failures.length
      ? `\n${failures.length} check(s) failed out of ${total + 1}.`
      : `\nAll ${total} pages open with one h1, no console error and no stray text; focus check passed.`
  );
  process.exitCode = failures.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e.message.includes('ECONNREFUSED') ? `The desk is not running at ${BASE}.` : e);
    process.exitCode = 1;
  });
}
