// Loads the real script from www/index.html with an empty page and a fixed date, and hands back its own functions.
// Storage is the app's in-memory one, so nothing is mocked between a test and the code that counts money.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const WWW = path.join(__dirname, '../www');
const NAMES = ['VER', 'bookXlsx', 'contact', 'giveNo', 'jobGot', 'lastNo', 'lateTxt', 'openJobs', 'receiptMsg', 'remindMsg', 'splitUp', 'stmtRows', 'unpaid', 'yearRep', 'DB', 'SCR', 'act', 'addBill', 'balAfter', 'balances', 'billedU', 'cleanBackup', 'collectRows', 'commit', 'copyShares',
  'fixedTemplatesFor', 'fmt', 'fund', 'missedMonths', 'nfmt', 'normPhone', 'noteFor', 'putBackup', 'readAmt', 'readMNote', 'rep', 'splitW', 'toBill', 'toP'];

function element() {
  const el = {
    hidden: false, open: false, value: '', textContent: '', innerHTML: '', dataset: {}, files: [],
    style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} },
    querySelector: () => element(), querySelectorAll: () => [], closest: () => null,
  };
  for (const k of ['addEventListener', 'setAttribute', 'removeAttribute', 'focus', 'click', 'close', 'showModal', 'scrollIntoView', 'before', 'append', 'remove']) el[k] = () => {};
  return el;
}

/* state: what is saved on the device. now: the date the app sees. */
async function load(state, now = '2027-01-10T10:00:00') {
  const html = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
  const src = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>')).trimEnd();
  const end = src.lastIndexOf('}'); // the script is one block: the exports go inside it
  const at = new Date(now).getTime();
  class FixedDate extends Date { constructor(...a) { a.length ? super(...a) : super(at); } static now() { return at; } }
  const win = {
    Date: FixedDate, Intl, URL, URLSearchParams, TextEncoder, structuredClone, performance, console, navigator: {}, location: { hash: '', search: '', href: 'https://app.test/', protocol: 'https:', replace() {} },
    history: { replaceState() {} }, setTimeout: () => 0, requestAnimationFrame: () => 0, clearTimeout() {}, setInterval: () => 0, scrollTo() {}, addEventListener() {}, matchMedia: () => ({ matches: false }),
    document: { ...element(), documentElement: element(), body: element(), getElementById: () => null, createElement: element, fonts: { load: async () => [] } },
  };
  win.window = win;
  vm.runInNewContext(src.slice(0, end) + `;window.T={${NAMES.join()},get S(){return S},apply:applyState};` + src.slice(end), win);
  await new Promise(setImmediate);
  win.T.apply(JSON.parse(JSON.stringify(state)));
  return win.T;
}

const flat = (n, more) => ({ id: 'u' + n, label: 'شقة ' + n, name: 'ساكن ' + n, phone: '', closed: false, fee: 30000, open: 0, ...more });
const building = (entries = [], units = [1, 2, 3, 4].map(n => flat(n)), settings = {}) => ({ settings: { openFund: 0, digits: 'en', currency: 'جنيه', cc: '20', ...settings }, units, entries });
/* plain copies, so values made inside the app compare equal to values made in a test */
const plain = v => JSON.parse(JSON.stringify(v));

module.exports = { WWW, load, flat, building, plain };
