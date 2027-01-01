// The month report and the live balances against a small building.
const test = require('node:test');
const assert = require('node:assert');
const { load, building, flat, plain } = require('./app.js');

const A = [flat('a', { open: 5000 })];
const ENTRIES = [
  { id: '1', type: 'charge', cat: 'x', date: '2026-10-01', amount: 10000, alloc: { ua: 10000 } },
  { id: '2', type: 'payment', unitId: 'ua', date: '2026-10-31', amount: 3000 },
  { id: '3', type: 'expense', cat: 'x', date: '2026-11-01', amount: 20000, alloc: { ua: 20000 } },
  { id: '4', type: 'payment', unitId: 'ua', date: '2026-12-05', amount: 32000 },
];
const NOW = '2026-12-20T10:00:00';

test('month report shows each unit balance as of the end of that month', async () => {
  const { rep } = await load(building(ENTRIES, A), NOW);
  assert.deepStrictEqual(['2026-09', '2026-10', '2026-11', '2026-12'].map(m => rep(m).units[0].bal), [5000, 12000, 32000, 0]);
});

test('balances() without a month is still the live balance', async () => {
  const { balances } = await load(building(ENTRIES, A), NOW);
  assert.strictEqual(balances().ua, 0);
});

test('past months are labelled end of month, the current month is labelled now', async () => {
  const { rep } = await load(building(ENTRIES, A), NOW);
  assert.strictEqual(rep('2026-10').balWhen, 'آخر الشهر');
  assert.strictEqual(rep('2026-12').balWhen, 'دلوقتي');
});

test('an entry dated in a later month counts now, so home and the report agree', async () => {
  const later = [{ id: '1', type: 'payment', unitId: 'u1', date: '2027-02-02', amount: 10000 }, { id: '2', type: 'expense', cat: 'x', date: '2027-03-01', amount: 4000, mode: 'fund', alloc: {} }];
  const t = await load(building(later));
  assert.strictEqual(t.fund(), 6000);
  assert.strictEqual(t.rep('2027-01').endBal, t.fund());
  assert.strictEqual(t.rep('2027-02').startBal, t.fund());
  const inMarch = await load(building(later), '2027-03-05T10:00:00');
  assert.strictEqual(inMarch.rep('2027-01').endBal, 0);
  assert.strictEqual(inMarch.rep('2027-03').endBal, 6000);
});

test('a removed flat stays in the months it paid in, and the report still adds up', async () => {
  const t = await load(building([{ id: '1', type: 'payment', unitId: 'u2', date: '2026-12-05', amount: 20000 }],
    [flat(1), flat(2, { archived: true, archivedAt: '2027-01-09' })]));
  const d = t.rep('2026-12');
  assert.strictEqual(d.units.reduce((s, r) => s + r.paid, 0), d.payT);
  assert.deepStrictEqual(plain(t.collectRows().todo.map(x => x.u.id)), ['u1']);
});

test('a receipt keeps the balance it had right after that payment', async () => {
  const pay = { id: '2', type: 'payment', unitId: 'u1', date: '2026-12-05', amount: 30000 };
  const t = await load(building([{ id: '1', type: 'charge', cat: 'حساب شهري', month: '2026-12', date: '2026-12-01', amount: 30000, alloc: { u1: 30000 } }, pay,
    { id: '3', type: 'charge', cat: 'حساب شهري', month: '2027-01', date: '2027-01-01', amount: 30000, alloc: { u1: 30000 } }]));
  assert.strictEqual(t.balAfter(pay), 0);
  assert.strictEqual(t.balances().u1, 30000);
});
