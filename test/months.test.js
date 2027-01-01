// Monthly dues, quick collection and repeating fixed expenses.
const test = require('node:test');
const assert = require('node:assert');
const { load, building, flat, plain } = require('./app.js');

const dues = (month, alloc) => ({ id: 'c' + month, type: 'charge', cat: 'حساب شهري', date: month + '-01', month, mode: 'unit', alloc, amount: Object.values(alloc).reduce((a, b) => a + b, 0) });
const ALL = { u1: 30000, u2: 30000, u3: 30000, u4: 30000 };
const expense = (id, date, more) => ({ id, type: 'expense', date, amount: 120000, cat: 'البواب', note: '', mode: 'fund', alloc: {}, fixed: true, ...more });

test('a missed month and a flat left out of a month can both be billed later', async () => {
  const t = await load(building([dues('2026-11', ALL), dues('2027-01', { u1: 30000, u2: 30000, u3: 30000 })]));
  assert.deepStrictEqual(plain(t.missedMonths()), ['2026-12']);
  assert.deepStrictEqual(plain(t.toBill('2027-01').map(u => u.id)), ['u4']);
  await t.addBill('2026-12', ['u1', 'u2', 'u3', 'u4']);
  await t.addBill('2027-01', ['u4']);
  assert.deepStrictEqual(plain(t.missedMonths()), []);
  assert.deepStrictEqual(plain(t.balances()), { u1: 90000, u2: 90000, u3: 90000, u4: 90000 });
});

test('quick collection asks for what is owed, and nothing from a flat that paid ahead', async () => {
  const paidAhead = { id: 'p', type: 'payment', unitId: 'u1', date: '2026-12-20', amount: 120000 };
  const t = await load(building([paidAhead, dues('2026-12', { u1: 30000 })], [flat(1), flat(2), flat(3, { closed: true, open: 5000 }), flat(4, { fee: 0 })]));
  const { todo, noFee } = t.collectRows();
  assert.deepStrictEqual(plain(todo.map(x => [x.u.id, x.due])), [['u2', 30000], ['u3', 5000]]);
  assert.strictEqual(noFee, 1);
});

test('a repeated expense keeps its split', async () => {
  const t = await load(building([expense('a', '2026-12-05', { amount: 40000, mode: 'equal', alloc: { u1: 10000, u2: 10000, u3: 10000, u4: 10000 } })]));
  const [x] = t.fixedTemplatesFor('2027-01').list;
  assert.deepStrictEqual(plain(x.c), { amount: 40000, mode: 'equal', alloc: { u1: 10000, u2: 10000, u3: 10000, u4: 10000 } });
  assert.strictEqual(x.on, true);
});

test('one salary with a different month in its note is repeated once', async () => {
  const t = await load(building([expense('a', '2026-10-01', { note: 'مرتب أكتوبر' }), expense('b', '2026-11-01', { note: 'مرتب نوفمبر' }), expense('c', '2026-12-01', { note: 'مرتب ديسمبر 2026' })]));
  const { list } = t.fixedTemplatesFor('2027-01');
  assert.deepStrictEqual(plain(list.map(x => x.e.id)), ['c']);
  assert.strictEqual(t.noteFor(list[0].e, '2027-01'), 'مرتب يناير 2027');
});

test('a bill already entered with another amount is offered, not ticked', async () => {
  const t = await load(building([expense('a', '2026-12-14', { amount: 21000 }), expense('b', '2027-01-05', { amount: 23500, fixed: false })]));
  assert.deepStrictEqual(plain(t.fixedTemplatesFor('2027-01').list.map(x => x.on)), [false]);
});

test('an expense that is no longer fixed does not come back', async () => {
  const t = await load(building([expense('a', '2026-10-01'), expense('b', '2026-11-01', { fixed: false, stop: true })]));
  assert.strictEqual(t.fixedTemplatesFor('2027-01').list.length, 0);
});
