// Runs the real balances() and rep() from www/index.html against a small building.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '../www/index.html'), 'utf8').replace(/\r\n/g, '\n');
const grab = (from, to) => {
  const start = html.indexOf(from), end = html.indexOf(to, start);
  assert.ok(start >= 0 && end > start, `${from} not found in index.html`);
  return html.slice(start, end);
};
const source = grab('function balances(', 'function fund(') + grab('function rep(', 'const repMsg=');

const S = {
  settings: { openFund: 0 },
  units: [{ id: 'a', label: 'A', open: 50 }],
  entries: [
    { type: 'charge', cat: 'x', date: '2026-10-01', amount: 100, alloc: { a: 100 } },
    { type: 'payment', unitId: 'a', date: '2026-10-31', amount: 30 },
    { type: 'expense', cat: 'x', date: '2026-11-01', amount: 200, alloc: { a: 200 } },
    { type: 'payment', unitId: 'a', date: '2026-12-05', amount: 320 },
  ],
};
const { balances, rep } = new Function('S', `
  const act=()=>S.units,U=id=>S.units.find(u=>u.id===id),uName=u=>u.label,mstr=m=>m,dtShort=e=>e.date,
    isOtherCat=()=>false,today=()=>'2026-12-20',byDate=(a,b)=>a.date<b.date?-1:a.date>b.date?1:0;
  ${source}
  return {balances,rep};`)(S);

test('month report shows each unit balance as of the end of that month', () => {
  const balanceIn = m => rep(m).units[0].bal;
  assert.strictEqual(balanceIn('2026-09'), 50);
  assert.strictEqual(balanceIn('2026-10'), 120);
  assert.strictEqual(balanceIn('2026-11'), 320);
  assert.strictEqual(balanceIn('2026-12'), 0);
});

test('balances() without a month is still the live balance', () => {
  assert.strictEqual(balances().a, 0);
});

test('past months are labelled end of month, the current month is labelled now', () => {
  assert.strictEqual(rep('2026-10').balWhen, 'آخر الشهر');
  assert.strictEqual(rep('2026-12').balWhen, 'دلوقتي');
});
