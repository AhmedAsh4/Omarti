// Typed amounts, shown amounts, splits and phone numbers.
const test = require('node:test');
const assert = require('node:assert');
const { load, building, plain } = require('./app.js');

test('a comma or dot with one or two digits is piasters, a comma with three is thousands', async () => {
  const { toP } = await load(building());
  const cases = { '1500': 150000, '12,50': 1250, '12.5': 1250, '١٢٫٥٠': 1250, '١٢،٥٠': 1250, '1,250': 125000, '١٬٥٠٠': 150000, '1,250.50': 125050, '1,250,000': 125000000, '0.500': 50, '-50': -5000, '50-': -5000, '−50': -5000, '1500 جنيه': 150000 };
  for (const [typed, want] of Object.entries(cases)) assert.strictEqual(toP(typed), want, typed);
  for (const typed of ['abc', '1,25,0', '1..5', '12.255', '']) assert.ok(Number.isNaN(toP(typed)), typed);
});

test('1.500 can be read two ways, so it is asked and never guessed', async () => {
  const { readAmt } = await load(building());
  assert.deepStrictEqual(plain(readAmt('1.500')), { pick: [150000, 150] });
});

test('an amount shown by the app reads back as the same amount', async () => {
  for (const digits of ['ar', 'en']) {
    const { fmt, toP } = await load(building([], undefined, { digits }));
    for (const p of [5, 50, 1250, 100000, 103334, 12345678]) assert.strictEqual(toP(fmt(p)), p, fmt(p));
  }
});

test('equal shares always add up to the whole amount', async () => {
  const { splitW } = await load(building());
  for (const total of [1, 100, 1000, 99999]) for (const n of [1, 3, 7, 19]) {
    const shares = Object.values(splitW(total, Array.from({ length: n }, (_, i) => 'u' + i), () => 1));
    assert.strictEqual(shares.reduce((a, b) => a + b, 0), total);
  }
});

test('only a complete phone number becomes a WhatsApp link', async () => {
  const { normPhone } = await load(building());
  for (const p of ['01012345678', '٠١٠١٢٣٤٥٦٧٨', '1012345678', '+20 101 234 5678', '00201012345678']) assert.strictEqual(normPhone(p), '201012345678', p);
  for (const p of ['0101234567', '010123456789', '01012345678 / 01112345678', '12345', '']) assert.strictEqual(normPhone(p), '', p);
});
