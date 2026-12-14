// The Bubble Report: offline support.
// The weather and place search come from Open-Meteo and are not cached here:
// the app keeps its own saved copy of the last forecast for each spot.
// Bump VERSION on every change so installed copies pick up the update.
const VERSION = 'br-v1';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'fonts/pirata-one-400.woff2',
  'fonts/nunito-400.woff2',
  'fonts/nunito-600.woff2',
  'fonts/nunito-700.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('br-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // The app page: try the network first so updates arrive, fall back to the saved copy offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      // no-cache: always ask GitHub for the newest page (its 10-minute browser cache otherwise hides updates)
      fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then(res => {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  // Fonts and icons: saved copy first.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
