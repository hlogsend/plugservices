import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../../public/door/core.js';

const A = (o) => c.slimAttendee({ id: 1, name: 'Zoé Ndiaye', email: 'z@example.com', code: '84920', type: 'VIP', event_id: 9, seats: 1, ...o });

test('reads every ticket form and nothing else', () => {
  for (const s of ['https://organizer.plugservices.ca/?checkin=84920', 'PLUGSVC:84920', '84920', ' #84920 ']) assert.equal(c.parseCode(s), '84920');
  for (const s of ['', null, 'https://evil.example/?checkin=84920', 'https://notplugservices.ca/?checkin=84920', 'WIFI:S:bar;P:x1;;', 'hello', 'https://plugservices.ca/']) assert.equal(c.parseCode(s), null);
});
test('a ticket number beats an internal id', () => {
  const ix = c.buildIndex([A({ id: 500, code: '1' }), A({ id: 2, code: '500' })]);
  assert.equal(c.findTicket(ix, '500').id, 2);
  assert.equal(c.findTicket(ix, 'PLG-500').id, 2);
  assert.equal(c.findTicket(ix, '999'), null);
});
test('phone numbers and money never enter storage', () => {
  const a = A({ phone: '555', price: 40, amount: 3 });
  assert.ok(!('phone' in a) && !('price' in a) && !('amount' in a));
});
test('an older server list cannot erase a newer or unsent check-in', () => {
  const mine = { ...A(), in: true, at: 5000, touched: 5000 };
  assert.equal(c.mergeServer([A()], [mine], [], 4000)[0].in, true);
  assert.equal(c.mergeServer([A()], [mine], [{ id: 1, op: 'in' }], 9000)[0].in, true);
  assert.equal(c.mergeServer([A()], [mine], [], 9000)[0].in, false);
});
test('counts people, not tickets, including half-arrived couples', () => {
  const r = c.counts([A({ seats: 2, type: 'Couple', checked_in: true }), A({ id: 2, checked_in: true }), A({ id: 3 }), A({ id: 4, event_id: 8, checked_in: true })], 9, { 1: 1 });
  assert.deepEqual([r.inside, r.total, r.pct], [2, 4, 50]);
  assert.deepEqual(r.tiers[0], { name: 'Couple', inside: 1, total: 2 });
});
test('a lost reply is ours; somebody else\'s earlier scan is not', () => {
  const t = Date.parse('2026-08-01T22:00:00Z');
  const q = { attempts: [t, t + 60000] };
  assert.equal(c.isOurOwnRetry(q, '2026-08-01T22:00:03Z'), true);
  assert.equal(c.isOurOwnRetry(q, '2026-08-01T21:30:00Z'), false);
  assert.equal(c.isOurOwnRetry({ attempts: [t] }, '2026-08-01T22:00:01Z'), false);
});
test('undo cancels an unsent check-in and waits behind a sent one', () => {
  assert.deepEqual(c.queueUndo([{ id: 1, op: 'in', attempts: [] }], 1), { queue: [], cancelled: true });
  assert.equal(c.queueUndo([{ id: 1, op: 'in', attempts: [5] }], 1).cancelled, false);
  assert.deepEqual(c.sendable([{ id: 1, op: 'in', busy: true }, { id: 1, op: 'undo' }, { id: 2, op: 'in' }]).map((q) => q.id), [2]);
});
test('search ignores accents and matches name, email and ticket', () => {
  for (const q of ['zoe', 'ndiaye zo', 'z@ex', '#PLG-849', '84920']) assert.equal(c.searchGuests([A()], 9, q).length, 1, q);
  assert.equal(c.searchGuests([A()], 9, 'zoe', 'in').length, 0);
});
test('arrivals land in the right hour', () => {
  const now = new Date(2026, 7, 1, 22, 30).getTime();
  const r = c.arrivals([{ at: now, n: 2 }, { at: now - 3600000 }], now);
  assert.equal(r.length, 6); assert.equal(r.at(-1).n, 2); assert.equal(r.at(-2).n, 1);
});
test('after midnight the door stays on last night\'s event', () => {
  const ev = [{ id: 1, date: '2026-08-01' }, { id: 2, date: '2026-08-02' }];
  assert.equal(c.pickEvent(ev, new Date(2026, 7, 2, 1, 0).getTime()), 1);
  assert.equal(c.pickEvent(ev, new Date(2026, 7, 2, 18, 0).getTime()), 2);
});
