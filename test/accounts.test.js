// Other income, waivers, collecting before paying, whole-pound shares, oldest debt first, receipt numbers and the Excel file.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { load, building, flat, plain } = require('./app.js');

const dues = (month, alloc) => ({ id: 'c' + month, type: 'charge', cat: 'حساب شهري', date: month + '-01', month, mode: 'unit', alloc, amount: Object.values(alloc).reduce((a, b) => a + b, 0) });
const pay = (id, unitId, amount, date, more) => ({ id, type: 'payment', unitId, amount, date, note: '', ...more });
const ALL = { u1: 30000, u2: 30000, u3: 30000, u4: 30000 };

test('other income goes to the fund and to no flat', async () => {
  const t = await load(building([pay('i', 'other', 50000, '2027-01-04', { src: 'إيجار السطح' }), pay('p', 'u1', 10000, '2027-01-05')]));
  const d = t.rep('2027-01');
  assert.deepStrictEqual([t.fund(), d.payT, d.incT, d.endBal], [60000, 10000, 50000, 60000]);
  assert.deepStrictEqual(plain(t.balances()), { u1: -10000, u2: 0, u3: 0, u4: 0 });
});

test('a waiver lowers what one flat owes and leaves the fund alone', async () => {
  const t = await load(building([dues('2027-01', ALL), { id: 'a', type: 'charge', kind: 'adjust', cat: 'تسوية', date: '2027-01-05', amount: -10000, alloc: { u2: -10000 }, note: 'إعفاء' }]));
  assert.strictEqual(t.fund(), 0);
  assert.strictEqual(t.balances().u2, 20000);
  const row = t.stmtRows(t.S.units[1]).at(-1);
  assert.deepStrictEqual([row.plus, row.minus, row.cut, row.bal], [0, 10000, true, 20000]);
  assert.deepStrictEqual(plain(t.missedMonths()), []);
});

test('collecting before paying: the fund only moves when flats pay and when the job is paid', async () => {
  const job = { id: 'j', type: 'charge', kind: 'job', cat: 'الأسانسير', date: '2027-01-02', amount: 80000, cost: 80000, mode: 'equal', alloc: { u1: 20000, u2: 20000, u3: 20000, u4: 20000 } };
  const t = await load(building([job, pay('p', 'u1', 20000, '2027-01-03')]));
  assert.strictEqual(t.fund(), 20000);
  assert.strictEqual(t.jobGot(t.S.entries[0]), 20000);
  assert.strictEqual(t.openJobs().length, 1);
  await t.commit(() => { t.S.entries.push({ id: 'x', type: 'expense', job: 'j', cat: 'الأسانسير', date: '2027-01-06', amount: 80000, mode: 'fund', alloc: {} }); });
  assert.strictEqual(t.fund(), -60000);
  assert.strictEqual(t.openJobs().length, 0);
  assert.strictEqual(t.balances().u2, 20000);
});

test('whole-pound shares are equal, never less than the bill, and less than a pound over for each flat', async () => {
  const t = await load(building());
  assert.deepStrictEqual(plain(t.splitUp(100000, ['a', 'b', 'c', 'd', 'e', 'f', 'g'])), { a: 14300, b: 14300, c: 14300, d: 14300, e: 14300, f: 14300, g: 14300 });
  for (let total = 1; total < 300000; total += 977) for (let n = 2; n < 12; n++) {
    const v = Object.values(t.splitUp(total, Array.from({ length: n }, (_, i) => 'u' + i))), sum = v.reduce((a, b) => a + b, 0);
    assert.ok(v.every(x => x === v[0] && x % 100 === 0) && sum >= total && sum - total < n * 100, total + '/' + n);
  }
});

