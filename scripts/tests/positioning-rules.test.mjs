import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPositioning } from '../lib/positioning-rules.mjs';

const ok = (s) => assert.equal(checkPositioning(s).length, 0, s);
const bad = (s, id) => {
  const v = checkPositioning(s);
  assert.equal(v.length, 1, s);
  assert.equal(v[0].id, id);
};

test('product-mode-leak: guided setup session phrase flagged in service content', () => {
  bad('We start with a guided setup session before your first cycle.', 'product-mode-leak');
});

test('product-mode-leak: facility license phrase flagged', () => {
  bad('Cost is a flat facility license by roster size.', 'product-mode-leak');
});

test('product-mode-leak: runs in the browser, no installation phrase flagged', () => {
  bad('It runs in the browser, no installation, no IT department required.', 'product-mode-leak');
});

test('product-mode-leak: 23 automated rule checks is true for both offers and passes', () => {
  ok('23 automated rule checks validate every draft.');
});

test('stale-rule-count: 21 and 22 rule checks flagged', () => {
  bad('22 automated rule checks validate every draft.', 'stale-rule-count');
  bad('21 automated rule checks validate every draft.', 'stale-rule-count');
  bad('Every draft passes 22 rule checks.', 'stale-rule-count');
});

test('product-mode-leak: software-only phrase passes when the sentence names the app', () => {
  ok('The software starts with a guided setup session before your first cycle.');
  ok('The app runs in the browser, no installation, no IT department required.');
  ok('Self-serve hospitals get a guided setup session with our team.');
  ok('See /product: a guided setup session maps your unit rules once.');
});

test('product-mode-leak: app named in another sentence of the line does not exempt it', () => {
  bad('Our app is $10 per user. We start with a guided setup session.', 'product-mode-leak');
});

test('product-mode-leak: skipped for the software page itself', () => {
  assert.equal(checkPositioning('We start with a guided setup session.', { offer: 'product' }).length, 0);
});

test('product-mode-leak: service-mode wording passes clean', () => {
  ok('We configure your rules before your first cycle, checked by our scheduling team.');
});

test('mixed-offer-pricing: per-user price with flat service terms and no offer labels flagged', () => {
  bad('SimpleScheduleAI costs $10 per user, a flat $1,000 a month.', 'mixed-offer-pricing');
  bad('Pricing is $10 per user per month with no per-nurse fees.', 'mixed-offer-pricing');
  bad('The service is $1,500 a month or $10 per user.', 'mixed-offer-pricing');
});

test('mixed-offer-pricing: both offer labels, or one offer alone, passes', () => {
  ok('The service is a flat $1,000 a month; the software is $10 per user per month.');
  ok('The software is $10 per user per month, managers free.');
  ok('The service is a flat $1,000 a month with no per-nurse fees.');
});

test('service-two-minutes: two minutes in a sentence about the service flagged', () => {
  bad('With the service, our scheduling team sends replacements in under two minutes.', 'service-two-minutes');
  bad('Our team ranks replacements in 2 minutes.', 'service-two-minutes');
});

test('service-two-minutes: software sentence or unrelated two minutes passes', () => {
  ok('The app ranks up to 3 replacements in under two minutes.');
  ok('Searching Care Compare takes two minutes.');
  ok('With the service, replacements arrive within 1 hour in business hours.');
});

test('texas-limit: Texas stated as a limit with SimpleScheduleAI or we as subject flagged', () => {
  bad('SimpleScheduleAI is not the right fit for hospitals outside Texas.', 'texas-limit');
  bad('The service covers Texas only, and it does not schedule physicians.', 'texas-limit');
  bad('We are also not a fit outside Texas or above 25 beds.', 'texas-limit');
  bad('We are not a fit for hospitals in states other than Texas.', 'texas-limit');
});

test('texas-limit: focus wording or a non-SimpleScheduleAI subject passes', () => {
  ok('We focus on Texas Critical Access Hospitals; hospitals in other states are welcome.');
  ok('Hospitals outside Texas follow their own state staffing laws.');
  ok("On-call also sits outside Texas's overtime ban.");
  ok('Verdict: not a fit for Texas acute care hospitals of any size.');
});

test('nurse-cap-unscoped: 40-nurse cap without "service" flagged', () => {
  bad('Flat $1,000/month for up to 20 nurses, $1,500/month for 21 to 40 nurses.', 'nurse-cap-unscoped');
  bad('Pricing covers rosters up to 40 nurses.', 'nurse-cap-unscoped');
  bad('There is a 40-nurse cap.', 'nurse-cap-unscoped');
});

test('nurse-cap-unscoped: cap scoped to the service, or a plain roster size, passes', () => {
  ok("The service's published prices cover rosters up to 40 nurses.");
  ok('The service is $1,500/month for 21-40 nurses.');
  ok('A 40-nurse roster needs about 9 new hires a year.');
});

test('triad-drift: AI builds your schedule without the canonical team-checks wording is flagged', () => {
  bad('The AI builds your schedule automatically overnight.', 'triad-drift');
  bad('AI builds the schedule while you sleep.', 'triad-drift');
});

test('triad-drift: canonical triad wording passes clean', () => {
  ok('AI builds your schedule, our scheduling team checks it, you approve.');
  ok('The AI builds your schedule and our scheduling team reviews it before you approve.');
});

test('novel-service-promise: novel we-do-X-for-you construction flagged', () => {
  bad('We handle the callout tracking for you.', 'novel-service-promise');
  bad('We configure the reporting for you.', 'novel-service-promise');
});

test('novel-service-promise: registry-token phrasing passes clean', () => {
  ok('We configure your rules before your first cycle.');
});

test('retired-demo-wording: live demo flagged', () => {
  bad('Try the live demo to see how it works.', 'retired-demo-wording');
});

test('retired-demo-wording: interactive demo passes clean', () => {
  ok('Try the interactive demo to see how it works.');
});

test('positioning-ok comment suppresses any rule on that line', () => {
  ok('It runs in the browser, no installation, no IT department required. <!-- positioning-ok -->');
  ok('Try the live demo to see how it works. <!-- positioning-ok -->');
});

test('line and text metadata are returned for a violation', () => {
  const v = checkPositioning('line one\nTry the live demo today.\nline three');
  assert.equal(v.length, 1);
  assert.equal(v[0].line, 2);
  assert.equal(v[0].id, 'retired-demo-wording');
  assert.ok(v[0].text.includes('live demo'));
  assert.ok(v[0].message.length > 0);
});
