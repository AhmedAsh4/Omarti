// Offline cache for the app. Bump VERSION whenever a file changes so devices pick up the update.
const VERSION = 'emarti-v15';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './fonts/readex-pro-arabic-wght-normal.woff2', './fonts/readex-pro-latin-wght-normal.woff2', './fonts/omarti-digits.woff2'];
// Only our own page has this. A wifi login page, a redirect or an error page does not, and must never replace the offline copy.
const MARK = '<main id="app">';
const HOME = new URL('./', location.href).pathname;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});

async function page(req) {
  const saved = () => caches.match('./index.html');
  let res;
  try { res = await fetch(req); } catch (err) { return saved(); }
  const ours = res.ok && !res.redirected && (await res.clone().text()).includes(MARK);
  if (!ours) return (await saved()) || res;
  const copy = res.clone();
  caches.open(VERSION).then(c => c.put('./index.html', copy));
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const path = new URL(req.url).pathname;
  if (req.mode === 'navigate') { if (path === HOME || path === HOME + 'index.html') e.respondWith(page(req)); return; }
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