test('payments and waivers settle the oldest debt first', async () => {
  const t = await load(building([dues('2026-10', ALL), dues('2026-11', ALL), dues('2026-12', ALL), dues('2027-01', ALL), pay('a', 'u1', 40000, '2027-01-02'), pay('b', 'u2', 90000, '2026-09-01'), pay('c', 'u3', 120000, '2027-01-02')],
    [flat(1), flat(2), flat(3), flat(4, { open: 5000 })]));
  const un = plain(t.unpaid());
  assert.deepStrictEqual(un.u1.map(d => [d.from, d.left]), [['2026-11', 20000], ['2026-12', 30000], ['2027-01', 30000]]);
  assert.deepStrictEqual(un.u2.map(d => d.from), ['2027-01']);
  assert.deepStrictEqual(un.u3, []);
  assert.strictEqual(un.u4[0].from, '');
  assert.deepStrictEqual([un.u1, un.u2, un.u3, un.u4].map(x => t.lateTxt(x)), ['متأخر شهرين', '', '', 'من قبل البرنامج']);
  assert.strictEqual(t.unpaid('2026-10').u1.length, 1);
});

test('receipt numbers go up by one and are never used twice', async () => {
  const t = await load(building([pay('old', 'u1', 100, '2026-12-01')]));
  const add = async id => { const e = pay(id, 'u1', 100, '2027-01-02'); await t.commit(() => { delete e.no; t.giveNo(e); t.S.entries.push(e); }); return e.no; };
  assert.deepStrictEqual([await add('a'), await add('b')], [1, 2]);
  await t.commit(() => { t.S.entries = t.S.entries.filter(e => e.id !== 'b'); });
  assert.strictEqual(await add('c'), 3);
  assert.strictEqual(t.S.entries.find(e => e.id === 'old').no, undefined);
});

test('the year adds up to its months', async () => {
  const t = await load(building([dues('2026-11', ALL), pay('a', 'u1', 30000, '2026-11-03'), pay('b', 'other', 9000, '2026-12-03', { src: 'جراج' }), { id: 'x', type: 'expense', cat: 'المياه', date: '2026-12-04', amount: 12000, mode: 'fund', alloc: {} }, pay('c', 'u2', 30000, '2027-01-03')]));
  const y = t.yearRep('2026');
  assert.deepStrictEqual([y.startBal, y.payT, y.incT, y.expT, y.endBal, y.oweT], [0, 30000, 9000, 12000, 27000, 90000]);
  assert.strictEqual(t.yearRep('2027').endBal, t.fund());
});

test('messages go to the owner when the flat is set that way', async () => {
  const t = await load(building([], [flat(1, { owner: 'حسن', ownerPhone: '01112345678', to: 'owner' }), flat(2, { owner: 'حسن', ownerPhone: '01112345678' })]));
  assert.ok(t.remindMsg(t.S.units[0], 100).includes('حسن'));
  assert.ok(t.remindMsg(t.S.units[1], 100).includes('ساكن 2'));
});

test('the Excel file is a valid zip whose totals match the app', async () => {
  const t = await load(building([dues('2027-01', ALL), pay('a', 'u1', 30050, '2027-01-03', { note: '=1+1 <b>&' }), pay('b', 'other', 9000, '2027-01-03', { src: 'جراج' })]));
  const b = Buffer.from(t.bookXlsx());
  const crc32 = require('node:zlib').crc32;
  let at = 0, files = 0;
  while (b.readUInt32LE(at) === 0x04034b50) {
    const size = b.readUInt32LE(at + 18), from = at + 30 + b.readUInt16LE(at + 26), data = b.subarray(from, from + size);
    if (crc32) assert.strictEqual(crc32(data), b.readUInt32LE(at + 14));
    files++; at = from + size;
  }
  assert.strictEqual(files, 8);
  assert.strictEqual(b.readUInt32LE(at), 0x02014b50);
  const sums = [...b.toString('utf8').matchAll(/SUM\([^<]*<\/f><v>([-\d.]+)/g)].map(x => Math.round(x[1] * 100));
  assert.strictEqual(sums[1] - sums[2], t.fund());
  assert.ok(b.toString('utf8').includes('=1+1 &lt;b&gt;&amp;'));
});

test('the version shown in settings is the version that is built', async () => {
  const t = await load(building());
  const root = path.join(__dirname, '..');
  assert.strictEqual(t.VER, JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version);
  assert.ok(fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8').includes(`versionName "${t.VER}"`));
});
