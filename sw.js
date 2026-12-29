// Offline-Speicher. Seite zuerst aus dem Netz, ohne Netz aus dem Speicher.
const PREFIX = 'poly-rechner-', CACHE = PREFIX + '1';
const FILES = [
  "./",
  "manifest.webmanifest",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "fonts/barlow-latin-400-normal.woff2",
  "fonts/barlow-latin-500-normal.woff2",
  "fonts/barlow-latin-600-normal.woff2",
  "fonts/barlow-semi-condensed-latin-500-normal.woff2",
  "fonts/barlow-semi-condensed-latin-600-normal.woff2",
  "fonts/barlow-semi-condensed-latin-700-normal.woff2"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request, { signal: AbortSignal.timeout(3000) }).then(r => {
      if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put('./', k))); }
      return r;
    }).catch(() => caches.match('./')));
  } else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
