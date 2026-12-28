import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as C from '../app/js/core.js';
import { D } from '../app/js/i18n.js';
import { seed } from '../app/js/data.js';

const S = seed();
test('every string exists in both languages with the same placeholders', () => {
  const ph = s => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const [k, v] of Object.entries(D)) { assert.equal(v.length, 2, k); assert.ok(v[0].trim() && v[1].trim(), k); assert.equal(ph(v[0]), ph(v[1]), k); }
});
test('every literal t(key) in the code is defined', () => {
  for (const f of ['views', 'app']) for (const [, k] of fs.readFileSync(new URL(`../app/js/${f}.js`, import.meta.url), 'utf8').matchAll(/\bt\('(\w+)'(?=[,)])/g)) assert.ok(D[k], `${f}.js uses ${k}`);
});
test('html escapes interpolated values', () => {
  assert.equal(String(C.html`<b title="${'"><img onerror=x>'}">${['<i>', C.html`<u>${'&'}</u>`]}</b>`), '<b title="&quot;&gt;&lt;img onerror=x&gt;">&lt;i&gt;<u>&amp;</u></b>');
});
test('money formats per locale', () => {
  assert.equal(C.money(342890.5, 'CAD', 'en'), '$342,890.50 CAD');
  assert.equal(C.money(1596, 'CAD', 'fr', 0).replace(/\s/g, ' '), '1 596 $ CAD');
});
test('business days skip weekends', () => {
  assert.equal(C.addBusinessDays('2026-09-04T12:00:00', 5).getDate(), 11); // Friday to Friday
  assert.equal(C.addBusinessDays('2026-09-05T12:00:00', 1).getDate(), 7);  // Saturday to Monday
});
test('a payout already moving or on hold cannot be approved', () => {
  for (const s of ['processing', 'held', 'paid']) assert.equal(C.canApprovePayout({ status: s }), false);
  for (const s of ['pending', 'ready', 'sla']) assert.equal(C.canApprovePayout({ status: s }), true);
});
test('approving and unpublishing move the headline counts', () => {
  assert.deepEqual(C.kpiDelta({ status: 'pending' }, { status: 'published' }), { active: 1, waiting: -1 });
  assert.deepEqual(C.kpiDelta({ status: 'auto' }, { status: 'unpublished' }), { active: -1, waiting: 0 });
});
test('event checks catch what they claim to', () => {
  const get = id => S.events.find(e => e.id === id), bad = id => C.pricingCheck(get(id), S.events).checks.filter(c => !c.ok).map(c => c.key);
  assert.deepEqual(bad('e1'), []);
  assert.deepEqual(bad('e8'), ['prDoor']);
  assert.deepEqual(bad('e9'), ['prCapacity']);
  assert.deepEqual(bad('e12'), ['prRange', 'prCapacity']);
  assert.deepEqual(bad('e13'), ['prPositive']);
  assert.equal(C.bilingualCheck(get('e2')).pct, 75);
});
test('sample headline figures reconcile', () => {
  const k = S.kpi, w = k.weekly, sum = w.reduce((a, b) => a + b);
  assert.ok(Math.abs(sum - k.gmv) < .01, String(sum));
  assert.equal((100 * (w.at(-1) / w.at(-2) - 1)).toFixed(1), '18.4');
  assert.equal(Math.round(k.gmv * k.feeRate) / 100, k.fee);
  assert.equal(S.events.filter(e => e.status === 'pending').length, 7);
  assert.equal(S.payouts.filter(C.canApprovePayout).length, 3);
});
test('search ignores accents and ranks prefix matches first', () => {
  const items = [{ label: 'Gala Montréal' }, { label: 'Montréal Night' }];
  assert.deepEqual(C.rank(items, 'montreal').map(i => i.label), ['Montréal Night', 'Gala Montréal']);
});
