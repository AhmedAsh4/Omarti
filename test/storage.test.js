// Saving, restoring and the offline copy.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { WWW, load, building, flat, plain } = require('./app.js');

const pay = (id, unitId = 'u1') => ({ id, type: 'payment', unitId, date: '2027-01-05', amount: 10000, note: '', at: 1 });

test('a save that fails puts everything back and says so', async () => {
  const t = await load(building([pay('a')]));
  t.DB.putState = async () => { throw new Error('disk'); };
  assert.strictEqual(await t.commit(() => { t.S.entries.push(pay('b')); }), false);
  assert.deepStrictEqual(plain(t.S.entries.map(e => e.id)), ['a']);
});

test('two open tabs both keep what they saved', async () => {
  const t = await load(building([pay('a')]));
  const other = { ...building([pay('a'), pay('from-other-tab', 'u2')]), rev: 'newer' };
  const { putState } = t.DB;
  let first = true;
  t.DB.putState = async (...args) => { if (first) { first = false; return 'stale'; } return putState.apply(t.DB, args); };
  t.DB.get = async k => (k === 'state' ? plain(other) : undefined);
  assert.strictEqual(await t.commit(() => { t.S.entries.push(pay('mine')); }), true);
  assert.deepStrictEqual(plain(t.S.entries.map(e => e.id)), ['a', 'from-other-tab', 'mine']);
});

test('the sample backup comes back exactly as it was saved', async () => {
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, '../demo/demo-backup.json'), 'utf8'));
  const t = await load(building());
  const b = t.cleanBackup(d);
  assert.strictEqual(b.bad, 0);
  assert.deepStrictEqual(plain(b.state.entries), d.state.entries);
  assert.deepStrictEqual(plain(b.state.units), d.state.units);
});

test('a damaged or hostile backup cannot put markup in the page', async () => {
  const t = await load(building());
  const bad = 'u1"><img src=x>';
  const b = t.cleanBackup({ state: { settings: { look: bad }, units: [flat(1, { id: bad })], entries: [{ ...pay('p'), unitId: bad }, { type: 'payment', amount: 'x' }, null] }, photos: { k: 'javascript:1' } });
  assert.strictEqual(b.state.settings.look, 'paper');
  assert.match(b.state.units[0].id, /^[\w.-]+$/);
  assert.strictEqual(b.state.entries[0].unitId, b.state.units[0].id);
  assert.strictEqual(b.bad, 2);
  assert.deepStrictEqual(plain(b.photos), {});
});

test('a wifi login page or an error never replaces the offline copy', async () => {
  const on = {}, saved = new Map();
  const cache = { addAll: async l => l.forEach(f => saved.set(f, 'app')), put: async (k, v) => saved.set(k, v.body) };
  const sw = { URL, Promise, location: { origin: 'https://a.test', href: 'https://a.test/Omarti/sw.js' }, caches: { open: async () => cache, keys: async () => [], match: async k => saved.get(k) } };
  sw.self = { addEventListener: (k, f) => { on[k] = f; }, skipWaiting() {}, clients: { claim() {} } };
  vm.runInNewContext(fs.readFileSync(path.join(WWW, 'sw.js'), 'utf8'), sw);
  await new Promise(done => on.install({ waitUntil: p => p.then(done) }));
  const res = (body, more) => ({ ok: true, redirected: false, body, text: async () => body, clone() { return this; }, ...more });
  const visit = async answer => {
    sw.fetch = answer;
    let out;
    on.fetch({ request: { method: 'GET', mode: 'navigate', url: 'https://a.test/Omarti/' }, respondWith: p => { out = p; } });
    const r = await out;
    await new Promise(setImmediate);
    return r;
  };
  const offline = () => visit(async () => { throw new Error('offline'); });
  await visit(async () => res('<form>hotel wifi</form>'));
  await visit(async () => res('not found', { ok: false }));
  assert.strictEqual(await offline(), 'app');
  await visit(async () => res('<main id="app"> new version'));
  assert.strictEqual(await offline(), '<main id="app"> new version');
});
